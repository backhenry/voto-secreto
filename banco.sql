-- Votação secreta. O voto entra direto num contador por categoria e pessoa.
-- Nenhuma tabela guarda a ligação entre quem votou e a escolha feita.

create table public.polls (
  id text primary key,
  title text not null,
  admin_hash text not null,
  closed boolean not null default false
);

create table public.categories (
  poll_id text not null references public.polls on delete cascade,
  pos int not null,
  name text not null,
  primary key (poll_id, pos)
);

create table public.people (
  poll_id text not null references public.polls on delete cascade,
  pos int not null,
  name text not null,
  primary key (poll_id, pos)
);

create table public.tallies (
  poll_id text not null,
  category int not null,
  person int not null,
  votes int not null default 0,
  primary key (poll_id, category, person),
  foreign key (poll_id, category) references public.categories on delete cascade,
  foreign key (poll_id, person) references public.people on delete cascade
);

-- Só registra que um aparelho já votou. Sem escolha e sem horário.
create table public.voters (
  poll_id text not null references public.polls on delete cascade,
  device_hash text not null,
  primary key (poll_id, device_hash)
);

-- Ninguém lê nem grava as tabelas pela internet: só pelas funções abaixo.
alter table public.polls enable row level security;
alter table public.categories enable row level security;
alter table public.people enable row level security;
alter table public.tallies enable row level security;
alter table public.voters enable row level security;
revoke all on public.polls, public.categories, public.people, public.tallies, public.voters
  from anon, authenticated;

create function public.create_poll(p_title text, p_categories text[], p_people text[])
returns json language plpgsql security definer set search_path = '' as $$
declare
  v_id text := left(replace(gen_random_uuid()::text, '-', ''), 12);
  v_key text := replace(gen_random_uuid()::text, '-', '');
  v_cats text[];
  v_people text[];
begin
  select array_agg(n order by o) into v_cats from (
    select btrim(x) n, min(ord) o from unnest(p_categories) with ordinality t(x, ord)
    where btrim(x) <> '' group by btrim(x)) s;
  select array_agg(n order by o) into v_people from (
    select btrim(x) n, min(ord) o from unnest(p_people) with ordinality t(x, ord)
    where btrim(x) <> '' group by btrim(x)) s;

  if btrim(coalesce(p_title, '')) = '' or length(p_title) > 80
    or coalesce(cardinality(v_cats), 0) not between 1 and 30
    or coalesce(cardinality(v_people), 0) not between 2 and 100
    or exists (select 1 from unnest(v_cats || v_people) x where length(x) > 60)
  then raise exception 'dados_invalidos'; end if;

  insert into public.polls (id, title, admin_hash)
    values (v_id, btrim(p_title), encode(sha256(convert_to(v_key, 'UTF8')), 'hex'));
  insert into public.categories select v_id, o, n from unnest(v_cats) with ordinality t(n, o);
  insert into public.people select v_id, o, n from unnest(v_people) with ordinality t(n, o);
  insert into public.tallies (poll_id, category, person)
    select v_id, c.pos, p.pos from public.categories c join public.people p using (poll_id)
    where c.poll_id = v_id;
  return json_build_object('id', v_id, 'key', v_key);
end $$;

create function public.get_poll(p_id text, p_device text)
returns json language sql stable security definer set search_path = '' as $$
  select json_build_object(
    'title', q.title,
    'closed', q.closed,
    'ballots', (select count(*) from public.voters v where v.poll_id = q.id),
    'voted', exists (select 1 from public.voters v where v.poll_id = q.id
      and v.device_hash = encode(sha256(convert_to(q.id || ':' || p_device, 'UTF8')), 'hex')),
    'categories', (select json_agg(json_build_object('id', c.pos, 'name', c.name) order by c.pos)
      from public.categories c where c.poll_id = q.id),
    'people', (select json_agg(json_build_object('id', p.pos, 'name', p.name) order by p.pos)
      from public.people p where p.poll_id = q.id),
    -- Pódio com a contagem, só depois de encerrar. Empate divide a mesma posição.
    'podium', case when q.closed then (
      select json_object_agg(c.category, c.places) from (
        select g.category, json_agg(json_build_object('place', g.place, 'votes', g.votes, 'names', g.names) order by g.place) places
        from (select t.category, t.place, t.votes, json_agg(p.name order by p.pos) names
              from (select *, dense_rank() over (partition by category order by votes desc) place
                    from public.tallies where poll_id = q.id and votes > 0) t
              join public.people p on p.poll_id = q.id and p.pos = t.person
              where t.place <= 3 group by t.category, t.place, t.votes) g
        group by g.category) c) end,
    -- Só os nomes dos ganhadores, para páginas abertas em versão antiga.
    'winners', case when q.closed then (
      select json_object_agg(w.category, w.names) from (
        select t.category, json_agg(p.name order by p.pos) names
        from (select *, rank() over (partition by category order by votes desc) r
              from public.tallies where poll_id = q.id) t
        join public.people p on p.poll_id = q.id and p.pos = t.person
        where t.r = 1 group by t.category) w) end)
  from public.polls q where q.id = p_id
$$;

create function public.cast_vote(p_id text, p_device text, p_choices jsonb)
returns void language plpgsql security definer set search_path = '' as $$
declare v_closed boolean; v_total int; v_done int;
begin
  -- A trava faz os votos entrarem um de cada vez e impede voto durante o encerramento.
  select closed into v_closed from public.polls where id = p_id for update;
  if not found then raise exception 'nao_encontrada'; end if;
  if v_closed then raise exception 'encerrada'; end if;
  if length(coalesce(p_device, '')) < 20 or jsonb_typeof(p_choices) is distinct from 'object'
  then raise exception 'dados_invalidos'; end if;

  insert into public.voters values
    (p_id, encode(sha256(convert_to(p_id || ':' || p_device, 'UTF8')), 'hex'))
    on conflict do nothing;
  if not found then raise exception 'ja_votou'; end if;

  update public.tallies t set votes = votes + 1
    where t.poll_id = p_id and p_choices ->> t.category::text = t.person::text;
  get diagnostics v_done = row_count;
  select count(*) into v_total from public.categories where poll_id = p_id;
  if v_done <> v_total then raise exception 'dados_invalidos'; end if;
end $$;

create function public.close_poll(p_id text, p_key text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform 1 from public.polls where id = p_id
    and admin_hash = encode(sha256(convert_to(p_key, 'UTF8')), 'hex') for update;
  if not found then raise exception 'sem_permissao'; end if;
  -- Com menos de 3 votos daria para deduzir o voto dos outros.
  if (select count(*) from public.voters where poll_id = p_id) < 3
  then raise exception 'poucos_votos'; end if;
  update public.polls set closed = true where id = p_id;
end $$;

revoke execute on function public.create_poll(text, text[], text[]), public.get_poll(text, text),
  public.cast_vote(text, text, jsonb), public.close_poll(text, text) from public;
grant execute on function public.create_poll(text, text[], text[]), public.get_poll(text, text),
  public.cast_vote(text, text, jsonb), public.close_poll(text, text) to anon;

// Cerimônia de revelação: cortina, tambores e pódio do último para o primeiro lugar.
// palco(categoria, lugares, temProxima) resolve com "proxima" ou "fim".
{
document.head.insertAdjacentHTML("beforeend", `<style>
.palco{position:fixed;inset:0;width:100%;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;overflow:hidden;color:#fffdf3;background:radial-gradient(ellipse at 50% 45%,#6b3a00 0,#1a1206 65%)}
.palco::backdrop{background:#1a1206}
.palco>*{position:absolute}
.topo{z-index:4;inset:0 0 auto;padding:16px 64px 30px;text-align:center;background:#a30036;border-bottom:6px solid #ffd60a;box-shadow:0 8px 0 #1a120655}
.topo h2{font-size:clamp(22px,4vw,44px);line-height:1.1;font-weight:900;font-stretch:80%;margin:0;overflow-wrap:anywhere}
.fecha{z-index:5;top:10px;right:10px;width:48px;padding:0;font-size:20px}
.som{z-index:5;top:10px;left:10px;width:48px;padding:0}
.som svg{width:24px}.som[aria-pressed=false] .on{display:none}.som[aria-pressed=true] .off{display:none}
.cort{z-index:2;top:0;bottom:0;width:51%;transition:transform 1.1s cubic-bezier(.6,0,.3,1);background:repeating-linear-gradient(90deg,#8d0033 0,#d6004f 22px,#ee2a72 34px,#d6004f 46px,#8d0033 64px)}
.cort.e{left:0;transform-origin:left}.cort.d{right:0;transform-origin:right}
.aberto .cort{transform:scaleX(.1)}
.cena2{z-index:1;inset:110px 6% 110px;display:flex;flex-direction:column;align-items:center;justify-content:safe center;text-align:center;overflow:auto}
.lugar{font-size:clamp(24px,4vw,44px);font-weight:800;color:#ffd60a}
.nomes{font-size:clamp(44px,11vw,130px);line-height:1;font-weight:900;font-stretch:80%;margin:10px 0;overflow-wrap:anywhere}
.nomes div{overflow-wrap:anywhere}
.nomes.muitos{font-size:clamp(30px,5.5vw,68px);line-height:1.15;display:flex;flex-wrap:wrap;justify-content:center;gap:0 .7em;max-width:1000px}
.votos{font-size:clamp(20px,3vw,34px);font-weight:700}
.resto{margin-top:26px;font-size:clamp(16px,2.2vw,26px);line-height:1.5}
.tambor{z-index:3;left:50%;top:52%;width:min(300px,66vw,46vh);translate:-50% -50%;transition:opacity .3s}
.aberto .tambor{opacity:0}
.tambor g[style]{transform-box:fill-box}
.tambor .baq{animation:baq .11s linear infinite alternate paused}.tambor .baq.b{animation-delay:-.11s}
.rufa .baq{animation-play-state:running}.rufa .tambor{animation:treme .09s linear infinite alternate}
@keyframes baq{from{transform:rotate(0)}to{transform:rotate(var(--r))}}
@keyframes treme{to{transform:translateY(3px)}}
.palco .acao{z-index:4;left:50%;translate:-50% 0;bottom:26px;width:min(420px,calc(100% - 32px))}
.palco .acao:disabled{opacity:1;background:#1a1206}
.palco :focus-visible{outline-color:#ffd60a}
.conf{z-index:3;top:-24px;width:11px;height:18px;pointer-events:none;animation:conf var(--t) linear var(--w) both}
@keyframes conf{to{transform:translate(var(--dx),110vh) rotate(900deg)}}
@media(prefers-reduced-motion:reduce){.cort{transition:none}.conf{display:none}.tambor,.tambor .baq{animation:none!important}}
</style>`);

const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);
const wait = ms => new Promise(r => setTimeout(r, ms));
const DRUM = `<svg class="tambor" viewBox="0 0 300 240" aria-hidden="true" stroke="#1a1206" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">
<path d="M50 110v80q100 50 200 0v-80" fill="#2f7de1"/><path d="M50 118l33 92 34-78 33 92 33-92 34 78 33-92" fill="none" stroke="#fffdf3"/>
<path d="M50 182q100 50 200 0v16q-100 50-200 0z" fill="#ffd60a"/><ellipse cx="150" cy="110" rx="100" ry="34" fill="#fffdf3"/><path d="M50 110q0 40 100 40t100-40v14q-10 38-100 38T50 124z" fill="#ffd60a"/>
<g class="baq" style="--r:16deg;transform-origin:0 0"><path d="M30 20l92 78" fill="none" stroke-width="16"/><path d="M30 20l92 78" fill="none" stroke="#e79a62" stroke-width="7"/><circle cx="124" cy="99" r="9" fill="#e79a62"/></g>
<g class="baq b" style="--r:-16deg;transform-origin:100% 0"><path d="M270 20l-92 78" fill="none" stroke-width="16"/><path d="M270 20l-92 78" fill="none" stroke="#e79a62" stroke-width="7"/><circle cx="176" cy="99" r="9" fill="#e79a62"/></g></svg>`;

/* Som gerado na hora, sem arquivo de áudio */
let ac, out, noise, sound = true;
function wake() {
  try {
    if (!ac) {
      ac = new AudioContext(); out = ac.createGain(); out.connect(ac.destination);
      noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
      const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    ac.resume(); out.gain.value = sound ? 1 : 0;
  } catch { ac = null; }
}
function hiss(at, len, vol, type, freq) {
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = noise; f.type = type; f.frequency.value = freq;
  g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(.001, at + len);
  s.connect(f).connect(g).connect(out); s.start(at, Math.random()); s.stop(at + len);
}
function tone(at, len, vol, type, from, to = from) {
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(from, at); o.frequency.exponentialRampToValueAtTime(to, at + len);
  g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(.001, at + len);
  o.connect(g).connect(out); o.start(at); o.stop(at + len);
}
function drumroll(sec) {
  if (!ac) return;
  const t = ac.currentTime + .03;
  for (let x = 0, i = 0; x < sec; x += .055, i++) {
    const v = (.12 + .5 * x / sec) * (i % 2 ? .75 : 1);
    hiss(t + x, .09, v, "bandpass", 1500); tone(t + x, .1, v * .7, "sine", 190, 90);
  }
}
function crash(win) {
  if (!ac) return;
  const t = ac.currentTime;
  hiss(t, 1.6, .45, "highpass", 4500); tone(t, .35, .8, "sine", 120, 45);
  if (win) [[0, 523], [.15, 659], [.3, 784], [.45, 1047], [.45, 784], [.45, 659]].forEach(([d, f], i) => tone(t + .1 + d, i > 2 ? 1.3 : .2, .13, "triangle", f));
}

window.palco = (name, places, more) => new Promise(done => {
  const box = document.createElement("dialog");
  box.className = "palco"; box.setAttribute("aria-label", name);
  box.innerHTML = `<div class="topo"><h2>${esc(name)}</h2></div>
  <button class="som" aria-label="Som" aria-pressed="${sound}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9v6h4l5 4V5L7 9z" fill="currentColor"/><path class="on" d="M16 8q3 4 0 8M19 5q5 7 0 14"/><path class="off" d="M16 9l6 6M22 9l-6 6"/></svg></button>
  <button class="fecha" aria-label="Fechar">✕</button>
  <div class="cena2" aria-live="polite"></div><div class="cort e"></div><div class="cort d"></div>${DRUM}<button class="main acao"></button>`;
  document.body.append(box);
  const $ = s => box.querySelector(s), btn = $(".acao"), show = $(".cena2");
  let k = places.length - 1, answer = "fim";
  const label = () => btn.textContent = `Revelar o ${places[k].place}º lugar`;
  const votes = x => `${x.votes} ${x.votes === 1 ? "voto" : "votos"}${x.names.length > 1 ? " cada" : ""}`;

  async function reveal() {
    const x = places[k], win = k === 0, sec = win ? 3.6 : 2.2;
    btn.disabled = true; wake();
    if (box.classList.contains("aberto")) { box.classList.remove("aberto"); await wait(1150); }
    show.innerHTML = ""; if (!box.open) return;
    btn.textContent = "Rufem os tambores..."; box.classList.add("rufa"); drumroll(sec);
    await wait(sec * 1000); if (!box.open) return;
    // O nome só entra na página na hora de abrir a cortina.
    show.innerHTML = `<div class="lugar">${x.place}º lugar${x.names.length > 1 ? ", empate" : ""}</div>
      <div class="nomes${x.names.length > 2 ? " muitos" : ""}">${x.names.map(n => `<div>${esc(n)}</div>`).join("")}</div><div class="votos">${votes(x)}</div>
      ${win && places.length > 1 ? `<div class="resto">${places.slice(1).map(y => `${y.place}º ${y.names.map(esc).join(", ")} (${votes(y)})`).join("<br>")}</div>` : ""}`;
    show.scrollTop = 0;
    box.classList.remove("rufa"); box.classList.add("aberto"); crash(win);
    if (win) box.insertAdjacentHTML("beforeend", Array.from({ length: 60 }, (_, i) =>
      `<i class="conf" style="left:${Math.random() * 100}%;background:${["#ffd60a", "#ee2a72", "#2f7de1", "#fffdf3", "#3c9a4b"][i % 5]};--t:${2.4 + Math.random() * 2}s;--w:${Math.random() * 1.2}s;--dx:${Math.random() * 160 - 80}px"></i>`).join(""));
    await wait(1100); if (!box.open) return;
    k--; btn.disabled = false;
    if (k >= 0) label(); else btn.textContent = more ? "Próxima categoria" : "Encerrar cerimônia";
    btn.focus();
  }
  btn.onclick = () => { if (k >= 0) return reveal(); answer = more ? "proxima" : "fim"; box.close(); };
  $(".fecha").onclick = () => box.close();
  $(".som").onclick = e => { sound = !sound; e.currentTarget.setAttribute("aria-pressed", sound); if (ac) out.gain.value = sound ? 1 : 0; };
  // Sair pela seta de voltar do celular também fecha o palco.
  const leave = () => box.close(); addEventListener("hashchange", leave);
  box.onclose = () => { removeEventListener("hashchange", leave); if (ac) out.gain.value = 0; box.remove(); done(k < 0 ? answer : "saiu"); };
  label(); box.showModal(); btn.focus();
});
}

// Uma cena animada por categoria. cena(nome) devolve o SVG, escolhido por palavras do nome.
{
const K = "#1a1206", P = "#d6004f", W = "#fffdf3", Y = "#ffb000", B = "#2f7de1", G = "#3c9a4b", C = "#b9b4a6";
const S1 = "#ffc39a", S2 = "#a8673f", S3 = "#e79a62";

document.head.insertAdjacentHTML("beforeend", `<style>
.cena{width:100%;max-width:250px;margin:0 auto;overflow:visible}
.cena g[style]{transform-box:fill-box}
.cena text{stroke:none;font:900 17px Archivo,system-ui,sans-serif;text-anchor:middle}
@keyframes bob{50%{transform:translateY(-9px)}}
@keyframes tilt{0%,100%{transform:rotate(-9deg)}50%{transform:rotate(9deg)}}
@keyframes shk{0%,100%{transform:translateX(-4px)}50%{transform:translateX(4px)}}
@keyframes rise{0%{transform:scale(.4);opacity:0}25%{opacity:1}100%{transform:translate(var(--x,0),-34px);opacity:0}}
@keyframes grow{0%,100%{transform:scale(0)}35%,88%{transform:scale(1)}}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes puls{50%{transform:scale(1.18)}}
@keyframes bar{50%{transform:scaleY(.3)}}
@keyframes go{0%{transform:translateX(var(--a))}100%{transform:translateX(var(--b))}}
@keyframes van{0%,45%{opacity:1;transform:none}55%,92%{opacity:0;transform:scale(.6)}100%{opacity:1}}
@keyframes poof{0%,42%{opacity:0;transform:scale(.3)}52%{opacity:1;transform:scale(1)}75%,100%{opacity:0;transform:scale(1.3)}}
@keyframes fall{0%{transform:translateY(-55px);opacity:0}25%,80%{opacity:1}100%{transform:translateY(var(--y,40px));opacity:0}}
@keyframes lid{0%,30%,100%{transform:rotate(-38deg)}55%,85%{transform:rotate(0)}}
@keyframes hop{0%,100%{transform:translate(0,0)}25%{transform:translate(28px,-26px)}50%{transform:translate(56px,0)}75%{transform:translate(28px,-26px)}}
@media(prefers-reduced-motion:reduce){.cena *{animation:none!important}}
</style>`);

// Peças: grupo animado, grupo posicionado, rosto, balão, texto.
const A = (anim, s, x, o = "center", v = "") => `<g style="animation:${anim} ${s}s ease-in-out infinite;transform-origin:${o};${v}">${x}</g>`;
const At = (x, y, c) => `<g transform="translate(${x} ${y})">${c}</g>`;
const T = (x, y, t, f = K, z = 17) => `<text x="${x}" y="${y}" fill="${f}" style="font-size:${z}px">${t}</text>`;
const L = d => `<path d="${d}" fill="none"/>`;
const F = (d, f) => `<path d="${d}" fill="${f}"/>`;
const O = (x, y, r, f, ry = r) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${ry}" fill="${f}"/>`;
const R = (x, y, w, h, f, r = 5) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`;
const EYES = {
  open: O(-11, -4, 2.5, K) + O(11, -4, 2.5, K),
  shut: L("M-17-4q6 6 12 0M5-4q6 6 12 0"),
  glad: L("M-17-2q6-8 12 0M5-2q6-8 12 0"),
  wide: O(-11, -5, 7, W) + O(11, -5, 7, W) + O(-9, -5, 1.5, K) + O(13, -5, 1.5, K),
  mad: L("M-19-13l13 6M19-13L6-7") + O(-11, -2, 2, K) + O(11, -2, 2, K),
  down: O(-11, -5, 6, W) + O(11, -5, 6, W) + O(-11, -2, 1.5, K) + O(11, -2, 1.5, K)
};
const MOUTH = {
  smile: L("M-10 9q10 11 20 0"), sad: L("M-10 16q10-11 20 0"), flat: L("M-9 12h18"),
  o: O(0, 13, 5, K, 6), laugh: F("M-14 5h28q-2 18-14 18T-14 5z", P), shout: O(0, 13, 10, P, 8)
};
const HAIR = {
  tuft: F("M-31-10q2-24 31-24t31 24q-14-12-31-12t-31 12z", K),
  bun: O(0, -38, 11, K) + F("M-31-8q0-25 31-25t31 25q-14-13-31-13T-31-8z", K),
  none: ""
};
const face = (x, y, skin, eyes, mouth, hair = "tuft", extra = "") =>
  At(x, y, O(0, 0, 31, skin) + HAIR[hair] + EYES[eyes] + MOUTH[mouth] + extra);
const say = (x, y, w, t, f = W, c = K) => At(x, y, R(-w / 2, -16, w, 30, f, 12) + F("M-6 13l-4 12 16-12", f) + T(0, 5, t, c, 15));
const zzz = (x, y) => [0, .9, 1.8].map((d, i) => At(x + i * 9, y - i * 7, A("rise", 2.7, T(0, 0, "Z", P, 20 + i * 3), "center", `--x:16px;animation-delay:-${d}s`))).join("");
const heart = f => F("M0 10C-22-6-9-19 0-8 9-19 22-6 0 10z", f);
const floor = L("M10 160h300");
const phone = R(-13, -22, 26, 44, K) + R(-9, -17, 18, 32, "#9fd3ff", 2);

const SCENES = [
  [/fofoq/, () => floor + A("tilt", 1.6, face(105, 112, S1, "glad", "o", "bun"), "bottom") + F("M136 118q16-14 22 2-8 14-20 10z", S1) + face(222, 112, S2, "wide", "o")
    + At(158, 80, A("rise", 2.4, T(0, 0, "psst!", P), "center", "--x:30px")) + At(158, 80, A("rise", 2.4, T(0, 0, "menina...", K), "center", "--x:30px;animation-delay:-1.2s"))],
  [/m[aã]o de vaca|p[aã]o.?duro/, () => floor + A("bob", 1.8, At(120, 92, F("M-38-30l-24-8q2 22 22 22zM38-30l24-8q-2 22-22 22z", W) + F("M-24-46q-12-4-10-18M24-46q12-4 10-18", "none")
      + F("M-40-34q40-24 80 0l-8 60q-32 20-64 0z", W) + F("M8-44q26 2 30 12l-4 24q-24 2-26-36z", K) + O(0, 32, 33, "#ffa6b8", 20) + O(-11, 30, 3, K) + O(11, 30, 3, K)
      + O(-17, -10, 3, K) + O(19, -12, 4, W))) + L("M152 128q34 24 62 0")
    + A("shk", .35, At(238, 112, O(0, 0, 25, Y) + T(0, 8, "R$", K, 22))) + T(238, 66, "é minha!", P)],
  [/pap[ao] pr[oó]prio|\bperder o (pr[oó]prio )?celular|perde.*celular/, () => floor + A("tilt", 1.4, face(150, 100, S1, "wide", "o"), "bottom") + At(212, 118, A("shk", .25, phone))
    + L("M178 124q12 10 20 4") + [[92, 62, 0], [150, 46, .8], [208, 62, 1.6]].map(([x, y, d]) => At(x, y, A("rise", 2.4, T(0, 0, "?", P, 32), "center", `animation-delay:-${d}s`))).join("")],
  [/gps|se perd/, () => F("M20 160h280V96H20z", "#9bd08a") + O(160, 118, 34, C) + O(160, 118, 16, "#9bd08a") + L("M194 118h106M126 118H20") + At(160, 118, A("spin", 3, O(0, 0, 38, "none").replace("<ellipse", '<ellipse stroke="none"') + At(0, -25, R(-17, -8, 34, 16, P, 6) + R(-4, -6, 11, 12, "#9fd3ff", 3))))
    + At(262, 82, A("bob", 1, F("M0 24Q-20 0-14-12A15 15 0 0 1 14-12Q20 0 0 24z", P) + O(0, -7, 5, W))) + say(120, 34, 150, "recalculando...")],
  [/atras/, () => floor + At(248, 74, O(0, 0, 38, W) + L("M0-32v5M0 32v-5M32 0h-5M-32 0h5") + A("spin", 6, L("M0 0V-19") + O(0, 0, 19, "none").replace("<ellipse", '<ellipse stroke="none"')) + A("spin", 1.2, L("M0 0V-27") + O(0, 0, 27, "none").replace("<ellipse", '<ellipse stroke="none"')))
    + A("shk", .8, A("bob", .4, face(110, 92, S3, "wide", "shout") + L("M100 124l-20 16 14 14M118 124l22 12-2 20"))) + A("shk", .4, L("M34 80h26M22 100h34M34 120h22"))],
  [/reclam/, () => floor + A("shk", .5, face(160, 112, S1, "mad", "sad")) + [[78, 84, "aff", 0], [246, 84, "que calor", 1], [92, 60, "ai ai ai", 2]].map(([x, y, t, d]) =>
      At(x, y, A("rise", 3, say(0, 0, t.length * 9 + 24, t), "center", `animation-delay:-${d}s`))).join("")],
  [/pede comida|ifood|delivery/, () => floor + A("shk", 1.6, At(160, 0, A("bob", .35, R(-62, 62, 44, 40, P) + T(-41, 87, "FOME", W, 11) + face(4, 62, S2, "glad", "smile", "none", F("M-33-4a33 33 0 0 1 66 0z", Y))
      + F("M-62 106h70l18 18 16-46h14l8 60h-20l-8-6h-88z", Y)) + At(-40, 146, A("spin", .6, O(0, 0, 14, W) + L("M-14 0h28M0-14v28"))) + At(54, 146, A("spin", .6, O(0, 0, 14, W) + L("M-14 0h28M0-14v28")))))
    + A("shk", .4, L("M20 84h30M8 106h36M22 128h24"))],
  [/rico|dinheiro|milion/, () => floor + [[50, 0], [98, 1.3], [226, .6], [276, 1.9]].map(([x, d]) => At(x, 88, A("fall", 2.6, `<g transform="rotate(${x % 30 - 15})">${R(-22, -13, 44, 26, "#8fd19a") + O(0, 0, 7, W)}</g>`, "center", `--y:60px;animation-delay:-${d}s`))).join("")
    + A("bob", 1.6, face(160, 106, S3, "open", "smile", "tuft", F("M-26-12h22v8q-10 14-20 0zM4-12h22l-2 8q-10 14-20 0z", K) + L("M-6-10H6"))) + At(160, 58, F("M-20 6h40v-34h-40zM-32 6h64", K))],
  [/sof[aá]/, () => floor + R(60, 74, 200, 56, P, 16) + A("tilt", 4, face(152, 86, S1, "shut", "o"), "bottom") + R(44, 96, 34, 58, P, 14) + R(242, 96, 34, 58, P, 14) + R(70, 118, 180, 32, "#f04a83", 10)
    + F("M128 116h100q14 2 14 18H128z", B) + zzz(196, 66) + At(32, 40, O(0, 0, 22, W) + L("M0 0V-14M0 0l-10-5")) + T(32, 82, "21h", K, 15)],
  [/dorm/, () => floor + R(40, 62, 12, 96, K) + R(48, 122, 226, 30, S2) + R(56, 92, 72, 32, W, 12) + face(98, 90, S3, "shut", "o") + A("bar", 4, F("M120 124q10-46 70-42t80 42z", B), "bottom", "animation-name:puls") + zzz(134, 62)],
  [/encrenq|briga|barraco/, () => floor + A("tilt", .5, F("M92 126q-30-6-20-30-10-28 22-30 10-30 42-18 26-22 46 2 34-4 30 26 24 20-2 38 0 26-32 22-22 22-46 6-32 14-40-16z", W)) + At(110, 66, A("shk", .22, F("M-16-10h28v24h-28z", S1) + L("M-6-10v10M4-10v10")))
    + At(216, 112, A("shk", .27, F("M-14-10h28v24h-28z", S2) + L("M-4-10v10M6-10v10"))) + [[70, 50, Y, 0], [160, 118, P, .3], [250, 58, Y, .5]].map(([x, y, f, d]) =>
      At(x, y, A("puls", .7, F("M0-20l6 13 14 1-10 10 3 14L0 11l-13 7 3-14-10-10 14-1z", f), "center", `animation-delay:-${d}s`))).join("") + T(162, 82, "@#!%", K, 22)],
  [/calot|dev(e|edor)/, () => floor + F("M64 88h130v66H64z", S2) + F("M64 88l120-18v18z", "#7d4527") + R(158, 108, 44, 26, Y, 8) + O(172, 121, 3, K)
    + At(118, 62, A("bob", .9, A("tilt", .3, F("M0 0q-24-22-26 0t26 6zM0 0q24-22 26 0T0 6z", C) + L("M0-4v14")))) + At(250, 70, A("tilt", 1.6, R(-28, -34, 56, 74, W, 3) + T(0, -14, "CONTA", K, 13) + L("M-16 0h32M-16 12h32") + T(0, 34, "R$", P, 15), "top")) + T(94, 26, "depois te pago!", P)],
  [/planta/, () => floor + A("grow", 5, A("tilt", 2.6, L("M160 122V70") + F("M160 106q-34 0-38-24 32-2 38 24zM160 98q34 0 38-24-32-2-38 24z", G) + `<g transform="translate(160 46) scale(.8)">${[0, 60, 120, 180, 240, 300].map(a => `<g transform="rotate(${a})">${O(0, -36, 14, P)}</g>`).join("")}${O(0, 0, 31, S1) + EYES.shut + MOUTH.smile}</g>`, "bottom"), "bottom")
    + F("M124 118h72l-9 42h-54z", S2) + R(118, 108, 84, 16, S3)],
  [/sacola/, () => floor + A("tilt", 1.2, F("M106 60h108l10 98H96z", S3) + L("M134 60q0-32 26-32t26 32") + O(140, 84, 6, W) + O(180, 84, 6, W) + O(141, 85, 1.5, K) + O(181, 85, 1.5, K) + At(160, 122, A("bar", .4, O(0, 0, 30, P, 18) + F("M-22-11q22-8 44 0l-4 6h-36z", W))), "bottom")
    + [[236, 110, "segredo", 0], [84, 104, "ele disse", .9], [236, 90, "não conta", 1.8]].map(([x, y, t, d]) => At(x, y, A("rise", 2.7, T(0, 0, t, P, 16), "center", `--x:${x > 160 ? 16 : -16}px;animation-delay:-${d}s`))).join("")],
  [/lou[cç]a/, () => floor + F("M150 112h150v46H150z", C) + [0, 1, 2, 3, 4].map(i => O(222 + (i % 2) * 8 - 4, 106 - i * 12, 42, W, 9)).join("") + L("M284 112V74q0-14-16-14")
    + At(84, 104, A("van", 3.6, At(0, 0, face(0, 0, S1, "wide", "smile")))) + At(84, 104, A("poof", 3.6, F("M-34 14q-16-14 2-24 0-22 22-18 14-16 28 0 24-2 20 18 16 14-4 24-16 16-32 4-20 14-36-4z", W) + T(0, 6, "puf!", K)))],
  [/prato|com(e|il[aã]o)\b|gulos/, () => floor + O(160, 142, 82, W, 15) + [[0, -10, 58, S2, 18], [-4, -30, 44, Y, 16], [0, -48, 30, G, 14]].map(([x, y, r, f, h], i) => At(160 + x, 142 + y, A("grow", 4.5, O(0, 0, r, f, h), "bottom", `animation-delay:${i * .5}s;animation-fill-mode:backwards`))).join("")
    + A("bob", 1, L("M54 60v90M44 60v18q10 10 20 0V60")) + A("bob", 1, F("M264 60q18 20 0 48z", C) + L("M264 60v90"), "center", "animation-delay:-.5s") + A("puls", 1.5, T(160, 52, "só mais um!", P, 18))],
  [/marmita|quentinha/, () => floor + [[118, S2, 0], [160, G, .5], [202, Y, 1]].map(([x, f, d]) => At(x, 92, A("fall", 3, O(0, 0, 14, f), "center", `--y:24px;animation-delay:-${d}s`))).join("") + F("M84 108h152l-12 50H96z", "#9fd3ff") + A("lid", 3, R(76, 94, 168, 16, B), "left bottom") + T(160, 140, "é pra viagem", K, 16)],
  [/chegando|banho/, () => floor + face(116, 88, S1, "glad", "smile", "none", F("M-26-20q-4-20 14-16 8-14 20-2 18-2 16 18-24-8-50 0z", W)) + F("M54 104h190q0 50-34 50H88q-34 0-34-50z", W) + At(186, 88, A("shk", .3, phone)) + L("M174 100l-10 6")
    + [[74, 0], [148, .7], [222, 1.4]].map(([x, d]) => At(x, 98, A("rise", 2.4, O(0, 0, 9, "#bfe4ff"), "center", `animation-delay:-${d}s`))).join("") + A("puls", 1.4, say(226, 40, 124, "tô chegando!", P, W))],
  [/[aá]udio/, () => F("M24 50h260q14 0 14 14v56q0 14-14 14H46l-26 18V64q0-14 4-14z", "#c9f0b4") + O(58, 92, 20, P) + F("M52 82l16 10-16 10z", W) + Array.from({ length: 22 }, (_, i) => { const h = 14 + (i * 37 % 40); return A("bar", .7 + (i % 4) * .2, R(90 + i * 9, 92 - h / 2, 4, h, K, 2), "center", `animation-delay:-${i * .13}s`); }).join("") + T(262, 126, "14:59", K, 14) + A("bob", 1, T(160, 34, "só um minutinho...", P))],
  [/hist[oó]ria/, () => floor + face(84, 114, S2, "glad", "shout", "none", F("M-14 6q14-10 28 0z", C)) + A("tilt", 3.4, face(246, 118, S1, "shut", "flat"), "bottom") + At(160, 56, R(-58, -34, 116, 62, W, 16) + At(0, -4, A("spin", 3, O(0, 0, 21, "none") + F("M14-22l14 8-14 9z", K) + F("M-14 22l-14-8 14-9z", K))) + T(0, 2, "10x", P, 15)) + L("M122 82l-10 10") + zzz(268, 84)],
  [/piada|risada|rir/, () => floor + A("shk", .16, A("tilt", .8, face(160, 104, S3, "glad", "laugh", "tuft", F("M-30 0q-10 12-2 14t2-14zM30 0q10 12 2 14T30 0z", "#6db8ff")), "bottom")) + face(52, 122, S1, "open", "flat", "bun") + face(268, 122, S2, "open", "flat")
    + [[92, 74, 0], [228, 74, .6], [160, 58, 1.2]].map(([x, y, d]) => At(x, y, A("rise", 1.8, T(0, 0, "HA HA", P, 20), "center", `animation-delay:-${d}s`))).join("")],
  [/brinde|chor/, () => floor + face(160, 108, S1, "shut", "sad", "bun") + [[146, 0], [174, .7]].map(([x, d]) => At(x, 124, A("fall", 1.4, F("M0-10q12 16 0 18T0-10z", "#6db8ff"), "center", `--y:28px;animation-delay:-${d}s;animation-name:rise;animation-direction:reverse`))).join("")
    + [[74, 1], [246, -1]].map(([x, s]) => At(x, 84, `<g transform="scale(${s} 1)">${A("tilt", 1, F("M-14-34h28l-4 34q-10 12-20 0z", W) + F("M-12-16h24l-3 16q-9 10-18 0z", Y) + L("M0 8v32M-12 40h24"), "bottom")}</g>`)).join("") + A("puls", 1, T(160, 36, "tim-tim!", P, 20))],
  [/no[cç][aã]o|grupo/, () => R(98, 6, 124, 154, K, 16) + R(106, 18, 108, 130, "#e8dfc8", 8) + [[118, 30, 60, W, "bom dia"], [140, 62, 66, "#c9f0b4", "🤡🤡🤡"], [118, 94, 60, W, "fake?"]].map(([x, y, w, f, t], i) => A("grow", 4, R(x, y, w, 24, f, 8) + T(x + w / 2, y + 17, t, K, 13), "center", `animation-delay:${i * .5}s;animation-fill-mode:backwards`)).join("")
    + At(56, 100, A("bob", 1.4, face(0, 0, S1, "wide", "flat"))) + At(264, 100, A("bob", 1.4, face(0, 0, S2, "wide", "o"), "center", "animation-delay:-.7s")) + A("puls", 1, T(160, 140, "gente???", P, 14))],
  [/celular/, () => floor + face(160, 90, S3, "down", "flat") + F("M104 158q6-36 56-36t56 36z", B) + At(160, 134, A("bob", 1.6, R(-15, -22, 30, 48, K) + A("bar", .6, R(-10, -16, 20, 8, P, 2) + R(-10, -4, 20, 8, Y, 2) + R(-10, 8, 20, 8, "#9fd3ff", 2))))
    + [[94, 80, 0], [226, 80, .8], [238, 100, 1.6]].map(([x, y, d]) => At(x, y, A("rise", 2.4, heart(P), "center", `animation-delay:-${d}s`))).join("")],
  [/competi|tabuleiro|jogo/, () => [0, 1, 2, 3, 4, 5].map(i => R(22 + i * 46, 126, 46, 30, i % 2 ? W : P, 0)).join("") + At(52, 104, A("hop", 2.4, F("M-14 22q2-20 8-26a12 12 0 1 1 12 0q6 6 8 26z", B))) + At(182, 62, A("spin", 1.6, R(-23, -23, 46, 46, W, 9) + O(-11, -11, 3, K) + O(11, 11, 3, K) + O(0, 0, 3, K) + O(11, -11, 3, K) + O(-11, 11, 3, K)))
    + L("M272 124V46") + A("tilt", 1, F("M272 46h34l-10 12 10 12h-34z", Y), "left") + A("puls", .8, T(84, 40, "eu ganhei!", P))],
  [/karaok|cant/, () => floor + A("tilt", 1.3, face(130, 100, S2, "shut", "shout") + `<g transform="rotate(-38 160 122)">${R(154, 118, 12, 38, K) + O(160, 112, 12, C)}</g>`, "bottom") + [[190, 84, "♪", 0], [214, 96, "♫", .8], [84, 74, "♪", 1.6]].map(([x, y, t, d]) => At(x, y, A("rise", 2.4, T(0, 0, t, P, 34), "center", `--x:14px;animation-delay:-${d}s`))).join("")
    + A("shk", .15, F("M252 96h36l-4 30q-14 12-28 0z", "#d9f0ff") + L("M270 132v24M258 158h24M270 96l-6 12 10 6-6 12"))],
  [/meme/, () => At(160, 82, A("puls", 2, `<g transform="rotate(-4)">${R(-78, -72, 156, 146, W, 4) + R(-66, -60, 132, 122, "#9fd3ff", 2)}</g>` + face(0, 6, S1, "wide", "laugh") + T(0, -40, "QUANDO VOCÊ", K, 13) + T(0, 55, "NEM SABIA", K, 15)))
    + [[52, 120, 0], [268, 120, .7], [276, 90, 1.4]].map(([x, y, d]) => At(x, y, A("rise", 2.1, heart(P), "center", `animation-delay:-${d}s`))).join("")],
  [/teimos|cabe[cç]a.?dura/, () => floor + A("shk", .9, At(112, 96, F("M-24-30q-22-34-8-44 18 8 20 40zM24-30q22-34 8-44-18 8-20 40z", C) + F("M-30-32q30-16 60 0l-6 58q-24 22-48 0z", C) + O(0, 26, 25, W, 17) + O(-8, 22, 2, K) + O(8, 22, 2, K) + L("M-10 33h20M-22-18l14 5M22-18L8-13") + O(-14, -6, 2.5, K) + O(14, -6, 2.5, K)))
    + A("shk", .45, L("M142 126q50-12 92-6") + face(262, 112, S1, "mad", "flat")) + A("puls", .9, say(190, 44, 74, "NÃO!", P, W))],
  [/zumbi|apocalip/, () => O(160, 34, 22, W) + floor + [[60, 0], [278, .8]].map(([x, d]) => At(x, 160, A("bob", 1.1, F("M-9 0v-46l-8-14 8 4-2-16 8 12 3-15 4 15 7-12-1 18 6-4-6 14V0z", "#8fbf6a"), "bottom", `animation-delay:-${d}s`))).join("")
    + face(146, 108, S3, "mad", "smile", "tuft", F("M-31-12h62v8h-62z", P)) + A("tilt", .6, L("M176 122l22-26") + O(212, 78, 24, K) + O(212, 78, 14, "#5b5346"), "left bottom") + A("puls", 1, T(60, 48, "grrr", G, 20))],
  [/querid|favorit|preferid/, () => floor + A("bob", 1.6, face(160, 112, S1, "glad", "smile", "tuft", O(-20, 8, 4, "#ff8fa8", 3) + O(20, 8, 4, "#ff8fa8", 3)) + F("M130 82l-6-36 20 14 16-24 16 24 20-14-6 36z", Y))
    + [[74, 110, 0], [246, 110, .6], [98, 74, 1.2], [226, 74, 1.8]].map(([x, y, d]) => At(x, y, A("rise", 2.4, heart(P), "center", `animation-delay:-${d}s`))).join("")]
];
// Categorias sem cena própria mostram a urna.
const OTHER = () => floor + F("M84 158l10-62h132l10 62z", P) + R(82, 82, 156, 16, K) + At(160, 62, A("bob", 1.4, R(-34, -20, 68, 40, W, 3) + L("M-34-20L0 6l34-26"))) + T(160, 136, "?", W, 36);

window.cena = name => {
  const hit = SCENES.find(([re]) => re.test(name.toLowerCase()));
  return `<svg class="cena" viewBox="0 0 320 166" aria-hidden="true" stroke="${K}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">${(hit ? hit[1] : OTHER)()}</svg>`;
};
}

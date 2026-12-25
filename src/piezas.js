// Una pieza viva por juego, dibujada en la misma rejilla que el tramado (medio bloque por celda). Cada una espera quieta y arranca de cero al llegar a su sección
const CREMA = "#f4efe5", ROJO = "#e62d1f", DOS = Math.PI * 2, quieto = matchMedia("(prefers-reduced-motion: reduce)"), clavado = matchMedia("not ((pointer: coarse) or (max-aspect-ratio: 1))");
const CIFRAS = { 2: "111001111100111", 3: "111001111001111", "-": "000000111000000" };
// circuito propio: unos puntos unidos con curvas (Catmull-Rom), en 240 pasos
const CURVAS = [[6, 22], [5, 9], [14, 4], [24, 8], [30, 15], [39, 14], [43, 5], [56, 3], [73, 6], [74, 15], [62, 16], [57, 21], [44, 23], [24, 23]];
const pista = Array.from({ length: 240 }, (_, i) => { const n = CURVAS.length, u = i / 240 * n, k = Math.floor(u), f = u - k, [a, b, c, d] = [-1, 0, 1, 2].map((q) => CURVAS[(k + q + n) % n]); return [0, 1].map((e) => b[e] + f * .5 * (c[e] - a[e] + f * (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e] + f * (3 * (b[e] - c[e]) + d[e] - a[e])))); });
const rafaga = Array.from({ length: 30 }, (_, i) => [39 + (i < 8 ? Math.sin(i * 1.7) * .8 : Math.sin((i - 8) * .42) * 17), 21 - Math.min(i, 9) * 1.75 - Math.sin(i * 2.3) * (i > 8 ? 1.6 : 0)]);
const aros = [[15, 15], [40, 15], [65, 15]], golpes = [-9, -9, -9]; let seguidos = 0;
const TURNOS = [["Tux usa sudo.", 1, .38], ["Es muy eficaz.", 1, .38], ["El rival contraataca.", .55, .38], ["Tux usa sudo.", .55, 0], ["Tux gana el combate.", .55, 0]];
const aro = (p, x, y, r, c) => { for (let a = 0; a < DOS; a += .5 / r) p(x + r * Math.cos(a), y + r * Math.sin(a), c); };
const PIEZAS = {
  // la ráfaga: 24 balas que suben y se abren; el cargador se vacía debajo, con su bala al lado
  cs2(p, t, luz, medio) {
    const n = Math.min(24, Math.floor(t % 4.6 * 9));
    for (const [x, y, w, h, c] of [[2, 17, 1, 1, luz], [1, 18, 3, 2, luz], [0, 20, 5, 2, luz], [0, 22, 5, 5, CREMA], [1, 27, 3, 1, CREMA], [0, 28, 5, 2, CREMA]]) p(x, y, c, w, h);
    for (let i = 0; i < 24; i++) p(8 + i * 3, 27, i < 24 - n ? CREMA : medio, 1, 3);
    for (let i = 0; i < n; i++) p(rafaga[i][0], rafaga[i][1], i > n - 3 && n < 24 ? CREMA : luz, 2, 2);
  },
  // ocho coches en un circuito; el rojo es el de Tux
  mariokart(p, t, luz, medio) {
    for (const [x, y] of pista) p(x - 1, y - 1, medio, 4, 3);
    for (let i = 0; i < 4; i++) p(pista[215][0] + i % 2, pista[215][1] - 1 + i, CREMA);
    for (const i of [7, 6, 5, 4, 3, 1, 0, 2]) { const [x, y] = pista[Math.floor(t * (38 + 2.2 * Math.sin(i * 2.1 + t * .3)) + 212 - i * 5) % 240]; p(x - 1, y - 1, i === 2 ? ROJO : CREMA, 3, 2); }
  },
  // tres círculos: hay que pulsarlos cuando se cierra el aro
  osu(p, t, luz, medio) {
    const v = t % 3.6;
    aros.forEach(([x, y], i) => {
      const d = v - .9 - i * .7, g = t - golpes[i];
      if (g < .45) { aro(p, x, y, 8 + g * 14, CREMA); for (let r = 1; r < 8; r += 1) aro(p, x, y, r, CREMA); return; }
      if (d < -.9 || d > .35) { aro(p, x, y, 8, medio); return; }
      aro(p, x, y, 8, CREMA); aro(p, x, y, 7, CREMA); p(x - 1, y - 1, luz, 3, 3); if (d < 0) aro(p, x, y, 8 - d * 7, luz);
    });
  },
  // dos barras de vida; el texto va debajo
  pokemon(p, t, luz, medio, texto) {
    const v = t % 10 / 2, [frase, a, b] = TURNOS[Math.floor(v)], [, a0, b0] = TURNOS[Math.max(0, Math.floor(v) - 1)] , k = Math.min(1, v % 1 * 3);
    const barra = (x, y, n0, n1) => { p(x, y, medio, 40, 4); p(x, y, CREMA, Math.round(40 * (n0 + (n1 - n0) * k)), 4); };
    barra(40, 1, v < 1 ? 1 : b0, b); barra(0, 10, a0, a);
    texto(frase.slice(0, Math.ceil(v % 1 * 40)));
  },
  // el balón entra en la portería y sube el marcador
  rocketleague(p, t, luz, medio) {
    const v = t % 4, k = Math.min(1, v / 1.7), gol = k === 1;
    for (let y = 9; y < 26; y += 2) for (let x = 67; x < 79; x += 2) p(x, y, gol && v < 2.3 ? CREMA : medio);
    p(79, 7, CREMA, 1, 20); p(65, 7, CREMA, 15, 1); p(0, 27, luz, 80, 1);
    const en = (q) => [2 + q * 68, 24 - Math.sin(q * 2.6) * 21];
    for (let q = 0; q < k; q += .045) p(...en(q), luz); const [x, y] = en(k); p(x - 1, y - 1, CREMA, 3, 3);
    [gol ? 3 : 2, "-", 2].forEach((c, n) => [...CIFRAS[c]].forEach((b, i) => +b && p(27 + n * 5 + i % 3, 19 + Math.floor(i / 3), CREMA)));
  },
  // el cuadro del torneo sube ronda a ronda hasta el podio
  cuadro(p, t, luz, medio) {
    const v = t % 9, gana = [[1, 2, 5, 6], [1, 2], [1], [0]], X = (r, i) => Math.round((i + .5) * (8 << r)) - 1, Y = (r) => 19 - r * 6;
    const sube = (r, i, k, c) => { const x = X(r, i), y = Y(r), hasta = r < 3 ? X(r + 1, i >> 1) : x, d = Math.sign(hasta - x), n = Math.round(k * (6 + Math.abs(hasta - x))); for (let j = 0; j <= n; j++) j < 4 ? p(x, y - j, c) : j < 4 + Math.abs(hasta - x) ? p(x + d * (j - 3), y - 3, c) : p(hasta, y - 3 - (j - 3 - Math.abs(hasta - x)), c); };
    for (let r = 0; r < 3; r++) for (let i = 0; i < 8 >> r; i++) sube(r, i, 1, medio);
    for (let i = 0; i < 8; i++) p(X(0, i) - 2, 20, luz, 5, 1);
    for (let r = 0; r < 3; r++) if (v > .8 + r * 1.3) for (const i of gana[r]) sube(r, i, Math.min(1, v - .8 - r * 1.3), r === 2 ? CREMA : luz);
  },
};
const TONOS = { "#04262a": ["#3f9f9f", "#0b484e"], "#040709": ["#647a80", "#17252a"], "#e62d1f": ["#ff9d85", "#9c1a12"] };
const lista = [...document.querySelectorAll("canvas[data-pieza]")].map((el) => {
  const c = el.getContext("2d"), dentro = el.closest("[data-fondo]"), dice = el.parentElement.querySelector(".dice");
  const p = (x, y, color, w = 1, h = 1) => { c.fillStyle = color; c.fillRect(Math.round(x), Math.round(y), w, h); };
  return { el, dentro, dice, desde: 0, pinta: (t) => { c.clearRect(0, 0, el.width, el.height); PIEZAS[el.dataset.pieza](p, t, ...TONOS[dentro.dataset.fondo], (s) => { if (dice.textContent !== s) dice.textContent = s; }); } };
});
const ahora = () => performance.now() / 1000, fijo = { cs2: 4, mariokart: 3, osu: 1.4, pokemon: 1.9, rocketleague: 3, cuadro: 6 };
lista.forEach((q) => q.pinta(quieto.matches ? fijo[q.el.dataset.pieza] : 0));
setInterval(() => {
  if (document.hidden || quieto.matches) return;
  for (const q of lista) {
    const r = q.dentro.getBoundingClientRect(), h = innerHeight;
    if (r.top > h || r.bottom < 0) { if (q.desde) { q.desde = 0; q.pinta(0); } continue; } // fuera: vuelve al principio
    // con el dedo se para en cualquier sitio: la sección ya casi ha llegado y la pieza se ve entera
    if (!q.desde && (clavado.matches ? r.top < h * .1 : r.top < h * .25 && q.el.getBoundingClientRect().bottom < h * .9)) { q.desde = ahora(); golpes.fill(-9); }
    if (q.desde) q.pinta(ahora() - q.desde);
  }
}, 66);
const osu = lista.find((q) => q.el.dataset.pieza === "osu");
osu?.el.addEventListener("pointerdown", (e) => {
  const x = e.offsetX / osu.el.clientWidth * 80, y = e.offsetY / osu.el.clientHeight * 30, i = aros.findIndex(([a, b]) => Math.hypot(a - x, b - y) < 10); if (i < 0) return;
  if (!osu.desde) return; const t = ahora() - osu.desde, d = t % 3.6 - .9 - i * .7, bien = Math.abs(d) < .3; if (bien) golpes[i] = t; seguidos = bien ? seguidos + 1 : 0;
  osu.dice.textContent = bien ? `${seguidos} seguid${seguidos === 1 ? "o" : "os"}` : d < 0 ? "Muy pronto" : "Muy tarde";
});

// La página de participantes: marca el juego elegido, el cambio en bloques, el grano del papel y el sitio de cada Tux, tramado una vez
const quieto = matchMedia("(prefers-reduced-motion: reduce)"), enlaces = [...document.querySelectorAll(".filtros a")];
const marca = () => { const h = enlaces.some((a) => a.hash === location.hash) ? location.hash : "#lista"; for (const a of enlaces) if (a.hash === h) { a.setAttribute("aria-current", "true"); a.scrollIntoView({ block: "nearest", inline: "center" }); } else a.removeAttribute("aria-current"); };
for (const a of enlaces) a.addEventListener("click", (e) => {
  if (!document.startViewTransition || quieto.matches || e.ctrlKey || e.metaKey || e.shiftKey || a.hash === location.hash) return;
  e.preventDefault(); document.startViewTransition(() => { location.hash = a.hash; marca(); }).ready.catch(() => {}); // si el navegador la cancela, el cambio se hace igual
});
addEventListener("hashchange", marca); if (location.hash) marca();

const lienzo = (w, h) => { const c = Object.assign(document.createElement("canvas"), { width: w, height: h }); return [c, c.getContext("2d", { willReadFrequently: true })]; };
// el de tramado.js: uno de cada cuatro puntitos, más oscuro que el rojo o más claro que los fondos oscuros
const grano = (color, fuerza) => { const [c, x] = lienzo(256, 256); x.fillStyle = color; for (let i = 0; i < 65536; i++) { const g = Math.random(); if (g > .75) { x.globalAlpha = (g - .75) * 4 * fuerza; x.fillRect(i % 256, i >> 8, 1, 1); } } return `url(${c.toDataURL()})`; };
const claro = grano("#000", .1), oscuro = grano("#fff", .035);
for (const el of document.querySelectorAll(".cabeza, .filtros")) el.style.setProperty("--grano", claro);

const TONOS = { "#04262a": ["#021417", "#0b484e", "#3f9f9f"], "#040709": ["#010203", "#17252a", "#647a80"], "#e62d1f": ["#9c1a12", "#d3271b", "#ff7a5c"] };
const bayer = (x, y) => { let v = 0; for (let i = 0; i < 3; i++) { const a = x >> i & 1, b = y >> i & 1; v |= (a ^ b) << 5 - 2 * i | b << 4 - 2 * i; } return (v + .5) / 64; };
for (const s of document.querySelectorAll("section[data-fondo]")) {
  s.style.setProperty("--grano", s.dataset.fondo === "#e62d1f" ? claro : oscuro);
  const img = s.querySelector("img.lugar"), tonos = TONOS[s.dataset.fondo].map((t) => [1, 3, 5].map((i) => parseInt(t.slice(i, i + 2), 16)));
  const trama = () => {
    if (!img.clientWidth || !img.naturalWidth || img.nextElementSibling) return; const W = Math.round(img.clientWidth / 3), H = Math.round(W * img.naturalHeight / img.naturalWidth), [c, x] = lienzo(W, H); x.drawImage(img, 0, 0, W, H);
    const d = x.getImageData(0, 0, W, H), p = d.data, azar = Array.from({ length: Math.ceil(W / 4) * Math.ceil(H / 4) }, Math.random), ve = azar.map((z, i) => { const n = Math.ceil(W / 4), X = Math.min(W - 1, i % n * 4 + 2), Y = Math.min(H - 1, Math.floor(i / n) * 4 + 2); return p[(Y * W + X) * 4 + 3] / 255 > z * .98 + .01; });
    for (let i = 0; i < W * H; i++) { const X = i % W, Y = Math.floor(i / W), v = p[i * 4] / 127.5; p.set(tonos[v < 1 ? +(v > bayer(X & 7, Y & 7)) : 1 + (v - 1 > bayer(X & 7, Y & 7))], i * 4); p[i * 4 + 3] = ve[(Y >> 2) * Math.ceil(W / 4) + (X >> 2)] ? 255 : 0; }
    x.putImageData(d, 0, 0); c.className = "lugar"; c.setAttribute("aria-hidden", "true"); img.after(c);
  };
  img.addEventListener("load", trama); new ResizeObserver(trama).observe(img); // si cargó escondida por un filtro, se pinta al verse
}

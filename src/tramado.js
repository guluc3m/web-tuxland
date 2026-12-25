// Un solo lienzo detrás de la página. Cada escena es un color con un Tux y el sitio donde está. Al bajar, la siguiente corrompe a la anterior en bloques:
// unos sueltos al principio, racimos que crecen a distinta altura y, cada vez más deprisa, todo. No hay banda ni borde recto, y un bloque cambiado no vuelve atrás.
const FRAG = `#version 300 es
precision highp float;
uniform sampler2D A, B, LA, LB, P; uniform vec4 rA, rB, sA, sB; uniform vec3 fA, fB; uniform mat3 tA, tB; uniform vec2 res; uniform float cel, avance, entra, fot, lleno, seg, semilla;
out vec4 o;
float bayer(vec2 c){ int x=int(mod(c.x,8.)), y=int(mod(c.y,8.)), v=0; for(int i=0;i<3;i++){ int a=(x>>i)&1, b=(y>>i)&1; v |= ((a^b)<<(5-2*i)) | (b<<(4-2*i)); } return (float(v)+.5)/64.; }
float azar(vec2 p){ p = fract(p*vec2(.1031,.1030)); p += dot(p, p.yx+33.33); return fract((p.x+p.y)*p.x*7.); }
float ruido(vec2 p){ vec2 i = floor(p), f = fract(p); f *= f*(3.-2.*f); return mix(mix(azar(i),azar(i+vec2(1,0)),f.x), mix(azar(i+vec2(0,1)),azar(i+1.),f.x), f.y); }
// borde de las manchas: cada píxel grande se forma por pasos según lo que le falta (d): puntos de Bayer, cuartos medianos y el bloque entero
bool paso(float k, vec2 c, float th){
  float d = azar(floor(c/4.))*.98+.01-k; if(d<=0.) return true; if(k<=0.) return false;
  if(d<.2 && azar(floor(c/2.)+71.)>d*4.) return true;
  return th<.55*min(1.,k*8.)*clamp((.5-d)/.3,0.,1.);
}
vec4 lee(sampler2D s, vec4 r, float f, float ll, vec2 p){
  vec2 u = (p-r.xy)/r.zw;
  if(ll>.5) return textureLod(s, clamp(u,0.,1.), 0.);
  if(r.z<1. || u.x<0. || u.x>1. || u.y<0. || u.y>1.) return vec4(0);
  // nivel a mano: con texture(), la gráfica lo calcula mal en el borde de la caja y deja una raya
  return textureLod(s, vec2((u.x*.998+.001+f)/3., u.y), max(0., log2(float(textureSize(s,0).x)/(3.*r.z))));
}
vec3 tono(float v, float th, mat3 T){ v *= 2.; return v<1. ? (v>th ? T[1] : T[0]) : (v-1.>th ? T[2] : T[1]); }
// el sitio: gris -> tres tonos, y un borde de mancha que respira y se deshace en el fondo
vec3 sitio(sampler2D s, vec4 r, vec3 f, mat3 T, vec2 q, vec2 c, float th){
  vec2 u = (q-r.xy)/r.zw, v = ((floor(c/4.)+.5)*4.*cel-r.xy)/r.zw;
  if(r.z<1. || u.x<0. || u.x>1. || u.y<0. || u.y>1.) return f;
  float n = max(0., log2(float(textureSize(s,0).x)*cel/r.z)), a = textureLod(s, v+.012*vec2(sin(v.y*9.+seg*1.2), sin(v.x*8.+seg)), 2.).a;
  return paso(a,c,th) ? tono(textureLod(s,u,n).r, th, T) : f;
}
void main(){
  vec2 p = vec2(gl_FragCoord.x, res.y-gl_FragCoord.y), c = floor(p/cel), q = (c+.5)*cel, C = floor(c/4.); float th = bayer(c), y = (C.y+.5)*4.*cel/res.y, z = azar(C);
  // cuánto resiste cada bloque: lo que le falta desde abajo, el racimo en que está y su propia suerte
  vec2 S = C+semilla; float racimo = .65*ruido(S/11.)+.35*ruido(S/4.+30.);
  float aguante = lleno>.5 ? (1.-y)+.14*racimo+.2*z+.95*racimo*smoothstep(.35,.7,1.-y) : .45*(1.-y)+.75*racimo+.22*z;
  bool es = aguante<avance || entra*1.35-y<.35*z;
  vec4 x; vec3 s = vec3(0);
  if(es){ x = lee(B,rB,fot,0.,p); if(x.a<.99) s = sitio(LB,sB,fB,tB,q,c,th); } else { x = lee(A,rA,fot,lleno,p); if(x.a<.99) s = sitio(LA,sA,fA,tA,q,c,th); }
  s += (textureLod(P, p/512., 0.).r-.5)*(.11+.22*max(s.r,s.g)); // papel: solo en los fondos
  o = vec4(mix(s,x.rgb,x.a), 1);
}`;
// sombra, medio y luz de cada fondo: el tramado nunca sale de su color
const TONOS = { "#04262a": ["#021417", "#0b484e", "#3f9f9f"], "#040709": ["#010203", "#17252a", "#647a80"], "#e62d1f": ["#9c1a12", "#d3271b", "#ff7a5c"] };
const $ = (s) => document.querySelector(s), raiz = document.documentElement, lienzo = $("#lienzo"), gl = lienzo.getContext("webgl2", { alpha: false });
if (gl) {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)"), tope = (v) => Math.min(1, Math.max(0, v)), suave = (v) => 1 - (1 - v) ** 3;
  const sh = (tipo, src) => { const s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(pr, s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(s); };
  const pr = gl.createProgram();
  sh(gl.VERTEX_SHADER, "#version 300 es\nvoid main(){ gl_Position = vec4(vec2(gl_VertexID<<1&2, gl_VertexID&2)*2.-1., 0, 1); }");
  sh(gl.FRAGMENT_SHADER, FRAG); gl.linkProgram(pr); gl.useProgram(pr);
  const u = Object.fromEntries("A B LA LB P rA rB sA sB fA fB tA tB res cel avance entra fot lleno seg semilla".split(" ").map((n) => [n, gl.getUniformLocation(pr, n)]));
  ["A", "B", "LA", "LB", "P"].forEach((n, i) => gl.uniform1i(u[n], i)); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  const pide = () => { pedido ||= requestAnimationFrame(pinta); };
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const textura = (img) => {      // vacía hasta que carga la imagen
    const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    const sube = async () => { const dibujo = await createImageBitmap(img, { premultiplyAlpha: "none" }); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, dibujo); dibujo.close(); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); for (const e of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, e, gl.CLAMP_TO_EDGE); if (img === fondo) t0 = Math.min(t0, performance.now()); pide(); };
    if (img) { img.addEventListener("load", sube); if (img.complete && img.naturalWidth) sube(); }
    return x;
  };
  const mide = () => { for (const s of secciones) { s.y = s.el.offsetTop; s.h = s.el.offsetHeight; } largo = pista.offsetHeight; borde = +getComputedStyle(pista).getPropertyValue("--borde"); pide(); };
  // hoja de papel: relieve de grano y fibras con luz rasante, más unos manchones suaves. Se repite en espejo, sin costuras
  const papel = () => {
    const n = 512, x = new OffscreenCanvas(n, n).getContext("2d"), al = Math.random, o = new Uint8Array(n * n);
    const capa = (paso, a) => { const k = Math.ceil(n / paso), m = new OffscreenCanvas(k, k), y = m.getContext("2d"), d = y.createImageData(k, k); for (let i = 0; i < k * k; i++) { d.data.fill(al() * 255, i * 4, i * 4 + 3); d.data[i * 4 + 3] = 255; } y.putImageData(d, 0, 0); x.globalAlpha = a; x.drawImage(m, 0, 0, n, n); };
    const lee = () => { const d = x.getImageData(0, 0, n, n).data; return (i) => d[i * 4]; };
    capa(70, 1); capa(24, .4); const mancha = lee();
    x.globalAlpha = 1; x.fillStyle = "#808080"; x.fillRect(0, 0, n, n); capa(1.5, .45); capa(3.5, .5); x.lineWidth = 1.1;
    for (let i = 0; i < 1500; i++) { const a = al() * n, b = al() * n, g = al() * 6.3, l = 6 + al() * 22, t = al() * 14 - 7; x.globalAlpha = .25 + al() * .35; x.strokeStyle = al() < .6 ? "#fff" : "#000"; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + Math.cos(g) * l / 2 - Math.sin(g) * t, b + Math.sin(g) * l / 2 + Math.cos(g) * t, a + Math.cos(g) * l, b + Math.sin(g) * l); x.stroke(); }
    const alto = lee(); for (let i = 0; i < n * n; i++) { const j = i % n && i >= n ? i - n - 1 : i; o[i] = Math.max(0, Math.min(255, 128 + (alto(i) - alto(j)) * .75 + (mancha(i) - 128) * .3)); }
    gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, n, n, 0, gl.RED, gl.UNSIGNED_BYTE, o); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); for (const e of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, e, gl.MIRRORED_REPEAT);
  };
  papel();
  const vacia = textura(), pista = $(".pista"), fondo = $("img.fondo");
  // t0: la entrada empieza cuando llega el cuadro. y persigue al scroll con inercia
  let y = scrollY, antes = 0, t0 = Infinity, pedido = 0, dpr = 1, enJuegos = false, largo = 0, borde = 0;
  // escenas: la portada, el rojo en que se deshace y una por cada sección con data-fondo
  const escena = (f, img, lugar, el) => ({ el, img, lugar, f: rgb(f), T: TONOS[f].flatMap(rgb), x: img ? textura(img) : vacia, l: lugar ? textura(lugar) : vacia });
  const secciones = [...document.querySelectorAll("[data-fondo]")].map((el) => escena(el.dataset.fondo, el.querySelector("img.tux"), el.querySelector("img.lugar"), el));
  const rojo = escena("#e62d1f"), pintura = escena("#04262a", fondo);
  const caja = (img) => { if (!img) return [0, 0, 0, 0]; const r = img.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map((v) => v * dpr); };
  function pinta(ahora) {
    pedido = 0; const w = innerWidth, h = lienzo.clientHeight, dt = Math.min(50, ahora - antes); antes = ahora; dpr = Math.min(devicePixelRatio || 1, 1.5);
    const W = Math.round(w * dpr), H = Math.round(h * dpr); if (lienzo.width !== W || lienzo.height !== H) { lienzo.width = W; lienzo.height = H; gl.viewport(0, 0, W, H); }
    y = quieto.matches || Math.abs(scrollY - y) < .3 ? scrollY : y + (scrollY - y) * (1 - Math.exp(-dt / 55));
    const llega = secciones.map((s) => tope(1 - (s.y - y) / h)), i = llega.findLastIndex((v) => v > 0); enJuegos = i >= 0;
    // --e entra, --x sale (con 0, sin suavizar: el texto sube como en una página normal), --q recorre la parada: el CSS mueve Tux y sitio a distinta velocidad
    secciones.forEach((s, n) => {
      if (!s.img) return; const e = llega[n], x = llega[n + 1] ?? 0;
      s.el.classList.toggle("cerca", s.y - y < h * 2.5 && x < 1);
      if (e > 0 && x < 1) for (const [k, v] of [["--e0", e], ["--x0", x], ["--e", suave(e)], ["--x", x * x], ["--q", tope((y - s.y + h) / (s.h + h))]]) s.el.style.setProperty(k, v.toFixed(4));
    });
    // avance: sube despacio y se acelera. En la portada parte de --borde, la altura desde la que todo es rojo
    let a = pintura, b = rojo, avance = 1.34 - borde + (borde + .8) * tope(y / Math.max(1, largo - h)) ** 1.5;
    if (i >= 0) { a = secciones[i - 1] ?? rojo; b = secciones[i]; avance = 1.43 * llega[i] ** 1.6; }
    const entra = i >= 0 || (quieto.matches && t0 < Infinity) ? 1 : tope((ahora - t0) / 1100);
    [[a, "A", 0], [b, "B", 1]].forEach(([s, l, n]) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, s.x); gl.activeTexture(gl.TEXTURE2 + n); gl.bindTexture(gl.TEXTURE_2D, s.l); gl.uniform4fv(u["r" + l], caja(s.img)); gl.uniform4fv(u["s" + l], caja(s.lugar)); gl.uniform3fv(u["f" + l], s.f); gl.uniformMatrix3fv(u["t" + l], false, s.T); });
    // vaivén de péndulo: se para en los extremos y siempre pasa por el dibujo del medio (0)
    const v = quieto.matches ? 0 : Math.sin(ahora / 190);
    for (const [k, n] of Object.entries({ cel: Math.round((w < 700 ? 2 : 3) * dpr), avance, entra, lleno: +(a === pintura), semilla: i * 17 + 17, seg: quieto.matches ? 0 : ahora / 1000 % 3600, fot: v > .5 ? 1 : v < -.5 ? 2 : 0 })) gl.uniform1f(u[k], n);
    gl.uniform2f(u.res, W, H); gl.drawArrays(gl.TRIANGLES, 0, 3);
    if ((entra < 1 && t0 < Infinity) || y !== scrollY) pide();
  }
  raiz.classList.add("gl"); addEventListener("scroll", pide, { passive: true }); addEventListener("resize", mide);
  setInterval(() => { if (enJuegos && !document.hidden && !quieto.matches) pide(); }, 33);
  mide(); document.fonts.ready.then(mide);
}

// Un solo lienzo detrás de la página. Cada escena es un color con un Tux y el sitio donde está. Al bajar, la siguiente sube con el canto roto en píxeles,
// como en el cartel, y tapa a la anterior: el canto es parte de la página, va a la velocidad del texto y sus bloques no parpadean.
const FRAG = `#version 300 es
precision highp float;
uniform sampler2D A, B, LA, LB; uniform vec4 rA, rB, sA, sB; uniform vec3 fA, fB; uniform mat3 tA, tB; uniform vec2 res; uniform float cel, Y, banda, adel, entra, fot, lleno;
out vec4 o;
float bayer(vec2 c){ int x=int(mod(c.x,8.)), y=int(mod(c.y,8.)), v=0; for(int i=0;i<3;i++){ int a=(x>>i)&1, b=(y>>i)&1; v |= ((a^b)<<(5-2*i)) | (b<<(4-2*i)); } return (float(v)+.5)/64.; }
float azar(vec2 p){ p = fract(p*vec2(.1031,.1030)); p += dot(p, p.yx+33.33); return fract((p.x+p.y)*p.x*7.); }
float ruido(vec2 p){ vec2 i = floor(p), f = fract(p); f *= f*(3.-2.*f); return mix(mix(azar(i),azar(i+vec2(1,0)),f.x), mix(azar(i+vec2(0,1)),azar(i+1.),f.x), f.y); }
// el reparto del cartel: bloques enteros al azar, algo agrupados, y cuartos de bloque abriendo camino. k = 0 nada, 1 todo; un bloque encendido no se apaga al subir k
bool paso(float k, vec2 r, float lado){
  if(k<=0.) return false;
  vec2 C = floor(r/lado); float T = clamp((.8*azar(C)+.2*smoothstep(.15,.85,ruido(C/3.))-.07)/.86, .012, .995);
  return k>T || (T<.4 && k>T*(.25+.75*azar(floor(r/lado*2.)+71.)));
}
vec4 lee(sampler2D s, vec4 r, float ll, vec2 p){
  vec2 u = (p-r.xy)/r.zw;
  if(ll>.5) return textureLod(s, clamp(u,0.,1.), 0.);
  if(r.z<1. || u.x<0. || u.x>1. || u.y<0. || u.y>1.) return vec4(0);
  // nivel a mano: con texture(), la gráfica lo calcula mal en el borde de la caja y deja una raya
  return textureLod(s, vec2((u.x*.998+.001+fot)/3., u.y), max(0., log2(float(textureSize(s,0).x)/(3.*r.z))));
}
// el sitio: gris -> tres tonos en matriz de Bayer; el borde, solo en el tono medio, se deshace en bloques. La rejilla va pegada a la mancha
vec3 sitio(sampler2D s, vec4 r, vec3 f, mat3 T, vec2 p){
  vec2 d = p-r.xy, c = floor(d/cel), C = floor(d/cel/2.);
  if(r.z<1. || d.x<0. || d.x>r.z || d.y<0. || d.y>r.w) return f;
  float a = textureLod(s, (C+.5)*2.*cel/r.zw, 1.).a, v = 2.*textureLod(s, (c+.5)*cel/r.zw, max(0., log2(float(textureSize(s,0).x)*cel/r.z))).r, th = bayer(c);
  if(!paso(a, d, 2.*cel)) return f;
  return a<.35+.4*azar(C) ? T[1] : v<1. ? (v>th ? T[1] : T[0]) : (v-1.>th ? T[2] : T[1]);
}
void main(){
  vec2 p = vec2(gl_FragCoord.x, res.y-gl_FragCoord.y), r = vec2(p.x, p.y-Y); float lado = 4.*cel, fila = (floor(r.y/lado)+.5)*lado;
  // el canto roto de la escena que llega (B), que sube con la página y tapa a la anterior (A)
  float k = pow(clamp((fila+adel)/banda, 0., 1.), 1.2);
  k = max(k, 1.-smoothstep(0.,.35,entra*1.35-(fila+Y)/res.y));
  vec4 x; vec3 s = vec3(0);
  if(paso(k, r, lado)){ x = lee(B,rB,0.,p); if(x.a<.99) s = sitio(LB,sB,fB,tB,p); } else { x = lee(A,rA,lleno,p); if(x.a<.99) s = sitio(LA,sA,fA,tA,p); }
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
  const u = Object.fromEntries("A B LA LB rA rB sA sB fA fB tA tB res cel Y banda adel entra fot lleno".split(" ").map((n) => [n, gl.getUniformLocation(pr, n)]));
  ["A", "B", "LA", "LB"].forEach((n, i) => gl.uniform1i(u[n], i)); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  const pide = () => { pedido ||= requestAnimationFrame(pinta); };
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const textura = (img) => {      // vacía hasta que carga la imagen
    const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    const sube = async () => { const dibujo = await createImageBitmap(img, { premultiplyAlpha: "none" }); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, dibujo); dibujo.close(); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); for (const e of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, e, gl.CLAMP_TO_EDGE); if (img === fondo) t0 = Math.min(t0, performance.now()); pide(); };
    if (img) { img.addEventListener("load", sube); if (img.complete && img.naturalWidth) sube(); }
    return x;
  };
  const mide = () => { for (const s of secciones) { s.y = s.el.offsetTop; s.h = s.el.offsetHeight; } borde = $("h1").getBoundingClientRect().top - $(".portada").getBoundingClientRect().top; pide(); };
  const vacia = textura(), fondo = $("img.fondo");
  // t0: la entrada empieza cuando llega el cuadro. y persigue al scroll con inercia
  let y = scrollY, antes = 0, t0 = Infinity, pedido = 0, dpr = 1, enJuegos = false, borde = 0, ultimo = 0;
  // escenas: la portada, el rojo en que se deshace y una por cada sección con data-fondo
  const escena = (f, img, lugar, el) => ({ el, img, lugar, f: rgb(f), T: TONOS[f].flatMap(rgb), x: img ? textura(img) : vacia, l: lugar ? textura(lugar) : vacia });
  const secciones = [...document.querySelectorAll("[data-fondo]")].map((el) => escena(el.dataset.fondo, el.querySelector("img.tux"), el.querySelector("img.lugar"), el));
  const rojo = escena("#e62d1f"), pintura = escena("#04262a", fondo);
  const caja = (img) => { if (!img) return [0, 0, 0, 0]; const r = img.getBoundingClientRect(); return [Math.round(r.x * dpr), Math.round(r.y * dpr), r.width * dpr, r.height * dpr]; };
  // vaivén de péndulo: se para en los extremos y siempre pasa por el dibujo del medio (0)
  const dibujo = () => { const v = quieto.matches ? 0 : Math.sin(performance.now() / 190); return v > .5 ? 1 : v < -.5 ? 2 : 0; };
  function pinta(ahora) {
    pedido = 0; const w = innerWidth, h = lienzo.clientHeight, dt = Math.min(50, ahora - antes); antes = ahora; dpr = Math.min(devicePixelRatio || 1, 1.5);
    const W = Math.round(w * dpr), H = Math.round(h * dpr); if (lienzo.width !== W || lienzo.height !== H) { lienzo.width = W; lienzo.height = H; gl.viewport(0, 0, W, H); }
    y = quieto.matches || Math.abs(scrollY - y) < .3 ? scrollY : y + (scrollY - y) * (1 - Math.exp(-dt / 55));
    const movil = w < 700, banda = Math.min(movil ? 168 : 252, h * .3); // alto del canto
    const llega = secciones.map((s) => tope(1 - (s.y - y) / h)), i = llega.findLastIndex((v) => v > 0); enJuegos = i >= 0;
    // --e entra, --x sale (con 0, sin suavizar: el texto sube como en una página normal), --q recorre la parada: el CSS mueve Tux y sitio a distinta velocidad
    secciones.forEach((s, n) => {
      if (!s.img) return; const e = llega[n], x = llega[n + 1] ?? 0;
      s.el.classList.toggle("cerca", s.y - y < h * 2.5 && (secciones[n + 1]?.y ?? Infinity) - y > -banda);
      if (e > 0 && x < 1) for (const [k, v] of [["--e0", e], ["--x0", x], ["--e", suave(e)], ["--x", x * x], ["--q", tope((y - s.y + h) / (s.h + h))]]) s.el.style.setProperty(k, v.toFixed(4));
    });
    // Y: dónde empieza el canto; adel: cuánto se adelanta. En la portada acaba donde empieza el rótulo; en la última, se completa al llegar arriba
    let a = pintura, b = rojo, Y = borde - banda - y, adel = 0;
    if (i >= 0) { a = secciones[i - 1] ?? rojo; b = secciones[i]; Y = b.y - y; adel = i === secciones.length - 1 ? banda * (1 - Y / h) : (movil ? -72 : -108) * Math.max(0, Y / h); }
    const entra = i >= 0 || (quieto.matches && t0 < Infinity) ? 1 : tope((ahora - t0) / 1100);
    [[a, "A", 0], [b, "B", 1]].forEach(([s, l, n]) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, s.x); gl.activeTexture(gl.TEXTURE2 + n); gl.bindTexture(gl.TEXTURE_2D, s.l); gl.uniform4fv(u["r" + l], caja(s.img)); gl.uniform4fv(u["s" + l], caja(s.lugar)); gl.uniform3fv(u["f" + l], s.f); gl.uniformMatrix3fv(u["t" + l], false, s.T); });
    ultimo = dibujo();
    for (const [k, n] of Object.entries({ cel: Math.round((movil ? 2 : 3) * dpr), Y: Math.round(Y * dpr), banda: banda * dpr, adel: adel * dpr, entra, lleno: +(a === pintura), fot: ultimo })) gl.uniform1f(u[k], n);
    gl.uniform2f(u.res, W, H); gl.drawArrays(gl.TRIANGLES, 0, 3);
    if ((entra < 1 && t0 < Infinity) || y !== scrollY) pide();
  }
  raiz.classList.add("gl"); addEventListener("scroll", pide, { passive: true }); addEventListener("resize", mide);
  setInterval(() => { if (enJuegos && !document.hidden && dibujo() !== ultimo) pide(); }, 33);
  mide(); document.fonts.ready.then(mide);
}

// Un solo lienzo detrás de la página. Cada escena es un color con un Tux y el sitio donde está; al bajar, una se deshace en la siguiente:
// pintura -> tres tonos del fondo -> los tres tonos de la siguiente -> pintura. Matriz ordenada limpia, sin ruido y sin blanco.
const FRAG = `#version 300 es
precision highp float;
uniform sampler2D A, B, LA, LB; uniform vec4 rA, rB, sA, sB; uniform vec3 fA, fB; uniform mat3 tA, tB; uniform vec2 res, raton; uniform float cel, t, span, entra, calor, fot, lleno, seg, radio;
out vec4 o;
float bayer(vec2 c){ int x=int(mod(c.x,8.)), y=int(mod(c.y,8.)), v=0; for(int i=0;i<3;i++){ int a=(x>>i)&1, b=(y>>i)&1; v |= ((a^b)<<(5-2*i)) | (b<<(4-2*i)); } return (float(v)+.5)/64.; }
vec4 lee(sampler2D s, vec4 r, float f, float ll, vec2 p){
  vec2 u = (p-r.xy)/r.zw;
  if(ll>.5) return textureLod(s, clamp(u,0.,1.), 0.);
  if(r.z<1. || u.x<0. || u.x>1. || u.y<0. || u.y>1.) return vec4(0);
  // nivel a mano: con texture(), la gráfica lo calcula mal en el borde de la caja y deja una raya
  return textureLod(s, vec2((u.x*.998+.001+f)/3., u.y), max(0., log2(float(textureSize(s,0).x)/(3.*r.z))));
}
vec3 tono(float v, float th, mat3 T){ v *= 2.; return v<1. ? (v>th ? T[1] : T[0]) : (v-1.>th ? T[2] : T[1]); }
// el sitio: gris -> tres tonos, y un borde de mancha que respira y se deshace en el fondo
vec3 sitio(sampler2D s, vec4 r, vec3 f, mat3 T, vec2 q, float th, float th2){
  vec2 u = (q-r.xy)/r.zw;
  if(r.z<1. || u.x<0. || u.x>1. || u.y<0. || u.y>1.) return f;
  float n = max(0., log2(float(textureSize(s,0).x)*cel/r.z)), a = textureLod(s, u+.018*vec2(sin(u.y*9.+seg*.8), sin(u.x*8.+seg*.65)), 2.).a;
  return a>th2 ? tono(textureLod(s,u,n).r, th, T) : f;
}
vec3 tinta(vec4 c, vec3 f, float th, mat3 T, float ll){
  if(c.a<.5) return f;
  float l = smoothstep(.04,.8,dot(c.rgb,vec3(.3,.59,.11)));
  return ll>.5 ? (l*1.3>th ? T[1] : T[0]) : tono(l, th, T);
}
void main(){
  vec2 p = vec2(gl_FragCoord.x, res.y-gl_FragCoord.y), c = floor(p/cel), q = (c+.5)*cel;
  float th = bayer(c), m = bayer(c+vec2(3,5)), u = q.x/res.x, y = q.y/res.y;
  float onda = .06*sin(u*5.3+1.7+t*2.)+.035*sin(u*11.7+.4-t*3.);
  float k = clamp((t*(1.+span+.2)-.1-(1.-y)+onda)/span, 0., 1.);
  float d = calor*(1.-smoothstep(.35,1.,distance(q,raton)/radio));
  if(lleno>.5) k -= d;
  k = max(k, 1.-smoothstep(0.,.35,entra*1.35-y));
  vec3 la = sitio(LA,sA,fA,tA,q,th,m), lb = sitio(LB,sB,fB,tB,q,th,m);
  vec4 a = lee(A,rA,fot,lleno,p), b = lee(B,rB,fot,0.,p);
  vec3 pa = mix(la,a.rgb,a.a), pb = mix(lb,b.rgb,b.a), ga = tinta(lee(A,rA,fot,lleno,q),la,th,tA,lleno), gb = tinta(lee(B,rB,fot,0.,q),lb,th,tB,0.);
  if(lleno<.5 && d>m){ pa = ga; pb = gb; }
  float z = k*3.;
  o = vec4(z<1. ? (m<z ? ga : pa) : z<2. ? (m<z-1. ? gb : ga) : (m<z-2. ? pb : gb), 1);
}`;
// sombra, medio y luz de cada fondo: el tramado nunca sale de su color
const TONOS = { "#04262a": ["#021417", "#0b484e", "#3f9f9f"], "#040709": ["#010203", "#17252a", "#647a80"], "#e62d1f": ["#9c1a12", "#d3271b", "#ff7a5c"] };
const RADIO = 80; // del cursor, en píxeles fijos: unas cuatro veces el puntero
const $ = (s) => document.querySelector(s), raiz = document.documentElement, lienzo = $("#lienzo"), gl = lienzo.getContext("webgl2", { alpha: false });
if (gl) {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)"), tope = (v) => Math.min(1, Math.max(0, v)), suave = (v) => 1 - (1 - v) ** 3;
  const sh = (tipo, src) => { const s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(pr, s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(s); };
  const pr = gl.createProgram();
  sh(gl.VERTEX_SHADER, "#version 300 es\nvoid main(){ gl_Position = vec4(vec2(gl_VertexID<<1&2, gl_VertexID&2)*2.-1., 0, 1); }");
  sh(gl.FRAGMENT_SHADER, FRAG); gl.linkProgram(pr); gl.useProgram(pr);
  const u = Object.fromEntries("A B LA LB rA rB sA sB fA fB tA tB res raton cel t span entra calor fot lleno seg radio".split(" ").map((n) => [n, gl.getUniformLocation(pr, n)]));
  ["A", "B", "LA", "LB"].forEach((n, i) => gl.uniform1i(u[n], i)); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  const pide = () => { pedido ||= requestAnimationFrame(pinta); };
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const textura = (img) => {      // vacía hasta que carga la imagen
    const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    const sube = () => { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); for (const e of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, e, gl.CLAMP_TO_EDGE); if (img === fondo) t0 = Math.min(t0, performance.now()); pide(); };
    if (img) { img.addEventListener("load", sube); if (img.complete && img.naturalWidth) sube(); }
    return x;
  };
  const vacia = textura(), pista = $(".pista"), fondo = $("img.fondo");
  // t0: la entrada empieza cuando llega el cuadro. y, rx, ry persiguen al scroll y al ratón con inercia
  let calor = 0, dentro = 0, rx = 0, ry = 0, mx = 0, my = 0, y = scrollY, antes = 0, t0 = Infinity, pedido = 0, dpr = 1, enJuegos = false;
  // escenas: la portada, el rojo en que se deshace y una por cada sección con data-fondo
  const escena = (f, img, lugar, el) => ({ el, img, lugar, f: rgb(f), T: TONOS[f].flatMap(rgb), x: img ? textura(img) : vacia, l: lugar ? textura(lugar) : vacia });
  const secciones = [...document.querySelectorAll("[data-fondo]")].map((el) => escena(el.dataset.fondo, el.querySelector("img.tux"), el.querySelector("img.lugar"), el));
  const rojo = escena("#e62d1f"), pintura = { ...escena("#04262a", fondo), T: ["#04262a", "#e62d1f", "#e62d1f"].flatMap(rgb) };
  const caja = (img) => { if (!img) return [0, 0, 0, 0]; const r = img.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map((v) => v * dpr); };
  function pinta(ahora) {
    pedido = 0; const w = innerWidth, h = lienzo.clientHeight, dt = Math.min(50, ahora - antes); antes = ahora; dpr = Math.min(devicePixelRatio || 1, 1.5);
    const W = Math.round(w * dpr), H = Math.round(h * dpr); if (lienzo.width !== W || lienzo.height !== H) { lienzo.width = W; lienzo.height = H; gl.viewport(0, 0, W, H); }
    const hacia = (de, a, ms, fin) => (quieto.matches || Math.abs(a - de) < fin ? a : de + (a - de) * (1 - Math.exp(-dt / ms)));
    y = hacia(y, scrollY, 110, .3); rx = hacia(rx, mx, 60, .3); ry = hacia(ry, my, 60, .3); calor = hacia(calor, dentro, 120, .01);
    const llega = secciones.map((s) => tope(1 - (s.el.offsetTop - y) / h)), i = llega.findLastIndex((v) => v > 0); enJuegos = i >= 0;
    // --e entra, --x sale, --q recorre la parada: el CSS mueve Tux y sitio a distinta velocidad
    secciones.forEach((s, n) => {
      if (!s.img) return; const e = llega[n], x = llega[n + 1] ?? 0;
      s.el.classList.toggle("cerca", s.el.offsetTop - y < h * 2.5 && x < 1); s.el.classList.toggle("dentro", e > .62 && x < .3);
      if (e > 0 && x < 1) for (const [k, v] of [["--e", suave(e)], ["--x", x * x], ["--q", tope((y - s.el.offsetTop + h) / (s.el.offsetHeight + h))]]) s.el.style.setProperty(k, v.toFixed(4));
    });
    if (dentro) { raiz.style.setProperty("--mx", (rx / w - .5).toFixed(3)); raiz.style.setProperty("--my", (ry / h - .5).toFixed(3)); }
    let a, b, t, ll = 0, span = .8;
    if (i < 0) { const q = tope(y / Math.max(1, pista.offsetHeight - h)), t1 = +getComputedStyle(pista).getPropertyValue("--borde"); a = pintura; b = rojo; span = .34; t = t1 + (1 - t1) * q; ll = 1; }
    else { a = i ? secciones[i - 1] : rojo; b = secciones[i]; t = llega[i]; }
    const entra = i >= 0 || (quieto.matches && t0 < Infinity) ? 1 : tope((ahora - t0) / 1100);
    [[a, "A", 0], [b, "B", 1]].forEach(([s, l, n]) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, s.x); gl.activeTexture(gl.TEXTURE2 + n); gl.bindTexture(gl.TEXTURE_2D, s.l); gl.uniform4fv(u["r" + l], caja(s.img)); gl.uniform4fv(u["s" + l], caja(s.lugar)); gl.uniform3fv(u["f" + l], s.f); gl.uniformMatrix3fv(u["t" + l], false, s.T); });
    // vaivén de péndulo: se para en los extremos y siempre pasa por el dibujo del medio (0)
    const v = quieto.matches ? 0 : Math.sin(ahora / 270);
    for (const [k, n] of Object.entries({ cel: Math.round((w < 700 ? 3 : 4) * dpr), t, span, entra, calor, lleno: ll, radio: RADIO * dpr, seg: quieto.matches ? 0 : ahora / 1000 % 3600, fot: v > .5 ? 1 : v < -.5 ? 2 : 0 })) gl.uniform1f(u[k], n);
    gl.uniform2f(u.res, W, H); gl.uniform2f(u.raton, rx * dpr, ry * dpr); gl.drawArrays(gl.TRIANGLES, 0, 3);
    if ((entra < 1 && t0 < Infinity) || calor !== dentro || y !== scrollY || rx !== mx || ry !== my) pide();
  }
  raiz.classList.add("gl"); addEventListener("scroll", pide, { passive: true }); addEventListener("resize", pide);
  addEventListener("pointermove", (e) => { if (e.pointerType === "touch") return; mx = e.clientX; my = e.clientY; if (!dentro) { rx = mx; ry = my; } dentro = 1; pide(); }); document.addEventListener("pointerleave", () => { dentro = 0; pide(); });
  setInterval(() => { if (enJuegos && !document.hidden && !quieto.matches) pide(); }, 90);
  pide();
}

// Un solo lienzo detrás de la página. Cada escena es un color con una imagen; al bajar, una pasa a la siguiente por tramado:
// pintura -> grabado de dos tintas -> grabado de la siguiente -> pintura. El borde rompe a distinta altura en cada columna.
const FRAG = `#version 300 es
precision highp float;
uniform sampler2D A, B; uniform vec4 rA, rB; uniform vec3 fA, fB; uniform vec2 res, raton; uniform float cel, t, span, entra, calor, fot, lleno; uniform int modo;
out vec4 o;
const vec3 CREMA = vec3(.957,.937,.898), TINTA = vec3(.03,.035,.04);
float azar(vec2 p){ p = fract(p*vec2(.1031,.1030)); p += dot(p, p.yx+33.33); return fract((p.x+p.y)*p.x*7.); }
float bayer(vec2 c){ int x=int(mod(c.x,8.)), y=int(mod(c.y,8.)), v=0; for(int i=0;i<3;i++){ int a=(x>>i)&1, b=(y>>i)&1; v |= ((a^b)<<(5-2*i)) | (b<<(4-2*i)); } return (float(v)+.5)/64.; }
vec4 lee(sampler2D s, vec4 r, float f, float ll, vec2 p){
  vec2 u = (p-r.xy)/r.zw;
  if(ll>.5) return textureLod(s, clamp(u,0.,1.), 0.);
  if(r.z<1. || u.x<0. || u.x>1. || u.y<0. || u.y>1.) return vec4(0);
  // nivel a mano: con texture(), la gráfica lo calcula mal en el borde de la caja y deja una raya
  return textureLod(s, vec2((u.x*.998+.001+f)/3., u.y), max(0., log2(float(textureSize(s,0).x)/(3.*r.z))));
}
vec3 grabado(vec4 c, vec3 fondo, float ll, float th){
  if(c.a<.5) return fondo;
  float l = smoothstep(.06,.72,dot(c.rgb,vec3(.3,.59,.11)));
  return l>th ? CREMA : mix(TINTA, vec3(.902,.176,.122), ll);
}
void main(){
  vec2 p = vec2(gl_FragCoord.x, res.y-gl_FragCoord.y), c = floor(p/cel), q = (c+.5)*cel;
  float th = bayer(c)*.8+azar(c)*.2;
  if(modo==1) th = azar(c);
  if(modo==2){ vec2 g = mat2(.707,-.707,.707,.707)*p*3.1416/(cel*1.6); th = .5+.25*(cos(g.x)+cos(g.y)); q = p; }
  float u = q.x/res.x, y = q.y/res.y;
  float onda = .045*sin(u*11.3+1.7)+.03*sin(u*29.1+.4)+.02*sin(u*71.+2.9)+.013*sin(u*163.+.8);
  float k = clamp((t*(1.+span+.2)-.1-(1.-y)+onda)/span, 0., 1.);
  float d = 1.-smoothstep(0.,1.,distance(q,raton)/(min(res.x,res.y)*.24));
  if(lleno>.5) k -= calor*d*.95;
  k = max(k, 1.-smoothstep(0.,.35,entra*1.35-y));
  vec4 a = lee(A,rA,fot,lleno,p), b = lee(B,rB,fot,0.,p), a2 = lee(A,rA,fot,lleno,q), b2 = lee(B,rB,fot,0.,q);
  vec3 pa = mix(fA,a.rgb,a.a), pb = mix(fB,b.rgb,b.a), ga = grabado(a2,fA,lleno,th), gb = grabado(b2,fB,0.,th);
  float m = modo==2 ? azar(floor(p/cel)) : fract(th*7.13+azar(c+9.)*.3), z = k*3.;
  if(lleno<.5 && calor*d>m){ pa = ga; pb = gb; }
  vec3 s;
  if(modo==1) s = th<k ? pb : pa;
  else s = z<1. ? (m<z ? ga : pa) : z<2. ? (m<z-1. ? gb : ga) : (m<z-2. ? pb : gb);
  o = vec4(s+(azar(p)-.5)*.035, 1);
}`;
const $ = (s) => document.querySelector(s), lienzo = $("#lienzo"), gl = lienzo.getContext("webgl2", { alpha: false });
if (gl) {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)");
  const sh = (tipo, src) => { const s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(pr, s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(s); };
  const pr = gl.createProgram();
  sh(gl.VERTEX_SHADER, "#version 300 es\nvoid main(){ gl_Position = vec4(vec2(gl_VertexID<<1&2, gl_VertexID&2)*2.-1., 0, 1); }");
  sh(gl.FRAGMENT_SHADER, FRAG); gl.linkProgram(pr); gl.useProgram(pr);
  const U = (n) => gl.getUniformLocation(pr, n), u = Object.fromEntries("A B rA rB fA fB res raton cel t span entra calor fot lleno modo".split(" ").map((n) => [n, U(n)]));
  gl.uniform1i(u.A, 0); gl.uniform1i(u.B, 1); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  const pide = () => { pedido ||= requestAnimationFrame(pinta); };
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const textura = (img) => {      // vacía hasta que carga la imagen
    const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    const sube = () => { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); for (const e of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, e, gl.CLAMP_TO_EDGE); if (img === fondo) t0 = Math.min(t0, performance.now()); pide(); };
    if (img) { img.addEventListener("load", sube); if (img.complete && img.naturalWidth) sube(); }
    return x;
  };
  const vacia = textura(), pista = $(".pista"), fondo = $("img.fondo");
  // t0: la entrada empieza cuando llega el cuadro; hasta entonces se ve el rojo
  let modo = 0, calor = 0, dentro = 0, rx = 0, ry = 0, t0 = Infinity, pedido = 0, dpr = 1, enJuegos = false;
  // escenas: la portada, el rojo en que se deshace y una por cada sección con data-fondo
  const secciones = [...document.querySelectorAll("[data-fondo]")].map((el) => { const img = el.querySelector("img.tux"); return { el, img, f: rgb(el.dataset.fondo), x: img ? textura(img) : vacia }; });
  const pintura = { img: fondo, f: rgb("#04262a"), x: textura(fondo) }, rojo = { f: rgb("#e62d1f"), x: vacia };
  const caja = (s) => { if (!s.img) return [0, 0, 0, 0]; const r = s.img.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map((v) => v * dpr); };
  function pinta(ahora) {
    pedido = 0; const w = innerWidth, h = lienzo.clientHeight; dpr = Math.min(devicePixelRatio || 1, 1.5);
    const W = Math.round(w * dpr), H = Math.round(h * dpr); if (lienzo.width !== W || lienzo.height !== H) { lienzo.width = W; lienzo.height = H; gl.viewport(0, 0, W, H); }
    const llega = secciones.map((s) => Math.min(1, Math.max(0, 1 - s.el.getBoundingClientRect().top / h))), i = llega.findLastIndex((v) => v > 0); enJuegos = i >= 0;
    let a, b, t, ll = 0, span = .8;
    if (i < 0) { const r = pista.getBoundingClientRect(), q = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - h))), t1 = +getComputedStyle(pista).getPropertyValue("--borde"); a = pintura; b = rojo; span = .34; t = t1 + (1 - t1) * q; ll = 1; }
    else { a = i ? secciones[i - 1] : rojo; b = secciones[i]; t = llega[i]; }
    const entra = i >= 0 || (quieto.matches && t0 < Infinity) ? 1 : Math.min(1, Math.max(0, (ahora - t0) / 1100)); calor += (dentro - calor) * .14; if (Math.abs(dentro - calor) < .01) calor = dentro;
    [[a, u.rA, u.fA, 0], [b, u.rB, u.fB, 1]].forEach(([s, r, f, n]) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, s.x); gl.uniform4fv(r, caja(s)); gl.uniform3fv(f, s.f); });
    gl.uniform2f(u.res, W, H); gl.uniform2f(u.raton, rx * dpr, ry * dpr); gl.uniform1f(u.cel, Math.round([3, 9, 5][modo] * dpr)); gl.uniform1f(u.t, t); gl.uniform1f(u.span, span); gl.uniform1f(u.entra, entra); gl.uniform1f(u.calor, calor); gl.uniform1f(u.lleno, ll); gl.uniform1i(u.modo, modo);
    gl.uniform1f(u.fot, quieto.matches ? 0 : Math.floor(ahora / 330) % 3); gl.drawArrays(gl.TRIANGLES, 0, 3);
    if ((entra < 1 && t0 < Infinity) || calor !== dentro) pide();
  }
  document.documentElement.classList.add("gl"); addEventListener("scroll", pide, { passive: true }); addEventListener("resize", pide);
  addEventListener("pointermove", (e) => { if (e.pointerType === "touch") return; rx = e.clientX; ry = e.clientY; dentro = 1; pide(); }); document.addEventListener("pointerleave", () => { dentro = 0; pide(); });
  setInterval(() => { if (enJuegos && !document.hidden && !quieto.matches) pide(); }, 95);
  document.querySelectorAll("[name=trama]").forEach((r) => r.addEventListener("change", () => { modo = +r.value; pide(); }));
  modo = +($("[name=trama]:checked")?.value ?? 0); pide();
}

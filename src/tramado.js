// Un solo lienzo detrás de la página. Cada escena es un color con un Tux y el sitio donde está. Al bajar, la siguiente sube comiéndose a la anterior en bloques.
// Con ratón, cada escena se queda clavada y el lienzo es fijo. Con el dedo todo sube con la página, y el lienzo también: se recoloca en cada fotograma.
// La franja no mide siempre lo mismo: nace estrecha y se abre, porque su borde de arriba corre más que el de abajo. Un bloque cambiado no vuelve atrás.
const FRAG = `#version 300 es
precision highp float;
uniform sampler2D A, B, LA, LB; uniform vec4 rA, rB, sA, sB; uniform vec3 fA, fB; uniform mat3 tA, tB; uniform vec2 res, roja; uniform float base, cel, arriba, abajo, entra, fot, lleno, seg;
out vec4 o;
float bayer(vec2 c){ int x=int(mod(c.x,8.)), y=int(mod(c.y,8.)), v=0; for(int i=0;i<3;i++){ int a=(x>>i)&1, b=(y>>i)&1; v |= ((a^b)<<(5-2*i)) | (b<<(4-2*i)); } return (float(v)+.5)/64.; }
float azar(vec2 p){ p = fract(p*vec2(.1031,.1030)); p += dot(p, p.yx+33.33); return fract((p.x+p.y)*p.x*7.); }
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
// bloques enteros con el reparto del cartel: cada uno a su suerte (z), sueltos arriba de la franja y macizo abajo
bool come(float sube, float baja, float y, float z){ return pow(clamp((sube-1.+y)/(sube-baja),0.,1.),1.5)>z*.98+.01; }
void main(){
  vec2 p = vec2(gl_FragCoord.x, base-gl_FragCoord.y), c = floor(p/cel), q = (c+.5)*cel, C = floor(c/4.); float th = bayer(c), y = (C.y+.5)*4.*cel/res.y, z = azar(C);
  // roja: con el dedo, la franja roja de la portada es parte de su escena, y encima sube la del primer juego
  bool conRoja = roja.x>0., nace = entra<1. && entra*1.35-y<.35*z, es = come(arriba,abajo,y,z) || (nace && !conRoja);
  vec4 x; vec3 s = vec3(0);
  if(es){ x = lee(B,rB,fot,0.,p); if(x.a<.99) s = sitio(LB,sB,fB,tB,q,c,th); } else if(conRoja && (nace || come(roja.x,roja.y,y,z))) { x = vec4(0); s = fA; } else { x = lee(A,rA,fot,lleno,p); if(x.a<.99) s = sitio(LA,sA,fA,tA,q,c,th); }
  // papel granulado, muy leve: uno de cada cuatro puntitos, más oscuro que el fondo (o más claro si el fondo es oscuro). Los Tuxes no lo llevan
  float g = azar(floor(p/max(1.,floor(cel/2.)))+17.);
  s += max(0.,g-.75)*4.*(max(s.r,s.g)>.4 ? -.1 : .035);
  o = vec4(mix(s,x.rgb,x.a), 1);
}`;
// sombra, medio y luz de cada fondo: el tramado nunca sale de su color
const TONOS = { "#04262a": ["#021417", "#0b484e", "#3f9f9f"], "#040709": ["#010203", "#17252a", "#647a80"], "#e62d1f": ["#9c1a12", "#d3271b", "#ff7a5c"] };
const $ = (s) => document.querySelector(s), raiz = document.documentElement, lienzo = $("#lienzo"), gl = lienzo.getContext("webgl2", { alpha: false, antialias: false, depth: false });
if (gl) {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)"), clavado = matchMedia("not ((pointer: coarse) or (max-aspect-ratio: 1))"), alto = () => lienzo.clientHeight / (clavado.matches ? 1 : 1.3), tope = (v) => Math.min(1, Math.max(0, v)), suave = (v) => 1 - (1 - v) ** 3;
  const sh = (tipo, src) => { const s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(pr, s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(s); };
  const pr = gl.createProgram();
  sh(gl.VERTEX_SHADER, "#version 300 es\nvoid main(){ gl_Position = vec4(vec2(gl_VertexID<<1&2, gl_VertexID&2)*2.-1., 0, 1); }");
  sh(gl.FRAGMENT_SHADER, FRAG); gl.linkProgram(pr); gl.useProgram(pr);
  const u = Object.fromEntries("A B LA LB rA rB sA sB fA fB tA tB res roja base cel arriba abajo entra fot lleno seg".split(" ").map((n) => [n, gl.getUniformLocation(pr, n)]));
  ["A", "B", "LA", "LB"].forEach((n, i) => gl.uniform1i(u[n], i)); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  const pide = () => { pedido ||= requestAnimationFrame(pinta); };
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const textura = (img) => {      // vacía hasta que carga la imagen
    const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    const sube = async () => { const dibujo = await createImageBitmap(await (await fetch(img.currentSrc)).blob(), { premultiplyAlpha: "none" }); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, dibujo); dibujo.close(); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); for (const e of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, e, gl.CLAMP_TO_EDGE); if (img === fondo) t0 = Math.min(t0, performance.now()); pide(); };
    if (img) { img.addEventListener("load", sube); if (img.complete && img.naturalWidth) sube(); }
    return x;
  };
  const mide = () => { for (const s of secciones) { s.y = s.el.offsetTop; s.h = s.el.offsetHeight; } largo = pista.offsetHeight; borde = ($(".rotulo").getBoundingClientRect().top - $(".portada").getBoundingClientRect().top) / alto() + .03; pide(); };
  const vacia = textura(), pista = $(".pista"), fondo = $("img.fondo");
  Promise.allSettled([fondo, ...document.querySelectorAll(".tira")].map((i) => i.decode())).then(() => $(".escena").classList.add("ya")); // los Tuxes salen cuando están todos
  // t0: la entrada empieza cuando llega el cuadro. y persigue al scroll con inercia, salvo con el dedo, que ya trae la suya
  const tira = [...document.querySelectorAll(".tira-juegos a")]; let visto = -2; for (const b of document.querySelectorAll("[data-copia]")) b.onclick = () => navigator.clipboard.writeText(b.dataset.copia).then(() => { b.textContent = "Copiada"; });
  let y = scrollY, antes = 0, t0 = Infinity, pedido = 0, dpr = 1, enJuegos = false, largo = 0, borde = 0;
  // escenas: la portada, el rojo en que se deshace y una por cada sección con data-fondo
  const escena = (f, img, lugar, el) => ({ el, img, lugar, f: rgb(f), T: TONOS[f].flatMap(rgb), x: img ? textura(img) : vacia, l: lugar ? textura(lugar) : vacia });
  const secciones = [...document.querySelectorAll("[data-fondo]")].map((el) => escena(el.dataset.fondo, el.querySelector("img.tux"), el.querySelector("img.lugar"), el));
  const rojo = escena("#e62d1f"), pintura = escena("#e62d1f", fondo);
  const caja = (img) => { if (!img) return [0, 0, 0, 0]; const r = img.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map((v) => v * dpr); };
  function pinta(ahora) {
    pedido = 0; const w = innerWidth, h = alto(), clava = clavado.matches, dt = Math.min(50, ahora - antes); antes = ahora; dpr = Math.min(devicePixelRatio || 1, 1.5);
    const W = Math.round(w * dpr), H = Math.round(h * dpr), HL = Math.round(lienzo.clientHeight * dpr); if (lienzo.width !== W || lienzo.height !== HL) { lienzo.width = W; lienzo.height = HL; gl.viewport(0, 0, W, HL); }
    y = !clava || quieto.matches || Math.abs(scrollY - y) < .3 ? scrollY : y + (scrollY - y) * (1 - Math.exp(-dt / 55));
    // sin salirse de la página, que si no la alargaría
    const fin = secciones.at(-1), cima = clava ? y : Math.max(0, Math.min(y - h * .15, fin.y + fin.h - lienzo.clientHeight)); lienzo.style.translate = clava ? "" : `0 ${cima}px`;
    const llega = secciones.map((s) => tope(1 - (s.y - y) / h)), cruda = (s) => 1 - (s.y - y) / h, i = secciones.findLastIndex((s) => cruda(s) > (clava ? 0 : -.1)); enJuegos = i >= 0;
    // --e entra, --x sale (con 0, sin suavizar: el texto sube como en una página normal), --q recorre la parada: el CSS mueve Tux y sitio a distinta velocidad
    secciones.forEach((s, n) => {
      if (!s.img || !clava) return; const e = llega[n], x = llega[n + 1] ?? 0;
      s.el.classList.toggle("cerca", y > 0 && s.y - y < h * 2.5 && x < 1);
      const sale = s.dentro && !e; s.dentro = e > 0; // al salir por arriba, una última vez con 0: si no, tras un salto el título se queda a la vista
      if ((e > 0 || sale) && x < 1) for (const [k, v] of [["--e0", e], ["--x0", x], ["--e", suave(e)], ["--x", x * x], ["--q", tope((y - s.y + h) / (s.h + h))]]) s.el.style.setProperty(k, v.toFixed(4));
    });
    // la barra del navegador y la tira de juegos siguen a la escena
    const ve = clava ? i : llega.findLastIndex((v) => v > .5);
    if (ve !== visto) { visto = ve; const tinta = ve < 0 ? "#04262a" : secciones[ve].el.dataset.fondo; document.querySelector("meta[name=theme-color]").content = tinta; if (!clava) raiz.style.background = tinta; // por si el dedo corre más que el lienzo
      tira.forEach((a, n) => n === ve ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")); tira[0].parentElement.classList.toggle("fuera", ve < 0); }
    // bordes de la franja, en altura desde abajo. En la portada acaba justo bajo el borde del rótulo (borde), como en el cartel
    const enPortada = clava && i < 0, k = clava ? i : Math.max(i, 0), t = enPortada ? tope(y / Math.max(1, largo - h)) : llega[k], a = k < +!clava ? pintura : secciones[k - 1] ?? rojo, b = secciones[k] ?? rojo, falta = Math.min(0, k < 0 ? 0 : cruda(secciones[k])); // falta: lo que aún está bajo la pantalla, que el lienzo sobrante ya enseña
    // en el móvil se abre mucho menos: un tercio de la pantalla como mucho
    const [abre, corre, tarda] = !clava || w < 700 || h < 480 ? [.16, 1.32, 1.5] : [.17, 2.1, 2.6];
    const b0 = enPortada ? 1 - borde : 0, a0 = enPortada ? b0 + abre : 0, abajo = b0 + (1 - b0) * t ** tarda + falta, arriba = a0 + (corre - a0) * t ** 1.1 + .001 + falta;
    const entra = a !== pintura || (quieto.matches && t0 < Infinity) ? 1 : tope((ahora - t0) / 1100);
    [[a, "A", 0], [b, "B", 1]].forEach(([s, l, n]) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, s.x); gl.activeTexture(gl.TEXTURE2 + n); gl.bindTexture(gl.TEXTURE_2D, s.l); gl.uniform4fv(u["r" + l], caja(s.img)); gl.uniform4fv(u["s" + l], caja(s.lugar)); gl.uniform3fv(u["f" + l], s.f); gl.uniformMatrix3fv(u["t" + l], false, s.T); });
    // vaivén de péndulo: se para en los extremos y siempre pasa por el dibujo del medio (0)
    const v = quieto.matches ? 0 : Math.sin(ahora / 190);
    for (const [k, n] of Object.entries({ cel: Math.round((w < 700 ? 2 : 3) * dpr), arriba, abajo, entra, lleno: +(a === pintura), base: HL - Math.round((y - cima) * dpr), seg: quieto.matches ? 0 : ahora / 1000 % 3600, fot: v > .5 ? 1 : v < -.5 ? 2 : 0 })) gl.uniform1f(u[k], n);
    gl.uniform2f(u.res, W, H); const sube = y / h + 1 - borde; if (!clava && a === pintura) gl.uniform2f(u.roja, sube + .16 + y / h * .35, sube); else gl.uniform2f(u.roja, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
    if ((entra < 1 && t0 < Infinity) || y !== scrollY) pide();
  }
  raiz.classList.add("gl"); addEventListener("scroll", pide, { passive: true }); addEventListener("resize", mide); clavado.addEventListener("change", mide);
  setInterval(() => { if (enJuegos && !document.hidden && !quieto.matches) pide(); }, 33);
  mide(); document.fonts.ready.then(mide);
}

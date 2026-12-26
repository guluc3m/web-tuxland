import { defineConfig } from "astro/config";
import datos from "./src/datos.json" with { type: "json" };

// `web` es la dirección final, con su carpeta y acabada en /. Sin ella no se publican canonical ni sitemap, y las redes no encuentran la imagen
if (!datos.web) console.warn("Falta \"web\" en src/datos.json: rellénalo antes de publicar.");
// La web va en la raíz del dominio salvo que se indique la carpeta con BASE_PATH (p. ej. `BASE_PATH=/tuxland/ pnpm build`)
const carpeta = (process.env.BASE_PATH ?? "").replace(/^\/+|\/+$/g, "");
const base = carpeta ? `/${carpeta}/` : "/";
// En desarrollo Astro manda guardar las imágenes un año con la misma dirección: al cambiar una se seguía viendo la vieja
const sinCache = { name: "sin-cache", configureServer: (s) => void s.middlewares.use((q, r, sigue) => {
  if (q.url.startsWith("/_image")) { const w = r.writeHead; r.writeHead = (c, ...h) => { const o = h.at(-1); if (o && typeof o === "object") { for (const k in o) if (k.toLowerCase() === "cache-control") delete o[k]; } r.setHeader("cache-control", "no-cache"); return w.call(r, c, ...h); }; }
  sigue();
}) };
export default defineConfig({ site: datos.web ?? undefined, base, vite: { plugins: [sinCache], build: { assetsInlineLimit: (f) => f.endsWith(".js") || undefined } }, devToolbar: { enabled: false }, build: { inlineStylesheets: "always" } });

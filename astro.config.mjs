import { defineConfig } from "astro/config";
import datos from "./src/datos.json" with { type: "json" };

// `web` es la dirección final. Sin ella no se publican canonical ni sitemap, y las redes no encuentran la imagen
if (!datos.web) console.warn("Falta \"web\" en src/datos.json: rellénalo antes de publicar.");
export default defineConfig({ site: datos.web ?? undefined, devToolbar: { enabled: false }, build: { inlineStylesheets: "always" } });

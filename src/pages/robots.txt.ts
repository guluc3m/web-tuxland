import type { APIRoute } from "astro";
import { version } from "../seo";

// Abierto a todos, también a los rastreadores de IA. En una carpeta los buscadores no lo leen: la línea del Sitemap va en el robots.txt del GUL
export const GET: APIRoute = ({ site }) => new Response(`User-agent: *\nAllow: /\n${site ? `\nSitemap: ${new URL(`sitemap.xml${version}`, site)}\n` : ""}`);

import type { APIRoute } from "astro";

// Abierto a todos, también a los rastreadores de IA. En una carpeta los buscadores no lo leen: la línea del Sitemap va en el robots.txt del GUL
export const GET: APIRoute = ({ site }) => new Response(`User-agent: *\nAllow: /\n${site ? `\nSitemap: ${new URL("sitemap.xml", site)}\n` : ""}`);

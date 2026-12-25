import type { APIRoute } from "astro";

// Abierto a todos, también a los rastreadores de IA
export const GET: APIRoute = ({ site }) => new Response(`User-agent: *\nAllow: /\n${site ? `\nSitemap: ${new URL("/sitemap.xml", site)}\n` : ""}`);

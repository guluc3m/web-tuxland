import type { APIRoute } from "astro";
import { imagen } from "../seo";

// Solo la portada: la página de participantes no se indexa
export const GET: APIRoute = ({ site }) => new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">${site ? `<url><loc>${site}</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod><image:image><image:loc>${new URL(imagen, site)}</image:loc></image:image></url>` : ""}</urlset>\n`);

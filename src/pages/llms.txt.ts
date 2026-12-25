import type { APIRoute } from "astro";
import datos from "../datos.json";
import { resumen } from "../seo";

const { calle, cp, ciudad, provincia } = datos.direccion, pc = "por confirmar";
export const GET: APIRoute = ({ site }) => new Response(`# Tuxland

> ${resumen}

## Datos

- Qué: LAN party con torneos de videojuegos
- Cuándo: ${datos.fecha} de ${datos.fechaISO.slice(0, 4)}
- Dónde: aula ${datos.aula}, Universidad Carlos III de Madrid, ${datos.campus} (${calle}, ${cp} ${ciudad}, ${provincia})
- Precio: entrada gratuita
- Organiza: GUL UC3M, el Grupo de Usuarios de Linux de la universidad
- Inscripción: ${datos.inscripcion ?? pc}

## Torneos

${datos.juegos.map((j) => `- ${j.nombre}: horario ${j.horario ?? pc}`).join("\n")}

## Enlaces

${site ? `- [Web de Tuxland](${site})\n` : ""}- [GUL UC3M](https://gul.uc3m.es)
- [Instagram del GUL](https://www.instagram.com/guluc3m/)
`);

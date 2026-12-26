// Quién juega: src/participantes/*.yaml. Si falta un dato o sobra una clave, `pnpm build` para y dice dónde
import { existsSync } from "node:fs";
import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import datos from "./datos.json";

const texto = z.string("ponlo entre comillas").trim().min(1);
const lista = <T extends z.ZodType>(t: T) => z.preprocess((v) => v ?? [], z.array(t)); // `personas:` sin nada debajo es una lista vacía
// una persona es su usuario a secas o una ficha
const persona = z.preprocess((v) => (v !== null && typeof v === "object" ? v : { usuario: v }), z.strictObject({
  usuario: texto, nombre: texto.optional(), apellido: texto.optional(), asociacion: texto.optional(), enlace: z.url({ protocol: /^https?$/ }).optional(),
}));
const equipo = z.strictObject({ nombre: texto.optional(), asociacion: texto.optional(), miembros: lista(persona) }).refine((e) => e.nombre || e.asociacion, "un equipo necesita nombre o asociacion");
const juego = z.preprocess((v) => v ?? {}, z.strictObject({ equipos: lista(equipo), personas: lista(persona) }));

export const collections = {
  participantes: defineCollection({
    loader: glob({ pattern: "*.yaml", base: "./src/participantes" }),
    schema: z.strictObject({
      asociaciones: z.preprocess((v) => v ?? {}, z.record(z.string(), z.strictObject({ nombre: texto, logo: texto.refine((l) => existsSync(`public/asociaciones/${l}`), "no está en public/asociaciones/").optional() }))),
      juegos: z.preprocess((v) => v ?? {}, z.partialRecord(z.enum(datos.juegos.map((j) => j.id)), juego)),
    }).superRefine(({ asociaciones, juegos }, c) => {
      for (const [id, j] of Object.entries(juegos)) for (const x of [...j!.equipos, ...j!.personas]) if (x.asociacion && !Object.hasOwn(asociaciones, x.asociacion)) c.addIssue({ code: "custom", path: ["juegos", id], message: `la asociación «${x.asociacion}» no está en la lista de asociaciones` });
    }),
  }),
};

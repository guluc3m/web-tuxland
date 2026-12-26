# Tuxland

![Portada de Tuxland: varios Tux pintados al óleo levantan un teclado, una consola y mandos sobre el rótulo TUXLAND](public/og.jpg)

Web de Tuxland, la LAN party del [GUL UC3M](https://gul.uc3m.es). Es una sola página estática, hecha con [Astro](https://astro.build), CSS y dos scripts propios. Su dirección será <https://gul.uc3m.es/tuxland/>.

## Arrancarla

Hacen falta Node 22.12 o posterior y [pnpm](https://pnpm.io).

```sh
pnpm install
pnpm dev      # http://localhost:4321
pnpm build    # deja la web en dist/
```

## Cambiar los datos

Fecha, aula, enlace de inscripción y juegos están en [`src/datos.json`](src/datos.json). Lo que vale `null` sale en la web como pendiente: no pongas nada que no esté confirmado.

Si cambian la portada, la fecha o el aula, hay que rehacer también `public/og.jpg`, la imagen de arriba y la que sale al compartir el enlace.

## Dónde está cada cosa

| Archivo | Qué es |
| --- | --- |
| `src/pages/index.astro` | La página |
| `src/global.css` | Los estilos |
| `src/tramado.js` | El fondo y las transiciones por bloques (WebGL) |
| `src/piezas.js` | La animación de cada juego |
| `src/seo.ts` | Datos para buscadores y para compartir |
| `DESIGN.md` | Las reglas de diseño. Léelo antes de tocar nada visual |
| `servidor/tuxland.conf` | La configuración de nginx y los pasos para publicar |

El cartel, los modelos y las pinturas originales no están en este repo.

## Créditos

Organiza el Grupo de Usuarios de Linux de la UC3M. Modelo de Tux: mysterypancake, CC BY.

## Licencia

[GPL 3.0](LICENSE). El modelo de Tux conserva la suya, CC BY.

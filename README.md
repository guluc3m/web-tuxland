# Tuxland

![Portada de Tuxland: varios Tux pintados al óleo levantan un teclado, una consola y mandos sobre el rótulo TUXLAND](public/og.jpg)

Web de Tuxland, la LAN party del [GUL UC3M](https://gul.uc3m.es). Es estática y tiene dos páginas, la portada y la de participantes, hechas con [Astro](https://astro.build), CSS y dos scripts propios. Su dirección será <https://gul.uc3m.es/tuxland/>.

## Arrancarla

Hacen falta Node 22.12 o posterior y [pnpm](https://pnpm.io).

```sh
pnpm install
pnpm dev      # http://localhost:4321
pnpm build    # deja la web en dist/, para servirla en la raíz del dominio
```

Si la web va en una carpeta (como `/tuxland/`), indica cuál con `BASE_PATH` al compilar: `BASE_PATH=/tuxland/ pnpm build`.

## Cambiar los datos

Fecha, aula, enlace de inscripción y juegos están en [`src/datos.json`](src/datos.json). Lo que vale `null` sale en la web como pendiente: no pongas nada que no esté confirmado.

Quién juega está en [`src/participantes/participantes.yaml`](src/participantes/participantes.yaml), que explica su formato. Solo se publica el usuario; el nombre, si la persona lo ha autorizado. Si algo está mal escrito, `pnpm build` para y dice qué es. Con `pnpm dev`, <http://localhost:4321/participantes/ejemplo/> enseña la página con una lista inventada, que no se publica.

Si cambian la portada, la fecha o el aula, hay que rehacer también `public/og.jpg`, la imagen de arriba y la que sale al compartir el enlace.

## Dónde está cada cosa

| Archivo | Qué es |
| --- | --- |
| `src/pages/index.astro` | La portada |
| `src/pages/participantes/` | La página de participantes, con sus estilos |
| `src/participantes.js` | El cambio de juego por bloques y el fondo de esa página |
| `src/content.config.ts` | Lo que se comprueba del YAML |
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

# Tuxland

Web de la LAN party del GUL UC3M. Astro estático, CSS normal y tres scripts (`tramado.js`, el fondo; `piezas.js`, la pieza viva de cada juego; `participantes.js`, la página de participantes). Sin React, Tailwind ni librerías de componentes: de un ejemplo de fuera se copia la idea, no sus dependencias.

- **`DESIGN.md` manda.** Léelo antes de tocar cualquier cosa visual. Si el código lo contradice, manda el documento. Una decisión nueva o un «esto no» de Héctor se apunta allí, con fecha.
- **Datos** en `src/datos.json`. Lo que no está confirmado va en `null` y la web dice «por confirmar». No se inventan horarios, premios, plazas, asociaciones ni participantes.
- **Participantes** en `src/participantes/participantes.yaml`, comprobado en `src/content.config.ts`. `ejemplo.yaml` es inventado y solo se ve en desarrollo: no debe acabar en `dist/`.
- **Buscadores e IA** leen `src/seo.ts` (metadatos, evento, `llms.txt`), que sale de `datos.json`. `web` es la dirección final, con su carpeta y acabada en `/`: de ahí salen canonical y sitemap. La ruta de los archivos se sirve en la raíz salvo que se indique la carpeta con `BASE_PATH` (`BASE_PATH=/tuxland/ pnpm build`). Si cambian la portada, la fecha o el aula, rehaz `public/og.jpg` con `arte/web/og.mjs` y sube `version` en `seo.ts`, para que las redes no enseñen la antigua.
- **Astro** cambia entre versiones: consulta la documentación de la instalada antes de usar una API de memoria.
- **Código mínimo.** Primero HTML y CSS; JS solo si no llega. Sin abstracciones para un solo uso ni dependencias para lo que son diez líneas.
- **Privacidad.** De un participante solo se publica su usuario; el nombre, si lo autoriza. Los logos de asociaciones los pone el equipo en `public/`: no hay subida de archivos.
- **`arte/`** es el taller (Blender, pintura, cartel). No se publica. Un render a la vez: `flock arte/mandos/.turno`.
- **Git:** rama y pull request. Commit, push y despliegue, solo si se piden. Nada de claves en el repo.

## Antes de enseñar algo

1. Míralo renderizado, no solo compilado: 360, 390, 768, 844×390 (tumbado) y 1440 px, arriba y a mitad de scroll.
2. Nada desborda, ningún texto choca con una figura, ninguna figura se corta donde no toca.
3. Prueba con textos de longitud real, sin ratón y con «reducir movimiento». En Chrome y en Firefox: no colocan ni desplazan igual.
4. Si tocas `tramado.js`, captura con la gráfica real (`arte/web/foto_gpu.mjs`): el navegador sin gráfica no enseña todos sus fallos.
5. Arregla lo que veas y vuelve a mirar una vez. Mejor poco y acabado que mucho a medias.

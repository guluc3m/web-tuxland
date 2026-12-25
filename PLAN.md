# Tuxland · plan

> 25 dic 2026: el diseño vigente está en `DESIGN.md` y las normas de trabajo en `AGENTS.md`. Donde este plan los contradiga, mandan ellos.

Web y cartel de la LAN party del GUL. Tres fases, en este orden: estructura, sistema de diseño, cartel.
Cada fase acaba en algo que se puede ver y validar antes de empezar la siguiente.

## De dónde partimos

- **Cartel** (`cosa.svg`, 3508×4961, A3 a 300 ppp): trae las capas separadas (pintura provisional, degradado, rojo con borde de píxeles, rótulo, logo, QR, iconos) y los textos como texto.
- **Referencia** (Pixel Art Painting Footer, 21st.dev): la pintura se deshace en el rojo con un tramado de píxeles, las figuras recortadas quedan nítidas por encima y el rótulo es bitmap. Se copia la idea, no el código (es React y la descarga pide clave).
- **hackuc3m-website**: de ahí se toma el método. `DESIGN.md` manda sobre el código, los colores solo se escriben en `:root`, los datos van en `datos.ts`, pocos tiempos de animación, créditos de cada recurso.
- **Tux**: `misc/tux_bailarin/tux_rig_elasticas.blend`, el modelo 2 de `gul_pegatina` (mysterypancake, CC-BY) ya riggeado, con piernas estirables y poses de patada.

## Fase 1 · Estructura de la web

Astro estático, TypeScript, pnpm y Node 22, como la web del GUL. CSS normal con variables, como hackuc3m: sin Tailwind, sin React, sin librería de componentes.

```
web-lan-party/
  astro.config.mjs  package.json  tsconfig.json  .nvmrc  .gitignore
  PRODUCT.md  DESIGN.md  PLAN.md
  public/            favicon, imagen para compartir
  src/
    pages/index.astro       la página entera, una sección detrás de otra
    components/Escena.astro batalla + tramado + rótulo (lo único complejo)
    styles/global.css       tokens, tipos y piezas comunes
    datos.ts                fecha, aula, torneos, enlaces
    assets/                 rótulo, logo, iconos, renders
  arte/                     cartel y Blender; lo pesado, fuera de git
```

Secciones de la primera versión:

1. **Portada**: batalla arriba, tramado, TUXLAND, «la LAN party de la UC3M», ENTRADA GRATUITA, fecha y aula, botón.
2. **Torneos**: Counter Strike 2, Mario Kart 8, osu!, Pokémon Showdown y Rocket League, en lista tipográfica con su icono.
3. **Información**: qué es, dónde y qué traer.
4. **Pie**: GUL, contacto y créditos de los modelos.

Horario, preguntas y patrocinadores se añaden cuando haya contenido real.

Pasos:

1. Proyecto Astro mínimo y `.gitignore` con `arte/**/*.blend`, renders y `cosa.svg` (85 MB; GitHub rechaza ficheros de más de 100 MB).
2. Sacar del SVG el logo, los iconos y el rótulo.
3. `datos.ts` y las cuatro secciones en HTML, sin apenas estilo.

**Hecho cuando** `pnpm build` pasa y la página se lee entera, en móvil y en escritorio, con la pintura provisional.

## Fase 2 · Sistema de diseño

Con Impeccable: `init` escribe `PRODUCT.md` y el diseño aprobado queda en `DESIGN.md`. Todo sale del cartel.

### Color

| Token | Valor | Uso |
|---|---|---|
| `--rojo` | `#e62d1f` | Fondo principal |
| `--rojo-oscuro` | `#b22218` | Sombra del rótulo, iconos, bandas con texto pequeño |
| `--crema` | `#f4efe5` | Texto, rótulo y marco |
| `--negro` | `#040709` | Fondo de la batalla y secciones oscuras |

Crema sobre rojo da 3,85:1: vale para texto grande (desde 24 px) y no para texto pequeño, que necesita 4,5:1. El texto corrido va en crema sobre negro (17,6:1) o sobre rojo oscuro (5,85:1).

### Tipografía

- **Share Tech Mono** (OFL, `@fontsource/share-tech-mono`) para todo el texto. Tiene un solo peso, así que la jerarquía sale del tamaño y de las mayúsculas. Proporción del cartel: 200 / 100 / 70.
- **Oxygene 1** solo en el rótulo, como en el cartel, y como dibujo SVG. No se sirve el fichero de la fuente: las webs de fuentes la dan como gratuita solo para uso personal y piden permiso del autor (Jakob Fischer, pizzadude.dk) para redistribuirla.
- La cursiva es el texto inclinado 10°, como «+info en:» y «Torneos de:».

### Piezas propias

- **Píxel**: una unidad base para el tramado, el rótulo y sus sombras. En el cartel la celda del tramado mide 32 px y la del rótulo 78 px; en la web se ajustan a múltiplos exactos.
- **Tramado**: un SVG generado al compilar, con la matriz de `PixelDissolve.astro` de la web del GUL. Toma el color del token, no lleva JavaScript y en móvil se recorta sin encoger los píxeles.
- **Rótulo**: TUXLAND redibujado en SVG sobre su rejilla, con la extrusión en rojo oscuro.
- **Marco discontinuo**: trazo crema, proporción 80/40 del cartel. Solo en la portada y el pie.
- **Botón, enlace y fila de torneo**: rectos, sin radios, sombras difusas ni tarjetas.

### Movimiento

- El rótulo se forma bloque a bloque una vez al cargar.
- La batalla se mueve en dos o tres planos al hacer scroll.
- Todo en CSS. Con «reducir movimiento» se ve el estado final.

**Hecho cuando** `DESIGN.md` está aprobado, `global.css` coincide con él y se han revisado capturas a 390 y 1440 px.

## Fase 3 · Cartel: la batalla de Tuxes

### Escena

Boceto en `arte/boceto/boceto_B.png`; se rehace con `ver.sh` y `lamina.py`. Pirámide con un solo foco: uno en lo alto y los demás a su alrededor.

| Tux | Objeto | Acción |
|---|---|---|
| Protagonista, casi el doble de grande | Mando de Wii en alto, con la correa en la muñeca, y DS como escudo, con el brazo por detrás y la mano en el centro | Un pie en los ordenadores viejos y otro sobre una tele encendida |
| Izquierda | Teclado cogido por los lados, a dos manos sobre la cabeza | A punto de descargarlo sobre la DS |
| Derecha | Mando de PS4 agarrado por el mango | Se lanza hacia delante con el brazo cargado para tirarlo |
| Al pie, sentado | Mando de NES, enchufado a la tele | Juega a lo suyo; nadie parece muerto |

- **Fondo de cuadro**: tormenta que se abre detrás del protagonista, ciudad de racks, montañas de monitores y torres, y un ejército de Tuxes con cables de red como lanzas.
- **Proporciones de Tux**: patas cortas, panza ancha abajo y aletas anchas en la punta (se deforman al principio de `escena.py`).
- **Mandos**: modelos propios en `arte/mandos/` (Wii, DS, NES con su conector, PS4 y teclado), en milímetros y sin marcas. `haz.sh <mando>` saca sus vistas y `cartel.sh <mando>` prepara la versión ligera del cartel.
- **Estilo del fondo**: por decidir; algún tipo de óleo. Paleta elegida: la 6 (inverso puro). Pintura elegida: «La mezcla», *La balsa de la Medusa* con *La Libertad guiando al pueblo* (`arte/oleo/pintura_2.py`; encargo en `arte/oleo/ENCARGO.md`), con los Tuxes pintados igual que el fondo. Estilos propuestos en `arte/boceto/estilos.png` (se pintan con `estilos.py`); las demás, en `arte/boceto/paletas.png` y `paletas_inverso.png`.
- **Regla de tonos**: el fondo va en cian (`#04262a` `#08474d` `#0c7780` `#19aebb` `#8fecef`), el inverso del rojo, que queda solo para el panel. Los Tuxes, negros sobre fondo oscuro, se separan con un reflejo cian por todo el contorno. El negro y el crema puros son solo para los Tuxes y sus mandos.
- **Prueba de lejos**: cada cambio se mira a 90 px de ancho antes de darlo por bueno.

### Encaje

- **Cartel**: la zona visible es de 3508×2500 px. La acción va entre y = 500 y y = 1900; más abajo empieza el tramado, y arriba a la izquierda está el logo.
- **Web**: la misma escena con una segunda cámara apaisada; el móvil usa la vertical.
- **Capas**: fondo, figuras de atrás y figuras de delante, en PNG transparente. Sirven para el cartel y para el movimiento de la web.

### Pasos

Con visto bueno en cada uno, como en las pegatinas:

1. **Preparar Blender**: abrirlo, actualizar el addon y conectar el MCP.
2. **Bloqueo** (hecho en vertical; falta la cámara apaisada): Tuxes posados y cajas en lugar de los mandos, con las dos cámaras. Aquí se decide la composición.
3. **Mandos** (hecho): modelados por código en `arte/mandos/`, sin logos de marca. Falta acreditar el modelo de Tux (mysterypancake, CC-BY).
4. **Agarre y expresión**: las aletas no tienen dedos; cada mando se fija al hueso de la mano y la aleta lo tapa en parte. Cejas y párpados como objetos aparte.
5. **Luz y materiales**: superficies suaves, sin facetas. Un Tux negro sobre fondo negro se pierde: detrás de cada uno va un tono medio y un contraluz claro.
6. **Render final** por capas, desde terminal: el MCP corta a los 180 s.
7. **Montaje**: un script cambia la pintura provisional del SVG por el render y exporta PDF y PNG.

### Archivos para imprimir y vistas de Blender

- Marco elegido: el de rayas, con cada raya afilada en plan neotribal ligero (`arte/marco.py`). Lo pone `salida.py`; la pintura va sin marco.
- `python arte/salida.py` (con numpy, opencv y pillow) saca el cartel en A3 y A4 (PDF con textos vectoriales y PNG a 300 ppp) en `arte/salida/`. Parte de `arte/oleo/pintura_2_impresion.png`, que se rehace con `ESC=1`.
- `arte/blender/`: escena abierta (`tuxland_crudo.blend`), renders sin posprocesado y capturas del programa.

### Correcciones del cartel

- El QR lleva a `youtube.com/watch?v=dQw4w9WgXcQ`: es el rickroll. Cambiarlo por la web, o dejarlo a propósito.
- Los iconos de los torneos pisaban los nombres: corregido en `arte/salida.py`, no en el SVG original.
- Faltan el aula y el texto central (lorem ipsum), y hay que confirmar la fecha.

**Hecho cuando** están el PDF A3, el PNG para redes y las capas puestas en la portada de la web.

## Por decidir

| Qué | Si no se dice nada |
|---|---|
| Botón principal | «Apúntate», con enlace a un formulario externo; la web sigue siendo estática |
| Dirección de la web | Sin fijar; afecta a la ruta base de Astro y al QR |
| Acabado de la batalla | 3D suave con luz barroca, sin filtro de pintura |
| Fecha y aula | 16 de marzo, aula pendiente |

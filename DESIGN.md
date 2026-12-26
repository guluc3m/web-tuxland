# Diseño de Tuxland

El cartel hecho web: Tuxes al óleo con mandos en la mano, que el rojo se va comiendo en tramado al bajar.

## Que no parezca hecho por una IA

La prueba: si cambias el logo y los colores y la página serviría para otro evento, está mal. Cada decisión sale del cartel, de los Tuxes o de los juegos.

**No se hace**

- Tarjetas redondeadas con sombra, rejillas de tres tarjetas iguales, cristal esmerilado, degradados de adorno, brillos de neón.
- Etiqueta pequeña encima de cada título, títulos con una palabra de otro color, numeración 01/02/03 sin que haya un orden real.
- Iconos genéricos, emojis, insignias, pastillas, coordenadas, cruces de registro y demás marcas técnicas de adorno.
- Todo centrado y con el mismo aire. La misma aparición de abajo arriba en cada bloque.
- Frases de relleno: «vive la experiencia», «no es solo X, es Y», tríos de adjetivos, chistes que no dicen nada. Si una frase no da un dato, se quita.
- Cifras, testimonios, patrocinadores o logos inventados.
- Una plantilla o componente de fuera pegado tal cual.

**Se hace**

- Una idea fuerte por pantalla: escala grande, pocas cosas y mucho sitio.
- Imágenes propias, con los mismos modelos, pincel y luz que el cartel.
- Variar la composición entre secciones; que no sea la misma con otro fondo.
- Textos cortos con información: qué, cuándo, dónde, cómo apuntarse.
- Proponer dos o tres opciones distintas y acabadas, no diez parecidas.

## Color

Los valores se escriben en `:root` de `src/global.css`; el fondo de cada juego, en `src/datos.json`, con uno de estos.

| Token | Valor | Uso |
| --- | --- | --- |
| `--rojo` | `#e62d1f` | Color de la web, el que se come el cuadro |
| `--rojo-oscuro` | `#b22218` | Sombra del rótulo |
| `--crema` | `#f4efe5` | Texto y botón |
| `--negro` | `#040709` | Texto del botón, cierre |
| `--cian` | `#04262a` | Fondo del cuadro, inverso del rojo |
| `--cian-claro` | `#8fecef` | Foco |

Crema sobre rojo da 3,85:1, así que ahí el texto va a 24 px o más. El pequeño va sobre negro o cian. Nada de texto encima del tramado en reposo.

## Letra

- **Share Tech Mono** para todo, en un solo peso. La jerarquía la da el tamaño. El texto bajo el título de cada sección va en cursiva (2026-12-25); los párrafos largos, no.
- **TUXLAND** es un dibujo (`Rotulo.astro`), celda a celda. La fuente del rótulo no se usa en nada más.

## Forma

Esquinas rectas, sin sombras ni marcos. Lo pixelado es el rótulo, el tramado y las piezas vivas, que comparten rejilla; no se añaden píxeles de adorno.

## Movimiento

- **Tramado** (`tramado.js`): es la transición de toda la página: la escena nueva sube comiéndose a la anterior, siguiendo al scroll (con ratón, con un poco de inercia; con el dedo, sin ella). Solo bloques enteros de 12 px (8 en móvil), cada uno al azar y más densos hacia abajo, como en el cartel. **La franja no tiene altura fija:** nace estrecha y se abre, porque su borde de arriba corre más que el de abajo, hasta media pantalla como mucho, y se cierra. En el móvil se abre bastante menos, un tercio de la pantalla (Héctor, 2026-12-25). Un bloque cambiado no vuelve atrás. En la portada, en reposo, va como en el cartel: empieza a los pies de los pingüinos de atrás, que se ven enteros, y acaba justo bajo el borde del rótulo. Más grandes no: Héctor los probó a 16 px y no le gustaron.
- **Papel granulado:** los fondos llevan un grano de puntitos sueltos, como el de las pegatinas del GUL, **muy leve**: solo para que el color no sea del todo liso. Sin arrugas, fibras ni relieve. Los Tuxes no lo llevan.
- **Manchas:** pequeñas y discretas. Dentro, tres tonos del fondo de su sección (`TONOS`) en matriz de Bayer, **nunca blanco**.
- **Juegos:** con ratón, la escena se queda clavada y se deshace en la siguiente. El Tux sube acompañando a su texto, a algo menos de la mitad de velocidad, y su sitio un poco menos: así no se cruza con el texto de la otra sección. Con el dedo no se clava nada (ver Móvil).
- **Títulos:** suben con el scroll como texto normal. Sin destaparse, sin aparecer.
- **Ratón:** la escena no reacciona al pasar por encima. Se probó un círculo tramado y Héctor lo quitó.
- **Rendimiento:** el lienzo lee una sola imagen por píxel; las variables de CSS van en la sección visible, nunca en `:root`.
- **Tuxes:** tres fotogramas como mucho, a saltos y en péndulo: extremo, medio, otro extremo, medio. Cada uno a su ritmo. Se mueven poco: una sola articulación y unos grados, como en la portada; cuerpo, cara y pies quietos. La pincelada sí cambia de un fotograma a otro, como si se repintara el cuadro.
- **Piezas vivas** (`piezas.js`): una por juego, pequeña y del lado del texto, y cuenta cómo se juega: ráfaga, circuito, círculos que se pulsan, combate por turnos, gol. Cada celda es medio bloque del tramado y los colores son los de su sección. **Esperan quietas y arrancan de cero al llegar a su sección** (Héctor, 2026-12-25).
- **Cuadro del torneo:** en el cierre, debajo del podio y subiendo hasta el Tux de la copa. Nunca junto a la lista de juegos: parecía que competían entre ellos.
- **Botón:** se rellena por bloques al pasar por encima o al pulsarlo.
- **Hover** solo donde hay ratón; nada depende de él.
- Con «reducir movimiento», fotograma quieto y sin entrada. Sin WebGL, la página se ve entera con sus imágenes.

## Móvil

Es la versión principal, no un recorte de la de escritorio: los cuatro Tuxes se juntan para caber enteros. Zonas táctiles de 44 px, sin scroll horizontal, `svh` para lo que ocupa la pantalla.

**Scroll con el dedo** (2026-12-25; a Héctor no le parecía natural). Vale para pantallas táctiles y ventanas en vertical:

- Todo sube con la página, 1:1 y con el scroll del navegador: ni `fixed`, ni `sticky`, ni inercia propia, ni `scroll-snap`. El lienzo se mueve con la página y se recoloca en cada fotograma, para que los Tuxes no se despeguen del texto.
- Cada sección, portada incluida, mide `110lvh`: una pasada de dedo, sin tramos muertos, y el hueco de sobra es para la franja. En la portada el rojo sube algo más deprisa que el cuadro.
- Las piezas arrancan cuando su sección casi ha llegado (a menos de un cuarto de pantalla) y se ven enteras.
- Ningún tamaño depende del alto de la ventana con `@media (max-height)` en vertical: la barra del navegador lo cambia a mitad de scroll. Se usa `@container`.

## Participantes

La segunda página (`/participantes/`, 2026-12-26). Aquí mandan los nombres; el cuadro acompaña.

- **Una sección por juego**, con su color, su Tux y su mancha. A la izquierda, el juego, que se queda quieto; a la derecha, la gente. Cada color se deshace en el siguiente con el borde del cartel.
- **La lista habla el idioma del juego:** en Counter-Strike, cada equipo es un cargador con una bala por persona; en Mario Kart, una parrilla de salida; en osu!, círculos unidos por su deslizador; en Pokémon, una bola; en Rocket League, un balón. Al pasar por encima, la marca hace su gesto, corto.
- **Nombres:** `Nombre <usuario> Apellido`. El nombre, en cursiva. La flecha solo sale si hay enlace.
- **Orden:** equipos, gente de cada asociación y «Por libre». Sin logo, las siglas en un cuadrado crema.
- **Filtros:** son enlaces (`#osu`). Funcionan sin JS, se comparten y el botón de atrás los deshace. Al cambiar, el juego nuevo sube comiéndose al anterior en bloques.
- **Sin nadie apuntado,** la página lo dice y lleva a los torneos. La portada la enlaza arriba, junto al botón, y en el cierre (Héctor, 2026-12-26): un enlace con flecha, para que el botón siga siendo lo principal. Con el móvil tumbado no cabe a su lado y va arriba, frente al logo. No la indexan los buscadores.

## Imágenes y peso

El servidor es flojo: la portada no pasa de 200 KB en móvil ni de 300 en escritorio.

- Los originales van en `src/assets/` en WebP a calidad 95; Astro saca de ahí el AVIF (calidad 38) y los tamaños. Nunca un `<img>` directo a un original.
- Solo la portada carga de entrada. Lo demás, `loading="lazy"`.
- Detrás de cada Tux, una mancha con el sitio de su juego y con su silueta (arco y cajas, pancarta, montañas, focos); la del trofeo es ovalada (`src/assets/lugares/`, hechos con `arte/web/lugares.sh`): grises de 480 px que el lienzo trama en vivo. Diseños propios. No hay texto encima.
- El fondo cubre la pantalla y no se repite ni se refleja. Las figuras van aparte, con su pedestal.

## Tuxes

Ojos vivos, sin párpados. Aletas que agarran de verdad y brazos de largo natural. Mandos modelados con detalle y sin marcas. No se mueve la colocación del cartel.

## Decisiones

- Cartel: paleta 6 (cian oscuro contra rojo), óleo romántico y marco A (cambiado el 2026-12-25, ver abajo). Descartados los iconos y los ornamentos.
- 2026-12-25: portada a partir del pie «Wild Hunt» que mandó Héctor, sin su rúbrica, sus círculos ni sus coordenadas.
- 2026-12-25: horarios y equipos en subpáginas o tarjetas que se abren, por decidir. No se sigue al pie de la letra el boceto de z4na14.
- 2026-12-25: elegido el tramado Grabado, sin blanco. Descartados Píxel y Semitono.
- 2026-12-25: Héctor ve una crítica que proponía el sitio a sangre y la descarta: las manchas pequeñas se quedan, que no parezca una presentación. Lo que no le convence es la frontera del tramado.
- 2026-12-25: franja que se abre al subir, solo con bloques grandes. Probados y rechazados: el «canto roto» (la sección tapa a la otra), la franja de altura fija y la corrupción en racimos («manchurrones»). Grano de papel en los fondos; rechazado el papel con relieve y fibras.
- 2026-12-25: entrada de la portada (idea de wild-hunt-footer): aparece el cuadro, el rótulo se define bloque a bloque y cada Tux sale de arriba abajo por bloques. Una vez, segundo y medio.
- 2026-12-25: **el logo no cambia**: TUXLAND sigue como está, en letra de píxeles con su sombra. Héctor descartó todas las propuestas (LAN en caligrafía o gótica, a otro tamaño o color, en caja, y con trazo o rúbrica de pluma). No volver a proponerlo.
- 2026-12-25: en cada mancha, lo que identifica el juego va donde el Tux no tapa. En Counter Strike, el Tux a la izquierda; arco, cajas y la «A» enteros.
- 2026-12-25: inscripción con un Tux en el podio levantando un trofeo a dos manos; el trofeo sube y baja, sin girar.
- 2026-12-25: Tuxes de los juegos más pequeños, con su sitio detrás. Rechazado el título que se destapaba.
- 2026-12-25: reglas de trabajo adaptadas de HackUC3M. Se trae el método, no su estética.
- 2026-12-25: rechazadas las primeras animaciones de los juegos, por moverse demasiado, y sus objetos, por no parecer óleo. Todo lo que acompaña a un Tux se pinta como él. Héctor aprueba el boceto animado en la página antes del render final.
- 2026-12-25: Counter Strike, sentado como el Tux clásico y apuntando con el teclado. Pokémon, brazo de largo natural y sin criaturas.
- 2026-12-25: Pokémon, Tux solo y con la bola roja y crema (`arte/mandos/bola`) en lugar de la cápsula: lo decide Héctor.
- 2026-12-25: el fondo del trofeo se queda como está, con su público, focos y confeti. Héctor vio un boceto con pocos pingüinos grandes y lanzas de cable, y prefiere el de antes.
- 2026-12-25: Héctor aprueba el boceto con piezas vivas, siluetas por sitio, títulos más grandes junto al Tux, fecha en primer plano, ficha de cada juego (horario, formato, equipos), tira lateral, cierre con lugar y calendario, 404 y firma «made with ♥ by toriomg» con el corazón en píxeles.
- 2026-12-25: mientras `inscripcion` sea `null`, el botón de la portada dice «Ver torneos». No se promete una inscripción que no existe. Lo pendiente de cada juego es un cursor parpadeando, no «por confirmar» repetido.
- 2026-12-25: Héctor aprueba el Tux de Showdown nuevo (`arte/web/pokemon_v2/`): tres cuartos, brazo en la cadera, patas verde azulado sin rebote rojo. La sombra sobre los ojos y la mirada perdida se quedan: le dan profundidad. Esa luz y esa mirada son solo suyas, no van al pintor común.
- 2026-12-25: Héctor aprueba los cables de la portada (`arte/web/usb_teclado/`): el del teclado acaba en un USB, y los extremos del teclado y del mando de PS4 se balancean con el objeto. Ningún cable con la punta clavada.
- 2026-12-25: Tux de Showdown con la cámara a 9° (`pokemon_v2/pokemon_medio.webp`), para que pise el círculo: el suelo se ve desde arriba. Lleva una sombra de contacto bajo cada pie, dibujada en su sitio (`lugares_exporta.py`).
- 2026-12-25: Héctor aprueba el repintado de kart, coche, trofeo, DS y mandos de PS4 (`arte/web/objetos_oleo/`): óleo mate, línea blanda y rota, sin brillo de plástico ni detalle de más. Teclado, mando de Wii y NES se quedan como están.
- 2026-12-25: junto al cargador de Counter-Strike, una bala pequeña a 45°, apuntando arriba a la derecha.
- 2026-12-26: cartel nuevo (`arte/cartel_v2/`), con el granulado y la pintura de la web. Borde de línea discontinua fina en lugar del marco A. Orden de lectura: Tuxland, «la LAN party de la UC3M» (única negrita, solo en el cartel), «ENTRADA GRATUITA», día y aula, juegos. Bajo el número, en pequeño, «aula» y «EPS · Leganés».
- 2026-12-26: el QR del cartel va en negro sobre blanco. Es la única excepción a la paleta: en crema sobre rojo hay lectores que no lo leen.
- 2026-12-26: el logo del GUL de la portada enlaza a gul.uc3m.es.
- 2026-12-26: el icono de la web es la T del rótulo, celda a celda, con la sombra en negro (`public/favicon.svg`). A un solo color, una raya fina separa la letra de la sombra (`public/marca.svg`).
- 2026-12-26: pegatina troquelada y pin de 58 mm (`arte/pegatina_pin/`): el grupo entero de la portada, un trozo del fondo que se deshace en bloques y TUXLAND abajo, sobre rojo. En el pin, TUXLAND se curva un poco siguiendo el borde: solo ahí.
- 2026-12-26: scroll con ratón más corto: la portada mide `130svh` y cada juego `120svh`; la franja no pasa de media pantalla y va en la junta de las dos secciones. Se queda la inercia: Héctor probó sin ella y la prefiere con ella.
- 2026-12-26: lo pendiente de cada juego dice «TBD» delante del cursor (antes, solo el cursor). El lector de pantalla sigue diciendo «por confirmar».
- 2026-12-26: todo enlace con texto que lleva a otra página acaba en la flecha en píxeles (`Flecha.astro`), a la derecha y pegada a la última palabra. No la llevan los que se quedan en la misma página, los que copian o descargan algo, ni los logos.

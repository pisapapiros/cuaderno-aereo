# Cuaderno Aéreo

Referencia de figuras de acrobacia aérea (telas, cuerda lisa, trapecio, aro y straps), de
acroyoga y portes (por parejas, en el suelo), de banquina (un ágil y dos portores), de
acrobacias de suelo (volteretas, ruedas, flic flac, mortales…), de verticales (pino,
cuervo, escuadra, subida en fuerza…) y de rueda Cyr (vals, centrado, monedas, superman…)
pensada para consultar desde el móvil durante el entrenamiento.

- 280 figuras (82 dinámicas) con pasos, prerrequisitos, errores comunes, notas de seguridad y, en muchas, los escalones para aprenderlas.
- Las fichas están enlazadas: tocas una figura de «Antes de intentarlo», de «De dónde vienes» o de «Qué viene después», se abre la suya, y arriba tienes el botón para volver a la anterior.
- Cada figura tiene un dibujo animado paso a paso, en plano o en 3D (se gira arrastrando y se amplía pellizcando), que se puede poner en bucle y a cámara lenta.
- La app lee en voz alta los pasos de una figura, con una pausa entre uno y otro, para seguirlos desde el aparato sin mirar el móvil.
- Se elige el aparato al empezar (y se cambia tocando el título): la app abre en el último, con sus figuras por nivel y un dibujo en cada una. También se pueden ver todas juntas.
- Búsqueda que ignora tildes y espacios («hipkey» encuentra «Hip key») y mira en todos los aparatos: primero las del tuyo, y antes las que se llaman así que las que solo lo mencionan. Filtros por nivel y dinámicos.
- Generador de combos que solo encadena figuras compatibles, con opción de que todas tengan animación.
- Cada combo trae un reto creativo (parar con una palmada y seguir a otro ritmo o en otra dirección, enlaces libres, otra música, en bucle, a tres alturas, con otra calidad de movimiento, relevo…), y la app puede dar las palmadas.
- Calentamientos y estiramientos guiados de 5, 10 o 15 minutos, distintos cada vez: un temporizador a pantalla completa con el monigote, voz y pitidos, para hacerlos sin mirar el móvil, y una tira con los días de la semana que has entrenado.
- Di cómo llevas cada figura (quiero aprenderla, la entreno, me sale), escribe tus notas en su ficha y filtra por lo uno o lo otro.
- Guarda los combos que te gusten.
- Todo eso se queda en el navegador, y se puede guardar una copia en un archivo para pasarla a otro móvil.
- Comparte una figura o un combo con un enlace que abre justo eso en otro móvil. Un combo que te pasan se puede guardar con los tuyos.
- En los ajustes (el engranaje de arriba) cambias el pelo del muñeco 3D: peinado, color, largo, textura, volumen y flequillo.
- Instalable en la pantalla de inicio y utilizable sin cobertura.

Sitio estático sin dependencias ni build.

## Publicar y cambiar el enlace

La app se publica en GitHub Pages bajo una ruta secreta,
`https://pisapapiros.github.io/cuaderno-aereo/<clave>/`. Cada push a `main`
la vuelve a publicar con `.github/workflows/publicar.yml`, que antes pasa la
comprobación (ver más abajo): si falla, no publica nada. La clave es el
secreto `CLAVE` del repo, así que no está en ningún archivo. En la raíz, y en
cualquier ruta que no exista, sale `publicar/portada.html` («pide el enlace»).
Ninguna de las dos páginas sale en buscadores (`noindex`).

Para dar un enlace nuevo y dejar sin actualizaciones a quien tenga el viejo:

    ./publicar/nuevo-enlace.sh

Genera otra clave, la guarda como secreto, vuelve a publicar e imprime el
enlace (y lo copia al portapapeles). Apúntalo: GitHub no deja volver a leer un
secreto. Si lo pierdes, toca sacar otro.

Lo que pasa al cambiarlo:

- El enlace viejo da «pide el enlace». Quien ya había abierto la app en su
  navegador sigue viendo la versión que tenía, también sin conexión, pero no le
  llegan las nuevas. Eso no se puede quitar.
- Quien recibe el nuevo tiene que abrirlo y, si la tenía en la pantalla de
  inicio, volver a añadirla. Las figuras marcadas y los combos guardados se
  conservan, porque el navegador los guarda por dominio y no por ruta.

El repo es público, así que esto es un candado blando: quita el enlace, no el
contenido. Cualquiera que llegue a github.com/pisapapiros/cuaderno-aereo puede
leer el código y cada novedad. Lo que sí se protege es la clave: no está en
ningún archivo, sale como `***` en los registros de Actions, y el paquete que
se sube a Pages (que lleva la clave en las rutas) se borra al terminar cada
publicación. Para cerrarlo del todo habría que pasar el repo a privado, y
GitHub Pages desde un repo privado necesita GitHub Pro: sin Pro, al pasarlo a
privado GitHub quita la web y borra su configuración.

Si algún día hay que montarlo desde cero (por ejemplo, después de que GitHub
quite la web):

1. Settings → Pages → Source: «GitHub Actions».
2. Ejecuta `./publicar/nuevo-enlace.sh` (crea el secreto y publica), o, si el
   secreto ya existe y quieres conservar el enlace, `gh workflow run publicar.yml`.

Si una publicación falla en el paso de desplegar, relánzala entera
(«Re-run all jobs»), no solo el trabajo fallido: el paquete ya se habrá borrado.

## Seguridad

`index.html` lleva una Content Security Policy que solo deja cargar scripts,
estilos, imágenes y vídeos del propio sitio, y nada de código inline. Por eso:

- El JavaScript va en archivos `.js` (`app.js`, `rutinas.js`…) y el CSS en `styles.css`, nunca en `<script>`
  o `<style>` dentro del HTML, ni en atributos `onclick=` o `style=` escritos
  en HTML (desde JS, `elemento.style` sí funciona).
- Si añades un archivo nuevo, mételo también en `ASSETS` de `sw.js`. La
  versión de `CACHE` no se toca: al publicar se pone la del commit, así que
  cada publicación estrena caché y borra la anterior.
- Si algún día hace falta cargar algo de otro dominio, hay que añadirlo a la
  CSP a propósito.

## En local

    python3 -m http.server 8777

## Cambios y comprobaciones

Todo entra por PR: `main` no admite push directo y solo deja fusionar con la
comprobación en verde y la rama al día con `main`. La comprobación es
`publicar/comprobar.mjs`, sin dependencias (basta Node):

    node publicar/comprobar.mjs

Revisa que el JavaScript no tenga errores de sintaxis; que dos scripts de
`index.html` no declaren el mismo nombre global; que cada figura tenga
un id único, aparato, nivel, pasos y nombre en inglés, y que lo que nombra en
`desde` y los enlaces de sus `requisitos` existan; que cada dibujo sea de una figura; que cuadre el número de
figuras del README; que todo lo que se publica esté en `ASSETS` de `sw.js`, y
que nada choque con la CSP. Si a una figura le falta el nombre italiano, solo
avisa.

Corre en cada PR (`.github/workflows/comprobar.yml`) y otra vez antes de
publicar. Las reglas para las sesiones de Claude están en `CLAUDE.md`.

## Elegir aparato

La app pregunta «¿Qué entrenas hoy?» la primera vez y se queda con la respuesta
(`cuaderno-aereo:aparato`: la clave del aparato o `todos`). Se cambia tocando el
título, que es el aparato elegido. Figuras, Combos y Rutinas salen de él:

- **Figuras**: las del aparato por nivel; si buscas, las suyas y luego las de los
  demás. Con «todas juntas», por aparato. Al buscar, cada grupo va de la que más se
  parece a la que menos (`parecido` en `app.js`: se llama justo así, empieza así, lleva
  esa palabra…, en cualquiera de sus nombres), y las que solo lo nombran en sus pasos
  van al final, en «Lo mencionan en sus pasos».
- **Combos**: del aparato elegido, sin elegirlo en los ajustes. Con «todas juntas»
  vuelve a salir allí.
- **Rutinas**: solo deja elegir entre el aparato y «Sin aparato» (y nada en los de
  suelo, que ya calientan sin colgarse).

## Ajustes

El engranaje de la cabecera abre los ajustes de la app, que están en `ajustes.js`. Se
guardan juntos en el navegador (`cuaderno-aereo:ajustes`), con un apartado por tema; al
principio de `ajustes.js` se explica cómo añadir otro. Si no se ha tocado nada, todo sale
como siempre. De momento hay uno, además de la copia de seguridad (ver «Progreso, notas y
copia de seguridad»):

- **Pelo del muñeco 3D** (ni el dibujo plano ni el maniquí llevan pelo): suelto, coleta,
  trenza, moño o rapado, y el color, el largo, la textura, el volumen y el flequillo, los
  que se noten en ese peinado (`PELO_SOLO_EN`). La muestra se ve de pie y cabeza abajo,
  porque el pelo cuelga siempre hacia el suelo. De salida es la media melena ondulada
  castaña, y «Volver al pelo de siempre» la recupera. Lo que se puede elegir está en
  `OPCIONES_PELO`; lo que hace cada opción, en `LARGOS`, `TEXTURAS`, `VOLUMENES` y `NUDOS`
  de `dibujo3d.js`, con las mismas claves; y los colores, en `styles.css` (`[data-pelo]`,
  uno para el modo oscuro y otro para el claro), con su nombre en `COLORES_PELO`. Las
  claves se guardan en el navegador: si cambias una, quien la tuviera vuelve a la de siempre.

En `APARATOS` (al principio de `tricks.js`), `grupo` dice dónde sale en esa pantalla
(`aereo`, `pareja` o `suelo`) y `muestra` qué figura lo representa (con dibujo). Las
miniaturas de las listas son el último paso del dibujo, la figura ya hecha.

## Progreso, notas y copia de seguridad

Cada figura puede tener un estado (`ESTADOS` en `app.js`: `quiero`, `entreno` o `sale`) y
una nota de hasta 2000 caracteres. El botón de la derecha de cada fila abre los tres
estados; en la ficha están también las notas, que se guardan solas al escribir. La estrella
de al lado del buscador enseña solo las que entrenas, y el resto de filtros están en el panel.

- **Dónde se guarda**: en el navegador, en `cuaderno-aereo:progreso`, como
  `{ id: { estado, nota } }`. Al compartir una figura o un combo no van ni el estado ni las notas.
- **Las marcadas de antes**: cuando solo había estrella se guardaban en
  `cuaderno-aereo:favs`. Mientras no exista lo nuevo, se leen de ahí como «La entreno».
  Esa clave no se borra.
- **La copia** (en Ajustes): «Guardar copia» hace un `.json` con todo lo que la app tiene en
  el navegador, es decir, las claves que empiezan por `cuaderno-aereo`. Si añades algo
  que se guarde, ponle ese prefijo y entrará solo. En el móvil se abre el menú de compartir
  y, si no puede, se descarga.
- **Recuperarla** sustituye lo que haya, no lo mezcla. Antes enseña qué trae la copia y
  qué hay ahora, y pide confirmarlo. Si no cabe, deja todo como estaba.
- En iPhone, Safari y la app instalada en la pantalla de inicio no comparten lo
  guardado: la copia sirve también para pasarlo de uno a otra.

## Contenido

Las figuras están en `tricks.js`. Añadir una es meter un objeto más en `TRUCOS`
con `id`, `nombre`, `alias` (nombre en inglés), `italiano` (como se dice en las
escuelas italianas, que a veces es el inglés tal cual), `aparato` (uno de `APARATOS`, al
principio del archivo; uno nuevo lleva también `grupo` y `muestra`, ver «Elegir aparato»), `nivel` (1-3),
`pasos`, `requisitos`, y opcionalmente `otros` (nombres alternativos en español,
inglés o italiano; salen en la ficha y cuentan para la búsqueda), `errores`, `seguridad`, `dinamico: true` (caídas, giros,
batidos y demás figuras con impulso; salen en el filtro «Dinámicos») y `progresion`: los
escalones para aprenderla, de más fácil a más difícil, que salen en la ficha como «Cómo
aprenderla». Las progresiones que comparten varias figuras (la invertida, la llave de
cadera) están al principio del archivo.

Si un requisito nombra una figura, se marca con su `id` y en la ficha se puede tocar:
`'[Nido](tra-nido) cómodo.'`. Vale parte del nombre o decirlo de otra forma (`'[Nido](tra-nido)
y [sirena](tra-sirena) cómodos.'`). Se enlaza la del mismo aparato aunque otras se llamen
igual; la de otro, solo si el requisito habla de ella (el pino en el suelo, para el pino en
trapecio). Si lo que pide no es ninguna figura («Movilidad de espalda»), o se parece a una
pero no es esa, se deja como texto. La comprobación avisa de los enlaces que no llevan a
ninguna figura.

Las otras dos listas de la ficha salen solas de `desde` (ver «Combos»): «De dónde vienes» son
las figuras de su `desde`, y «Qué viene después», las que la llevan a ella en el suyo. Se ven
cuatro y un botón para el resto; primero, las que se piden una a otra en los requisitos.

Muchas figuras de trapecio, cuerda y telas, sus correcciones técnicas y las progresiones
vienen del capítulo 2 del manual de la FEDEC (la federación europea de escuelas de circo),
*Manual for Static Trapeze, Rope and Silks*.

Las que faltaban en estos aparatos se eligieron con el catálogo de The Circus Dictionary
(thecircusdictionary.com), que da nombres, alias, disciplina y nivel orientativo, pero no la
técnica. La técnica viene de otras fuentes: el manual de la FEDEC (trepada de corvas, trepada
rusa, corvas, equilibrios, colgada de un pie, medio ángel, colgada de empeines y catcher; en
straps, la invertida en carpa); *Straddle Climb* y *Split Knee Climb* de Aerial Arts Anthology
(las trepadas de corvas); y la lista de posturas de *Static trapeze* en la Wikipedia inglesa
(sirena, medio ángel, spagat, vuelta de cadera adelante y catcher).

De los vídeos de ese mismo catálogo, vistos en imágenes sueltas y contados con palabras propias,
salen la entrada y la salida de la colgada de empeines, la salida de la colgada de un pie, cómo
llegar al catcher sin caída y salir de él, y las rodillas dobladas en la vuelta de cadera adelante:
van en la ficha como «por confirmar con mi profe». La forma del equilibrio frontal y del de espalda,
en telas y en cuerda, está contrastada con esos vídeos y con las fotos del manual (pág. 20). Los
escalones de la vuelta de cadera adelante no salen en ninguna fuente y siguen «por completar con mi
profe». **Falta que las revise alguien que enseñe aéreos.**

El pino en trapecio sale de esa misma lista de la Wikipedia, que solo dice que se hace encima de la
barra y casi siempre con los pies en las cuerdas; el manual de la FEDEC no lo trae. La colocación
del cuerpo es la del pino de verticales y los escalones son propios. La entrada, la salida y cómo
van los pies en las cuerdas están en la ficha como «por completar con mi profe».

El recorrido de la tela en las tres envolturas está contrastado con dos fuentes cada una: la
llave de pie, con ese manual (pág. 15) y «Single Foot Lock» de Aerial Physique; la llave de
cadera, con el manual (pág. 16) y un vídeo de OneHowTo; y la cruz de espalda, con los vídeos de
Unique Aerialists e iwellerie.

Parte del repertorio de trapecio fijo (subida por corvas, de pie en la barra, cruz por
detrás, estrella, planchas, bajadas…) sigue la progresión de la
*Méthodologie trapézoïdale* de Yvette Challande. Los textos y los dibujos son propios.

Algunos nombres alternativos en inglés (*ball*, *basket*, *mill wheels*, *coffee table*,
*dislock*) vienen de [The Circus Dictionary](http://thecircusdictionary.com/moves/).

El aro es un aparato aparte, con diez figuras: de dónde sale cada cosa está en «Aro», más abajo.

Las figuras por parejas y en grupo, las verticales nuevas (pino de cabeza en carpa,
subidas agrupada y en carpa, cocodrilo, mexicano, saltitos) y muchos consejos, errores y
progresiones de las que ya estaban vienen del capítulo 6 del mismo manual de la FEDEC,
*Manual for Acrobatics: Handstand, hand to hand, banquine*. También los contrapesos
mirando al mismo lado, a un brazo y con el pie en la nuca, y en banquina el ritmo, el
lanzamiento a plataforma y la plataforma alta.

El arco, la estrella y el murciélago de acroyoga siguen las posturas habituales de los
manuales de acroyoga (*bow*, *star*, *resting bat*).

Casi todo el repertorio de straps (planchas, meat hook, bandera y cambios, apoyo y
equilibrios, vueltas, caídas, pino, enrolladas…), sus correcciones y progresiones, los
retos de bucle, alturas, calidades y contacto, y las rotaciones con goma del
calentamiento vienen del capítulo 3 del mismo manual, *Aerial Straps*.

Las formas y los paseos en pino (caminar, tijeras, en carpa, con la cabeza dentro, en los
dedos), varias subidas y bajadas (desde cuervo, desde sentada, flexión, de antebrazos a
pino, al pecho, al cocodrilo), la planche, el paso de cocodrilo, la voltereta atrás a pino,
la corveta, el salto a pino, el pino en los brazos y en los pies del portor, el mano a mano
sentado y los pliés del calentamiento salen del libro de P. H. Paulinetti *The True Art and
Science of Single Hand Balancing and Hand-to-Hand Balancing* (1931), igual que los consejos
de agarre y de apoyo de las que ya estaban. Como es un libro de hace casi un siglo, la
técnica y la seguridad van al día, y no están las del ágil encima de la cabeza del portor.

Las figuras de rueda Cyr, sus correcciones, la seguridad y las progresiones vienen del
capítulo 2 del manual de la FEDEC sobre la rueda, *Cyr Wheel* (2011). Los nombres en inglés
salen de ahí y del catálogo de dificultades de la federación internacional de gimnasia en
rueda (IRV), que a veces llama de otra forma a lo mismo: por eso van los dos. En italiano
solo están los que usan sus escuelas y talleres.

### Aro

El aro (`aparato:'aro'`, con `aro-`) tiene la subida en straddle, la colgada de corvas, el nido,
la vela, la sirena, la gacela, la amazona, el molinillo y los equilibrios frontal y de espalda.
Las que ya estaban en trapecio llevan «en aro» en el nombre para distinguirlas al buscar.

De dónde salen:

- Qué figuras poner, sus nombres en inglés y el nivel, a modo orientativo, de
  [The Circus Dictionary](http://thecircusdictionary.com/moves/).
- El final de la subida (de corvas a sentada), la sirena y la gacela, del avance gratuito de
  *The Aerial Hoop Manual*, vol. 1, de Rebekah Leach con Julianna Hane.
- Dónde toca el cuerpo en el nido, la vela, la gacela, la amazona y el equilibrio de espalda,
  del código de puntos de aro de la IPSF (2021-2023). Los nombres italianos, de su versión en
  italiano, que los deja en inglés.
- El principio de la subida, de aerialhoop.blogspot.com; las corvas y los equilibrios, de Aerial
  Hoop Flow; la amazona, de Aerial Practice; y la entrada de la vela, de Aerial Notes.
- La forma de la vela, de la gacela y de los dos equilibrios, dónde van las manos en el molinillo
  y las salidas, de los vídeos de The Circus Dictionary, vistos en imágenes sueltas y contados con
  palabras propias. La gacela con una pierna estirada y la rodilla abrazada, la del manual, va como
  variante. Los demás pasos del molinillo son los del trapecio.

Lo que solo sale de los vídeos (las salidas, la entrada al equilibrio frontal desde sentada, el
enganche de las piernas en la gacela y el sitio de las manos en el molinillo) va en la ficha como
«Por confirmar con mi profe», igual que la bajada de la amazona; hacia dónde miran las palmas y cómo
se frena el molinillo, como «Por completar con mi profe». La subida y el molinillo van sin `italiano`. **Falta que las revise alguien que enseñe aro.**

En los dibujos, la pieza `aro` lleva el centro, el radio y cuánto está girado: 0, de frente; 90,
de canto. `ARO` y `ARO_FRENTE` lo dan ya colgado, con la barra de abajo a la altura que digas.
Visto de canto, `enAro` y `pieEnAro` llevan una mano o un pie a los lados del aro, que quedan
fuera del plano del dibujo.

### Acroyoga y portes

Las figuras por parejas van en dos secciones: `aparato:'acroyoga'`, con el portor tumbado
boca arriba (avión, trono, vela…), y `aparato:'portes'`, con el portor de pie, en
cuclillas o a cuatro patas (sentada en hombros, de pie en la espalda, pino agarrado…). El
portor (la base) sostiene y el ágil (quien vuela) va encima; cada paso dice qué hace cada
uno («Portor: …», «Ágil: …»).

Antes las dos eran una sola sección, «Acroportes» (`aparato:'acroportes'`). Las figuras de
entonces conservan su `id` con `acr-` para no perder las marcadas, y al cargar, los combos
guardados con `aparato:'acroportes'` pasan al aparato de su primera figura (`migrarGuardado`
en `app.js`) y el aparato elegido en «Rutinas», a acroyoga. Las nuevas van con `ayo-` y
`por-`.

En `APARATOS` las dos llevan `deSuelo: true`, que quita del calentamiento el grupo de colgarse: no
hay de dónde. Los dibujos tienen dos monigotes: el ágil, como en el resto de figuras, y el
portor, en el color del aparato (es lo que hace de aparato) y sin pelo en 3D. Se escriben
igual, con `portor` en cada fotograma y, si hace falta, `apoyo` (para que el ágil vaya
pegado a los pies o los hombros del portor mientras se mueve), `portorDelante` y `alto`
(para las figuras de pie en los hombros, que no caben en el lienzo). Está explicado al
principio de `dibujos.js`. Las posturas del portor que se repiten (`portorTumbado`,
`portorSentadilla`, `portorCuclillas`, `portorDePie`, `portorMesa`, `portorDePieIzq`,
`portorSentadillaIzq`, `portorCuclillasIzq` y `portorAntebrazos`) están en la sección
«Acroyoga y portes» del mismo archivo.

Al animar, los agarres no se sueltan: si una mano o un pie del ágil está en el mismo
sitio que una mano, un pie o un hombro del portor en los dos fotogramas, en la
transición el brazo o la pierna se dobla para seguir ahí (con la misma cinemática
inversa que mantiene quietos los apoyos en el suelo), en vez de separarse a mitad de
camino.

### Icarians

Los *icarians* (juegos icarios, o *Risley* en el circo) son los lanzamientos de acroyoga: el
portor lanza al ágil con los pies y lo recibe con los pies. Están el pop de avión, el de
trono, los dos que pasan de uno a otro y el mortal atrás de trono a trono. En los pops las
manos siguen cogidas; soltarse del todo es el último escalón de su `progresion`, salvo en el
pop de trono y en el mortal, que ya van sueltos. Acaban en avión o en trono, así que en los
combos se encadenan entre ellos y con las figuras que salen de ahí.

De dónde salen:

- La técnica y los escalones de los pops, de los tutoriales de Acrodemy (*Pop
  fundamentals*, *Bird to bird*, *Bird to throne* y *Throne to bird*, en acrodemy.eu). El de
  trono no tiene tutorial propio: está sacado de esos tres. Los consejos de recibir cediendo
  y no buscar altura, también de Acro Umbrella.
- Los nombres italianos, de la convocatoria de la Italian Acro Convention 2025 (*chair to
  chair*, *bird to bird*, *chair to bird*, *bird to chair*): allí al trono lo llaman *chair* o
  *american*.
- Del mortal no ha salido ninguna fuente escrita con la técnica. Qué es, lo que hay que saber antes
  y que se aprende con loncha viene del taller *Icarian Backtuck* de Acronia 2024; cuándo
  agrupar y cuándo abrir, de los mortales de banquina del manual de la FEDEC. **Falta que lo
  revise alguien que enseñe icarians.**

En los dibujos, `portorIcarian(plie, manos)` da el portor con las piernas más o menos
dobladas, y `avionIcarian` y `tronoIcarian`, el ágil encima. El paso del vuelo no lleva
`apoyo`, y es la `portada`.

### Banquina

La banquina (`aparato:'banquina'`, con `ban-`) es acrobacia en grupo: dos portores
agarrados de las muñecas hacen una plataforma con las manos y lanzan al ágil hacia
arriba. Lleva `deSuelo` y un `consejoCombo` propio (encadenar con colchonetas, alguien
de seguridad y las señales del ritmo acordadas). Están la subida a la plataforma, los
lanzamientos a suelo y a cuna, los mortales atrás (a suelo, a cuna y de vuelta a la
plataforma), el lanzamiento a pino (*cascade*) y la courbette, del pino a de pie. Antes
de lanzar van el ritmo (los pliés a la vez), el lanzamiento a plataforma y la plataforma
alta, que son las que enlazan unos lanzamientos con otros en los combos. El
mortal a plataforma y la courbette terminan con el ágil de pie en la plataforma, así
que en los combos se sigue con otro lanzamiento.

Los dibujos tienen tres monigotes; el segundo portor va en `portor2` (se anima igual que
`portor` y se pinta detrás). Hay dos vistas:

- **De frente** (plataforma y lanzamientos a suelo y a cuna): el ágil, de frente entre
  los dos portores, que van de perfil, frente a frente. En `dibujos.js`,
  `banquineros({ plie })` da los dos portores, con la plataforma en (100, 168) de pie y en
  (100, 177) con las rodillas dobladas, y `reflejar` pasa una pose al otro lado.
- **De lado** (mortales, cascada y courbette), como en los dibujos del manual, para que
  se vea el giro: el ágil, de perfil, y los portores, de frente, uno delante y otro al
  fondo, un poco apartados para que se vean los dos. `banquinerosLado({ plie, arriba,
  sueltas, plataforma })` los coloca: con la plataforma a la altura de la cadera, por
  encima de la cabeza (`arriba`) o con las manos sueltas, listos para recoger. Sus brazos
  van hacia el otro portor, así que se acortan en el dibujo, y el fotograma lleva
  `zPortor` y `zPortor2`: en el 3D apartan a cada portor en profundidad (el de delante,
  de espaldas) para que las manos se encuentren bajo el ágil.

### Acrobacias

Las acrobacias de suelo (volteretas, puente, ruedas, rondada, inversiones, paloma,
flic flac, corveta, kip, mortales, aerial, webster y arabian) van con `aparato:'acrobacias'`. Como
acroyoga y portes, llevan `deSuelo: true`: calientan sin colgarse y en el combo animado siempre se
pinta el suelo. También llevan `consejoCombo`, que sustituye al consejo general del final
de los avisos del combo (encadenar a poca altura, que en el suelo no tiene sentido).

Las series se encadenan con `desde`, como el resto: la rondada va antes del flic flac, los
dos antes del mortal atrás y del arabian, y la paloma antes del mortal adelante. La
voltereta atrás a pino y el salto a pino llevan a la corveta, y la corveta, al flic flac. Los
mortales y el arabian llevan `final`.

En los dibujos:

- Las figuras hacia delante avanzan hacia la derecha. Las de hacia atrás (voltereta atrás,
  flic flac, inversión atrás, mortal atrás, arabian) miran a la derecha y retroceden hacia
  la izquierda. La rondada empieza mirando a la izquierda y termina de espaldas, mirando a
  la derecha, lista para el flic flac.
- Al girar, el monigote no se sale del lienzo porque cada transición se apoya en algo que
  no se mueve: la animación toma como eje el primer apoyo (manos, rodillas, pies o cadera)
  que está en el mismo punto en los dos fotogramas. Por eso el pie de delante o las manos
  se repiten exactos de un fotograma al siguiente (con `fijo` o un punto de destino). Sin
  apoyo común (los vuelos), gira sobre el centro del cuerpo, que va en línea recta.
- Las de mucho recorrido llevan `alto` (de 300 a 390): el lienzo crece sin cambiar de
  proporción, así que también se ensancha.
- Los auxiliares están en la sección «Acrobacias» de `dibujos.js`: `erguido`, `zancada`,
  `apoyoManos` (manos al suelo sin mover el pie de delante), `preparacion`, `aterrizaje` y
  `agrupado`, con `izquierda: true` para dibujarlas mirando al otro lado.
- Los scripts comparten el ámbito global: un auxiliar nuevo de `dibujos.js` no puede
  llamarse como otro de `ejercicios.js`, `app.js` o `rutinas.js` (`dePie`, por ejemplo,
  ya existe), o la página no carga. La comprobación da error si se repite alguno y dice
  en qué archivos.

### Verticales

Los equilibrios sobre las manos, los antebrazos o la cabeza (pino a la pared, cuervo, pino
de cabeza, escuadra, pino abierto y agrupado, pino de antebrazos, subida en fuerza, pino a
una mano, cocodrilo, mexicano, caminar, planche, saltitos…) van con `aparato:'verticales'`. Como las acrobacias, llevan `deSuelo: true` y
`consejoCombo` (encadenar solo lo que se aguanta 10 segundos por separado y salir girando
una mano, nunca en plátano).

El pino estaba en Acrobacias: pasa a Verticales con su `id` de siempre (`acb-pino`) para no
perder las marcadas, y las nuevas van con `ver-`. La voltereta adelante ya no sale del pino
en los combos, porque `desde` solo encadena figuras del mismo aparato. Las formas del pino
(abierto, agrupado, en carpa, tijeras, caminar…) salen todas de las mismas figuras, las que
acaban en el pino: es la lista de `desdePino`, al principio de `tricks.js`. Si añades otra
subida al pino, ponla ahí. Además, el abierto lleva al pino a una mano, el cuervo al pino de
cabeza y a su subida, y la escuadra a la subida desde sentada.

En los dibujos:

- El pino abierto y el pino a una mano van de frente (las piernas abiertas no se ven de
  perfil); los demás, de perfil. Los auxiliares están en la sección «Verticales» de
  `dibujos.js`: `pinoPerfil` y `pinoFrente`, con las manos siempre en el mismo punto para
  que las formas que salen del pino empalmen en el combo, y `PARED`, la pared del pino a la
  pared, que se dibuja como aparato.
- El pino de siempre termina bajando a la zancada, así que lleva `posicion` en el
  fotograma del pino: en un combo, la figura siguiente sale de ahí.
- El peso cae encima del apoyo: en las poses que se aguantan, el centro del cuerpo queda
  sobre la mano o un poco hacia los dedos (por eso, en las subidas, la planche o el
  cocodrilo, los hombros van por delante de las manos). Si cambias una, compruébalo.
- El pino en los dedos lleva la pieza `dedos`: unos trazos del color del cuerpo, de la mano
  a las yemas.

### Rueda Cyr

Las figuras dentro del aro van con `aparato:'cyr'` y `cyr-`: entradas, vals, centrado y
giros, colgadas, saltos, inclinaciones, ruedas y monedas, sobre las manos y salidas. Como
las demás de suelo, llevan `deSuelo: true`, y en `consejoCombo`, volver al vals o al
centrado entre figuras, estirar los dedos al pasar por el suelo y no soltar la rueda.

Todos los textos y los dibujos giran hacia la izquierda: en la media vuelta adelante el
peso va al pie derecho y en la de atrás, al izquierdo. Para el otro lado, al revés.

- **Combos**: casi todo sale de dos posiciones, el vals y el centrado. `CYR_VALS` y
  `CYR_SPIN`, al principio de `tricks.js`, dicen qué figuras acaban en cada una, y
  `desdeVals(id, …)` y `desdeSpin(id, …)` hacen con eso el `desde` (sin ella misma y con
  las que añadas). Si una figura nueva acaba en el vals o centrada, ponla en su lista.
- **Giros**: no se dibujan, se dicen. Las poses van de frente o de canto, con la rueda
  centrada en (100, 154), y en cada fotograma `gira`, `inclina`, `rodar`, `avance` y
  `orbita` dicen cuánto giran, se inclinan, ruedan y avanzan la figura y la rueda. Lo
  calcula `app.js` (sección «Rueda Cyr»), igual para los tres dibujos: en plano, la
  rueda se ve ovalada según por dónde vaya el giro. (`vuelta`, en `maniqui: { … }`, es otra
  cosa: qué lado del cuerpo pasa por delante.) Está explicado al principio de
  `dibujos.js`, y los auxiliares (`cyr`, `cyrCanto`, `cyrCentrada`, `rodada`…), en su
  sección «Rueda Cyr».
- **Agarres**: las manos y los pies van en el aro con `enRueda(ángulo)`. Si están en él en
  dos fotogramas seguidos, no lo sueltan por el camino. Para soltar una mano, dale un
  ángulo normal. Comprueba que el brazo llega: si se queda a más de 3 unidades, en el
  maniquí la mano sale abierta, sin agarrar.
- **Maniquí**: `girarMundo`, en `dibujo3d.js`, coloca el cuerpo en el plano de la figura y
  al final lo gira y lo inclina todo con la rueda. Los pies van encima del aro
  (`pisarRueda`), y la mano que lo empuja contra el suelo se abre, con los dedos
  estirados. Si la rueda avanza en línea recta, lo dejan ver unas marcas en el suelo.
- **Que se vea**: de canto, la rueda es una línea y la figura se tapa. Reparte `gira`
  para que cada paso se quede de frente o en tres cuartos, sobre todo el de la miniatura.
- La rueda lleva marcadas las uniones de sus cinco tramos, para que se note cuánto rueda.
  Tumbada y sin moverse del sitio, rueda en cada vuelta unos 360° × seno(inclina).

### Dibujos y vídeos

- **Dibujos**: están en `dibujos.js`, por `id` de figura. Cada figura tiene un
  fotograma por paso (la pose del monigote al terminar ese paso) y el aparato.
  En la ficha, el monigote recorre los pasos al abrirla, se puede avanzar paso
  a paso y el paso actual se resalta en la lista. Lo que comparten la cuerda y las
  telas (catcher, stag, amazona) se dibuja una vez (`CATCHER_PASOS`, `STAG_PASOS`,
  `AMAZONA_PASOS`). Casi todos van de perfil,
  mirando a la derecha al empezar (las invertidas, los batidos o las colgadas se
  leen mejor así); los de piernas abiertas o en cruz van de frente. El lado
  derecho del cuerpo se pinta detrás y más apagado. Las poses se escriben con
  `postura()` (ángulo del tronco, de los brazos y de las piernas), para que el
  monigote mida siempre lo mismo, y la animación gira cada hueso en vez de
  llevar los puntos en línea recta. Con `arco`, la espalda se curva: arqueada
  (puente, mexicano) o redonda (agrupado, voltereta), en plano y en 3D. La
  miniatura de la lista es el último fotograma; si ese no enseña la figura
  (un mortal termina de pie), `portada` dice cuál. El formato y `postura()`
  están explicados al principio de `dibujos.js`. Los colores salen del CSS,
  así que siguen el color del aparato y el modo claro/oscuro.
- **En bucle, lento y leer**: debajo de los botones de cada dibujo (`crearReproductor`
  en `app.js`). «En bucle» lo repite sin parar y «Lento» lo pasa a cámara lenta; valen
  para todos los dibujos, también el del combo, y se recuerdan
  (`cuaderno-aereo:dibujo`). «Leer», solo en la ficha, dice cada paso con la voz de las
  rutinas (`decirYSeguir` en `rutinas.js`) mientras el dibujo va a ese paso, deja un
  rato para hacerlo (más, en lento) y sigue; con «En bucle», vuelve a empezar. Al
  avanzar, retroceder o tocar un paso, sigue leyendo desde ahí. Mantiene la pantalla
  encendida y se calla al cerrar la ficha.
- **Dibujo en 3D**: el botón «3D» de cada dibujo (en la ficha y en el combo
  animado) pinta las mismas poses en un `<canvas>`, con un muñeco con volumen
  y media melena (capeada y en V, si no se cambia en «Ajustes»), y una cámara que se gira arrastrando (con el dedo, solo en
  horizontal, para no quitarle el scroll a la ficha). Se hace zoom pellizcando
  con dos dedos (al moverlos, el dibujo se desplaza) o, en el ordenador,
  pellizcando en el trackpad o con Ctrl + rueda, hacia donde está el puntero;
  la rueda sola sigue haciendo scroll. El doble toque quita el zoom y, sin zoom,
  cambia entre la vista de tres cuartos y la del dibujo plano. La app recuerda
  si lo dejaste en 2D o en 3D. Está en `dibujo3d.js`, sin librerías. No hay poses 3D:
  cada pose plana se «levanta» separando en profundidad los dos lados del
  cuerpo, y lo que el dibujo plano acorta (un muslo de frente, sentada en la
  barra) sale hacia delante. Los dibujos de frente llevan además
  `profundidad` en cada fotograma: los grados que salen del plano los brazos,
  las piernas o el tronco, para que al girarlos no parezcan un recortable
  (explicado al principio de `dibujos.js`). Si dibujas una figura nueva de
  frente, pónsela. El pelo cuelga siempre hacia el suelo (si llega, se extiende por él) y va en la nuca
  según hacia dónde mira la figura; si una figura de perfil mira al revés del
  convenio, lleva `miraAlOtroLado` (explicado al principio de `dibujos.js`).
  El color del pelo es `--pelo` en `styles.css`.
- **Maniquí de madera**: todas las figuras, y los combos animados, se ven de tres maneras, que se eligen encima del
  dibujo: 2D, 3D (el de siempre) y maniquí, un muñeco de madera articulado con manos que
  agarran y sombra en la pared. Se recuerda la última elegida
  (`cuaderno-aereo-dibujo`). Usa las mismas poses, y como abulta más que el monigote, se
  aparta de lo que toca: el cuerpo se apoya en la barra y las cuerdas y telas se desvían
  («Contactos», en `dibujo3d.js`). Si en una postura no queda bien, se retoca con el
  campo `maniqui` del fotograma (explicado al principio de `dibujos.js`), sin tocar los otros
  dos dibujos. Se pinta en `maniqui.js` (WebGL 2, sin librerías); si el navegador no lo
  tiene, sale el 3D de siempre. En las rutinas aún no sale.
- **El maniquí en los combos**: al empalmar dos figuras (`dibujoCombo` y `empalme`, en `app.js`), el
  giro del maniquí se calcula aparte, porque puede llevar otra postura que el dibujo plano, y de
  perfil no cambia de lado los brazos ni las piernas: con volumen se vería el salto. Si la primera
  figura empieza en el suelo y la siguiente va en el aire, el suelo se transparenta poco a poco. Y una
  tela sola son las dos juntas: al pasar a una figura que las separa, la segunda sale de la primera.
- **Suelo y portores del maniquí**: las figuras con `suelo` tienen suelo de verdad: el cuerpo
  descansa en él, y los pies y las palmas se apoyan planos. Los portores son otro maniquí, teñido
  del color del aparato; las manos y los pies que coinciden en el dibujo se agarran o se apoyan
  solos («El suelo y los portores», en `dibujo3d.js`). Hacia dónde mira un portor se deduce de
  sus rodillas. Una figura nueva sale con el maniquí sin tener que añadirle nada.
- **Telas del maniquí**: en `dibujos-maniqui.js` está, por `id` y paso a paso, por dónde
  rodea la tela el cuerpo en cada figura de telas, y la postura cuando la del plano no vale
  en 3D. Nueve de cuerda usan los mismos recorridos; en las demás, la vuelta de la cuerda es
  aproximada: sale sola de las piezas `envoltura` del plano. Si cambias los pasos de una
  figura de telas en `dibujos.js`, cambia también estos: tiene que haber uno por
  fotograma (`null`, si no cambia nada). Todos los pasos de una figura llevan las
  mismas telas y en el mismo orden, y una mano que agarra se nombra en el recorrido.
- **Envolturas en telas**: en la llave de pie, la llave de cadera y la cruz de
  espalda de telas, la tela no es una línea con un aro: sigue su recorrido real
  alrededor del cuerpo (pieza `tela`, o `tela2` para la otra tela, en otro color), la
  cola va más apagada y el monigote tiene pies. Al lado de la figura entera sale un primer
  plano que sigue a la envoltura en cada paso (`foco`), en plano y en 3D; en 3D también
  se gira y se amplía. El formato está explicado en «Envolturas», al principio de
  `dibujos.js`, y las cuentas están en `dibujo3d.js`, que aquí hace falta también para el
  dibujo plano. El segundo color es `--tela-2` en `styles.css`. Las demás
  figuras de telas y las de cuerda, en plano y en 3D, siguen con el dibujo de antes.
- **Straps**: las correas no cambian de largo, así que en cada figura la mano
  que agarra se queda en el mismo punto y el cuerpo se mueve a su alrededor
  (sube al apoyo, rueda, cae del pino). Colgando quieta, el centro del cuerpo
  queda bajo la mano, y en las planchas la mano queda encima de él, con los
  brazos en diagonal. Las figuras que suben por encima de las manos llevan
  `alto`, y las del pino, las manos más abajo. Las poses de base (`colgadaS`,
  `invertidaS`, `apoyoS`, `meathookS`, `banderaF`, `pinoS`…) y las correas
  (`correas`, `correaSoloD`, `correasEnrolladas`, `correasPie`…) están en
  `dibujos.js`, antes de las figuras.
- **Vídeos**: campo opcional `video` en la figura. Puede ser un archivo del
  sitio (`video:'videos/tel-invertida.mp4'`), que se reproduce en la ficha al
  pulsar «Ver vídeo», o un enlace (`video:'https://…'`), que se abre fuera. Solo se admiten enlaces
  `https://`; cualquier otro (`http://`, `javascript:`…) se ignora.
  Mejor `mp4` corto, sin sonido y de pocos MB. Los vídeos no se guardan para
  usar sin conexión. Si sale alguien que no seas tú, pide permiso antes de
  subirlo: lo verá cualquiera que tenga el enlace.

### Combos

El generador de combos encadena figuras según de dónde se entra a cada una:

- `desde`: lista de `id` de las figuras desde las que se llega a esta
  (p. ej. la sirena va `desde:['tel-llave-cadera']`). También sale en las fichas, en «De
  dónde vienes» y «Qué viene después». Sin `desde`, la figura
  es de inicio y un combo puede empezar por ella.
- `inicio: true`: la figura puede empezar un combo aunque tenga `desde`
  (p. ej. la subida al trapecio, que se hace desde el suelo o desde los batidos).
- `final: true`: la figura solo puede cerrar un combo: las caídas que sueltan
  la envoltura y las figuras que no te devuelven a la posición de entrada
  (como la dislocación en straps). Va en el último hueco o, si la figura
  anterior no tiene otra salida, antes, y el combo sale más corto (el
  generador se queda con el más largo que encuentre).

Si una figura no tiene salida, el combo deshace hasta la posición anterior
("vuelve a …") y sigue desde ahí. Una figura nueva sin `desde` nunca aparecerá
a mitad de un combo, solo al principio.

Para que un aparato dé combos variados hacen falta figuras intermedias: las que tienen
entrada y, además, salen en el `desde` de otras. Si un aparato se queda corto, mira
antes los enlaces que faltan entre las que ya hay que las figuras nuevas.

Con «Animación: en todos los pasos», el generador solo usa figuras que tienen
dibujo en `dibujos.js`. Las entradas se siguen respetando, así que una figura
animada solo aparece si también tiene dibujo alguna de las figuras de su
`desde`: al animar una figura nueva, comprueba que su entrada está animada.
Ahora mismo todas las figuras tienen dibujo, así que este ajuste solo cambia
algo si se añade una figura nueva sin animar.

Cuando todas las figuras del combo tienen dibujo, encima de la lista sale el
combo animado de seguido: las figuras se encadenan una tras otra, con las
vueltas, y se resalta en la lista la que se está haciendo. Cada figura se queda
en su último fotograma antes de pasar a la siguiente, salvo que en `dibujos.js`
lleve `posicion` (p. ej. la invertida de straps, que en su ficha termina
bajando a la colgada).

Los combos generados se pueden guardar con «Guardar» y salen en «Guardados»,
con el mismo dibujo, lista y avisos de seguridad. Se guardan en el navegador
(`localStorage`) y solo con los `id` de las figuras, así que lo que cambies en
una figura se ve también en los combos guardados. Por eso **no cambies el `id`
de una figura que ya existe**: los combos guardados (y las figuras marcadas)
la perderían, y en su lugar saldría «Una figura que ya no está en la app». Lo
mismo les pasaría a los enlaces que ya se han compartido.

Debajo de cada combo generado sale un reto creativo (se quita en Ajustar,
«Reto creativo»). Son los juegos para crear del mismo manual de la FEDEC y
están en `RETOS`, en `app.js`. Los que llevan `palmadas: true` piden parar con
una palmada y seguir con otra; con «Palmadas con la app», la app dice «¡Para!»
y «¡Sigue…!» a ratos al azar (con la voz de las rutinas y unos pitidos que
suenan aunque estén en silencio), con lo que devuelve `sigue(n)`. Esos no salen
en los aparatos de suelo, y los que llevan `aparatos` solo salen en esos.

### Compartir

El botón de compartir de una ficha, de «Generar» y de un combo guardado abre el menú
de compartir del móvil (o copia el enlace, si no lo hay) con un texto y un enlace a la
propia app. No hay servidor: lo que abre va en el enlace, detrás de la almohadilla.

- Una figura: `#figura=tra-nido`.
- Un combo: `#nombre=Calentar&combo=ftel-llave-cadera.ftel-sirena.vtel-llave-cadera`.
  Son los mismos pasos que se guardan en el navegador, separados por puntos. El nombre
  solo va si lo has cambiado.

**El enlace lleva la ruta secreta**: quien lo recibe entra en toda la app, no solo en lo
que le pasas. Al cambiar la clave (ver «Publicar y cambiar el enlace») dejan de funcionar
también los enlaces compartidos.

`leerEnlace`, en `app.js`, solo acepta `id` que estén en la app, y el nombre se pinta
siempre como texto. Si a un combo le falta alguna figura, se abre igual y lo dice en su
sitio; si no se entiende nada, sale un aviso.

En el iPhone, los enlaces se abren en Safari aunque la app esté instalada, y Safari y la
app no comparten lo guardado. Para guardar un combo en la app instalada: copiar el enlace
y tocar Combos → Guardados → «Abrir un enlace copiado».

### Rutinas

La pestaña «Rutinas» monta un calentamiento (según el aparato, o «Sin
aparato») o un estiramiento (completo o de una zona) de 5, 10 o 15 minutos.
La rutina cambia cada vez: «Otra» la vuelve a sortear y ⇄ cambia un ejercicio
por otro del mismo grupo o zona. Tocar un ejercicio abre su ficha.

- **Ejercicios**: están en `ejercicios.js` (32 de calentar y 24 de estirar). Con
  acroyoga, portes, banquina, acrobacias, verticales y rueda Cyr no salen los de colgarse: el calentamiento es como «Sin aparato».
  Los campos (`tipo`, `grupo`, `zonas`, `seg`, `lados`, `orden`, `prioridad`,
  `final`, `material`, `indicacion`, `aviso`) y los extras de sus dibujos
  (`bucle`, `ritmo`, `pausa`, `lineal`, `portada`) están explicados al
  principio del archivo. Los nombres siguen la misma regla que las figuras:
  `alias` en inglés, `italiano` como se dice en Italia (si no se sabe, mejor
  no ponerlo) y `otros`. Los de colgarse dibujan el aparato elegido, y en los
  que llevan `lados` el segundo lado se dibuja en espejo.
- **Cómo se monta** (`rutinas.js`): el calentamiento va por grupos (subir
  pulsaciones, movilidad, estiramientos dinámicos, activación y en el aparato),
  cada uno con su parte del tiempo, y en cada grupo entran primero los de
  `prioridad` (hombros, muñecas, escápulas). El estiramiento reparte el tiempo
  entre piernas, espalda y hombros (o usa solo la zona elegida), alarga las
  posturas en las rutinas largas, va de pie → de rodillas → en el suelo para
  no subir y bajar, y termina siempre con la postura del niño. Si sobra
  tiempo, se estiran un poco los ejercicios para cuadrar los minutos.
- **Reproductor**: cuenta atrás antes de cada ejercicio, aviso de cambio de
  lado, pausa tocando el anillo, «+15 s», saltar adelante y atrás, y al final
  confeti y un atajo a un combo del aparato. La voz (si el navegador tiene
  voces en español), los pitidos o el silencio se eligen arriba a la derecha.
  Mientras está abierto mantiene la pantalla encendida (Wake Lock, donde
  existe). Si sales de la app, se pone en pausa; si el navegador no deja
  mantener la pantalla y se bloquea sola, sigue contando (con la voz o los
  pitidos se puede seguir sin mirar).
- **Lo que se guarda** (en el navegador): los ajustes de la pestaña
  (`cuaderno-aereo:rutinas`), la elección de sonido (`cuaderno-aereo:sonido`)
  y las rutinas terminadas (`cuaderno-aereo:historial`, las 500 últimas), que
  salen en la tira de la semana. Una rutina cuenta si se hizo al menos la
  mitad. Si abres la pestaña entre 20 minutos y 4 horas después de calentar,
  te propone estirar.

## Aviso

Es una guía de repaso, no un sustituto de tu profe. Las caídas, siempre con
colchoneta y supervisión.

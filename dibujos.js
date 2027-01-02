// Dibujos animados paso a paso, por id de figura.
//
// Cada figura tiene un fotograma por paso, en el mismo orden que `pasos` en
// tricks.js. Un fotograma es la pose del monigote al terminar ese paso: las
// coordenadas de sus articulaciones en un lienzo de 200×240.
//
//   Articulaciones: cabeza, cuello, cadera, hombroI, hombroD, codoI, manoI,
//                   codoD, manoD, rodillaI, pieI, rodillaD, pieD
//
// I y D son los dos lados del cuerpo. El lado D se pinta detrás del tronco y
// más apagado: en los dibujos de perfil es el lado lejano, y en los de frente
// ayuda a ver qué pierna pasa por delante.
//
// Casi todos los dibujos son de perfil, mirando a la derecha al empezar: es
// como mejor se leen las invertidas, los batidos o las colgadas de corvas. Los
// que se entienden mejor de frente (straddles, cruces, crucifijo…) van de
// frente. Los fotogramas se escriben con `postura()` (ver abajo) en vez de
// con coordenadas, para que brazos y piernas midan siempre lo mismo.
//
// `aparato` es la lista de piezas del aparato. Puede ir en la figura (vale para
// todos los fotogramas) o en un fotograma concreto (solo para ese paso).
// Un punto es [x, y] o el nombre de una articulación, y entonces sigue al cuerpo.
//
//   ['linea', a, b]     tela o correa (se dibuja detrás del cuerpo)
//   ['cuerda', a, b]    cuerda o tela que pasa por delante del cuerpo (trepadas, llaves de pie)
//   ['barra', a, b]     barra del trapecio vista de frente
//   ['barra', p]        barra del trapecio vista de lado (un punto)
//   ['aro', c, r, giro] aro de centro c y radio r. `giro`: 0, de frente; 90, de canto (de perfil);
//                       si es positivo, la mitad derecha queda hacia quien mira
//   ['lazo', p]         lazo de straps alrededor de la muñeca
//   ['envoltura', p]    vuelta de tela alrededor del pie o de la pierna
//   ['anclaje', p]      punto de anclaje
//   ['dedos', p]        los dedos de la mano, cuando solo apoyan las yemas (van del color del cuerpo)
//   ['tela', puntos]    tela que rodea el cuerpo, del techo a la cola (ver «Envolturas», más abajo)
//   ['tela2', puntos]   la otra tela, cuando van separadas: se pinta de otro color
//
// Entre dos fotogramas, la animación interpola el ángulo de cada hueso, así
// que brazos y piernas giran en vez de encogerse. El tronco gira por el lado
// corto; `giro: grados` en un fotograma fuerza el sentido y las vueltas de la
// transición desde el anterior (positivo, en el sentido de las agujas del
// reloj): p. ej. -180 para una invertida de perfil mirando a la derecha, en la
// que la cabeza se va hacia atrás.
// El cuerpo se mueve alrededor de lo que no se mueve entre los dos fotogramas
// (una mano en la correa, las corvas en la barra…); si todo se mueve, alrededor
// del centro del tronco. `centroGiro: 'cadera'` (o cualquier articulación)
// elige ese eje a mano.
// En un dibujo de frente que gira más de 90° en el plano del dibujo (una
// invertida vista de frente), `espejo: true` empareja cada extremidad con la
// del otro lado, porque cabeza abajo la pierna izquierda sigue a la izquierda.
// En una rueda (caída de estrella) no hace falta: ahí sí cambia de lado.
// `suelo: true` dibuja el suelo, para las figuras que empiezan de pie.
// `posicion: n` (opcional) es el fotograma (desde 0) en el que la figura se
// mantiene, si no es el último: p. ej. la invertida de straps, que termina
// bajando a la colgada. En el combo animado, la figura siguiente y las vueltas
// salen de ese fotograma.
// `portada: n` (opcional) es el fotograma (desde 0) de la miniatura de la lista,
// si el último no enseña la figura: p. ej. el mexicano, que termina en el pino,
// o un mortal, que termina de pie.
// `miraAlOtroLado: true` (opcional, en la figura) es para el dibujo 3D, que
// pone el pelo en la nuca: de perfil se supone que la figura mira hacia donde
// estaba la derecha al empezar (tronco − 90° en `postura`) y gira con el
// cuerpo, y de frente, que mira hacia ti. Si una figura de perfil mira al otro
// lado (p. ej. la gacela, sentada de lado en la barra mirando a la izquierda),
// lleva esto para que el pelo no le tape la cara.
// Además del plano y del 3D, todas las figuras se ven con el maniquí de madera (maniqui.js), y
// la ficha y los combos abren con él. Lo activa dibujos-maniqui.js, que también lleva los recorridos de las telas.
// `maniqui: { … }` (opcional, en un fotograma): lo que cambia ahí solo para el maniquí, que
// abulta más que el monigote y enseña por dónde pasa la tela. Puede llevar cualquier campo del
// fotograma: `aparato` (con 'tela', ver «Envolturas»), `flexion`, `profundidad` (se suma a la que
// ya hay)… o una postura entera, con `postura()`, si la del plano no vale en 3D. Y dos suyos:
// `mueve: [x, y, z]` desplaza el cuerpo antes de apoyarlo (y hacia arriba, z hacia quien mira), y
// `agarran: 'I'` dice qué manos se cierran ('ID', las dos; '', ninguna), si no son las que en el
// dibujo coinciden con una cuerda o las que nombra la tela. `rota: { I: 80 }` gira la pierna
// hacia fuera sobre su eje. Y `vuelta: 1` (o -1) es para las figuras de frente que se ponen de
// espaldas (`frente: 'al reves'` y `miraAlOtroLado: true`) o vuelven: el cuerpo gira sobre sí
// mismo, con el lado I pasando por delante (o por detrás) del otro.
// `profundidad` (opcional, en un fotograma) también es solo para el 3D: los
// grados que sale del plano del dibujo cada extremidad, girando en el hombro o
// la cadera, o el tronco con la cabeza y los brazos, girando en la cadera:
// p. ej. profundidad: { piernaI: 15, piernaD: 15, brazoI: -10, tronco: 5 }.
// Positivo es hacia quien mira (de frente, hacia delante) y negativo, hacia el
// fondo. El dibujo plano no cambia. Sirve sobre todo para que los dibujos de
// frente no se vean planos al girarlos: unas piernas en straddle un poco
// adelantadas, un brazo que abre el pecho hacia atrás… La animación lo
// interpola como el resto.
//
// Rueda Cyr: la figura se dibuja quieta y de frente (o de canto), y los giros se
// dicen aparte. La pieza `['rueda', centro, [giro, vuelco]]` es el aro: `giro`
// es cuánto está girado respecto al plano del dibujo (0, de frente; 90, de
// canto). En el fotograma, además:
//   gira: 180     grados que giran figura y rueda alrededor de la vertical
//                   desde el fotograma anterior. Positivo, hacia la izquierda de
//                   la figura. Se van sumando: la rueda se ve más o menos
//                   ovalada, o como una línea, según por dónde vaya.
//   inclina: 10     cuánto está inclinada la rueda, con la figura dentro:
//                   positivo, hacia delante; negativo, hacia atrás.
//   rodar: -90      grados que rueda el aro por el suelo desde el fotograma
//                   anterior, en el sentido de las agujas del reloj. Se nota en
//                   las uniones de sus cinco tramos. Si el cuerpo rueda con él,
//                   va con `giro` (ver `rodada`, en «Rueda Cyr»).
//   avance: 120     cuánto avanza por el suelo desde el anterior (en las ruedas
//                   en línea recta): la rueda se queda en su sitio y corre el suelo.
//   orbita: 46      radio del círculo por el que va la rueda mientras da la vuelta.
// Las manos y los pies que están en el aro en los dos fotogramas no se sueltan
// en la transición. La parte del aro que queda por delante del cuerpo se pinta
// encima, también en 3D.
//
// Acroyoga y portes: dos monigotes. El fotograma es el ágil (quien vuela, como en el
// resto de figuras) y lleva el portor (la base) en `portor`, otra pose hecha
// con `postura()`. El portor se pinta en el color del aparato, sin pelo en 3D,
// y entre el lado lejano y el cercano del ágil: una pierna del ágil puede
// pasar por delante de su cabeza y la otra por detrás. Además, en el fotograma:
//   apoyo: ['cadera', 'pieI']   una articulación del ágil y otra del portor:
//                               en la transición hacia este fotograma, el ágil
//                               va pegado a esa parte del portor (la cadera en
//                               sus pies mientras estira las piernas), en vez
//                               de moverse cada uno por su lado.
//   giroPortor, profundidadPortor   como `giro` y `profundidad`, del portor.
//   portorDelante: true         el brazo y la pierna cercanos del portor se
//                               pintan encima del ágil (sus brazos abrazando
//                               los muslos del ágil, por ejemplo).
//   portor2, profundidadPortor2  un segundo portor (banquina), que se anima
//                               igual y se pinta detrás del primero.
//   zPortor, zPortor2           solo para el 3D: cuánto se aparta cada portor
//                               hacia quien mira (positivo, y entonces está de
//                               espaldas) o hacia el fondo. Es la banquina de
//                               lado, con un portor delante y otro detrás.
// Los agarres se mantienen solos: una mano o un pie del ágil que está en el
// mismo sitio que una mano, un pie o un hombro de un portor en los dos
// fotogramas sigue ahí durante la transición.
// `alto` (en la figura) es para las que no caben en 240 de alto (el ágil de
// pie en los hombros del portor): el lienzo se amplía hasta esa altura, con
// el suelo siempre abajo, y el dibujo se ve más pequeño. Vale para el 3D.

// ---------- Envolturas ----------
//
// En una llave, lo que hay que entender es por dónde pasa la tela: por delante
// o por detrás, por dentro o por fuera. Por eso 'tela' no une articulaciones en
// línea recta: lleva, en orden del techo a la cola, los puntos del cuerpo por
// los que pasa, y el dibujo (en plano y en 3D) hace la curva y tapa lo que toca.
// En el plano la usan la llave de pie, la llave de cadera y la cruz de espalda de
// telas; en el maniquí, casi todas las de telas y nueve de cuerda (dibujos-maniqui.js). Cada punto es:
//
//   [x, y]                      un sitio fijo del dibujo
//   'manoI'                     una articulación
//   ['musloI', t, lado, sep]    pegada a una parte del cuerpo: `muslo`,
//                               `espinilla` o `pie` con su lado, o `tronco`
//   ['entre', p, q, t]          entre otros dos puntos
//   ['cae', y]                  en vertical desde el punto anterior hasta esa altura
//
// `t` va de 0 (cadera, rodilla, talón) a 1 (rodilla, tobillo, dedos; en el
// tronco, el cuello). `lado` son grados alrededor de esa parte: 0, por delante (en
// el pie, por el empeine); 90, por fuera; 180, por detrás (en el pie, por la planta);
// 270 o −90, por dentro. En el tronco, 90 es el costado I y −90, el D. `sep` (opcional)
// la separa del cuerpo, para cruzar por encima de otra vuelta.
// Si la tela tiene los mismos puntos en dos fotogramas seguidos, resbala por el
// cuerpo de uno a otro: para dar la vuelta por detrás, de 90 a 270; por
// delante, de 90 a −90. Con `espejo`, la tela sigue en la misma pierna, que
// cambia de nombre.
//
// Estas figuras llevan pies, y en el fotograma:
//   flexion: { I: 80, D: 30 }   el ángulo del pie con la espinilla: 0, en punta;
//                               90, en flex (por defecto, 35).
//   foco: ['pieI', 4, -28, 16]  el primer plano que sale al lado: en qué
//                               articulación se centra, cuánto amplía, y el giro y la
//                               altura de la cámara (150 es desde atrás). Tiene que
//                               estar en todos los fotogramas.
//
// Antes de dibujar una envoltura, contrasta el recorrido con dos fuentes: un
// cruce al revés es una llave que no sujeta.

// ---------- Posturas ----------
//
// postura({ en: [x, y],        dónde va la cadera
//           tronco: 180,       hacia dónde va de la cadera al cuello
//           cabeza: 170,       hacia dónde va del cuello a la cabeza (por defecto, como el tronco)
//           brazoI: [a, b],    ángulo del brazo y del antebrazo
//           brazoD: [a, b],
//           piernaI: [a, b],   ángulo del muslo y de la pierna
//           piernaD: [a, b],
//           arco: 8,           cuánto se curva la espalda (por defecto, recta)
//           frente: true })    dibujo de frente: con hombros a los lados
//
// Los ángulos van en grados: 0 = hacia abajo, 90 = hacia la derecha,
// 180 = hacia arriba, -90 (o 270) = hacia la izquierda. Mirando a la derecha,
// las rodillas se doblan hacia 90 y los codos hacia -90.
// Un tercer número acorta la extremidad (p. ej. 0.6 para un brazo que viene
// hacia ti en un dibujo de frente), y un cuarto, si lo hay, solo la segunda
// parte: piernaI: [0, 0, 0.3, 1] es un muslo de frente, sentada en la barra.
// En 3D, lo acortado sale hacia ti (de perfil, el lado D hacia el fondo).
// Una extremidad también puede ir a un punto: brazoI: [[106, 60], -90] lleva la
// mano a (106, 60) y dobla el codo hacia el lado -90. Si no llega, se queda
// estirada hacia ese punto. Un tercer número es lo que sale además del plano del
// dibujo, hacia fuera de su lado: la mano que agarra el lateral de un aro visto de canto.
// En vez de `en`, `fijo: ['rodillaI', [100, 90]]` coloca el cuerpo para que esa
// articulación (una que vaya por ángulos) caiga en ese punto.
// De frente, el hombro I va a la izquierda del dibujo, también cabeza abajo;
// con `frente: 'al reves'` va a la derecha (p. ej. tras una rueda).
// `arco` curva el tronco de perfil: es lo que se aparta del centro la mitad de
// la espalda. Positivo, hacia donde mira la figura (tronco − 90°): espalda
// arqueada, como en el puente (10-12). Negativo, hacia atrás: espalda redonda,
// como agrupada (−8). `aLaIzquierda` le cambia el signo. Va también en 3D.
// El resto de campos (giro, aparato, suelo…) pasan tal cual al fotograma.

const MEDIDAS = { tronco: 52, cuello: 14, hombro: 9, brazo: 27, antebrazo: 26, muslo: 36, pierna: 35 };

function postura({ en = [100, 120], fijo, tronco = 180, cabeza, brazoI, brazoD, piernaI, piernaD, arco = 0, frente, ...resto }) {
  const M = MEDIDAS;
  const hacia = (p, grados, largo) => {
    const r = grados * Math.PI / 180;
    return [p[0] + Math.sin(r) * largo, p[1] + Math.cos(r) * largo];
  };
  const f = { cadera: [0, 0] };
  f.cuello = hacia(f.cadera, tronco, M.tronco);
  f.cabeza = hacia(f.cuello, cabeza ?? tronco, M.cuello);
  // El lado del dibujo que queda a la izquierda del cuello depende de si el tronco va hacia arriba o hacia abajo.
  let izquierda = tronco + (Math.cos(tronco * Math.PI / 180) <= 0 ? 90 : -90);
  if (frente === 'al reves') izquierda += 180;
  // De perfil, los dos hombros coinciden un poco por debajo del cuello, para que la cabeza no tape los brazos.
  // Con la espalda curva, van sobre la curva, no sobre la recta de la cadera al cuello.
  const hombro = hacia(hacia(f.cuello, tronco + 180, 5), tronco - 90, arco * .35);
  if (arco) f.espalda = hacia(hacia(f.cadera, tronco, M.tronco / 2), tronco - 90, arco);
  f.hombroI = frente ? hacia(f.cuello, izquierda, M.hombro) : hombro;
  f.hombroD = frente ? hacia(f.cuello, izquierda + 180, M.hombro) : hombro;
  const extremidades = [['hombroI', 'codoI', 'manoI', M.brazo, M.antebrazo, brazoI || [0, 0]],
    ['hombroD', 'codoD', 'manoD', M.brazo, M.antebrazo, brazoD || [0, 0]],
    ['cadera', 'rodillaI', 'pieI', M.muslo, M.pierna, piernaI || [0, 0]],
    ['cadera', 'rodillaD', 'pieD', M.muslo, M.pierna, piernaD || [0, 0]]];
  const aPunto = [];
  for (const [base, medio, fin, l1, l2, v] of extremidades) {
    if (Array.isArray(v[0])) { aPunto.push([base, medio, fin, l1, l2, v]); continue; }
    const k1 = v[2] ?? 1, k2 = v[3] ?? k1;
    f[medio] = hacia(f[base], v[0], l1 * k1);
    f[fin] = hacia(f[medio], v[1], l2 * k2);
  }
  const d = fijo ? [fijo[1][0] - f[fijo[0]][0], fijo[1][1] - f[fijo[0]][1]] : en;
  for (const j in f) f[j] = [f[j][0] + d[0], f[j][1] + d[1]];
  for (let [base, medio, fin, l1, l2, [punto, lado, fuera = 0]] of aPunto) {
    // Lo que sale del plano acorta por igual las dos partes en el dibujo.
    const k = Math.sqrt(Math.max(.05, 1 - (fuera / (l1 + l2)) ** 2));
    l1 *= k; l2 *= k;
    const b = f[base], dx = punto[0] - b[0], dy = punto[1] - b[1];
    const dist = Math.max(Math.hypot(dx, dy), 0.001), ux = dx / dist, uy = dy / dist;
    if (dist >= l1 + l2) {
      f[medio] = [b[0] + ux * l1, b[1] + uy * l1];
      f[fin] = [b[0] + ux * (l1 + l2), b[1] + uy * (l1 + l2)];
      continue;
    }
    const dd = Math.max(dist, Math.abs(l1 - l2) + 0.01);
    const a = (l1 * l1 - l2 * l2 + dd * dd) / (2 * dd), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
    const c = [b[0] + ux * a, b[1] + uy * a], pref = hacia([0, 0], lado ?? 0, 1);
    const s = (-uy * pref[0] + ux * pref[1]) >= 0 ? 1 : -1;
    f[medio] = [c[0] - uy * h * s, c[1] + ux * h * s];
    f[fin] = punto;
  }
  for (const j in f) f[j] = [Math.round(f[j][0] * 10) / 10, Math.round(f[j][1] * 10) / 10];
  return { ...f, ...resto };
}

// Telas de perfil: las dos colas se ven como una sola línea.
const TELA = [['linea', [106, 0], [106, 240]]];
// Trepadas y llaves de pie: la tela baja por delante del cuerpo hasta el pie.
const TREPADA_FRANCESA = [['linea', [116, 0], [116, 100]], ['cuerda', [116, 100], 'rodillaI'],
  ['cuerda', 'rodillaI', 'pieI'], ['envoltura', 'pieI'], ['linea', 'pieI', [114, 240]]];
const TREPADA_RUSA = [['linea', [116, 0], [116, 100]], ['cuerda', [116, 100], 'pieI'],
  ['envoltura', 'pieI'], ['linea', 'pieI', [114, 240]]];
const LLAVE_PIE = [['linea', [116, 0], [116, 100]], ['cuerda', [116, 100], 'pieI'],
  ['envoltura', 'pieI'], ['cuerda', 'pieI', 'pieD'], ['linea', 'pieD', [104, 240]]];
// Llave de cadera: la tela pasa por el pliegue de la cadera.
const TELA_CADERA = [['linea', [106, 0], 'cadera'], ['envoltura', 'cadera'], ['linea', 'cadera', [102, 240]]];

// Pasos comunes de las trepadas de perfil (mirando a la derecha).
const trepada = aparato => [
  // 1. De pie, telas juntas, manos por encima de la cabeza.
  postura({ en: [94, 165], brazoI: [[116, 72], 90], brazoD: [[116, 86], 90], piernaI: [3, 0], piernaD: [-3, 0],
    aparato: [['linea', [116, 0], [116, 240]]] }),
  // 2. Colgada, rodillas arriba: la tela pasa por la pierna y por encima del empeine.
  // El otro pie aún cuelga por detrás.
  postura({ en: [94, 166], brazoI: [[116, 72], 90], brazoD: [[116, 86], 90], piernaI: [112, 4], piernaD: [100, -25], aparato }),
  // 3. El otro pie pisa la tela sobre el empeine.
  postura({ en: [94, 166], brazoI: [[116, 72], 90], brazoD: [[116, 86], 90], piernaI: [112, 4], piernaD: [[128, 175], 180], aparato }),
  // 4. De pie sobre la pinza, con la pierna de abajo un poco adelantada; manos un tramo más arriba.
  postura({ en: [101, 112], brazoI: [[116, 18], 90], brazoD: [[116, 32], 90], piernaI: [8, 6], piernaD: [6, 5], aparato })
];

const LLAVE_PIE_PASOS = [
  // 1. Colgada con la cadera separada de la tela y los pies delante, a la altura de
  // la cadera: la tela da la vuelta al pie por fuera y por debajo.
  postura({ en: [92, 164], brazoI: [[116, 72], 90], brazoD: [[116, 86], 90], piernaI: [128, 40], piernaD: [110, 10],
    aparato: [['linea', [116, 0], [116, 100]], ['cuerda', [116, 100], 'pieI'], ['envoltura', 'pieI'], ['linea', 'pieI', [104, 240]]] }),
  // 2. El otro pie pisa la cola sobre el empeine.
  postura({ en: [92, 164], brazoI: [[116, 72], 90], brazoD: [[116, 86], 90], piernaI: [128, 40], piernaD: [[140, 157], 180] }),
  // 3. Mirando la envoltura antes de cargar peso.
  postura({ en: [92, 164], cabeza: 150, brazoI: [[116, 72], 90], brazoD: [[116, 86], 90], piernaI: [128, 40], piernaD: [[140, 157], 180] }),
  // 4. De pie sobre la llave, piernas estiradas.
  postura({ en: [101, 112], brazoI: [[116, 18], 90], brazoD: [[116, 32], 90], piernaI: [3, 0], piernaD: [0, 1] })
];

const INVERTIDA_PASOS = [
  // 1. De pie, manos en las telas a la altura de la cara, codos doblados.
  postura({ en: [97, 165], brazoI: [[112, 96], 0], brazoD: [[112, 104], 0], piernaI: [3, 0], piernaD: [-3, 0] }),
  // 2. Colgada, rodillas al pecho.
  postura({ en: [97, 164], brazoI: [[112, 96], 0], brazoD: [[112, 104], 0], piernaI: [145, 6], piernaD: [139, 2] }),
  // 3. Rueda hacia atrás hasta quedar cabeza abajo, aún agrupada (ahora mira a la izquierda).
  postura({ giro: -180, tronco: 0, en: [102, 86], brazoI: [[112, 96], 90], brazoD: [[112, 104], 90], piernaI: [-35, 185], piernaD: [-30, 182] }),
  // 4. Piernas estiradas hacia el techo.
  postura({ tronco: 0, en: [102, 98], brazoI: [[112, 96], 90], brazoD: [[112, 104], 90], piernaI: [181, 181], piernaD: [178, 178] })
];

const LLAVE_CADERA_PASOS = [
  // 1. Invertida (mirando a la izquierda), una tela a cada lado.
  postura({ tronco: 0, en: [104, 96], brazoI: [[106, 102], 90], brazoD: [[106, 110], 90], piernaI: [188, 188], piernaD: [172, 172], aparato: TELA }),
  // 2. La pierna de delante pasa por delante de su tela y baja: la tela queda en el pliegue de la cadera.
  postura({ tronco: 0, en: [104, 96], brazoI: [[106, 102], 90], brazoD: [[106, 110], 90], piernaI: [-62, -15], piernaD: [172, 172], aparato: TELA_CADERA }),
  // 3. La otra pierna se va atrás, estirada, y bloquea la envoltura.
  postura({ tronco: 18, en: [104, 96], brazoI: [[106, 104], 90], brazoD: [[106, 112], 90], piernaI: [-78, -12], piernaD: [145, 145], aparato: TELA_CADERA }),
  // 4. Con la llave comprobada, suelta las manos.
  postura({ tronco: 18, en: [104, 96], brazoI: [-25, -35], brazoD: [55, 50], piernaI: [-78, -12], piernaD: [145, 145], aparato: TELA_CADERA })
];

// ---------- Telas que rodean el cuerpo ----------

// La llave de pie ya hecha, en el pie `l`, de donde llega la tela a la cola: por
// dentro del pie, por debajo de la planta, sube por fuera, cruza por delante del
// tobillo, le da la vuelta (por dentro, por detrás y por fuera) y vuelve a cruzar
// por debajo de ese primer cruce; la cola cae por dentro.
const vueltaPie = l => [[`pie${l}`, .5, -90, .5], [`pie${l}`, .5, -180], [`pie${l}`, .45, -270, .5], [`espinilla${l}`, .93, 0, 3.5],
  [`espinilla${l}`, .86, -90, .5], [`espinilla${l}`, .86, -180], [`espinilla${l}`, .88, -270], [`pie${l}`, .18, 0, .5], [`pie${l}`, .3, -90, 3.5], ['cae', 240]];

const ENTRE_MANOS = ['entre', 'manoI', 'manoD', .5];
const COLGADA_LLAVE = { en: [92, 164], brazoI: [[116, 72], 90], brazoD: [[116, 86], 90], piernaI: [128, 40], profundidad: { brazoI: -10, brazoD: 10 } };
const LLAVE_PIE_TELAS_PASOS = [
  // 1. Colgada con la cadera separada de la tela y los pies delante. Una vuelta completa
  // al tobillo: baja por dentro, por detrás, sale por fuera y cruza por delante.
  postura({ ...COLGADA_LLAVE, piernaD: [104, 0], flexion: { I: 85, D: 45 }, foco: ['pieI', 3.6, -28, 16],
    aparato: [['tela', [[116, 0], ENTRE_MANOS, ['entre', 'manoD', ['espinillaI', .86, -90], .4], ['entre', 'manoD', ['espinillaI', .86, -90], .55],
      ['entre', 'manoD', ['espinillaI', .86, -90], .7], ['entre', 'manoD', ['espinillaI', .86, -90], .85], ...vueltaPie('I').slice(4)]]] }),
  // 2. El pie libre engancha la tela de arriba y la lleva por delante de los dedos.
  postura({ ...COLGADA_LLAVE, piernaD: [[154, 148], 180], flexion: { I: 85, D: 40 }, foco: ['pieI', 3.6, -28, 16],
    aparato: [['tela', [[116, 0], ENTRE_MANOS, ['pieI', 1.35, -90, 2], ['pieI', 1.6, -180, 0], ['pieI', 1.3, -270, 1], ...vueltaPie('I').slice(3)]]] }),
  // 3. Y por debajo de la planta.
  postura({ ...COLGADA_LLAVE, piernaD: [[146, 178], 180], flexion: { I: 85, D: 60 }, foco: ['pieI', 4.4, -28, 16],
    aparato: [['tela', [[116, 0], ENTRE_MANOS, ...vueltaPie('I')]]] }),
  // 4. Mirando la envoltura antes de cargar peso.
  postura({ ...COLGADA_LLAVE, cabeza: 150, piernaD: [[132, 182], 180], flexion: { I: 85, D: 60 }, foco: ['pieI', 4.6, -50, 12],
    aparato: [['tela', [[116, 0], ENTRE_MANOS, ...vueltaPie('I')]]] }),
  // 5. De pie sobre la llave, piernas estiradas.
  postura({ en: [101, 112], brazoI: [[116, 18], 90], brazoD: [[116, 32], 90], piernaI: [3, 0], piernaD: [0, 1], profundidad: { brazoI: -10, brazoD: 10 }, flexion: { I: 80, D: 70 }, foco: ['pieI', 4.2, -28, 16],
    aparato: [['tela', [[116, 0], ENTRE_MANOS, ...vueltaPie('I')]]] })
];

// La llave de cadera, con las dos telas juntas, de donde llega la tela a la cola: por
// encima de la cadera de arriba (I), por delante de la pelvis, por fuera y por detrás
// del otro muslo (D), entre las piernas hacia delante, por la ingle de arriba y otra
// vez por encima de la cadera, cruzando sobre la tela que llega. `t`, a qué altura
// del muslo: en la raíz, con la llave cerrada; en la rodilla, al engancharla.
const vueltaCadera = (t, s = 0) => [['tronco', .12, 90, 1], ['tronco', -.02, 0, 0], ['musloD', t, 90, s], ['musloD', t + .06, 180, s], ['musloD', t, 270, s],
  ['musloI', .04, -20, 1], ['tronco', .2, 70, 4.5], ['tronco', .16, 130, 4]];
const LLAVE_CADERA_TELAS_PASOS = [
  // 1. Invertida de frente, con la tela por fuera de una cadera (I) y por detrás de la
  // rodilla de la otra pierna (D).
  postura({ frente: true, tronco: 0, en: [112, 96], brazoI: [[100, 128], -90], brazoD: [[100, 116], 20], piernaI: [176, 176], piernaD: [120, 15], flexion: { I: 20, D: 30 },
    profundidad: { piernaI: 8, piernaD: 30, brazoI: 15, brazoD: 25 }, foco: ['cadera', 2, -25, 18],
    aparato: [['tela', [[100, 0], ...vueltaCadera(.88), ENTRE_MANOS, ['cae', 240]]]] }),
  // 2. La otra pierna sube y la enganchada baja: la tela resbala hasta la ingle.
  postura({ giro: -40, frente: true, tronco: -40, en: [106, 96], brazoI: [[100, 138], -90], brazoD: [[100, 126], 20], piernaI: [160, 170], piernaD: [95, 70], flexion: { I: 20, D: 20 },
    profundidad: { piernaI: 25, piernaD: 10, brazoI: 15, brazoD: 25 }, foco: ['cadera', 2.3, -25, 18],
    aparato: [['tela', [[102, 0], ...vueltaCadera(.4), ENTRE_MANOS, ['cae', 240]]]] }),
  // 3. De lado: una cadera encima de la otra, la pierna de abajo estirada.
  postura({ frente: true, tronco: -62, en: [104, 96], brazoI: [[98, 136], -90], brazoD: [[98, 148], 20], piernaI: [125, 50, .75, .9], piernaD: [88, 88], flexion: { I: 20, D: 10 },
    profundidad: { brazoI: 15, brazoD: 25 }, foco: ['cadera', 2.6, -25, 18],
    aparato: [['tela', [[104, 0], ...vueltaCadera(.14), ENTRE_MANOS, ['cae', 240]]]] }),
  // 4. Comprobada la llave, suelta las manos.
  postura({ frente: true, tronco: -62, en: [104, 96], brazoI: [-50, -35], brazoD: [5, 0], piernaI: [125, 50, .75, .9], piernaD: [88, 88], flexion: { I: 20, D: 10 },
    profundidad: { brazoI: 10, brazoD: 10 }, foco: ['cadera', 2.6, -25, 18],
    aparato: [['tela', [[104, 0], ...vueltaCadera(.14), ['tronco', .16, 170, 4], ['cae', 240]]]] })
];

// La cruz de espalda: cada tela baja de una mano, por debajo de la axila, a la espalda,
// donde se cruza con la otra; sale por la cadera contraria y sigue por esa pierna hasta
// su llave de pie. `pie` es el lado de esa llave ('I' o 'D'), `arriba`, los puntos de
// antes del cuerpo, y `torso`, los del cuerpo, [altura, lado, separación], como si el
// pie fuera el I: el lado cambia de signo con el D.
const telaCruz = (tipo, pie, arriba, torso) => [tipo, [...arriba, ...torso.map(([t, lado, sep]) => ['tronco', t, pie === 'I' ? lado : -lado, sep]),
  [`muslo${pie}`, .4, 45, 1], [`espinilla${pie}`, .35, -20, 1], ...vueltaPie(pie)]];
// Con las telas aún por delante, y con la X en el glúteo y en la lumbar.
const SIN_CRUZAR = [[.9, 50, 4], [.65, 50, 4], [.35, 50, 3], [0, 60, 2]];
const CRUZ_GLUTEO = [[.84, 290, 1], [.55, 255, 1], [.04, 180, 0], [-.02, 110, 1]];
const CRUZ_LUMBAR = [[.84, 290, 1], [.62, 255, .5], [.28, 180, 0], [.04, 105, .5]];
const CRUZ_INVERTIDA = [[.16, 305, 1], [.34, 255, 1], [.24, 180, 0], [.02, 105, 1]];
const cruzadas = (lado, arribaI, arribaD, torso) => [telaCruz('tela', lado, arribaI, torso), telaCruz('tela2', lado === 'I' ? 'D' : 'I', arribaD, torso)];
const CRUZ_ESPALDA_PASOS = [
  // 1. De frente, de pie en la doble llave de pie, con una tela en cada mano.
  postura({ frente: true, en: [100, 124], brazoI: [[82, 34], -90], brazoD: [[118, 34], 90], piernaI: [-10, -10], piernaD: [10, 10], flexion: { I: 70, D: 70 },
    profundidad: { brazoI: 12, brazoD: 12, piernaI: 5, piernaD: 5 }, foco: ['cadera', 1.7, 150, 12],
    aparato: cruzadas('I', [[96, 0], 'manoI'], [[104, 0], 'manoD'], SIN_CRUZAR) }),
  // 2. Las manos y los hombros pasan entre las telas: se cruzan en X por detrás.
  postura({ frente: true, en: [100, 124], brazoI: [[82, 34], -90], brazoD: [[118, 34], 90], piernaI: [-10, -10], piernaD: [10, 10], flexion: { I: 70, D: 70 },
    profundidad: { brazoI: 6, brazoD: 6, piernaI: 10, piernaD: 10 }, foco: ['cadera', 2, 150, 12],
    aparato: cruzadas('I', [[104, 0], 'manoD'], [[96, 0], 'manoI'], CRUZ_GLUTEO) }),
  // 3. Piernas abiertas y rectas, pies delante y cadera atrás: la X sube a la lumbar.
  postura({ frente: true, en: [100, 122], brazoI: [[82, 34], -90], brazoD: [[118, 34], 90], piernaI: [-28, -28], piernaD: [28, 28], flexion: { I: 70, D: 70 },
    profundidad: { brazoI: 12, brazoD: 12, piernaI: 35, piernaD: 35 }, foco: ['espalda', 2, 150, 12],
    aparato: cruzadas('I', [[104, 0], 'manoD'], [[96, 0], 'manoI'], CRUZ_LUMBAR) }),
  // 4. Invierte en straddle, empujando las telas hacia delante.
  postura({ giro: 180, espejo: true, frente: true, tronco: 0, en: [100, 100], brazoI: [[90, 101], -90], brazoD: [[110, 101], 90], piernaI: [232, 232], piernaD: [128, 128], flexion: { I: 50, D: 50 },
    profundidad: { piernaI: 22, piernaD: 22, brazoI: 18, brazoD: 18 }, foco: ['cadera', 2, 150, 8],
    aparato: cruzadas('D', [[96, 0], ['tronco', -.02, 30, 8]], [[104, 0], ['tronco', -.02, -30, 8]], CRUZ_INVERTIDA) }),
  // 5. Con la X firme en la lumbar, suelta las manos.
  postura({ frente: true, tronco: 0, en: [100, 100], brazoI: [-50, -45], brazoD: [50, 45], piernaI: [236, 236], piernaD: [124, 124], flexion: { I: 45, D: 45 },
    profundidad: { piernaI: 22, piernaD: 22, brazoI: -15, brazoD: -15 }, foco: ['cadera', 2, 150, 8],
    aparato: cruzadas('D', [[96, 0], ['tronco', -.1, 25, 5]], [[104, 0], ['tronco', -.1, -25, 5]], CRUZ_INVERTIDA) })
];

const RODADAS_PASOS = [
  // 1. Llave de cadera bien asentada (mirando a la izquierda, cabeza abajo).
  postura({ tronco: 18, en: [104, 110], brazoI: [[106, 118], 90], brazoD: [[106, 126], 90], piernaI: [-78, -12], piernaD: [145, 145] }),
  // 2. Agarra la tela de arriba y lleva el peso hacia atrás: empieza a rodar.
  postura({ giro: -70, tronco: 88, en: [104, 110], brazoI: [[106, 80], 0], brazoD: [[106, 90], 0], piernaI: [-10, 30], piernaD: [-140, -100] }),
  // 3. Media vuelta: la cadera gira alrededor de la tela, piernas juntas.
  postura({ giro: -110, tronco: 198, en: [104, 110], brazoI: [[106, 70], 0], brazoD: [[106, 80], 0], piernaI: [12, 20], piernaD: [8, 14] }),
  // 4. Vuelta completa: de nuevo en la llave, lista para la siguiente.
  postura({ giro: -180, tronco: 18, en: [104, 110], brazoI: [[106, 118], 90], brazoD: [[106, 126], 90], piernaI: [-78, -12], piernaD: [145, 145] })
];

const SIRENA_PASOS = [
  // 1. Desde la llave de cadera, la pierna de delante se desliza por delante de la envoltura.
  postura({ tronco: 18, en: [104, 96], brazoI: [[106, 104], 90], brazoD: [[106, 112], 90], piernaI: [-95, -95], piernaD: [145, 145] }),
  // 2. La pierna de arriba se dobla y engancha el empeine en la tela.
  postura({ tronco: 30, en: [104, 96], brazoI: [[106, 108], 90], brazoD: [[106, 116], 90], piernaI: [-95, -95], piernaD: [[106, 48], 90] }),
  // 3. Pecho abierto hacia atrás, cabeza colgando: la curva de la sirena.
  postura({ tronco: 72, cabeza: 25, en: [104, 96], brazoI: [[106, 104], 0], brazoD: [25, 10], piernaI: [-105, -105], piernaD: [[106, 46], 90] })
];

// Cuerda de perfil. Muchas figuras son las mismas que en telas con una sola cola.
const CUERDA = [['linea', [112, 0], [112, 240]]];
const CUERDA_CADERA = [['linea', [106, 0], 'cadera'], ['envoltura', 'cadera'], ['linea', 'cadera', [102, 240]]];
// Banco: la cuerda pasa por la cadera y por detrás del muslo.
const CUERDA_BANCO = [['linea', [106, 0], 'cadera'], ['envoltura', 'cadera'], ['linea', 'cadera', 'rodillaI'], ['linea', 'rodillaI', [96, 240]]];
// Catcher: la cuerda baja hasta la corva de la pierna de delante, pasa por la ingle y la cola cuelga.
const CUERDA_CATCHER = [['linea', [106, 0], 'rodillaI'], ['linea', 'rodillaI', 'cadera'], ['envoltura', 'cadera'], ['linea', 'cadera', [106, 240]]];
// El catcher y el stag, iguales en cuerda y con las dos telas juntas.
const CATCHER_PASOS = [
  // 1. Invertida (mirando a la izquierda), la pierna de delante engancha la cuerda con la corva: la cadera sube por encima de las manos.
  postura({ tronco: 0, en: [102, 84], brazoI: [[106, 98], 90], brazoD: [[106, 106], 90], piernaI: [160, 70], piernaD: [196, 196] }),
  // 2. La mano de abajo sujeta la cuerda en la ingle; la otra busca la cola por encima de la cabeza.
  postura({ tronco: 0, en: [102, 84], brazoI: [[106, 90], 90], brazoD: [[108, 186], 90], piernaI: [160, 70], piernaD: [196, 196] }),
  // 3. Con la cola agarrada, suelta la mano de la ingle.
  postura({ tronco: 0, en: [102, 84], brazoI: [[106, 180], 90], brazoD: [[108, 186], 90], piernaI: [160, 70], piernaD: [196, 196] }),
  // 4. Cuelga cabeza abajo, recta, con la cadera nivelada y relajada.
  postura({ tronco: 0, en: [102, 90], brazoI: [[106, 182], 90], brazoD: [[108, 188], 90], piernaI: [170, 70], piernaD: [-170, -80] })
];

const STAG_PASOS = [
  // 1. Desde el catcher, el cuerpo se pega a la cuerda.
  postura({ tronco: 4, en: [100, 90], brazoI: [[106, 98], 90], brazoD: [[106, 110], 90], piernaI: [170, 70], piernaD: [-170, -80], aparato: CUERDA_CATCHER }),
  // 2. El brazo pasa por debajo de la rodilla contraria y agarra la cuerda.
  postura({ tronco: 30, cabeza: 50, en: [98, 92], brazoI: [[106, 76], 90], brazoD: [[106, 110], 90], piernaI: [150, 60], piernaD: [-160, -80], aparato: CUERDA_CATCHER }),
  // 3. Barre la pierna estirada hacia abajo y se incorpora, con la cuerda apretada detrás de la rodilla.
  postura({ giro: 150, fijo: ['rodillaI', [106, 122]], tronco: 180, brazoI: [[106, 64], -90], brazoD: [[106, 80], -90], piernaI: [90, 0], piernaD: [-24, -24],
    aparato: [['linea', [106, 0], 'rodillaI'], ['linea', 'rodillaI', [106, 240]]] }),
  // 4. Derecha, abre el brazo libre y la pierna estirada.
  postura({ fijo: ['rodillaI', [106, 122]], tronco: 176, cabeza: 172, brazoI: [[106, 64], -90], brazoD: [-120, -120], piernaI: [90, 0], piernaD: [-38, -38],
    aparato: [['linea', [106, 0], 'rodillaI'], ['linea', 'rodillaI', [106, 240]]] })
];

// La amazona, en cuerda y en telas: de frente, de pie en la trepada, con la
// cuerda por detrás del hombro y por delante de las piernas hasta los pies.
const amazonaPor = hombro => [['linea', [106, 0], hombro], ['cuerda', hombro, 'pieI'], ['envoltura', 'pieI'], ['linea', 'pieI', [100, 240]]];
const AMAZONA_PASOS = [
  // 1. De pie en la trepada, una mano arriba; el cuerpo gira un poco hacia ese lado.
  postura({ frente: true, en: [101, 118], brazoI: [[106, 28], -90], brazoD: [[107, 78], 90], piernaI: [4, 2], piernaD: [2, 1], profundidad: { brazoI: 10, brazoD: 20 },
    aparato: [['linea', [106, 0], [106, 92]], ['cuerda', [106, 92], 'pieI'], ['envoltura', 'pieI'], ['linea', 'pieI', [104, 240]]] }),
  // 2. El otro brazo pasa por delante y se estira: la cuerda queda por detrás del hombro.
  postura({ frente: true, en: [102, 120], tronco: 168, brazoI: [[108, 28], -90], brazoD: [100, 96], piernaI: [-6, -8], piernaD: [-4, -10], profundidad: { brazoI: -10, brazoD: 15 },
    aparato: amazonaPor('hombroD') }),
  // 3. Vuelve a pisar para quedar recta, en diagonal.
  postura({ frente: true, en: [102, 122], tronco: 152, brazoI: [[114, 36], -90], brazoD: [84, 84], piernaI: [-29, -29], piernaD: [-27, -27], profundidad: { brazoI: -10 },
    aparato: amazonaPor('hombroD') }),
  // 4. Suelta la mano de arriba y abre los dos brazos, con el pecho alto.
  postura({ frente: true, en: [102, 122], tronco: 150, cabeza: 142, brazoI: [-118, -112], brazoD: [78, 72], piernaI: [-29, -29], piernaD: [-27, -27], profundidad: { brazoI: -20, brazoD: -20 },
    aparato: amazonaPor('hombroD') })
];

// Las corvas en la cuerda y los dos equilibrios, iguales en cuerda y con las dos telas juntas.
const COLGADA_CORVAS_PASOS = [
  // 1. En la trepada, la otra pierna engancha la cuerda con la corva.
  postura({ fijo: ['rodillaI', [106, 140]], tronco: 182, brazoI: [[106, 62], -90], brazoD: [[106, 76], -90], piernaI: [100, 0], piernaD: [6, 2],
    aparato: [['linea', [106, 0], 'rodillaI'], ['linea', 'rodillaI', [106, 240]]] }),
  // 2. Se echa atrás con las rodillas arriba; la mano de abajo empuja la cuerda bajo las rodillas.
  postura({ giro: -40, fijo: ['rodillaI', [106, 118]], tronco: 220, cabeza: 230, brazoI: [[106, 100], 0], brazoD: [[100, 128], 0], piernaI: [150, 20], piernaD: [146, 16],
    aparato: [['linea', [106, 0], 'rodillaI'], ['linea', 'rodillaI', [106, 240]]] }),
  // 3. Baja la cadera con las puntas estiradas: la cuerda queda apretada detrás de las rodillas.
  postura({ giro: -140, fijo: ['rodillaI', [106, 96]], tronco: 0, brazoI: [[106, 168], 90], brazoD: [[106, 180], 90], piernaI: [180, 80], piernaD: [178, 78],
    aparato: [['linea', [106, 0], 'rodillaI'], ['linea', 'rodillaI', [106, 240]]] }),
  // 4. Suelta las manos: colgada de corvas, cabeza abajo.
  postura({ fijo: ['rodillaI', [106, 96]], tronco: 0, brazoI: [-6, -2], brazoD: [4, 2], piernaI: [180, 80], piernaD: [178, 78],
    aparato: [['linea', [106, 0], 'rodillaI'], ['linea', 'rodillaI', [106, 240]]] })
];

const EQUILIBRIO_FRONTAL_PASOS = [
  // 1. De pie en la cuerda: la mano de abajo baja rápido hasta debajo de la cadera.
  postura({ en: [96, 120], tronco: 182, brazoI: [[106, 30], -90], brazoD: [[104, 128], -90], piernaI: [4, 0], piernaD: [-2, 4],
    aparato: [['linea', [106, 0], [106, 240]]] }),
  // 2. La cuerda hace un asiento bajo la cadera, y las dos piernas suben a un lado de la cuerda.
  postura({ giro: -62, centroGiro: 'cadera', en: [104, 122], tronco: 244, cabeza: 236, brazoI: [[106, 84], -90], brazoD: [[108, 128], 0], piernaI: [160, 146], piernaD: [156, 140],
    aparato: [['linea', [106, 0], 'cadera'], ['envoltura', 'cadera'], ['linea', 'cadera', [106, 240]]] }),
  // 3. Se dobla por la mitad y suelta la mano de arriba: la cadera, arriba, y el tronco y las piernas,
  // colgando hacia el mismo lado (las piernas, por encima). La mano de abajo sujeta la cola.
  postura({ giro: -78, centroGiro: 'cadera', en: [102, 118], tronco: 322, cabeza: 332, arco: -4, brazoI: [-28, -30], brazoD: [[111, 127], 40], piernaI: [296, 294], piernaD: [293, 291],
    aparato: [['linea', [106, 0], 'cadera'], ['envoltura', 'cadera'], ['linea', 'cadera', [109, 240]]] })
];

// La mano de abajo sujeta la cola justo bajo la cadera.
const CUERDA_BACK_BALANCE = [['linea', [106, 0], 'cadera'], ['envoltura', 'cadera'], ['linea', 'cadera', 'manoI'], ['linea', 'manoI', [108, 240]]];
const BACK_BALANCE_PASOS = [
  // 1. En el medio catcher (mirando a la izquierda), la cuerda va a la cadera, no a la cintura.
  postura({ tronco: 10, en: [104, 100], brazoI: [[106, 110], 90], brazoD: [[106, 118], 90], piernaI: [160, 70], piernaD: [196, 196] }),
  // 2. El brazo de abajo se estira y empuja contra la cadera; las piernas bajan por el otro lado.
  postura({ tronco: 290, cabeza: 296, arco: 6, en: [104, 100], brazoI: [[110, 113], 0], brazoD: [[106, 74], 180], piernaI: [84, 44], piernaD: [66, 58] }),
  // 3. Suelta la mano de arriba y echa la cabeza atrás: el cuerpo se arquea sobre la cuerda, con la
  // cadera arriba y las piernas por debajo, y el brazo pasa más allá de la cabeza.
  postura({ tronco: 280, cabeza: 312, arco: 10, en: [104, 100], brazoI: [[109, 112], 0], brazoD: [274, 280], piernaI: [72, 50], piernaD: [58, 50] })
];

// Trepada de corvas: de cabeza abajo a sentada con la corva enganchada, y otra vez.
const POR_LA_CORVA = l => [['linea', [106, 0], `rodilla${l}`], ['linea', `rodilla${l}`, [106, 240]]];
const TREPADA_CORVAS_PASOS = [
  // 1. Invertida en straddle, con la cuerda a un lado.
  postura({ tronco: 0, en: [102, 98], brazoI: [[106, 104], 90], brazoD: [[106, 112], 90], piernaI: [205, 205], piernaD: [212, 212], profundidad: { piernaI: 22, piernaD: -22 },
    aparato: [['linea', [106, 0], [106, 240]]] }),
  // 2. Engancha la cuerda con la corva; la otra pierna sigue abierta.
  postura({ tronco: 0, en: [102, 92], brazoI: [[106, 104], 90], brazoD: [[106, 112], 90], piernaI: [160, 70], piernaD: [212, 212], profundidad: { piernaD: -18 }, aparato: POR_LA_CORVA('I') }),
  // 3. Una mano sube por encima de la rodilla; la otra tira de la cola para encajarla en la corva.
  postura({ giro: 145, fijo: ['rodillaI', [108, 92]], tronco: 215, cabeza: 205, brazoI: [[106, 58], -90], brazoD: [[107, 112], -90], piernaI: [165, 60], piernaD: [70, 66], profundidad: { piernaD: -14 },
    aparato: POR_LA_CORVA('I') }),
  // 4. Sube el cuerpo con las dos manos arriba y la pierna libre levantada.
  postura({ fijo: ['rodillaI', [108, 104]], tronco: 184, brazoI: [[106, 38], -90], brazoD: [[106, 52], -90], piernaI: [125, 5], piernaD: [82, 80], profundidad: { piernaD: -10 },
    aparato: POR_LA_CORVA('I') }),
  // 5. Más arriba, vuelve a invertir y engancha con la otra corva.
  postura({ giro: -184, tronco: 0, en: [102, 74], brazoI: [[106, 86], 90], brazoD: [[106, 94], 90], piernaI: [212, 212], piernaD: [160, 70], profundidad: { piernaI: 18 }, aparato: POR_LA_CORVA('D') })
];

// Con una corva en cada tela.
const DOS_CORVAS = [['linea', [106, 0], 'rodillaI'], ['linea', 'rodillaI', [106, 240]], ['linea', [112, 0], 'rodillaD'], ['linea', 'rodillaD', [112, 240]]];

// Colgada de un pie, desde la trepada: el lienzo crece hacia arriba para que quepa agarrada y cabeza abajo.
const DEL_PIE = [['linea', [112, -30], 'pieI'], ['envoltura', 'pieI'], ['linea', 'pieI', [106, 240]]];
const COLGADA_PIE = {
  alto: 270,
  fotogramas: [
    // 1. En la trepada, con la cuerda pisada entre los pies.
    postura({ en: [82, 50], tronco: 178, brazoI: [[114, -14], -90], brazoD: [[114, -2], -90], piernaI: [[110, 66], 180], piernaD: [[112, 63], 180], aparato: DEL_PIE }),
    // 2. Se sienta hacia atrás y baja, agarrada, con los pies juntos en la cuerda.
    postura({ fijo: ['pieI', [110, 66]], tronco: 186, brazoI: [[112, 40], -90], brazoD: [[112, 52], -90], piernaI: [148, 148], piernaD: [150, 146], aparato: DEL_PIE }),
    // 3. La pierna de base, estirada, y el pie en flexión; la otra se suelta.
    postura({ fijo: ['pieI', [110, 66]], tronco: 170, brazoI: [[112, 44], -90], brazoD: [[112, 56], -90], piernaI: [166, 166], piernaD: [130, 110], flexion: { I: 90, D: 35 }, aparato: DEL_PIE }),
    // 4. Suelta las manos y cuelga cabeza abajo de ese pie, con la otra pierna libre.
    postura({ giro: -170, fijo: ['pieI', [110, 66]], tronco: 0, brazoI: [-8, -4], brazoD: [6, 4], piernaI: [180, 180], piernaD: [235, 145], flexion: { I: 90, D: 35 }, aparato: DEL_PIE })
  ]
};

// Lazo de muñeca, de perfil: la cuerda baja hasta la mano y sigue colgando.
const LAZO = [['linea', [104, 0], 'manoI'], ['lazo', 'manoI'], ['linea', 'manoI', [104, 240]]];
// Llave de cadera de la sirena en cuerda: igual que la de telas.
const SIRENA_CUERDA = postura({ tronco: 72, cabeza: 25, en: [104, 96], brazoI: [[106, 104], 0], brazoD: [25, 10], piernaI: [-105, -105], piernaD: [[106, 46], 90] });

// Trapecio de perfil: las dos cuerdas se ven como una sola línea y la barra
// como un punto. Mirando a la derecha al empezar.
const TRAPECIO = (y, x = 100) => [['anclaje', [x, 6]], ['linea', [x, 6], [x, y]], ['barra', [x, y]]];
// Trapecio de frente, para las figuras de lado sobre la barra.
const TRAPECIO_FRENTE = y => [['anclaje', [60, 10]], ['anclaje', [140, 10]], ['linea', [60, 10], [60, y]],
  ['linea', [140, 10], [140, y]], ['barra', [54, y], [146, y]]];

// Para el maniquí, de perfil: las piernas se abren hasta poner un pie en cada cuerda.
const PIES_EN_CUERDAS = { piernaI: 17, piernaD: -17 };
// Para el maniquí, cabeza abajo de frente: la barra queda por delante de la cadera.
const DETRAS = { mueve: [0, 0, -11] };

// Apoyo: encima de la barra, con la barra en la parte alta de los muslos y los brazos estirados.
const apoyo = (y, resto) => postura({ en: [96, y - 8], tronco: 155, brazoI: [[101, y], -90], brazoD: [[101, y], -90],
  piernaI: [8, 6], piernaD: [4, 2], aparato: TRAPECIO(y), ...resto });
// Colgada de rodillas, cabeza abajo y mirando a la izquierda, con la barra en las corvas.
const colgadaRodillas = (x, y, resto) => postura({ fijo: ['rodillaI', [x, y - 2]], tronco: 0, brazoI: [-4, 0], brazoD: [4, 0],
  piernaI: [180, 80], piernaD: [178, 78], aparato: TRAPECIO(y, x), ...resto });
// Sentada de perfil, con la barra bajo los muslos y las manos en las cuerdas.
const SENTADA = postura({ en: [93, 126], tronco: 182, brazoI: [[100, 98], 0], brazoD: [[100, 104], 0], piernaI: [88, 2], piernaD: [92, 4],
  aparato: TRAPECIO(130) });
// Lo mismo con la barra en (x, y), sin el aparato (va en la figura).
const sentadaEn = (x, y, resto) => postura({ en: [x - 7, y - 4], tronco: 182, brazoI: [[x, y - 32], 0], brazoD: [[x, y - 26], 0],
  piernaI: [88, 2], piernaD: [92, 4], ...resto });
// Colgada de la barra con las manos, de perfil y mirando a la derecha, con la barra en (x, y).
const colgadaManos = (x, y, resto) => postura({ fijo: ['manoI', [x, y]], tronco: 180, brazoI: [174, 174], brazoD: [174, 174],
  piernaI: [2, 0], piernaD: [-2, 0], ...resto });
// Colgada en L (piernas estiradas al frente), con la cadera un poco atrás para que el peso caiga bajo las manos.
// Los brazos van algo por delante del tronco: así, al rodar hasta cabeza abajo (o al volver), giran por
// delante y el cuerpo pasa por debajo de la barra, no por encima.
const colgadaL = (x, y, resto) => postura({ fijo: ['manoI', [x, y]], tronco: 168, brazoI: [160, 160], brazoD: [160, 160],
  piernaI: [90, 90], piernaD: [88, 88], ...resto });
// Cabeza abajo y agrupada, colgada de las manos con la cadera junto a la barra (ahora mira a la izquierda).
const invertidaAgrupada = (x, y, resto) => postura({ en: [x + 3, y + 6], tronco: 0, brazoI: [[x, y], 90], brazoD: [[x, y], 90],
  piernaI: [-35, 185], piernaD: [-30, 182], ...resto });
// Trapecio de frente con las cuerdas cruzadas (la barra ha dado media vuelta).
const TRAPECIO_CRUZADO = y => [['anclaje', [60, 10]], ['anclaje', [140, 10]], ['linea', [60, 10], [140, y]],
  ['linea', [140, 10], [60, y]], ['barra', [54, y], [146, y]]];

// Pino encima de la barra, de frente, con las manos a la anchura de los hombros y la barra en 206.
const pinoTrapecio = r => postura({ frente: true, en: [100, 101], tronco: 0, brazoI: [[87, 206], -90], brazoD: [[113, 206], 90], ...r });

// Aro de unos 95 cm, con la barra de abajo en (x, y). De perfil (`giro` 90) se ve de canto.
const RADIO_ARO = 42;
const ARO = (y, x = 100, giro = 90) => {
  const alto = y - 2 * RADIO_ARO, techo = alto > 10 ? 6 : alto - 60;
  return [...(alto > 10 ? [['anclaje', [x, techo]]] : []), ['linea', [x, techo], [x, alto]], ['aro', [x, y - RADIO_ARO], RADIO_ARO, giro]];
};
const ARO_FRENTE = (y, x) => ARO(y, x, 0);
// De perfil, una mano o un pie en el lateral del aro, a la altura `y` (con la barra en `barra`):
// los lados quedan fuera del plano del dibujo, a lo que mide el aro de ancho a esa altura.
const anchoAro = (y, barra) => Math.sqrt(Math.max(0, RADIO_ARO ** 2 - (y - barra + RADIO_ARO) ** 2));
const enAro = (y, barra, codo, x = 100) => [[x, y], codo, Math.max(0, anchoAro(y, barra) - 11)];
const pieEnAro = (y, barra, rodilla, x = 100) => [[x, y], rodilla, Math.max(0, anchoAro(y, barra) - 6)];
// Sentada en el aro, de perfil, con una mano a cada lado.
const sentadaAro = (y, resto, x = 100) => postura({ en: [x - 7, y - 4], tronco: 182, brazoI: enAro(y - 48, y, 0, x), brazoD: enAro(y - 44, y, 0, x),
  piernaI: [88, 2], piernaD: [92, 4], ...resto });

// Straps: las dos correas cuelgan de un anclaje alto, fuera del dibujo, y
// acaban en un lazo en cada muñeca. De perfil se ven como una sola correa.
//
// Las correas no cambian de largo: en una misma figura, la mano que agarra se
// queda en el mismo punto y el cuerpo se mueve a su alrededor (sube al apoyo,
// rueda, cae…). Casi todas llevan las manos en (100, 64), como la colgada; las
// que suben por encima de las manos (el apoyo, los equilibrios, las vueltas)
// llevan `alto` para que quepa la cabeza, y las del pino, las manos más abajo,
// en (100, 150). Las figuras a un brazo (meat hook, bandera, cambios) cuelgan
// de la mano derecha en (88, 64): la bandera, de frente, es muy larga.
// Colgando quieta, el centro del cuerpo (más o menos, la cadera) queda bajo la
// mano; en las planchas, la mano queda encima de él, con los brazos en
// diagonal, no en vertical sobre los hombros.
const correas = (x = 100) => [['linea', [x, -40], 'manoD'], ['lazo', 'manoD'], ['linea', [x, -40], 'manoI'], ['lazo', 'manoI']];
// Con la correa de la mano derecha suelta, colgando en `p`.
const correaSuelta = (p, x = 100) => [['linea', [x, -40], p], ['lazo', p], ['linea', [x, -40], 'manoI'], ['lazo', 'manoI']];
// Con solo la mano derecha en su correa (la izquierda, suelta, colgando en `p`).
const correaSoloD = (p, x = 88) => [['linea', [x, -40], p], ['lazo', p], ['linea', [x, -40], 'manoD'], ['lazo', 'manoD']];
// Las dos correas en la misma muñeca, la derecha (balanceo a un brazo).
const correasMano = (x = 100) => [['linea', [x - 2, -40], 'manoD'], ['linea', [x + 2, -40], 'manoD'], ['lazo', 'manoD']];
// Enrolladas en los brazos: la correa baja hasta el codo, da la vuelta y sigue
// por el antebrazo hasta el lazo.
const correasEnrolladas = (x = 100) => [['linea', [x, -40], 'codoD'], ['envoltura', 'codoD'], ['linea', 'codoD', 'manoD'], ['lazo', 'manoD'],
  ['linea', [x, -40], 'codoI'], ['envoltura', 'codoI'], ['linea', 'codoI', 'manoI'], ['lazo', 'manoI']];
// Las dos correas enganchadas con el pie izquierdo, en el pino.
const correasPie = (x = 100) => [['linea', [x, -40], 'pieI'], ['envoltura', 'pieI'], ['linea', 'pieI', 'manoD'], ['lazo', 'manoD'],
  ['linea', 'pieI', 'manoI'], ['lazo', 'manoI']];

// De perfil, con la mano izquierda en (x, y).
const colgadaS = (x, y, resto) => postura({ fijo: ['manoI', [x, y]], tronco: 180, brazoI: [172, 172], brazoD: [172, 172],
  piernaI: [8, -2], piernaD: [5, -3], ...resto });
// Invertida: cadera a la altura de las manos, brazos estirados y pegados al cuerpo.
const invertidaS = (x, y, resto) => postura({ fijo: ['manoI', [x, y]], tronco: 0, brazoI: [192, 192], brazoD: [192, 192],
  piernaI: [183, 183], piernaD: [179, 179], ...resto });
// Colgada alemana: brazos estirados por detrás, hombros en extensión. Los
// hombros quedan por delante de las manos y los pies por detrás, en un arco
// suave, para que el cuerpo cuelgue bajo el agarre.
const alemanaS = (x, y, resto) => postura({ fijo: ['manoI', [x, y]], tronco: 155, cabeza: 145, brazoI: [210, 210], brazoD: [210, 210],
  piernaI: [-28, -28], piernaD: [-31, -31], ...resto });
// De frente, colgada con las manos a la altura y.
const colgadaF = (y, resto) => postura({ frente: true, en: [100, y + 105], brazoI: [[86, y], -90], brazoD: [[114, y], 90],
  piernaI: [-3, 0], piernaD: [3, 0], ...resto });
// De frente, invertida.
const invertidaF = resto => postura({ frente: true, en: [100, 72], tronco: 0, brazoI: [[88, 71], -90], brazoD: [[112, 71], 90],
  piernaI: [182, 182], piernaD: [178, 178], ...resto });
// Plancha frontal: horizontal, boca arriba y con la cabeza a la izquierda.
const PLANCHA_FRONTAL = { tronco: 270, brazoI: [131, 131], brazoD: [131, 131], piernaI: [90, 90], piernaD: [89, 89] };

// Gira los ángulos de una postura `g` grados, en el mismo sentido que `giro`
// (positivo, en el de las agujas del reloj). Para las vueltas y las caídas
// alrededor de las manos, en las que el cuerpo gira entero.
const girarPose = (g, { tronco = 180, cabeza, brazoI = [0, 0], brazoD = [0, 0], piernaI = [0, 0], piernaD = [0, 0], ...resto }) => {
  const m = v => Array.isArray(v[0]) ? v : [v[0] - g, v[1] - g, ...v.slice(2)];
  return { ...resto, tronco: tronco - g, ...(cabeza === undefined ? {} : { cabeza: cabeza - g }),
    brazoI: m(brazoI), brazoD: m(brazoD), piernaI: m(piernaI), piernaD: m(piernaD) };
};
// En apoyo, de perfil: el cuerpo por encima de las manos, con los brazos
// estirados y las manos junto a la cadera.
const APOYO = { tronco: 180, brazoI: [-4, -4], brazoD: [-4, -4], piernaI: [3, 0], piernaD: [-2, 0] };
// En apoyo con el cuerpo en hueco, para las caídas.
const APOYO_HUECO = { ...APOYO, cabeza: 172, piernaI: [8, 8], piernaD: [6, 6] };
// En apoyo, agrupada: rodillas al pecho.
const APOYO_AGRUPADO = { ...APOYO, brazoI: [-10, 0], brazoD: [-10, 0], piernaI: [125, -15], piernaD: [121, -19] };
const apoyoS = (x, y, resto) => postura({ fijo: ['manoI', [x, y]], ...APOYO, ...resto });
// Equilibrio frontal: horizontal, boca abajo, sobre las manos, que quedan bajo
// la pelvis con los codos doblados.
const equilibrioFrontal = resto => postura({ en: [92, 56], tronco: 92, cabeza: 105, brazoI: [[100, 64], 0], brazoD: [[100, 64], 0],
  piernaI: [-95, -95], piernaD: [-93, -93], ...resto });
// Pino en straps: las manos en (100, 150) y los hombros encima.
const pinoS = resto => postura({ fijo: ['manoI', [100, 150]], tronco: 0, brazoI: [0, 0], brazoD: [0, 0],
  piernaI: [186, 186], piernaD: [174, 174], ...resto });
// Meat hook a un brazo, de perfil: la cadera pegada a la muñeca, el tronco
// colgando hacia un lado y las piernas hacia el otro, como una Λ. Se llega
// como a la invertida (la cabeza se va hacia atrás) y un poco más allá, así
// que el tronco cuelga hacia la derecha y las piernas, por delante del pecho,
// hacia la izquierda: es una carpa, no un arco. El brazo colgado va por el
// tronco hasta la cadera, y el libre, junto a la oreja. Las piernas pesan
// menos que el resto: quedan más lejos de la mano para equilibrar.
const meathookS = resto => postura({ en: [86, 73], tronco: 30, cabeza: 32, brazoD: [[88, 64], 90], brazoI: [32, 32],
  piernaI: [-40, -40], piernaD: [-37, -37], profundidad: { piernaI: 12, piernaD: 12 }, aparato: correaSoloD([84, 74]), ...resto });
// Invertida a un brazo: el cuerpo en vertical, la mano colgada en la cadera
// y el brazo libre hacia el suelo.
const invertidaUnBrazoS = resto => postura({ fijo: ['manoD', [88, 64]], tronco: 0, brazoD: [192, 192], brazoI: [2, 2],
  piernaI: [182, 182], piernaD: [178, 178], aparato: correaSoloD([84, 74]), ...resto });
// Bandera de frente: horizontal y un poco cabeza abajo, colgada de la mano
// derecha, que va detrás, junto a la cadera; el brazo libre sigue la línea del
// tronco más allá de la cabeza.
const banderaF = resto => postura({ frente: true, en: [88, 71], tronco: 76, cabeza: 80, brazoD: [[88, 64], 90], brazoI: [74, 74],
  piernaI: [-101, -101], piernaD: [-97, -97], profundidad: { piernaI: 6, piernaD: -6 }, aparato: correaSoloD([84, 74]), ...resto });

// ---------- Acroyoga y portes ----------
//
// El portor tumbado boca arriba lleva la cabeza a la izquierda y la cadera en
// (116, 226); con las piernas en vertical, sus tobillos quedan en (116, 155) y
// ahí va el ágil. De pie o en cuclillas, el portor mira a la derecha.

const portorTumbado = r => postura({ en: [116, 226], tronco: -90, cabeza: -90, brazoI: [166, 160], brazoD: [170, 164],
  piernaI: [180, 180], piernaD: [178, 178], ...r });
// En sentadilla, para que el ágil se suba a sus muslos.
const portorSentadilla = r => postura({ fijo: ['pieI', [105, 237]], tronco: 196, cabeza: 186,
  piernaI: [78, -20], piernaD: [76, -22], brazoI: [60, 70], brazoD: [56, 66], ...r });
// En cuclillas, con la espalda recta, y de pie.
const portorCuclillas = r => postura({ fijo: ['pieI', [104, 237]], tronco: 162, cabeza: 172,
  piernaI: [100, -15], piernaD: [98, -16], brazoI: [[112, 199], 0], brazoD: [[110, 200], 0], ...r });
const portorDePie = r => postura({ fijo: ['pieI', [104, 237]], tronco: 179, piernaI: [1, 0], piernaD: [-1, 0],
  brazoI: [4, 10], brazoD: [-4, 6], ...r });

// El ágil sentado en los hombros del portor: la cadera pegada a su nuca y los
// pies por detrás de su espalda, bajo las axilas. `portor` es una función
// (portorCuclillas, portorDePie…) que recibe los brazos: por defecto agarran
// las rodillas del ágil; con `manos: [x, y]`, van a ese punto.
function sentadaEnHombros(portor, { manos, brazosPortor, ...r } = {}) {
  const p = portor({});
  const f = postura({ en: [p.cuello[0] - 8, p.cuello[1] - 8], tronco: 180,
    piernaI: [[p.hombroI[0] + 3, p.hombroI[1] + 20], 90], piernaD: [[p.hombroI[0] + 1, p.hombroI[1] + 22], 90],
    brazoI: [[p.cabeza[0] + 3, p.cabeza[1] - 9], 0], brazoD: [[p.cabeza[0] + 1, p.cabeza[1] - 7], 0], ...r });
  const a = manos || [f.rodillaI[0] - 3, f.rodillaI[1] + 2], b = manos ? [manos[0] + 2, manos[1] + 2] : [f.rodillaD[0] - 5, f.rodillaD[1] + 3];
  return { ...f, portor: portor(brazosPortor || { brazoI: [a, 0], brazoD: [b, 0] }) };
}
// El ágil de pie (o en cuclillas) en los hombros del portor `p`.
const enHombros = (p, r) => postura({ fijo: ['pieI', [p.hombroI[0] + 1, p.hombroI[1] - 7]], piernaI: [0, 0], piernaD: [-1, 0], portor: p, ...r });
// A cuatro patas («mesa»), mirando a la derecha: rodillas bajo la cadera y
// manos bajo los hombros. La cadera queda en (70, 197) y los omóplatos, hacia
// (108, 185): ahí pisa el ágil.
const portorMesa = r => postura({ fijo: ['rodillaI', [70, 233]], tronco: 107, cabeza: 116,
  piernaI: [0, -90], piernaD: [0, -90], brazoI: [[115, 236], -90], brazoD: [[113, 236], -90], ...r });
// Las manos en los pies, por detrás de la espalda (el arco): `lados` dice qué pies agarra.
const manosEnPies = (lados, p) => {
  const f = postura(p), q = { ...p };
  for (const l of lados) q['brazo' + l] = [f['pie' + l], p.codo ?? 0];
  delete q.codo;
  return postura(q);
};
// Sentado en el suelo con las piernas cruzadas y la espalda recta.
const portorSentado = r => postura({ en: [96, 229], tronco: 180, piernaI: [84, -84], piernaD: [86, -82],
  brazoI: [[132, 226], -90], brazoD: [[130, 227], -90], ...r });
// De pie y mirando a la izquierda, con el pie en x. Los ángulos se escriben
// como si mirara a la derecha (ver `aLaIzquierda`, en Acrobacias).
const portorDePieIzq = (x, r) => postura(aLaIzquierda({ fijo: ['pieI', [x, 237]], tronco: 179,
  piernaI: [1, 0], piernaD: [-1, 0], brazoI: [4, 10], brazoD: [-4, 6], ...r }));
// Lo mismo en sentadilla y en cuclillas.
const portorSentadillaIzq = (x, r) => postura(aLaIzquierda({ fijo: ['pieI', [x, 237]], tronco: 196, cabeza: 186,
  piernaI: [78, -20], piernaD: [76, -22], brazoI: [60, 70], brazoD: [56, 66], ...r }));
const portorCuclillasIzq = (x, r) => postura(aLaIzquierda({ fijo: ['pieI', [x, 237]], tronco: 162, cabeza: 172,
  piernaI: [100, -15], piernaD: [98, -16], brazoI: [60, 70], brazoD: [56, 66], ...r }));
// Tumbado con los codos en el suelo y los antebrazos en vertical: las manos,
// encima del pecho, en (80, 200). Los brazos salen hacia los lados, así que el
// brazo va acortado. Las rodillas, dobladas y con los pies en el suelo.
const portorAntebrazos = r => portorTumbado({ piernaI: [[140, 236], 180], piernaD: [[142, 236], 180],
  brazoI: [90, 180, .4, 1], brazoD: [92, 182, .4, 1], ...r });

// Icarians: el portor lanza y recoge con los pies. Con las piernas en vertical, sus
// tobillos quedan en (116, 155); `plie` (0 a 1) las dobla sin mover la cadera. Los pies bajan
// y se acercan un poco al pecho: así la espinilla no se tumba y las plantas (en el maniquí)
// siguen planas contra el ágil. `manos` es el punto donde coge las manos (o los
// tobillos) del ágil; sin él, los brazos van sueltos, listos para recoger.
const portorIcarian = (plie, manos, r) => portorTumbado({
  ...(plie && { piernaI: [[116 - 14 * plie, 155 + 16 * plie], -90], piernaD: [[117 - 14 * plie, 156 + 16 * plie], -90] }),
  ...(manos && { brazoI: [manos, 90], brazoD: [[manos[0] + 2, manos[1] + 2], 90] }), ...r });
// El ágil en avión y cogido de las manos, sobre los pies del portor, y sentado en trono.
const avionIcarian = (plie, manos, r) => postura({ en: [126 - 14 * plie, 149 + 16 * plie], tronco: -90, cabeza: -98, arco: -4,
  brazoI: [manos, -90], brazoD: [[manos[0] + 2, manos[1] + 2], -90], piernaI: [94, 94], piernaD: [92, 92], portor: portorIcarian(plie, manos), ...r });
const tronoIcarian = (plie, r) => postura({ en: [116 - 14 * plie, 148 + 16 * plie], tronco: 180, cabeza: 182,
  brazoI: [-50, -62], brazoD: [-44, -56], piernaI: [-92, 0], piernaD: [-90, 2], portor: portorIcarian(plie, [82 - 14 * plie, 184 + 16 * plie]), ...r });

// ---------- Banquina ----------
//
// Los dos portores, de perfil y frente a frente, y el ágil de frente entre
// ellos: así se ve cómo lo sujetan los dos. `portor` mira a la derecha, con los
// pies en x = 78, y `portor2` es el mismo en espejo. Agarrados de las muñecas,
// hacen la plataforma en x = 100: en (100, 168) de pie y en (100, 177) en plié.

// Una pose reflejada en x = 100: el mismo portor, mirando al otro lado.
const reflejar = p => Object.fromEntries(Object.entries(p).map(([k, v]) =>
  [k, Array.isArray(v) && typeof v[0] === 'number' ? [Math.round((200 - v[0]) * 10) / 10, v[1]] : v]));
// El portor de la izquierda. `plie` (0 a 1) dobla las rodillas, y las manos
// van a la plataforma salvo que se den los brazos.
function banquinero({ plie = 0, ...r } = {}) {
  const plataforma = [100, 168 + 9 * plie];
  return postura({ fijo: ['pieI', [78, 237]], tronco: 176 - 11 * plie, cabeza: 200,
    piernaI: [40 * plie, -15 * plie], piernaD: [38 * plie, -17 * plie],
    brazoI: [plataforma, -90], brazoD: [[98, plataforma[1] + 1], -90], ...r });
}
// Los dos portores: `a` es el de la izquierda y `b`, el de la derecha (si no se
// da, el mismo que `a`), escrito como si también estuviera a la izquierda.
const banquineros = (a = {}, b = a) => ({ portor: banquinero(a), portor2: reflejar(banquinero(b)) });

// El ágil, de frente y de pie en la plataforma, con los pies a la altura `y`, y
// lo mismo flexionando: la cadera baja `baja`.
const enPlataformaF = (y, r) => postura({ frente: true, en: [100, y - 71], piernaI: [[97, y], -90], piernaD: [[103, y], 90],
  brazoI: [-3, -1], brazoD: [3, 1], ...r });
const flexionPlataformaF = (y, baja, r) => postura({ apoyo: ['pieI', 'manoI'], frente: true, en: [100, y - 71 + baja],
  piernaI: [[97, y], -90], piernaD: [[103, y], 90], brazoI: [-20, -14], brazoD: [20, 14], profundidad: { piernaI: 15, piernaD: 15 }, ...r });

// ---------- Banquina de lado ----------
//
// Los mortales, la cascada y la courbette van de lado, como en los dibujos del
// manual, para que se vea el giro: el ágil, de perfil, y los portores, de
// frente: uno delante, de espaldas (`portor`), y otro al fondo, de cara
// (`portor2`), un poco apartados (x = 88 y 112) para que se vean los dos.
// Agarrados de las muñecas, las manos se juntan en el centro (x = 100). Los
// brazos van hacia el otro portor, así que en el dibujo se acortan: el 3D los
// saca del plano, y `zPortor` y `zPortor2` apartan a los portores en
// profundidad lo justo para que las manos se encuentren.

// Un brazo estirado desde el hombro hasta la mano: si no llega en el plano,
// es que sale de él. Devuelve el brazo y cuánto sale.
function brazoHasta(hombro, mano) {
  const largo = MEDIDAS.brazo + MEDIDAS.antebrazo;
  const dx = mano[0] - hombro[0], dy = mano[1] - hombro[1], d = Math.min(largo, Math.hypot(dx, dy));
  const a = Math.round(Math.atan2(dx, dy) * 1800 / Math.PI) / 10;
  return { brazo: [a, a, d / largo], fuera: Math.sqrt(largo * largo - d * d) };
}
// Un portor de frente con los pies en x ± 10. `plie` (0 a 1) baja la cadera.
function banquineroLado(x, { plie = 0, manoI, manoD, ...r }) {
  const y = 167 + 13 * plie, cuello = y - MEDIDAS.tronco;
  const bI = brazoHasta([x - MEDIDAS.hombro, cuello], manoI), bD = brazoHasta([x + MEDIDAS.hombro, cuello], manoD);
  const p = postura({ frente: true, en: [x, y], piernaI: [[x - 10, 237], -90], piernaD: [[x + 10, 237], 90],
    brazoI: bI.brazo, brazoD: bD.brazo, ...r });
  return { p, fuera: (bI.fuera + bD.fuera) / 2 };
}
// Lo que se aparta cada portor del centro en 3D: lo que salen sus brazos, sin
// pegarse al ágil ni irse lejos cuando lo recogen con los brazos doblados.
const separacion = fuera => Math.round(Math.min(30, Math.max(18, fuera)));
// Los dos portores, en un fotograma. `plataforma`: dónde están las manos
// agarradas; por defecto, a la altura de la cadera, o por encima de la cabeza
// con `arriba`. Con `sueltas`, han soltado y tienen las manos arriba, listos
// para recoger. `a` y `b` cambian lo que haga falta al de delante y al del
// fondo (p. ej. dónde van sus manos).
function banquinerosLado({ plie = 0, arriba, sueltas, plataforma, a = {}, b = {} } = {}) {
  const y = 167 + 13 * plie;
  const p = plataforma || (arriba ? [100, y - 95] : [100, y - 6]);
  const manos = x => sueltas ? { manoI: [x - 7, y - 100], manoD: [x + 7, y - 100] }
    : { manoI: [p[0] - 1, p[1]], manoD: [p[0] + 1, p[1] + 1] };
  const delante = banquineroLado(88, { plie, ...manos(88), ...a }), fondo = banquineroLado(112, { plie, ...manos(112), ...b });
  return { portor: delante.p, portor2: fondo.p, zPortor: separacion(delante.fuera), zPortor2: -separacion(fondo.fuera) };
}
// El ágil de perfil, de pie en la plataforma (el pie, en y) o flexionando.
const enPlataforma = (y, r) => postura({ fijo: ['pieI', [100, y]], piernaI: [0, 0], piernaD: [2, 2],
  brazoI: [8, 4], brazoD: [-4, -6], ...r });
const flexionPlataforma = (y, r) => postura({ apoyo: ['pieI', 'manoI'], fijo: ['pieI', [100, y]], tronco: 172, cabeza: 176,
  piernaI: [28, -12], piernaD: [30, -10], brazoI: [-28, -22], brazoD: [-24, -18], ...r });
// El ágil en el aire al despegar: el cuerpo recto y los brazos arriba.
const despegue = r => postura({ en: [100, 0], brazoI: [176, 176], brazoD: [182, 182], piernaI: [0, 0], piernaD: [2, 2], ...r });
// Arriba, agrupado, ya pasada la cabeza abajo: el mortal atrás gira casi
// todo en lo alto, para terminar la vuelta antes de caer.
const mortalArriba = r => agrupado({ giro: -240, en: [84, -42], tronco: 420, ...r });
// De pie en la plataforma levantada por encima de la cabeza, al recogerlo.
const enPlataformaArriba = r => postura({ fijo: ['pieI', [100, 84]], tronco: 176, piernaI: [16, -8], piernaD: [18, -6], ...r });

// ---------- Acrobacias ----------
//
// Todas llevan suelo (y = 237). De perfil miran a la derecha al empezar, como
// el resto: las que van hacia atrás (voltereta atrás, flic flac, mortal
// atrás…) avanzan hacia la izquierda y las que van hacia delante, hacia la
// derecha. Las ruedas van de frente y giran en el plano del dibujo, en el
// sentido de las agujas del reloj (hacia la derecha). La rondada empieza
// mirando a la izquierda, para caer mirando a la derecha y seguir hacia la
// izquierda con el flic flac o el mortal atrás, como en el tapiz.
//
// Con las manos (o un pie) en el mismo sitio en dos fotogramas seguidos, el
// cuerpo gira alrededor de ese apoyo: así se ven el paso por el pino, el
// puente o el latigazo.

// Los mismos ángulos en espejo, para una figura que mira a la izquierda.
function aLaIzquierda({ tronco = 180, cabeza, arco = 0, brazoI, brazoD, piernaI, piernaD, ...r }) {
  const e = v => v && (Array.isArray(v[0]) ? v : [-v[0], -v[1], ...v.slice(2)]);
  return { tronco: -tronco, cabeza: cabeza == null ? undefined : -cabeza, arco: -arco,
    brazoI: e(brazoI), brazoD: e(brazoD), piernaI: e(piernaI), piernaD: e(piernaD), miraAlOtroLado: true, ...r };
}
const mirando = (izquierda, p) => postura(izquierda ? aLaIzquierda(p) : p);
// De pie con el pie I en x, brazos arriba.
const erguido = (x, { izquierda, ...r } = {}) => mirando(izquierda, { fijo: ['pieI', [x, 237]],
  brazoI: [176, 176], brazoD: [182, 182], piernaI: [1, 0], piernaD: [-1, 0], ...r });
// Zancada con los brazos arriba: el pie de delante (I) en x.
const zancada = (x, { izquierda, ...r } = {}) => mirando(izquierda, { fijo: ['pieI', [x, 237]], tronco: 174,
  brazoI: [172, 172], brazoD: [176, 176], piernaI: [35, 0], piernaD: [-24.7, -24.7], ...r });
// Desde la zancada en x, las manos al suelo y la pierna de atrás arriba. El pie
// de delante sigue en el suelo, así que el cuerpo gira alrededor de él; las
// manos quedan en [x + 66, 236], para que el pino gire alrededor de ellas.
const apoyoManos = (x, r) => postura({ fijo: ['manoI', [x + 66, 236]], tronco: 70, cabeza: 40,
  brazoI: [16, 16], brazoD: [18, 18], piernaI: [[x, 237], 90], piernaD: [205, 205], ...r });
// Rodillas dobladas y brazos atrás, para saltar (mortales).
const preparacion = (x, { izquierda, ...r } = {}) => mirando(izquierda, { fijo: ['pieI', [x, 237]], tronco: 165,
  piernaI: [60, -10], piernaD: [58, -12], brazoI: [-25, -20], brazoD: [-28, -23], ...r });
// Al caer: rodillas dobladas y brazos al frente.
const aterrizaje = (x, { izquierda, ...r } = {}) => mirando(izquierda, { fijo: ['pieI', [x, 237]], tronco: 168,
  piernaI: [55, -15], piernaD: [53, -17], brazoI: [95, 95], brazoD: [92, 92], ...r });
// Agrupado: rodillas al pecho, espalda redonda y manos en las espinillas. Es el
// agrupado de pie (tronco 180) girado entero hasta `tronco`.
function agrupado({ tronco = 180, izquierda, ...r }) {
  const g = tronco - 180, s = izquierda ? -1 : 1;
  const base = { tronco, cabeza: tronco - 30 * s, arco: -8 * s, piernaI: [140 * s + g, -10 * s + g], piernaD: [136 * s + g, -14 * s + g], ...r };
  if (izquierda) base.miraAlOtroLado = true;
  const sin = postura(base);
  const espinilla = l => [sin['rodilla' + l][0] * .4 + sin['pie' + l][0] * .6, sin['rodilla' + l][1] * .4 + sin['pie' + l][1] * .6];
  return postura({ brazoI: [espinilla('I'), g], brazoD: [espinilla('D'), g], ...base });
}

// ---------- Verticales ----------
//
// Todas llevan suelo. El pino visto de perfil (`pinoPerfil`) y de frente
// (`pinoFrente`) tiene las manos en x = 100, así que las formas que salen del
// pino (abierto, agrupado, a una mano, la subida en fuerza) empalman sin
// moverse en el combo. El pino de siempre (`acb-pino`) acaba bajando a la
// zancada, con el pino en otro sitio: su `posicion` es el fotograma del pino.
// Las piernas abiertas de perfil (la subida en fuerza) van acortadas: en 3D
// salen hacia los lados.

// La pared, a la izquierda.
const PARED = [['linea', [36, 20], [36, 237]]];
// Pino de perfil: mirando a la derecha al subir, así que el pecho mira a la izquierda.
const pinoPerfil = r => postura({ fijo: ['manoI', [100, 236]], tronco: 0, brazoI: [0, 0], brazoD: [2, 2],
  piernaI: [180, 180], piernaD: [178, 178], ...r });
// Pino de frente, con las manos a la anchura de los hombros.
const pinoFrente = r => postura({ frente: true, en: [100, 131], tronco: 0, cabeza: 0, brazoI: [-3, -3], brazoD: [3, 3],
  piernaI: [181, 181], piernaD: [179, 179], ...r });

// ---------- Rueda Cyr ----------
//
// La rueda mide un poco más que la figura de pie (en la vida real, la altura más
// 13-15 cm) y va siempre centrada en (100, 154), apoyada en el suelo. Las poses
// se dibujan de frente o de canto:
//
// - De frente (`ruedaCyr()`): la figura está abierta en el plano de la rueda, con
//   las manos y los pies en el aro (`enRueda(ángulo)`, como en `postura`: 0 abajo,
//   90 a la derecha, 180 arriba). Para rodar (ruedas, monedas, palomas),
//   `rodada(g, pose)` gira la pose ya hecha alrededor del centro.
// - De canto (`ruedaCyr(90)`): la figura va de perfil y mira a través de la
//   rueda, que se ve como una línea. Las dos manos van en x = 100, una a cada
//   lado del aro: la I hacia quien mira y la D hacia el fondo. Cuanto más abajo
//   agarran, más se separan, así que el hombro tiene que quedar más cerca.
//
// Girar no se dibuja: lo hace `gira`. Se gira hacia la izquierda de la
// figura, así que su mano y su pie derechos son los del lado I. En la media
// vuelta adelante la rueda se inclina hacia delante (`inclina` positivo) y el
// peso va al pie derecho; en la media vuelta atrás, hacia atrás y al izquierdo.
// Es lo que hace una moneda: con `inclina` y `gira` positivos, rueda en el
// sentido contrario a las agujas del reloj (`rodar` negativo), y al revés si se
// inclina hacia atrás. Cuanto más tumbada, más rueda en cada vuelta: unos
// 360° × seno(inclina), si el centro no se mueve del sitio.

const RUEDA_R = 80;
const ruedaCyr = (giro = 0, x = 100) => [['rueda', [x, 154], [giro, 0]]];
const enRueda = (a, canto) => [canto ? 100 : 100 + RUEDA_R * Math.sin(a * Math.PI / 180), 154 + RUEDA_R * Math.cos(a * Math.PI / 180)];

// De frente en la rueda: `manos` y `pies` son sus ángulos en el aro, [I, D].
const cyr = ({ manos = [-138, 138], pies = [-18, 18], en = [100, 165], ...r } = {}) => postura({ frente: true, en,
  brazoI: [enRueda(manos[0]), -90], brazoD: [enRueda(manos[1]), 90], piernaI: [enRueda(pies[0]), -90], piernaD: [enRueda(pies[1]), 90],
  aparato: ruedaCyr(), ...r });
// En la media vuelta adelante (el peso en el pie derecho, el lado I) y atrás.
const cyrAdelante = r => cyr({ pies: [0, 38], manos: [-126, 146], en: [102, 168], tronco: 185, inclina: 10, ...r });
const cyrAtras = r => cyr({ pies: [-38, 0], manos: [-146, 126], en: [98, 168], tronco: 175, inclina: -10, ...r });
// Centrada: piernas estiradas, de puntillas y la rueda vertical.
const cyrCentrada = r => cyr({ pies: [-21, 21], manos: [-142, 142], en: [100, 163], ...r });
// De perfil, mirando a la derecha a través de la rueda.
const cyrCanto = ({ manos = [135, 135], pies = [12, 12], en = [97, 166], ...r } = {}) => postura({ en,
  brazoI: [enRueda(manos[0], 1), 0], brazoD: [enRueda(manos[1], 1), 0], piernaI: [enRueda(pies[0], 1), 90], piernaD: [enRueda(pies[1], 1), 90],
  aparato: ruedaCyr(90), ...r });
// De perfil en el plano de la rueda: un pie delante y otro detrás.
const cyrPerfil = ({ manos = [145, 190], pies = [28, -20], en = [106, 167], ...r } = {}) => postura({ en,
  brazoI: [enRueda(manos[0]), 0], brazoD: [enRueda(manos[1]), 0], piernaI: [enRueda(pies[0]), 90], piernaD: [enRueda(pies[1]), 90],
  aparato: ruedaCyr(), ...r });
// Gira una pose `g` grados (en el sentido de las agujas del reloj) alrededor del centro de la rueda.
const rodada = (g, pose) => {
  const s = Math.sin(g * Math.PI / 180), c = Math.cos(g * Math.PI / 180), p = { ...pose };
  for (const j in p) {
    if (!/^(cabeza|cuello|cadera|espalda|(hombro|codo|mano|rodilla|pie)[ID])$/.test(j)) continue;
    const dx = p[j][0] - 100, dy = p[j][1] - 154;
    p[j] = [100 + dx * c - dy * s, 154 + dx * s + dy * c].map(n => Math.round(n * 10) / 10);
  }
  return p;
};
// Colgada de los brazos estirados, con las pantorrillas recogidas atrás.
const cyrColgada = r => cyr({ en: [100, 177], manos: [-142, 142], piernaI: [-8, -4, 1, .4], piernaD: [8, 4, 1, .4], ...r });
// Colgada con los brazos doblados, hecha una bola: las rodillas vienen hacia delante.
const cyrBola = r => cyr({ en: [100, 150], manos: [-156, 156], piernaI: [-58, 26, .6, .75], piernaD: [58, -26, .6, .75], ...r });
// Superman: colgada del aro, con el cuerpo estirado hacia atrás.
const cyrSuperman = r => postura({ en: [62, 162], tronco: 150, cabeza: 135, arco: 7, brazoI: [enRueda(150, 1), 90], brazoD: [enRueda(150, 1), 90],
  piernaI: [-48, -56], piernaD: [-46, -54], aparato: ruedaCyr(90), ...r });
// Cabeza abajo sobre la mano derecha (I); la otra, en el aro, y los pies arriba.
const cyrInvertida = r => cyr({ frente: 'al reves', tronco: 0, en: [96, 130], manos: [0, -46], brazoI: [enRueda(0), 90], brazoD: [enRueda(-46), -90],
  piernaI: [enRueda(150), 90], piernaD: [enRueda(-162), -90], ...r });

const DIBUJOS = {

  'tel-trepada-francesa': {
    suelo: true,
    fotogramas: trepada(TREPADA_FRANCESA)
  },

  'tel-trepada-rusa': {
    suelo: true,
    fotogramas: trepada(TREPADA_RUSA)
  },
  'tel-trepada-corvas': { portada: 3, fotogramas: TREPADA_CORVAS_PASOS },
  'tel-trepada-corvas-abiertas': {
    portada: 3,
    // De perfil, con una tela en cada mano: en el plano, una al lado de la otra.
    fotogramas: [
      // 1. Colgada de las dos telas, sube las piernas juntas: cabeza abajo, en carpa.
      postura({ tronco: 0, en: [102, 98], brazoI: [[106, 104], 90], brazoD: [[110, 104], 90], piernaI: [222, 222], piernaD: [220, 220],
        aparato: [['linea', [106, 0], [106, 240]], ['linea', [112, 0], [112, 240]]] }),
      // 2. Abre las piernas y apoya cada corva en su tela.
      postura({ tronco: 0, en: [102, 92], brazoI: [[106, 104], 90], brazoD: [[110, 104], 90], piernaI: [164, 82], piernaD: [156, 74], aparato: DOS_CORVAS }),
      // 3. Tira de las colas hacia arriba y aprieta las rodillas.
      postura({ tronco: 0, en: [102, 90], brazoI: [[108, 84], 90], brazoD: [[112, 86], 90], piernaI: [164, 48], piernaD: [156, 42], aparato: DOS_CORVAS }),
      // 4. Las manos suben, de una en una, por encima de las rodillas.
      postura({ giro: 150, fijo: ['rodillaI', [108, 92]], tronco: 210, cabeza: 200, brazoI: [[106, 56], -90], brazoD: [[111, 50], -90], piernaI: [164, 48], piernaD: [156, 42], aparato: DOS_CORVAS }),
      // 5. Suelta las corvas: colgada de las manos, con los hombros activos.
      postura({ fijo: ['manoI', [106, 56]], tronco: 180, brazoI: [172, 172], brazoD: [170, 170], piernaI: [14, 4], piernaD: [8, 0],
        aparato: [['linea', [106, 0], [106, 240]], ['linea', [112, 0], [112, 240]]] })
    ]
  },

  'tel-amazona': {
    fotogramas: AMAZONA_PASOS
  },

  'tel-llave-pie': {
    fotogramas: LLAVE_PIE_TELAS_PASOS
  },
  'tel-equilibrio-frontal': { fotogramas: EQUILIBRIO_FRONTAL_PASOS },

  'tel-recostada': {
    aparato: [['linea', [112, 0], 'pieI'], ['envoltura', 'pieI'], ['linea', 'pieI', [108, 240]]],
    fotogramas: [
      // 1. Baja despacio hasta sentarse sobre el talón de la llave, con las manos en las telas.
      postura({ en: [100, 172], brazoI: [[112, 76], 90], brazoD: [[112, 88], 90], piernaI: [[112, 196], 90], piernaD: [38, 4] }),
      // 2. La pierna libre se cruza por encima de la otra, como un cuatro.
      postura({ en: [100, 172], brazoI: [[112, 76], 90], brazoD: [[112, 88], 90], piernaI: [[112, 196], 90], piernaD: [[137, 166], 0], profundidad: { piernaD: 20 } }),
      // 3. Se echa hacia atrás, con los brazos estirados.
      postura({ en: [106, 173], tronco: 228, cabeza: 222, brazoI: [[112, 104], 0], brazoD: [[112, 114], 0], piernaI: [[112, 197], 90], piernaD: [[143, 168], 0], profundidad: { piernaD: 20 } }),
      // 4. Suelta las manos y abre los brazos.
      postura({ en: [108, 174], tronco: 278, cabeza: 292, arco: 4, brazoI: [-40, -32], brazoD: [-70, -62], profundidad: { brazoI: 45, brazoD: -45, piernaD: 20 }, piernaI: [[112, 198], 90], piernaD: [[145, 169], 0] })
    ]
  },

  'tel-enrollada': {
    portada: 3,
    fotogramas: [
      // 1. De frente, en la llave del pie izquierdo; las dos manos, en la otra tela.
      postura({ frente: true, en: [98, 126], brazoI: [[118, 46], 90], brazoD: [[119, 30], 90], piernaI: [-8, -4], piernaD: [14, -16], profundidad: { brazoI: 25, piernaD: 25 },
        aparato: [['linea', [80, 0], 'pieI'], ['envoltura', 'pieI'], ['linea', 'pieI', [84, 240]],
                  ['linea', [120, 0], 'manoD'], ['linea', 'manoD', 'manoI'], ['linea', 'manoI', [122, 240]]] }),
      // 2. Se echa hacia delante y hacia el lado de la llave, con esa pierna estirada.
      postura({ frente: true, en: [98, 140], tronco: 196, cabeza: 206, brazoI: [[116, 58], 90], brazoD: [[118, 44], 90], piernaI: [-52, -52], piernaD: [6, -8], profundidad: { tronco: 18, brazoI: 15 },
        aparato: [['linea', [80, 0], 'pieI'], ['envoltura', 'pieI'], ['linea', 'pieI', [44, 240]],
                  ['linea', [120, 0], 'manoD'], ['linea', 'manoD', 'manoI'], ['linea', 'manoI', [122, 240]]] }),
      // 3. Tira con los brazos y gira entre las dos telas (queda de espaldas): la de la llave empieza a enrollarse en la pierna.
      postura({ frente: 'al reves', en: [102, 132], tronco: 178, brazoI: [[119, 40], 90], brazoD: [[118, 52], 90], piernaI: [-40, -40], piernaD: [4, 14], profundidad: { piernaD: -15 },
        aparato: [['linea', [80, 0], 'rodillaI'], ['envoltura', 'rodillaI'], ['cuerda', 'rodillaI', 'pieI'], ['envoltura', 'pieI'], ['linea', 'pieI', [54, 240]],
                  ['linea', [120, 0], 'manoI'], ['linea', 'manoI', 'manoD'], ['linea', 'manoD', [122, 240]]] }),
      // 4. Acaba la vuelta de frente y empuja la tela hacia abajo por la pierna, lista para otra.
      postura({ frente: true, en: [100, 128], tronco: 178, brazoI: [[84, 118], -90], brazoD: [[118, 36], 90], piernaI: [-34, -34], piernaD: [10, -14], profundidad: { brazoI: 15, piernaD: 25 },
        aparato: [['linea', [80, 0], 'manoI'], ['linea', 'manoI', 'rodillaI'], ['envoltura', 'rodillaI'], ['cuerda', 'rodillaI', 'pieI'], ['envoltura', 'pieI'], ['linea', 'pieI', [58, 240]],
                  ['linea', [120, 0], 'manoD'], ['linea', 'manoD', [122, 240]]] })
    ]
  },

  'tel-una-corva': {
    // La tela de la llave llega al muslo, se enrolla en la pierna y baja hasta el pie; la otra cuelga detrás.
    aparato: [['linea', [98, 0], [98, 240]], ['linea', [112, 0], 'rodillaD'], ['linea', 'rodillaD', 'rodillaI'], ['envoltura', 'rodillaI'], ['cuerda', 'rodillaI', 'pieI'], ['envoltura', 'pieI'], ['linea', 'pieI', [166, 240]]],
    fotogramas: [
      // 1. Con dos vueltas en la pierna de delante, la libre pasa por en medio de las telas.
      postura({ en: [92, 132], brazoI: [[98, 37], 90], brazoD: [[98, 49], 90], piernaI: [52, 52], piernaD: [96, 20],
        aparato: [['linea', [98, 0], [98, 240]], ['linea', [112, 0], 'rodillaI'], ['envoltura', 'rodillaI'], ['cuerda', 'rodillaI', 'pieI'], ['envoltura', 'pieI'], ['linea', 'pieI', [148, 240]]] }),
      // 2. La corva se engancha en la tela de la llave, con el talón hacia el glúteo.
      postura({ en: [92, 126], brazoI: [[98, 37], 90], brazoD: [[98, 49], 90], piernaI: [62, 62], piernaD: [128, 12] }),
      // 3. Se echa hacia atrás, con los brazos estirados.
      postura({ giro: -108, fijo: ['rodillaD', [112, 84]], tronco: 288, cabeza: 296, brazoI: [[98, 104], 180], brazoD: [[98, 114], 180], piernaI: [104, 104], piernaD: [158, 46] }),
      // 4. Cabeza abajo, suelta las manos y abre los brazos.
      postura({ giro: -62, fijo: ['rodillaD', [112, 84]], tronco: 350, cabeza: 344, brazoI: [-48, -40], brazoD: [36, 30], profundidad: { brazoI: 20, brazoD: -20 }, piernaI: [118, 118], piernaD: [172, 62] })
    ]
  },
  'tel-colgada-corvas': { fotogramas: COLGADA_CORVAS_PASOS },
  'tel-colgada-pie': COLGADA_PIE,

  'tel-doble-llave-pie': {
    fotogramas: [
      // 1. De frente: llave de pie en el pie izquierdo; la otra cola cuelga libre.
      postura({ frente: true, en: [100, 126], brazoI: [[82, 26], -90], brazoD: [[118, 26], 90], piernaI: [-2, -1], piernaD: [14, -16], profundidad: { brazoI: 10, brazoD: 10, piernaD: 25 },
        aparato: [['linea', [80, 0], 'manoI'], ['linea', 'manoI', 'pieI'], ['envoltura', 'pieI'], ['linea', 'pieI', [86, 240]],
                  ['linea', [120, 0], 'manoD'], ['linea', 'manoD', [124, 240]]] }),
      // 2. Envoltura también en el pie derecho, piernas juntas.
      postura({ frente: true, en: [100, 126], brazoI: [[82, 26], -90], brazoD: [[118, 26], 90], piernaI: [-2, -1], piernaD: [2, 1], profundidad: { brazoI: 10, brazoD: 10, piernaI: 5, piernaD: 5 },
        aparato: [['linea', [80, 0], 'manoI'], ['linea', 'manoI', 'pieI'], ['envoltura', 'pieI'], ['linea', 'pieI', [88, 240]],
                  ['linea', [120, 0], 'manoD'], ['linea', 'manoD', 'pieD'], ['envoltura', 'pieD'], ['linea', 'pieD', [112, 240]]] }),
      // 3. Piernas estiradas y abiertas en segunda.
      postura({ frente: true, en: [100, 128], brazoI: [[82, 26], -90], brazoD: [[118, 26], 90], piernaI: [-24, -24], piernaD: [24, 24], profundidad: { brazoI: 10, brazoD: 10, piernaI: 14, piernaD: 14 },
        aparato: [['linea', [80, 0], 'manoI'], ['linea', 'manoI', 'pieI'], ['envoltura', 'pieI'], ['linea', 'pieI', [58, 240]],
                  ['linea', [120, 0], 'manoD'], ['linea', 'manoD', 'pieD'], ['envoltura', 'pieD'], ['linea', 'pieD', [142, 240]]] })
    ]
  },

  'tel-invertida': {
    suelo: true,
    aparato: [['linea', [112, 0], [112, 240]]],
    fotogramas: INVERTIDA_PASOS
  },

  'tel-bandera': {
    fotogramas: [
      // 1. De frente, invertida en straddle con las telas separadas.
      postura({ frente: true, tronco: 0, en: [100, 92], brazoI: [[84, 96], -90], brazoD: [[116, 96], 90], piernaI: [208, 208], piernaD: [152, 152], profundidad: { piernaI: 16, piernaD: 16 },
        aparato: [['linea', [84, 0], [84, 240]], ['linea', [116, 0], [116, 240]]] }),
      // 2. La pierna izquierda pasa por fuera de su tela y la engancha en el pliegue de la cadera.
      postura({ frente: true, tronco: 0, en: [100, 92], brazoI: [[84, 96], -90], brazoD: [[116, 96], 90], piernaI: [250, 330], piernaD: [160, 160], profundidad: { piernaI: 25, piernaD: 12 },
        aparato: [['linea', [84, 0], 'cadera'], ['envoltura', 'cadera'], ['linea', 'cadera', [84, 240]], ['linea', [116, 0], [116, 240]]] }),
      // 3. El cuerpo se tumba de lado: la pierna derecha se estira en línea con el tronco.
      postura({ giro: -90, frente: true, tronco: 270, en: [108, 104], brazoI: [[116, 128], 0], brazoD: [[116, 70], 180], piernaI: [160, 250], piernaD: [90, 90], profundidad: { piernaI: 25 },
        aparato: [['linea', [116, 0], 'cadera'], ['envoltura', 'cadera'], ['linea', 'cadera', [84, 240]], ['linea', [116, 0], [116, 240]]] }),
      // 4. Suelta la mano de abajo y abre el pecho.
      postura({ frente: true, tronco: 270, en: [108, 104], brazoI: [-40, -50], brazoD: [[116, 70], 180], piernaI: [160, 250], piernaD: [90, 90], profundidad: { piernaI: 25, brazoI: -25 },
        aparato: [['linea', [116, 0], 'cadera'], ['envoltura', 'cadera'], ['linea', 'cadera', [84, 240]], ['linea', [116, 0], [116, 240]]] })
    ]
  },

  'tel-llave-cadera': {
    fotogramas: LLAVE_CADERA_TELAS_PASOS
  },

  'tel-arabesque': {
    aparato: [['linea', [108, 0], 'pieI'], ['envoltura', 'pieI'], ['linea', 'pieI', [104, 240]]],
    fotogramas: [
      // 1. De perfil, de pie en la llave de un pie; las dos manos agarran la tela por encima.
      postura({ en: [100, 120], brazoI: [[107, 26], 90], brazoD: [[107, 42], 90], piernaI: [1, 0], piernaD: [-4, 6] }),
      // 2. La pierna libre sube por detrás, con la cadera cerrada; el tronco se inclina un poco.
      postura({ fijo: ['pieI', [101, 191]], tronco: 160, arco: 4, brazoI: [[107, 32], 90], brazoD: [[107, 48], 90], piernaI: [1, 0], piernaD: [-112, -110] }),
      // 3. Pecho abierto: una mano en la tela y el brazo libre estirado hacia delante y arriba.
      postura({ fijo: ['pieI', [101, 191]], tronco: 168, cabeza: 180, arco: 6, brazoI: [[107, 28], 90], brazoD: [128, 128], piernaI: [1, 0], piernaD: [-106, -104] })
    ]
  },

  'tel-sirena': {
    aparato: TELA_CADERA,
    fotogramas: SIRENA_PASOS
  },

  'tel-cruz-espalda': {
    fotogramas: CRUZ_ESPALDA_PASOS
  },

  'tel-angel': {
    fotogramas: [
      // 1. Desde la llave de cadera, una tela pasa por delante del hombro.
      postura({ tronco: 18, en: [104, 96], brazoI: [[106, 104], 90], brazoD: [[106, 112], 90], piernaI: [-78, -12], piernaD: [145, 145],
        aparato: [['linea', [106, 0], 'cadera'], ['envoltura', 'cadera'], ['linea', 'cadera', 'cuello'], ['linea', 'cuello', [118, 240]]] }),
      // 2. La pierna de atrás se engancha y la espalda se arquea: el pecho sube.
      postura({ tronco: 115, cabeza: 125, arco: 7, en: [96, 112], brazoI: [[106, 70], -90], brazoD: [[106, 80], -90], piernaI: [-60, -25], piernaD: [-120, -40],
        aparato: [['linea', [106, 0], 'cadera'], ['envoltura', 'cadera'], ['linea', 'cadera', 'cuello'], ['linea', 'cuello', [160, 240]]] }),
      // 3. Brazos estirados hacia atrás, pecho abierto.
      postura({ tronco: 117, cabeza: 138, arco: 9, en: [96, 112], brazoI: [-145, -150], brazoD: [-125, -130], piernaI: [-60, -25], piernaD: [-120, -40],
        aparato: [['linea', [106, 0], 'cadera'], ['envoltura', 'cadera'], ['linea', 'cadera', 'cuello'], ['linea', 'cuello', [160, 240]]] })
    ]
  },

  'tel-catcher': {
    aparato: CUERDA_CATCHER,
    fotogramas: CATCHER_PASOS
  },
  'tel-back-balance': { aparato: CUERDA_BACK_BALANCE, fotogramas: BACK_BALANCE_PASOS },

  'tel-stag': {
    fotogramas: STAG_PASOS
  },

  'tel-caida-estrella': {
    fotogramas: [
      // 1. De frente, cabeza abajo en la envoltura, revisándola.
      postura({ frente: true, tronco: 0, en: [100, 100], brazoI: [[96, 96], -90], brazoD: [[104, 106], 90], piernaI: [196, 196], piernaD: [164, 164], profundidad: { piernaI: 8, piernaD: 8 },
        aparato: [['linea', [100, 0], 'cadera'], ['envoltura', 'cadera'], ['linea', 'cadera', [100, 240]]] }),
      // 2. Ya arriba, de pie en la tela con la forma cerrada.
      postura({ giro: 180, espejo: true, frente: true, en: [100, 130], brazoI: [[96, 32], -90], brazoD: [[104, 32], 90], piernaI: [-1, -1], piernaD: [1, 1], profundidad: { brazoI: 8, brazoD: 8 },
        aparato: [['linea', [100, 0], 'cadera'], ['envoltura', 'cadera'], ['linea', 'cadera', [100, 240]]] }),
      // 3. Se abre en estrella: el cuerpo empieza a rodar como una rueda.
      postura({ giro: -90, frente: true, tronco: 270, en: [112, 118], brazoI: [-40, -40], brazoD: [-140, -140], piernaI: [42, 42], piernaD: [138, 138], profundidad: { piernaI: 8, piernaD: 8, brazoI: 6, brazoD: 6 },
        aparato: [['linea', [100, 0], 'cadera'], ['envoltura', 'cadera'], ['linea', 'cadera', [100, 240]]] }),
      // 4. Recibe cabeza abajo, con la forma marcada (tras la rueda, la izquierda queda a la derecha).
      postura({ giro: -90, frente: 'al reves', tronco: 0, en: [100, 110], brazoI: [40, 30], brazoD: [-40, -30], piernaI: [152, 152], piernaD: [208, 208], profundidad: { piernaI: 10, piernaD: 10, brazoI: -10, brazoD: -10 },
        aparato: [['linea', [100, 0], 'cadera'], ['envoltura', 'cadera'], ['linea', 'cadera', [100, 240]]] })
    ]
  },

  'tel-caida-cruz': {
    fotogramas: [
      // 1. Cruz de espalda montada, revisando las envolturas.
      postura({ frente: true, tronco: 0, en: [100, 96], brazoI: [[86, 98], -90], brazoD: [[114, 98], 90], piernaI: [218, 218], piernaD: [142, 142], profundidad: { piernaI: 12, piernaD: 12 },
        aparato: [['linea', [86, 0], 'cadera'], ['linea', [114, 0], 'cadera'], ['linea', 'cadera', 'rodillaI'], ['envoltura', 'rodillaI'],
                  ['linea', 'cadera', 'rodillaD'], ['envoltura', 'rodillaD'], ['linea', 'rodillaI', [62, 240]], ['linea', 'rodillaD', [138, 240]]] }),
      // 2. Piernas juntas y cuerpo derecho: sube a la altura elegida.
      postura({ giro: 180, espejo: true, frente: true, en: [100, 120], brazoI: [[86, 26], -90], brazoD: [[114, 26], 90], piernaI: [-2, -2], piernaD: [2, 2], profundidad: { brazoI: 8, brazoD: 8 },
        aparato: [['linea', [86, 0], 'cadera'], ['linea', [114, 0], 'cadera'], ['linea', 'cadera', 'rodillaI'], ['envoltura', 'rodillaI'],
                  ['linea', 'cadera', 'rodillaD'], ['envoltura', 'rodillaD'], ['linea', 'rodillaI', [96, 240]], ['linea', 'rodillaD', [104, 240]]] }),
      // 3. Abre las piernas: la envoltura se suelta y frena en straddle, cabeza abajo.
      postura({ giro: 180, espejo: true, frente: true, tronco: 0, en: [100, 120], brazoI: [-45, -40], brazoD: [45, 40], piernaI: [232, 232], piernaD: [128, 128], profundidad: { piernaI: 18, piernaD: 18, brazoI: -15, brazoD: -15 },
        aparato: [['linea', [86, 0], 'cadera'], ['linea', [114, 0], 'cadera'], ['linea', 'cadera', 'rodillaI'], ['envoltura', 'rodillaI'],
                  ['linea', 'cadera', 'rodillaD'], ['envoltura', 'rodillaD'], ['linea', 'rodillaI', [56, 240]], ['linea', 'rodillaD', [144, 240]]] })
    ]
  },

  'tel-rodadas-cadera': {
    aparato: TELA_CADERA,
    fotogramas: RODADAS_PASOS
  },

  'tel-caida-back-balance': {
    aparato: TELA_CADERA,
    fotogramas: [
      // 1. Tumbada de espaldas sobre la tela, que pasa por la zona lumbar; manos en la tela.
      postura({ tronco: -90, cabeza: -95, en: [106, 120], brazoI: [[106, 96], 180], brazoD: [[106, 102], 180], piernaI: [92, 92], piernaD: [88, 88] }),
      // 2. Revisa la envoltura: mira hacia la cadera.
      postura({ tronco: -90, cabeza: -125, en: [106, 120], brazoI: [[106, 96], 180], brazoD: [[106, 102], 180], piernaI: [92, 92], piernaD: [88, 88] }),
      // 3. Suelta las manos: el cuerpo, tenso, se va hacia atrás.
      postura({ giro: -45, tronco: -45, en: [106, 120], brazoI: [-60, -60], brazoD: [-30, -30], piernaI: [135, 135], piernaD: [131, 131] }),
      // 4. Recibe cabeza abajo, con el abdomen y las piernas activos.
      postura({ giro: -45, tronco: 0, en: [106, 110], brazoI: [-35, -30], brazoD: [35, 30], piernaI: [181, 181], piernaD: [178, 178] })
    ]
  },

  'tel-slack-drop': {
    fotogramas: [
      // 1. Cabeza abajo en la envoltura, con el tramo de tela floja preparado al lado.
      postura({ tronco: 0, en: [104, 70], brazoI: [[106, 76], 90], brazoD: [[106, 84], 90], piernaI: [-150, -150], piernaD: [160, 160],
        aparato: [['linea', [106, 0], [76, 40]], ['linea', [76, 40], [60, 150]], ['linea', [60, 150], 'cadera'], ['envoltura', 'cadera'], ['linea', 'cadera', [104, 240]]] }),
      // 2. Comprueba cuánta tela floja hay: es lo que vas a caer.
      postura({ tronco: 0, cabeza: -20, en: [104, 70], brazoI: [[106, 76], 90], brazoD: [[106, 84], 90], piernaI: [-150, -150], piernaD: [160, 160],
        aparato: [['linea', [106, 0], [76, 40]], ['linea', [76, 40], [60, 150]], ['linea', [60, 150], 'cadera'], ['envoltura', 'cadera'], ['linea', 'cadera', [104, 240]]] }),
      // 3. Suelta con el cuerpo tenso: cae lo que mide la tela floja.
      postura({ tronco: 0, en: [104, 120], brazoI: [10, 10], brazoD: [-10, -10], piernaI: [181, 181], piernaD: [178, 178],
        aparato: [['linea', [106, 0], [104, 40]], ['linea', [104, 40], [104, 80]], ['linea', [104, 80], 'cadera'], ['envoltura', 'cadera'], ['linea', 'cadera', [104, 240]]] }),
      // 4. La tela se tensa y frena la caída: recibe el tirón con el cuerpo activo.
      postura({ tronco: 0, en: [104, 132], brazoI: [-40, -32], brazoD: [40, 32], piernaI: [-160, -160], piernaD: [165, 165],
        aparato: [['linea', [106, 0], [104, 40]], ['linea', [104, 40], [104, 80]], ['linea', [104, 80], 'cadera'], ['envoltura', 'cadera'], ['linea', 'cadera', [104, 240]]] })
    ]
  },

  'tel-spagat': {
    fotogramas: [
      // 1. De frente, en la doble llave: sentada sobre los talones, manos en las telas.
      postura({ frente: true, en: [100, 200], brazoI: [[84, 126], -90], brazoD: [[116, 126], 90], piernaI: [-50, -5, 0.3, 0.3], piernaD: [50, 5, 0.3, 0.3], profundidad: { piernaI: 60, piernaD: 60, brazoI: 10, brazoD: 10 },
        aparato: [['linea', [80, 0], 'manoI'], ['linea', 'manoI', 'pieI'], ['envoltura', 'pieI'], ['linea', 'pieI', [88, 240]],
                  ['linea', [120, 0], 'manoD'], ['linea', 'manoD', 'pieD'], ['envoltura', 'pieD'], ['linea', 'pieD', [112, 240]]] }),
      // 2. Sube las manos por las telas, con los brazos estirados.
      postura({ frente: true, en: [100, 200], brazoI: [[86, 96], -90], brazoD: [[114, 96], 90], piernaI: [-50, -5, 0.3, 0.3], piernaD: [50, 5, 0.3, 0.3], profundidad: { piernaI: 60, piernaD: 60, brazoI: 10, brazoD: 10 },
        aparato: [['linea', [80, 0], 'manoI'], ['linea', 'manoI', 'pieI'], ['envoltura', 'pieI'], ['linea', 'pieI', [88, 240]],
                  ['linea', [120, 0], 'manoD'], ['linea', 'manoD', 'pieD'], ['envoltura', 'pieD'], ['linea', 'pieD', [112, 240]]] }),
      // 3. Abre las piernas a los lados hasta el spagat, con el pecho alto.
      postura({ frente: true, en: [100, 170], brazoI: [[86, 68], -90], brazoD: [[114, 68], 90], piernaI: [-90, -90], piernaD: [90, 90], profundidad: { brazoI: 10, brazoD: 10 },
        aparato: [['linea', [80, 0], 'manoI'], ['linea', 'manoI', 'pieI'], ['envoltura', 'pieI'], ['linea', 'pieI', [26, 240]],
                  ['linea', [120, 0], 'manoD'], ['linea', 'manoD', 'pieD'], ['envoltura', 'pieD'], ['linea', 'pieD', [174, 240]]] })
    ]
  },

  'tel-spagat-frontal': {
    // De perfil: una tela delante y otra detrás, cada una hasta su pie.
    aparato: [['linea', [92, 0], 'manoD'], ['linea', 'manoD', 'pieD'], ['envoltura', 'pieD'], ['linea', 'pieD', [40, 240]],
      ['linea', [108, 0], 'manoI'], ['linea', 'manoI', 'pieI'], ['envoltura', 'pieI'], ['linea', 'pieI', [160, 240]]],
    fotogramas: [
      // 1. De frente, sentada sobre los talones en la doble llave; sube las manos por las telas.
      postura({ frente: true, en: [100, 200], brazoI: [[86, 96], -90], brazoD: [[114, 96], 90], piernaI: [-50, -5, 0.3, 0.3], piernaD: [50, 5, 0.3, 0.3], profundidad: { piernaI: 60, piernaD: 60, brazoI: 10, brazoD: 10 },
        aparato: [['linea', [80, 0], 'manoI'], ['linea', 'manoI', 'pieI'], ['envoltura', 'pieI'], ['linea', 'pieI', [88, 240]],
                  ['linea', [120, 0], 'manoD'], ['linea', 'manoD', 'pieD'], ['envoltura', 'pieD'], ['linea', 'pieD', [112, 240]]] }),
      // 2. Gira hacia una tela: la tiene delante y la otra queda detrás.
      postura({ en: [98, 186], brazoI: [[110, 84], 90], brazoD: [[94, 88], -90], piernaI: [[112, 208], 90], piernaD: [[88, 214], 90],
        aparato: [['linea', [92, 0], 'manoD'], ['linea', 'manoD', 'pieD'], ['envoltura', 'pieD'], ['linea', 'pieD', [88, 240]],
          ['linea', [108, 0], 'manoI'], ['linea', 'manoI', 'pieI'], ['envoltura', 'pieI'], ['linea', 'pieI', [112, 240]]] }),
      // 3. Una pierna delante y otra detrás hasta el spagat, con la cadera cuadrada y el pecho alto.
      postura({ en: [100, 172], tronco: 178, arco: 3, brazoI: [[116, 72], 90], brazoD: [[86, 74], -90], piernaI: [91, 91], piernaD: [-89, -89] })
    ]
  },

  'tel-paracaidas': {
    fotogramas: [
      // 1. Invertida en straddle (mirando a la izquierda), telas separadas.
      postura({ tronco: 0, en: [104, 96], brazoI: [[106, 104], 90], brazoD: [[106, 112], 90], piernaI: [236, 236], piernaD: [128, 128], aparato: TELA }),
      // 2. Cada pierna envuelve su tela por fuera y por dentro; las telas quedan entre las piernas.
      postura({ tronco: 0, en: [104, 96], brazoI: [[106, 104], 90], brazoD: [[106, 112], 90], piernaI: [184, 184], piernaD: [178, 178],
        aparato: [['linea', [106, 0], 'rodillaI'], ['envoltura', 'rodillaI'], ['linea', 'rodillaI', 'cadera'], ['envoltura', 'cadera'], ['linea', 'cadera', [104, 240]]] }),
      // 3. Las telas pasan por la espalda y luego por delante del cuerpo.
      postura({ tronco: 0, en: [104, 96], brazoI: [[106, 104], 90], brazoD: [[106, 112], 90], piernaI: [184, 184], piernaD: [178, 178],
        aparato: [['linea', [106, 0], 'rodillaI'], ['envoltura', 'rodillaI'], ['linea', 'rodillaI', 'cadera'], ['envoltura', 'cadera'], ['linea', 'cadera', 'cuello'], ['envoltura', 'cuello'], ['linea', 'cuello', [104, 240]]] }),
      // 4. Agarra las telas y rueda hacia delante, con los brazos abiertos.
      postura({ giro: 180, tronco: 180, en: [104, 140], brazoI: [130, 130], brazoD: [-130, -130], piernaI: [2, 2], piernaD: [-2, -2],
        aparato: [['linea', [106, 0], 'rodillaI'], ['envoltura', 'rodillaI'], ['linea', 'rodillaI', 'cadera'], ['envoltura', 'cadera'], ['linea', 'cadera', 'cuello'], ['envoltura', 'cuello'], ['linea', 'cuello', [104, 240]]] })
    ]
  },

  'cue-trepada': {
    suelo: true,
    fotogramas: trepada(TREPADA_FRANCESA)
  },
  'cue-trepada-rusa': {
    suelo: true,
    fotogramas: trepada(TREPADA_RUSA)
  },
  'cue-trepada-corvas': { portada: 3, fotogramas: TREPADA_CORVAS_PASOS },

  'cue-amazona': {
    fotogramas: AMAZONA_PASOS
  },

  'cue-llave-pie': {
    aparato: LLAVE_PIE,
    fotogramas: LLAVE_PIE_PASOS.slice(0, 3)
  },

  'cue-invertida': {
    suelo: true,
    aparato: CUERDA,
    fotogramas: INVERTIDA_PASOS
  },

  'cue-llave-cadera': {
    fotogramas: LLAVE_CADERA_PASOS.slice(1)
  },

  'cue-banco': {
    aparato: CUERDA_BANCO,
    fotogramas: [
      // 1. Desde la llave de cadera (cabeza abajo, mirando a la izquierda), la cuerda pasa por detrás del muslo.
      postura({ tronco: 18, en: [104, 96], brazoI: [[106, 104], 90], brazoD: [[106, 112], 90], piernaI: [-78, -12], piernaD: [145, 145] }),
      // 2. Se incorpora y se sienta sobre la envoltura, con las manos en la cuerda.
      postura({ giro: 198, tronco: 180, en: [104, 124], brazoI: [[106, 46], -90], brazoD: [[106, 60], -90], piernaI: [-84, -4], piernaD: [-94, -10] }),
      // 3. Estira una pierna y abre el brazo libre.
      postura({ tronco: 180, en: [104, 124], cabeza: 190, brazoI: [[106, 46], -90], brazoD: [150, 150], piernaI: [-92, -92], piernaD: [-70, 0] })
    ]
  },

  'cue-sirena': {
    aparato: CUERDA_CADERA,
    fotogramas: [
      // 1. Desde la llave de cadera, la pierna de arriba se dobla y engancha el empeine en la cuerda.
      postura({ tronco: 22, en: [104, 96], brazoI: [[106, 104], 90], brazoD: [[106, 112], 90], piernaI: [-78, -12], piernaD: [[106, 46], 90] }),
      // 2. La pierna de abajo se desliza hacia delante.
      postura({ tronco: 30, en: [104, 96], brazoI: [[106, 106], 90], brazoD: [[106, 114], 90], piernaI: [-100, -100], piernaD: [[106, 46], 90] }),
      // 3. Arquea abriendo el pecho.
      SIRENA_CUERDA
    ]
  },

  'cue-crucifijo': {
    fotogramas: [
      // 1. De frente: la cuerda da vueltas al brazo izquierdo hasta la axila; cuelga de él.
      postura({ frente: true, en: [104, 150], brazoI: [[80, 50], -90], brazoD: [[86, 62], 90], piernaI: [-2, -2], piernaD: [3, 3], profundidad: { brazoD: 40, piernaI: 5, piernaD: 5 },
        aparato: [['linea', [74, 0], 'manoI'], ['cuerda', 'manoI', 'codoI'], ['cuerda', 'codoI', 'hombroI'], ['linea', 'hombroI', [96, 240]]] }),
      // 2. La cuerda pasa por detrás de la espalda y envuelve el otro brazo.
      postura({ frente: true, en: [104, 150], brazoI: [-138, -142], brazoD: [138, 142], piernaI: [-2, -2], piernaD: [3, 3], profundidad: { brazoI: -10, brazoD: -10, piernaI: 5, piernaD: 5 },
        aparato: [['linea', [74, 0], 'manoI'], ['cuerda', 'manoI', 'codoI'], ['cuerda', 'codoI', 'hombroI'], ['linea', 'hombroI', 'hombroD'],
                  ['cuerda', 'hombroD', 'codoD'], ['cuerda', 'codoD', 'manoD'], ['linea', 'manoD', [150, 240]]] }),
      // 3. Brazos abiertos en cruz, escápulas activas.
      postura({ frente: true, en: [104, 154], brazoI: [-92, -92], brazoD: [92, 92], piernaI: [-2, -2], piernaD: [3, 3], profundidad: { brazoI: -8, brazoD: -8, piernaI: 6, piernaD: 6 },
        aparato: [['linea', [74, 0], 'manoI'], ['cuerda', 'manoI', 'codoI'], ['cuerda', 'codoI', 'hombroI'], ['linea', 'hombroI', 'hombroD'],
                  ['cuerda', 'hombroD', 'codoD'], ['cuerda', 'codoD', 'manoD'], ['linea', 'manoD', [158, 240]]] })
    ]
  },

  'cue-plancha': {
    fotogramas: [
      // 1. De frente, cabeza abajo: la cuerda pasa por detrás del hombro derecho y por la axila.
      postura({ frente: true, tronco: 0, en: [100, 92], brazoI: [[110, 100], -90], brazoD: [[110, 110], 90], piernaI: [182, 182], piernaD: [178, 178], profundidad: { brazoI: 30 },
        aparato: [['linea', [110, 0], 'hombroD'], ['linea', 'hombroD', [110, 240]]] }),
      // 2. El brazo derecho, pegado al cuerpo, bloquea la cuerda con el dorsal.
      postura({ frente: true, tronco: 0, en: [100, 92], brazoI: [-40, -40], brazoD: [178, 178], piernaI: [182, 182], piernaD: [178, 178], profundidad: { brazoI: -10 },
        aparato: [['linea', [110, 0], 'hombroD'], ['linea', 'hombroD', [110, 240]]] }),
      // 3. Las piernas se van hacia un lado, fuera del eje: el cuerpo, en diagonal.
      postura({ frente: true, tronco: 28, en: [90, 96], brazoI: [-30, -30], brazoD: [206, 206], piernaI: [210, 210], piernaD: [206, 206], profundidad: { brazoI: -10, piernaI: 6, piernaD: 6 },
        aparato: [['linea', [110, 0], 'hombroD'], ['linea', 'hombroD', [110, 240]]] })
    ]
  },

  'cue-caida-sirena': {
    aparato: CUERDA_CADERA,
    fotogramas: [
      // 1. Sirena montada y revisada.
      SIRENA_CUERDA,
      // 2. Se compacta, agrupada, con las manos arriba en la cuerda.
      postura({ giro: -108, tronco: 180, en: [104, 100], brazoI: [[106, 32], 90], brazoD: [[106, 46], 90], piernaI: [-140, -10], piernaD: [-132, -16] }),
      // 3. Suelta: cae y frena arqueada, con el cuerpo tenso.
      postura({ giro: 108, tronco: 72, cabeza: 30, en: [104, 150], brazoI: [20, 10], brazoD: [-10, -20], piernaI: [-105, -105], piernaD: [-150, -120] })
    ]
  },

  'cue-giro-llave-pie': {
    aparato: LLAVE_PIE,
    fotogramas: [
      // 1. De pie en la llave de pie, revisada.
      LLAVE_PIE_PASOS[3],
      // 2. Las dos manos en la cuerda y el cuerpo pegado a ella.
      postura({ en: [108, 112], brazoI: [[116, 52], 0], brazoD: [[116, 64], 0], piernaI: [2, -1], piernaD: [0, 1] }),
      // 3. Girando: el cuerpo compacto, codos y piernas cerrados.
      postura({ en: [108, 114], cabeza: 170, brazoI: [[116, 60], 0], brazoD: [[116, 70], 0], piernaI: [8, -6], piernaD: [6, -4] }),
      // 4. Frena abriendo el brazo libre y fija la mirada en un punto.
      postura({ en: [108, 112], cabeza: 165, brazoI: [[116, 52], 0], brazoD: [95, 95], piernaI: [2, -1], piernaD: [-10, -10] })
    ]
  },

  'cue-rodadas-cadera': {
    aparato: CUERDA_CADERA,
    fotogramas: RODADAS_PASOS
  },

  'cue-caida-cadera': {
    aparato: CUERDA_CADERA,
    portada: 2,
    fotogramas: [
      // 1. Envoltura de la caída montada (cabeza abajo, mirando a la izquierda).
      postura({ tronco: 18, en: [104, 80], brazoI: [[106, 88], 90], brazoD: [[106, 96], 90], piernaI: [-78, -12], piernaD: [145, 145] }),
      // 2. Se compacta: sentada y agrupada, con las manos arriba.
      postura({ giro: 198, tronco: 180, en: [104, 96], brazoI: [[106, 26], -90], brazoD: [[106, 40], -90], piernaI: [-130, -10], piernaD: [-124, -14] }),
      // 3. Suelta: la cuerda se desenrolla y el cuerpo, estirado y tenso, rueda hacia abajo.
      postura({ giro: -135, tronco: -45, en: [104, 140], brazoI: [-40, -45], brazoD: [-55, -60], piernaI: [135, 135], piernaD: [131, 131] }),
      // 4. Frena abajo con la cadera y el abdomen activos.
      postura({ giro: -63, tronco: 18, en: [104, 146], brazoI: [-25, -35], brazoD: [55, 50], piernaI: [-78, -12], piernaD: [145, 145] })
    ]
  },

  'cue-lazo-muneca': {
    aparato: LAZO,
    fotogramas: [
      // 1. De pie junto a la cuerda, comprobando el lazo.
      postura({ suelo: true, en: [97, 165], brazoI: [[104, 62], 90], brazoD: [[104, 74], 90], piernaI: [3, 0], piernaD: [-3, 0],
        aparato: [['linea', [104, 0], [104, 62]], ['lazo', [104, 62]], ['linea', [104, 62], [104, 240]]] }),
      // 2. Mano dentro del lazo, ajustado a la muñeca, agarrando la cuerda por encima.
      postura({ suelo: true, en: [97, 165], brazoI: [[104, 62], 90], brazoD: [-4, 2], piernaI: [3, 0], piernaD: [-3, 0] }),
      // 3. Colgada del lazo con el hombro activo; los pies se despegan del suelo.
      postura({ suelo: true, fijo: ['manoI', [104, 62]], brazoI: [166, 166], brazoD: [-4, 2], piernaI: [12, -40], piernaD: [6, -30] }),
      // 4. La otra mano en la cuerda para estabilizarse.
      postura({ suelo: true, fijo: ['manoI', [104, 62]], brazoI: [166, 166], brazoD: [[104, 92], 90], piernaI: [12, -40], piernaD: [6, -30] })
    ]
  },

  'cue-piruetas': {
    aparato: LAZO,
    fotogramas: [
      // 1. Colgada del lazo, con el cuerpo en línea bajo el brazo.
      postura({ fijo: ['manoI', [104, 50]], brazoI: [166, 166], brazoD: [-3, 2], piernaI: [2, 0], piernaD: [-2, 0] }),
      // 2. Impulso de cadera para empezar a girar: brazo y pierna libres abiertos.
      postura({ fijo: ['manoI', [104, 50]], brazoI: [166, 166], brazoD: [110, 100], piernaI: [2, 0], piernaD: [35, 35] }),
      // 3. Cuerpo cerrado para girar más rápido: brazo libre pegado y piernas juntas.
      postura({ fijo: ['manoI', [104, 50]], brazoI: [166, 166], brazoD: [20, 160], piernaI: [1, 0], piernaD: [-1, 0] }),
      // 4. Cuerpo abierto para frenar del todo.
      postura({ fijo: ['manoI', [104, 50]], brazoI: [166, 166], brazoD: [92, 92], piernaI: [8, 8], piernaD: [-12, -12] })
    ]
  },

  'cue-fuetes': {
    aparato: LAZO,
    fotogramas: [
      // 1. Balanceo: el cuerpo, largo, se va hacia delante colgado del lazo.
      postura({ fijo: ['manoI', [80, 40]], tronco: 212, brazoI: [212, 212], brazoD: [20, 22], piernaI: [32, 32], piernaD: [30, 30] }),
      // 2. De vuelta, las piernas se lanzan y se recogen: el latigazo.
      postura({ fijo: ['manoI', [110, 40]], tronco: 156, brazoI: [156, 156], brazoD: [-30, -20], piernaI: [80, 80], piernaD: [76, 76] }),
      // 3. Cuerpo largo y hombro activo en cada vuelta.
      postura({ fijo: ['manoI', [80, 40]], tronco: 214, brazoI: [214, 214], brazoD: [24, 26], piernaI: [34, 34], piernaD: [32, 32] }),
      // 4. El impulso se apaga hasta quedar quieta.
      postura({ fijo: ['manoI', [100, 40]], tronco: 180, brazoI: [168, 168], brazoD: [-3, 2], piernaI: [2, 0], piernaD: [-2, 0] })
    ]
  },

  'cue-mortal': {
    aparato: [['linea', [100, 0], 'manoI'], ['lazo', 'manoI'], ['linea', 'manoI', [100, 240]]],
    fotogramas: [
      // 1. Balanceo hacia delante con el cuerpo largo.
      postura({ fijo: ['manoI', [92, 44]], tronco: 205, brazoI: [205, 205], brazoD: [15, 20], piernaI: [25, 25], piernaD: [23, 23] }),
      // 2. Arriba del balanceo, agrupa las rodillas al pecho.
      postura({ giro: -75, fijo: ['manoI', [64, 84]], tronco: 280, brazoI: [280, 280], brazoD: [20, 100], piernaI: [210, 100], piernaD: [204, 96] }),
      // 3. Rota por encima del agarre con el brazo estirado.
      postura({ giro: -95, fijo: ['manoI', [100, 140]], tronco: 15, brazoI: [15, 15], brazoD: [120, 200], piernaI: [-55, 185], piernaD: [-60, 180] }),
      // 4. Abre el cuerpo para recibir y frenar el balanceo.
      postura({ giro: -125, fijo: ['manoI', [112, 44]], tronco: 140, brazoI: [140, 140], brazoD: [-60, -50], piernaI: [-40, -40], piernaD: [-38, -38] })
    ]
  },

  'cue-trepada-pinza': {
    aparato: CUERDA,
    fotogramas: [
      // 1. Colgada de la cuerda, piernas estiradas arriba, en horizontal.
      postura({ fijo: ['manoI', [112, 78]], tronco: 182, brazoI: [172, 172], brazoD: [[112, 92], -90], piernaI: [90, 90], piernaD: [88, 88] }),
      // 2. Una mano sube por encima de la otra, sin bajar las piernas.
      postura({ fijo: ['manoD', [112, 92]], tronco: 182, brazoI: [[112, 56], -90], brazoD: [174, 174], piernaI: [90, 90], piernaD: [88, 88] }),
      // 3. Tira y sube el cuerpo: mano a mano, con las piernas quietas.
      postura({ fijo: ['manoI', [112, 56]], tronco: 182, brazoI: [172, 172], brazoD: [[112, 70], -90], piernaI: [90, 90], piernaD: [88, 88] })
    ]
  },

  'cue-bandera': {
    suelo: true,
    // De frente: la cuerda a la izquierda del cuerpo.
    aparato: [['linea', [74, 0], [74, 240]]],
    fotogramas: [
      // 1. Las dos manos en la cuerda, una arriba y otra más abajo, brazos estirados.
      postura({ frente: true, fijo: ['pieI', [100, 237]], brazoI: [[74, 66], -90], brazoD: [[74, 104], 90], piernaI: [-2, -2], piernaD: [2, 2], profundidad: { brazoD: 10 } }),
      // 2. Empuja la mano de abajo hacia abajo y hacia fuera: el cuerpo se separa de la cuerda.
      postura({ frente: true, fijo: ['pieI', [116, 237]], tronco: 196, brazoI: [[74, 72], -90], brazoD: [[74, 112], 90], piernaI: [-4, -4], piernaD: [2, 2], profundidad: { brazoD: 10 } }),
      // 3. El cuerpo, de lado y en línea, sin tocar el suelo. La mano de arriba no se mueve;
      // los dos brazos estirados, y el de abajo a más de 90° del cuerpo.
      postura({ frente: true, en: [144, 152], tronco: 212, brazoI: [[74, 72], -90], brazoD: [[74, 110], -90], piernaI: [30, 30], piernaD: [36, 36], profundidad: { brazoD: 10 } })
    ]
  },

  'cue-colgada-corvas': {
    fotogramas: COLGADA_CORVAS_PASOS
  },
  'cue-colgada-pie': { ...COLGADA_PIE },

  'cue-rueda-corvas': {
    fotogramas: [
      // 1. De frente, colgada de corvas: la cuerda pasa por delante del cuerpo y alrededor de la espalda.
      postura({ frente: true, tronco: 0, en: [100, 90], brazoI: [-8, -4], brazoD: [8, 4], piernaI: [184, 184, 1, 0.3], piernaD: [176, 176, 1, 0.3], profundidad: { piernaI: -10, piernaD: -10 },
        aparato: [['linea', [100, 0], 'rodillaI'], ['cuerda', 'rodillaI', 'cadera'], ['cuerda', 'cadera', 'cuello'], ['linea', 'cuello', [100, 240]]] }),
      // 2. Una mano en la cuerda junto a las rodillas y la otra en la cola, lejos, por encima de la cabeza.
      postura({ frente: true, tronco: 0, en: [100, 90], brazoI: [[92, 70], -90], brazoD: [40, 40], piernaI: [184, 184, 1, 0.3], piernaD: [176, 176, 1, 0.3], profundidad: { piernaI: -10, piernaD: -10 },
        aparato: [['linea', [100, 0], 'rodillaI'], ['cuerda', 'rodillaI', 'cadera'], ['cuerda', 'cadera', 'cuello'], ['linea', 'cuello', 'manoD']] }),
      // 3. Suelta las piernas: el cuerpo rueda de lado, como una rueda.
      postura({ giro: -90, frente: true, tronco: 270, en: [112, 112], brazoI: [-50, -50], brazoD: [-130, -130], piernaI: [50, 50], piernaD: [130, 130], profundidad: { piernaI: 8, piernaD: 8 },
        aparato: [['linea', [100, 0], 'cadera'], ['cuerda', 'cadera', 'cuello'], ['linea', 'cuello', 'manoD']] }),
      // 4. Abajo: espalda arqueada, mirada arriba y los brazos en un crucifijo fuerte (tras la rueda, la izquierda queda a la derecha).
      postura({ giro: -90, frente: 'al reves', en: [100, 140], cabeza: 182, brazoI: [-92, -92], brazoD: [92, 92], piernaI: [3, 3], piernaD: [-3, -3], profundidad: { brazoI: -12, brazoD: -12 },
        aparato: [['linea', [100, 0], 'cuello'], ['cuerda', 'manoD', 'manoI'], ['linea', 'cuello', [100, 240]]] })
    ]
  },

  'cue-catcher': {
    aparato: CUERDA_CATCHER,
    fotogramas: CATCHER_PASOS
  },

  'cue-stag': {
    fotogramas: STAG_PASOS
  },

  'cue-caida-catcher': {
    fotogramas: [
      // 1. En el catcher, tira de la cuerda en la cadera y hace un lazo.
      postura({ tronco: 0, en: [102, 70], brazoI: [[124, 62], 90], brazoD: [[108, 172], 90], piernaI: [170, 70], piernaD: [-170, -80],
        aparato: [['linea', [106, 0], 'rodillaI'], ['linea', 'rodillaI', 'cadera'], ['linea', 'cadera', 'manoI'], ['linea', 'manoI', [106, 76]], ['linea', [106, 76], [106, 240]]] }),
      // 2. Sujeta la cuerda en la ingle y junta las rodillas.
      postura({ tronco: 0, en: [102, 70], brazoI: [[106, 76], 90], brazoD: [[108, 172], 90], piernaI: [174, 74], piernaD: [-176, -78],
        aparato: [['linea', [106, 0], 'rodillaI'], ['linea', 'rodillaI', 'cadera'], ['linea', 'cadera', [128, 54]], ['linea', [128, 54], [106, 76]], ['linea', [106, 76], [106, 240]]] }),
      // 3. Suelta las manos y cae: el lazo se recoge.
      postura({ tronco: 0, en: [104, 118], brazoI: [-30, -30], brazoD: [30, 30], piernaI: [176, 76], piernaD: [-176, -78],
        aparato: [['linea', [106, 0], 'rodillaI'], ['linea', 'rodillaI', 'cadera'], ['linea', 'cadera', [110, 112]], ['linea', [110, 112], [106, 122]], ['linea', [106, 122], [106, 240]]] }),
      // 4. Frena: cuerpo tenso y rodillas juntas.
      postura({ tronco: 0, en: [104, 126], brazoI: [-14, -10], brazoD: [14, 10], piernaI: [176, 76], piernaD: [-176, -78],
        aparato: [['linea', [106, 0], 'rodillaI'], ['linea', 'rodillaI', 'cadera'], ['linea', 'cadera', [106, 126]], ['linea', [106, 126], [106, 126]], ['linea', [106, 126], [106, 240]]] })
    ]
  },

  'cue-estrella-mar': {
    fotogramas: [
      // 1. De frente, en el catcher: la cuerda pasa por delante del cuerpo.
      postura({ frente: true, tronco: 0, en: [100, 92], brazoI: [-10, -6], brazoD: [10, 6], piernaI: [184, 120, 1, 0.5], piernaD: [176, 230, 1, 0.5], profundidad: { piernaI: -10, piernaD: -10 },
        aparato: [['linea', [100, 0], 'rodillaI'], ['cuerda', 'rodillaI', 'cadera'], ['cuerda', 'cadera', 'cuello'], ['linea', 'cuello', [100, 240]]] }),
      // 2. Brazos y piernas estirados en estrella, con el cuerpo tenso.
      postura({ frente: true, tronco: 0, en: [100, 92], brazoI: [-45, -45], brazoD: [45, 45], piernaI: [215, 215], piernaD: [145, 145], profundidad: { piernaI: 8, piernaD: 8, brazoI: -6, brazoD: -6 },
        aparato: [['linea', [100, 0], 'cadera'], ['cuerda', 'cadera', 'cuello'], ['linea', 'cuello', [100, 240]]] }),
      // 3. Suelta y rueda de lado, con la estrella marcada.
      postura({ giro: -90, frente: true, tronco: 270, en: [104, 120], brazoI: [-45, -45], brazoD: [-135, -135], piernaI: [45, 45], piernaD: [135, 135], profundidad: { piernaI: 8, piernaD: 8 },
        aparato: [['linea', [100, 0], 'cadera'], ['cuerda', 'cadera', 'cuello'], ['linea', 'cuello', [100, 240]]] }),
      // 4. La cuerda la frena: cabeza abajo, en estrella.
      postura({ giro: -270, frente: true, tronco: 0, en: [100, 140], brazoI: [-45, -45], brazoD: [45, 45], piernaI: [215, 215], piernaD: [145, 145], profundidad: { piernaI: 8, piernaD: 8, brazoI: -6, brazoD: -6 },
        aparato: [['linea', [100, 0], 'cadera'], ['cuerda', 'cadera', 'cuello'], ['linea', 'cuello', [100, 240]]] })
    ]
  },

  'cue-equilibrio-frontal': {
    fotogramas: EQUILIBRIO_FRONTAL_PASOS
  },

  'cue-back-balance': {
    aparato: CUERDA_BACK_BALANCE,
    fotogramas: BACK_BALANCE_PASOS
  },

  'tra-subida': {
    aparato: TRAPECIO(88),
    fotogramas: [
      // 1. Colgada de la barra, manos a la anchura de los hombros, empieza a tirar.
      postura({ en: [98, 168], tronco: 186, brazoI: [[100, 88], 90], brazoD: [[100, 88], 90], piernaI: [18, 18], piernaD: [14, 14] }),
      // 2. Las rodillas apuntan a la barra mientras los brazos tiran (codos doblados):
      // el cuerpo rueda hacia atrás y las piernas pasan por encima de la barra.
      postura({ giro: -130, en: [112, 88], tronco: 316, brazoI: [[100, 88], 90], brazoD: [[100, 88], 90], piernaI: [238, 168], piernaD: [234, 164] }),
      // 3. Con la cadera en la barra, los pies bajan por el otro lado y el tronco sube hasta el apoyo.
      apoyo(88, { giro: -200 })
    ]
  },

  'tra-sentada': {
    fotogramas: [
      // 1. Desde el apoyo, pasa las piernas por delante de la barra y siéntate sobre los muslos.
      postura({ en: [93, 126], tronco: 176, brazoI: [[101, 129], -90], brazoD: [[101, 129], -90], piernaI: [88, 2], piernaD: [92, 4],
        aparato: TRAPECIO(130) }),
      // 2. Agarra las cuerdas a la altura del pecho.
      SENTADA,
      // 3. Columna larga y en equilibrio.
      postura({ en: [93, 124], tronco: 182, cabeza: 184, brazoI: [[100, 94], 0], brazoD: [[100, 100], 0], piernaI: [86, 0], piernaD: [90, 2],
        aparato: TRAPECIO(130) })
    ]
  },

  'tra-colgada-rodillas': {
    aparato: TRAPECIO(92, 120),
    fotogramas: [
      // 1. Desde sentada, se echa atrás con las manos en las cuerdas hasta tener la barra en las corvas.
      postura({ fijo: ['rodillaI', [120, 90]], tronco: 200, brazoI: [[120, 58], 0], brazoD: [[120, 62], 0], piernaI: [110, 5], piernaD: [112, 7] }),
      // 2. La cadera baja y el tronco se va atrás, sin soltar las cuerdas.
      postura({ fijo: ['rodillaI', [120, 90]], tronco: 218, brazoI: [[120, 78], 0], brazoD: [[120, 82], 0], piernaI: [150, 40], piernaD: [152, 42] }),
      // 3. Con el enganche firme, cabeza abajo y brazos sueltos.
      colgadaRodillas(120, 92, { giro: -142 })
    ]
  },

  'tra-nido': {
    aparato: TRAPECIO(100),
    fotogramas: [
      // 1. Colgada de la barra con las manos, sube las piernas agrupadas: cabeza abajo.
      postura({ en: [106, 104], tronco: 0, brazoI: [[100, 100], 90], brazoD: [[100, 100], 90], piernaI: [-40, 180], piernaD: [-36, 176] }),
      // 2. Engancha los empeines en las cuerdas, por encima de las manos.
      postura({ en: [106, 108], tronco: 0, brazoI: [[100, 100], 90], brazoD: [[100, 100], 90], piernaI: [[100, 62], -90], piernaD: [[100, 66], -90], maniqui: { profundidad: PIES_EN_CUERDAS } }),
      // 3. Empuja la cadera y arquea: tripa hacia el suelo, pecho al frente, el cuerpo forma un aro con el trapecio.
      // La cadera va hacia delante (a la izquierda, adonde mira cabeza abajo), con manos y pies detrás.
      postura({ en: [45, 124], tronco: 69, cabeza: 110, arco: 8, brazoI: [[100, 100], -90], brazoD: [[100, 100], -90],
        piernaI: [[98, 74], -90], piernaD: [[96, 76], -90], maniqui: { profundidad: PIES_EN_CUERDAS } })
    ]
  },
  'tra-sirena': {
    // El trapecio, de frente, y el cuerpo de lado, a lo largo de la barra (mirando a la derecha).
    aparato: TRAPECIO_FRENTE(76),
    fotogramas: [
      // 1. Desde el nido, los dos empeines van a la misma cuerda, por encima de las manos.
      postura({ en: [86, 100], tronco: 62, cabeza: 80, brazoI: [[122, 76], 90], brazoD: [[134, 76], 90], piernaI: [[60, 50], 0], piernaD: [[60, 46], 0] }),
      // 2. Empuja la cadera y arquea: piernas estiradas y una curva continua.
      postura({ en: [80, 116], tronco: 78, cabeza: 104, arco: 8, brazoI: [[122, 76], 90], brazoD: [[134, 76], 90], piernaI: [196, 196], piernaD: [195, 195] }),
      // 3. Suelta la mano del lado de los pies y alarga el brazo hacia el suelo.
      postura({ en: [80, 116], tronco: 78, cabeza: 106, arco: 9, brazoI: [36, 40], brazoD: [[134, 76], 90], piernaI: [196, 196], piernaD: [195, 195] })
    ]
  },
  'tra-medio-angel': {
    aparato: TRAPECIO_FRENTE(76),
    fotogramas: [
      // 1. Desde la sirena, solo un pie se queda en la cuerda, en flexión.
      postura({ en: [80, 116], tronco: 78, cabeza: 104, arco: 8, brazoI: [30, 34], brazoD: [[134, 76], 90], piernaI: [215, 260], piernaD: [196, 196], flexion: { I: 20, D: 85 } }),
      // 2. La otra pierna sale y se estira hacia abajo.
      postura({ en: [80, 116], tronco: 78, cabeza: 104, arco: 8, brazoI: [30, 34], brazoD: [[134, 76], 90], piernaI: [-34, -34], piernaD: [196, 196], flexion: { I: 20, D: 85 } }),
      // 3. Alarga el brazo libre y abre el pecho.
      postura({ en: [80, 116], tronco: 80, cabeza: 112, arco: 10, brazoI: [52, 54], brazoD: [[134, 76], 90], piernaI: [-30, -30], piernaD: [196, 196], flexion: { I: 20, D: 85 } })
    ]
  },

  'tra-media-luna': {
    aparato: TRAPECIO_FRENTE(130),
    fotogramas: [
      // 1. De frente, sentada: la pierna derecha pasa por fuera de la cuerda.
      postura({ frente: true, en: [118, 128], brazoI: [[98, 129], -90], brazoD: [[140, 92], 90], piernaI: [-4, 0, 0.3, 1], piernaD: [125, 30], profundidad: { piernaD: 15 } }),
      // 2. Engancha la corva en la cuerda y deja caer el tronco hacia el otro lado, por delante de la otra cuerda.
      postura({ frente: true, tronco: 250, en: [118, 128], brazoI: [250, 250], brazoD: [242, 242], piernaI: [-30, -10, 0.6, 1], piernaD: [125, 30], profundidad: { piernaD: 15 }, maniqui: { profundidad: { tronco: 13 } } }),
      // 3. Estira la pierna libre y los brazos: el cuerpo forma una media luna.
      postura({ frente: true, tronco: 245, cabeza: 235, en: [118, 128], brazoI: [244, 244], brazoD: [236, 236], piernaI: [-52, -52], piernaD: [125, 30], profundidad: { piernaI: 10, piernaD: 15 }, maniqui: { profundidad: { tronco: 13 } } })
    ]
  },

  'tra-angel': {
    aparato: TRAPECIO_FRENTE(130),
    miraAlOtroLado: true,
    fotogramas: [
      // 1. De lado sobre la barra (mirando a la izquierda), una pierna estirada a lo largo de la barra, con el tobillo por fuera de la cuerda.
      postura({ en: [124, 126], tronco: 186, brazoI: [[104, 128], 0], brazoD: [[140, 96], 0], piernaI: [-90, -90], piernaD: [4, 0, 0.3, 1] }),
      // 2. La otra pierna se dobla, con la cuerda entre la rodilla y el cuerpo.
      postura({ en: [124, 126], tronco: 186, brazoI: [[104, 128], 0], brazoD: [[140, 96], 0], piernaI: [-90, -90], piernaD: [130, -20] }),
      // 3. Se deja caer hacia atrás, por debajo de la barra, y abre los brazos.
      postura({ giro: 171, centroGiro: 'cadera', en: [124, 126], tronco: 15, cabeza: 22, brazoI: [-60, -75], brazoD: [70, 85], piernaI: [-90, -90], piernaD: [130, -20] })
    ]
  },

  'tra-amazona': {
    // La cuerda de la derecha pasa por detrás del cuello.
    aparato: [['anclaje', [60, 10]], ['anclaje', [140, 10]], ['linea', [60, 10], [60, 130]], ['linea', [140, 10], 'cuello'],
      ['linea', 'cuello', [140, 130]], ['barra', [54, 130], [146, 130]]],
    fotogramas: [
      // 1. De frente, sentada junto a la cuerda derecha, que pasa por detrás del cuello.
      postura({ frente: true, en: [124, 128], tronco: 178, brazoI: [[108, 128], -90], brazoD: [[132, 48], 90], piernaI: [-8, -2, 0.3, 1], piernaD: [8, 2, 0.3, 1] }),
      // 2. Se inclina hacia fuera: la cuerda queda atrapada entre el cuello y el hombro.
      postura({ frente: true, en: [124, 128], tronco: 150, brazoI: [[145.5, 104], -90], brazoD: [[146.5, 58], 90], piernaI: [-80, -80], piernaD: [4, 0, 0.3, 1], profundidad: { piernaI: 10 } }),
      // 3. El brazo de abajo baja hasta la barra, al lado; el otro se suelta.
      postura({ frente: true, en: [124, 128], tronco: 140, brazoI: [-150, -160], brazoD: [[146, 130], 90], piernaI: [-80, -80], piernaD: [4, 0, 0.3, 1], profundidad: { piernaI: 10, brazoI: -15 } })
    ]
  },

  'tra-molinillo': {
    aparato: TRAPECIO(120),
    fotogramas: [
      // 1. A horcajadas sobre la barra, una pierna delante y otra detrás. Manos en las cuerdas.
      postura({ en: [100, 117], tronco: 180, brazoI: [[101, 74], 0], brazoD: [[101, 80], 0], piernaI: [36, 36], piernaD: [-36, -36] }),
      // 2. Manos en la barra, brazos estirados, piernas abiertas: la barra en la ingle.
      postura({ en: [100, 116], tronco: 178, brazoI: [[103, 121], -90], brazoD: [[103, 121], -90], piernaI: [50, 50], piernaD: [-50, -50] }),
      // 3. Se lanza hacia delante y gira alrededor de la barra, que sigue en la ingle: a media vuelta, cabeza abajo.
      postura({ giro: 180, centroGiro: 'cadera', en: [100, 124], tronco: -2, brazoI: [[97, 119], 90], brazoD: [[97, 119], 90], piernaI: [-130, -130], piernaD: [130, 130] }),
      // 4. Termina la vuelta: otra vez arriba, apoyada a horcajadas.
      postura({ giro: 180, centroGiro: 'cadera', en: [100, 116], tronco: 178, brazoI: [[103, 121], -90], brazoD: [[103, 121], -90], piernaI: [50, 50], piernaD: [-50, -50] })
    ]
  },

  'tra-plancha': {
    aparato: TRAPECIO(140),
    fotogramas: [
      // 1. Sentada, agarra cada cuerda justo por encima de la barra.
      postura({ en: [93, 136], tronco: 182, brazoI: [[100, 128], 0], brazoD: [[100, 128], 0], piernaI: [88, 2], piernaD: [92, 4] }),
      // 2. Plancha agrupada: los hombros por delante de las manos y la cadera arriba, con las rodillas al pecho.
      postura({ en: [121, 88], tronco: -82, cabeza: -88, brazoI: [[100, 128], 90], brazoD: [[100, 128], 90], piernaI: [-38, 112], piernaD: [-34, 116] }),
      // 3. Cuerpo horizontal: hombros por delante y piernas por detrás, con las manos debajo del centro.
      postura({ en: [115, 88], tronco: -90, cabeza: -92, brazoI: [[100, 128], 90], brazoD: [[100, 128], 90], piernaI: [90, 90], piernaD: [88, 88] })
    ]
  },

  'tra-colgada-tobillos': {
    aparato: TRAPECIO(60),
    fotogramas: [
      // 1. Desde el nido (con la cadera por delante de la barra), baja los pies por las cuerdas hacia la barra.
      postura({ en: [64, 108], tronco: 95, cabeza: 120, brazoI: [[100, 60], -90], brazoD: [[100, 60], -90],
        piernaI: [[99, 48], 90], piernaD: [[97, 50], 90], maniqui: { profundidad: PIES_EN_CUERDAS } }),
      // 2. La barra queda detrás de los tobillos, un pie en cada cuerda; pies en flexión y piernas estiradas.
      postura({ en: [48, 108], tronco: 88, cabeza: 115, brazoI: [[100, 60], -90], brazoD: [[100, 60], -90],
        piernaI: [[97, 58], 90], piernaD: [[95, 60], 90], maniqui: { profundidad: PIES_EN_CUERDAS } }),
      // 3. Suelta las manos y baja el tronco con control: colgada de los tobillos.
      postura({ giro: 88, fijo: ['pieI', [97, 58]], tronco: 0, brazoI: [4, 0], brazoD: [-4, 0], piernaI: [180, 180], piernaD: [182, 182], maniqui: { profundidad: { piernaI: 7, piernaD: -7 } } })
    ]
  },
  'tra-colgada-empeines': {
    aparato: TRAPECIO(48),
    fotogramas: [
      // 1. Colgada de las manos, se agrupa para subir los pies.
      postura({ en: [110, 140], tronco: 192, brazoI: [[100, 48], -90], brazoD: [[100, 48], -90], piernaI: [142, 34], piernaD: [138, 30], flexion: { I: 70, D: 70 } }),
      // 2. Los empeines enganchan la barra, entre las manos, con el cuerpo doblado por la cadera.
      postura({ en: [121, 109], tronco: 246, cabeza: 226, brazoI: [[100, 48], -90], brazoD: [[100, 48], -90], piernaI: [[99, 45], 90], piernaD: [[99, 45], 90], flexion: { I: 70, D: 70 } }),
      // 3. Suelta las manos, con la cadera hacia delante: colgada de los empeines.
      postura({ giro: -114, fijo: ['pieI', [99, 45]], tronco: 0, arco: 5, brazoI: [6, 2], brazoD: [-2, -4], piernaI: [186, 176], piernaD: [186, 176], flexion: { I: 70, D: 70 } })
    ]
  },

  'tra-caida-espalda': {
    aparato: TRAPECIO(92, 120),
    portada: 1,
    fotogramas: [
      // 1. Sentada, con las manos en las cuerdas, echa el tronco un poco atrás.
      postura({ en: [113, 88], tronco: 198, brazoI: [[120, 52], 0], brazoD: [[120, 56], 0], piernaI: [88, 2], piernaD: [92, 4] }),
      // 2. Suelta y se deja caer hacia atrás: la barra resbala hasta las corvas.
      postura({ giro: -92, fijo: ['rodillaI', [120, 90]], tronco: 290, cabeza: 300, brazoI: [300, 300], brazoD: [292, 292], piernaI: [150, 40], piernaD: [148, 38] }),
      // 3. Frena con las piernas y el abdomen: colgada de rodillas.
      colgadaRodillas(120, 92, { giro: -70 })
    ]
  },

  'tra-batidos': {
    aparato: TRAPECIO(50),
    portada: 1,
    fotogramas: [
      // 1. Colgada de la barra, hombros encajados.
      postura({ fijo: ['manoI', [100, 50]], tronco: 180, brazoI: [168, 168], brazoD: [168, 168], piernaI: [1, 0], piernaD: [-1, 0] }),
      // 2. Arco: las piernas se van hacia atrás.
      postura({ fijo: ['manoI', [100, 50]], tronco: 162, arco: 6, brazoI: [152, 152], brazoD: [152, 152], piernaI: [-30, -32], piernaD: [-32, -34] }),
      // 3. Hueco: las piernas pasan por delante.
      postura({ fijo: ['manoI', [100, 50]], tronco: 200, arco: -5, brazoI: [186, 186], brazoD: [186, 186], piernaI: [42, 42], piernaD: [40, 40] }),
      // 4. Se frena hasta quedar quieta.
      postura({ fijo: ['manoI', [100, 50]], tronco: 180, brazoI: [168, 168], brazoD: [168, 168], piernaI: [1, 0], piernaD: [-1, 0] })
    ]
  },

  'tra-vuelta-cadera': {
    aparato: TRAPECIO(128),
    portada: 1,
    fotogramas: [
      // 1. En apoyo, con la barra en la cadera y los brazos estirados.
      apoyo(128),
      // 2. Las piernas se van atrás con el cuerpo recto (y luego vuelven hacia la barra).
      postura({ en: [88, 116], tronco: 140, brazoI: [[101, 128], -90], brazoD: [[101, 128], -90], piernaI: [-36, -36], piernaD: [-40, -40] }),
      // 3. Gira hacia atrás alrededor de la barra, pegada a la cadera.
      postura({ giro: -212, en: [104, 134], tronco: 0, brazoI: [[101, 128], 90], brazoD: [[101, 128], 90], piernaI: [184, 184], piernaD: [180, 180] }),
      // 4. Otra vez en apoyo.
      apoyo(128, { giro: -155 })
    ]
  },
  'tra-vuelta-cadera-adelante': {
    aparato: TRAPECIO(110),
    fotogramas: [
      // 1. En equilibrio frontal.
      postura({ en: [98, 102], tronco: 128, cabeza: 142, arco: 6, brazoI: [172, 172], brazoD: [160, 160], piernaI: [-50, -50], piernaD: [-52, -52] }),
      // 2. Vuelca hacia delante, doblada sobre la barra, y se agarra los muslos.
      postura({ en: [100, 102], tronco: 36, cabeza: 10, arco: -4, brazoI: [[82, 119], 90], brazoD: [[84, 117], 90], piernaI: [-50, -50], piernaD: [-53, -53] }),
      // 3. Dobla las rodillas y rueda alrededor de la barra, pegada a la cadera.
      postura({ giro: 146, en: [103, 118], tronco: -110, cabeza: -134, arco: -5, brazoI: [[101, 94], -90], brazoD: [[99, 94], -90], piernaI: [-165, -262], piernaD: [-168, -265] }),
      // 4. Suelta los muslos y se abre: otra vez en equilibrio.
      postura({ giro: 122, en: [98, 102], tronco: 128, cabeza: 142, arco: 6, brazoI: [172, 172], brazoD: [160, 160], piernaI: [-50, -50], piernaD: [-52, -52] })
    ]
  },

  'tra-corvas-talones': {
    aparato: TRAPECIO(40),
    fotogramas: [
      // 1. Colgada de rodillas, balanceándose.
      postura({ fijo: ['rodillaI', [100, 38]], tronco: -18, brazoI: [-24, -20], brazoD: [-14, -10], piernaI: [162, 62], piernaD: [160, 60] }),
      // 2. Al final del balanceo, suelta las corvas: las piernas se estiran.
      postura({ fijo: ['pieI', [104, 42]], tronco: 22, brazoI: [30, 20], brazoD: [20, 14], piernaI: [196, 176], piernaD: [194, 174] }),
      // 3. La barra resbala hasta los talones, con los pies en flexión.
      postura({ fijo: ['pieI', [102, 38]], tronco: 8, brazoI: [10, 6], brazoD: [4, 2], piernaI: [186, 182], piernaD: [184, 180] }),
      // 4. Colgada de talones, tobillos firmes y cuerpo tenso.
      postura({ fijo: ['pieI', [102, 38]], tronco: 0, brazoI: [-14, -10], brazoD: [14, 10], piernaI: [181, 180], piernaD: [179, 178] })
    ]
  },

  'tra-equilibrio-frontal': {
    aparato: TRAPECIO(124),
    fotogramas: [
      // 1. En apoyo: la barra baja hasta justo debajo de los huesos de la cadera.
      apoyo(124),
      // 2. El tronco se inclina hacia delante y las piernas suben por detrás, manos aún en la barra.
      postura({ en: [98, 116], tronco: 112, cabeza: 106, brazoI: [[103, 124], -90], brazoD: [[103, 124], -90], piernaI: [-68, -68], piernaD: [-70, -70] }),
      // 3. En equilibrio: suelta las manos, pecho alto y brazos abiertos.
      postura({ en: [98, 116], tronco: 128, cabeza: 142, arco: 6, brazoI: [172, 172], brazoD: [160, 160], piernaI: [-50, -50], piernaD: [-52, -52] })
    ]
  },
  'tra-catcher': {
    aparato: TRAPECIO(96),
    fotogramas: [
      // 1. En equilibrio frontal, con el cuerpo largo.
      postura({ en: [98, 88], tronco: 128, cabeza: 142, arco: 6, brazoI: [172, 172], brazoD: [160, 160], piernaI: [-50, -50], piernaD: [-52, -52] }),
      // 2. Cae hacia delante, alargándose, y las piernas estiradas se van abriendo.
      postura({ en: [103, 92], tronco: 62, cabeza: 66, brazoI: [64, 64], brazoD: [58, 58], piernaI: [240, 240], piernaD: [238, 238], profundidad: { piernaI: 18, piernaD: -18 } }),
      // 3. Las piernas, aún estiradas, llegan a las cuerdas.
      postura({ en: [108, 104], tronco: 14, brazoI: [16, 16], brazoD: [10, 10], piernaI: [196, 196], piernaD: [194, 194], profundidad: { piernaI: 30, piernaD: -30 } }),
      // 4. Dobla las rodillas: la barra por delante de los muslos y las cuerdas por dentro de las rodillas.
      postura({ en: [109, 112], tronco: 0, brazoI: [6, 2], brazoD: [-4, 0], piernaI: [192, 96], piernaD: [190, 94], profundidad: { piernaI: 34, piernaD: -34 } })
    ]
  },

  'tra-equilibrio-sentada': {
    aparato: TRAPECIO(130),
    fotogramas: [
      // 1. Sentada, se echa un poco atrás hasta la base de la pelvis.
      postura({ en: [95, 126], tronco: 196, brazoI: [[100, 96], 0], brazoD: [[100, 102], 0], piernaI: [92, 4], piernaD: [96, 6] }),
      // 2. Rodillas arriba y abdomen apretado.
      postura({ en: [95, 126], tronco: 204, brazoI: [[100, 98], 0], brazoD: [[100, 104], 0], piernaI: [140, 20], piernaD: [136, 16] }),
      // 3. Manos sueltas y piernas estiradas: la V en equilibrio.
      postura({ en: [95, 126], tronco: 210, cabeza: 196, brazoI: [150, 150], brazoD: [140, 140], piernaI: [132, 132], piernaD: [128, 128], maniqui: { agarran: '' } })
    ]
  },

  'tra-equilibrio-espalda': {
    aparato: TRAPECIO(120),
    fotogramas: [
      // 1. Sentada, desliza la cadera hacia delante: la barra queda bajo el coxis.
      postura({ en: [105, 115], tronco: 200, brazoI: [[100, 84], 0], brazoD: [[100, 90], 0], piernaI: [94, 6], piernaD: [98, 8] }),
      // 2. Se echa atrás con el cuerpo largo, piernas arriba y manos aún en las cuerdas.
      postura({ giro: -100, en: [106, 114], tronco: 300, cabeza: 300, brazoI: [[100, 112], 90], brazoD: [[100, 116], 90], piernaI: [112, 112], piernaD: [108, 108] }),
      // 3. En equilibrio: suelta las manos y deja caer los brazos hacia el suelo.
      postura({ en: [106, 114], tronco: 312, cabeza: 335, arco: 7, brazoI: [356, 356], brazoD: [6, 6], piernaI: [118, 118], piernaD: [114, 114] })
    ]
  },

  'tra-voltereta-atras': {
    aparato: TRAPECIO(170),
    fotogramas: [
      // 1. Sentada, con las manos bien arriba en las cuerdas y los brazos estirados.
      postura({ en: [93, 166], tronco: 182, brazoI: [[100, 70], -90], brazoD: [[100, 76], -90], piernaI: [88, 2], piernaD: [92, 4] }),
      // 2. Sube las piernas y rueda atrás: cabeza abajo, en carpa, colgada de las manos.
      // Brazos a 204 para que, al rodar, las manos sigan en las cuerdas y la cadera pase por delante.
      postura({ giro: -180, fijo: ['manoI', [100, 70]], tronco: 0, brazoI: [204, 204], brazoD: [202, 202], piernaI: [224, 224], piernaD: [220, 220] }),
      // 3. Las puntas de los pies llegan a la barra: de pie, doblada por la cadera.
      postura({ giro: -20, fijo: ['pieI', [100, 165]], tronco: 22, cabeza: 10, brazoI: [[100, 104], -90], brazoD: [[100, 108], -90], piernaI: [0, 0], piernaD: [2, 2] }),
      // 4. Se desenrolla hasta quedar de pie en la barra, con las manos en las cuerdas.
      postura({ giro: -160, fijo: ['pieI', [100, 165]], tronco: 180, brazoI: [[100, 72], -90], brazoD: [[100, 76], -90], piernaI: [0, 0], piernaD: [2, 2] })
    ]
  },

  'tra-voltereta-adelante': {
    aparato: TRAPECIO(170),
    fotogramas: [
      // 1. De pie en la barra, se dobla por la cadera hasta quedar en carpa.
      postura({ fijo: ['pieI', [100, 165]], tronco: 22, cabeza: 10, brazoI: [[100, 104], -90], brazoD: [[100, 108], -90], piernaI: [0, 0], piernaD: [2, 2] }),
      // 2. Los pies dejan la barra y rueda hacia delante: cabeza abajo, colgada de las manos.
      postura({ giro: 20, fijo: ['manoI', [100, 158]], tronco: 0, brazoI: [160, 160], brazoD: [162, 162], piernaI: [140, 140], piernaD: [144, 144] }),
      // 3. Tira con los brazos y llega sentada a la barra.
      postura({ giro: 180, en: [93, 166], tronco: 182, brazoI: [[100, 120], 90], brazoD: [[100, 126], 90], piernaI: [88, 2], piernaD: [92, 4] })
    ]
  },

  'tra-equilibrio-rodillas': {
    aparato: TRAPECIO(170),
    fotogramas: [
      // 1. De rodillas en la barra, con la barra bajo la tibia y las manos en las cuerdas.
      postura({ fijo: ['rodillaI', [101, 164]], tronco: 180, brazoI: [[100, 96], -90], brazoD: [[100, 100], -90], piernaI: [2, -100], piernaD: [0, -102] }),
      // 2. Lleva la cadera atrás hasta encontrar el equilibrio.
      postura({ fijo: ['rodillaI', [101, 164]], tronco: 166, brazoI: [[100, 104], -90], brazoD: [[100, 108], -90], piernaI: [-28, -100], piernaD: [-30, -102] }),
      // 3. Suelta las manos y estira los brazos al frente.
      postura({ fijo: ['rodillaI', [101, 164]], tronco: 162, cabeza: 165, brazoI: [100, 100], brazoD: [96, 96], piernaI: [-30, -100], piernaD: [-32, -102] })
    ]
  },

  'tra-skinners': {
    aparato: TRAPECIO(100),
    portada: 1,
    fotogramas: [
      // 1. Colgada de rodillas (mirando a la izquierda), se dobla hacia la barra y agarra las cuerdas.
      postura({ fijo: ['rodillaI', [100, 98]], tronco: 240, cabeza: 230, brazoI: [[100, 104], 90], brazoD: [[100, 108], 90], piernaI: [180, 80], piernaD: [178, 78] }),
      // 2. Tira y rueda agrupada alrededor de la barra, sin soltar las corvas.
      postura({ giro: 40, fijo: ['rodillaI', [100, 98]], tronco: 196, cabeza: 186, brazoI: [[100, 82], 0], brazoD: [[100, 86], 0], piernaI: [110, 40], piernaD: [108, 38] }),
      // 3. Sentada en la barra.
      postura({ giro: 20, en: [93, 96], tronco: 182, brazoI: [[100, 68], 0], brazoD: [[100, 74], 0], piernaI: [88, 2], piernaD: [92, 4] })
    ]
  },

  // ---------- Trapecio: figuras de la «Méthodologie trapézoïdale» ----------

  'tra-subida-corvas': {
    aparato: TRAPECIO(92),
    portada: 4,
    fotogramas: [
      // 1. Colgada de las manos, con las piernas estiradas en L.
      colgadaL(100, 92),
      // 2. Agrupa y rueda hacia atrás: cabeza abajo, con la cadera junto a la barra (ahora mira a la izquierda).
      invertidaAgrupada(100, 92, { giro: -180 }),
      // 3. Muslos por encima de la barra y rodillas dobladas: la barra en las corvas, aún con las manos en ella.
      postura({ fijo: ['rodillaI', [100, 90]], tronco: -118, cabeza: -128, brazoI: [[98, 93], 90], brazoD: [[98, 93], 90], piernaI: [180, 80], piernaD: [178, 78] }),
      // 4. Suelta las manos: colgada de rodillas.
      colgadaRodillas(100, 92),
      // 5. Se enrolla hacia arriba por delante hasta agarrar las cuerdas.
      postura({ giro: 130, fijo: ['rodillaI', [100, 90]], tronco: -130, cabeza: -145, brazoI: [[100, 60], 0], brazoD: [[100, 66], 0], piernaI: [180, 70], piernaD: [178, 68] }),
      // 6. Tira de las cuerdas y pasa la cadera por encima de la barra: sentada (otra vez mirando a la derecha).
      sentadaEn(100, 92, { giro: 48 })
    ]
  },

  'tra-straddle': {
    // De frente y ya cabeza abajo: la vuelta desde la colgada no se puede dibujar de frente sin que parezca una rueda.
    aparato: TRAPECIO_FRENTE(100),
    fotogramas: [
      // 1. Cabeza abajo, con la cadera junto a la barra y las piernas juntas hacia el techo.
      postura({ frente: true, tronco: 0, en: [100, 102], brazoI: [[82, 100], 90], brazoD: [[118, 100], -90],
        piernaI: [-177, -177], piernaD: [177, 177], maniqui: DETRAS }),
      // 2. Abre las piernas por fuera de los brazos y las estira hacia el techo, en V.
      postura({ frente: true, tronco: 0, en: [100, 102], brazoI: [[82, 100], 90], brazoD: [[118, 100], -90],
        piernaI: [-152, -152], piernaD: [152, 152], profundidad: { piernaI: 10, piernaD: 10 }, maniqui: DETRAS }),
      // 3. Las baja abiertas hasta la horizontal, a la altura de la barra.
      postura({ frente: true, tronco: 0, en: [100, 102], brazoI: [[82, 100], 90], brazoD: [[118, 100], -90],
        piernaI: [-100, -100], piernaD: [100, 100], profundidad: { piernaI: 12, piernaD: 12 }, maniqui: DETRAS })
    ]
  },
  'tra-spagat': {
    aparato: TRAPECIO(104),
    fotogramas: [
      // 1. Cabeza abajo, con la cadera junto a la barra y las piernas juntas hacia el techo.
      postura({ en: [104, 108], tronco: 0, brazoI: [[100, 104], 90], brazoD: [[100, 104], 90], piernaI: [183, 183], piernaD: [180, 180] }),
      // 2. Abre las piernas, una por cada lado de la barra.
      postura({ en: [101, 112], tronco: 0, brazoI: [[100, 104], 90], brazoD: [[100, 104], 90], piernaI: [218, 218], piernaD: [142, 142] }),
      // 3. Spagat, sin soltar las manos.
      postura({ en: [100, 113], tronco: 0, brazoI: [[100, 104], 90], brazoD: [[100, 104], 90], piernaI: [264, 264], piernaD: [96, 96] })
    ]
  },

  'tra-una-corva': {
    aparato: TRAPECIO(92, 120),
    fotogramas: [
      // 1. Colgada de rodillas, con las corvas bien cerradas: talones hacia los glúteos.
      colgadaRodillas(120, 92, { piernaI: [180, 58], piernaD: [178, 56] }),
      // 2. Desengancha la pierna de atrás y la estira hacia el techo; la otra sigue cerrada.
      colgadaRodillas(120, 92, { tronco: 4, piernaI: [180, 58], piernaD: [186, 186] }),
      // 3. Abre los brazos y alarga el cuerpo hacia el suelo.
      colgadaRodillas(120, 92, { tronco: 4, brazoI: [-40, -40], brazoD: [36, 36], piernaI: [180, 58], piernaD: [186, 186] })
    ]
  },

  'tra-de-pie': {
    aparato: TRAPECIO(196),
    fotogramas: [
      // 1. Sentada, con las manos altas en las cuerdas.
      sentadaEn(100, 196, { brazoI: [[100, 100], 0], brazoD: [[100, 106], 0] }),
      // 2. Sin mover las manos, tira de las cuerdas y apoya los pies en la barra: en cuclillas.
      postura({ fijo: ['pieI', [101, 190]], tronco: 160, cabeza: 170, brazoI: [[101, 100], 0], brazoD: [[101, 106], 0], piernaI: [106, -14], piernaD: [102, -18] }),
      // 3. De pie, con las manos a la altura de los hombros (los pies no se mueven de la barra).
      postura({ centroGiro: 'pieI', fijo: ['pieI', [101, 190]], tronco: 180, brazoI: [[101, 76], 0], brazoD: [[101, 82], 0], piernaI: [1, 0], piernaD: [-1, 0] }),
      // 4. Equilibrio de pie: suelta una mano y abre el brazo.
      postura({ fijo: ['pieI', [101, 190]], tronco: 180, brazoI: [[101, 76], 0], brazoD: [-128, -128], piernaI: [1, 0], piernaD: [-1, 0] })
    ]
  },

  'tra-cruz-espalda': {
    // De frente, de pie en la barra. Al dar media vuelta con la barra, las cuerdas se cruzan a la espalda.
    fotogramas: [
      // 1. De pie, cada mano en su cuerda a la altura de los hombros.
      postura({ frente: true, fijo: ['pieI', [88, 200]], brazoI: [[61, 80], 0], brazoD: [[139, 80], 0], piernaI: [-8, -8], piernaD: [8, 8],
        aparato: TRAPECIO_FRENTE(206) }),
      // 2. Media vuelta con la barra: las cuerdas se cruzan en X a su espalda. Manos altas en las cuerdas.
      postura({ frente: true, fijo: ['pieI', [88, 200]], brazoI: [[73, 40], -90], brazoD: [[127, 40], 90], piernaI: [-8, -8], piernaD: [8, 8],
        aparato: TRAPECIO_CRUZADO(206) }),
      // 3. El cruce queda a media espalda, una cuerda bajo cada axila; agarra las cuerdas junto a los hombros.
      postura({ frente: true, fijo: ['pieI', [88, 200]], brazoI: [[84, 66], -90], brazoD: [[116, 66], 90], piernaI: [-8, -8], piernaD: [8, 8],
        profundidad: { tronco: 8 }, aparato: TRAPECIO_CRUZADO(206) }),
      // 4. Empuja la barra atrás, se inclina adelante sobre el cruce y abre los brazos.
      postura({ frente: true, fijo: ['pieI', [88, 200]], brazoI: [-100, -104], brazoD: [100, 104], piernaI: [-8, -8], piernaD: [8, 8],
        profundidad: { tronco: 22, piernaI: -10, piernaD: -10, brazoI: -10, brazoD: -10 }, aparato: TRAPECIO_CRUZADO(206) })
    ]
  },

  'tra-estrella': {
    aparato: TRAPECIO_FRENTE(206),
    fotogramas: [
      // 1. De pie en la barra, manos altas en las cuerdas.
      postura({ frente: true, fijo: ['pieI', [92, 200]], brazoI: [[61, 32], -90], brazoD: [[139, 32], 90], piernaI: [-4, -4], piernaD: [4, 4] }),
      // 2. Pisa la cuerda de la izquierda con el arco del pie, a la altura de la rodilla.
      postura({ frente: true, fijo: ['pieD', [108, 200]], brazoI: [[61, 32], -90], brazoD: [[139, 32], 90], piernaI: [[61, 158], 180], piernaD: [4, 4] }),
      // 3. Pisa la otra: brazos y piernas en X, empujando las cuerdas hacia fuera.
      postura({ frente: true, en: [100, 116], brazoI: [[61, 26], -90], brazoD: [[139, 26], 90], piernaI: [[61, 176], -90], piernaD: [[139, 176], 90] })
    ]
  },

  'tra-pino': {
    // De frente y ya con la cadera arriba: la entrada está por completar, y así se ve cada pie en su cuerda.
    aparato: TRAPECIO_FRENTE(206),
    fotogramas: [
      // 1. Las manos en la barra, los brazos estirados y la cadera encima, con las piernas dobladas hacia el pecho.
      pinoTrapecio({ piernaI: [-50, 178, .55, .95], piernaD: [50, -178, .55, .95] }),
      // 2. Abre las piernas: un pie en cada cuerda, con las rodillas aún un poco dobladas.
      pinoTrapecio({ piernaI: [[61, 52], -90], piernaD: [[139, 52], 90] }),
      // 3. Empuja la barra y estira las piernas, con los pies en las cuerdas.
      pinoTrapecio({ piernaI: [[61, 42], -90], piernaD: [[139, 42], 90] })
    ]
  },

  'tra-plancha-facial': {
    aparato: TRAPECIO(60),
    fotogramas: [
      // 1. Colgada de la barra, quieta.
      colgadaManos(100, 60),
      // 2. Agrupada, con la espalda horizontal y boca arriba.
      postura({ fijo: ['manoI', [100, 60]], tronco: -90, cabeza: -96, brazoI: [140, 140], brazoD: [140, 140], piernaI: [-150, 84], piernaD: [-146, 88] }),
      // 3. Piernas estiradas: el cuerpo recto y horizontal, boca arriba.
      postura({ fijo: ['manoI', [100, 60]], tronco: -90, cabeza: -94, brazoI: [140, 140], brazoD: [140, 140], piernaI: [90, 90], piernaD: [88, 88] })
    ]
  },

  'tra-plancha-dorsal': {
    aparato: TRAPECIO(60),
    fotogramas: [
      // 1. Colgada de la barra, quieta.
      colgadaManos(100, 60),
      // 2. Agrupa y rueda hacia atrás: cabeza abajo, con la cadera junto a la barra.
      invertidaAgrupada(100, 60, { giro: -180 }),
      // 3. Sigue girando hacia atrás y baja hasta la horizontal, boca abajo: cabeza a la derecha, pies a la izquierda.
      postura({ giro: -90, fijo: ['manoI', [100, 60]], tronco: 90, cabeza: 94, brazoI: [-146, -146], brazoD: [-146, -146], piernaI: [-90, -90], piernaD: [-92, -92] })
    ]
  },

  'tra-bajada-atras': {
    aparato: TRAPECIO(62),
    alto: 270,
    portada: 1,
    fotogramas: [
      // 1. Sentada con las piernas estiradas al frente y las manos en la barra, junto a la cadera.
      postura({ en: [95, 57], tronco: 180, brazoI: [[100, 62], -90], brazoD: [[100, 62], -90], piernaI: [88, 88], piernaD: [90, 90] }),
      // 2. Rueda hacia atrás sin soltar la barra: cabeza abajo y agrupada.
      invertidaAgrupada(100, 62, { giro: -180 }),
      // 3. Baja las piernas por delante hasta la L (otra vez mirando a la derecha).
      colgadaL(100, 62, { giro: 194 }),
      // 4. Colgada, quieta, lista para soltar.
      colgadaManos(100, 62)
    ]
  },

  'tra-bajada-delante': {
    aparato: TRAPECIO(62),
    alto: 270,
    portada: 1,
    fotogramas: [
      // 1. En apoyo, con la barra en los muslos.
      apoyo(62),
      // 2. Dobla la cadera sobre la barra y rueda hacia delante: tronco colgando por delante, piernas por detrás.
      postura({ giro: 145, en: [99, 56], tronco: 12, cabeza: 6, brazoI: [[101, 62], 90], brazoD: [[101, 62], 90], piernaI: [-16, -16], piernaD: [-20, -20] }),
      // 3. Sigue rodando con las manos en la barra: la cadera pasa por debajo y las piernas quedan delante, en L.
      colgadaL(100, 62, { giro: 194 }),
      // 4. Colgada, quieta, lista para soltar.
      colgadaManos(100, 62)
    ]
  },

  'aro-subida-straddle': {
    alto: 280,
    suelo: true,
    portada: 1,
    aparato: ARO(66, 86),
    fotogramas: [
      // 1. De pie debajo del aro, con las manos juntas en el centro de la barra de abajo.
      postura({ en: [83, 165], brazoI: [[86, 66], 0], brazoD: [[86, 66], 0], piernaI: [3, 0], piernaD: [-3, 0] }),
      // 2. Cabeza abajo en straddle, una pierna por fuera de cada mano (ahora mira a la izquierda).
      postura({ giro: -180, en: [88, 72], tronco: 0, brazoI: [[86, 66], 90], brazoD: [[86, 66], 90], piernaI: [-125, -125, .55], piernaD: [-125, -125, .55] }),
      // 3. Las piernas por encima de la barra, dobladas: la barra en las corvas, aún con las manos en ella.
      postura({ fijo: ['rodillaI', [86, 64]], tronco: -118, cabeza: -128, brazoI: [[86, 66], 90], brazoD: [[86, 66], 90], piernaI: [180, 80], piernaD: [178, 78] }),
      // 4. Las manos suben por los lados del aro, por fuera, hasta media altura.
      postura({ fijo: ['rodillaI', [86, 64]], tronco: -130, cabeza: -145, brazoI: enAro(43, 66, 0, 86), brazoD: enAro(45, 66, 0, 86), piernaI: [180, 75], piernaD: [178, 73] }),
      // 5. Estira las piernas: la pelvis abajo y los pies arriba.
      postura({ fijo: ['rodillaI', [86, 63]], tronco: 196, cabeza: 190, brazoI: enAro(43, 66, 0, 86), brazoD: enAro(45, 66, 0, 86), piernaI: [122, 122], piernaD: [120, 120] }),
      // 6. Empuja las piernas contra la barra y sube la pelvis: sentada (otra vez mirando a la derecha).
      sentadaAro(66, {}, 86)
    ]
  },
  'aro-corvas': {
    aparato: ARO(92, 120),
    fotogramas: [
      // 1. Desde sentada, se echa atrás con una mano a cada lado del aro hasta tener la barra en las corvas.
      postura({ fijo: ['rodillaI', [120, 90]], tronco: 192, brazoI: enAro(56, 92, 0, 120), brazoD: enAro(60, 92, 0, 120), piernaI: [108, 5], piernaD: [110, 7] }),
      // 2. Baja el tronco, con las manos deslizando por los lados.
      postura({ fijo: ['rodillaI', [120, 90]], tronco: 218, brazoI: enAro(76, 92, 0, 120), brazoD: enAro(80, 92, 0, 120), piernaI: [150, 40], piernaD: [152, 42] }),
      // 3. Con el enganche firme, cabeza abajo y brazos sueltos.
      colgadaRodillas(120, 92, { giro: -142, aparato: ARO(92, 120) })
    ]
  },
  'aro-nido': {
    aparato: ARO(100),
    fotogramas: [
      // 1. Colgada de la barra con las manos, sube las piernas agrupadas: cabeza abajo.
      postura({ en: [106, 104], tronco: 0, brazoI: [[100, 100], 90], brazoD: [[100, 100], 90], piernaI: [-40, 180], piernaD: [-36, 176] }),
      // 2. Un pie a cada lado del aro, por fuera de las manos.
      postura({ en: [106, 105], tronco: 0, brazoI: [[100, 100], 90], brazoD: [[100, 100], 90], piernaI: pieEnAro(89, 100, -90), piernaD: pieEnAro(91, 100, -90) }),
      // 3. Brazos y piernas estirados y espalda arqueada, tripa hacia el suelo: la cadera va hacia delante
      // (a la izquierda, adonde mira cabeza abajo), con manos y pies detrás.
      postura({ en: [47, 127], tronco: 62, cabeza: 105, arco: 8, brazoI: [[100, 100], -90], brazoD: [[100, 100], -90],
        piernaI: pieEnAro(89, 100, -90), piernaD: pieEnAro(91, 100, -90) })
    ]
  },
  'aro-vela': {
    // El aro, de frente, y el cuerpo, de perfil (cabeza abajo, mira a la izquierda): así cada pierna va
    // por una cara del aro. Las piernas van hacia la espalda, y los tobillos se cruzan en su lateral.
    aparato: ARO_FRENTE(104),
    fotogramas: [
      // 1. Cabeza abajo, colgada de las manos, con una pierna por cada cara del aro.
      postura({ en: [110, 116], tronco: -22, cabeza: -10, brazoI: [[97, 104], -90], brazoD: [[100, 104], -90], piernaI: [-125, 172], piernaD: [172, 165] }),
      // 2. La cadera, junto a la barra, y los tobillos cruzados alrededor del lateral del aro.
      postura({ en: [107, 110], tronco: -22, cabeza: -10, brazoI: [[95, 104], -90], brazoD: [[98, 104], -90], piernaI: [[144.6, 59.6], -90], piernaD: [[145.6, 60.4], -90] }),
      // 3. Piernas estiradas: el cuerpo, en línea, aún con las manos en la barra.
      postura({ en: [99, 114], tronco: -28, cabeza: -18, brazoI: [[93, 103.4], -90], brazoD: [[96, 103.8], -90], piernaI: [140, 140], piernaD: [139, 139] }),
      // 4. Suelta las manos y arquea la espalda.
      postura({ en: [98, 113], tronco: 4, cabeza: 26, arco: 9, brazoI: [42, 52], brazoD: [30, 44], piernaI: [140, 140], piernaD: [139, 139] })
    ]
  },
  'aro-sirena': {
    fotogramas: [
      // 1. De frente, sentada, con las dos manos al mismo lado del aro: la de arriba es la del lado contrario.
      postura({ frente: true, en: [108, 134], tronco: 180, brazoI: [[68, 108], 0], brazoD: [[77, 70], 0], piernaI: [-6, -2, .3, 1], piernaD: [6, 2, .3, 1], aparato: ARO_FRENTE(140, 108) }),
      // 2. Se inclina de lado hasta estirar los brazos: el peso pasa al muslo de abajo.
      postura({ frente: true, en: [106, 134], tronco: 252, cabeza: 240, brazoI: [[68, 108], 0, 7], brazoD: [[77.3, 70], -90, 5], piernaI: [78, 86, .9, 1], piernaD: [76, 84, .9, 1], aparato: ARO(140, 108, -10) }),
      // 3. Suelta la mano de abajo y alarga el brazo, con las piernas juntas.
      postura({ frente: true, en: [106, 134], tronco: 256, cabeza: 242, brazoI: [-65, -65], brazoD: [[78.4, 70], -90, 11], piernaI: [93, 91], piernaD: [91, 89], profundidad: { brazoI: 12 }, aparato: ARO(140, 108, -20) })
    ]
  },
  'aro-gacela': {
    miraAlOtroLado: true,
    fotogramas: [
      // 1. Sentada de lado (mirando a la izquierda), con las piernas a lo largo del aro y una mano a cada lado.
      postura({ en: [112, 123], tronco: 184, brazoI: [[63, 68], 0], brazoD: [[137.5, 70], 0], piernaI: [-93, -93], piernaD: [-95, -95], aparato: ARO_FRENTE(130) }),
      // 2. Dobla una pierna hacia el pecho y se echa atrás, pasando las manos por el aro.
      postura({ en: [106, 124], tronco: 138, cabeza: 146, brazoI: [[133, 62], 0], brazoD: [[137.5, 70], 0], piernaI: [172, -20], piernaD: [-92, -92], aparato: ARO(130, 100, -8) }),
      // 3. El sacro, centrado en la barra; la corva de la pierna doblada, en el lateral, con el pie por dentro.
      postura({ en: [104, 120], tronco: 108, cabeza: 116, brazoI: [[139, 76], 90], brazoD: [[140, 82], 90], piernaI: [108, -124], piernaD: [-91, -91], aparato: ARO(130, 100, -12) }),
      // 4. Dobla la otra pierna por encima del otro lado del aro y baja el tronco, con una mano aún en el aro.
      postura({ centroGiro: 'cadera', en: [104, 120], tronco: 62, cabeza: 56, brazoI: [30, 20], brazoD: [[138, 106], 90], piernaI: [108, -124], piernaD: [-98, 18], aparato: ARO(130, 100, -18) }),
      // 5. Suelta las manos y cuelga.
      postura({ centroGiro: 'cadera', en: [104, 120], tronco: 20, cabeza: 26, brazoI: [-30, -35], brazoD: [35, 45], piernaI: [108, -124], piernaD: [-98, 18], aparato: ARO(130, 100, -18) })
    ]
  },
  'aro-amazona': {
    aparato: ARO(130, 100, 0),
    fotogramas: [
      // 1. De frente, sentada, con una mano arriba a un lado y la otra abajo en el contrario.
      postura({ frente: true, en: [100, 124], tronco: 180, brazoI: [[66, 63.5], -90], brazoD: [[137.3, 107], 90], piernaI: [-8, -2, .3, 1], piernaD: [8, 2, .3, 1], aparato: ARO_FRENTE(130) }),
      // 2. Se desliza por delante de la barra: el aro, detrás de la espalda y debajo de una axila.
      postura({ frente: true, en: [106, 136], tronco: 208, cabeza: 200, brazoI: [[66, 63.5], -90], brazoD: [[137.3, 107], 90], piernaI: [2, 2, .8, 1], piernaD: [8, 6, .8, 1], aparato: ARO(130, 100, 8), maniqui: { mueve: [0, 0, 8] } }),
      // 3. Estira el brazo de la axila; el otro sigue agarrado, y las piernas cuelgan.
      postura({ frente: true, en: [114, 142], tronco: 222, cabeza: 228, brazoI: [-75, -75], brazoD: [[136.2, 107], 90, 12], piernaI: [-2, -3], piernaD: [3, 1], profundidad: { tronco: -8, brazoI: 8 }, aparato: ARO(130, 100, 15), maniqui: { mueve: [0, 0, 13] } })
    ]
  },
  'aro-molinillo': {
    aparato: ARO(120),
    fotogramas: [
      // 1. A horcajadas sobre la barra, con el aro entre las piernas y las manos a los lados.
      postura({ en: [100, 117], tronco: 180, brazoI: enAro(74, 120, 0), brazoD: enAro(78, 120, 0), piernaI: [36, 36], piernaD: [-36, -36] }),
      // 2. Una mano a cada lado de la cadera, donde el aro empieza a subir, y piernas abiertas: la barra en la ingle.
      postura({ en: [100, 116], tronco: 178, brazoI: enAro(112, 120, -90), brazoD: enAro(112, 120, -90), piernaI: [50, 50], piernaD: [-50, -50] }),
      // 3. Se lanza hacia delante y gira alrededor de la barra: a media vuelta, cabeza abajo.
      postura({ giro: 180, centroGiro: 'cadera', en: [100, 124], tronco: -2, brazoI: enAro(112, 120, 90), brazoD: enAro(112, 120, 90), piernaI: [-130, -130], piernaD: [130, 130] }),
      // 4. Termina la vuelta, otra vez arriba y a horcajadas.
      postura({ giro: 180, centroGiro: 'cadera', en: [100, 116], tronco: 178, brazoI: enAro(112, 120, -90), brazoD: enAro(112, 120, -90), piernaI: [50, 50], piernaD: [-50, -50] })
    ]
  },
  'aro-equilibrio-frontal': {
    aparato: ARO(124),
    fotogramas: [
      // 1. En apoyo, con las manos en la barra de abajo y la barra en el pliegue de la cadera.
      apoyo(124, { aparato: ARO(124) }),
      // 2. El pecho se alarga hacia delante y las piernas hacia atrás, a la vez.
      postura({ en: [98, 116], tronco: 130, cabeza: 136, arco: 4, brazoI: [[101, 124], -90], brazoD: [[101, 124], -90], piernaI: [-58, -58], piernaD: [-60, -60] }),
      // 3. En equilibrio: suelta las manos y abre los brazos en cruz, con el pecho alto.
      postura({ en: [98, 116], tronco: 134, cabeza: 152, arco: 8, brazoI: [88, 84, .4], brazoD: [80, 76, .4], piernaI: [-58, -58], piernaD: [-60, -60] })
    ]
  },
  'aro-equilibrio-espalda': {
    aparato: ARO(120),
    fotogramas: [
      // 1. Sentada, desliza la cadera hacia delante, con una mano a cada lado del aro.
      postura({ en: [106, 115], tronco: 200, brazoI: enAro(85, 120, 0), brazoD: enAro(87, 120, 0), piernaI: [94, 6], piernaD: [98, 8] }),
      // 2. Baja el tronco por detrás, sin soltar, hasta tener la barra en la zona lumbar.
      postura({ en: [113, 114], tronco: 262, cabeza: 250, brazoI: enAro(85, 120, 180), brazoD: enAro(87, 120, 180), piernaI: [92, 40], piernaD: [96, 42] }),
      // 3. En equilibrio: piernas estiradas y juntas, a la altura de la barra, y el tronco, colgando por detrás.
      postura({ en: [112, 113], tronco: 304, cabeza: 312, arco: 9, brazoI: [-52, -48], brazoD: [-12, -6], piernaI: [92, 92], piernaD: [89, 89] })
    ]
  },

  'str-colgada': {
    suelo: true,
    aparato: correas(),
    fotogramas: [
      // 1. De pie bajo los lazos, que cuelgan a la misma altura.
      postura({ frente: true, en: [100, 165], brazoI: [-6, -2], brazoD: [6, 2], piernaI: [-3, 0], piernaD: [3, 0],
        aparato: [['linea', [100, -40], [104, 66]], ['lazo', [104, 66]], ['linea', [100, -40], [96, 66]], ['lazo', [96, 66]]] }),
      // 2. Manos en los lazos, todavía de pie.
      postura({ frente: true, en: [100, 165], brazoI: [[86, 66], -90], brazoD: [[114, 66], 90], piernaI: [-3, 0], piernaD: [3, 0] }),
      // 3. Colgada: brazos estirados, hombros lejos de las orejas y los pies fuera del suelo.
      colgadaF(66, { piernaI: [-6, 4, 0.86, 0.8], piernaD: [6, -4, 0.86, 0.8] }),
      // 4. Quieta, sin balancearse.
      colgadaF(66, { piernaI: [-3, 2, 0.86, 0.8], piernaD: [3, -2, 0.86, 0.8] })
    ]
  },

  'str-un-brazo': {
    aparato: correas(),
    fotogramas: [
      // 1. Colgada activa con las dos manos.
      colgadaF(60),
      // 2. Suelta la mano derecha poco a poco: el cuerpo queda bajo el agarre.
      postura({ frente: true, fijo: ['manoI', [88, 60]], tronco: 184, brazoI: [182, 182], brazoD: [24, 10], piernaI: [0, 0], piernaD: [-6, -2], profundidad: { brazoD: 12, piernaD: -6 },
        aparato: correaSuelta([108, 66]) }),
      // 3. Mano libre pegada al cuerpo y piernas juntas para frenar el giro.
      postura({ frente: true, fijo: ['manoI', [88, 60]], tronco: 182, brazoI: [181, 181], brazoD: [6, 2], piernaI: [1, 0], piernaD: [-1, 0], profundidad: { brazoD: 6 },
        aparato: correaSuelta([108, 66]) }),
      // 4. Vuelve a agarrar la segunda correa.
      colgadaF(60)
    ]
  },

  'str-batidos': {
    aparato: correas(),
    fotogramas: [
      // 1. Detrás, un poco en arco: pecho y hombros abiertos, piernas atrás y la mirada al frente.
      postura({ fijo: ['manoI', [100, 62]], tronco: 164, cabeza: 172, arco: 5, brazoI: [154, 154], brazoD: [154, 154], piernaI: [-28, -30], piernaD: [-30, -32] }),
      // 2. Pasa por la vertical, con el cuerpo largo.
      postura({ fijo: ['manoI', [100, 62]], tronco: 180, brazoI: [180, 180], brazoD: [180, 180], piernaI: [1, 0], piernaD: [-1, 0] }),
      // 3. Delante, en hueco: los pies suben, los brazos empujan hacia atrás y la mirada va a los pies.
      postura({ fijo: ['manoI', [100, 62]], tronco: 200, cabeza: 190, arco: -5, brazoI: [188, 188], brazoD: [188, 188], piernaI: [44, 44], piernaD: [42, 42] }),
      // 4. Vuelve en hueco por la vertical, guiando con los talones; cada vez más pequeño, hasta quedarse quieta.
      postura({ fijo: ['manoI', [100, 62]], tronco: 186, cabeza: 182, arco: -3, brazoI: [182, 182], brazoD: [182, 182], piernaI: [8, 6], piernaD: [6, 4] })
    ]
  },

  'str-gran-balanceo': {
    suelo: true,
    aparato: correas(),
    fotogramas: [
      // 1. De pie bajo los straps, con las manos en los lazos y los brazos estirados.
      postura({ en: [100, 166], brazoI: [180, 180], brazoD: [180, 180], piernaI: [2, 0], piernaD: [-2, 0] }),
      // 2. Delante, en hueco: todo el cuerpo y las correas giran desde el anclaje.
      postura({ fijo: ['manoI', [127, 61]], tronco: 195, cabeza: 190, arco: -5, brazoI: [192, 192], brazoD: [192, 192], piernaI: [35, 35], piernaD: [33, 33] }),
      // 3. Detrás, un poco en arco, con los talones lejos del suelo.
      postura({ fijo: ['manoI', [73, 61]], tronco: 165, cabeza: 172, arco: 5, brazoI: [168, 168], brazoD: [168, 168], piernaI: [-25, -25], piernaD: [-27, -27] }),
      // 4. En el último balanceo atrás, una pequeña dominada antes de poner los pies.
      postura({ fijo: ['manoI', [82, 62]], tronco: 176, brazoI: [215, 150], brazoD: [215, 150], piernaI: [4, 0], piernaD: [1, -2] })
    ]
  },

  'str-invertida': {
    aparato: correas(),
    alto: 248,
    posicion: 2,
    fotogramas: [
      // 1. Colgada, rodillas al pecho.
      colgadaS(100, 64, { brazoI: [168, 168], brazoD: [168, 168], piernaI: [128, -22], piernaD: [124, -26] }),
      // 2. La cadera rueda hacia arriba y atrás, agrupada, con los brazos estirados
      // y bajando hacia el cuerpo: los hombros quedan detrás de las manos.
      postura({ giro: -90, fijo: ['manoI', [100, 64]], tronco: 270, cabeza: 276, brazoI: [150, 150], brazoD: [150, 150], piernaI: [228, 68], piernaD: [224, 64] }),
      // 3. Piernas estiradas hacia el techo: cabeza abajo.
      invertidaS(100, 64, { giro: -90 }),
      // 4. Baja por el mismo camino hasta la colgada.
      colgadaS(100, 64, { giro: 180 })
    ]
  },

  'str-invertida-batido': {
    aparato: correas(),
    alto: 248,
    portada: 1,
    fotogramas: [
      // 1. Batidos: en el hueco, las piernas por delante.
      postura({ fijo: ['manoI', [100, 64]], tronco: 200, cabeza: 190, brazoI: [188, 188], brazoD: [188, 188], piernaI: [44, 44], piernaD: [42, 42] }),
      // 2. Con el impulso hacia delante, la cadera sube y las piernas apuntan al techo.
      postura({ giro: -65, fijo: ['manoI', [100, 64]], tronco: 265, brazoI: [155, 155], brazoD: [155, 155], piernaI: [175, 175], piernaD: [172, 172] }),
      // 3. Invertida, brazos estirados y pegados al cuerpo.
      invertidaS(100, 64, { giro: -95 }),
      // 4. Frena el balanceo en la invertida.
      invertidaS(100, 64)
    ]
  },

  'str-straddle': {
    aparato: correas(),
    alto: 248,
    fotogramas: [
      // 1. De frente, invertida: abre las piernas por fuera de las correas.
      invertidaF({ piernaI: [215, 215], piernaD: [145, 145], profundidad: { piernaI: 16, piernaD: 16 } }),
      // 2. Cadera encima de los hombros, piernas abiertas.
      invertidaF({ piernaI: [222, 222], piernaD: [138, 138], profundidad: { piernaI: 18, piernaD: 18 } }),
      // 3. Cierra las piernas: invertida.
      invertidaF()
    ]
  },
  'str-invertida-carpa': {
    aparato: correas(),
    alto: 248,
    posicion: 2,
    portada: 2,
    fotogramas: [
      // 1. Colgada, las piernas suben juntas y estiradas por delante.
      colgadaS(100, 64, { brazoI: [164, 164], brazoD: [164, 164], piernaI: [92, 92], piernaD: [89, 89] }),
      // 2. La cadera sube, con los brazos estirados y pegados al cuerpo, hasta quedar cabeza abajo.
      invertidaS(100, 64, { giro: -180, piernaI: [220, 220], piernaD: [217, 217] }),
      // 3. Bien cerrada por la cadera, con las piernas estiradas por encima de la cara.
      invertidaS(100, 64, { giro: -14, tronco: 14, brazoI: [198, 198], brazoD: [198, 198], piernaI: [274, 274], piernaD: [271, 271] }),
      // 4. Baja la cadera, los pies pasan junto a las correas y vuelve a la colgada.
      colgadaS(100, 64, { giro: 194 })
    ]
  },

  'str-cascanueces': {
    aparato: correas(),
    alto: 248,
    posicion: 2,
    portada: 2,
    fotogramas: [
      // 1. De frente, invertida, abre las piernas en straddle.
      invertidaF({ piernaI: [215, 215], piernaD: [145, 145], profundidad: { piernaI: 12, piernaD: 12 } }),
      // 2. Las piernas bajan abiertas a los lados, por delante de las correas; la cadera, en las muñecas.
      invertidaF({ piernaI: [250, 250], piernaD: [110, 110], profundidad: { piernaI: 22, piernaD: 22 } }),
      // 3. Piernas hacia fuera, un poco por debajo de la horizontal; la cadera
      // empuja hacia las muñecas y la espalda se alarga.
      invertidaF({ en: [100, 70], piernaI: [278, 278], piernaD: [82, 82], profundidad: { piernaI: 28, piernaD: 28 } }),
      // 4. Cierra las piernas por el mismo camino: invertida.
      invertidaF()
    ]
  },

  'str-meathook': {
    aparato: correas(88),
    fotogramas: [
      // 1. Colgada, las piernas suben juntas y estiradas por delante.
      colgadaS(88, 64, { brazoI: [164, 164], brazoD: [164, 164], piernaI: [92, 92], piernaD: [89, 89] }),
      // 2. La cadera sube hasta las muñecas, girando hacia atrás como en la
      // invertida, y los pies se van a un lado de las correas: el cuerpo se
      // cierra en una Λ.
      meathookS({ giro: -210, brazoI: [[86, 64], 90], aparato: correas(88) }),
      // 3. Pega a la cadera el brazo del lado de las piernas y suelta la otra mano.
      meathookS({ brazoI: [6, 10] }),
      // 4. Brazo libre junto a la oreja, en la línea del tronco.
      meathookS()
    ]
  },

  'str-invertida-un-brazo': {
    alto: 248,
    portada: 2,
    fotogramas: [
      // 1. Meat hook a un brazo.
      meathookS(),
      // 2. Abre la cadera: las piernas suben al techo, en la línea del tronco.
      invertidaUnBrazoS({ brazoI: [-24, -24] }),
      // 3. El brazo libre, estirado hacia el suelo; la mirada en los pies.
      invertidaUnBrazoS(),
      // 4. Cierra la cadera y vuelve al meat hook.
      meathookS()
    ]
  },

  'str-bandera': {
    alto: 248,
    fotogramas: [
      // 1. De frente, invertida, con las dos manos detrás, junto a la cadera.
      postura({ frente: true, en: [81, 65], tronco: 0, brazoI: [[74, 64], -90], brazoD: [[88, 64], 90], piernaI: [182, 182], piernaD: [178, 178],
        profundidad: { brazoI: -12, brazoD: -12 }, aparato: correas(88) }),
      // 2. Baja de lado, por delante de las correas, hasta la horizontal, con las dos manos todavía.
      banderaF({ brazoI: [[86, 74], -90], aparato: correas(88) }),
      // 3. Suelta una mano y la lleva junto a la cabeza; el brazo colgado, pegado a la espalda.
      banderaF(),
      // 4. Cabeza recta y mirada en la mano libre.
      banderaF({ cabeza: 74, piernaI: [-104, -104], piernaD: [-96, -96] })
    ]
  },

  'str-cambio-lento': {
    alto: 248,
    portada: 2,
    fotogramas: [
      // 1. Meat hook a un brazo.
      meathookS(),
      // 2. Abre la cadera hasta la invertida a un brazo, con el brazo libre hacia el suelo.
      invertidaUnBrazoS(),
      // 3. Gira la muñeca y el hombro y baja de lado hasta la bandera.
      banderaF(),
      // 4. Vuelve girando antes la muñeca, sube a la invertida y cierra en el meat hook.
      meathookS()
    ]
  },

  'str-cambio-rapido': {
    alto: 248,
    portada: 1,
    fotogramas: [
      // 1. En el meat hook, marca un tiempo con las piernas: arriba.
      meathookS({ piernaI: [-28, -28], piernaD: [-25, -25] }),
      // 2. Se estira hasta la vertical, con las piernas juntas cerca de la correa.
      invertidaUnBrazoS({ brazoI: [-20, -20] }),
      // 3. La muñeca gira y arrastra al cuerpo, que cae de lado a la bandera mirando al suelo.
      banderaF({ cabeza: 60 }),
      // 4. Se estira otra vez y, con medio giro, cierra en el meat hook.
      meathookS()
    ]
  },

  'str-alemana': {
    aparato: correas(),
    alto: 248,
    posicion: 2,
    portada: 2,
    fotogramas: [
      // 1. Desde invertida, las piernas siguen bajando por el otro lado, con los brazos estirados.
      postura({ giro: -25, fijo: ['manoI', [100, 64]], tronco: 25, brazoI: [205, 205], brazoD: [205, 205], piernaI: [205, 205], piernaD: [203, 203] }),
      // 2. Los hombros van a extensión, girando las muñecas.
      postura({ giro: -95, fijo: ['manoI', [100, 64]], tronco: 120, cabeza: 112, brazoI: [215, 215], brazoD: [215, 215], piernaI: [-45, -45], piernaD: [-47, -47] }),
      // 3. Colgada alemana: brazos por detrás, aguanta un par de segundos.
      alemanaS(100, 64, { giro: -35 }),
      // 4. Vuelve por el mismo camino hasta la invertida.
      invertidaS(100, 64, { giro: 155 })
    ]
  },

  'str-front-lever': {
    aparato: correas(),
    fotogramas: [
      // 1. Desde la invertida, el cuerpo entero baja, boca arriba y sin doblar la cadera.
      // La mano queda encima del centro del cuerpo: los brazos se van en diagonal.
      postura({ giro: 45, fijo: ['manoI', [100, 64]], tronco: 315, brazoI: [150, 150], brazoD: [150, 150], piernaI: [135, 135], piernaD: [133, 133] }),
      // 2. Empuja las correas hacia la cadera con los brazos estirados.
      postura({ giro: 25, fijo: ['manoI', [100, 64]], tronco: 290, brazoI: [138, 138], brazoD: [138, 138], piernaI: [110, 110], piernaD: [108, 108] }),
      // 3. Cuerpo horizontal, boca arriba.
      postura({ giro: 20, fijo: ['manoI', [100, 64]], ...PLANCHA_FRONTAL })
    ]
  },

  'str-pom-pom': {
    aparato: correas(),
    portada: 2,
    fotogramas: [
      // 1. Colgada activa, cuerpo recto.
      colgadaS(100, 64),
      // 2. El cuerpo entero sube por delante, sin doblar la cadera, empujando las correas.
      postura({ giro: -45, fijo: ['manoI', [100, 64]], tronco: 225, brazoI: [146, 146], brazoD: [146, 146], piernaI: [45, 45], piernaD: [44, 44] }),
      // 3. Plancha frontal: horizontal y boca arriba.
      postura({ giro: -45, fijo: ['manoI', [100, 64]], ...PLANCHA_FRONTAL }),
      // 4. Baja despacio, sin perder la línea, hasta la colgada.
      colgadaS(100, 64, { giro: 90 })
    ]
  },

  'str-back-lever': {
    aparato: correas(),
    fotogramas: [
      // 1. Desde la colgada alemana, el cuerpo sube hasta casi la horizontal, mirando al suelo.
      postura({ giro: 55, fijo: ['manoI', [100, 64]], tronco: 100, cabeza: 104, brazoI: [224, 224], brazoD: [224, 224], piernaI: [-80, -80], piernaD: [-82, -82] }),
      // 2. Brazos estirados y cerca del cuerpo, escápulas activas.
      postura({ giro: 8, fijo: ['manoI', [100, 64]], tronco: 92, brazoI: [227, 227], brazoD: [227, 227], piernaI: [-88, -88], piernaD: [-89, -89] }),
      // 3. Glúteo y abdomen apretados, cabeza recta y la mirada un poco al frente.
      postura({ giro: 2, fijo: ['manoI', [100, 64]], tronco: 90, cabeza: 98, brazoI: [229, 229], brazoD: [229, 229], piernaI: [-90, -90], piernaD: [-90, -90] })
    ]
  },

  'str-dislocacion': {
    aparato: correas(125),
    alto: 248,
    portada: 1,
    fotogramas: [
      // 1. Invertida, el cuerpo se estira hacia arriba con las piernas juntas.
      invertidaS(125, 64, { piernaI: [184, 184], piernaD: [180, 180] }),
      // 2. Los brazos se abren hacia los lados mientras el cuerpo pasa por delante.
      postura({ giro: -75, fijo: ['manoI', [125, 64]], tronco: 75, brazoI: [180, 180, 0.4], brazoD: [180, 180, 0.4], piernaI: [255, 255], piernaD: [253, 253] }),
      // 3. Gira por los hombros hasta la colgada, todavía con impulso.
      postura({ giro: -120, fijo: ['manoI', [125, 64]], tronco: 195, brazoI: [184, 184], brazoD: [184, 184], piernaI: [16, 16], piernaD: [14, 14] }),
      // 4. Colgada, con los hombros activos.
      colgadaS(125, 64, { giro: 15 })
    ]
  },

  'str-dislocacion-doblados': {
    aparato: correas(),
    alto: 248,
    fotogramas: [
      // 1. Desde la invertida en carpa, la cadera sale hacia arriba y atrás, con los brazos abriéndose.
      postura({ giro: -50, fijo: ['manoI', [100, 64]], tronco: 50, brazoI: [200, 200, 0.6], brazoD: [200, 200, 0.6], piernaI: [215, 215], piernaD: [212, 212] }),
      // 2. Mientras baja la cadera, dobla los brazos y cierra bien las manos.
      postura({ giro: -80, fijo: ['manoI', [100, 64]], tronco: 130, brazoI: [240, 170], brazoD: [240, 170], piernaI: [-40, -40], piernaD: [-43, -43] }),
      // 3. Pasa por la vertical con el cuerpo recto y los brazos doblados.
      postura({ giro: -50, fijo: ['manoI', [100, 64]], tronco: 180, brazoI: [225, 140], brazoD: [225, 140], piernaI: [1, 0], piernaD: [-1, 0] }),
      // 4. Sigue por delante hasta la invertida en carpa, estirando los brazos a la vez.
      invertidaS(100, 64, { giro: -180, piernaI: [200, 200], piernaD: [197, 197] })
    ]
  },

  'str-inlocate': {
    aparato: correas(),
    alto: 248,
    portada: 1,
    fotogramas: [
      // 1. Colgada alemana, con un balanceo controlado.
      alemanaS(100, 64, { tronco: 150, cabeza: 140, piernaI: [-36, -36], piernaD: [-39, -39] }),
      // 2. Empuja las correas hacia abajo y sube la cadera.
      postura({ giro: 70, fijo: ['manoI', [100, 64]], tronco: 80, cabeza: 84, brazoI: [225, 225], brazoD: [225, 225], piernaI: [-125, -125], piernaD: [-128, -128] }),
      // 3. Gira por los hombros hasta la invertida.
      invertidaS(100, 64, { giro: 80 }),
      // 4. Recibe la invertida con los hombros activos.
      invertidaS(100, 64)
    ]
  },

  'str-subida-fuerza': {
    aparato: correas(),
    alto: 270,
    portada: 2,
    fotogramas: [
      // 1. Colgada, con las muñecas un poco dobladas sobre los lazos y el cuerpo recto.
      colgadaS(100, 64, { brazoI: [176, 176], brazoD: [176, 176], piernaI: [2, 0], piernaD: [-1, 0] }),
      // 2. Tira hasta tener las manos delante del pecho, con los codos pegados al cuerpo.
      postura({ fijo: ['manoI', [100, 64]], tronco: 180, brazoI: [8, 172], brazoD: [8, 172], piernaI: [6, 4], piernaD: [3, 2] }),
      // 3. Gira las muñecas y pasa el pecho por encima de las manos: los codos, atrás y arriba.
      postura({ en: [88.5, 86.7], tronco: 150, cabeza: 156, brazoI: [[100, 64], -90], brazoD: [[100, 64], -90], piernaI: [-8, -8], piernaD: [-10, -10] }),
      // 4. Empuja hasta estirar los brazos: apoyo, con las manos junto a la cadera.
      apoyoS(100, 64)
    ]
  },

  'str-balanceo-apoyo': {
    aparato: correas(),
    alto: 270,
    portada: 1,
    fotogramas: [
      // 1. En apoyo, brazos estirados y bloqueados, puños junto a la cadera.
      apoyoS(100, 64),
      // 2. Las piernas van por delante con el cuerpo tenso: el cuerpo gira bajo los hombros.
      apoyoS(100, 64, { tronco: 205, cabeza: 200, piernaI: [28, 28], piernaD: [25, 25] }),
      // 3. Las piernas pasan atrás, sin doblar los codos ni hundir los hombros.
      apoyoS(100, 64, { tronco: 158, cabeza: 162, piernaI: [-26, -26], piernaD: [-29, -29] }),
      // 4. Frena hasta quedarse quieta en el apoyo.
      apoyoS(100, 64)
    ]
  },

  'str-equilibrio-frontal': {
    aparato: correas(),
    alto: 270,
    fotogramas: [
      // 1. En apoyo, con los puños cerrados.
      apoyoS(100, 64),
      // 2. Hombros un poco atrás, brazos doblados y manos en la pelvis.
      postura({ en: [95, 62], tronco: 186, cabeza: 180, brazoI: [[100, 64], -90], brazoD: [[100, 64], -90], piernaI: [2, 0], piernaD: [-1, 0] }),
      // 3. Inclinada hasta la horizontal, boca abajo, con las manos bajo el centro del cuerpo.
      equilibrioFrontal()
    ]
  },

  'str-bandera-apoyo': {
    alto: 270,
    portada: 1,
    fotogramas: [
      // 1. Equilibrio frontal: pasa el peso a un brazo.
      equilibrioFrontal({ aparato: correas() }),
      // 2. Gira la pelvis, de lado, con la pierna de atrás estirada hacia atrás.
      postura({ frente: true, en: [96, 54], tronco: 96, cabeza: 100, brazoD: [[100, 64], 0], brazoI: [[104, 60], 0], piernaI: [-98, -98], piernaD: [-90, -90],
        profundidad: { piernaD: -25 }, aparato: correas() }),
      // 3. Brazo de apoyo estirado y el libre junto a la cabeza: tumbada de lado, en arco.
      postura({ frente: true, en: [100, 56], tronco: 96, cabeza: 102, brazoD: [[100, 64], 0], brazoI: [100, 100], piernaI: [-98, -98], piernaD: [-92, -92],
        profundidad: { piernaD: -20, tronco: -10 }, aparato: correaSoloD([96, 74], 100) }),
      // 4. Vuelve a poner la mano libre bajo la pelvis y pasa el peso.
      equilibrioFrontal({ aparato: correas() })
    ]
  },

  'str-equilibrio-dorsal': {
    aparato: correas(),
    alto: 270,
    fotogramas: [
      // 1. En apoyo, con el agarre bloqueado.
      apoyoS(100, 64),
      // 2. Brazos doblados, el dorso de las manos contra los glúteos.
      postura({ en: [106, 66], tronco: 176, cabeza: 172, brazoI: [[100, 64], -90], brazoD: [[100, 64], -90], piernaI: [4, 2], piernaD: [0, 0] }),
      // 3. Inclinada hacia atrás hasta la horizontal, boca arriba, mirándose los pies.
      postura({ en: [106, 58], tronco: 270, cabeza: 250, brazoI: [[100, 64], 0], brazoD: [[100, 64], 0], piernaI: [90, 90], piernaD: [92, 92] }),
      // 4. Busca el equilibrio abriendo o cerrando un poco las piernas.
      postura({ en: [106, 58], tronco: 270, cabeza: 250, brazoI: [[100, 64], 0], brazoD: [[100, 64], 0], piernaI: [88, 88], piernaD: [94, 94],
        profundidad: { piernaI: 14, piernaD: -14 } })
    ]
  },

  'str-vueltas-adelante': {
    aparato: correas(),
    alto: 270,
    fotogramas: [
      // 1. En apoyo, agrupada.
      apoyoS(100, 64, APOYO_AGRUPADO),
      // 2. Rueda hacia delante en bloque, con los codos pegados al cuerpo.
      apoyoS(100, 64, { ...girarPose(90, APOYO_AGRUPADO), giro: 90 }),
      // 3. Cabeza abajo, agrupada, con la cadera junto a las manos.
      apoyoS(100, 64, { ...girarPose(180, APOYO_AGRUPADO), giro: 90 }),
      // 4. Sigue rodando hasta el apoyo, lista para otra vuelta.
      apoyoS(100, 64, { ...APOYO_AGRUPADO, giro: 180 })
    ]
  },

  'str-kip-adelante': {
    aparato: correas(),
    alto: 270,
    portada: 2,
    fotogramas: [
      // 1. Invertida, piernas al techo y manos pegadas al cuerpo.
      invertidaS(100, 64),
      // 2. Las piernas caen en carpa por delante de la cara.
      invertidaS(100, 64, { piernaI: [282, 282], piernaD: [278, 278] }),
      // 3. Golpe de cadera: el cuerpo se abre, las piernas bajan y el pecho sube por encima de las manos.
      postura({ giro: 145, fijo: ['manoI', [100, 64]], tronco: 215, cabeza: 205, brazoI: [20, 20], brazoD: [20, 20], piernaI: [25, 25], piernaD: [22, 22] }),
      // 4. Apoyo, con los brazos estirados.
      apoyoS(100, 64, { giro: 35 })
    ]
  },

  'str-caida-atras': {
    aparato: correas(),
    alto: 270,
    portada: 2,
    fotogramas: [
      // 1. En apoyo, brazos pegados y el cuerpo en hueco.
      apoyoS(100, 64, APOYO_HUECO),
      // 2. Cae hacia atrás en bloque, sin abrir los brazos.
      apoyoS(100, 64, { ...girarPose(-60, APOYO_HUECO), giro: -60 }),
      // 3. Plancha frontal pequeña: la cabeza, más baja que los pies.
      apoyoS(100, 64, { ...girarPose(-120, APOYO_HUECO), giro: -60 }),
      // 4. Invertida, con los brazos pegados.
      invertidaS(100, 64, { giro: -60 })
    ]
  },

  'str-caida-adelante': {
    aparato: correas(),
    alto: 270,
    portada: 2,
    fotogramas: [
      // 1. En apoyo, brazos pegados y el cuerpo en hueco.
      apoyoS(100, 64, APOYO_HUECO),
      // 2. Cae hacia delante en bloque, mirando un poco al frente.
      apoyoS(100, 64, { ...girarPose(60, APOYO_HUECO), giro: 60 }),
      // 3. Plancha dorsal pequeña, mirando al suelo.
      apoyoS(100, 64, { ...girarPose(120, APOYO_HUECO), cabeza: 50, giro: 60 }),
      // 4. Invertida, con los brazos pegados.
      invertidaS(100, 64, { giro: 60 })
    ]
  },

  'str-pino': {
    aparato: correas(),
    alto: 268,
    fotogramas: [
      // 1. En apoyo, con el agarre bloqueado.
      apoyoS(100, 150),
      // 2. Se inclina adelante y la cadera sube por encima de los hombros, con las piernas abiertas.
      postura({ giro: 150, fijo: ['manoI', [100, 150]], tronco: 30, cabeza: 24, brazoI: [-20, -20], brazoD: [-20, -20], piernaI: [-20, -20], piernaD: [-24, -24],
        profundidad: { piernaI: 25, piernaD: -25 } }),
      // 3. Abre los hombros y estira el cuerpo hasta el pino.
      pinoS({ giro: 30, piernaI: [180, 180], piernaD: [180, 180] }),
      // 4. Brazos bloqueados; una pierna por delante de las correas y otra por detrás.
      pinoS()
    ]
  },

  'str-pino-una-pierna': {
    alto: 268,
    fotogramas: [
      // 1. En el pino.
      pinoS({ aparato: correas() }),
      // 2. Engancha las dos correas con un pie.
      pinoS({ piernaI: [180, 180], piernaD: [170, 170], aparato: correasPie() }),
      // 3. La otra pierna baja estirada hasta la horizontal.
      pinoS({ piernaI: [180, 180], piernaD: [-90, -90], aparato: correasPie() }),
      // 4. Abre los hombros para llevar las manos adelante y se mira las manos.
      pinoS({ brazoI: [-8, -8], brazoD: [-8, -8], cabeza: -20, piernaI: [186, 186], piernaD: [-84, -84], aparato: correasPie() })
    ]
  },

  'str-caida-pino': {
    aparato: correasPie(),
    alto: 268,
    fotogramas: [
      // 1. En el pino, con un pie enganchado en las correas.
      pinoS({ piernaI: [180, 180], piernaD: [172, 172] }),
      // 2. Mete los brazos muy rápido, por los lados: el cuerpo empieza a caer.
      postura({ fijo: ['manoI', [100, 150]], tronco: 0, brazoI: [0, 0, 0.1], brazoD: [0, 0, 0.1], piernaI: [180, 180], piernaD: [174, 174] }),
      // 3. Cae en diagonal con el cuerpo alineado, frenando con el pie enganchado.
      postura({ fijo: ['manoI', [100, 150]], tronco: 20, cabeza: 30, brazoI: [196, 196], brazoD: [196, 196], piernaI: [198, 198], piernaD: [194, 194] }),
      // 4. Plancha pequeña, cabeza abajo.
      postura({ fijo: ['manoI', [100, 150]], tronco: 42, cabeza: 50, brazoI: [214, 214], brazoD: [214, 214], piernaI: [220, 220], piernaD: [216, 216] })
    ]
  },

  'str-enrollada': {
    alto: 250,
    fotogramas: [
      // 1. En apoyo, la cadera sube como al empezar un pino: las correas quedan por encima de los codos.
      postura({ fijo: ['manoI', [100, 64]], tronco: 110, cabeza: 100, brazoI: [-10, -10], brazoD: [-10, -10], piernaI: [-5, -5], piernaD: [-8, -8],
        aparato: correas() }),
      // 2. Rueda hacia delante en carpa: la correa se enrolla en el brazo.
      postura({ giro: 80, fijo: ['manoI', [100, 64]], tronco: 30, cabeza: 10, arco: -7, brazoI: [200, 200], brazoD: [200, 200], piernaI: [-60, -60], piernaD: [-64, -64],
        aparato: correasEnrolladas() }),
      // 3. Otra vuelta, con el cuerpo redondo y la mirada en la cintura: cada vuelta sube un poco.
      postura({ giro: 360, fijo: ['manoI', [100, 52]], tronco: 30, cabeza: 0, arco: -9, brazoI: [200, 200], brazoD: [200, 200], piernaI: [-60, -60], piernaD: [-64, -64],
        aparato: correasEnrolladas() }),
      // 4. Arriba, abre los brazos en cristo.
      postura({ giro: 210, frente: true, en: [100, 112], brazoI: [-90, -90], brazoD: [90, 90], piernaI: [-2, 0], piernaD: [2, 0],
        profundidad: { brazoI: -6, brazoD: -6, piernaI: 4, piernaD: 4 }, aparato: correasEnrolladas() })
    ]
  },

  'str-desenrollada': {
    alto: 250,
    portada: 2,
    fotogramas: [
      // 1. Desde el cristo, cierra los brazos y se recoge en carpa.
      postura({ fijo: ['manoI', [100, 52]], tronco: 30, cabeza: 0, brazoI: [200, 200], brazoD: [200, 200], piernaI: [-60, -60], piernaD: [-64, -64],
        aparato: correasEnrolladas() }),
      // 2. Rueda hacia atrás, girando las muñecas hacia fuera: la correa se desenrolla.
      postura({ giro: -360, fijo: ['manoI', [100, 64]], tronco: 30, cabeza: 10, brazoI: [200, 200], brazoD: [200, 200], piernaI: [-60, -60], piernaD: [-64, -64],
        aparato: correasEnrolladas() }),
      // 3. En la última vuelta, dobla los brazos para seguir en apoyo.
      postura({ giro: -145, en: [100, 70], tronco: 175, brazoI: [[100, 64], -90], brazoD: [[100, 64], -90], piernaI: [70, 70], piernaD: [66, 66],
        aparato: correas() }),
      // 4. Termina en la invertida.
      invertidaS(100, 64, { giro: -185, aparato: correas() })
    ]
  },

  'str-balanceo-un-brazo': {
    aparato: correasMano(94),
    fotogramas: [
      // 1. Las dos correas en la muñeca derecha; colgada con las dos manos.
      postura({ fijo: ['manoD', [94, 64]], tronco: 180, brazoI: [172, 172], brazoD: [172, 172], piernaI: [8, -2], piernaD: [5, -3] }),
      // 2. Suelta la otra mano y la estira: el cuerpo, largo hasta los pies.
      postura({ fijo: ['manoD', [94, 64]], tronco: 180, brazoD: [176, 176], brazoI: [80, 80], piernaI: [2, 0], piernaD: [-1, 0] }),
      // 3. Atrás, con el cuerpo abierto y la mano libre junto al muslo.
      postura({ fijo: ['manoD', [94, 64]], tronco: 158, cabeza: 165, brazoD: [160, 160], brazoI: [-12, -12], piernaI: [-30, -30], piernaD: [-33, -33] }),
      // 4. Delante, el brazo libre y la mirada al suelo para que los pies suban.
      postura({ fijo: ['manoD', [94, 64]], tronco: 200, cabeza: 185, brazoD: [196, 196], brazoI: [0, 0], piernaI: [52, 52], piernaD: [49, 49] })
    ]
  },

  'str-piruetas': {
    aparato: correaSuelta([110, 66]),
    portada: 1,
    fotogramas: [
      // 1. Colgada a un brazo, el cuerpo alineado bajo el agarre.
      postura({ frente: true, fijo: ['manoI', [100, 60]], tronco: 182, brazoI: [181, 181], brazoD: [40, 30], piernaI: [1, 0], piernaD: [-1, 0], profundidad: { brazoD: 12 } }),
      // 2. Impulso de cadera para empezar a girar, con el cuerpo abierto.
      postura({ frente: true, fijo: ['manoI', [100, 60]], tronco: 178, brazoI: [179, 179], brazoD: [84, 92], piernaI: [6, 2], piernaD: [-16, -12], profundidad: { brazoD: 15, piernaI: 10, piernaD: -20 } }),
      // 3. Cuerpo cerrado para girar más rápido: brazo libre y piernas pegados.
      postura({ frente: true, fijo: ['manoI', [100, 60]], tronco: 180, brazoI: [180, 180], brazoD: [4, 0], piernaI: [1, 0], piernaD: [-1, 0], profundidad: { brazoD: 5 } }),
      // 4. Frena y vuelve a agarrar la segunda correa.
      colgadaF(60, { aparato: correas() })
    ]
  },

  'str-fuetes': {
    aparato: correaSuelta([100, 56]),
    portada: 1,
    fotogramas: [
      // 1. Colgada de un brazo, balanceo circular: el cuerpo, largo, se va hacia un lado.
      postura({ fijo: ['manoI', [80, 44]], tronco: 212, brazoI: [212, 212], brazoD: [20, 22], piernaI: [32, 32], piernaD: [30, 30] }),
      // 2. De vuelta, las piernas se lanzan y se recogen: el latigazo.
      postura({ fijo: ['manoI', [116, 44]], tronco: 156, brazoI: [156, 156], brazoD: [-30, -20], piernaI: [80, 80], piernaD: [76, 76] }),
      // 3. Cuerpo largo y hombro activo en cada vuelta.
      postura({ fijo: ['manoI', [80, 44]], tronco: 214, brazoI: [214, 214], brazoD: [24, 26], piernaI: [34, 34], piernaD: [32, 32] }),
      // 4. Frena y vuelve a agarrar la segunda correa.
      colgadaF(60, { aparato: correas() })
    ]
  },

  'str-spagat': {
    // Los pies en los lazos: las correas van del anclaje a los pies, y las
    // manos las agarran más arriba, siempre encima de la línea de la correa.
    aparato: [['linea', [100, -40], 'pieI'], ['lazo', 'pieI'], ['linea', [100, -40], 'pieD'], ['lazo', 'pieD']],
    fotogramas: [
      // 1. De pie en los lazos, agarrando las correas por encima.
      postura({ en: [100, 128], brazoI: [[100, 31], 90], brazoD: [[100, 31], 90], piernaI: [1, 0], piernaD: [-1, 0] }),
      // 2. Los pies se separan, uno adelante y otro atrás, mientras baja la cadera.
      postura({ en: [100, 150], brazoI: [[123.4, 72], 0], brazoD: [[76.6, 72], 0], piernaI: [45, 45], piernaD: [-45, -45] }),
      // 3. Spagat, con el pecho alto y los brazos agarrando las correas.
      postura({ en: [100, 184], brazoI: [[146.6, 112.7], 0], brazoD: [[53.4, 112.7], 0], piernaI: [84, 84], piernaD: [-84, -84] }),
      // 4. Sube cerrando las piernas y tirando de las correas.
      postura({ en: [100, 128], brazoI: [[100, 40], 90], brazoD: [[100, 40], 90], piernaI: [1, 0], piernaD: [-1, 0] })
    ]
  },

  'acr-avion': {
    suelo: true,
    miraAlOtroLado: true,
    fotogramas: [
      // 1. El ágil, de pie frente al portor (mirando a la izquierda); los pies del portor, en su cadera.
      postura({ en: [140, 166], brazoI: [-12, -20], brazoD: [-8, -14], piernaI: [-2, 0], piernaD: [2, 0],
        portor: portorTumbado({ piernaI: [[134, 168], -90], piernaD: [[135, 170], -90] }) }),
      // 2. Cogidos de las manos, el ágil se inclina hacia delante sobre sus pies.
      postura({ en: [140, 166], tronco: 225, cabeza: 235, brazoI: [[88, 181], 90], brazoD: [[90, 183], 90], piernaI: [-2, 0], piernaD: [2, 0],
        portor: portorTumbado({ piernaI: [[134, 168], -90], piernaD: [[135, 170], -90], brazoI: [[88, 181], 90], brazoD: [[90, 183], 90] }) }),
      // 3. El portor estira las piernas: el ágil, en horizontal sobre sus pies, que quedan en los huesos
      // de la cadera, un poco por encima de la articulación: ahí está el centro de su peso.
      postura({ apoyo: ['cadera', 'pieI'], en: [126, 149], tronco: -90, cabeza: -98, arco: -4, brazoI: [[75, 188], -90], brazoD: [[77, 190], -90], piernaI: [94, 94], piernaD: [92, 92],
        portor: portorTumbado({ brazoI: [[75, 188], 90], brazoD: [[77, 190], 90] }) }),
      // 4. Sueltan las manos y el ágil abre los brazos.
      postura({ apoyo: ['cadera', 'pieI'], en: [126, 149], tronco: -90, cabeza: -110, arco: -6, brazoI: [-45, -50], brazoD: [35, 40], profundidad: { brazoI: 45, brazoD: -45 }, piernaI: [94, 94], piernaD: [92, 92],
        portor: portorTumbado({}) })
    ]
  },

  'acr-hoja-plegada': {
    suelo: true,
    miraAlOtroLado: true,
    fotogramas: [
      // 1. Desde el avión, los pies del portor van un poco más hacia el pliegue de la cadera.
      postura({ apoyo: ['cadera', 'pieI'], en: [124, 149], tronco: -90, cabeza: -110, arco: -6, brazoI: [-45, -50], brazoD: [35, 40], profundidad: { brazoI: 45, brazoD: -45 }, piernaI: [94, 94], piernaD: [92, 92],
        portor: portorTumbado({}) }),
      // 2. El tronco se dobla hacia abajo: la cabeza y los brazos cuelgan.
      postura({ apoyo: ['cadera', 'pieI'], en: [119, 150], tronco: -36, cabeza: -20, arco: 4, brazoI: [[96, 229], 90], brazoD: [[99, 230], 90], piernaI: [92, 92], piernaD: [90, 90],
        portor: portorTumbado({}) }),
      // 3. Las piernas también cuelgan: el cuerpo, doblado por la cadera sobre sus pies.
      postura({ apoyo: ['cadera', 'pieI'], en: [119, 150], tronco: -28, cabeza: -12, arco: 4, brazoI: [[104, 230], 90], brazoD: [[107, 231], 90], piernaI: [40, 18], piernaD: [36, 16],
        portor: portorTumbado({}) })
    ]
  },

  'ayo-murcielago': {
    suelo: true,
    miraAlOtroLado: true,
    fotogramas: [
      // 1. Desde la hoja plegada, los brazos pasan entre las piernas del portor, que separa un poco las rodillas.
      postura({ apoyo: ['cadera', 'pieI'], en: [119, 150], tronco: -28, cabeza: -12, arco: 4, brazoI: [[136, 214], 0], brazoD: [[138, 215], 0], piernaI: [44, 22], piernaD: [40, 20],
        profundidadPortor: { piernaI: 14, piernaD: -14 }, portor: portorTumbado({ brazoI: [150, 150], brazoD: [154, 154] }) }),
      // 2. Dobla las rodillas, junta las plantas y se agarra los tobillos.
      postura({ apoyo: ['cadera', 'pieI'], en: [119, 150], tronco: -28, cabeza: -8, arco: 5, brazoI: [[145, 200], 0], brazoD: [[146, 202], 0], piernaI: [62, -8], piernaD: [60, -6],
        profundidadPortor: { piernaI: 14, piernaD: -14 }, portor: portorTumbado({ brazoI: [150, 150], brazoD: [154, 154] }) }),
      // 3. El portor apoya las palmas en la parte alta de su espalda, y el ágil la redondea y la suelta.
      postura({ apoyo: ['cadera', 'pieI'], en: [119, 150], tronco: -26, cabeza: 14, arco: 9, brazoI: [[145, 200], 0], brazoD: [[146, 202], 0], piernaI: [62, -8], piernaD: [60, -6],
        profundidadPortor: { piernaI: 14, piernaD: -14 }, portor: portorTumbado({ brazoI: [[90, 190], -90], brazoD: [[92, 184], -90] }) })
    ]
  },

  'acr-trono': {
    suelo: true,
    miraAlOtroLado: true,
    fotogramas: [
      // 1. Desde el avión, cogidos de las manos: el ágil recoge una rodilla y el portor pasa ese pie bajo su glúteo.
      postura({ apoyo: ['cadera', 'pieI'], en: [120, 149], tronco: -90, cabeza: -96, brazoI: [[73, 186], -90], brazoD: [[75, 188], -90], piernaI: [-50, 100], piernaD: [92, 92],
        portor: portorTumbado({ piernaI: [174, 174], brazoI: [[73, 186], 90], brazoD: [[75, 188], 90] }) }),
      // 2. Recoge también la otra rodilla: los dos pies del portor, bajo sus glúteos.
      postura({ apoyo: ['cadera', 'pieI'], en: [122, 149], tronco: 250, cabeza: 254, brazoI: [[73, 180], -90], brazoD: [[75, 182], -90], piernaI: [-45, 60], piernaD: [-42, 62],
        portor: portorTumbado({ piernaI: [174, 174], piernaD: [173, 173], brazoI: [[73, 180], 90], brazoD: [[75, 182], 90] }) }),
      // 3. Se incorpora y se sienta en sus pies; el portor le agarra los tobillos.
      postura({ apoyo: ['cadera', 'pieI'], en: [122, 148], tronco: 180, cabeza: 186, brazoI: [-20, -30], brazoD: [-16, -26], piernaI: [-92, 0], piernaD: [-90, 2],
        portor: portorTumbado({ piernaI: [174, 174], piernaD: [173, 173], brazoI: [[88, 184], 90], brazoD: [[90, 186], 90] }) }),
      // 4. Las piernas del portor, en vertical; el ágil alarga la espalda y abre los brazos.
      postura({ apoyo: ['cadera', 'pieI'], en: [116, 148], tronco: 180, cabeza: 182, brazoI: [-135, -128], brazoD: [135, 128], profundidad: { brazoI: 40, brazoD: -40 }, piernaI: [-92, 0], piernaD: [-90, 2],
        portor: portorTumbado({ brazoI: [[82, 184], 90], brazoD: [[84, 186], 90] }) })
    ]
  },

  'ayo-arco': {
    suelo: true,
    miraAlOtroLado: true,
    fotogramas: [
      // 1. Desde el avión con las manos sueltas, el ágil levanta el pecho.
      postura({ apoyo: ['cadera', 'pieI'], en: [126, 149], tronco: -102, cabeza: -124, arco: -8, brazoI: [-45, -50], brazoD: [35, 40], profundidad: { brazoI: 45, brazoD: -45 }, piernaI: [94, 94], piernaD: [92, 92],
        portor: portorTumbado({}) }),
      // 2. Dobla una rodilla y se agarra ese pie por fuera.
      manosEnPies(['I'], { apoyo: ['cadera', 'pieI'], en: [126, 149], tronco: -116, cabeza: -138, arco: -10, codo: 180, brazoD: [35, 40], profundidad: { brazoD: -45 }, piernaI: [110, 222], piernaD: [92, 92],
        portor: portorTumbado({}) }),
      // 3. Y el otro.
      manosEnPies(['I', 'D'], { apoyo: ['cadera', 'pieI'], en: [126, 149], tronco: -118, cabeza: -140, arco: -10, codo: 180, piernaI: [110, 222], piernaD: [108, 220],
        portor: portorTumbado({}) }),
      // 4. Empuja los pies contra las manos: las piernas suben y el pecho se abre.
      manosEnPies(['I', 'D'], { apoyo: ['cadera', 'pieI'], en: [125, 149], tronco: -130, cabeza: -156, arco: -12, codo: 180, piernaI: [120, 213], piernaD: [118, 211],
        portor: portorTumbado({}) })
    ]
  },

  'acr-pajaro-espalda': {
    suelo: true,
    fotogramas: [
      // 1. El ágil, de pie y de espaldas al portor: sus pies, en la parte baja de su espalda.
      postura({ en: [138, 166], brazoI: [4, 10], brazoD: [-4, 6], piernaI: [2, 0], piernaD: [-2, 0],
        portor: portorTumbado({ piernaI: [[132, 170], -90], piernaD: [[133, 172], -90] }) }),
      // 2. Echa el peso atrás y lleva los brazos atrás: el portor le agarra las manos.
      postura({ en: [138, 166], tronco: 222, cabeza: 214, brazoI: [[88, 181], 90], brazoD: [[90, 183], 90], piernaI: [2, 0], piernaD: [-2, 0],
        portor: portorTumbado({ piernaI: [[132, 170], -90], piernaD: [[133, 172], -90], brazoI: [[88, 181], 90], brazoD: [[90, 183], 90] }) }),
      // 3. El portor estira las piernas: el ágil, tumbado de espaldas sobre sus pies.
      postura({ apoyo: ['cadera', 'pieI'], en: [126, 149], tronco: -90, cabeza: -88, arco: 3, brazoI: [[75, 188], 90], brazoD: [[77, 190], 90], piernaI: [92, 92], piernaD: [90, 90],
        portor: portorTumbado({ brazoI: [[75, 188], 90], brazoD: [[77, 190], 90] }) }),
      // 4. Abre el pecho y alarga el cuerpo; sueltan las manos y abre los brazos.
      postura({ apoyo: ['cadera', 'pieI'], en: [128, 150], tronco: -82, cabeza: -58, arco: 8, brazoI: [-30, -40], brazoD: [22, 28], profundidad: { brazoI: 45, brazoD: -45 }, piernaI: [86, 86], piernaD: [84, 84],
        portor: portorTumbado({}) })
    ]
  },

  'ayo-vela': {
    suelo: true,
    miraAlOtroLado: true,
    fotogramas: [
      // 1. El portor, con las rodillas dobladas; el ágil, de pie sobre su cadera y mirando hacia su cabeza.
      postura({ fijo: ['pieI', [124, 237]], piernaI: [0, 0], piernaD: [-2, 0], brazoI: [2, -8], brazoD: [-2, -10],
        portor: portorTumbado({ piernaI: [[140, 236], 180], piernaD: [[142, 236], 180], brazoI: [165, 165], brazoD: [167, 167] }) }),
      // 2. Se dobla hacia delante: los hombros, en las manos del portor, y las manos, en sus piernas.
      postura({ fijo: ['hombroI', [91, 176]], tronco: -80, cabeza: -40, piernaI: [[126, 237], -90], piernaD: [[124, 237], -90],
        brazoI: [[138, 207], 0], brazoD: [[136, 208], 0],
        portor: portorTumbado({ piernaI: [[140, 236], 180], piernaD: [[142, 236], 180], brazoI: [[91, 176], 90], brazoD: [[93, 177], 90] }) }),
      // 3. Los pies, en sus rodillas, y la cadera sube encima de los hombros.
      postura({ fijo: ['hombroI', [91, 176]], tronco: -28, cabeza: -20, piernaI: [[141, 200], 90], piernaD: [[139, 201], 90],
        brazoI: [[138, 207], 0], brazoD: [[136, 208], 0],
        portor: portorTumbado({ piernaI: [[140, 236], 180], piernaD: [[142, 236], 180], brazoI: [[91, 176], 90], brazoD: [[93, 177], 90] }) }),
      // 4. Las piernas, juntas hacia el techo: el cuerpo, recto encima de sus manos.
      postura({ fijo: ['hombroI', [91, 176]], tronco: -3, cabeza: 0, piernaI: [180, 180], piernaD: [178, 178],
        brazoI: [[138, 207], 0], brazoD: [[136, 208], 0],
        portor: portorTumbado({ piernaI: [[140, 236], 180], piernaD: [[142, 236], 180], brazoI: [[91, 176], 90], brazoD: [[93, 177], 90] }) })
    ]
  },

  'ayo-hombros-pies': {
    suelo: true,
    fotogramas: [
      // 1. El portor, con las rodillas al pecho y los brazos hacia el techo; el ágil, de pie junto a su cabeza,
      // cogidos de las manos.
      postura({ fijo: ['pieI', [28, 237]], tronco: 158, cabeza: 148, piernaI: [1, 0], piernaD: [-1, 0],
        brazoI: [[58, 174], -90], brazoD: [[59, 175], -90],
        portor: portorTumbado({ piernaI: [205, 150], piernaD: [203, 148], brazoI: [[58, 174], 90], brazoD: [[59, 175], 90] }) }),
      // 2. Los pies del portor, en la parte de delante de sus hombros; el ágil se inclina y deja el peso en ellos.
      postura({ fijo: ['hombroI', [104, 166]], tronco: 100, cabeza: 70, piernaI: [[28, 237], 90], piernaD: [[27, 237], 90],
        brazoI: [[80, 176], -90], brazoD: [[81, 177], -90],
        portor: portorTumbado({ piernaI: [[104, 166], -90], piernaD: [[106, 167], -90], brazoI: [[80, 176], 90], brazoD: [[81, 177], 90] }) }),
      // 3. La cadera sube agrupada encima de los hombros, empujando fuerte en las manos.
      postura({ centroGiro: 'hombroI', fijo: ['hombroI', [104, 166]], tronco: 2, cabeza: -20, piernaI: [-100, 175], piernaD: [-98, 173],
        brazoI: [[80, 176], -90], brazoD: [[81, 177], -90],
        portor: portorTumbado({ piernaI: [[104, 166], -90], piernaD: [[106, 167], -90], brazoI: [[80, 176], 90], brazoD: [[81, 177], 90] }) }),
      // 4. El portor estira las piernas y el ágil, las suyas hacia el techo.
      postura({ apoyo: ['hombroI', 'pieI'], fijo: ['hombroI', [114, 156]], tronco: 0, cabeza: -15, piernaI: [180, 180], piernaD: [178, 178],
        brazoI: [[82, 176], -90], brazoD: [[83, 177], -90],
        portor: portorTumbado({ piernaI: [[114, 156], -90], piernaD: [[116, 157], -90], brazoI: [[82, 176], 90], brazoD: [[83, 177], 90] }) })
    ]
  },

  'ayo-estrella': {
    suelo: true,
    fotogramas: [
      // 1. El ágil, de pie junto a la cabeza del portor, con los hombros en sus pies y cogidos de las manos.
      postura({ fijo: ['hombroI', [104, 166]], tronco: 100, cabeza: 70, piernaI: [[28, 237], 90], piernaD: [[27, 237], 90],
        brazoI: [[80, 176], -90], brazoD: [[81, 177], -90],
        portor: portorTumbado({ piernaI: [[104, 166], -90], piernaD: [[106, 167], -90], brazoI: [[80, 176], 90], brazoD: [[81, 177], 90] }) }),
      // 2. Un saltito: la cadera, encima de los hombros, con las rodillas al pecho.
      postura({ centroGiro: 'hombroI', fijo: ['hombroI', [104, 166]], tronco: 2, cabeza: -24, arco: -4, piernaI: [-100, 175], piernaD: [-98, 173],
        brazoI: [[80, 176], -90], brazoD: [[81, 177], -90],
        portor: portorTumbado({ piernaI: [[104, 166], -90], piernaD: [[106, 167], -90], brazoI: [[80, 176], 90], brazoD: [[81, 177], 90] }) }),
      // 3. Abre las piernas en straddle (de perfil, hacia quien mira y hacia el fondo).
      postura({ fijo: ['hombroI', [104, 166]], tronco: 2, cabeza: -20, piernaI: [-122, -122, .62], piernaD: [-140, -140, .62],
        brazoI: [[80, 176], -90], brazoD: [[81, 177], -90],
        portor: portorTumbado({ piernaI: [[104, 166], -90], piernaD: [[106, 167], -90], brazoI: [[80, 176], 90], brazoD: [[81, 177], 90] }) }),
      // 4. El portor estira las piernas: los pies, encima de su cadera, y las manos, encima de los hombros.
      postura({ apoyo: ['hombroI', 'pieI'], fijo: ['hombroI', [114, 156]], tronco: 0, cabeza: -15, piernaI: [-122, -122, .62], piernaD: [-140, -140, .62],
        brazoI: [[82, 176], -90], brazoD: [[83, 177], -90],
        portor: portorTumbado({ piernaI: [[114, 156], -90], piernaD: [[116, 157], -90], brazoI: [[82, 176], 90], brazoD: [[83, 177], 90] }) })
    ]
  },

  'ayo-mano-mano': {
    suelo: true,
    fotogramas: [
      // 1. El portor, con los codos en el suelo y las palmas hacia arriba; el ágil, de pie junto a su cabeza.
      postura({ fijo: ['pieI', [34, 237]], piernaI: [1, 0], piernaD: [-1, 0], brazoI: [4, 10], brazoD: [-4, 6],
        portor: portorAntebrazos({}) }),
      // 2. El ágil se dobla y pone las manos en las suyas, con los hombros encima.
      postura({ fijo: ['pieI', [34, 237]], tronco: 110, cabeza: 60, piernaI: [0, 0], piernaD: [-1, 0],
        brazoI: [[80, 200], -90], brazoD: [[79, 200], -90], portor: portorAntebrazos({}) }),
      // 3. Salta con las piernas abiertas y la cadera llega encima de las manos; el portor estira los brazos.
      pinoPerfil({ fijo: ['manoI', [80, 174]], tronco: 5, cabeza: 10, piernaI: [-95, -95, .45], piernaD: [-85, -85, .45],
        portor: portorAntebrazos({ brazoI: [[80, 174], 90], brazoD: [[79, 175], 90] }) }),
      // 4. Las piernas, juntas arriba: el pino, en sus manos.
      pinoPerfil({ fijo: ['manoI', [80, 174]], portor: portorAntebrazos({ brazoI: [[80, 174], 90], brazoD: [[79, 175], 90] }) })
    ]
  },

  'ayo-de-pie-manos': {
    suelo: true,
    fotogramas: [
      // 1. El portor, con los codos en el suelo y las piernas arriba; el ágil se agarra a sus pies y sube un pie a su mano.
      postura({ en: [54, 170], tronco: 152, cabeza: 140, piernaI: [[80, 200], 90], piernaD: [[34, 237], 90],
        brazoI: [[97, 158], -90], brazoD: [[99, 157], -90],
        portor: portorAntebrazos({ piernaI: [195, 195], piernaD: [193, 193] }) }),
      // 2. Sube el otro pie a la otra mano y empieza a estirarse, apoyado en sus pies.
      postura({ en: [74, 154], tronco: 165, cabeza: 160, piernaI: [[80, 200], 90], piernaD: [[79, 200], 90],
        brazoI: [[97, 158], -90], brazoD: [[99, 157], -90],
        portor: portorAntebrazos({ piernaI: [195, 195], piernaD: [193, 193] }) }),
      // 3. El portor estira los brazos y el ágil suelta sus pies, con el peso un poco atrás.
      postura({ fijo: ['pieI', [80, 174]], tronco: 183, cabeza: 180, piernaI: [2, 0], piernaD: [0, -2], brazoI: [22, 12], brazoD: [18, 8],
        portor: portorAntebrazos({ piernaI: [195, 195], piernaD: [193, 193], brazoI: [[80, 174], 90], brazoD: [[79, 175], 90] }) }),
      // 4. El portor baja las piernas; el ágil, con el cuerpo recto, abre los brazos.
      postura({ fijo: ['pieI', [80, 174]], tronco: 181, cabeza: 180, piernaI: [2, 0], piernaD: [0, -2],
        brazoI: [98, 98], brazoD: [-98, -98], profundidad: { brazoI: 55, brazoD: -55 },
        portor: portorAntebrazos({ brazoI: [[80, 174], 90], brazoD: [[79, 175], 90] }) })
    ]
  },

  'ayo-brazos': {
    suelo: true,
    miraAlOtroLado: true,
    fotogramas: [
      // 1. El portor, boca arriba con los brazos estirados; el ágil, de pie a horcajadas de su cintura, se dobla
      // y pone las manos en la parte alta de sus brazos. El portor le sujeta los suyos, cerca de los hombros.
      postura({ en: [119, 169], tronco: 262, cabeza: 285, arco: 3, piernaI: [2, 0], piernaD: [-2, 0], brazoI: [[73, 215], 90], brazoD: [[71, 216], 90],
        portor: portorTumbado({ piernaI: [[142, 236], 180], piernaD: [[144, 236], 180], brazoI: [178, 178], brazoD: [180, 180] }) }),
      // 2. Con los cuatro brazos estirados, sube una pierna y empuja con la otra.
      postura({ giro: -54, fijo: ['manoI', [73, 215]], tronco: 316, cabeza: 325, brazoI: [-2, -2], brazoD: [-3, -3], piernaI: [142, 142], piernaD: [62, 40],
        portor: portorTumbado({ piernaI: [[142, 236], 180], piernaD: [[144, 236], 180], brazoI: [178, 178], brazoD: [180, 180] }) }),
      // 3. Las piernas, juntas arriba: el pino, con los hombros encima de los del portor.
      postura({ giro: -44, fijo: ['manoI', [73, 215]], tronco: 360, cabeza: 350, brazoI: [0, 0], brazoD: [-1, -1], piernaI: [180, 180], piernaD: [182, 182],
        portor: portorTumbado({ piernaI: [[142, 236], 180], piernaD: [[144, 236], 180], brazoI: [178, 178], brazoD: [180, 180] }) })
    ]
  },

  'ayo-pino-pies': {
    suelo: true,
    alto: 290,
    fotogramas: [
      // 1. El portor, boca arriba con las rodillas algo dobladas; el ágil, de pie junto a su cabeza, pone las manos en sus plantas.
      postura({ fijo: ['pieI', [58, 237]], tronco: 152, cabeza: 140, piernaI: [1, 0], piernaD: [-1, 0],
        brazoI: [[102, 174], -90], brazoD: [[103, 175], -90],
        portor: portorTumbado({ piernaI: [[102, 176], -90], piernaD: [[104, 177], -90], brazoI: [[104, 206], 180], brazoD: [[105, 207], 180] }) }),
      // 2. Se inclina hasta tener los hombros encima de sus pies, con los brazos estirados.
      postura({ fijo: ['manoI', [102, 174]], tronco: 158, cabeza: 130, brazoI: [-3, -3], brazoD: [-2, -2], piernaI: [-21, -21], piernaD: [-23, -23],
        portor: portorTumbado({ piernaI: [[102, 176], -90], piernaD: [[104, 177], -90], brazoI: [[104, 206], 180], brazoD: [[105, 207], 180] }) }),
      // 3. Salta y sube la cadera encima de las manos, con las rodillas al pecho.
      pinoPerfil({ fijo: ['manoI', [102, 174]], tronco: 5, cabeza: 10, arco: -6, brazoI: [-6, -6], brazoD: [-5, -5], piernaI: [-42, 170], piernaD: [-40, 168],
        portor: portorTumbado({ piernaI: [[102, 176], -90], piernaD: [[104, 177], -90], brazoI: [[104, 206], 180], brazoD: [[105, 207], 180] }) }),
      // 4. Estira las piernas hacia el techo, y el portor estira las suyas debajo.
      pinoPerfil({ fijo: ['manoI', [116, 153]], cabeza: 10, portor: portorTumbado({}) })
    ]
  },

  // Icarians. La miniatura es el paso en el que el ágil está en el aire. Entre lanzar y
  // recibir no hay `apoyo`: cada uno va por su lado.
  'ayo-pop-avion': {
    suelo: true,
    miraAlOtroLado: true,
    portada: 2,
    fotogramas: [
      // 1. En el avión, cogidos de las manos.
      avionIcarian(0, [75, 188]),
      // 2. El portor dobla las piernas; el ágil baja con él y deja caer un poco las suyas.
      avionIcarian(.9, [69, 195], { apoyo: ['cadera', 'pieI'], piernaI: [76, 76], piernaD: [74, 74] }),
      // 3. El portor estira las piernas: la cadera se despega de sus pies, en plancha.
      avionIcarian(0, [75, 173], { en: [126, 121], piernaI: [95, 95], piernaD: [93, 93] }),
      // 4. Lo recibe en los huesos de la cadera, cediendo con las piernas.
      avionIcarian(.6, [72, 191]),
      // 5. Estira las piernas: otra vez en el avión.
      avionIcarian(0, [75, 188], { apoyo: ['cadera', 'pieI'] })
    ]
  },

  'ayo-pop-trono': {
    suelo: true,
    miraAlOtroLado: true,
    portada: 2,
    fotogramas: [
      // 1. En el trono, con el portor agarrándole los tobillos.
      tronoIcarian(0),
      // 2. El portor dobla las piernas y el ágil baja sentado con él.
      tronoIcarian(.9, { apoyo: ['cadera', 'pieI'] }),
      // 3. Lanza y suelta los tobillos: el ágil sube sentado, con los brazos arriba.
      tronoIcarian(0, { en: [116, 112], brazoI: [-165, -170], brazoD: [-158, -164], portor: portorIcarian(0) }),
      // 4. Lo recibe bajo los glúteos, cediendo con las piernas.
      tronoIcarian(.6, { portor: portorIcarian(.6) }),
      // 5. Le agarra los tobillos y estira las piernas: el trono.
      tronoIcarian(0, { apoyo: ['cadera', 'pieI'] })
    ]
  },

  'ayo-avion-trono': {
    suelo: true,
    miraAlOtroLado: true,
    portada: 2,
    fotogramas: [
      // 1. En el avión, cogidos de las manos.
      avionIcarian(0, [75, 188]),
      // 2. El portor dobla las piernas; el ágil baja con él y deja caer un poco las suyas.
      avionIcarian(.9, [69, 195], { apoyo: ['cadera', 'pieI'], piernaI: [76, 76], piernaD: [74, 74] }),
      // 3. En el aire, el ágil se dobla por la cadera y trae las rodillas hacia el pecho.
      avionIcarian(0, [75, 173], { en: [122, 113], tronco: -78, cabeza: -84, arco: 6, piernaI: [-32, 52], piernaD: [-28, 56] }),
      // 4. Los pies del portor pasan debajo de los glúteos y lo recibe, casi sentado.
      avionIcarian(.6, [72, 174], { en: [107.6, 157.6], tronco: 222, cabeza: 214, arco: 3, piernaI: [-80, 14], piernaD: [-77, 17] }),
      // 5. Le agarra los tobillos y estira las piernas: el trono, con los brazos abiertos.
      tronoIcarian(0, { apoyo: ['cadera', 'pieI'], brazoI: [-135, -128], brazoD: [135, 128], profundidad: { brazoI: 40, brazoD: -40 } })
    ]
  },

  'ayo-trono-avion': {
    suelo: true,
    miraAlOtroLado: true,
    portada: 2,
    fotogramas: [
      // 1. En el trono, el ágil se inclina y el portor dobla un poco las piernas: se cogen de las manos.
      avionIcarian(.6, [72, 175], { en: [107.6, 157.6], tronco: 225, cabeza: 216, arco: 0, piernaI: [-88, 6], piernaD: [-86, 8] }),
      // 2. Dobla las piernas un poco más y el ágil baja con él.
      avionIcarian(1, [69, 183], { apoyo: ['cadera', 'pieI'], en: [102, 164], tronco: 230, cabeza: 222, arco: 0, piernaI: [-88, 8], piernaD: [-86, 10] }),
      // 3. En el aire, abre la cadera y lleva las piernas hacia atrás.
      avionIcarian(0, [75, 173], { en: [125, 119], tronco: -88, arco: 0, piernaI: [58, 84], piernaD: [54, 80] }),
      // 4. Llega en plancha: los pies del portor, en los huesos de la cadera, cediendo.
      avionIcarian(.6, [72, 191]),
      // 5. Estira las piernas hasta el avión.
      avionIcarian(0, [75, 188], { apoyo: ['cadera', 'pieI'] })
    ]
  },

  // El ágil mira a la izquierda, así que el mortal atrás gira hacia la derecha: la vuelta
  // entera son los dos `giro`.
  'ayo-mortal-trono': {
    suelo: true,
    alto: 290,
    miraAlOtroLado: true,
    portada: 3,
    fotogramas: [
      // 1. En el trono, con los tobillos sueltos.
      tronoIcarian(0, { portor: portorIcarian(0) }),
      // 2. El portor dobla las piernas, más que en el pop, y el ágil baja sentado con él.
      tronoIcarian(1, { apoyo: ['cadera', 'pieI'], portor: portorIcarian(1) }),
      // 3. Lanza: el ágil sube recto, con los brazos arriba, sin girar todavía.
      tronoIcarian(0, { en: [116, 92], brazoI: [-176, -178], brazoD: [-170, -172], piernaI: [-66, -10], piernaD: [-62, -6], portor: portorIcarian(0) }),
      // 4. Arriba, agrupa y gira hacia atrás.
      agrupado({ izquierda: true, giro: 200, en: [120, 28], tronco: -20, portor: portorIcarian(0) }),
      // 5. Abre sentado y el portor lo recibe bajo los glúteos, cediendo con las piernas.
      tronoIcarian(.6, { giro: 160, portor: portorIcarian(.6) }),
      // 6. Le agarra los tobillos y estira las piernas: el trono.
      tronoIcarian(0, { apoyo: ['cadera', 'pieI'] })
    ]
  },

  'acr-muslos': {
    suelo: true,
    fotogramas: [
      // 1. El portor, en sentadilla; el ágil, de pie delante y de espaldas a él.
      postura({ en: [143, 166], brazoI: [3, 8], brazoD: [-3, 6], piernaI: [2, 0], piernaD: [-2, 0],
        portor: portorSentadilla({}) }),
      // 2. Cogidos de las manos, el ágil sube un pie al muslo del portor, junto a la cadera.
      postura({ en: [113, 166], brazoI: [[91, 137], 0], brazoD: [[93, 139], 0], piernaI: [[91, 193], 90], piernaD: [3, 0],
        portor: portorSentadilla({ brazoI: [[91, 137], 0], brazoD: [[93, 139], 0] }) }),
      // 3. Sube el otro pie y estira las piernas; el portor le abraza los muslos.
      postura({ portorDelante: true, fijo: ['pieI', [91, 193]], brazoI: [4, 6], brazoD: [-2, 4], piernaI: [0, 0], piernaD: [-2, 0],
        portor: portorSentadilla({ tronco: 202, brazoI: [[98, 151], 0], brazoD: [[96, 152], 0] }) }),
      // 4. El portor estira los brazos y echa el peso atrás; el ágil sube los brazos.
      postura({ portorDelante: true, fijo: ['pieI', [91, 193]], tronco: 178, brazoI: [152, 158], brazoD: [206, 200], profundidad: { brazoI: 25, brazoD: -25 }, piernaI: [0, 0], piernaD: [-2, 0],
        portor: portorSentadilla({ tronco: 214, cabeza: 200, brazoI: [[99, 150], 0], brazoD: [[97, 151], 0] }) })
    ]
  },

  'acr-sentada-hombros': {
    suelo: true,
    fotogramas: [
      // 1. El portor, en cuclillas; el ágil, detrás, pasa una pierna por encima de su hombro.
      postura({ en: [66, 166], tronco: 182, brazoI: [[90, 152], 0], brazoD: [[88, 154], 0], piernaI: [100, 5], piernaD: [-3, 0],
        portor: portorCuclillas({}) }),
      // 2. Sentado en sus hombros, con los pies bajo sus axilas; el portor le agarra las rodillas.
      sentadaEnHombros(portorCuclillas),
      // 3. El portor se levanta empujando con las piernas.
      sentadaEnHombros(portorDePie, { apoyo: ['cadera', 'cuello'] }),
      // 4. El ágil, con el tronco recto encima, abre los brazos.
      sentadaEnHombros(portorDePie, { apoyo: ['cadera', 'cuello'], brazoI: [128, 122], brazoD: [-128, -122], profundidad: { brazoI: 40, brazoD: -40 } })
    ]
  },

  'acr-hombros': {
    suelo: true,
    alto: 290,
    fotogramas: [
      // 1. Desde la sentada en hombros, cogidos de las manos por encima de los hombros del portor.
      sentadaEnHombros(portorDePie, { manos: [116, 87], brazoI: [[116, 87], 90], brazoD: [[118, 89], 90],
        brazosPortor: { brazoI: [[116, 87], 90], brazoD: [[118, 89], 90] } }),
      // 2. Empujando en sus manos, sube los pies a sus hombros y se queda en cuclillas.
      enHombros(portorDePie({ brazoI: [[116, 87], 90], brazoD: [[118, 89], 90] }),
        { tronco: 152, cabeza: 165, piernaI: [118, -28], piernaD: [116, -30], brazoI: [[116, 87], 90], brazoD: [[118, 89], 90] }),
      // 3. Se pone de pie; el portor le suelta las manos y le agarra las pantorrillas.
      enHombros(portorDePie({ brazoI: [[110, 96], 90], brazoD: [[108, 97], 90] }), { brazoI: [24, 14], brazoD: [20, 10] }),
      // 4. Cuerpo recto y brazos abiertos; el portor, con las rodillas un poco dobladas.
      enHombros(portorDePie({ piernaI: [10, -8], piernaD: [8, -10], brazoI: [[110, 98], 90], brazoD: [[108, 99], 90] }),
        { apoyo: ['pieI', 'hombroI'], brazoI: [98, 98], brazoD: [-98, -98], profundidad: { brazoI: 55, brazoD: -55 } })
    ]
  },

  'acr-bajada-hombros': {
    suelo: true,
    alto: 290,
    fotogramas: [
      // 1. De pie en sus hombros, con las rodillas un poco dobladas, cogidos de las manos.
      enHombros(portorDePie({ brazoI: [176, 176], brazoD: [178, 178] }),
        { tronco: 176, cabeza: 180, piernaI: [45, -45], piernaD: [43, -47], brazoI: [[108.5, 66], 90], brazoD: [[110, 67], 90] }),
      // 2. Da un paso al frente y cae por delante del portor, con el cuerpo recto.
      postura({ en: [140, 98], tronco: 172, brazoI: [[129, 74], 180], brazoD: [[131, 75], 180], piernaI: [8, 0], piernaD: [4, -2],
        portor: portorDePie({ brazoI: [152, 152], brazoD: [154, 154] }) }),
      // 3. El portor baja los brazos poco a poco y frena la caída.
      postura({ en: [160, 150], tronco: 176, brazoI: [[142, 82], 180], brazoD: [[144, 83], 180], piernaI: [6, 0], piernaD: [3, -2],
        portor: portorDePie({ brazoI: [135, 135], brazoD: [137, 137] }) }),
      // 4. Aterriza de pie, con las rodillas dobladas, y se sueltan.
      postura({ fijo: ['pieI', [160, 237]], tronco: 165, piernaI: [40, -30], piernaD: [38, -32], brazoI: [70, 80], brazoD: [66, 76],
        portor: portorDePie({ brazoI: [60, 70], brazoD: [56, 66] }) })
    ]
  },

  'por-espalda': {
    suelo: true,
    fotogramas: [
      // 1. El portor, a cuatro patas; el ágil, de pie a su lado (detrás de él en el dibujo) y de frente.
      postura({ frente: true, en: [92, 166], piernaI: [-3, 0], piernaD: [3, 0], brazoI: [-10, -4], brazoD: [10, 4],
        portor: portorMesa({}) }),
      // 2. Sube un pie a su cadera y carga el peso poco a poco.
      postura({ frente: true, en: [92, 165], piernaI: [[73, 192], -90], piernaD: [[99, 237], 90], brazoI: [-60, -70], brazoD: [60, 70],
        profundidad: { piernaI: 20 }, portor: portorMesa({}) }),
      // 3. Sube el otro pie a sus hombros, con las rodillas un poco dobladas.
      postura({ frente: true, en: [91, 140], piernaI: [[73, 192], -90], piernaD: [[108, 181], 90], brazoI: [-75, -85], brazoD: [75, 85],
        portor: portorMesa({}) }),
      // 4. Estira las piernas y abre los brazos.
      postura({ frente: true, en: [92, 123], piernaI: [[73, 192], -90], piernaD: [[108, 181], 90], brazoI: [-96, -96], brazoD: [96, 96],
        profundidad: { brazoI: 10, brazoD: 10 }, portor: portorMesa({}) })
    ]
  },

  'por-pino-agarrado': {
    suelo: true,
    fotogramas: [
      // 1. El ágil, en zancada; el portor, de pie y de cara a él, con los brazos preparados.
      zancada(60, { portor: portorDePieIzq(154, { brazoI: [70, 125], brazoD: [66, 121] }) }),
      // 2. Manos al suelo y la pierna de atrás sube; el portor sube los brazos.
      apoyoManos(60, { giro: 104, portor: portorDePieIzq(154, { brazoI: [135, 150], brazoD: [131, 146] }) }),
      // 3. El portor le agarra las piernas por las pantorrillas y las coloca en la vertical.
      postura({ giro: 70, fijo: ['manoI', [126, 236]], tronco: 0, brazoI: [0, 0], brazoD: [2, 2], piernaI: [180, 180], piernaD: [178, 178],
        portor: portorDePieIzq(154, { brazoI: [[128, 74], 0], brazoD: [[130, 78], 0] }) }),
      // 4. El portor suelta una pierna y luego la otra: el ágil baja por el mismo camino.
      zancada(60, { giro: -174, portor: portorDePieIzq(154, { brazoI: [70, 125], brazoD: [66, 121] }) })
    ]
  },

  'por-contrapeso': {
    suelo: true,
    fotogramas: [
      // 1. Frente a frente, con las puntas de los pies casi tocándose, agarrados de las muñecas.
      postura({ fijo: ['pieI', [88, 237]], piernaI: [1, 0], piernaD: [-1, 0], brazoI: [[100, 158], 0], brazoD: [[101, 160], 0],
        portor: portorDePieIzq(112, { brazoI: [[100, 158], 0], brazoD: [[99, 160], 0] }) }),
      // 2. Los dos hacia atrás, con el cuerpo recto, hasta estirar los brazos.
      postura({ fijo: ['pieI', [88, 237]], tronco: 198, cabeza: 192, piernaI: [18, 18], piernaD: [20, 16],
        brazoI: [[100, 130], 0], brazoD: [[100, 132], 0],
        portor: portorDePieIzq(112, { tronco: 198, cabeza: 192, piernaI: [18, 18], piernaD: [20, 16], brazoI: [[100, 130], 0], brazoD: [[100, 132], 0] }) }),
      // 3. Bajan juntos a sentadilla, con la espalda recta.
      postura({ fijo: ['pieI', [88, 237]], tronco: 192, cabeza: 186, piernaI: [80, -20], piernaD: [81, -19],
        brazoI: [[100, 156], 0], brazoD: [[100, 158], 0],
        portor: portorDePieIzq(112, { tronco: 192, cabeza: 186, piernaI: [80, -20], piernaD: [81, -19], brazoI: [[100, 156], 0], brazoD: [[100, 158], 0] }) }),
      // 4. Suben a la vez, empujando con las piernas.
      postura({ fijo: ['pieI', [88, 237]], tronco: 198, cabeza: 192, piernaI: [18, 18], piernaD: [20, 16],
        brazoI: [[100, 130], 0], brazoD: [[100, 132], 0],
        portor: portorDePieIzq(112, { tronco: 198, cabeza: 192, piernaI: [18, 18], piernaD: [20, 16], brazoI: [[100, 130], 0], brazoD: [[100, 132], 0] }) })
    ]
  },

  'por-contrapeso-mismo-lado': {
    suelo: true,
    fotogramas: [
      // 1. Los dos de pie y mirando a la derecha: el ágil delante y el portor detrás.
      postura({ fijo: ['pieI', [104, 237]], piernaI: [1, 0], piernaD: [-1, 0], brazoI: [4, 10], brazoD: [-4, 6],
        portor: portorDePie({ fijo: ['pieI', [80, 237]] }) }),
      // 2. El ágil lleva los brazos atrás y el portor le agarra las muñecas.
      postura({ fijo: ['pieI', [104, 237]], piernaI: [1, 0], piernaD: [-1, 0], brazoI: [[93, 166], 90], brazoD: [[92, 168], 90],
        portor: portorDePie({ fijo: ['pieI', [80, 237]], brazoI: [[93, 166], -90], brazoD: [[92, 168], -90] }) }),
      // 3. El ágil se inclina hacia delante y el portor, hacia atrás, hasta estirar los brazos.
      postura({ fijo: ['pieI', [104, 237]], tronco: 157, cabeza: 154, piernaI: [-23, -23], piernaD: [-21, -25], brazoI: [[99, 130], 0], brazoD: [[98, 132], 0],
        portor: portorDePie({ fijo: ['pieI', [80, 237]], tronco: 196, cabeza: 190, piernaI: [16, 16], piernaD: [18, 14], brazoI: [[99, 130], 0], brazoD: [[98, 132], 0] }) }),
      // 4. Quietos, cada uno sujetando el peso del otro.
      postura({ fijo: ['pieI', [104, 237]], tronco: 156, cabeza: 166, piernaI: [-24, -24], piernaD: [-22, -26], brazoI: [[99, 129], 0], brazoD: [[98, 131], 0],
        portor: portorDePie({ fijo: ['pieI', [80, 237]], tronco: 197, cabeza: 188, piernaI: [17, 17], piernaD: [19, 15], brazoI: [[99, 129], 0], brazoD: [[98, 131], 0] }) })
    ]
  },

  'por-contrapeso-muslos': {
    suelo: true,
    fotogramas: [
      // 1. El portor, en sentadilla; el ágil, de pie delante y de cara a él, agarrados de las muñecas.
      postura({ fijo: ['pieI', [84, 237]], piernaI: [1, 0], piernaD: [-1, 0], brazoI: [[118, 160], 0], brazoD: [[119, 162], 0],
        portor: portorSentadillaIzq(126, { brazoI: [[118, 160], 90], brazoD: [[119, 162], 90] }) }),
      // 2. Sube un pie a su muslo, junto al pliegue de la cadera.
      postura({ en: [110, 170], tronco: 178, cabeza: 172, piernaI: [[137, 197], 90], piernaD: [[98, 237], 90],
        brazoI: [[132, 150], 0], brazoD: [[133, 152], 0],
        portor: portorSentadillaIzq(126, { brazoI: [[132, 150], 0], brazoD: [[133, 152], 0] }) }),
      // 3. Sube el otro pie y estira las piernas.
      postura({ fijo: ['pieI', [137, 197]], piernaI: [0, 0], piernaD: [-2, 0], brazoI: [[150, 118], 0], brazoD: [[151, 120], 0],
        portor: portorSentadillaIzq(126, { brazoI: [[150, 118], 0], brazoD: [[151, 120], 0] }) }),
      // 4. Los dos hacia atrás, con los brazos estirados.
      postura({ fijo: ['pieI', [137, 197]], tronco: 194, cabeza: 190, piernaI: [14, 14], piernaD: [12, 12],
        brazoI: [[142, 120], 0], brazoD: [[143, 122], 0],
        portor: portorSentadillaIzq(126, { tronco: 214, cabeza: 200, brazoI: [[142, 120], 0], brazoD: [[143, 122], 0] }) })
    ]
  },

  'por-contrapeso-un-brazo': {
    suelo: true,
    fotogramas: [
      // 1. Frente a frente, con los brazos cruzados: cada mano, con la misma mano del otro.
      postura({ fijo: ['pieI', [88, 237]], piernaI: [1, 0], piernaD: [-1, 0], brazoI: [[107, 146], 0], brazoD: [[107, 162], 0],
        portor: portorDePieIzq(126, { brazoI: [[107, 162], 0], brazoD: [[107, 146], 0] }) }),
      // 2. Sube un pie a su muslo mientras el portor dobla las rodillas.
      postura({ en: [110, 170], tronco: 178, cabeza: 172, piernaI: [[137, 197], 90], piernaD: [[98, 237], 90],
        brazoI: [[133, 144], 0], brazoD: [[133, 156], 0],
        portor: portorSentadillaIzq(126, { brazoI: [[133, 156], 0], brazoD: [[133, 144], 0] }) }),
      // 3. Sube el otro pie y los dos se echan hacia atrás, con los brazos estirados.
      postura({ fijo: ['pieI', [137, 197]], tronco: 194, cabeza: 190, piernaI: [14, 14], piernaD: [12, 12],
        brazoI: [[142, 118], 0], brazoD: [[142, 124], 0],
        portor: portorSentadillaIzq(126, { tronco: 214, cabeza: 200, brazoI: [[142, 124], 0], brazoD: [[142, 118], 0] }) }),
      // 4. Sueltan una mano y abren ese brazo, con los hombros de frente.
      postura({ fijo: ['pieI', [137, 197]], tronco: 194, cabeza: 188, piernaI: [14, 14], piernaD: [12, 12],
        brazoI: [-118, -112], brazoD: [[142, 121], 0], profundidad: { brazoI: 25 },
        portor: portorSentadillaIzq(126, { tronco: 214, cabeza: 200, brazoI: [-166, -170], brazoD: [[142, 121], 0] }) })
    ]
  },

  'por-contrapeso-nuca': {
    suelo: true,
    fotogramas: [
      // 1. En el contrapeso en muslos, los dos hacia atrás.
      postura({ fijo: ['pieI', [137, 197]], tronco: 194, cabeza: 190, piernaI: [14, 14], piernaD: [12, 12],
        brazoI: [[142, 120], 0], brazoD: [[143, 122], 0],
        portor: portorSentadillaIzq(126, { tronco: 214, cabeza: 200, brazoI: [[142, 120], 0], brazoD: [[143, 122], 0] }) }),
      // 2. Un pie pasa por encima del hombro del portor y se engancha detrás de su nuca.
      postura({ fijo: ['pieI', [137, 197]], tronco: 198, cabeza: 190, piernaI: [14, 14], piernaD: [[185, 146], 180],
        brazoI: [[142, 120], 0], brazoD: [[143, 122], 0],
        portor: portorSentadillaIzq(126, { tronco: 212, cabeza: 200, brazoI: [[142, 120], 0], brazoD: [[143, 122], 0] }) }),
      // 3. Sueltan una mano.
      postura({ fijo: ['pieI', [137, 197]], tronco: 200, cabeza: 192, piernaI: [14, 14], piernaD: [[185, 146], 180],
        brazoI: [-128, -124], brazoD: [[142, 121], 0], profundidad: { brazoI: 25 },
        portor: portorSentadillaIzq(126, { tronco: 212, cabeza: 200, brazoI: [-166, -170], brazoD: [[142, 121], 0] }) }),
      // 4. Sueltan también la otra y abren los brazos.
      postura({ fijo: ['pieI', [137, 197]], tronco: 200, cabeza: 190, piernaI: [14, 14], piernaD: [[185, 146], 180],
        brazoI: [-128, -124], brazoD: [168, 164], profundidad: { brazoI: 25, brazoD: -25 },
        portor: portorSentadillaIzq(126, { tronco: 212, cabeza: 200, brazoI: [-166, -170], brazoD: [-20, -14] }) })
    ]
  },

  'por-angel': {
    suelo: true,
    fotogramas: [
      // 1. Frente a frente: el portor, con las rodillas dobladas y las manos en su cadera; el ágil le agarra las muñecas.
      postura({ fijo: ['pieI', [88, 237]], piernaI: [1, 0], piernaD: [-1, 0], brazoI: [[93, 164], -90], brazoD: [[94, 166], -90],
        portor: portorDePieIzq(114, { tronco: 175, piernaI: [30, -15], piernaD: [28, -17], brazoI: [[92, 164], 90], brazoD: [[93, 166], 90] }) }),
      // 2. Salta empujando en sus muñecas; el portor estira las piernas y sube los brazos.
      postura({ en: [110, 80], tronco: 150, cabeza: 140, piernaI: [-28, -28], piernaD: [-30, -30],
        brazoI: [[112, 82], -90], brazoD: [[113, 84], -90],
        portor: portorDePieIzq(114, { brazoI: [[112, 82], -90], brazoD: [[113, 84], -90] }) }),
      // 3. Pasa por encima, tumbado boca abajo con los huesos de la cadera en sus manos, aún agarrado a sus muñecas.
      postura({ en: [103, 62], tronco: 90, cabeza: 98, arco: 3, piernaI: [-90, -90], piernaD: [-88, -88],
        brazoI: [[114, 66], 90], brazoD: [[115, 67], 90],
        portor: portorDePieIzq(114, { brazoI: [[114, 66], 90], brazoD: [[115, 67], 90] }) }),
      // 4. Suelta las muñecas, abre los brazos y abre un poco el pecho.
      postura({ apoyo: ['cadera', 'manoI'], en: [102, 61], tronco: 96, cabeza: 114, arco: 7, piernaI: [-98, -98], piernaD: [-96, -96],
        brazoI: [30, 35], brazoD: [-20, -25], profundidad: { brazoI: 45, brazoD: -45 },
        portor: portorDePieIzq(114, { brazoI: [[114, 66], 90], brazoD: [[115, 67], 90] }) })
    ]
  },

  'por-angel-espalda': {
    suelo: true,
    fotogramas: [
      // 1. El ágil, de pie y de espaldas al portor; el portor, con las rodillas dobladas y las manos en sus lumbares.
      postura({ fijo: ['pieI', [112, 237]], piernaI: [1, 0], piernaD: [-1, 0], brazoI: [4, 10], brazoD: [-4, 6],
        portor: portorDePie({ fijo: ['pieI', [82, 237]], tronco: 175, piernaI: [30, -15], piernaD: [28, -17],
          brazoI: [[107, 158], -90], brazoD: [[108, 160], -90] }) }),
      // 2. Salta hacia arriba con el cuerpo recto; el portor estira las piernas y sube los brazos.
      postura({ apoyo: ['cadera', 'manoI'], en: [106, 96], piernaI: [0, 0], piernaD: [-2, 0], brazoI: [4, 10], brazoD: [-4, 6],
        portor: portorDePie({ fijo: ['pieI', [82, 237]], brazoI: [[101, 88], -90], brazoD: [[102, 90], -90] }) }),
      // 3. Brazos del portor estirados: el ágil, tumbado de espaldas en sus manos.
      postura({ apoyo: ['cadera', 'manoI'], en: [99, 61], tronco: -90, cabeza: -88, arco: 3, piernaI: [90, 90], piernaD: [92, 92], brazoI: [88, 88], brazoD: [92, 92],
        portor: portorDePie({ fijo: ['pieI', [82, 237]], brazoI: [[88, 66], -90], brazoD: [[89, 67], -90] }) }),
      // 4. Abre los brazos y el pecho y alarga el cuerpo.
      postura({ apoyo: ['cadera', 'manoI'], en: [101, 61], tronco: -82, cabeza: -58, arco: 8, piernaI: [86, 86], piernaD: [84, 84],
        brazoI: [-30, -40], brazoD: [22, 28], profundidad: { brazoI: 45, brazoD: -45 },
        portor: portorDePie({ fijo: ['pieI', [82, 237]], brazoI: [[88, 66], -90], brazoD: [[89, 67], -90] }) })
    ]
  },

  'por-pino-hombros': {
    suelo: true,
    alto: 310,
    fotogramas: [
      // 1. El portor, en sentadilla con las manos en estribo; el ágil mete un pie y apoya las manos en sus hombros.
      postura({ en: [112, 172], tronco: 160, cabeza: 178, piernaI: [[141, 182], 90], piernaD: [[94, 237], 90],
        brazoI: [[153, 133], 0], brazoD: [[154, 135], 0],
        portor: postura(aLaIzquierda({ fijo: ['pieI', [138, 237]], tronco: 175, cabeza: 180, piernaI: [55, -15], piernaD: [53, -17],
          brazoI: [[141, 184], 0], brazoD: [[140, 185], 0] })) }),
      // 2. El portor se levanta y sube las manos; el ágil empuja y sube la cadera por encima de su cabeza.
      pinoPerfil({ fijo: ['manoI', [138, 116]], tronco: 5, cabeza: -35, brazoD: [1, 1], piernaI: [-95, -95, .45], piernaD: [-85, -85, .45],
        portor: portorDePieIzq(138, { brazoI: [[128, 100], 0], brazoD: [[129, 102], 0] }) }),
      // 3. Las piernas, juntas arriba; el portor le agarra los brazos por encima de los codos.
      pinoPerfil({ fijo: ['manoI', [138, 116]], cabeza: -35, brazoD: [1, 1],
        portor: portorDePieIzq(138, { brazoI: [[136, 86], -90], brazoD: [[137, 88], -90] }) }),
      // 4. El portor le suelta los brazos y equilibra con las piernas.
      pinoPerfil({ fijo: ['manoI', [138, 116]], cabeza: -35, brazoD: [1, 1], profundidadPortor: { brazoI: 40, brazoD: -40 },
        portor: portorDePieIzq(138, { brazoI: [40, 30], brazoD: [-30, -40] }) })
    ]
  },

  'por-mano-a-mano': {
    suelo: true,
    alto: 360,
    fotogramas: [
      // 1. De pie en sus hombros: el portor sube los brazos y el ágil se dobla y pone las manos en las suyas.
      enHombros(portorDePie({ brazoI: [[108, 66], 90], brazoD: [[109, 67], 90] }),
        { tronco: 128, cabeza: 95, arco: -4, piernaI: [14, 14], piernaD: [15, 15], brazoI: [[108, 66], 180], brazoD: [[109, 67], 180] }),
      // 2. Salta de sus hombros hasta el pino en sus manos.
      pinoPerfil({ fijo: ['manoI', [108, 66]], portor: portorDePie({ brazoI: [[108, 66], 90], brazoD: [[109, 67], 90] }) }),
      // 3. El portor baja las manos a la altura de los hombros: codos delante y antebrazos en vertical.
      pinoPerfil({ fijo: ['manoI', [119.7, 93]], portor: portorDePie({ brazoI: [90, 180, .55, 1], brazoD: [92, 182, .55, 1] }) }),
      // 4. Empuja hasta estirar los brazos: una línea recta de pies a pies.
      pinoPerfil({ fijo: ['manoI', [105, 66]], portor: portorDePie({ brazoI: [[105, 66], 90], brazoD: [[106, 67], 90] }) })
    ]
  },

  'por-mano-a-mano-sentado': {
    suelo: true,
    alto: 300,
    fotogramas: [
      // 1. El portor, sentado con las piernas cruzadas; el ágil, de pie en sus hombros, se dobla y pone las manos en las suyas.
      enHombros(portorSentado({ brazoI: [[100, 130], 90], brazoD: [[101, 131], 90] }),
        { tronco: 128, cabeza: 95, arco: -4, piernaI: [14, 14], piernaD: [15, 15], brazoI: [[100, 130], 180], brazoD: [[101, 131], 180] }),
      // 2. Los hombros, encima de las manos: los pies se despegan y la cadera sube agrupada.
      pinoPerfil({ fijo: ['manoI', [100, 130]], tronco: 8, cabeza: 0, arco: -6, brazoI: [-8, -8], brazoD: [-6, -6], piernaI: [-38, 168], piernaD: [-36, 166],
        portor: portorSentado({ brazoI: [[100, 130], 90], brazoD: [[101, 131], 90] }) }),
      // 3. Estira las piernas: el pino, en línea con los brazos y la espalda del portor.
      pinoPerfil({ fijo: ['manoI', [98, 130]], cabeza: 8, portor: portorSentado({ brazoI: [[98, 130], 90], brazoD: [[99, 131], 90] }) })
    ]
  },

  'por-mano-pie': {
    suelo: true,
    alto: 340,
    fotogramas: [
      // 1. De pie en sus hombros: el portor sube un brazo y el ágil pone un pie en su mano y pasa el peso.
      postura({ en: [106, 42], tronco: 176, cabeza: 180, piernaI: [[110, 66], 90], piernaD: [[105, 112], 90],
        brazoI: [100, 100], brazoD: [-100, -100], profundidad: { brazoI: 50, brazoD: -50 },
        portor: portorDePie({ brazoI: [[110, 66], 90], brazoD: [-4, 6] }) }),
      // 2. Empuja con el otro pie y lo pone en la otra mano.
      postura({ fijo: ['pieI', [109, 66]], piernaI: [1, 0], piernaD: [-1, 0],
        brazoI: [100, 100], brazoD: [-100, -100], profundidad: { brazoI: 50, brazoD: -50 },
        portor: portorDePie({ brazoI: [[109, 66], 90], brazoD: [[108, 67], 90] }) }),
      // 3. El portor baja las manos a la altura de los hombros; el ágil, con el cuerpo recto.
      postura({ fijo: ['pieI', [119.7, 93]], piernaI: [1, 0], piernaD: [-1, 0], brazoI: [20, 15], brazoD: [16, 11],
        portor: portorDePie({ brazoI: [90, 180, .55, 1], brazoD: [92, 182, .55, 1] }) }),
      // 4. El ágil abre los brazos.
      postura({ fijo: ['pieI', [119.7, 93]], piernaI: [1, 0], piernaD: [-1, 0],
        brazoI: [98, 98], brazoD: [-98, -98], profundidad: { brazoI: 55, brazoD: -55 },
        portor: portorDePie({ brazoI: [90, 180, .55, 1], brazoD: [92, 182, .55, 1] }) })
    ]
  },

  'ban-plataforma': {
    suelo: true,
    alto: 250,
    fotogramas: [
      // 1. Los portores, frente a frente y agarrados de las muñecas: la plataforma. El ágil, de pie entre ellos.
      postura({ frente: true, en: [100, 166], piernaI: [-3, 0], piernaD: [3, 0], brazoI: [-3, -1], brazoD: [3, 1],
        ...banquineros() }),
      // 2. Plié de los portores; el ágil, con las manos en sus hombros, salta a la plataforma en cuclillas.
      postura({ frente: true, en: [100, 136], piernaI: [[97, 177], -90], piernaD: [[103, 177], 90],
        brazoI: [[76.5, 130], -90], brazoD: [[123.5, 130], 90], profundidad: { piernaI: 25, piernaD: 25 },
        ...banquineros({ plie: 1 }) }),
      // 3. Estiran las piernas a la vez: el ágil, de pie en la plataforma.
      postura({ apoyo: ['pieI', 'manoI'], frente: true, en: [100, 97], piernaI: [[97, 168], -90], piernaD: [[103, 168], 90], brazoI: [-3, -1], brazoD: [3, 1],
        ...banquineros() }),
      // 4. Brazos arriba y mirada al frente.
      postura({ frente: true, en: [100, 97], piernaI: [[97, 168], -90], piernaD: [[103, 168], 90], brazoI: [205, 205], brazoD: [155, 155],
        profundidad: { brazoI: 8, brazoD: 8 }, ...banquineros() })
    ]
  },

  'ban-ritmo': {
    suelo: true,
    alto: 250,
    portada: 3,
    fotogramas: [
      // 1. En la plataforma, de pie y quieto.
      enPlataformaF(168, banquineros()),
      // 2. Solo los portores: bajan en plié, con los brazos quietos.
      enPlataformaF(177, { apoyo: ['pieI', 'manoI'], ...banquineros({ plie: 1 }) }),
      // 3. Solo el ágil: flexiona las piernas.
      flexionPlataformaF(168, 15, banquineros()),
      // 4. Todos a la vez, abajo.
      flexionPlataformaF(177, 15, banquineros({ plie: 1 })),
      // 5. Y todos a la vez, arriba: el ágil empuja de vuelta a la plataforma.
      enPlataformaF(168, { apoyo: ['pieI', 'manoI'], ...banquineros() })
    ]
  },

  'ban-vuelta-plataforma': {
    suelo: true,
    alto: 300,
    portada: 2,
    fotogramas: [
      // 1. En la plataforma, de pie y con los brazos abajo.
      enPlataformaF(168, banquineros()),
      // 2. Plié de los portores, y el ágil flexiona con ellos.
      flexionPlataformaF(177, 15, banquineros({ plie: 1 })),
      // 3. Estiran las piernas y lo empujan sin soltarse: un salto recto, despegándose solo un poco.
      enPlataformaF(128, { brazoI: [-16, -10], brazoD: [16, 10], ...banquineros({ brazoI: [[100, 143], -90], brazoD: [[98, 144], -90] }) }),
      // 4. Vuelve a la plataforma y todos amortiguan.
      flexionPlataformaF(177, 18, banquineros({ plie: 1 })),
      // 5. De pie, listo para el siguiente.
      enPlataformaF(168, { apoyo: ['pieI', 'manoI'], ...banquineros() })
    ]
  },

  'ban-plataforma-alta': {
    suelo: true,
    alto: 340,
    portada: 3,
    fotogramas: [
      // 1. En la plataforma, de pie.
      enPlataformaF(168, banquineros()),
      // 2. Plié de los portores, y el ágil flexiona con ellos.
      flexionPlataformaF(177, 15, banquineros({ plie: 1 })),
      // 3. Estiran las piernas y suben la plataforma hasta estirar los brazos por encima de la cabeza.
      enPlataformaF(72, { apoyo: ['pieI', 'manoI'], ...banquineros({ brazoI: [[100, 72], -90], brazoD: [[98, 73], -90] }) }),
      // 4. Aguantan arriba: el ágil abre los brazos.
      enPlataformaF(72, { apoyo: ['pieI', 'manoI'], brazoI: [-100, -96], brazoD: [100, 96], profundidad: { brazoI: 12, brazoD: 12 }, ...banquineros({ brazoI: [[100, 72], -90], brazoD: [[98, 73], -90] }) }),
      // 5. Bajan la plataforma a su sitio y amortiguan.
      flexionPlataformaF(177, 15, banquineros({ plie: 1 }))
    ]
  },

  'ban-salto': {
    suelo: true,
    alto: 330,
    portada: 2,
    fotogramas: [
      // 1. En la plataforma, de pie y con los brazos abajo.
      postura({ frente: true, en: [100, 97], piernaI: [[97, 168], -90], piernaD: [[103, 168], 90], brazoI: [-3, -1], brazoD: [3, 1],
        ...banquineros() }),
      // 2. Plié de los portores, y el ágil flexiona un poco con ellos.
      postura({ apoyo: ['pieI', 'manoI'], frente: true, en: [100, 112], piernaI: [[97, 177], -90], piernaD: [[103, 177], 90], brazoI: [-20, -14], brazoD: [20, 14],
        profundidad: { piernaI: 15, piernaD: 15 }, ...banquineros({ plie: 1 }) }),
      // 3. Lanzan: el ágil sale recto hacia arriba, con los brazos arriba.
      postura({ frente: true, en: [100, 20], piernaI: [-2, -2], piernaD: [2, 2], brazoI: [196, 196], brazoD: [164, 164],
        ...banquineros({ brazoI: [182, 182], brazoD: [186, 186] }) }),
      // 4. Cae de pie, con las rodillas dobladas, y lo recogen por los brazos.
      postura({ frente: true, en: [100, 182], piernaI: [[96, 237], -90], piernaD: [[104, 237], 90], brazoI: [-14, -6], brazoD: [14, 6],
        profundidad: { piernaI: 20, piernaD: 20 },
        ...banquineros({ plie: 1, brazoI: [[84.5, 156], -90], brazoD: [[82, 182], -90] }) })
    ]
  },

  'ban-cuna': {
    suelo: true,
    alto: 330,
    fotogramas: [
      // 1. En la plataforma, de pie.
      postura({ frente: true, en: [100, 97], piernaI: [[97, 168], -90], piernaD: [[103, 168], 90], brazoI: [-3, -1], brazoD: [3, 1],
        ...banquineros() }),
      // 2. Plié más profundo, y el ágil flexiona con ellos.
      postura({ apoyo: ['pieI', 'manoI'], frente: true, en: [100, 117], piernaI: [[97, 177], -90], piernaD: [[103, 177], 90], brazoI: [-20, -14], brazoD: [20, 14],
        profundidad: { piernaI: 20, piernaD: 20 }, ...banquineros({ plie: 1 }) }),
      // 3. Arriba, se sienta en el aire con las piernas estiradas al frente.
      postura({ frente: true, en: [100, 40], piernaI: [-24, -24, .55], piernaD: [24, 24, .55], brazoI: [-60, -60, .7], brazoD: [60, 60, .7],
        profundidad: { piernaI: 34, piernaD: 34, brazoI: 30, brazoD: 30 },
        ...banquineros({ brazoI: [182, 182], brazoD: [186, 186] }) }),
      // 4. Lo recogen en cuna, una mano bajo los muslos y otra en la cintura, y amortiguan doblando las piernas.
      postura({ frente: true, en: [100, 136], piernaI: [-24, -24, .55], piernaD: [24, 24, .55], brazoI: [-60, -60, .7], brazoD: [60, 60, .7],
        profundidad: { piernaI: 34, piernaD: 34, brazoI: 30, brazoD: 30 },
        ...banquineros({ plie: 1, brazoI: [[92, 150], -90], brazoD: [[95, 118], -90] }) })
    ]
  },

  'ban-mortal-suelo': {
    suelo: true,
    alto: 350,
    portada: 3,
    fotogramas: [
      // 1. En la plataforma, de pie y con los brazos abajo.
      enPlataforma(160, banquinerosLado()),
      // 2. Plié de los portores, y el ágil flexiona un poco con ellos.
      flexionPlataforma(173, banquinerosLado({ plie: 1 })),
      // 3. Lanzan y sueltan, con los brazos arriba; el ágil sale recto hacia arriba.
      despegue(banquinerosLado({ sueltas: true })),
      // 4. Arriba, agrupa y gira hacia atrás.
      mortalArriba(banquinerosLado({ sueltas: true })),
      // 5. Cae de pie, con las rodillas dobladas, y lo recogen por el brazo y la muñeca.
      postura({ giro: -110, fijo: ['pieI', [110, 237]], tronco: 170, piernaI: [42, -12], piernaD: [40, -14], brazoI: [30, 100], brazoD: [28, 98],
        ...banquinerosLado({ plie: .6, a: { manoI: [108, 145], manoD: [138, 148] }, b: { manoI: [138, 148], manoD: [108, 145] } }) })
    ]
  },

  'ban-mortal-cuna': {
    suelo: true,
    alto: 350,
    fotogramas: [
      // 1. En la plataforma, de pie.
      enPlataforma(160, banquinerosLado()),
      // 2. Plié de los portores, y el ágil flexiona con ellos.
      flexionPlataforma(173, banquinerosLado({ plie: 1 })),
      // 3. Lanzan y sueltan; el ágil sale recto hacia arriba.
      despegue(banquinerosLado({ sueltas: true })),
      // 4. Arriba, agrupa y gira hacia atrás.
      mortalArriba(banquinerosLado({ sueltas: true })),
      // 5. Abre sentado, con las piernas al frente, y lo recogen en cuna: una mano
      // en la cintura y otra bajo los muslos.
      postura({ giro: -145, en: [104, 142], tronco: 205, cabeza: 195, piernaI: [95, 95], piernaD: [93, 93], brazoI: [120, 120], brazoD: [116, 116],
        ...banquinerosLado({ plie: .8, a: { manoI: [97, 128], manoD: [132, 140] }, b: { manoI: [132, 140], manoD: [97, 128] } }) })
    ]
  },

  'ban-mortal-plataforma': {
    suelo: true,
    alto: 350,
    portada: 4,
    fotogramas: [
      // 1. En la plataforma, de pie y con los brazos abajo.
      enPlataforma(160, banquinerosLado()),
      // 2. Plié de los portores, y el ágil flexiona con ellos.
      flexionPlataforma(173, banquinerosLado({ plie: 1 })),
      // 3. Lanzan sin soltarse y suben la plataforma por encima de la cabeza.
      despegue(banquinerosLado({ arriba: true })),
      // 4. Arriba, agrupa y gira hacia atrás.
      mortalArriba(banquinerosLado({ arriba: true })),
      // 5. Cae de pie en la plataforma, arriba, y los portores amortiguan.
      enPlataformaArriba({ giro: -116, brazoI: [140, 140], brazoD: [136, 136], ...banquinerosLado({ plie: 1, arriba: true }) }),
      // 6. Bajan la plataforma a su sitio: de pie, listo para el siguiente.
      enPlataforma(160, { apoyo: ['pieI', 'manoI'], ...banquinerosLado() })
    ]
  },

  'ban-cascada': {
    suelo: true,
    alto: 350,
    fotogramas: [
      // 1. En la plataforma, de pie y con los brazos arriba.
      enPlataforma(160, { brazoI: [176, 176], brazoD: [182, 182], ...banquinerosLado() }),
      // 2. Plié de los portores, y el ágil flexiona con ellos.
      flexionPlataforma(173, { brazoI: [168, 168], brazoD: [172, 172], ...banquinerosLado({ plie: 1 }) }),
      // 3. Lanzan y suben la plataforma; el ágil dobla la cadera y va con las
      // manos hacia ella, gira hacia delante.
      postura({ giro: 152, en: [92, -30], tronco: 20, cabeza: 10, piernaI: [-70, -70], piernaD: [-72, -72], brazoI: [-4, -4], brazoD: [-2, -2],
        ...banquinerosLado({ arriba: true }) }),
      // 4. Pino en la plataforma, y los portores amortiguan.
      pinoPerfil({ giro: 20, fijo: ['manoI', [100, 84]], ...banquinerosLado({ plie: 1, arriba: true }) }),
      // 5. Estiran las piernas con la plataforma arriba: el pino, quieto.
      pinoPerfil({ apoyo: ['manoI', 'manoI'], fijo: ['manoI', [100, 71]], ...banquinerosLado({ arriba: true }) })
    ]
  },

  'ban-courbette': {
    suelo: true,
    alto: 350,
    portada: 2,
    fotogramas: [
      // 1. Pino en la plataforma, por encima de la cabeza de los portores.
      pinoPerfil({ fijo: ['manoI', [100, 71]], ...banquinerosLado({ arriba: true }) }),
      // 2. Plié de los portores, con el pino tenso.
      pinoPerfil({ apoyo: ['manoI', 'manoI'], fijo: ['manoI', [100, 84]], ...banquinerosLado({ plie: 1, arriba: true }) }),
      // 3. Lanzan; el ágil empuja con los hombros y baja las piernas, doblando la cadera.
      postura({ giro: -30, fijo: ['manoI', [100, 60]], tronco: 30, cabeza: 20, piernaI: [-60, -60], piernaD: [-62, -62], brazoI: [0, 0], brazoD: [2, 2],
        ...banquinerosLado({ plataforma: [100, 64] }) }),
      // 4. Cae de pie en la plataforma, arriba, y los portores amortiguan.
      enPlataformaArriba({ giro: -146, brazoI: [170, 170], brazoD: [174, 174], ...banquinerosLado({ plie: 1, arriba: true }) }),
      // 5. Bajan la plataforma a su sitio: de pie, listo para el siguiente.
      enPlataforma(160, { apoyo: ['pieI', 'manoI'], ...banquinerosLado() })
    ]
  },

  'acb-voltereta-adelante': {
    suelo: true,
    portada: 1,
    fotogramas: [
      // 1. En cuclillas, con los brazos al frente.
      postura({ fijo: ['pieI', [55, 237]], tronco: 150, cabeza: 140, arco: -5, piernaI: [105, -15], piernaD: [103, -17], brazoI: [85, 80], brazoD: [80, 75] }),
      // 2. Manos en el suelo y barbilla al pecho; la cadera sube.
      postura({ giro: 108, en: [60, 172], tronco: 42, cabeza: 0, arco: -8, piernaI: [[55, 237], 90], piernaD: [[53, 237], 90],
        brazoI: [[100, 235], 90], brazoD: [[98, 235], 90] }),
      // 3. Rueda por la nuca y la espalda y llega sentado, hecho una bola.
      agrupado({ giro: 187, en: [128, 224], tronco: 215 }),
      // 4. Se levanta sin apoyar las manos.
      erguido(146, { giro: 35, brazoI: [120, 120], brazoD: [116, 116] })
    ]
  },

  'acb-voltereta-atras': {
    suelo: true,
    portada: 2,
    fotogramas: [
      // 1. En cuclillas, de espaldas a la colchoneta, con la barbilla al pecho.
      postura({ fijo: ['pieI', [140, 237]], tronco: 160, cabeza: 130, arco: -6, piernaI: [105, -15], piernaD: [103, -17], brazoI: [80, 75], brazoD: [76, 72] }),
      // 2. Las manos junto a las orejas, con los dedos hacia los hombros.
      postura({ fijo: ['pieI', [140, 237]], tronco: 162, cabeza: 130, arco: -7, piernaI: [105, -15], piernaD: [103, -17], brazoI: [128, -84], brazoD: [124, -88] }),
      // 3. Rueda por la espalda hasta apoyar las manos detrás de la cabeza.
      agrupado({ giro: -160, en: [113, 184], tronco: 320, cabeza: 250, brazoI: [[72, 236], 180], brazoD: [[70, 236], 180] }),
      // 4. Empuja con las manos, pasa las rodillas por encima y cae en cuclillas.
      postura({ giro: -160, fijo: ['pieI', [58, 237]], tronco: 120, cabeza: 105, arco: -7, piernaI: [105, -15], piernaD: [103, -17],
        brazoI: [[72, 236], -90], brazoD: [[70, 236], -90] })
    ]
  },

  'acb-pino': {
    suelo: true,
    posicion: 2,
    portada: 2,
    fotogramas: [
      // 1. Paso corto al frente con los brazos arriba.
      zancada(56, { piernaI: [28, -2], piernaD: [-18, -18] }),
      // 2. Manos al suelo, cerca del pie de delante, y la pierna de atrás sube.
      apoyoManos(56, { giro: 104, fijo: ['manoI', [100, 236]], brazoI: [12, 12], brazoD: [14, 14] }),
      // 3. Piernas juntas arriba: cuerpo recto y hombros empujando el suelo.
      postura({ giro: 70, fijo: ['manoI', [100, 236]], tronco: 0, brazoI: [0, 0], brazoD: [2, 2], piernaI: [180, 180], piernaD: [178, 178] }),
      // 4. Baja una pierna, con las manos todavía en el suelo.
      apoyoManos(56, { giro: -70, fijo: ['manoI', [100, 236]], brazoI: [12, 12], brazoD: [14, 14] }),
      // 5. Empuja el suelo y sube a la zancada.
      zancada(56, { giro: -104, piernaI: [28, -2], piernaD: [-18, -18] })
    ]
  },

  'ver-pared': {
    suelo: true,
    aparato: PARED,
    fotogramas: [
      // 1. En plancha, con los pies junto a la pared.
      postura({ fijo: ['pieI', [40, 236]], piernaI: [-63, -63], piernaD: [-63, -63], tronco: 116, cabeza: 110,
        brazoI: [[146, 236], -90], brazoD: [[144, 236], -90] }),
      // 2. Los pies suben por la pared: el cuerpo, en L, con la cadera encima de los hombros.
      postura({ en: [111, 136], tronco: 0, cabeza: 0, piernaI: [-90, -90], piernaD: [-88, -88], brazoI: [0, 0], brazoD: [2, 2] }),
      // 3. Las manos se acercan a la pared y los pies siguen subiendo.
      postura({ en: [72, 136], tronco: 0, cabeza: 0, piernaI: [-153, -153], piernaD: [-151, -151], brazoI: [0, 0], brazoD: [2, 2] }),
      // 4. El pecho, hacia la pared, y las manos a un palmo de ella: el cuerpo, recto, con la frente
      // casi rozándola y las puntas de los pies tocándola.
      pinoPerfil({ fijo: ['manoI', [54, 236]], tronco: 4, cabeza: -6, brazoI: [4, 4], brazoD: [6, 6], piernaI: [184, 184], piernaD: [183, 183] })
    ]
  },

  'ver-cuervo': {
    suelo: true,
    fotogramas: [
      // 1. En cuclillas, con las manos en el suelo delante de los pies.
      postura({ en: [72, 205], tronco: 115, cabeza: 105, arco: -6, piernaI: [[82, 237], 90], piernaD: [[80, 237], 90],
        brazoI: [[122, 236], -90], brazoD: [[120, 236], -90] }),
      // 2. Los codos se doblan hacia atrás y las rodillas se apoyan en la parte de atrás de los brazos.
      postura({ en: [96, 192], tronco: 70, cabeza: 85, arco: -7, piernaI: [65, -36], piernaD: [63, -38],
        brazoI: [[124, 236], -90], brazoD: [[122, 236], -90] }),
      // 3. El peso va hacia delante y los pies se despegan.
      postura({ en: [100, 185], tronco: 65.5, cabeza: 82, arco: -7, piernaI: [62, -60], piernaD: [60, -62],
        brazoI: [[126, 236], -90], brazoD: [[124, 236], -90] }),
      // 4. Los pies, juntos y cerca de los glúteos.
      postura({ en: [100, 185], tronco: 65.5, cabeza: 80, arco: -7, piernaI: [62, -95], piernaD: [60, -97],
        brazoI: [[126, 236], -90], brazoD: [[124, 236], -90] })
    ]
  },

  'ver-cabeza': {
    suelo: true,
    fotogramas: [
      // 1. De rodillas, con las manos y la cabeza en el suelo, en triángulo.
      postura({ fijo: ['cabeza', [125, 228]], tronco: 60, cabeza: 70, piernaI: [0, -90], piernaD: [2, -88],
        brazoI: [[98, 236], 180], brazoD: [[96, 236], 180] }),
      // 2. Las piernas, estiradas, y los pies caminan hacia la cara: la cadera sube encima de la cabeza.
      postura({ fijo: ['cabeza', [125, 228]], tronco: 30, cabeza: 20, piernaI: [[74, 236], 90], piernaD: [[72, 236], 90],
        brazoI: [[98, 236], 180], brazoD: [[96, 236], 180] }),
      // 3. Las rodillas, al pecho, y los pies se despegan.
      postura({ fijo: ['cabeza', [125, 228]], tronco: 2, cabeza: 0, piernaI: [-100, 175], piernaD: [-98, 173],
        brazoI: [[98, 236], 180], brazoD: [[96, 236], 180] }),
      // 4. Las piernas, estiradas hacia el techo; los codos, encima de las muñecas.
      postura({ fijo: ['cabeza', [125, 228]], tronco: 0, cabeza: 0, piernaI: [180, 180], piernaD: [178, 178],
        brazoI: [[98, 236], 180], brazoD: [[96, 236], 180] })
    ]
  },

  'ver-escuadra': {
    suelo: true,
    fotogramas: [
      // 1. Sentada, con las piernas estiradas y las manos junto a la cadera.
      postura({ en: [70, 230], tronco: 172, cabeza: 176, piernaI: [90, 90], piernaD: [88, 88], brazoI: [[82, 236], -90], brazoD: [[80, 236], -90] }),
      // 2. Empuja el suelo y baja los hombros: la cadera se despega.
      postura({ en: [70, 228], tronco: 165, cabeza: 172, piernaI: [83, 90], piernaD: [82, 89], brazoI: [[82, 236], -90], brazoD: [[80, 236], -90] }),
      // 3. Las piernas, estiradas en horizontal.
      postura({ en: [70, 228], tronco: 165, cabeza: 172, piernaI: [90, 90], piernaD: [89, 89], brazoI: [[82, 236], -90], brazoD: [[80, 236], -90] })
    ]
  },

  'ver-abierto': {
    suelo: true,
    posicion: 1,
    fotogramas: [
      // 1. El pino, visto de frente.
      pinoFrente({}),
      // 2. Las piernas se abren a la vez hacia los lados.
      pinoFrente({ piernaI: [-138, -138], piernaD: [138, 138], profundidad: { piernaI: -10, piernaD: -10 } }),
      // 3. Se cierran por el mismo camino.
      pinoFrente({})
    ]
  },

  'ver-agrupado': {
    suelo: true,
    fotogramas: [
      // 1. El pino, de perfil.
      pinoPerfil({}),
      // 2. Las rodillas se doblan y bajan hacia el pecho.
      pinoPerfil({ tronco: -5, arco: -4, piernaI: [-100, 170], piernaD: [-98, 168] }),
      // 3. Agrupado: la cadera, encima de las manos.
      pinoPerfil({ tronco: -12, cabeza: -6, arco: -7, piernaI: [-55, 178], piernaD: [-53, 176] })
    ]
  },

  'ver-antebrazos': {
    suelo: true,
    fotogramas: [
      // 1. De rodillas, con los antebrazos en el suelo y paralelos.
      postura({ en: [64, 197], tronco: 79, cabeza: 70, piernaI: [0, -90], piernaD: [2, -88], brazoI: [0, 90], brazoD: [2, 92] }),
      // 2. Las piernas, estiradas, y los pies caminan hacia los codos: la cadera sube.
      postura({ en: [87, 165], tronco: 30, cabeza: 30, piernaI: [[80, 236], 90], piernaD: [[78, 236], 90], brazoI: [0, 90], brazoD: [2, 92] }),
      // 3. Una pierna sube y la otra la sigue.
      postura({ en: [100, 160], tronco: 12, cabeza: 15, piernaI: [175, 175], piernaD: [[76, 236], 90], brazoI: [0, 90], brazoD: [2, 92] }),
      // 4. Las piernas, juntas arriba; los hombros, encima de los codos.
      postura({ en: [115, 159], tronco: -6, cabeza: 12, arco: 4, piernaI: [177, 177], piernaD: [175, 175], brazoI: [0, 90], brazoD: [2, 92] })
    ]
  },

  'ver-subida-fuerza': {
    suelo: true,
    portada: 2,
    fotogramas: [
      // 1. De pie con las piernas abiertas y las manos en el suelo, debajo de los hombros.
      postura({ en: [53, 180], tronco: 86, cabeza: 50, arco: -5, piernaI: [-2, -2, 0.8], piernaD: [2, 2, 0.8], brazoI: [[100, 236], 0], brazoD: [[98, 236], 0] }),
      // 2. Los hombros, por delante de las manos: los pies se despegan solos.
      postura({ fijo: ['manoI', [100, 236]], tronco: 52, cabeza: 40, arco: -5, brazoI: [-24, -24], brazoD: [-22, -22],
        piernaI: [-24, -24, 0.7], piernaD: [-20, -20, 0.7] }),
      // 3. La cadera sube encima de los hombros, con las piernas abiertas.
      postura({ en: [108, 137], tronco: 5, cabeza: 10, arco: -3, piernaI: [-95, -95, 0.45], piernaD: [-85, -85, 0.45], brazoI: [[100, 236], 0], brazoD: [[98, 236], 0] }),
      // 4. Los hombros vuelven encima de las manos y las piernas se juntan arriba.
      pinoPerfil({})
    ]
  },

  'ver-una-mano': {
    suelo: true,
    fotogramas: [
      // 1. Pino abierto, con las piernas bien abiertas.
      pinoFrente({ piernaI: [-132, -132], piernaD: [132, 132], profundidad: { piernaI: -10, piernaD: -10 } }),
      // 2. La cadera y los hombros van hacia la mano de apoyo.
      postura({ frente: true, en: [91, 130], tronco: 9, cabeza: 6, brazoI: [[91, 236], 0], brazoD: [[109, 236], 0],
        piernaI: [-128, -128], piernaD: [136, 136], profundidad: { piernaI: -10, piernaD: -10 } }),
      // 3. La otra mano se despega y va al costado.
      postura({ frente: true, en: [89, 130], tronco: 9, cabeza: 6, brazoI: [[91, 236], 0], brazoD: [78, 84],
        piernaI: [-126, -126], piernaD: [138, 138], profundidad: { piernaI: -10, piernaD: -10, brazoD: 10 } })
    ]
  },

  'ver-cabeza-carpa': {
    suelo: true,
    portada: 2,
    fotogramas: [
      // 1. De pie con las piernas estiradas, las manos y la cabeza en el suelo, en triángulo.
      postura({ fijo: ['cabeza', [125, 228]], tronco: 45, cabeza: 30, piernaI: [[50, 237], 90], piernaD: [[48, 237], 90],
        brazoI: [[98, 236], 180], brazoD: [[96, 236], 180] }),
      // 2. Los pies caminan hacia la cara hasta que la cadera queda encima de la cabeza.
      postura({ fijo: ['cabeza', [125, 228]], tronco: 26, cabeza: 16, piernaI: [[80, 237], 90], piernaD: [[78, 237], 90],
        brazoI: [[98, 236], 180], brazoD: [[96, 236], 180] }),
      // 3. Las piernas, juntas y estiradas, se despegan y suben despacio.
      postura({ fijo: ['cabeza', [125, 228]], tronco: 3, cabeza: 0, piernaI: [-100, -100], piernaD: [-98, -98],
        brazoI: [[98, 236], 180], brazoD: [[96, 236], 180] }),
      // 4. Las piernas, en vertical.
      postura({ fijo: ['cabeza', [125, 228]], tronco: 0, cabeza: 0, piernaI: [180, 180], piernaD: [178, 178],
        brazoI: [[98, 236], 180], brazoD: [[96, 236], 180] })
    ]
  },

  'ver-subida-agrupada': {
    suelo: true,
    portada: 2,
    fotogramas: [
      // 1. En cuclillas, con las manos en el suelo delante de los pies.
      postura({ en: [50, 205], tronco: 115, cabeza: 105, arco: -6, piernaI: [[60, 237], 90], piernaD: [[58, 237], 90],
        brazoI: [[100, 236], -90], brazoD: [[98, 236], -90] }),
      // 2. Los hombros, por delante de las manos y con los brazos estirados: los pies se despegan.
      postura({ fijo: ['manoI', [100, 236]], tronco: 58, cabeza: 50, arco: -7, brazoI: [-24, -24], brazoD: [-22, -22],
        piernaI: [20, -130], piernaD: [16, -134] }),
      // 3. La cadera sube encima de los hombros, con las rodillas pegadas al pecho.
      postura({ fijo: ['manoI', [100, 236]], tronco: 8, cabeza: 0, arco: -6, brazoI: [-8, -8], brazoD: [-6, -6],
        piernaI: [-38, 168], piernaD: [-36, 166] }),
      // 4. Los hombros vuelven encima de las manos y las piernas se estiran hacia el techo.
      pinoPerfil({})
    ]
  },

  'ver-subida-carpa': {
    suelo: true,
    portada: 2,
    fotogramas: [
      // 1. Doblado hacia delante con las piernas estiradas, las manos en el suelo.
      postura({ fijo: ['manoI', [100, 236]], tronco: 68, cabeza: 40, arco: -5, brazoI: [0, 0], brazoD: [2, 2], piernaI: [0, 0], piernaD: [-2, -2] }),
      // 2. Los hombros, por delante de las manos: los pies se despegan, con las piernas juntas.
      postura({ fijo: ['manoI', [100, 236]], tronco: 37, cabeza: 28, arco: -6, brazoI: [-22, -22], brazoD: [-20, -20], piernaI: [-28, -28], piernaD: [-30, -30] }),
      // 3. La cadera, encima de los hombros, con el cuerpo muy cerrado y los pies cerca de las manos.
      postura({ fijo: ['manoI', [100, 236]], tronco: 8, cabeza: 0, arco: -4, brazoI: [-10, -10], brazoD: [-8, -8], piernaI: [-22, -22], piernaD: [-24, -24] }),
      // 4. Los hombros, encima de las manos, y las piernas suben juntas hasta el pino.
      pinoPerfil({})
    ]
  },

  'ver-cocodrilo': {
    suelo: true,
    fotogramas: [
      // 1. En plancha con los pies en el suelo y los codos doblados, clavados a los lados del ombligo.
      postura({ fijo: ['manoI', [110, 236]], tronco: 98, cabeza: 104, brazoI: [-74, -10], brazoD: [-72, -8],
        piernaI: [[22, 237], 90], piernaD: [[20, 237], 90] }),
      // 2. Hacia delante sobre los codos hasta que los pies se despegan: el cuerpo, en horizontal y un poco arqueado.
      // El peso cae encima de las manos, así que los codos quedan un poco por delante de ellas.
      postura({ fijo: ['manoI', [110, 236]], tronco: 92, cabeza: 106, arco: 4, brazoI: [-76, -20], brazoD: [-74, -18],
        piernaI: [-92, -92], piernaD: [-90, -90] }),
      // 3. El peso, a un brazo: la cadera se apoya en ese codo.
      postura({ fijo: ['manoI', [110, 236]], tronco: 92, cabeza: 106, arco: 4, brazoI: [-76, -20], brazoD: [-74, -18],
        piernaI: [-92, -92], piernaD: [-90, -90], profundidad: { tronco: 15 } }),
      // 4. Despega la otra mano y la lleva al frente: ayuda a equilibrar las piernas.
      postura({ fijo: ['manoI', [110, 236]], tronco: 92, cabeza: 106, arco: 4, brazoI: [-76, -17], brazoD: [78, 98],
        piernaI: [-92, -92], piernaD: [-90, -90], profundidad: { tronco: 15, brazoD: -20 } })
    ]
  },

  'ver-mexicano': {
    suelo: true,
    portada: 2,
    fotogramas: [
      // 1. El pino, de perfil.
      pinoPerfil({}),
      // 2. Los hombros, por delante de las manos; la espalda se arquea y los pies bajan por detrás.
      pinoPerfil({ tronco: -22, cabeza: -46, arco: 10, brazoI: [13, 13], brazoD: [15, 15], piernaI: [140, 132], piernaD: [138, 130] }),
      // 3. Aguanta, con la mirada al frente.
      pinoPerfil({ tronco: -38, cabeza: -68, arco: 12, brazoI: [21, 21], brazoD: [23, 23], piernaI: [92, 80], piernaD: [90, 78] }),
      // 4. Vuelve al pino por el mismo camino.
      pinoPerfil({})
    ]
  },

  'ver-saltos': {
    suelo: true,
    portada: 1,
    fotogramas: [
      // 1. El pino, un poco hacia el lado de la espalda.
      pinoPerfil({ tronco: -6, brazoI: [-6, -6], brazoD: [-4, -4], piernaI: [174, 174], piernaD: [172, 172] }),
      // 2. Hunde los hombros y dobla un poco las piernas.
      pinoPerfil({ tronco: -6, brazoI: [-6, -6], brazoD: [-4, -4], piernaI: [190, 150], piernaD: [188, 148] }),
      // 3. Empuja de golpe: las manos se despegan del suelo.
      pinoPerfil({ fijo: ['manoI', [108, 226]], tronco: -4, brazoI: [-4, -4], brazoD: [-2, -2], piernaI: [176, 176], piernaD: [174, 174] }),
      // 4. Cae un poco más allá, ya en el pino.
      pinoPerfil({ fijo: ['manoI', [116, 236]] })
    ]
  },

  'ver-caminar': {
    suelo: true,
    alto: 260,
    portada: 2,
    fotogramas: [
      // 1. Desde el pino, el cuerpo entero se deja ir un poco hacia los dedos.
      pinoPerfil({ fijo: ['manoI', [76, 236]], tronco: -5, cabeza: 15, brazoI: [-5, -5], brazoD: [-4, -4], piernaI: [175, 175], piernaD: [173, 173] }),
      // 2. El peso, en un brazo: la otra mano da un paso corto por delante.
      pinoPerfil({ fijo: ['manoI', [76, 236]], tronco: -4, cabeza: 15, brazoI: [-9, -9], brazoD: [[94, 236], 90], piernaI: [176, 176], piernaD: [174, 174] }),
      // 3. Pasa el peso a esa mano y adelanta la otra.
      pinoPerfil({ fijo: ['manoD', [94, 236]], tronco: -4, cabeza: 15, brazoI: [[112, 236], 90], brazoD: [-9, -9], piernaI: [176, 176], piernaD: [174, 174] }),
      // 4. Para: la mano de atrás llega junto a la otra y el cuerpo vuelve a la vertical.
      pinoPerfil({ fijo: ['manoI', [112, 236]], cabeza: 10 })
    ]
  },

  'ver-tijera': {
    suelo: true,
    posicion: 1,
    portada: 1,
    fotogramas: [
      // 1. El pino, de perfil.
      pinoPerfil({}),
      // 2. Una pierna va hacia delante y la otra hacia atrás, las dos estiradas.
      pinoPerfil({ piernaI: [232, 232], piernaD: [128, 128] }),
      // 3. Se cruzan por el centro y cambian de lado.
      pinoPerfil({ piernaI: [128, 128], piernaD: [232, 232] }),
      // 4. Se juntan de golpe: el pino, quieto.
      pinoPerfil({})
    ]
  },

  'ver-carpa': {
    suelo: true,
    posicion: 1,
    portada: 2,
    fotogramas: [
      // 1. El pino, de perfil.
      pinoPerfil({}),
      // 2. Las piernas bajan juntas hasta la horizontal; la cadera se va un poco al otro lado, para compensar.
      pinoPerfil({ tronco: -14, cabeza: 0, arco: -3, brazoI: [-6, -6], brazoD: [-4, -4], piernaI: [-88, -88], piernaD: [-90, -90] }),
      // 3. Se cierra: los pies bajan hacia la cara y los hombros se adelantan.
      pinoPerfil({ tronco: 8, cabeza: 5, arco: -5, brazoI: [-12, -12], brazoD: [-10, -10], piernaI: [-32, -32], piernaD: [-34, -34] }),
      // 4. Las piernas vuelven arriba por el mismo camino.
      pinoPerfil({})
    ]
  },

  'ver-cabeza-dentro': {
    suelo: true,
    fotogramas: [
      // 1. El pino de siempre, mirando al suelo entre las manos.
      pinoPerfil({ cabeza: 32, arco: 3, piernaI: [178, 178], piernaD: [176, 176] }),
      // 2. Empuja el suelo y mete la cabeza entre los brazos: la espalda se alisa.
      pinoPerfil({ cabeza: 0 }),
      // 3. La barbilla, hacia el pecho, y la mirada, a los pies.
      pinoPerfil({ cabeza: -30, arco: -2, piernaI: [181, 181], piernaD: [179, 179] })
    ]
  },

  'ver-dedos': {
    suelo: true,
    aparato: [['dedos', 'manoD'], ['dedos', 'manoI']],
    fotogramas: [
      // 1. En cuclillas, con las yemas en el suelo y las palmas en alto.
      postura({ en: [50, 203], tronco: 117, cabeza: 105, arco: -6, piernaI: [[60, 237], 90], piernaD: [[58, 237], 90],
        brazoI: [[100, 227], -90], brazoD: [[98, 227], -90] }),
      // 2. El peso pasa a los dedos, con los brazos estirados, y sube una pierna.
      postura({ giro: 35, fijo: ['manoI', [100, 227]], tronco: 82, cabeza: 60, brazoI: [8, 8], brazoD: [10, 10],
        piernaI: [[48, 237], 90], piernaD: [205, 205] }),
      // 3. El pino, sobre las yemas.
      pinoPerfil({ fijo: ['manoI', [100, 227]], cabeza: 8 })
    ]
  },

  'ver-subida-cuervo': {
    suelo: true,
    portada: 2,
    fotogramas: [
      // 1. En cuervo: las rodillas, en los brazos, y los pies, cerca de los glúteos.
      postura({ en: [74, 185], tronco: 65.5, cabeza: 80, arco: -7, piernaI: [62, -95], piernaD: [60, -97],
        brazoI: [[100, 236], -90], brazoD: [[98, 236], -90] }),
      // 2. Los hombros se adelantan y la cadera sube: las rodillas se despegan de los brazos.
      postura({ en: [86, 168], tronco: 43, cabeza: 50, arco: -7, piernaI: [28, -128], piernaD: [26, -130],
        brazoI: [[100, 236], -90], brazoD: [[98, 236], -90] }),
      // 3. La cadera, encima de los hombros, con los codos aún doblados.
      postura({ en: [103, 150], tronco: 8, cabeza: 10, arco: -5, piernaI: [-45, 172], piernaD: [-43, 170],
        brazoI: [[100, 236], -90], brazoD: [[98, 236], -90] }),
      // 4. Los brazos y las piernas se estiran a la vez, hasta el pino.
      pinoPerfil({})
    ]
  },

  'ver-flexion': {
    suelo: true,
    portada: 2,
    fotogramas: [
      // 1. El pino, de perfil.
      pinoPerfil({ cabeza: 10 }),
      // 2. Los codos se doblan y los hombros bajan un poco por delante de las manos; los pies compensan.
      postura({ en: [105, 155], tronco: 5, cabeza: 30, piernaI: [185, 185], piernaD: [183, 183],
        brazoI: [[100, 236], -90], brazoD: [[98, 236], -90] }),
      // 3. La cabeza roza el suelo por delante de las manos: los tres apoyos, en triángulo.
      postura({ en: [106, 165], tronco: 12, cabeza: 22, piernaI: [188, 188], piernaD: [186, 186],
        brazoI: [[100, 236], -90], brazoD: [[98, 236], -90] }),
      // 4. Empuja hasta estirar los brazos.
      pinoPerfil({ cabeza: 10 })
    ]
  },

  'ver-tigre': {
    suelo: true,
    portada: 1,
    fotogramas: [
      // 1. El pino de antebrazos.
      postura({ fijo: ['manoI', [100, 233]], tronco: -6, cabeza: 12, arco: 4, brazoI: [0, 90], brazoD: [2, 92], piernaI: [177, 177], piernaD: [175, 175] }),
      // 2. Los hombros se adelantan hacia las manos hasta que los codos se despegan del suelo.
      postura({ fijo: ['manoI', [100, 236]], tronco: 3, cabeza: 25, arco: 3, brazoI: [-52, 42], brazoD: [-50, 44], piernaI: [180, 180], piernaD: [178, 178] }),
      // 3. Empuja: los codos se estiran, con los hombros aún por delante.
      postura({ fijo: ['manoI', [100, 236]], tronco: 4, cabeza: 20, arco: 2, brazoI: [-38, 16], brazoD: [-36, 18], piernaI: [183, 183], piernaD: [181, 181] }),
      // 4. Los hombros vuelven encima de las manos: el pino.
      pinoPerfil({})
    ]
  },

  'ver-pecho': {
    suelo: true,
    portada: 2,
    fotogramas: [
      // 1. El pino, de perfil.
      pinoPerfil({}),
      // 2. Los codos se doblan y el pecho se adelanta, con la espalda arqueada y la cabeza atrás.
      postura({ en: [108, 152], tronco: 2, cabeza: 50, arco: 8, piernaI: [172, 158], piernaD: [170, 156],
        brazoI: [[100, 236], -90], brazoD: [[98, 236], -90] }),
      // 3. El pecho toca el suelo entre las manos y el cuerpo empieza a rodar por él.
      postura({ en: [76, 190], tronco: 42, cabeza: 110, arco: 11, piernaI: [212, 206], piernaD: [210, 204],
        brazoI: [[100, 236], -90], brazoD: [[98, 236], -90] }),
      // 4. Detrás van la tripa, los muslos y los pies: acaba tumbado boca abajo, con el pecho alto.
      postura({ en: [62, 229], tronco: 103, cabeza: 125, arco: 6, piernaI: [-91, -91], piernaD: [-89, -89],
        brazoI: [[100, 236], -90], brazoD: [[98, 236], -90] })
    ]
  },

  'ver-plancha': {
    suelo: true,
    fotogramas: [
      // 1. En plancha, con los brazos estirados y los hombros muy por delante de las manos.
      postura({ fijo: ['manoI', [100, 236]], tronco: 106, cabeza: 112, arco: -3, brazoI: [-28, -28], brazoD: [-26, -26],
        piernaI: [-59, -59], piernaD: [-61, -61] }),
      // 2. Los pies se despegan, con las rodillas recogidas hacia el pecho: plancha agrupada.
      postura({ fijo: ['manoI', [100, 236]], tronco: 88, cabeza: 100, arco: -8, brazoI: [-30, -30], brazoD: [-28, -28],
        piernaI: [38, -88], piernaD: [36, -90] }),
      // 3. La cadera se abre y las piernas se estiran hacia los lados: plancha abierta.
      postura({ fijo: ['manoI', [100, 236]], tronco: 89, cabeza: 103, arco: -2, brazoI: [-37, -37], brazoD: [-35, -35],
        piernaI: [-92, -92, .6], piernaD: [-88, -88, .6] }),
      // 4. Las piernas se juntan: el cuerpo, recto y en horizontal.
      postura({ fijo: ['manoI', [100, 236]], tronco: 89, cabeza: 103, arco: -2, brazoI: [-43, -43], brazoD: [-41, -41],
        piernaI: [-92, -92], piernaD: [-90, -90] })
    ]
  },

  'ver-bajada-cocodrilo': {
    suelo: true,
    portada: 1,
    fotogramas: [
      // 1. El pino, con casi todo el peso en una mano.
      pinoPerfil({ cabeza: 10 }),
      // 2. Los codos se doblan y el cuerpo baja recto, girando los pies hacia ese lado.
      postura({ en: [90, 172], tronco: 42, cabeza: 60, arco: 3, piernaI: [221, 221], piernaD: [219, 219],
        brazoI: [[100, 236], -90], brazoD: [[112, 236], -90], profundidad: { tronco: 8 } }),
      // 3. El codo se clava justo por dentro del hueso de la cadera: el cuerpo, en horizontal.
      postura({ fijo: ['manoI', [100, 236]], tronco: 92, cabeza: 106, arco: 4, brazoI: [-76, -20], brazoD: [[128, 236], -90],
        piernaI: [-92, -92], piernaD: [-90, -90], profundidad: { tronco: 15 } }),
      // 4. La otra mano se despega y se estira al frente.
      postura({ fijo: ['manoI', [100, 236]], tronco: 92, cabeza: 106, arco: 4, brazoI: [-76, -17], brazoD: [78, 98],
        piernaI: [-92, -92], piernaD: [-90, -90], profundidad: { tronco: 15, brazoD: -20 } })
    ]
  },

  'ver-paso-cocodrilo': {
    suelo: true,
    fotogramas: [
      // 1. El cocodrilo a un brazo, con las rodillas dobladas y abiertas y los pies juntos; la otra mano, en el suelo.
      postura({ fijo: ['manoI', [70, 236]], tronco: 94, cabeza: 106, arco: 3, brazoI: [-76, -12], brazoD: [[94, 236], -90],
        piernaI: [-82, 190, .8, 1], piernaD: [-80, 188, .8, 1], profundidad: { tronco: 12 } }),
      // 2. El peso pasa al otro brazo: el codo, por dentro de la otra cadera.
      postura({ fijo: ['manoD', [94, 236]], tronco: 94, cabeza: 106, arco: 3, brazoD: [-76, -12], brazoI: [[94, 226], -90],
        piernaI: [-82, 190, .8, 1], piernaD: [-80, 188, .8, 1], profundidad: { tronco: -12 } }),
      // 3. La mano libre da un paso corto por delante.
      postura({ fijo: ['manoD', [94, 236]], tronco: 94, cabeza: 106, arco: 3, brazoD: [-76, -12], brazoI: [[118, 236], -90],
        piernaI: [-82, 190, .8, 1], piernaD: [-80, 188, .8, 1], profundidad: { tronco: -12 } }),
      // 4. El peso va a esa mano, y la otra adelanta: de un lado a otro, como un cocodrilo.
      postura({ fijo: ['manoI', [118, 236]], tronco: 94, cabeza: 106, arco: 3, brazoI: [-76, -12], brazoD: [[142, 236], -90],
        piernaI: [-82, 190, .8, 1], piernaD: [-80, 188, .8, 1], profundidad: { tronco: 12 } })
    ]
  },

  'ver-subida-sentada': {
    suelo: true,
    portada: 2,
    fotogramas: [
      // 1. Sentado con las piernas muy abiertas y las manos en el suelo, delante, entre ellas.
      postura({ en: [80, 230], tronco: 158, cabeza: 160, piernaI: [90, 90, .6], piernaD: [88, 88, .6],
        brazoI: [[100, 236], -90], brazoD: [[98, 236], -90] }),
      // 2. Empuja el suelo: se despegan la cadera y las piernas, en escuadra abierta.
      postura({ en: [79, 221], tronco: 152, cabeza: 152, arco: -3, piernaI: [98, 98, .6], piernaD: [96, 96, .6],
        brazoI: [[100, 236], -90], brazoD: [[98, 236], -90] }),
      // 3. Los hombros se adelantan y la cadera sube por detrás, con las piernas pegadas a los brazos.
      postura({ fijo: ['manoI', [100, 236]], tronco: 62, cabeza: 50, arco: -8, brazoI: [-24, -24], brazoD: [-22, -22],
        piernaI: [22, 22, .6], piernaD: [20, 20, .6] }),
      // 4. La cadera, encima de los hombros: las piernas se abren en horizontal.
      postura({ en: [108, 137], tronco: 5, cabeza: 10, arco: -3, piernaI: [-95, -95, .45], piernaD: [-85, -85, .45],
        brazoI: [[100, 236], 0], brazoD: [[98, 236], 0] }),
      // 5. Las piernas se juntan arriba.
      pinoPerfil({})
    ]
  },

  'acb-puente': {
    suelo: true,
    fotogramas: [
      // 1. Boca arriba, rodillas dobladas y pies cerca del glúteo.
      postura({ en: [100, 225], tronco: -90, cabeza: -92, brazoI: [88, 88], brazoD: [92, 92], piernaI: [[122, 236], 180], piernaD: [[120, 236], 180] }),
      // 2. Manos junto a las orejas, codos hacia el techo.
      postura({ en: [100, 225], tronco: -90, cabeza: -92, brazoI: [[46, 235], 180], brazoD: [[44, 235], 180], piernaI: [[122, 236], 180], piernaD: [[120, 236], 180] }),
      // 3. Empuja con piernas y brazos y sube la cadera hasta estirar los brazos.
      postura({ en: [96, 174], tronco: -78, cabeza: -8, arco: 12, brazoI: [[46, 235], 180], brazoD: [[44, 235], 180], piernaI: [[122, 236], 180], piernaD: [[120, 236], 180] }),
      // 4. Los hombros, encima de las manos; mira al suelo.
      postura({ en: [93, 173], tronco: -74, cabeza: 0, arco: 12, brazoI: [[46, 235], 180], brazoD: [[44, 235], 180], piernaI: [[122, 236], 180], piernaD: [[120, 236], 180] })
    ]
  },

  'acb-rueda-lateral': {
    suelo: true,
    alto: 390,
    portada: 2,
    fotogramas: [
      // 1. De frente, brazos arriba: paso largo de lado, doblando esa pierna.
      postura({ frente: true, fijo: ['pieI', [-8, 237]], tronco: 172, brazoI: [200, 200], brazoD: [160, 160], piernaI: [-17, -17], piernaD: [[32, 237], 90],
        profundidad: { brazoI: 8, brazoD: 8 } }),
      // 2. La mano de ese lado, al suelo; la otra pierna sube.
      postura({ giro: 100, frente: 'al reves', fijo: ['pieD', [32, 237]], tronco: 72, brazoD: [36, 36], brazoI: [60, 60], piernaD: [15, 15], piernaI: [215, 215],
        profundidad: { piernaI: 6 } }),
      // 3. La otra mano en la misma línea: pasa por el pino con las piernas abiertas.
      postura({ giro: 72, frente: 'al reves', fijo: ['manoD', [91.5, 236]], tronco: 0, brazoD: [-3, -3], brazoI: [3, 3], piernaI: [140, 140], piernaD: [220, 220],
        profundidad: { piernaI: 6, piernaD: 6 } }),
      // 4. Baja la primera pierna cerca de la segunda mano, y la primera mano se despega.
      postura({ giro: 72, frente: 'al reves', fijo: ['manoI', [115, 236]], tronco: 288, brazoI: [-36, -36], brazoD: [-60, -60], piernaI: [-15, -15], piernaD: [145, 145],
        profundidad: { piernaD: 6 } }),
      // 5. Empuja con esa mano y termina de pie con los brazos arriba.
      postura({ giro: 106, frente: true, fijo: ['pieI', [174.5, 237]], tronco: 182, brazoI: [200, 200], brazoD: [160, 160], piernaI: [-12, -12], piernaD: [[200.5, 237], 90],
        profundidad: { brazoI: 8, brazoD: 8 } })
    ]
  },

  'acb-rondada': {
    suelo: true,
    alto: 300,
    portada: 1,
    fotogramas: [
      // 1. Mirando a la izquierda, en zancada y con los brazos arriba.
      zancada(130, { izquierda: true }),
      // 2. Las manos, una tras otra, como en una rueda: gira un cuarto de vuelta.
      postura({ giro: -169, frente: 'al reves', fijo: ['manoI', [92, 236]], tronco: 355, brazoI: [-6, -6], brazoD: [10, 10], piernaI: [150, 150], piernaD: [212, 212],
        profundidad: { piernaI: 6, piernaD: 6 } }),
      // 3. Piernas juntas en el pino, ya de espaldas a donde iba.
      postura({ giro: -5, fijo: ['manoI', [92, 236]], tronco: 360, brazoI: [-4, -4], brazoD: [6, 6], piernaI: [188, 188], piernaD: [186, 186] }),
      // 4. Latigazo: cae con los pies juntos, mirando a la derecha y con los brazos arriba.
      erguido(48, { giro: -172, tronco: 172, brazoI: [168, 168], brazoD: [172, 172] })
    ]
  },

  'acb-inversion-adelante': {
    suelo: true,
    alto: 300,
    portada: 2,
    fotogramas: [
      // 1. Un paso al frente con los brazos arriba.
      zancada(54),
      // 2. Manos al suelo y la pierna de atrás sube.
      apoyoManos(54, { giro: 104 }),
      // 3. Pasa por el pino con las piernas abiertas y apoya el primer pie: en puente, con la otra pierna arriba.
      postura({ giro: 142, fijo: ['manoI', [120, 236]], tronco: -72, cabeza: -5, arco: 11, brazoI: [12, 12], brazoD: [14, 14], piernaD: [[154, 237], 90], piernaI: [200, 200] }),
      // 4. Sube el pecho hasta quedar de pie, con la otra pierna al frente.
      postura({ giro: 108, fijo: ['pieD', [154, 237]], tronco: 180, brazoI: [176, 176], brazoD: [182, 182], piernaD: [0, 0], piernaI: [30, 30] })
    ]
  },

  'acb-inversion-atras': {
    suelo: true,
    alto: 300,
    portada: 1,
    fotogramas: [
      // 1. De pie, brazos arriba y una pierna estirada al frente.
      postura({ fijo: ['pieD', [120, 237]], brazoI: [178, 178], brazoD: [182, 182], piernaD: [0, 0], piernaI: [60, 60] }),
      // 2. Arquea hacia atrás hasta apoyar las manos: puente, con la pierna arriba.
      postura({ giro: -110, fijo: ['manoI', [70, 236]], tronco: 290, cabeza: 355, arco: 11, brazoI: [348, 348], brazoD: [346, 346], piernaD: [[120, 237], 90], piernaI: [150, 150] }),
      // 3. Pasa por el pino con las piernas abiertas y apoya el pie de la pierna que subió.
      postura({ giro: -140, fijo: ['manoI', [70, 236]], tronco: 70, cabeza: 40, brazoI: [16, 16], brazoD: [18, 18], piernaI: [[4, 237], 90], piernaD: [104, 104] }),
      // 4. Baja la otra pierna por delante y sube el pecho: de pie, con los brazos arriba.
      postura({ giro: -104, fijo: ['pieI', [4, 237]], tronco: 174, brazoI: [172, 172], brazoD: [176, 176], piernaI: [-24.7, -24.7], piernaD: [35, 0] })
    ]
  },

  'acb-paloma': {
    suelo: true,
    alto: 330,
    portada: 2,
    fotogramas: [
      // 1. Tras el saltito de entrada, en zancada y con los brazos arriba.
      zancada(47),
      // 2. Manos lejos, en línea con los brazos, y la pierna de atrás sube.
      apoyoManos(47, { giro: 104 }),
      // 3. Piernas juntas en el pino y empuja el suelo con los hombros.
      postura({ giro: 100, fijo: ['manoI', [113, 236]], tronco: -30, arco: 5, brazoI: [-10, -10], brazoD: [-8, -8], piernaI: [146, 146], piernaD: [144, 144] }),
      // 4. Vuela con el cuerpo recto y cae con los dos pies, brazos arriba.
      erguido(151, { giro: 144, tronco: 186, brazoI: [186, 186], brazoD: [190, 190], piernaI: [6, -4], piernaD: [4, -6] })
    ]
  },

  'acb-flic-flac': {
    suelo: true,
    alto: 300,
    portada: 1,
    fotogramas: [
      // 1. Brazos atrás y sentada como en una silla, con el peso atrás.
      postura({ fijo: ['pieI', [156, 237]], tronco: 158, piernaI: [70, -8], piernaD: [68, -10], brazoI: [-35, -30], brazoD: [-38, -33] }),
      // 2. Salta hacia atrás, arqueado, hasta las manos.
      postura({ giro: -177, fijo: ['manoI', [98, 236]], tronco: 335, cabeza: 345, arco: 8, brazoI: [6, 6], brazoD: [8, 8], piernaI: [140, 140], piernaD: [137, 137] }),
      // 3. Empuja el suelo con los hombros: latigazo, con los pies hacia el suelo.
      postura({ giro: -40, fijo: ['manoI', [98, 236]], tronco: 15, arco: -5, brazoI: [5, 5], brazoD: [7, 7], piernaI: [202, 202], piernaD: [199, 199] }),
      // 4. Cae de pie con los brazos arriba.
      erguido(52, { giro: -157, tronco: 172, brazoI: [168, 168], brazoD: [172, 172] })
    ]
  },

  'acb-mortal-atras': {
    suelo: true,
    portada: 2,
    fotogramas: [
      // 1. Rodillas dobladas y brazos abajo.
      preparacion(108),
      // 2. Salta hacia arriba con el cuerpo estirado y los brazos arriba.
      postura({ giro: -21, en: [100, 128], tronco: 186, brazoI: [190, 190], brazoD: [194, 194], piernaI: [-2, -2], piernaD: [-4, -4] }),
      // 3. Arriba, rodillas al pecho: gira hacia atrás.
      agrupado({ giro: -174, en: [92, 96], tronco: 360 }),
      // 4. Abre y cae con las rodillas dobladas.
      aterrizaje(86, { giro: -168 })
    ]
  },

  'acb-mortal-adelante': {
    suelo: true,
    portada: 2,
    fotogramas: [
      // 1. Cae del saltito de entrada con los pies juntos y los brazos arriba.
      postura({ fijo: ['pieI', [58, 237]], tronco: 176, piernaI: [25, -10], piernaD: [23, -12], brazoI: [175, 175], brazoD: [179, 179] }),
      // 2. Rebota y salta hacia arriba con el cuerpo recto.
      postura({ giro: -4, en: [82, 126], tronco: 180, brazoI: [178, 178], brazoD: [182, 182], piernaI: [1, 1], piernaD: [-1, -1] }),
      // 3. Brazos abajo, barbilla al pecho y rodillas al pecho: gira hacia delante.
      agrupado({ giro: 180, en: [106, 98], tronco: 0 }),
      // 4. Abre y cae con las rodillas dobladas y el pecho alto.
      aterrizaje(132, { giro: 195, tronco: 165 })
    ]
  },

  'acb-aerial': {
    suelo: true,
    alto: 330,
    portada: 2,
    fotogramas: [
      // 1. De frente, zancada de lado con los brazos arriba.
      postura({ frente: true, fijo: ['pieI', [8, 237]], tronco: 172, brazoI: [200, 200], brazoD: [160, 160], piernaI: [-28, -28], piernaD: [[66, 237], 90],
        profundidad: { brazoI: 8, brazoD: 8 } }),
      // 2. Baja el pecho, lanza la pierna de atrás y empuja con la de delante.
      postura({ giro: 92, frente: 'al reves', fijo: ['pieD', [66, 237]], tronco: 80, brazoI: [40, 40], brazoD: [30, 30], piernaD: [8, 8], piernaI: [205, 205],
        profundidad: { piernaI: 6 } }),
      // 3. En el aire, piernas abiertas y brazos recogidos.
      postura({ giro: 80, frente: 'al reves', en: [96, 110], tronco: 0, brazoI: [[132, 142], 90], brazoD: [[120, 142], -90], piernaI: [128, 128], piernaD: [232, 232],
        profundidad: { piernaI: 6, piernaD: 6, brazoI: 20, brazoD: 20 } }),
      // 4. Cae sobre la pierna que lanzó y luego la otra; sube el pecho.
      postura({ giro: 180, frente: true, fijo: ['pieI', [128, 237]], tronco: 180, brazoI: [210, 210], brazoD: [150, 150], piernaI: [-12, -12], piernaD: [[156, 237], 90],
        profundidad: { brazoI: 8, brazoD: 8 } })
    ]
  },

  'acb-webster': {
    suelo: true,
    alto: 300,
    portada: 2,
    fotogramas: [
      // 1. Zancada sobre la pierna de delante, con los brazos arriba.
      zancada(66),
      // 2. Baja el pecho, lanza la pierna de atrás y empuja con la de delante.
      postura({ giro: 124, fijo: ['pieI', [66, 237]], tronco: 50, brazoI: [70, 70], brazoD: [66, 66], piernaI: [-5, -5], piernaD: [200, 200] }),
      // 3. Gira hacia delante en el aire con las piernas abiertas.
      postura({ giro: 65, en: [110, 104], tronco: -15, arco: 4, brazoI: [-50, -50], brazoD: [-60, -60], piernaD: [110, 110], piernaI: [235, 235] }),
      // 4. Cae sobre la pierna que lanzó y sube el pecho; la otra, al frente.
      postura({ giro: 169, fijo: ['pieD', [141, 237]], tronco: 176, brazoI: [172, 172], brazoD: [176, 176], piernaD: [0, 0], piernaI: [40, 40] })
    ]
  },

  'acb-arabian': {
    suelo: true,
    portada: 2,
    fotogramas: [
      // 1. Rodillas dobladas y brazos abajo, como para un mortal atrás.
      preparacion(140),
      // 2. Salta hacia arriba y hacia atrás y gira media vuelta: de frente, en el aire.
      postura({ giro: -33, frente: true, en: [122, 128], tronco: 198, brazoI: [210, 210], brazoD: [186, 186], piernaI: [20, 20], piernaD: [16, 16],
        profundidad: { brazoI: 10, brazoD: 10 } }),
      // 3. Agrupa, ya mirando a donde va: termina el giro como un mortal adelante.
      agrupado({ giro: -162, izquierda: true, en: [100, 98], tronco: 360 }),
      // 4. Abre y cae con las rodillas dobladas, de cara a donde ha saltado.
      aterrizaje(62, { giro: -192, izquierda: true })
    ]
  },

  'acb-atras-pino': {
    suelo: true,
    alto: 260,
    portada: 2,
    fotogramas: [
      // 1. En cuclillas, con la barbilla al pecho y las manos junto a las orejas.
      postura({ fijo: ['pieI', [152, 237]], tronco: 162, cabeza: 130, arco: -7, piernaI: [105, -15], piernaD: [103, -17], brazoI: [128, -84], brazoD: [124, -88] }),
      // 2. Se sienta y rueda hacia atrás hasta los hombros, en carpa; las manos, junto a la cabeza.
      postura({ giro: -120, en: [117, 207], tronco: 288, cabeza: 235, arco: -9, piernaI: [215, 215], piernaD: [213, 213],
        brazoI: [[72, 236], 180], brazoD: [[70, 236], 180] }),
      // 3. Abre la cadera hacia el techo y empuja el suelo: la cabeza se despega.
      postura({ giro: -60, en: [86, 157], tronco: 350, cabeza: 350, arco: 2, piernaI: [172, 172], piernaD: [170, 170],
        brazoI: [[72, 236], -90], brazoD: [[70, 236], -90] }),
      // 4. Estira los brazos: el pino.
      pinoPerfil({ giro: -10, fijo: ['manoI', [72, 236]], tronco: 360 })
    ]
  },

  'acb-corveta': {
    suelo: true,
    alto: 260,
    portada: 1,
    fotogramas: [
      // 1. El pino, un poco arqueado y con las rodillas algo dobladas.
      pinoPerfil({ fijo: ['manoI', [128, 236]], tronco: -5, cabeza: 12, arco: 6, piernaI: [172, 130], piernaD: [170, 128] }),
      // 2. Latigazo: los pies pasan por encima y bajan de golpe, mientras los hombros empujan el suelo.
      pinoPerfil({ giro: -20, fijo: ['manoI', [128, 236]], tronco: 15, cabeza: 5, arco: -6, brazoI: [6, 6], brazoD: [8, 8], piernaI: [222, 222], piernaD: [220, 220] }),
      // 3. Las manos se despegan antes de que lleguen los pies: el cuerpo, en hueco.
      postura({ giro: -93, en: [84, 164], tronco: 108, cabeza: 96, arco: -7, brazoI: [92, 92], brazoD: [90, 90], piernaI: [-12, -8], piernaD: [-14, -10] }),
      // 4. Cae con los dos pies juntos, el pecho alto y los brazos arriba.
      erguido(72, { giro: -66, tronco: 174, brazoI: [170, 170], brazoD: [174, 174], piernaI: [12, -8], piernaD: [10, -10] })
    ]
  },

  'acb-salto-pino': {
    suelo: true,
    alto: 260,
    portada: 1,
    fotogramas: [
      // 1. De pie, con las rodillas dobladas y los brazos atrás.
      preparacion(58),
      // 2. Salta un poco hacia delante mientras los brazos dibujan un círculo: los pies suben y las manos bajan.
      postura({ giro: 75, en: [66, 146], tronco: 90, cabeza: 92, arco: 3, brazoI: [42, 42], brazoD: [44, 44], piernaI: [-52, -62], piernaD: [-54, -64] }),
      // 3. Las manos llegan al suelo, cerca de donde estaban los pies; los codos amortiguan.
      postura({ giro: 72, en: [102, 148], tronco: 18, cabeza: 28, arco: 3, piernaI: [212, 208], piernaD: [210, 206],
        brazoI: [[112, 236], -90], brazoD: [[110, 236], -90] }),
      // 4. Frena arriba, en el pino.
      pinoPerfil({ giro: 18, fijo: ['manoI', [112, 236]] })
    ]
  },

  'acb-kip': {
    suelo: true,
    portada: 2,
    fotogramas: [
      // 1. Boca arriba, con las piernas estiradas hacia el techo.
      postura({ en: [100, 226], tronco: -90, cabeza: -88, brazoI: [88, 88], brazoD: [92, 92], piernaI: [172, 172], piernaD: [170, 170] }),
      // 2. Rueda hasta los hombros, en carpa, con los pies por encima de la cara y las manos junto a las orejas.
      postura({ giro: -42, en: [108, 188], tronco: 312, cabeza: 262, arco: -9, piernaI: [248, 248], piernaD: [246, 246],
        brazoI: [[58, 236], 180], brazoD: [[56, 236], 180] }),
      // 3. Patada hacia arriba y hacia delante a la vez que empujan las manos: vuela arqueado.
      postura({ en: [116, 166], tronco: 290, cabeza: 305, arco: 12, piernaI: [62, 14], piernaD: [60, 12],
        brazoI: [[60, 226], 180], brazoD: [[58, 226], 180] }),
      // 4. Los pies llegan debajo del cuerpo: cae en cuclillas, con los brazos al frente.
      aterrizaje(142, { giro: 122, tronco: 160, piernaI: [78, -18], piernaD: [76, -20] })
    ]
  },

  // ---------- Rueda Cyr ----------

  'cyr-entrada': {
    suelo: true,
    fotogramas: [
      // 1. De pie detrás de la rueda, casi vertical, con los brazos en alto.
      cyr({ en: [100, 167], piernaI: [[88, 237], -90], piernaD: [[112, 237], 90], inclina: 4 }),
      // 2. El pie derecho, en la rueda, donde toca el suelo.
      cyr({ en: [104, 168], piernaI: [enRueda(0), -90], piernaD: [[122, 237], 90], inclina: 4 }),
      // 3. Con el otro pie, empuja el suelo: la rueda gira como una peonza.
      cyr({ manos: [-135, 140], en: [104, 171], tronco: 184, piernaI: [enRueda(0), -90], piernaD: [[137, 235], 90], inclina: 8, gira: 60 }),
      // 4. Sube ese pie a la rueda, separado del otro, y déjate llevar.
      cyrAdelante({ gira: 300 })
    ]
  },
  'cyr-entrada-detras': {
    suelo: true,
    fotogramas: [
      // 1. De espaldas a la rueda, que gira sola detrás de ti.
      postura({ en: [142, 166], brazoI: [-12, 0], brazoD: [6, 12], piernaI: [4, 0], piernaD: [-4, -2], aparato: ruedaCyr(-80) }),
      // 2. Lleva los brazos atrás y cógela cuando pasa.
      postura({ en: [121, 166], tronco: 178, brazoI: [enRueda(145, 1), -90], brazoD: [enRueda(145, 1), -90],
        piernaI: [[117, 237], 90], piernaD: [[128, 237], 90], aparato: ruedaCyr(90) }),
      // 3. Un pie atrás, en la rueda, donde toca el suelo.
      postura({ en: [112, 166], tronco: 178, brazoI: [enRueda(148, 1), -90], brazoD: [enRueda(148, 1), -90],
        piernaI: [enRueda(0, 1), 90], piernaD: [[126, 237], 90], aparato: ruedaCyr(90), gira: 150 }),
      // 4. El otro, y a vals.
      cyr({ inclina: 5, gira: 210 })
    ]
  },
  'cyr-vals': {
    suelo: true,
    portada: 1,
    fotogramas: [
      // 1. Postura: pies en el aro, brazos en alto y la rueda un poco inclinada hacia delante.
      cyr({ inclina: 5 }),
      // 2. Media vuelta adelante: el peso en el pie derecho.
      cyrAdelante({ gira: 60, rodar: -18 }),
      // 3. Media vuelta atrás: el peso pasa al izquierdo.
      cyrAtras({ gira: 180, rodar: 36 }),
      // 4. Otra vez al derecho, y así: un metrónomo.
      cyr({ inclina: 5, gira: 120, rodar: -18 })
    ]
  },
  'cyr-vals-pies-juntos': {
    suelo: true,
    fotogramas: [
      // 1. Vals pequeño.
      cyr({ inclina: 5 }),
      // 2. En la media vuelta adelante, el pie izquierdo llega junto al derecho.
      cyr({ pies: [-3, 12], en: [101, 167], inclina: 8, gira: 60, rodar: -6 }),
      // 3. En la media vuelta atrás, dobla las rodillas: la rueda se mueve con las piernas y los brazos.
      cyr({ pies: [-4, 4], en: [100, 176], manos: [-143, 143], inclina: -8, gira: 180, rodar: 6 }),
      // 4. Estira y sigue.
      cyr({ pies: [-4, 4], en: [100, 164], inclina: 6, gira: 120 })
    ]
  },
  'cyr-vals-un-brazo': {
    suelo: true,
    portada: 2,
    fotogramas: [
      // 1. Vals.
      cyr({ inclina: 5 }),
      // 2. La mano que se queda va hacia lo alto de la rueda.
      cyr({ manos: [-138, 166], en: [99, 166], inclina: 8, gira: 60, rodar: -10, pies: [-8, 28] }),
      // 3. Suelta la otra y ábrela a un lado.
      cyr({ manos: [0, 166], brazoI: [-104, -98], en: [99, 167], tronco: 184, pies: [-30, 6], inclina: -8, gira: 180, rodar: 22 }),
      // 4. Las piernas siguen con el vals.
      cyr({ manos: [0, 166], brazoI: [-110, -104], en: [99, 166], tronco: 183, inclina: 5, gira: 120, rodar: -12 })
    ]
  },
  'cyr-vals-cruzado': {
    suelo: true,
    portada: 2,
    fotogramas: [
      // 1. Vals con los pies juntos.
      cyr({ pies: [-5, 5], inclina: 5 }),
      // 2. Media vuelta adelante: el izquierdo, en el centro.
      cyr({ pies: [-16, 2], en: [99, 166], inclina: 8, gira: 60 }),
      // 3. Al cambiar, el derecho cruza por detrás y coge el peso.
      cyr({ pies: [20, -3], en: [104, 167], inclina: -7, gira: 180 }),
      // 4. Ahora cruza el izquierdo.
      cyr({ pies: [3, -20], en: [96, 167], inclina: 7, gira: 120 })
    ]
  },
  'cyr-developpe': {
    suelo: true,
    portada: 2,
    fotogramas: [
      // 1. Vals.
      cyr({ inclina: 5 }),
      // 2. Media vuelta atrás: la rodilla derecha sube al pecho.
      cyrCanto({ pies: [0, 4], piernaI: [112, 8], inclina: -6, gira: -20 }),
      // 3. Media vuelta adelante: la pierna se estira por dentro de la rueda.
      cyrCanto({ pies: [0, 4], piernaI: [98, 96], tronco: 183, en: [99, 166], inclina: 8, gira: 180 }),
      // 4. Los dos pies en la rueda y centra.
      cyrCentrada({ gira: 210 })
    ]
  },
  'cyr-flores': {
    suelo: true,
    portada: 2,
    fotogramas: [
      // 1. Vals con las piernas abiertas.
      cyr({ pies: [-34, 34], en: [100, 167], inclina: 5 }),
      // 2. Media vuelta adelante: la mano derecha baja por la rueda.
      cyr({ pies: [-10, 55], manos: [-80, 180], en: [102, 171], tronco: 215, inclina: 12, gira: 60, rodar: -24 }),
      // 3. Dobla la pierna derecha y la mano izquierda baja al suelo, hacia ese pie.
      //    El tronco queda horizontal, y la otra pierna, estirada atrás hasta la rueda.
      cyrPerfil({ manos: [-74, 0], brazoD: [enRueda(-21), -90], piernaI: [enRueda(0), -90], piernaD: [enRueda(76), 0],
        en: [122, 170], tronco: 282, cabeza: 262, miraAlOtroLado: true, inclina: 14, gira: 120, rodar: -10 }),
      // 4. Media vuelta atrás: el cuerpo se abre entero.
      cyr({ pies: [-50, 6], manos: [-165, 118], en: [98, 172], tronco: 165, inclina: -12, gira: 180, rodar: 50 })
    ]
  },
  'cyr-bandera': {
    suelo: true,
    portada: 2,
    fotogramas: [
      // 1. Vals con las piernas abiertas.
      cyr({ pies: [-28, 28], en: [100, 167], inclina: 5 }),
      // 2. Sobre el pie derecho, sueltan a la vez la mano y el pie izquierdos.
      cyr({ pies: [0, 0], manos: [176, 0], en: [103, 168], tronco: 173, piernaD: [75, -15], brazoD: [50, 130], inclina: 10, gira: 60, rodar: -20 }),
      // 3. La pierna y el brazo se abren y el tronco se aleja: la bandera.
      cyr({ pies: [0, 0], manos: [160, 0], en: [105, 173], tronco: 138, cabeza: 130, piernaD: [84, 84], brazoD: [100, 96], inclina: -6, gira: 160 }),
      // 4. Vuelven a la rueda y sigue el vals.
      cyr({ inclina: 5, gira: 140, rodar: 20 })
    ]
  },
  'cyr-spin': {
    suelo: true,
    fotogramas: [
      // 1. Vals amplio, para coger velocidad.
      cyr({ pies: [-30, 30], en: [100, 168], inclina: 8 }),
      // 2. Empuja de un pie al otro.
      cyrAdelante({ pies: [-6, 44], en: [103, 170], inclina: 9, gira: 60, rodar: -16 }),
      // 3. Sube a puntillas con las piernas estiradas: la rueda y el cuerpo se enderezan a la vez.
      cyrCentrada({ gira: 300, rodar: 16 }),
      // 4. Aguanta: gira sobre un punto.
      cyrCentrada({ gira: 360 })
    ]
  },
  'cyr-spin-perfil': {
    suelo: true,
    fotogramas: [
      // 1. Centrada de frente.
      cyrCentrada(),
      // 2. Un cuarto de giro de pies, cadera y hombros, sin salir de la rueda.
      cyrPerfil({ gira: 180 }),
      // 3. La mano libre pasa detrás de la otra, encima de la cabeza.
      cyrPerfil({ manos: [168, 190], gira: 180 }),
      // 4. Aguanta el giro de perfil.
      cyrPerfil({ gira: 360 })
    ]
  },
  'cyr-media-vuelta': {
    suelo: true,
    portada: 2,
    fotogramas: [
      // 1. Centrada.
      cyrCentrada(),
      // 2. La mano derecha, en lo alto de la rueda.
      cyrCentrada({ manos: [180, 142], gira: 360 }),
      // 3. Suelta la izquierda: la rueda sigue y el cuerpo se queda.
      cyrCentrada({ manos: [180, 0], pies: [0, 0], brazoD: [75, 155], piernaD: [enRueda(14, 1), 90], aparato: ruedaCyr(80) }),
      // 4. La mano y el pie izquierdos la cogen por el otro lado.
      cyrCentrada({ manos: [180, 142], pies: [0, 21], aparato: ruedaCyr(180) }),
      // 5. Recoloca la mano de arriba y sigue girando.
      cyrCentrada({ aparato: ruedaCyr(180), gira: 360 })
    ]
  },
  'cyr-vuelta-un-pie': {
    suelo: true,
    portada: 2,
    fotogramas: [
      // 1. Centrada, con la mano derecha en lo alto, en agarre cubital.
      cyrCentrada({ manos: [180, 142], pies: [0, 24] }),
      // 2. Suelta la mano y el pie izquierdos.
      cyrCentrada({ manos: [180, 0], pies: [0, 0], brazoD: [100, 130], piernaD: [62, -62], aparato: ruedaCyr(30) }),
      // 3. La rueda pasa entera alrededor, sobre el pie derecho.
      cyrCentrada({ manos: [180, 0], pies: [0, 0], brazoD: [70, 150], piernaD: [62, -62], aparato: ruedaCyr(195) }),
      // 4. Cuando llega, la mano y el pie vuelven al aro.
      cyrCentrada({ manos: [180, 142], pies: [0, 24], aparato: ruedaCyr(360) }),
      // 5. Recoloca la mano y sigue.
      cyrCentrada({ aparato: ruedaCyr(360), gira: 360 })
    ]
  },
  'cyr-medio-giro': {
    suelo: true,
    portada: 2,
    fotogramas: [
      // 1. Centrada.
      cyrCentrada(),
      // 2. La mano izquierda, en lo alto, y el peso en el pie izquierdo.
      cyrCentrada({ manos: [-142, 180], pies: [-24, 0], gira: 180 }),
      // 3. Suelta la mano y el pie derechos: el cuerpo adelanta a la rueda.
      cyrCentrada({ manos: [0, 180], pies: [0, 0], brazoI: [-70, -140], piernaI: [-62, 62], aparato: ruedaCyr(-80), gira: 140 }),
      // 4. Media vuelta de más: la mano y el pie la cogen por el otro lado.
      cyrCentrada({ manos: [-142, 180], pies: [-24, 0], aparato: ruedaCyr(-180), gira: 220 }),
      // 5. Recoloca la mano y sigue.
      cyrCentrada({ aparato: ruedaCyr(-180), gira: 180 })
    ]
  },
  'cyr-giro-suspension': {
    suelo: true,
    portada: 2,
    fotogramas: [
      // 1. Centrada, con la mano izquierda en lo alto, en agarre cubital.
      cyrCentrada({ manos: [-142, 180], pies: [-12, 12] }),
      // 2. Dobla las piernas hasta colgar del brazo estirado.
      cyrCentrada({ manos: [-123, 180], en: [93, 178], pies: [-12, 10], gira: 180 }),
      // 3. Suelta la otra mano y los pies: el cuerpo gira más deprisa que la rueda.
      cyrBola({ manos: [0, 180], en: [93, 178], brazoI: [-25, 60], aparato: ruedaCyr(-180), gira: 360 }),
      // 4. Una vuelta entera y los pies y la mano vuelven al aro.
      cyrCentrada({ manos: [-123, 180], en: [93, 178], pies: [-12, 10], aparato: ruedaCyr(-360), gira: 360 }),
      // 5. Empuja con las piernas y arriba.
      cyrCentrada({ aparato: ruedaCyr(-360), gira: 180 })
    ]
  },
  'cyr-caminar': {
    suelo: true,
    fotogramas: [
      // 1. De perfil, las dos manos arriba, un pie en el suelo y el otro delante.
      cyrPerfil({ pies: [38, 0], manos: [168, 190], en: [101, 167] }),
      // 2. Empuja la rueda hacia delante: el pie de delante baja al suelo.
      cyrPerfil({ pies: [0, -38], manos: [150, 172], en: [99, 167], rodar: 38, avance: 53 }),
      // 3. El de atrás pasa delante y cambia la mano.
      cyrPerfil({ pies: [-38, 38], manos: [190, 152], en: [100, 167], rodar: 38, avance: 53 }),
      // 4. Y otra vez: un paso, una mano.
      cyrPerfil({ pies: [38, 0], manos: [168, 190], en: [101, 167], rodar: 38, avance: 53 })
    ]
  },
  'cyr-glissades': {
    suelo: true,
    portada: 1,
    fotogramas: [
      // 1. Vals.
      cyr({ inclina: 5 }),
      // 2. Media vuelta atrás: los pies al suelo, el izquierdo detrás, doblado, y el derecho delante, estirado.
      cyrCanto({ manos: [150, 150], en: [95, 175], tronco: 177, piernaI: [[134, 235], 90], piernaD: [[80, 236], 90], inclina: -7, gira: -25 }),
      // 3. Media vuelta adelante: se estira el de detrás y se dobla el de delante.
      cyrCanto({ manos: [150, 150], en: [100, 175], tronco: 183, piernaI: [[114, 236], 90], piernaD: [[63, 235], 90], inclina: 7, gira: 180 }),
      // 4. Y así, deslizando el pie de la pierna estirada.
      cyrCanto({ manos: [150, 150], en: [95, 175], tronco: 177, piernaI: [[134, 235], 90], piernaD: [[80, 236], 90], inclina: -7, gira: 180 })
    ]
  },
  'cyr-colgada': {
    suelo: true,
    portada: 2,
    fotogramas: [
      // 1. Centrada, con las manos más juntas.
      cyrCentrada({ manos: [-150, 150] }),
      // 2. Dobla las piernas.
      cyr({ pies: [-16, 16], manos: [-156, 156], en: [100, 175], gira: 60 }),
      // 3. Salta y tira: colgada con los brazos doblados, hecha una bola.
      cyrBola({ gira: 300 }),
      // 4. Aguanta el giro.
      cyrBola({ gira: 360 }),
      // 5. Los dos pies a la vez, de vuelta a la rueda.
      cyrCentrada({ manos: [-150, 150], gira: 360 })
    ]
  },
  'cyr-vals-colgado': {
    suelo: true,
    portada: 1,
    fotogramas: [
      // 1. Vals con los pies juntos y las piernas dobladas, casi colgando.
      cyrColgada({ piernaI: [enRueda(-5), -90], piernaD: [enRueda(5), 90], inclina: 5 }),
      // 2. Los pies dejan la rueda; media vuelta adelante.
      cyrColgada({ manos: [-135, 154], en: [98, 177], tronco: 181, inclina: 10, gira: 60, rodar: -12 }),
      // 3. Media vuelta atrás, tirando con el otro brazo.
      cyrColgada({ manos: [-154, 135], en: [102, 177], tronco: 179, inclina: -10, gira: 180, rodar: 24 }),
      // 4. Sigue el ritmo con los brazos y el abdomen.
      cyrColgada({ inclina: 5, gira: 120, rodar: -12 })
    ]
  },
  'cyr-superman': {
    suelo: true,
    fotogramas: [
      // 1. Centrada y vertical.
      cyrCentrada({ manos: [-150, 150] }),
      // 2. La primera pierna se va atrás.
      cyrCanto({ manos: [150, 150], en: [93, 168], tronco: 172, pies: [0, 8], piernaI: [-42, -50], gira: -20 }),
      // 3. La otra la alcanza: el cuerpo en arco, abierto desde los hombros.
      cyrSuperman({ gira: 180 }),
      // 4. Déjate llevar por el giro.
      cyrSuperman({ gira: 180 })
    ]
  },
  'cyr-axilas': {
    suelo: true,
    portada: 2,
    fotogramas: [
      // 1. Centrada, con las manos juntas arriba.
      cyrCentrada({ manos: [-158, 158] }),
      // 2. Dobla las piernas.
      cyr({ pies: [-18, 18], manos: [-160, 160], en: [100, 175], gira: 60 }),
      // 3. Salta y pasa los codos por encima de la rueda: queda bajo las axilas.
      postura({ frente: true, en: [100, 119], brazoI: [-78, 22], brazoD: [78, -22], piernaI: [-4, -2], piernaD: [4, 2], aparato: ruedaCyr(), gira: 300 }),
      // 4. Aprieta el aro con los brazos y aguanta el giro.
      postura({ frente: true, en: [100, 119], brazoI: [-78, 22], brazoD: [78, -22], piernaI: [-2, -1], piernaD: [2, 1], aparato: ruedaCyr(), gira: 360 }),
      // 5. Baja por los brazos hasta los pies.
      cyrCentrada({ manos: [-150, 150], gira: 360 })
    ]
  },
  'cyr-codo': {
    suelo: true,
    portada: 3,
    fotogramas: [
      // 1. Centrada.
      cyrCentrada(),
      // 2. Un brazo pasa por encima de la rueda.
      cyrCentrada({ manos: [-142, 172], en: [97, 164], gira: 60 }),
      // 3. El codo se engancha en lo alto y las piernas se recogen.
      cyrBola({ manos: [-138, 0], en: [93, 154], brazoD: [176, 14], gira: 300 }),
      // 4. Suelta la otra mano: cuelgas del codo, debajo de la rueda.
      cyrBola({ manos: [0, 0], en: [94, 154], brazoI: [-84, -92], brazoD: [176, 14], gira: 360 }),
      // 5. Coge la rueda y baja los pies.
      cyrCentrada({ gira: 360 })
    ]
  },
  'cyr-bola': {
    suelo: true,
    portada: 3,
    fotogramas: [
      // 1. Superman.
      cyrSuperman({ gira: -20 }),
      // 2. Dobla las piernas.
      cyrSuperman({ en: [73, 168], tronco: 155, piernaI: [20, -100], piernaD: [24, -96], gira: 80 }),
      // 3. La mano de arriba, justo en lo alto, encima de la cabeza; de perfil.
      cyrPerfil({ manos: [160, 180], en: [96, 170], tronco: 176, piernaI: [118, -8], piernaD: [110, -14], gira: 300 }),
      // 4. Suelta la otra mano y agárrate la rodilla: una bola colgada de un brazo.
      cyrPerfil({ manos: [0, 180], en: [92, 172], tronco: 170, cabeza: 160, arco: -6, brazoI: [[121, 153], -90], piernaI: [124, -6], piernaD: [118, -12], gira: 360 }),
      // 5. Abre y apoya los pies.
      cyrPerfil({ manos: [145, 182], gira: 360 })
    ]
  },
  'cyr-escalada': {
    suelo: true,
    portada: 2,
    fotogramas: [
      // 1. Centrada.
      cyrCentrada(),
      // 2. La mano izquierda baja un poco por su lado; el peso, en el pie derecho.
      cyrAdelante({ manos: [-150, 126], pies: [0, 34], en: [102, 170], tronco: 180, inclina: 7, gira: 60, rodar: -14 }),
      // 3. Salta: tira de los brazos y el pie derecho empuja contra el lado de la rueda.
      cyr({ pies: [-58, 0], manos: [180, 142], en: [87, 151], tronco: 168, piernaD: [52, -30], inclina: 3, gira: 300, rodar: 14 }),
      // 4. Aguanta una vuelta entera ahí arriba.
      cyr({ pies: [-58, 0], manos: [180, 142], en: [87, 151], tronco: 168, piernaD: [52, -30], gira: 360 }),
      // 5. Baja a la posición de inicio.
      cyrCentrada({ gira: 360 })
    ]
  },
  'cyr-salto-apoyo': {
    suelo: true,
    alto: 280,
    portada: 3,
    fotogramas: [
      // 1. Centrada, con los puños un poco hacia delante.
      cyrCentrada({ manos: [-150, 150] }),
      // 2. Carga las piernas.
      cyr({ pies: [-16, 16], manos: [-160, 160], en: [100, 176], gira: 60 }),
      // 3. Salta recto hacia arriba, con la rueda cerca del cuerpo.
      cyr({ manos: [-164, 164], en: [100, 122], piernaI: [-4, -2], piernaD: [4, 2], gira: 120 }),
      // 4. Estira los brazos: en apoyo, con la rueda contra los muslos.
      cyr({ manos: [-166, 166], en: [100, 77], piernaI: [-2, -1], piernaD: [2, 1], gira: 540 }),
      // 5. Tras una vuelta, baja con control a la rueda.
      cyrCentrada({ manos: [-150, 150], gira: 360 })
    ]
  },
  'cyr-picado': {
    suelo: true,
    portada: 2,
    fotogramas: [
      // 1. Vals.
      cyr({ inclina: 5 }),
      // 2. Junta las piernas y dobla las rodillas.
      cyr({ pies: [4, 13], manos: [-143, 138], en: [101, 175], inclina: -7, gira: 180 }),
      // 3. Media vuelta adelante: empuja la rueda con los pies y lánzate con las manos al suelo.
      rodada(-86, cyr({ pies: [5, 15], manos: [-143, 143], en: [105, 163], inclina: 16, gira: 150, rodar: -86, giro: -86 })),
      // 4. Media vuelta atrás: dobla las piernas y sube los brazos y el tronco.
      cyr({ inclina: -4, gira: 30, rodar: 86, giro: 86 })
    ]
  },
  'cyr-paloma': {
    suelo: true,
    portada: 2,
    fotogramas: [
      // 1. Vals lento.
      cyr({ inclina: 6 }),
      // 2. Todo el peso al pie derecho y el cuerpo cae hacia ese lado.
      rodada(-80, cyr({ pies: [-18, 22], manos: [-140, 140], en: [103, 171], inclina: 14, gira: 70, rodar: -80, giro: -80 })),
      // 3. La mano derecha empuja la rueda contra el suelo, con los dedos abiertos.
      rodada(-146, cyr({ pies: [-22, 22], manos: [-140, 140], en: [100, 170], inclina: 12, gira: 100, rodar: -66, giro: -66 })),
      // 4. Las piernas se estiran y empujan: la rueda pasa por encima de la cabeza.
      rodada(-250, cyr({ pies: [-27, 27], manos: [-137, 137], en: [100, 162], inclina: -8, gira: 150, rodar: -104, giro: -104 })),
      // 5. De pie, sigue el vals.
      rodada(-360, cyr({ inclina: 5, gira: 40, rodar: -110, giro: -110 }))
    ]
  },
  'cyr-flic': {
    suelo: true,
    portada: 2,
    fotogramas: [
      // 1. Vals lento.
      cyr({ inclina: 5 }),
      // 2. Media vuelta atrás: siéntate, con el peso en el pie izquierdo.
      cyr({ pies: [-30, 5], manos: [-154, 154], en: [99, 180], inclina: -8, gira: 120, rodar: 10 }),
      // 3. Ábrete entera hacia atrás: la mano izquierda llega al suelo con el brazo estirado.
      rodada(142, cyr({ pies: [-22, 22], manos: [-138, 138], en: [100, 169], inclina: -16, gira: 80, rodar: 132, giro: 142 })),
      // 4. Cabeza abajo, la mano derecha tira de la rueda y las piernas pasan.
      rodada(245, cyr({ pies: [-26, 26], manos: [-138, 138], en: [100, 164], inclina: -10, gira: 120, rodar: 103, giro: 103 })),
      // 5. Dobla las piernas y arriba.
      rodada(360, cyr({ inclina: 5, gira: 40, rodar: 115, giro: 115 }))
    ]
  },
  'cyr-surfista': {
    suelo: true,
    portada: 2,
    fotogramas: [
      // 1. Centrada, con la mano derecha en agarre cubital hacia el otro lado.
      cyrCentrada({ manos: [176, 142], pies: [-8, 24] }),
      // 2. Un développé con la pierna izquierda.
      cyr({ pies: [0, 0], manos: [176, 140], en: [103, 165], tronco: 182, piernaD: [78, 66], inclina: 6, gira: 60, rodar: -8 }),
      // 3. Cae en picado hacia delante, sobre el pie y la mano derechos.
      rodada(-78, cyr({ pies: [8, 0], manos: [176, 0], en: [106, 164], tronco: 182, brazoD: [30, 10], piernaD: [40, -35], inclina: 14, gira: 120, rodar: -78, giro: -78 })),
      // 4. Surfea: el brazo y la pierna libres, pegados al cuerpo.
      rodada(-82, cyr({ pies: [8, 0], manos: [176, 0], en: [106, 164], tronco: 182, brazoD: [12, 2], piernaD: [28, -45], inclina: 12, gira: 360, rodar: -4, giro: -4 })),
      // 5. Las piernas bajan en la media vuelta atrás y el pie vuelve a la rueda.
      cyr({ inclina: -4, gira: 180, rodar: 90, giro: 82 })
    ]
  },
  'cyr-rueda': {
    suelo: true,
    portada: 1,
    fotogramas: [
      // 1. De pie, con un pie más arriba en el lado de la rueda.
      cyr({ pies: [-10, 48], en: [102, 167] }),
      // 2. Ese pie empuja la rueda contra el suelo y el cuerpo la sigue, tenso.
      rodada(90, cyr({ pies: [-34, 34], giro: 90, rodar: 90, avance: 125.7 })),
      // 3. Cabeza abajo: primero una mano y luego la otra, con los dedos abiertos.
      rodada(180, cyr({ pies: [-34, 34], giro: 90, rodar: 90, avance: 125.7 })),
      // 4. La rueda sigue rodando en línea recta.
      rodada(270, cyr({ pies: [-34, 34], giro: 90, rodar: 90, avance: 125.7 })),
      // 5. De pie otra vez.
      rodada(360, cyr({ pies: [-34, 34], giro: 90, rodar: 90, avance: 125.7 }))
    ]
  },
  'cyr-rueda-circulo': {
    suelo: true,
    alto: 300,
    portada: 1,
    // La rueda rueda una vez entera mientras da la vuelta al círculo, inclinada hacia dentro.
    fotogramas: [0, 90, 180, 270, 360].map((g, n) => rodada(g, cyr({ pies: [-34, 34], inclina: 16, orbita: 46,
      ...(n ? { giro: 90, rodar: 90, gira: -90 } : { gira: 50 }) })))
  },
  'cyr-moneda': {
    suelo: true,
    portada: 2,
    fotogramas: [
      // 1. Vals lento y amplio.
      cyr({ pies: [-25, 25], en: [100, 166], inclina: 8 }),
      // 2. Media vuelta adelante: la mano derecha empuja la rueda contra el suelo.
      rodada(-131, cyr({ pies: [-30, 30], en: [100, 167], inclina: 28, gira: 170, rodar: -131, giro: -131 })),
      // 3. Luego, la izquierda; los pies llevan la rueda hacia arriba.
      rodada(-229, cyr({ pies: [-30, 30], en: [100, 167], inclina: 32, gira: 180, rodar: -98, giro: -98 })),
      // 4. Ahora empujan los pies, uno detrás de otro, y los brazos tiran.
      rodada(-330, cyr({ pies: [-30, 30], en: [100, 167], inclina: 30, gira: 190, rodar: -101, giro: -101 })),
      // 5. Para salir, deja que la rueda se levante y sigue el vals.
      rodada(-360, cyr({ inclina: 8, gira: 180, rodar: -30, giro: -30 }))
    ]
  },
  'cyr-moneda-pequena': {
    suelo: true,
    portada: 2,
    fotogramas: [
      // 1. Moneda grande.
      cyr({ pies: [-30, 30], en: [100, 167], inclina: 32 }),
      // 2. Más deprisa y más tumbada: los pies tiran menos de la rueda hacia arriba.
      rodada(-131, cyr({ pies: [-30, 30], en: [100, 167], inclina: 46, gira: 200, rodar: -131, giro: -131 })),
      // 3. Casi en el suelo: mano, mano…
      rodada(-229, cyr({ pies: [-30, 30], en: [100, 167], inclina: 58, gira: 150, rodar: -98, giro: -98 })),
      // 4. …pie, pie.
      rodada(-330, cyr({ pies: [-30, 30], en: [100, 167], inclina: 58, gira: 170, rodar: -101, giro: -101 })),
      // 5. Empuja con las piernas para levantarla otra vez.
      rodada(-360, cyr({ inclina: 10, gira: 200, rodar: -30, giro: -30 }))
    ]
  },
  'cyr-cambio': {
    suelo: true,
    fotogramas: [
      // 1. El peso en el pie del suelo y el otro en el lado de la rueda.
      cyr({ pies: [0, 44], manos: [-130, 146], en: [102, 168], tronco: 184, inclina: 5 }),
      // 2. El segundo pie empuja la rueda contra el suelo.
      cyr({ pies: [-22, 22], en: [100, 164], inclina: 5, rodar: 22, avance: 30.7 }),
      // 3. La rueda pasa al otro lado, resbalando en las manos.
      cyr({ pies: [-44, 0], manos: [-146, 130], en: [98, 168], tronco: 176, inclina: 5, rodar: 22, avance: 30.7 }),
      // 4. Y de vuelta: cambia de dirección.
      cyr({ pies: [0, 44], manos: [-130, 146], en: [102, 168], tronco: 184, inclina: 5, rodar: -44, avance: -61.4 })
    ]
  },
  'cyr-moneda-atras': {
    suelo: true,
    portada: 1,
    fotogramas: [
      // 1. Vals lento.
      cyr({ pies: [-22, 22], en: [100, 166], inclina: 6 }),
      // 2. Media vuelta atrás: cae abierta, de espaldas, hasta la mano izquierda.
      rodada(131, cyr({ pies: [-28, 28], en: [100, 165], inclina: -26, gira: 170, rodar: 131, giro: 131 })),
      // 3. La mano derecha empuja; los pies aguantan la rueda detrás.
      rodada(229, cyr({ pies: [-28, 28], en: [100, 165], inclina: -32, gira: 180, rodar: 98, giro: 98 })),
      // 4. Un pie y luego el otro empujan la rueda contra el suelo, con el cuerpo abierto.
      rodada(330, cyr({ pies: [-28, 28], en: [100, 165], inclina: -28, gira: 190, rodar: 101, giro: 101 })),
      // 5. Los brazos tiran y la rueda se levanta.
      rodada(360, cyr({ inclina: 5, gira: 180, rodar: 30, giro: 30 }))
    ]
  },
  'cyr-spin-mano': {
    suelo: true,
    posicion: 3,
    portada: 2,
    fotogramas: [
      // 1. Monedas pequeñas, para coger velocidad.
      rodada(-60, cyr({ pies: [-30, 30], en: [100, 167], inclina: 40 })),
      // 2. La mano derecha llega al suelo y los pies llevan la rueda encima de la cabeza.
      rodada(-135, cyr({ pies: [-26, 26], manos: [-135, 135], en: [100, 165], inclina: 18, gira: 120, rodar: -75, giro: -75 })),
      // 3. El cuerpo, recto dentro de la rueda: gira sobre esa mano.
      cyrInvertida({ gira: 240, rodar: -45, giro: -45 }),
      // 4. La otra mano tira para quedarte ahí.
      cyrInvertida({ gira: 360 }),
      // 5. Los pies bajan uno detrás de otro.
      rodada(-360, cyr({ inclina: 6, gira: 360, rodar: -180, giro: -180 }))
    ]
  },
  'cyr-vals-manos': {
    suelo: true,
    posicion: 3,
    portada: 1,
    fotogramas: [
      // 1. Girando cabeza abajo sobre la mano derecha.
      cyrInvertida(),
      // 2. Los pies empujan la rueda y el peso pasa a la mano izquierda.
      cyrInvertida({ en: [104, 130], brazoI: [enRueda(46), 90], brazoD: [enRueda(0), -90], piernaI: [enRueda(162), 90], piernaD: [enRueda(-150), -90],
        inclina: 9, gira: 60, rodar: -46 }),
      // 3. Y vuelve a la derecha.
      cyrInvertida({ inclina: -7, gira: 180, rodar: 46 }),
      // 4. Otra vez a la izquierda: el mismo metrónomo, al revés.
      cyrInvertida({ en: [104, 130], brazoI: [enRueda(46), 90], brazoD: [enRueda(0), -90], piernaI: [enRueda(162), 90], piernaD: [enRueda(-150), -90],
        inclina: 9, gira: 120, rodar: -46 }),
      // 5. Para salir, deja caer los pies uno detrás de otro.
      cyr({ inclina: 6, gira: 180, rodar: -134, giro: -180 })
    ]
  },
  'cyr-salida': {
    suelo: true,
    alto: 264,
    fotogramas: [
      // 1. Vals pequeño y lento.
      cyr({ inclina: 5 }),
      // 2. Media vuelta adelante: el pie derecho, al suelo, delante de la rueda.
      cyr({ en: [100, 167], piernaI: [[84, 237], -90], piernaD: [enRueda(14), 90], inclina: 7, gira: 60, profundidad: { piernaI: 22 } }),
      // 3. El otro pie, también; una mano sigue en la rueda.
      cyr({ en: [94, 166], manos: [0, 150], brazoI: [-24, -10], piernaI: [[82, 237], -90], piernaD: [[106, 237], 90], gira: 300, profundidad: { tronco: 4 } }),
      // 4. Fuera, con la rueda controlada.
      postura({ frente: true, en: [45, 166], brazoI: [-24, -10], brazoD: [[85, 84.7], 90], piernaI: [-8, -2], piernaD: [8, 2], aparato: ruedaCyr(0, 125) })
    ]
  },
  'cyr-salida-colgada': {
    suelo: true,
    portada: 2,
    fotogramas: [
      // 1. Dobla las piernas hasta colgar de los brazos estirados.
      cyrCanto({ manos: [150, 150], en: [97, 174], tronco: 178, piernaI: [enRueda(8, 1), 90], piernaD: [enRueda(8, 1), 90], gira: -25 }),
      // 2. Media vuelta atrás: la pierna izquierda sale por delante.
      cyrCanto({ manos: [150, 150], en: [100, 174], tronco: 180, piernaI: [enRueda(8, 1), 90], piernaD: [72, 52], inclina: -5, gira: 60 }),
      // 3. La otra también: cuelgas con la rueda detrás.
      cyrCanto({ manos: [150, 150], en: [113, 172], tronco: 184, piernaI: [78, 0], piernaD: [72, 14], gira: 120 }),
      // 4. Un pie al suelo y luego el otro.
      cyrCanto({ manos: [150, 150], en: [121, 167], tronco: 180, piernaI: [[132, 237], 90], piernaD: [[119, 237], 90], gira: 180 }),
      // 5. Media vuelta hacia la rueda y párala con las dos manos.
      cyrCanto({ manos: [150, 150], en: [131, 167], tronco: 184, piernaI: [[140, 237], -90], piernaD: [[126, 237], -90], miraAlOtroLado: true })
    ]
  }
};

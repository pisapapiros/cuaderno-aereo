// Ejercicios de calentamiento y estiramiento, con su dibujo animado. Con
// ellos se montan las rutinas de la pestaña «Rutinas» (rutinas.js).
//
// Cada ejercicio:
//   id, nombre, alias (inglés), italiano (opcional, como se dice en Italia), otros (opcional)
//   tipo:       'calentar' o 'estirar'
//   grupo:      solo en los de calentar; la rutina va por grupos en este orden:
//               activar (subir pulsaciones), articular (movilidad), dinamico
//               (estiramientos en movimiento), fuerza (activación) y aparato
//               (en el aparato elegido; con «Sin aparato» no salen).
//   zonas:      solo en los de estirar: 'piernas', 'espalda' y/o 'hombros'.
//   seg:        segundos (por lado, si lleva `lados`). Los estiramientos se
//               alargan en las rutinas de 10 y 15 minutos.
//   lados:      true si se hace con un lado y luego con el otro. El segundo
//               lado se dibuja en espejo.
//   orden:      dónde va dentro de su grupo (los de pie primero, luego en el
//               suelo), para no estar subiendo y bajando. En los
//               estiramientos: de pie 10-19, de rodillas 20-39, sentada
//               40-59, boca abajo 60-69, boca arriba 70-89.
//   prioridad:  true si casi siempre debe estar (hombros, muñecas, escápulas).
//   final:      true si cierra siempre la rutina (la postura del niño).
//   material:   lo que hace falta, si hace falta algo.
//   indicacion: cómo se hace, en una o dos frases. Es lo que lee la voz.
//   aviso:      opcional, una advertencia corta que sale en el reproductor.
//   dibujo:     el dibujo (ver abajo). Si depende del aparato (los de
//               colgarse), es una función que recibe el aparato.
//
// El dibujo usa los mismos fotogramas que los de las figuras (postura() y el
// formato están explicados al principio de dibujos.js), y además:
//   bucle:  los fotogramas que se repiten, en orden (por defecto, todos). Los
//           que van antes del primero del bucle se hacen una vez, al empezar:
//           p. ej. con bucle: [1, 2], el 0 es la entrada a la postura y luego
//           se respira entre el 1 y el 2.
//   ritmo:  milisegundos de cada movimiento (800 por defecto).
//   pausa:  milisegundos quieta en cada fotograma (200 por defecto).
//   lineal: true para movimientos continuos, como los círculos.
//   portada: el fotograma de la miniatura (por defecto, el segundo del bucle).
// No uses `giro` en los dibujos de ejercicios: el bucle vuelve al principio
// por el camino corto.

// ---------- Bases ----------

// De pie, de frente.
const dePie = r => postura({ frente: true, en: [100, 165], piernaI: [-3, 0], piernaD: [3, 0], brazoI: [-10, -4], brazoD: [10, 4], ...r });
// De pie, de perfil, mirando a la derecha.
const dePerfil = r => postura({ en: [98, 165], piernaI: [2, 0], piernaD: [-2, 0], brazoI: [3, 14], brazoD: [-3, 12], ...r });
// A cuatro patas, mirando a la derecha: rodillas en el suelo y muslos en vertical.
const cuatroPatas = r => postura({ fijo: ['rodillaI', [74, 233]], tronco: 107, piernaI: [0, -90], piernaD: [0, -90],
  brazoI: [[120, 236], -90], brazoD: [[118, 236], -90], ...r });
// En plancha alta, mirando a la derecha, con las manos en el suelo.
const plancha = r => postura({ fijo: ['pieI', [40, 236]], piernaI: [-63, -63], piernaD: [-63, -63], tronco: 116, cabeza: 110,
  brazoI: [[146, 236], -90], brazoD: [[144, 236], -90], ...r });
// Boca arriba, con la cabeza a la izquierda y las rodillas dobladas.
const bocaArriba = r => postura({ en: [112, 226], tronco: -90, cabeza: -90, brazoI: [92, 92], brazoD: [90, 90],
  piernaI: [[146, 234], 180], piernaD: [[143, 234], 180], ...r });
// Boca abajo, con la cabeza a la derecha.
const bocaAbajo = r => postura({ en: [84, 228], tronco: 91, cabeza: 96, brazoI: [94, 94], brazoD: [92, 92],
  piernaI: [-91, -91], piernaD: [-89, -89], ...r });
// Sentada en el suelo con las piernas estiradas hacia la derecha.
const SENTADA_SUELO = { en: [64, 229], piernaI: [90, 90], piernaD: [89, 89] };

// Colgarse del aparato: las manos a la altura MANO_Y.
const MANO_Y = 44;
// Las piezas del aparato de frente (telas: una tela en cada mano; cuerda: una
// sola, con una mano encima de la otra).
function piezasFrente(ap) {
  if (ap === 'trapecio') return [['anclaje', [60, 4]], ['anclaje', [140, 4]], ['linea', [60, 4], [60, MANO_Y]],
    ['linea', [140, 4], [140, MANO_Y]], ['barra', [54, MANO_Y], [146, MANO_Y]]];
  // Del aro, colgada de la barra de abajo: el dibujo solo alcanza a verla.
  if (ap === 'aro') return [['aro', [100, MANO_Y - 42], 42, 0]];
  if (ap === 'cuerda') return [['linea', [100, 0], [100, 240]]];
  if (ap === 'straps') return [['linea', [92, -40], 'manoI'], ['lazo', 'manoI'], ['linea', [108, -40], 'manoD'], ['lazo', 'manoD']];
  return [['linea', [86, 0], [86, 240]], ['linea', [114, 0], [114, 240]]];
}
const manosFrente = ap => ap === 'cuerda' ? [[100, MANO_Y + 2], [100, MANO_Y + 16]] : [[86, MANO_Y], [114, MANO_Y]];
const colgadaFrente = (ap, r) => {
  const [mI, mD] = manosFrente(ap);
  return postura({ frente: true, en: [100, MANO_Y + 105], brazoI: [mI, -90], brazoD: [mD, 90], piernaI: [-3, 0], piernaD: [3, 0], ...r });
};
// De perfil, mirando a la derecha, con las manos en x = 106.
function piezasPerfil(ap) {
  if (ap === 'trapecio') return TRAPECIO(MANO_Y, 106);
  if (ap === 'aro') return ARO(MANO_Y, 106);
  if (ap === 'straps') return correas(106);
  return [['linea', [106, 0], [106, 240]]];
}
const colgadaPerfil = r => postura({ fijo: ['manoI', [106, MANO_Y]], tronco: 180, brazoI: [172, 172], brazoD: [172, 172],
  piernaI: [6, -2], piernaD: [3, -3], ...r });

// ---------- Ejercicios ----------

const EJERCICIOS = [

  /* ===== Calentamiento: activar ===== */

  { id: 'cal-tijeras', nombre: 'Saltos de tijera', alias: 'Jumping jacks', italiano: 'Jumping jack', otros: ['Saltos de estrella'],
    tipo: 'calentar', grupo: 'activar', seg: 40, orden: 10,
    indicacion: 'Abre piernas y brazos a la vez y vuelve, aterrizando con las rodillas blandas. Sin saltar: abre una pierna cada vez.',
    dibujo: { suelo: true, ritmo: 300, pausa: 60, fotogramas: [
      dePie({ brazoI: [-8, -4], brazoD: [8, 4] }),
      dePie({ en: [100, 169], piernaI: [-22, -22], piernaD: [22, 22], brazoI: [-158, -168], brazoD: [158, 168] })
    ] } },

  { id: 'cal-rodillas-arriba', nombre: 'Rodillas arriba', alias: 'High knees', italiano: 'Skip',
    tipo: 'calentar', grupo: 'activar', seg: 30, orden: 11,
    indicacion: 'Corre en el sitio subiendo las rodillas a la altura de la cadera, con los brazos activos.',
    dibujo: { suelo: true, ritmo: 260, pausa: 40, fotogramas: [
      dePerfil({ en: [98, 164], piernaI: [92, 4], piernaD: [-3, 0], brazoI: [-40, 45], brazoD: [40, 125] }),
      dePerfil({ en: [98, 164], piernaI: [-3, 0], piernaD: [92, 4], brazoI: [40, 125], brazoD: [-40, 45] })
    ] } },

  { id: 'cal-talones', nombre: 'Talones al glúteo', alias: 'Butt kicks', italiano: 'Corsa calciata',
    tipo: 'calentar', grupo: 'activar', seg: 30, orden: 12,
    indicacion: 'Corre en el sitio llevando los talones hacia el glúteo, sin echar el tronco hacia delante.',
    dibujo: { suelo: true, ritmo: 260, pausa: 40, fotogramas: [
      dePerfil({ en: [98, 164], piernaI: [-14, -172], piernaD: [-3, 0], brazoI: [-35, 50], brazoD: [35, 125] }),
      dePerfil({ en: [98, 164], piernaI: [-3, 0], piernaD: [-14, -172], brazoI: [35, 125], brazoD: [-35, 50] })
    ] } },

  { id: 'cal-boxeo', nombre: 'Boxeo de sombra', alias: 'Shadow boxing', italiano: 'Shadow boxing',
    tipo: 'calentar', grupo: 'activar', seg: 30, orden: 13,
    indicacion: 'Puñetazos rápidos y ligeros al aire, botando suave sobre las puntas y con el abdomen firme.',
    dibujo: { suelo: true, ritmo: 200, pausa: 90, fotogramas: [
      dePerfil({ en: [98, 166], tronco: 176, piernaI: [12, 2], piernaD: [-12, -2], brazoI: [88, 90], brazoD: [28, 158] }),
      dePerfil({ en: [98, 166], tronco: 176, piernaI: [12, 2], piernaD: [-12, -2], brazoI: [28, 158], brazoD: [88, 90] })
    ] } },

  /* ===== Calentamiento: movilidad articular ===== */

  { id: 'cal-cuello', nombre: 'Movilidad de cuello', alias: 'Neck mobility', italiano: 'Mobilità del collo',
    tipo: 'calentar', grupo: 'articular', seg: 30, orden: 20,
    indicacion: 'Inclina la cabeza hacia un hombro y hacia el otro, y luego gira a mirar por encima de cada uno. Despacio.',
    dibujo: { suelo: true, bucle: [0, 1, 0, 2], ritmo: 900, pausa: 350, fotogramas: [
      dePie({}), dePie({ cabeza: 206 }), dePie({ cabeza: 154 })
    ] } },

  { id: 'cal-brazos', nombre: 'Círculos de brazos', alias: 'Arm circles', italiano: 'Circonduzioni delle braccia',
    tipo: 'calentar', grupo: 'articular', seg: 40, orden: 22, prioridad: true,
    indicacion: 'Brazos estirados, círculos grandes: la mitad del tiempo hacia atrás y la otra mitad hacia delante.',
    dibujo: { suelo: true, lineal: true, ritmo: 300, pausa: 0, portada: 2,
      fotogramas: [0, 90, 180, 270].map(a => dePerfil({ brazoI: [a + 4, a + 4], brazoD: [a - 4, a - 4] })) } },

  { id: 'cal-abrazos', nombre: 'Abrir y abrazar', alias: 'Arm swings', italiano: 'Slanci delle braccia',
    tipo: 'calentar', grupo: 'articular', seg: 30, orden: 23,
    indicacion: 'Abre los brazos en cruz y abrázate, cambiando cada vez qué brazo queda por encima.',
    dibujo: { suelo: true, ritmo: 450, pausa: 80, fotogramas: [
      dePie({ brazoI: [-90, -90], brazoD: [90, 90] }),
      dePie({ brazoI: [78, 100, .85], brazoD: [-78, -100, .85], profundidad: { brazoI: 45, brazoD: 40 } })
    ] } },

  { id: 'cal-munecas', nombre: 'Círculos de muñecas', alias: 'Wrist circles', italiano: 'Circonduzioni dei polsi',
    tipo: 'calentar', grupo: 'articular', seg: 30, orden: 24, prioridad: true,
    indicacion: 'Entrelaza los dedos y dibuja círculos con las muñecas en los dos sentidos. Al final, abre y cierra las manos con fuerza.',
    dibujo: { suelo: true, lineal: true, ritmo: 220, pausa: 0,
      fotogramas: [[70, 100], [76, 86], [70, 70], [64, 86]].map(b => dePerfil({ brazoI: b, brazoD: [b[0] - 3, b[1] - 3] })) } },

  { id: 'cal-tronco', nombre: 'Giros de tronco', alias: 'Torso twists', italiano: 'Torsioni del busto',
    tipo: 'calentar', grupo: 'articular', seg: 30, orden: 26,
    indicacion: 'Pies fijos y rodillas sueltas: gira el tronco a un lado y al otro y deja que los brazos sigan el giro.',
    dibujo: { suelo: true, ritmo: 520, pausa: 80, fotogramas: [
      dePie({ brazoI: [-86, -86], brazoD: [-62, -80, .55], cabeza: 186, profundidad: { brazoI: -25, brazoD: 45 } }),
      dePie({ brazoI: [62, 80, .55], brazoD: [86, 86], cabeza: 174, profundidad: { brazoI: 45, brazoD: -25 } })
    ] } },

  { id: 'cal-cadera', nombre: 'Círculos de cadera', alias: 'Hip circles', italiano: 'Circonduzioni del bacino',
    tipo: 'calentar', grupo: 'articular', seg: 30, orden: 28,
    indicacion: 'Manos en la cintura, dibuja círculos amplios con la cadera. A mitad, cambia de sentido.',
    dibujo: (() => {
      const en = (x, y, t) => dePie({ en: [x, y], tronco: t, piernaI: [[90, 236], -90], piernaD: [[110, 236], 90],
        brazoI: [[x - 10, y - 8], -90], brazoD: [[x + 10, y - 8], 90] });
      return { suelo: true, lineal: true, ritmo: 380, pausa: 0,
        fotogramas: [en(94, 167, 174), en(100, 169, 180), en(106, 167, 186), en(100, 165, 180)] };
    })() },

  { id: 'cal-rodillas', nombre: 'Círculos de rodillas', alias: 'Knee circles', italiano: 'Circonduzioni delle ginocchia',
    tipo: 'calentar', grupo: 'articular', seg: 30, orden: 30,
    indicacion: 'Pies y rodillas juntos, rodillas algo dobladas y manos en ellas: círculos pequeños en los dos sentidos.',
    dibujo: (() => {
      const en = (x, y) => dePerfil({ en: [x, y], tronco: 135, cabeza: 120, piernaI: [[104, 236], 90], piernaD: [[102, 236], 90],
        brazoI: [[x + 29, y + 20], -90], brazoD: [[x + 27, y + 21], -90] });
      return { suelo: true, lineal: true, ritmo: 420, pausa: 0, fotogramas: [en(86, 182), en(89, 185), en(92, 182), en(89, 179)] };
    })() },

  { id: 'cal-gato-vaca', nombre: 'Gato-vaca', alias: 'Cat-cow', italiano: 'Gatto-mucca',
    tipo: 'calentar', grupo: 'articular', seg: 40, orden: 40,
    indicacion: 'A cuatro patas, redondea la espalda mirando al ombligo y luego húndela mirando al frente. Al ritmo de la respiración.',
    dibujo: { suelo: true, ritmo: 1500, pausa: 500, fotogramas: [
      cuatroPatas({ tronco: 104, cabeza: 35, arco: -11 }),
      cuatroPatas({ tronco: 110, cabeza: 145, arco: 9 })
    ] } },

  { id: 'cal-munecas-suelo', nombre: 'Muñecas en el suelo', alias: 'Wrist rocks', italiano: 'Mobilità dei polsi',
    tipo: 'calentar', grupo: 'articular', seg: 30, orden: 42,
    indicacion: 'A cuatro patas, con los dedos hacia delante, lleva el peso hacia las manos y atrás. Luego, con los dedos hacia las rodillas.',
    dibujo: { suelo: true, ritmo: 900, pausa: 250, fotogramas: [
      cuatroPatas({ piernaI: [-12, -90], piernaD: [-12, -90], tronco: 100, brazoI: [[118, 236], -90], brazoD: [[116, 236], -90] }),
      cuatroPatas({ piernaI: [14, -90], piernaD: [14, -90], tronco: 114, brazoI: [[118, 236], -90], brazoD: [[116, 236], -90] })
    ] } },

  /* ===== Calentamiento: estiramientos dinámicos ===== */

  { id: 'cal-pierna-frontal', nombre: 'Balanceo de pierna adelante y atrás', alias: 'Front leg swings', italiano: 'Slanci frontali',
    tipo: 'calentar', grupo: 'dinamico', seg: 20, lados: true, orden: 50,
    indicacion: 'Apóyate en algo si hace falta y balancea la pierna estirada adelante y atrás, cada vez un poco más alto.',
    dibujo: { suelo: true, ritmo: 520, pausa: 60, fotogramas: [
      dePerfil({ piernaI: [100, 100], piernaD: [-1, 0], brazoI: [-25, -10], brazoD: [60, 70] }),
      dePerfil({ piernaI: [-38, -38], piernaD: [-1, 0], brazoI: [35, 40], brazoD: [60, 70] })
    ] } },

  { id: 'cal-pierna-lateral', nombre: 'Balanceo de pierna lateral', alias: 'Side leg swings', italiano: 'Slanci laterali',
    tipo: 'calentar', grupo: 'dinamico', seg: 20, lados: true, orden: 51,
    indicacion: 'Balancea la pierna hacia fuera y luego por delante de la otra, sin girar la cadera.',
    dibujo: { suelo: true, ritmo: 520, pausa: 60, fotogramas: [
      dePie({ piernaI: [-58, -58], piernaD: [3, 0], brazoI: [-92, -92], brazoD: [92, 92] }),
      dePie({ piernaI: [24, 24], piernaD: [3, 0], brazoI: [-92, -92], brazoD: [92, 92], profundidad: { piernaI: 30 } })
    ] } },

  { id: 'cal-zancada-giro', nombre: 'Zancadas con giro', alias: 'Lunge with twist', italiano: 'Affondi con torsione',
    tipo: 'calentar', grupo: 'dinamico', seg: 40, orden: 55,
    indicacion: 'Da un paso largo, baja la rodilla de atrás cerca del suelo y gira el tronco hacia la pierna de delante. Vuelve y cambia.',
    dibujo: { suelo: true, bucle: [0, 1, 0, 2], ritmo: 750, pausa: 250, fotogramas: [
      dePerfil({ brazoI: [20, 110], brazoD: [16, 106] }),
      dePerfil({ en: [98, 195], piernaI: [80, 0], piernaD: [-25, -75], brazoI: [90, 90], brazoD: [-90, -90] }),
      dePerfil({ en: [98, 195], piernaI: [-25, -75], piernaD: [80, 0], brazoI: [-90, -90], brazoD: [90, 90] })
    ] } },

  { id: 'cal-sentadilla', nombre: 'Sentadilla profunda', alias: 'Deep squat', italiano: 'Squat profondo',
    tipo: 'calentar', grupo: 'dinamico', seg: 30, orden: 56,
    indicacion: 'Baja todo lo que puedas con los talones en el suelo, empuja las rodillas hacia fuera con los codos y sube.',
    dibujo: { suelo: true, ritmo: 1000, pausa: 250, fotogramas: [
      dePerfil({ brazoI: [80, 80], brazoD: [76, 76] }),
      dePerfil({ en: [86, 206], tronco: 150, cabeza: 165, piernaI: [[104, 236], 90], piernaD: [[101, 236], 90], brazoI: [40, 150], brazoD: [36, 146] })
    ] } },

  { id: 'cal-plies', nombre: 'Pliés y puntillas', alias: 'Pliés and relevés', italiano: 'Plié e relevé', otros: ['Demi-plié', 'Ballet pliés'],
    tipo: 'calentar', grupo: 'dinamico', seg: 40, orden: 55,
    indicacion: 'Con las puntas hacia fuera y la espalda recta, dobla las rodillas hacia los lados, estíralas y sube a las puntas. A mitad, junta los talones.',
    dibujo: { suelo: true, bucle: [0, 1, 0, 2], ritmo: 900, pausa: 200, portada: 1, fotogramas: [
      dePie({ en: [100, 166], piernaI: [[82, 236], -90], piernaD: [[118, 236], 90], brazoI: [-70, -78], brazoD: [70, 78] }),
      dePie({ en: [100, 189], piernaI: [[82, 236], -90], piernaD: [[118, 236], 90], brazoI: [-34, 10], brazoD: [34, -10] }),
      dePie({ en: [100, 159], piernaI: [[82, 228], -90], piernaD: [[118, 228], 90], brazoI: [-150, 168], brazoD: [150, -168] })
    ] } },

  { id: 'cal-dislocaciones', nombre: 'Dislocaciones con goma', alias: 'Shoulder pass-throughs', italiano: 'Dislocazioni',
    otros: ['Shoulder dislocates'], tipo: 'calentar', grupo: 'dinamico', seg: 40, orden: 57,
    material: 'una goma elástica, una toalla o un palo',
    indicacion: 'Con los brazos estirados y las manos bien separadas, pasa la goma por encima de la cabeza hasta la espalda y vuelve.',
    dibujo: { suelo: true, aparato: [['barra', 'manoI']], bucle: [0, 1, 2, 3, 4, 3, 2, 1], ritmo: 480, pausa: 120, portada: 2,
      fotogramas: [15, 90, 180, 270, 330].map(a => dePerfil({ brazoI: [a, a], brazoD: [a, a] })) } },

  { id: 'cal-gusano', nombre: 'El gusano', alias: 'Inchworm', italiano: 'Inchworm',
    tipo: 'calentar', grupo: 'dinamico', seg: 40, orden: 60,
    indicacion: 'De pie, baja las manos al suelo, camina con ellas hasta la plancha y vuelve caminando hacia los pies.',
    dibujo: { suelo: true, bucle: [0, 1, 2, 1], ritmo: 900, pausa: 250, portada: 2, fotogramas: [
      postura({ fijo: ['pieI', [52, 236]], piernaI: [0, 0], piernaD: [0, 0], brazoI: [3, 14], brazoD: [-3, 12] }),
      postura({ fijo: ['pieI', [52, 236]], piernaI: [6, 6], piernaD: [6, 6], tronco: 42, cabeza: 25, brazoI: [[100, 236], -90], brazoD: [[98, 236], -90] }),
      postura({ fijo: ['pieI', [52, 236]], piernaI: [-63, -63], piernaD: [-63, -63], tronco: 117, cabeza: 110, brazoI: [[158, 236], -90], brazoD: [[156, 236], -90] })
    ] } },

  { id: 'cal-mejor-estiramiento', nombre: 'Zancada con rotación', alias: 'World’s greatest stretch', italiano: 'World’s greatest stretch',
    tipo: 'calentar', grupo: 'dinamico', seg: 25, lados: true, orden: 62,
    indicacion: 'En zancada con las manos en el suelo, baja el codo hacia el pie de delante y luego abre ese brazo hacia el techo.',
    dibujo: (() => {
      const base = { fijo: ['pieI', [134, 236]], piernaI: [85, 0], piernaD: [-60, -60], tronco: 75, cabeza: 80 };
      return { suelo: true, ritmo: 900, pausa: 500, fotogramas: [
        postura({ ...base, brazoI: [[124, 234], -90], brazoD: [[128, 236], -90] }),
        postura({ ...base, cabeza: 150, brazoI: [178, 178], brazoD: [[128, 236], -90], profundidad: { brazoI: 20 } })
      ] };
    })() },

  /* ===== Calentamiento: activación ===== */

  // Del manual de straps de la FEDEC: la goma en el calentamiento estabiliza el
  // hombro, que es donde más se lesiona en los aparatos de colgarse.
  { id: 'cal-rotacion-externa', nombre: 'Rotación externa con goma', alias: 'Band external rotation', italiano: 'Extrarotazioni con elastico',
    tipo: 'calentar', grupo: 'fuerza', seg: 30, orden: 66,
    material: 'una goma elástica',
    indicacion: 'De pie, con los codos pegados al costado y doblados en ángulo recto, agarra la goma con las palmas hacia arriba y abre los antebrazos hacia fuera sin despegar los codos. Vuelve despacio.',
    dibujo: { suelo: true, aparato: [['cuerda', 'manoI', 'manoD']], ritmo: 900, pausa: 300, fotogramas: [
      // Antebrazos hacia delante (vienen hacia ti) y luego abiertos a los lados.
      dePie({ brazoI: [-4, -100, 1, 0.3], brazoD: [4, 100, 1, 0.3] }),
      dePie({ brazoI: [-4, -95, 1, 0.95], brazoD: [4, 95, 1, 0.95] })
    ] } },

  { id: 'cal-rotacion-90', nombre: 'Rotación externa a 90° con goma', alias: '90/90 band external rotation', italiano: 'Extrarotazioni a 90° con elastico',
    tipo: 'calentar', grupo: 'fuerza', seg: 30, orden: 68, lados: true,
    material: 'una goma elástica atada delante, a la altura del pecho',
    indicacion: 'Sube el codo al lado, a la altura del hombro, y dóblalo en ángulo recto. Gira el antebrazo hacia arriba hasta la vertical y vuelve despacio, sin que baje el codo.',
    dibujo: { suelo: true, ritmo: 900, pausa: 300, fotogramas: [
      // El antebrazo, hacia delante (viene hacia ti) y luego hacia arriba.
      dePie({ brazoI: [-90, 180, 1, 0.2] }),
      dePie({ brazoI: [-90, 180] })
    ] } },

  { id: 'cal-flexiones-escapulares', nombre: 'Flexiones escapulares', alias: 'Scapular push-ups', italiano: 'Push-up scapolari',
    tipo: 'calentar', grupo: 'fuerza', seg: 30, orden: 70, prioridad: true,
    indicacion: 'En plancha con los brazos estirados, junta los omóplatos dejando caer el pecho y luego sepáralos empujando el suelo.',
    dibujo: { suelo: true, ritmo: 700, pausa: 200, fotogramas: [plancha({ tronco: 113 }), plancha({ tronco: 118 })] } },

  { id: 'cal-toques-hombro', nombre: 'Plancha con toques de hombro', alias: 'Plank shoulder taps', italiano: 'Shoulder tap',
    tipo: 'calentar', grupo: 'fuerza', seg: 30, orden: 72,
    indicacion: 'En plancha alta con los pies algo separados, toca el hombro contrario con cada mano sin que se mueva la cadera.',
    dibujo: { suelo: true, ritmo: 380, pausa: 150, fotogramas: [
      plancha({}), plancha({ brazoI: [[140, 196], -90] }), plancha({}), plancha({ brazoD: [[138, 196], -90] })
    ] } },

  { id: 'cal-puente-gluteo', nombre: 'Puente de glúteo', alias: 'Glute bridge', italiano: 'Ponte glutei',
    tipo: 'calentar', grupo: 'fuerza', seg: 30, orden: 74,
    indicacion: 'Boca arriba con las rodillas dobladas, sube la cadera apretando los glúteos y baja despacio.',
    dibujo: { suelo: true, ritmo: 900, pausa: 350, fotogramas: [
      bocaArriba({}),
      bocaArriba({ en: [112, 200], tronco: -62, brazoI: [[100, 231], 0], brazoD: [[98, 231], 0] })
    ] } },

  { id: 'cal-bicho-muerto', nombre: 'Bicho muerto', alias: 'Dead bug', italiano: 'Dead bug',
    tipo: 'calentar', grupo: 'fuerza', seg: 40, orden: 75,
    indicacion: 'Boca arriba, brazos al techo y rodillas en ángulo recto. Estira un brazo y la pierna contraria sin despegar la espalda.',
    dibujo: (() => {
      const bicho = r => postura({ en: [112, 226], tronco: -90, cabeza: -90, brazoI: [180, 180], brazoD: [176, 176],
        piernaI: [180, 90], piernaD: [176, 90], ...r });
      return { suelo: true, ritmo: 800, pausa: 250, fotogramas: [
        bicho({}), bicho({ brazoI: [-96, -96], piernaD: [96, 96] }), bicho({}), bicho({ brazoD: [-96, -96], piernaI: [96, 96] })
      ] };
    })() },

  { id: 'cal-hollow', nombre: 'Hollow (barquito)', alias: 'Hollow body hold', italiano: 'Hollow body', otros: ['Banana'],
    tipo: 'calentar', grupo: 'fuerza', seg: 30, orden: 76, prioridad: true,
    indicacion: 'Boca arriba, lumbares pegadas al suelo, despega hombros y piernas. Si se te arquea la espalda, dobla las rodillas.',
    dibujo: { suelo: true, ritmo: 1200, pausa: 300, fotogramas: [
      postura({ en: [108, 231], tronco: -110, cabeza: -122, arco: -5, brazoI: [-104, -104], brazoD: [-100, -100], piernaI: [107, 107], piernaD: [104, 104] }),
      postura({ en: [108, 231], tronco: -104, cabeza: -114, arco: -4, brazoI: [-98, -98], brazoD: [-95, -95], piernaI: [101, 101], piernaD: [99, 99] })
    ] } },

  { id: 'cal-superman', nombre: 'Superman', alias: 'Superman', italiano: 'Superman', otros: ['Arch'],
    tipo: 'calentar', grupo: 'fuerza', seg: 30, orden: 78,
    indicacion: 'Boca abajo, despega a la vez brazos, pecho y piernas; aguanta un segundo arriba y baja.',
    dibujo: { suelo: true, ritmo: 900, pausa: 450, fotogramas: [
      bocaAbajo({}),
      bocaAbajo({ tronco: 104, cabeza: 114, arco: 7, brazoI: [108, 108], brazoD: [106, 106], piernaI: [-103, -103], piernaD: [-101, -101] })
    ] } },

  /* ===== Calentamiento: en el aparato ===== */

  { id: 'cal-colgada-pasiva', nombre: 'Colgada pasiva', alias: 'Dead hang', italiano: 'Dead hang',
    tipo: 'calentar', grupo: 'aparato', seg: 20, orden: 80,
    indicacion: 'Cuélgate con los brazos estirados y deja que se estire la espalda. Si aún no aguantas, deja los pies en el suelo.',
    dibujo: ap => ({ suelo: true, aparato: piezasFrente(ap), ritmo: 1400, pausa: 200, fotogramas: [
      colgadaFrente(ap, { en: [99, 149], piernaI: [-5, -1], piernaD: [1, 2] }),
      colgadaFrente(ap, { en: [101, 149], piernaI: [-1, -2], piernaD: [5, 1] })
    ] }) },

  { id: 'cal-escapulares-colgada', nombre: 'Escapulares en colgada', alias: 'Scapular pulls', italiano: 'Trazioni scapolari',
    tipo: 'calentar', grupo: 'aparato', seg: 30, orden: 82, prioridad: true,
    indicacion: 'Colgada, baja los hombros lejos de las orejas sin doblar los codos y suelta despacio.',
    dibujo: ap => ({ suelo: true, aparato: piezasFrente(ap), ritmo: 650, pausa: 350, fotogramas: [
      colgadaFrente(ap, { en: [100, 149] }),
      colgadaFrente(ap, { en: [100, 144] })
    ] }) },

  { id: 'cal-rodillas-colgada', nombre: 'Rodillas al pecho en colgada', alias: 'Hanging knee raises', italiano: 'Knee raise',
    tipo: 'calentar', grupo: 'aparato', seg: 30, orden: 84,
    indicacion: 'Colgada con los hombros activos, sube las rodillas al pecho y bájalas sin balancearte.',
    dibujo: ap => ({ suelo: true, aparato: piezasPerfil(ap), ritmo: 900, pausa: 250, fotogramas: [
      colgadaPerfil({}),
      colgadaPerfil({ tronco: 186, piernaI: [138, 18], piernaD: [134, 14] })
    ] }) },

  /* ===== Estiramiento: de pie ===== */

  { id: 'est-cuello', nombre: 'Cuello de lado', alias: 'Neck side stretch', italiano: 'Allungamento laterale del collo',
    tipo: 'estirar', zonas: ['hombros'], seg: 30, lados: true, orden: 10,
    indicacion: 'Inclina la oreja hacia el hombro y deja caer el otro brazo. Si quieres más, apoya la mano en la cabeza, sin tirar.',
    dibujo: { suelo: true, bucle: [1, 2], ritmo: 2200, pausa: 400, fotogramas: [
      dePie({}),
      dePie({ cabeza: 152, brazoI: [-14, -12], brazoD: [[100, 93], 90] }),
      dePie({ cabeza: 146, brazoI: [-16, -14], brazoD: [[102, 95], 90] })
    ] } },

  { id: 'est-hombro-cruzado', nombre: 'Brazo cruzado', alias: 'Cross-body shoulder stretch', italiano: 'Allungamento della spalla',
    tipo: 'estirar', zonas: ['hombros'], seg: 30, lados: true, orden: 11,
    indicacion: 'Lleva el brazo estirado por delante del pecho y acércalo con el otro, con el hombro bajo.',
    dibujo: { suelo: true, bucle: [1, 2], ritmo: 2200, pausa: 400, fotogramas: [
      dePie({}),
      dePie({ brazoI: [84, 86, .9], brazoD: [[120, 121], 90], profundidad: { brazoI: 30 } }),
      dePie({ brazoI: [88, 88, .86], brazoD: [[118, 119], 90], profundidad: { brazoI: 36 } })
    ] } },

  { id: 'est-triceps', nombre: 'Tríceps', alias: 'Overhead triceps stretch', italiano: 'Allungamento del tricipite',
    tipo: 'estirar', zonas: ['hombros'], seg: 30, lados: true, orden: 12,
    indicacion: 'Lleva la mano a la espalda por detrás de la cabeza y, con la otra, empuja suave el codo.',
    dibujo: { suelo: true, bucle: [1, 2], ritmo: 2200, pausa: 400, fotogramas: [
      dePie({}),
      dePie({ brazoI: [168, 8], brazoD: [[98, 84], 90], profundidad: { brazoI: -12 } }),
      dePie({ brazoI: [172, 4], brazoD: [[99, 82], 90], profundidad: { brazoI: -16 } })
    ] } },

  { id: 'est-pecho', nombre: 'Pecho abierto', alias: 'Chest opener', italiano: 'Apertura del petto',
    tipo: 'estirar', zonas: ['hombros', 'espalda'], seg: 30, orden: 13,
    indicacion: 'Entrelaza las manos a la espalda, estira los brazos y súbelos un poco, abriendo el pecho.',
    dibujo: { suelo: true, bucle: [1, 2], ritmo: 2200, pausa: 400, fotogramas: [
      dePerfil({}),
      dePerfil({ cabeza: 186, brazoI: [-28, -28], brazoD: [-26, -26] }),
      dePerfil({ tronco: 176, cabeza: 186, brazoI: [-42, -42], brazoD: [-40, -40] })
    ] } },

  { id: 'est-lateral', nombre: 'Inclinación lateral', alias: 'Standing side stretch', italiano: 'Allungamento laterale',
    tipo: 'estirar', zonas: ['espalda', 'hombros'], seg: 30, lados: true, orden: 14,
    indicacion: 'Con un brazo por encima de la cabeza, inclínate hacia el otro lado como si tiraran de tu mano.',
    dibujo: (() => {
      const pie = r => dePie({ en: [100, 166], piernaI: [-7, 0], piernaD: [7, 0], ...r });
      return { suelo: true, bucle: [1, 2], ritmo: 2200, pausa: 400, fotogramas: [
        pie({}),
        pie({ tronco: 162, cabeza: 156, brazoI: [152, 128], brazoD: [[111, 160], 90] }),
        pie({ tronco: 155, cabeza: 148, brazoI: [146, 120], brazoD: [[112, 162], 90] })
      ] };
    })() },

  { id: 'est-cuadriceps', nombre: 'Cuádriceps de pie', alias: 'Standing quad stretch', italiano: 'Allungamento del quadricipite',
    tipo: 'estirar', zonas: ['piernas'], seg: 30, lados: true, orden: 15,
    indicacion: 'Coge el empeine y lleva el talón al glúteo, con las rodillas juntas y la cadera hacia delante. Apóyate si hace falta.',
    dibujo: { suelo: true, bucle: [1, 2], ritmo: 2200, pausa: 400, fotogramas: [
      dePerfil({}),
      dePerfil({ piernaI: [-6, -174], piernaD: [-1, 0], brazoI: [[90, 168], -90], brazoD: [75, 82] }),
      dePerfil({ piernaI: [-16, -168], piernaD: [-1, 0], brazoI: [[82, 167], -90], brazoD: [75, 82] })
    ] } },

  { id: 'est-pinza-pie', nombre: 'Pinza de pie', alias: 'Standing forward fold', italiano: 'Chiusura in piedi',
    tipo: 'estirar', zonas: ['piernas', 'espalda'], seg: 30, orden: 16,
    indicacion: 'Con las piernas estiradas, deja caer el tronco desde la cadera y suelta el cuello. Dobla un poco las rodillas si tira mucho.',
    dibujo: { suelo: true, bucle: [1, 2], ritmo: 2200, pausa: 400, fotogramas: [
      dePerfil({}),
      postura({ en: [88, 166], tronco: 32, cabeza: 18, piernaI: [8, 8], piernaD: [6, 6], brazoI: [[118, 236], -90], brazoD: [[116, 236], -90] }),
      postura({ en: [86, 166], tronco: 27, cabeza: 18, piernaI: [9, 9], piernaD: [7, 7], brazoI: [[112, 236], -90], brazoD: [[110, 236], -90] })
    ] } },

  /* ===== Estiramiento: de rodillas ===== */

  { id: 'est-zancada-baja', nombre: 'Zancada baja', alias: 'Low lunge', italiano: 'Affondo basso',
    tipo: 'estirar', zonas: ['piernas', 'espalda'], seg: 30, lados: true, orden: 20,
    indicacion: 'Con la rodilla de atrás en el suelo, empuja la cadera hacia delante y sube los brazos.',
    dibujo: (() => {
      const base = { en: [100, 203], piernaI: [93, 0], piernaD: [-34, -90] };
      return { suelo: true, bucle: [1, 2], ritmo: 2200, pausa: 400, fotogramas: [
        postura({ ...base, brazoI: [[132, 198], -90], brazoD: [[130, 199], -90] }),
        postura({ ...base, cabeza: 186, brazoI: [178, 178], brazoD: [174, 174] }),
        postura({ ...base, tronco: 188, cabeza: 194, brazoI: [186, 186], brazoD: [182, 182] })
      ] };
    })() },

  { id: 'est-medio-spagat', nombre: 'Medio spagat', alias: 'Half split', italiano: 'Mezza spaccata',
    tipo: 'estirar', zonas: ['piernas'], seg: 30, lados: true, orden: 21,
    indicacion: 'Desde la zancada, lleva la cadera atrás encima de la rodilla, con la pierna de delante estirada y la punta hacia ti.',
    dibujo: (() => {
      const base = { en: [80, 197], piernaI: [59, 59], piernaD: [0, -90] };
      return { suelo: true, bucle: [1, 2], ritmo: 2200, pausa: 400, fotogramas: [
        postura({ ...base, tronco: 170, brazoI: [[98, 205], -90], brazoD: [[96, 206], -90] }),
        postura({ ...base, tronco: 104, cabeza: 98, brazoI: [[118, 235], -90], brazoD: [[116, 235], -90] }),
        postura({ ...base, tronco: 94, cabeza: 90, brazoI: [[124, 235], -90], brazoD: [[122, 235], -90] })
      ] };
    })() },

  { id: 'est-spagat', nombre: 'Spagat frontal', alias: 'Front split', italiano: 'Spaccata sagittale', otros: ['Split', 'Espagat'],
    tipo: 'estirar', zonas: ['piernas'], seg: 30, lados: true, orden: 22,
    indicacion: 'Desliza las piernas hacia delante y hacia atrás hasta donde llegues, con la cadera cuadrada y las manos en el suelo.',
    aviso: 'Pon cojines o bloques bajo la cadera si no llegas al suelo.',
    dibujo: (() => {
      const split = r => postura({ en: [100, 229], piernaI: [90, 90], piernaD: [-90, -90], ...r });
      return { suelo: true, bucle: [1, 2], ritmo: 2400, pausa: 400, fotogramas: [
        postura({ en: [80, 197], piernaI: [59, 59], piernaD: [0, -90], tronco: 170, brazoI: [[98, 205], -90], brazoD: [[96, 206], -90] }),
        split({ brazoI: [[114, 233], 90], brazoD: [[86, 233], -90] }),
        split({ tronco: 168, cabeza: 165, brazoI: [[122, 234], 90], brazoD: [[94, 234], -90] })
      ] };
    })() },

  { id: 'est-cachorro', nombre: 'Postura del cachorro', alias: 'Puppy pose', italiano: 'Posizione del cucciolo',
    tipo: 'estirar', zonas: ['hombros', 'espalda'], seg: 30, orden: 30,
    indicacion: 'A cuatro patas, camina con las manos hacia delante y deja caer el pecho hacia el suelo, con la cadera encima de las rodillas.',
    dibujo: (() => {
      const base = { fijo: ['rodillaI', [72, 233]], piernaI: [0, -90], piernaD: [0, -90], cabeza: 92 };
      return { suelo: true, bucle: [1, 2], ritmo: 2400, pausa: 400, fotogramas: [
        cuatroPatas({}),
        postura({ ...base, tronco: 57, arco: 5, brazoI: [80, 82], brazoD: [78, 80] }),
        postura({ ...base, piernaI: [-4, -90], piernaD: [-4, -90], tronco: 54, arco: 7, brazoI: [82, 84], brazoD: [80, 82] })
      ] };
    })() },

  { id: 'est-munecas', nombre: 'Muñecas', alias: 'Wrist stretch', italiano: 'Allungamento dei polsi',
    tipo: 'estirar', zonas: ['hombros'], seg: 30, orden: 31,
    indicacion: 'A cuatro patas, gira las manos con los dedos hacia las rodillas y lleva el peso atrás poco a poco.',
    dibujo: { suelo: true, bucle: [1, 2], ritmo: 2200, pausa: 400, fotogramas: [
      cuatroPatas({}),
      cuatroPatas({ piernaI: [14, -90], piernaD: [14, -90], tronco: 112, brazoI: [[120, 236], 90], brazoD: [[118, 236], 90] }),
      cuatroPatas({ piernaI: [22, -90], piernaD: [22, -90], tronco: 116, brazoI: [[120, 236], 90], brazoD: [[118, 236], 90] })
    ] } },

  { id: 'est-empeines', nombre: 'Empeines', alias: 'Instep stretch', italiano: 'Allungamento del collo del piede',
    tipo: 'estirar', zonas: ['piernas'], seg: 30, orden: 32,
    indicacion: 'Siéntate sobre los talones con los empeines estirados en el suelo. Si te resulta fácil, despega un poco las rodillas.',
    dibujo: { suelo: true, bucle: [1, 2], ritmo: 2200, pausa: 400, fotogramas: [
      postura({ fijo: ['rodillaI', [110, 233]], piernaI: [0, -90], piernaD: [0, -90], brazoI: [3, 10], brazoD: [-3, 8] }),
      postura({ fijo: ['rodillaI', [110, 233]], piernaI: [53, -90], piernaD: [53, -90], brazoI: [[96, 214], -90], brazoD: [[94, 215], -90] }),
      postura({ fijo: ['rodillaI', [108, 225]], piernaI: [48, -72], piernaD: [48, -72], brazoI: [[97, 205], -90], brazoD: [[95, 206], -90] })
    ] } },

  { id: 'est-paloma', nombre: 'Paloma', alias: 'Pigeon', italiano: 'Piccione',
    tipo: 'estirar', zonas: ['piernas'], seg: 30, lados: true, orden: 35,
    indicacion: 'Con la pierna de delante doblada en el suelo y la de atrás estirada, cuadra la cadera y baja el pecho si puedes.',
    dibujo: (() => {
      const base = { en: [100, 222], piernaI: [75, -95, 1, .35], piernaD: [-82, -82] };
      return { suelo: true, bucle: [1, 2], ritmo: 2400, pausa: 400, fotogramas: [
        postura({ ...base, tronco: 165, brazoI: [[124, 228], -90], brazoD: [[120, 229], -90] }),
        postura({ ...base, tronco: 108, cabeza: 98, brazoI: [[160, 235], -90], brazoD: [[156, 235], -90] }),
        postura({ ...base, tronco: 100, cabeza: 92, brazoI: [[166, 235], -90], brazoD: [[162, 235], -90] })
      ] };
    })() },

  /* ===== Estiramiento: sentada ===== */

  { id: 'est-pinza', nombre: 'Pinza', alias: 'Pike stretch', italiano: 'Chiusura', otros: ['Pike'],
    tipo: 'estirar', zonas: ['piernas', 'espalda'], seg: 30, orden: 40,
    indicacion: 'Con las piernas juntas y estiradas en el suelo, inclínate desde la cadera hacia los pies con la espalda larga.',
    dibujo: { suelo: true, bucle: [1, 2], ritmo: 2400, pausa: 400, fotogramas: [
      postura({ ...SENTADA_SUELO, tronco: 178, brazoI: [176, 176], brazoD: [172, 172] }),
      postura({ ...SENTADA_SUELO, tronco: 120, cabeza: 112, brazoI: [[132, 226], -90], brazoD: [[130, 227], -90] }),
      postura({ ...SENTADA_SUELO, tronco: 110, cabeza: 104, brazoI: [[136, 226], -90], brazoD: [[134, 227], -90] })
    ] } },

  { id: 'est-straddle', nombre: 'Pinza abierta de lado', alias: 'Side straddle stretch', otros: ['Straddle'],
    tipo: 'estirar', zonas: ['piernas', 'espalda'], seg: 30, lados: true, orden: 42,
    indicacion: 'Con las piernas abiertas, inclínate sobre una de ellas y pasa el brazo contrario por encima de la cabeza.',
    dibujo: (() => {
      const base = { frente: true, en: [100, 226], piernaI: [-84, -84], piernaD: [84, 84], profundidad: { piernaI: 12, piernaD: 12 } };
      return { suelo: true, bucle: [1, 2], ritmo: 2400, pausa: 400, fotogramas: [
        postura({ ...base, brazoI: [[80, 226], -90], brazoD: [[120, 226], 90] }),
        postura({ ...base, tronco: 228, cabeza: 236, brazoI: [[66, 228], -90], brazoD: [-128, -112] }),
        postura({ ...base, tronco: 238, cabeza: 246, brazoI: [[58, 229], -90], brazoD: [-118, -102] })
      ] };
    })() },

  { id: 'est-mariposa', nombre: 'Mariposa', alias: 'Butterfly', italiano: 'Farfalla',
    tipo: 'estirar', zonas: ['piernas'], seg: 30, orden: 44,
    indicacion: 'Junta las plantas de los pies, deja caer las rodillas hacia el suelo y alarga la espalda. Inclínate hacia delante si puedes.',
    dibujo: (() => {
      const mariposa = (i, d, r) => postura({ frente: true, en: [100, 226], piernaI: i, piernaD: d,
        brazoI: [[97, 230], -90], brazoD: [[103, 230], 90], profundidad: { piernaI: 30, piernaD: 30 }, ...r });
      return { suelo: true, bucle: [1, 2], ritmo: 1600, pausa: 300, fotogramas: [
        mariposa([-102, 70], [102, -70]),
        mariposa([-95, 77], [95, -77]),
        mariposa([-86, 87], [86, -87], { profundidad: { piernaI: 30, piernaD: 30, tronco: 20 } })
      ] };
    })() },

  { id: 'est-torsion', nombre: 'Torsión sentada', alias: 'Seated twist', italiano: 'Torsione da seduti',
    tipo: 'estirar', zonas: ['espalda'], seg: 30, lados: true, orden: 46,
    indicacion: 'Cruza una pierna doblada por encima de la otra y gira el tronco hacia ella, con la mano de detrás en el suelo.',
    dibujo: (() => {
      const base = { en: [70, 229], piernaI: [90, 90] };
      return { suelo: true, bucle: [1, 2], ritmo: 2400, pausa: 400, fotogramas: [
        postura({ ...base, piernaD: [89, 89], brazoI: [[86, 228], -90], brazoD: [[56, 228], 90] }),
        postura({ ...base, tronco: 184, cabeza: 200, piernaD: [150, 22], brazoI: [52, 150], brazoD: [[48, 230], 90] }),
        postura({ ...base, tronco: 186, cabeza: 206, piernaD: [152, 20], brazoI: [56, 154], brazoD: [[46, 231], 90] })
      ] };
    })() },

  /* ===== Estiramiento: boca abajo ===== */

  { id: 'est-cobra', nombre: 'Esfinge y cobra', alias: 'Sphinx and cobra', italiano: 'Sfinge e cobra',
    tipo: 'estirar', zonas: ['espalda'], seg: 30, orden: 60,
    indicacion: 'Boca abajo, apóyate en los antebrazos y, si va bien, estira los brazos sin subir los hombros a las orejas.',
    dibujo: { suelo: true, bucle: [1, 2], ritmo: 2600, pausa: 500, fotogramas: [
      bocaAbajo({ brazoI: [[124, 234], -90], brazoD: [[122, 234], -90] }),
      bocaAbajo({ tronco: 117, cabeza: 128, arco: 8, brazoI: [8, 90], brazoD: [6, 88] }),
      bocaAbajo({ tronco: 135, cabeza: 152, arco: 11, brazoI: [[136, 235], -90], brazoD: [[134, 235], -90] })
    ] } },

  /* ===== Estiramiento: boca arriba ===== */

  { id: 'est-figura-cuatro', nombre: 'Glúteo en cuatro', alias: 'Figure-four stretch', italiano: 'Allungamento del piriforme',
    tipo: 'estirar', zonas: ['piernas'], seg: 30, lados: true, orden: 70,
    indicacion: 'Boca arriba, apoya el tobillo sobre la rodilla contraria y acerca las dos piernas al pecho.',
    dibujo: { suelo: true, bucle: [1, 2], ritmo: 2400, pausa: 400, fotogramas: [
      bocaArriba({}),
      bocaArriba({ piernaD: [196, 104], piernaI: [140, -150, 1, .4], brazoI: [[118, 186], 180], brazoD: [[120, 188], 180] }),
      bocaArriba({ piernaD: [206, 108], piernaI: [148, -142, 1, .4], brazoI: [[112, 184], 180], brazoD: [[114, 186], 180] })
    ] } },

  { id: 'est-puente', nombre: 'Puente', alias: 'Bridge', italiano: 'Ponte', otros: ['Wheel'],
    tipo: 'estirar', zonas: ['espalda', 'hombros'], seg: 20, orden: 72,
    indicacion: 'Con las manos junto a las orejas y los pies cerca de la cadera, empuja hasta el puente y respira.',
    aviso: 'Si aún no te sale con tu profe, quédate en puente de hombros.',
    dibujo: { suelo: true, bucle: [1, 2], ritmo: 2400, pausa: 400, fotogramas: [
      bocaArriba({ brazoI: [[60, 235], 180], brazoD: [[58, 235], 180], piernaI: [[136, 236], 180], piernaD: [[134, 236], 180] }),
      postura({ en: [110, 176], tronco: -78, cabeza: -8, arco: 11, brazoI: [[60, 235], 180], brazoD: [[58, 235], 180],
        piernaI: [[136, 236], 180], piernaD: [[134, 236], 180] }),
      postura({ en: [107, 172], tronco: -74, cabeza: 0, arco: 12, brazoI: [[60, 235], 180], brazoD: [[58, 235], 180],
        piernaI: [[136, 236], 180], piernaD: [[134, 236], 180] })
    ] } },

  { id: 'est-torsion-tumbada', nombre: 'Torsión tumbada', alias: 'Supine twist', italiano: 'Torsione supina',
    tipo: 'estirar', zonas: ['espalda'], seg: 30, lados: true, orden: 74,
    indicacion: 'Boca arriba con los brazos en cruz, lleva una rodilla doblada al otro lado y mira hacia el contrario, con los hombros en el suelo.',
    // Visto desde arriba: la cabeza a la izquierda, los brazos en cruz.
    dibujo: (() => {
      const base = { frente: true, en: [118, 150], tronco: -90 };
      return { bucle: [1, 2], ritmo: 2400, pausa: 400, fotogramas: [
        postura({ ...base, cabeza: -90, brazoI: [10, 10], brazoD: [170, 170], piernaI: [92, 92], piernaD: [88, 88] }),
        postura({ ...base, cabeza: -62, brazoI: [-2, -2], brazoD: [182, 182], piernaI: [142, 62], piernaD: [88, 88], profundidad: { piernaI: 20 } }),
        postura({ ...base, cabeza: -58, brazoI: [-4, -4], brazoD: [184, 184], piernaI: [150, 58], piernaD: [88, 88], profundidad: { piernaI: 25 } })
      ] };
    })() },

  { id: 'est-rodillas-pecho', nombre: 'Rodillas al pecho', alias: 'Knees to chest', italiano: 'Ginocchia al petto',
    tipo: 'estirar', zonas: ['espalda'], seg: 30, orden: 80,
    indicacion: 'Boca arriba, abraza las rodillas contra el pecho y balancéate suave adelante y atrás.',
    dibujo: (() => {
      const bola = d => postura({ en: [112, 226], tronco: -90 + d, cabeza: -100 + d, arco: -5, piernaI: [215 + d, 120 + d], piernaD: [210 + d, 116 + d],
        brazoI: [128 + d, 142 + d], brazoD: [124 + d, 138 + d] });
      return { suelo: true, ritmo: 1400, pausa: 200, fotogramas: [bola(0), bola(-8)] };
    })() },

  /* ===== Estiramiento: para acabar ===== */

  { id: 'est-nino', nombre: 'Postura del niño', alias: 'Child’s pose', italiano: 'Posizione del bambino', otros: ['Balasana'],
    tipo: 'estirar', zonas: ['piernas', 'espalda', 'hombros'], seg: 30, orden: 95, final: true,
    indicacion: 'Siéntate sobre los talones, deja caer el pecho y estira los brazos al frente. Respira despacio.',
    dibujo: { suelo: true, bucle: [1, 2], ritmo: 2600, pausa: 500, fotogramas: [
      postura({ fijo: ['rodillaI', [104, 233]], piernaI: [0, -90], piernaD: [0, -90], brazoI: [3, 10], brazoD: [-3, 8] }),
      postura({ fijo: ['rodillaI', [104, 233]], piernaI: [66, -90], piernaD: [66, -90], tronco: 84, cabeza: 80, arco: -8, brazoI: [80, 82], brazoD: [78, 80] }),
      postura({ fijo: ['rodillaI', [104, 233]], piernaI: [68, -90], piernaD: [68, -90], tronco: 86, cabeza: 82, arco: -8, brazoI: [82, 84], brazoD: [80, 82] })
    ] } }
];

// Lo que cambia en las figuras cuando las pinta el maniquí de madera: sobre todo, las telas.
//
// En el plano (dibujos.js), la mayoría de las figuras de telas dibujan la tela como una
// línea por encima del monigote. En el maniquí tiene que rodear el cuerpo de verdad, así que
// aquí va, por figura y paso a paso, lo que cambia solo para él: la tela, con los puntos del
// cuerpo por los que pasa (ver «Envolturas» en dibujos.js), y la postura cuando la del plano,
// de perfil, no vale en 3D. Es el campo `maniqui` de cada fotograma: `null`, si no cambia nada.
//
// Los recorridos salen de dos sitios, y del texto de los `pasos` de tricks.js:
// - El capítulo 2 del manual de la FEDEC («Rope and silk skills»), con fotos: trepadas,
//   amazona, llave de pie, enrollada, catcher, stag, corvas, front y back balance, paracaídas y
//   spagat.
// - aerialartsanthology.com, paso a paso: trepadas, enrollada, catcher (y la vuelta a la tripa
//   de la caída de estrella) y llave de cadera.
// La colgada de un pie no está aquí: solo hay fotos del enganche en el manual, sin una segunda
// fuente, así que lleva la vuelta de siempre, sin enseñar un recorrido.

const PASOS_MANIQUI = (() => {
  const COLA = ['cae', 240];
  const tela = (...puntos) => ['tela', puntos], tela2 = (...puntos) => ['tela2', puntos];

  // ---------- Trepadas ----------

  // Francesa, en la pierna `l`: baja entre las piernas, pasa por detrás de la pantorrilla,
  // sale por fuera y cruza por encima del empeine.
  const vueltaPierna = l => [[`muslo${l}`, .75, -80, .5], [`espinilla${l}`, .2, -110, .5], [`espinilla${l}`, .48, -180], [`espinilla${l}`, .74, -245],
    [`espinilla${l}`, .95, -320, 1], [`pie${l}`, .42, -365, .5], [`pie${l}`, .52, -435, 1]];
  // Rusa: baja entre las rodillas, cruza el empeine hacia fuera, vuelve por debajo de la planta
  // y pasa otra vez por encima, donde la pisa el otro pie. Al engancharla, aún sin recoger.
  const ganchoRuso = l => [[`muslo${l}`, .85, -80, .5], [`espinilla${l}`, .3, -65, 1], [`espinilla${l}`, .75, -40, 1], [`pie${l}`, .3, 5, .5], [`pie${l}`, .42, 90, .5]];
  const vueltaRusa = l => [...ganchoRuso(l), [`pie${l}`, .5, 180], [`pie${l}`, .5, 262, .5], [`pie${l}`, .46, 335, 2.5], [`pie${l}`, .7, 325, 3.5]];

  const COLGADA = { en: [94, 166], brazoI: [[116, 72], 90], brazoD: [[116, 86], 90], piernaI: [112, 4], flexion: { I: 65, D: 46 } };
  const trepada = (gancho, pinza) => [
    { profundidad: { brazoI: -10, brazoD: 10 }, aparato: [tela([116, 0], ENTRE_MANOS, COLA)] },
    postura({ ...COLGADA, piernaD: [100, -25], profundidad: { brazoI: -10, brazoD: 10, piernaI: 5, piernaD: -12 },
      aparato: [tela([116, 0], ENTRE_MANOS, ...gancho, COLA)] }),
    postura({ ...COLGADA, piernaD: [[139, 178], 180], profundidad: { brazoI: -10, brazoD: 10, piernaI: 5, piernaD: 17 },
      aparato: [tela([116, 0], ENTRE_MANOS, ...pinza, COLA)] }),
    postura({ en: [101, 112], brazoI: [[116, 18], 90], brazoD: [[116, 32], 90], piernaI: [8, 6], piernaD: [[116, 174], 90], flexion: { I: 65, D: 60 },
      profundidad: { brazoI: -10, brazoD: 10, piernaI: -4, piernaD: 8 }, aparato: [tela([116, 0], ENTRE_MANOS, ...pinza, COLA)] })
  ];

  // Amazona: la tela baja por detrás del hombro D, sale por la cintura, cruza la ingle y pasa
  // entre los muslos hasta la pinza de la trepada francesa.
  const TRAS_HOMBRO = [['tronco', .88, -140, .5], ['tronco', .45, -95, .5], ['tronco', .03, -20, .5]];
  const amazona = (resto, arriba, torso, profundidad = {}) => postura({ frente: true, flexion: { I: 65, D: 60 }, ...resto,
    profundidad: { piernaD: 13, ...profundidad }, aparato: [tela(arriba, resto.agarran === '' ? [114, 36, -10] : 'manoI', ...torso, ...vueltaPierna('I'), COLA)] });

  // ---------- Llave de pie ----------

  // Arabesque: de las manos a la llave de pie, por delante de la pierna.
  const hastaLlave = [['espinillaI', .45, -45, 2], ...vueltaPie('I')];
  const ARABESQUE = { fijo: ['pieI', [101, 191]], piernaI: [11, 9] };
  const RECOSTADA = { flexion: { I: 105, D: 35 }, piernaI: [[112, 196], 90] };
  const CUATRO = [101, 113, .567, .435];     // la pierna libre, cruzada como un cuatro: la rodilla, hacia fuera

  // Enrollada: la tela de la llave (la del lado I) da vueltas a la pierna, desde el pie hacia
  // arriba: por dentro, por delante, por fuera y por detrás. `n`, cuántas medias vueltas.
  const enrollada = n => [...[[`musloI`, .45, -540, .5], ['musloI', .8, -450, .5], ['espinillaI', .15, -360, .5], ['espinillaI', .45, -270, .5]].slice(4 - 2 * n),
    ...[['espinillaI', .6, -180, .5], ['espinillaI', .78, -100, .5]].slice(n ? 2 : 0), ...vueltaPie('I')];

  // ---------- Doble llave de pie ----------

  // Las dos vueltas de la enrollada, y antes la corva de la pierna libre, sobre la misma tela.
  const corvaLibre = [['espinillaD', .2, 90, .5], ['espinillaD', .1, 180, .5], ['musloD', .9, 255, .5]];
  // Bandera: la tela, de dentro afuera por el pliegue de la cadera.
  const INGLE = [['musloI', .5, -80, .5], ['musloI', .14, -30, .5], ['tronco', .04, 50, .5], ['tronco', .08, 95, .5]];
  // Caída de estrella, ya abierta: una vuelta a la raíz del muslo I.
  const RAIZ_I = [['musloI', .15, 0, .5], ['musloI', .13, -90, .5], ['musloI', .1, -180, .5], ['tronco', .04, -260, 3]];
  // Paracaídas, de pie: por encima del brazo del lado `s` (1, el I) y hacia atrás.
  const SOBRE_BRAZO = s => [[107, 99, 22 * s], [102, 92, 25 * s], [94, 99, 25 * s]];

  const dobleLlave = (arribaI, arribaD, torso = SIN_CRUZAR) => [telaCruz('tela', 'I', arribaI, torso), telaCruz('tela2', 'D', arribaD, torso)];
  // Sentada sobre los talones, de frente: los muslos salen hacia delante y las piernas vuelven.
  const TALONES = { piernaI: [-56, 27, .5, .383], piernaD: [56, -27, .5, .383], flexion: { I: 110, D: 110 } };

  // ---------- Invertida ----------

  // En una invertida, la tela queda por delante del cuerpo y entre las piernas.
  const RECTA = [tela([112, 0], ENTRE_MANOS, COLA)];

  // ---------- Llave de cadera ----------

  // La postura de la llave de cadera ya cerrada, como en `tel-llave-cadera`.
  const LLAVE = { frente: true, tronco: -62, en: [104, 96], piernaI: [125, 92, .62, .52], piernaD: [88, 88], flexion: { I: 20, D: 10 } };
  const LLAVE_MANOS = { ...LLAVE, brazoI: [[98, 136], -90], brazoD: [[98, 148], 20] };
  const LLAVE_TELA = tela([104, 0], ...vueltaCadera(.14), ENTRE_MANOS, COLA);
  const CIERRE = ['tronco', .16, 170, 4];    // la cola, por encima de la cadera y hacia atrás
  const LUMBAR = [['tronco', .2, 180, 1], ['tronco', .16, 250, 1]];    // y por debajo de la espalda, hasta la otra cadera
  // La misma llave con la cabeza a la derecha, y de perfil (el lado I, hacia quien mira).
  const LLAVE_ESPEJO = { ...LLAVE, frente: 'al reves', tronco: 62, en: [96, 96], piernaI: [-112, -98, .86, .78], piernaD: [-88, -88] };
  const LLAVE_PERFIL = { en: [106, 110], flexion: { I: 20, D: 10 } };
  // Cabeza abajo, colgada de las manos, con un bucle de tela suelto entre ellas y la llave.
  const FLOJA = { tronco: 0, piernaI: [205, 205], piernaD: [170, 170], flexion: { I: 10, D: 10 } };
  const BUCLE = [[96, 104, 22], [90, 136, 26], [86, 160, 27], [80, 160, 27], [80, 128, 26]];

  // ---------- Catcher ----------
  //
  // De perfil, cabeza abajo y mirando a la izquierda. La tela entra en la corva de la primera
  // pierna (`l`), sale por dentro, cruza el muslo por delante hasta la cadera de ese lado, pasa
  // por detrás de la cintura y envuelve la otra pierna: de fuera adentro por delante, entre las
  // dos y por la corva.
  const corva = l => [[`espinilla${l}`, .16, 70, .5], [`espinilla${l}`, .1, 170, .5], [`muslo${l}`, .82, 268, .5], [`muslo${l}`, .45, 340, .5]];
  const catcher = (l, hasta) => {
    const o = l === 'I' ? 'D' : 'I', s = l === 'I' ? 1 : -1;
    return [...corva(l), ...[['tronco', .06, 80 * s, .5], ['tronco', .14, 180 * s, .5], ['tronco', .08, 280 * s, .5],
      [`muslo${o}`, .3, 0, .5], [`muslo${o}`, .65, -70, .5], [`muslo${o}`, .95, -165, 1], [`espinilla${o}`, .14, -250, .5]].slice(0, hasta)];
  };
  // La corva sola (trepada de corvas) y las dos a la vez, una al lado de la otra.
  const enCorva = l => corva(l).slice(0, 3);
  const DOS_CORVAS_JUNTAS = [...corva('I').slice(0, 2), ['espinillaD', .1, 190, .5], ['musloD', .82, 92, .5]];
  // Equilibrios: por el costado hasta debajo de la cadera, y por encima de la cadera.
  const ASIENTO = [['tronco', .12, 90, 1], ['musloI', .1, 140, 1]];
  const SOBRE_CADERA = [['tronco', .06, -70, 1], ['tronco', .04, 0, 1], ['tronco', .04, 70, 1]];
  const DOBLADAS = { piernaI: [194, 98], piernaD: [194, 98] };
  // Al incorporarse (stag), la primera pierna sale de la tela: queda la espalda y la otra corva.
  const stag = arriba => [...arriba, ['tronco', .9, -42, 1.5], ['tronco', .6, -88, .5], ['tronco', .3, -130, .5], ['tronco', .12, 180, .5], ['tronco', .05, 95, .5],
    ['musloI', .35, 30, .5], ['musloI', .68, -45, .5], ['musloI', .95, -150, 1], ['espinillaI', .14, -250, .5]];
  // La cola da otra vuelta a la tripa y sale por debajo de la axila del lado `l` (caída de estrella).
  const vientre = l => { const s = l === 'I' ? 1 : -1; return [['tronco', .2, 30 * s, 3], ['tronco', .26, -70 * s, 1], ['tronco', .42, -170 * s, .5], ['tronco', .68, -255 * s, .5]]; };

  // ---------- Paracaídas ----------

  // Cada tela, en la pierna `l`: de fuera adentro desde el tobillo, sale entre las piernas y
  // cruza la ingle por delante hacia la cadera.
  const espiral = l => { const s = l === 'I' ? 1 : -1; return [[`espinilla${l}`, .92, 60, .5], [`espinilla${l}`, .6, 150, .5], [`espinilla${l}`, .25, 235, .5],
    [`muslo${l}`, .65, 285, .5], [`muslo${l}`, .15, 325, .5], ['tronco', .06, 60 * s, .5]]; };
  // Y de la cadera, por la espalda, al costado contrario.
  const porLaEspalda = l => { const s = l === 'I' ? 1 : -1; return [['tronco', .22, 110 * s, .5], ['tronco', .42, 180 * s, l === 'I' ? .5 : 3], ['tronco', .6, 265 * s, .5]]; };

  return {
    'tel-trepada-francesa': trepada(vueltaPierna('I'), vueltaPierna('I')),
    'tel-trepada-rusa': trepada(ganchoRuso('I'), vueltaRusa('I')),

    'tel-amazona': [
      amazona({ en: [101, 118], brazoI: [[106, 28], -90], brazoD: [[107, 78], 90], piernaI: [4, 2], piernaD: [3, 3, .95, .9], agarran: 'ID' }, [106, 0],
        [['tronco', .7, -20, 6], ['tronco', .4, -15, 4], ['tronco', .03, -10, 1]], { brazoI: 10, brazoD: 20 }),
      amazona({ en: [102, 120], tronco: 168, brazoI: [[108, 28], -90], brazoD: [100, 96], piernaI: [-6, -8], piernaD: [-4, -4, .95, .9] }, [106, 0], TRAS_HOMBRO, { brazoI: -10, brazoD: 15 }),
      amazona({ en: [102, 122], tronco: 152, brazoI: [[114, 36], -90], brazoD: [84, 84], piernaI: [-29, -29], piernaD: [-26, -26, .95, .9] }, [108, 0], TRAS_HOMBRO, { brazoI: -10 }),
      amazona({ en: [102, 122], tronco: 150, cabeza: 142, brazoI: [-118, -112], brazoD: [78, 72], piernaI: [-29, -29], piernaD: [-26, -26, .95, .9], agarran: '' }, [108, 0], TRAS_HOMBRO, { brazoI: -20, brazoD: -20 })
    ],

    'tel-recostada': [
      postura({ ...RECOSTADA, en: [100, 172], brazoI: [[112, 76], 90], brazoD: [[112, 88], 90], piernaD: [38, 4], profundidad: { brazoI: -10, brazoD: 10, piernaD: -8 },
        aparato: [tela([112, 0], ENTRE_MANOS, ['musloI', .4, -95, .5], ...vueltaPie('I'))] }),
      postura({ ...RECOSTADA, en: [100, 172], brazoI: [[112, 76], 90], brazoD: [[112, 88], 90], piernaD: CUATRO, profundidad: { brazoI: -10, brazoD: 10, piernaD: 17 },
        aparato: [tela([112, 0], ENTRE_MANOS, ['musloI', .4, -95, .5], ...vueltaPie('I'))] }),
      postura({ ...RECOSTADA, en: [106, 173], tronco: 228, cabeza: 222, brazoI: [[112, 104], 0], brazoD: [[112, 114], 0], piernaI: [[112, 197], 90], piernaD: CUATRO,
        profundidad: { brazoI: -10, brazoD: 10, piernaD: 17 }, aparato: [tela([112, 0], ENTRE_MANOS, ['musloI', .3, -95, .5], ...vueltaPie('I'))] }),
      postura({ ...RECOSTADA, en: [108, 174], tronco: 278, cabeza: 292, arco: 4, brazoI: [-40, -32], brazoD: [-70, -62], piernaI: [[112, 198], 90], piernaD: CUATRO,
        profundidad: { brazoI: 45, brazoD: -45, piernaD: 17 }, aparato: [tela([112, 0], [112, 110], ['musloI', .25, -95, .5], ...vueltaPie('I'))] })
    ],

    'tel-enrollada': [
      { flexion: { I: 80, D: 30 }, aparato: [tela([80, 0], ['tronco', .9, 80, 4], ['musloI', .5, 20, 1], ...enrollada(0)), tela2([120, 0], 'manoD', 'manoI', [122, 240])] },
      { flexion: { I: 80, D: 30 }, aparato: [tela([80, 0], [64, 90, 4], ...enrollada(0)), tela2([120, 0], 'manoD', 'manoI', [122, 240])] },
      // De espaldas: la pierna libre pasa por encima de la otra.
      postura({ vuelta: 1, miraAlOtroLado: true, frente: 'al reves', en: [102, 132], tronco: 176, brazoI: [[119, 40], 90], brazoD: [[118, 52], 90], piernaI: [[56, 186], -90], piernaD: [-92, -40], flexion: { I: 80, D: 30 }, profundidad: { piernaI: 14, piernaD: -14, brazoI: -8, brazoD: -8 },
        agarran: 'ID', aparato: [tela([80, 0], ...enrollada(1)), tela2([120, 0], 'manoD', [122, 240])] }),
      { vuelta: -1, flexion: { I: 80, D: 30 }, aparato: [tela([80, 0], 'manoI', ...enrollada(2)), tela2([120, 0], 'manoD', [122, 240])] }
    ],

    'tel-doble-llave-pie': [
      { flexion: { I: 70, D: 30 }, aparato: [telaCruz('tela', 'I', [[80, 0], 'manoI'], SIN_CRUZAR), tela2([120, 0], 'manoD', [124, 130, 6], [124, 240, 6])] },
      postura({ frente: true, en: [100, 126], brazoI: [[82, 26], -90], brazoD: [[118, 26], 90], piernaI: [-6, -6], piernaD: [6, 6], flexion: { I: 70, D: 70 },
        profundidad: { brazoI: 10, brazoD: 10, piernaI: 5, piernaD: 5 }, aparato: dobleLlave([[80, 0], 'manoI'], [[120, 0], 'manoD']) }),
      { flexion: { I: 70, D: 70 }, aparato: dobleLlave([[80, 0], 'manoI'], [[120, 0], 'manoD']) }
    ],

    'tel-invertida': [
      { profundidad: { brazoI: -10, brazoD: 10 }, aparato: RECTA },
      { profundidad: { brazoI: -10, brazoD: 10, piernaI: 6, piernaD: -6 }, aparato: RECTA },
      postura({ giro: -180, tronco: 0, en: [124, 88], brazoI: [[112, 96], -90], brazoD: [[112, 104], -90], piernaI: [-40, 175], piernaD: [-36, 172], profundidad: { brazoI: -12, brazoD: 12, piernaI: 24, piernaD: -24 }, aparato: RECTA }),
      postura({ tronco: 0, en: [122, 98], brazoI: [[112, 96], -90], brazoD: [[112, 104], -90], piernaI: [182, 182], piernaD: [180, 180], profundidad: { brazoI: -10, brazoD: 10 }, aparato: RECTA })
    ],

    'tel-arabesque': [
      // Con la cadera un poco atrás: el tronco se inclina, y la tela tiene que quedar por delante.
      postura({ ...ARABESQUE, piernaI: [6, 5], tronco: 178, brazoI: [[111, 26], 90], brazoD: [[111, 42], 90], piernaD: [6, -6], flexion: { I: 80, D: 40 }, profundidad: { brazoI: -10, brazoD: 10 }, aparato: [tela([111, 0], ENTRE_MANOS, ...hastaLlave)] }),
      postura({ ...ARABESQUE, tronco: 163, arco: 4, brazoI: [[112, 32], 90], brazoD: [[112, 48], 90], piernaD: [-112, -110], flexion: { I: 80, D: 20 }, profundidad: { brazoI: -10, brazoD: 10 }, aparato: [tela([112, 0], ENTRE_MANOS, ...hastaLlave)] }),
      postura({ ...ARABESQUE, tronco: 166, cabeza: 180, arco: 6, brazoI: [[112, 28], 90], brazoD: [128, 128], piernaD: [-106, -104], flexion: { I: 80, D: 10 }, profundidad: { brazoI: -12 }, aparato: [tela([112, 0], 'manoI', ...hastaLlave)] })
    ],

    'tel-catcher': [
      postura({ tronco: 0, en: [115, 84], brazoI: [[106, 98], -90], brazoD: [[106, 108], -90], piernaI: [194, 98], piernaD: [-140, -140], profundidad: { brazoI: -10, brazoD: 10, piernaD: -10 },
        aparato: [tela([106, 0], ...corva('I'), ENTRE_MANOS, COLA)] }),
      postura({ tronco: 0, en: [115, 84], brazoI: [[107, 88], -90], brazoD: [[110, 180], -90], piernaI: [194, 98], piernaD: [-140, -140], profundidad: { piernaD: -10 },
        aparato: [tela([106, 0], ...corva('I'), 'manoI', ['tronco', .06, 80, .5], ['entre', 'manoI', 'manoD', .55], 'manoD', COLA)] }),
      postura({ tronco: 0, en: [115, 84], brazoI: [[112, 176], -90], brazoD: [[108, 186], -90], piernaI: [194, 98], piernaD: [-140, -140], profundidad: { piernaD: -10 },
        aparato: [tela([106, 0], ...catcher('I', 3), ENTRE_MANOS, COLA)] }),
      postura({ tronco: 0, en: [115, 90], brazoI: [-6, 6], brazoD: [4, 14], ...DOBLADAS, profundidad: { piernaI: 4, piernaD: -4 }, agarran: '',
        aparato: [tela([106, 0], ...catcher('I'), COLA)] })
    ],

    // Solo con la corva: la tela entra por fuera de la rodilla y sale por dentro.
    'tel-trepada-corvas': [
      { profundidad: { brazoI: -10, brazoD: 10 }, aparato: [tela([106, 0], ENTRE_MANOS, COLA)] },
      { profundidad: { brazoI: -10, brazoD: 10 }, aparato: [tela([106, 0], ...enCorva('I'), ENTRE_MANOS, COLA)] },
      { aparato: [tela([106, 0], 'manoI', ...enCorva('I'), 'manoD', COLA)] },
      { profundidad: { brazoI: -10, brazoD: 10 }, aparato: [tela([106, 0], ENTRE_MANOS, ...enCorva('I'), COLA)] },
      { profundidad: { brazoI: -10, brazoD: 10 }, aparato: [tela([106, 0], ...enCorva('D'), ENTRE_MANOS, COLA)] }
    ],
    'tel-trepada-corvas-abiertas': [
      { aparato: [tela([106, 0], 'manoI', COLA), tela2([110, 0], 'manoD', COLA)] },
      { aparato: [tela([106, 0], ...enCorva('I'), 'manoI', COLA), tela2([110, 0], ...enCorva('D'), 'manoD', COLA)] },
      { aparato: [tela([106, 0], ...enCorva('I'), 'manoI', COLA), tela2([110, 0], ...enCorva('D'), 'manoD', COLA)] },
      { aparato: [tela([106, 0], 'manoI', ...enCorva('I'), COLA), tela2([110, 0], 'manoD', ...enCorva('D'), COLA)] },
      { aparato: [tela([106, 0], 'manoI', COLA), tela2([110, 0], 'manoD', COLA)] }
    ],
    'tel-colgada-corvas': [
      { profundidad: { brazoI: -10, brazoD: 10 }, aparato: [tela([106, 0], ENTRE_MANOS, ...enCorva('I'), COLA)] },
      { aparato: [tela([106, 0], 'manoI', ...DOS_CORVAS_JUNTAS, 'manoD', COLA)] },
      { aparato: [tela([106, 0], ...DOS_CORVAS_JUNTAS, ENTRE_MANOS, COLA)] },
      { aparato: [tela([106, 0], ...DOS_CORVAS_JUNTAS, COLA)] }
    ],
    // Los dos equilibrios: la tela llega al costado de la cadera y la mano de abajo la sujeta ahí.
    // La de arriba la agarra en un punto fijo, para que al soltarla no se la lleve.
    'tel-equilibrio-frontal': [
      { profundidad: { brazoI: -10 }, aparato: [tela([106, 0], 'manoI', 'manoD', COLA)] },
      { agarran: 'ID', aparato: [tela([106, 0], [106, 84], ...ASIENTO, 'manoD', COLA)] },
      { aparato: [tela([106, 0], [106, 84], ...ASIENTO, 'manoD', COLA)] }
    ],
    'tel-back-balance': [
      { aparato: [tela([106, 0], ...corva('I'), 'manoI', 'manoD', COLA)] },
      { agarran: 'ID', aparato: [tela([106, 0], [106, 74], ...SOBRE_CADERA, 'manoI', COLA)] },
      { aparato: [tela([106, 0], [106, 74], ...SOBRE_CADERA, 'manoI', COLA)] }
    ],

    'tel-stag': [
      postura({ tronco: 0, en: [115, 90], brazoI: [[103, 104], -90], brazoD: [-8, 10], ...DOBLADAS, profundidad: { piernaI: 4, piernaD: -4, brazoI: -6, brazoD: -10 },
        aparato: [tela([106, 0], ...catcher('D'), 'manoI', COLA)] }),
      postura({ giro: 140, tronco: -140, cabeza: -150, en: [104, 112], brazoI: [[112, 64], 0], brazoD: [[112, 52], 0], piernaD: [176, 62], piernaI: [62, -30], profundidad: { brazoI: -14, brazoD: 14, piernaI: 8, piernaD: -8 },
        aparato: [tela(...stag([[106, 0], ENTRE_MANOS]), COLA)] }),
      postura({ tronco: -138, cabeza: -146, en: [104, 116], brazoI: [[108, 62], 0], brazoD: [[108, 74], 0], piernaD: [118, 118], piernaI: [66, -30], profundidad: { brazoI: -14, brazoD: 14, piernaI: 8, piernaD: -10 },
        aparato: [tela(...stag([[106, 0], ENTRE_MANOS]), COLA)] }),
      postura({ tronco: 176, cabeza: 172, en: [100, 124], brazoI: [[107, 54], 90], brazoD: [-110, -108, .8, .8], piernaI: [58, -34], piernaD: [-48, -48], profundidad: { brazoI: -14, piernaI: 6, piernaD: -8 },
        aparato: [tela(...stag([[106, 0], 'manoI']), COLA)] })
    ],

    'tel-una-corva': [
      { flexion: { I: 80, D: 30 }, profundidad: { brazoI: -10, brazoD: 10, piernaI: 4, piernaD: -8 }, aparato: [tela([112, 0], [110, 90], ...enrollada(2)), tela2([98, 0], ENTRE_MANOS, COLA)] },
      { flexion: { I: 80, D: 30 }, profundidad: { brazoI: -10, brazoD: 10, piernaI: 4, piernaD: -4 }, aparato: [tela([112, 0, -8], ...corvaLibre, ...enrollada(2)), tela2([98, 0], ENTRE_MANOS, COLA)] },
      { flexion: { I: 80, D: 30 }, profundidad: { brazoI: -10, brazoD: 10, piernaI: 4, piernaD: -4 }, aparato: [tela([112, 0, -8], ...corvaLibre, ...enrollada(2)), tela2([98, 0], ENTRE_MANOS, COLA)] },
      { flexion: { I: 80, D: 30 }, profundidad: { piernaI: 4, piernaD: -4 }, agarran: '', aparato: [tela([112, 0, -8], ...corvaLibre, ...enrollada(2)), tela2([98, 0, -14], [98, 104, -16], COLA)] }
    ],

    'tel-bandera': [
      { profundidad: { brazoI: 14, brazoD: 14 }, aparato: [tela([84, 0], ['musloI', .3, -60, .5], ['tronco', .02, 35, 1], 'manoI', COLA), tela2([116, 0], ['musloD', .3, -60, .5], ['tronco', .02, -35, 1], 'manoD', COLA)] },
      postura({ frente: true, tronco: 0, en: [100, 92], brazoI: [[84, 100], -90], brazoD: [[116, 96], 90], piernaI: [238, 190, .55, .8], piernaD: [160, 160], profundidad: { piernaD: 12, brazoI: 14, brazoD: 14 },
        aparato: [tela([84, 0], ...INGLE, 'manoI', COLA), tela2([116, 0], ['musloD', .3, -60, .5], ['tronco', .02, -35, 1], 'manoD', COLA)] }),
      postura({ frente: true, tronco: -80, en: [112, 104], brazoI: [[92, 60], 180], brazoD: [[92, 136], 0], piernaI: [150, 74, .8, .72], piernaD: [102, 102], profundidad: { brazoI: 8, brazoD: 12 },
        aparato: [tela([116, 0], ...INGLE, 'manoD', COLA), tela2([84, 0], 'manoI', COLA)] }),
      postura({ frente: true, tronco: -80, en: [112, 104], brazoI: [[92, 60], 180], brazoD: [-30, -36], piernaI: [150, 74, .8, .72], piernaD: [102, 102], profundidad: { brazoI: 8, brazoD: -20 },
        aparato: [tela([116, 0], ...INGLE, ['tronco', .2, 200, 1], COLA), tela2([84, 0], 'manoI', COLA)] })
    ],

    'tel-angel': [
      postura({ ...LLAVE_ESPEJO, brazoI: [[142, 150], -90], brazoD: [[142, 162], -90], profundidad: { brazoI: 12, brazoD: 16 },
        aparato: [tela([100, 0], ...vueltaCadera(.14), ['tronco', .16, 150, 3], ['tronco', .55, 95, 1], ['tronco', .92, 40, 2], ENTRE_MANOS, COLA)] }),
      postura({ tronco: 108, cabeza: 128, arco: 7, en: [100, 110], brazoI: [[110, 57], -90], brazoD: [[110, 68], -90], piernaI: [[97, 74], -90], piernaD: [-78, -80], flexion: { I: 60, D: 10 }, profundidad: { brazoI: -4, brazoD: 26 },
        aparato: [tela([104, 0, 12], ENTRE_MANOS, ['espinillaI', .96, 0, .5], ...vueltaCadera(.14), ['tronco', .16, 150, 3], ['tronco', .55, 95, 1], ['tronco', .92, 40, 2], COLA)] }),
      postura({ tronco: 112, cabeza: 140, arco: 9, en: [100, 110], brazoI: [-114, -118], brazoD: [-114, -118], piernaI: [[97, 74], -90], piernaD: [-78, -80], flexion: { I: 60, D: 10 }, profundidad: { brazoI: 42, brazoD: -42 },
        aparato: [tela([104, 0, 12], [104, 40, 12], ['espinillaI', .96, 0, .5], ...vueltaCadera(.14), ['tronco', .16, 150, 3], ['tronco', .55, 95, 1], ['tronco', .92, 40, 2], COLA)] })
    ],

    'tel-caida-estrella': [
      postura({ frente: true, tronco: 0, en: [100, 92], brazoI: [-34, -28], brazoD: [[112, 168], 90], piernaI: [187, 187, 1, .2], piernaD: [173, 173, 1, .2],
        aparato: [tela([100, 0], ...catcher('I'), ...vientre('D'), 'manoD', COLA)] }),
      postura({ giro: 180, espejo: true, frente: true, en: [100, 112], brazoI: [[97, 34], -90], brazoD: [[103, 46], 90], piernaI: [-140, -4, .4, .95], piernaD: [140, 4, .4, .95], profundidad: { brazoI: 10, brazoD: 10 },
        aparato: [tela([100, 0], ENTRE_MANOS, ...catcher('D'), ...vientre('I'), COLA)] }),
      postura({ giro: -90, frente: true, tronco: 270, en: [112, 112], brazoI: [-40, -40], brazoD: [-140, -140], piernaI: [42, 42], piernaD: [138, 138], profundidad: { piernaI: 8, piernaD: 8, brazoI: 6, brazoD: 6 },
        aparato: [tela([116, 0], ['musloD', .4, -20, 1], ['tronco', .06, -80, .5], ['tronco', .14, -180, .5], ['tronco', .08, -280, .5], ...RAIZ_I, ...vientre('I'), 'manoI', COLA)] }),
      postura({ giro: -90, frente: 'al reves', tronco: 0, en: [94, 110], brazoI: [40, 30], brazoD: [-40, -30], piernaI: [152, 152], piernaD: [208, 208], profundidad: { piernaI: 10, piernaD: 10, brazoI: -10, brazoD: -10 },
        aparato: [tela([106, 0], ['tronco', .04, 80, 1], ...RAIZ_I, ...vientre('I'), 'manoI', COLA)] })
    ],

    'tel-rodadas-cadera': [
      postura({ ...LLAVE_PERFIL, tronco: 18, brazoI: [[106, 146], -90], brazoD: [[106, 158], -90], piernaI: [-80, -150], piernaD: [150, 150], profundidad: { brazoI: -8, brazoD: 20, piernaI: 4 },
        aparato: [tela([106, 0, 12], ...vueltaCadera(.14), ENTRE_MANOS, COLA)] }),
      postura({ ...LLAVE_PERFIL, giro: -70, tronco: 88, brazoI: [[108, 74], -90], brazoD: [[108, 86], -90], piernaI: [-32, -110], piernaD: [-100, -100], profundidad: { brazoI: -4, brazoD: 28, piernaI: 4 },
        aparato: [tela([106, 0, 12], ENTRE_MANOS, ...vueltaCadera(.14), CIERRE, COLA)] }),
      postura({ ...LLAVE_PERFIL, giro: -110, tronco: 198, brazoI: [[106, 42], 90], brazoD: [[106, 54], 90], piernaI: [30, 24], piernaD: [24, 20], profundidad: { brazoI: -4, brazoD: 28 },
        aparato: [tela([106, 0, 12], ENTRE_MANOS, ...vueltaCadera(.14), CIERRE, COLA)] }),
      postura({ ...LLAVE_PERFIL, giro: -180, tronco: 18, brazoI: [[106, 146], -90], brazoD: [[106, 158], -90], piernaI: [-80, -150], piernaD: [150, 150], profundidad: { brazoI: -8, brazoD: 20, piernaI: 4 },
        aparato: [tela([106, 0, 12], ...vueltaCadera(.14), ENTRE_MANOS, COLA)] })
    ],

    'tel-caida-back-balance': [
      postura({ tronco: -88, cabeza: -80, arco: 5, en: [106, 120], brazoI: [[100, 82], 180], brazoD: [[92, 132], 0], piernaI: [88, 84], piernaD: [84, 80], profundidad: { brazoI: -2 },
        aparato: [tela([104, 0, 12], 'manoI', ...vueltaCadera(.14), ...LUMBAR, 'manoD', COLA)] }),
      postura({ tronco: -88, cabeza: -118, arco: 2, en: [106, 120], brazoI: [[100, 82], 180], brazoD: [[92, 132], 0], piernaI: [88, 84], piernaD: [84, 80], profundidad: { brazoI: -2 },
        aparato: [tela([104, 0, 12], 'manoI', ...vueltaCadera(.14), ...LUMBAR, 'manoD', COLA)] }),
      postura({ giro: -45, tronco: -45, en: [106, 120], brazoI: [-70, -70], brazoD: [-40, -40], piernaI: [133, 133], piernaD: [129, 129], profundidad: { brazoI: 20, brazoD: -20 },
        aparato: [tela([104, 0, 12], [104, 60, 12], ...vueltaCadera(.14), ...LUMBAR, ['tronco', .3, 280, 2], COLA)] }),
      postura({ giro: -45, tronco: 0, en: [106, 118], brazoI: [-35, -30], brazoD: [35, 30], piernaI: [192, 188], piernaD: [172, 172], profundidad: { brazoI: 14, brazoD: -14 },
        aparato: [tela([104, 0, 12], [104, 60, 12], ...vueltaCadera(.14), CIERRE, COLA)] })
    ],

    'tel-slack-drop': [
      postura({ ...FLOJA, en: [118, 72], brazoI: [[106, 78], -90], brazoD: [[106, 88], -90], profundidad: { brazoI: -10, brazoD: 10, piernaI: 10, piernaD: -10 }, aparato: [tela([106, 0], ENTRE_MANOS, ...BUCLE, ...vueltaCadera(.14), CIERRE, COLA)] }),
      postura({ ...FLOJA, cabeza: -28, en: [118, 72], brazoI: [[106, 78], -90], brazoD: [[106, 88], -90], profundidad: { brazoI: -10, brazoD: 10, piernaI: 10, piernaD: -10 }, aparato: [tela([106, 0], ENTRE_MANOS, ...BUCLE, ...vueltaCadera(.14), CIERRE, COLA)] }),
      postura({ tronco: 0, en: [106, 118], brazoI: [10, 10], brazoD: [-10, -10], piernaI: [181, 181], piernaD: [178, 178], flexion: { I: 10, D: 10 },
        aparato: [tela([106, 0], [104, 18, 2], [102, 34, 6], [100, 50, 10], [99, 64, 13], [100, 78, 14], [102, 92, 13], ...vueltaCadera(.14), CIERRE, COLA)] }),
      postura({ tronco: 0, en: [106, 134], brazoI: [-40, -32], brazoD: [40, 32], piernaI: [-160, -160], piernaD: [165, 165], profundidad: { brazoI: 12, brazoD: -12 },
        aparato: [tela([106, 0], [106, 18, 2], [106, 34, 4], [106, 50, 6], [106, 66, 8], [106, 82, 10], [106, 98, 12], ...vueltaCadera(.14), CIERRE, COLA)] })
    ],

    'tel-paracaidas': [
      postura({ tronco: 0, en: [116, 96], brazoI: [[106, 104], 90], brazoD: [[106, 104], 90], piernaI: [215, 215, .5, .5], piernaD: [215, 215, .5, .5],
        aparato: [tela([106, 0, 13], 'manoI', COLA), tela2([106, 0, -13], 'manoD', COLA)] }),
      postura({ tronco: 0, en: [112, 96], brazoI: [[103, 104], 90], brazoD: [[103, 104], 90], piernaI: [184, 182], piernaD: [184, 182], profundidad: { piernaI: 5, piernaD: -5 },
        aparato: [tela([106, 0, 13], ...espiral('I'), 'manoI', COLA), tela2([106, 0, -13], ...espiral('D'), 'manoD', COLA)] }),
      postura({ tronco: 0, en: [112, 96], brazoI: [[94, 150], -90], brazoD: [[94, 150], -90], piernaI: [184, 182], piernaD: [184, 182], profundidad: { piernaI: 5, piernaD: -5 },
        aparato: [tela([106, 0, 13], ...espiral('I'), ...porLaEspalda('I'), 'manoD', COLA), tela2([106, 0, -13], ...espiral('D'), ...porLaEspalda('D'), 'manoI', COLA)] }),
      postura({ giro: 180, tronco: 180, en: [100, 142], brazoI: [70, 70, .35, .35], brazoD: [70, 70, .35, .35], piernaI: [3, 2], piernaD: [1, 0], agarran: '',
        aparato: [tela([104, 0, 12], ['tronco', .9, 42, 1.5], ['tronco', .64, 92, .5], ['tronco', .58, 180, .5], ['tronco', .64, 268, .5], ...SOBRE_BRAZO(-1), COLA),
          tela2([104, 0, -12], ['tronco', .9, -42, 1.5], ['tronco', .64, -92, .5], ['tronco', .56, -180, 3], ['tronco', .64, -268, .5], ...SOBRE_BRAZO(1), COLA)] })
    ],

    // Las rodillas, dobladas hacia atrás: en el plano caen hacia delante, para que se vean.
    'tel-llave-cadera': [
      postura({ frente: true, tronco: 0, en: [112, 96], brazoI: [[100, 128], -90], brazoD: [[100, 116], 20], piernaI: [176, 176], piernaD: [122, 128, .74, .5], flexion: { I: 20, D: 30 }, profundidad: { piernaI: 8, brazoI: 15, brazoD: 25 },
        aparato: [tela([100, 0], ...vueltaCadera(.88), ENTRE_MANOS, COLA)] }),
      postura({ giro: -40, frente: true, tronco: -40, en: [106, 96], brazoI: [[100, 138], -90], brazoD: [[100, 126], 20], piernaI: [160, 170], piernaD: [95, 95], flexion: { I: 20, D: 20 }, profundidad: { piernaI: 25, piernaD: 8, brazoI: 15, brazoD: 25 },
        aparato: [tela([102, 0], ...vueltaCadera(.4), ENTRE_MANOS, COLA)] }),
      postura({ ...LLAVE_MANOS, profundidad: { brazoI: 15, brazoD: 25 }, aparato: [LLAVE_TELA] }),
      postura({ ...LLAVE, brazoI: [-50, -35], brazoD: [5, 0], profundidad: { brazoI: 10, brazoD: 10 }, aparato: [tela([104, 0], ...vueltaCadera(.14), CIERRE, COLA)] })
    ],
    'tel-cruz-espalda': [null, null, null, null, null],

    'tel-sirena': [
      postura({ ...LLAVE_MANOS, piernaI: [100, 92], piernaD: [84, 84], profundidad: { brazoI: 15, brazoD: 25, piernaD: 28 }, aparato: [LLAVE_TELA] }),
      postura({ ...LLAVE_MANOS, piernaI: [[103, 46], 90], piernaD: [84, 84], flexion: { I: 55, D: 10 }, profundidad: { brazoI: 15, brazoD: 25, piernaD: 12 },
        aparato: [tela([104, 0], ['espinillaI', .96, 0, .5], ...vueltaCadera(.14), ENTRE_MANOS, COLA)] }),
      postura({ ...LLAVE_MANOS, tronco: -50, cabeza: -5, brazoD: [-15, 5], piernaI: [[103, 46], 90], piernaD: [80, 80], flexion: { I: 55, D: 10 }, profundidad: { brazoI: 15, tronco: -28, piernaD: -8 },
        aparato: [tela([104, 0], ['espinillaI', .96, 0, .5], ...vueltaCadera(.14), 'manoI', COLA)] })
    ],

    'tel-caida-cruz': [
      postura({ frente: true, tronco: 0, en: [100, 96], brazoI: [[90, 97], -90], brazoD: [[110, 97], 90], piernaI: [232, 232], piernaD: [128, 128], flexion: { I: 50, D: 50 },
        profundidad: { piernaI: 22, piernaD: 22, brazoI: 18, brazoD: 18 }, aparato: cruzadas('D', [[96, 0], ['tronco', -.02, 30, 8]], [[104, 0], ['tronco', -.02, -30, 8]], CRUZ_INVERTIDA) }),
      postura({ giro: 180, espejo: true, frente: true, en: [100, 120], brazoI: [[82, 30], -90], brazoD: [[118, 30], 90], piernaI: [-7, -7], piernaD: [7, 7], flexion: { I: 70, D: 70 },
        profundidad: { brazoI: 6, brazoD: 6, piernaI: 6, piernaD: 6 }, aparato: cruzadas('I', [[104, 0], 'manoD'], [[96, 0], 'manoI'], CRUZ_LUMBAR) }),
      postura({ giro: 180, espejo: true, frente: true, tronco: 0, en: [100, 120], brazoI: [-45, -40], brazoD: [45, 40], piernaI: [236, 236], piernaD: [124, 124], flexion: { I: 45, D: 45 },
        profundidad: { piernaI: 22, piernaD: 22, brazoI: -15, brazoD: -15 }, aparato: cruzadas('D', [[96, 0], ['tronco', -.1, 25, 5]], [[104, 0], ['tronco', -.1, -25, 5]], CRUZ_INVERTIDA) })
    ],

    'tel-spagat': [
      postura({ ...TALONES, frente: true, en: [100, 200], brazoI: [[86, 126], -90], brazoD: [[114, 126], 90], profundidad: { brazoI: 14, brazoD: 14 },
        aparato: [tela([80, 0], 'manoI', ['musloI', .45, -80, .5], ...vueltaPie('I')), tela2([120, 0], 'manoD', ['musloD', .45, -80, .5], ...vueltaPie('D'))] }),
      postura({ ...TALONES, frente: true, en: [100, 200], brazoI: [[86, 98], -90], brazoD: [[114, 98], 90], profundidad: { brazoI: 12, brazoD: 12 },
        aparato: [tela([80, 0], 'manoI', ['musloI', .45, -80, .5], ...vueltaPie('I')), tela2([120, 0], 'manoD', ['musloD', .45, -80, .5], ...vueltaPie('D'))] }),
      postura({ frente: true, en: [100, 170], brazoI: [[86, 68], -90], brazoD: [[114, 68], 90], piernaI: [-90, -90], piernaD: [90, 90], flexion: { I: 70, D: 70 }, rota: { I: 80, D: 80 }, profundidad: { brazoI: 10, brazoD: 10 },
        aparato: [tela([80, 0], 'manoI', ...vueltaPie('I')), tela2([120, 0], 'manoD', ...vueltaPie('D'))] })
    ],

    'tel-spagat-frontal': [
      postura({ ...TALONES, frente: true, en: [100, 200], brazoI: [[86, 98], -90], brazoD: [[114, 98], 90], profundidad: { brazoI: 12, brazoD: 12 },
        aparato: [tela([108, 0], 'manoI', ['musloI', .45, -80, .5], ...vueltaPie('I')), tela2([92, 0], 'manoD', ['musloD', .45, -80, .5], ...vueltaPie('D'))] }),
      { flexion: { I: 90, D: 60 }, aparato: [tela([108, 0], 'manoI', ...vueltaPie('I')), tela2([92, 0], 'manoD', ...vueltaPie('D'))] },
      { flexion: { I: 70, D: 45 }, aparato: [tela([108, 0], 'manoI', ...vueltaPie('I')), tela2([92, 0], 'manoD', ...vueltaPie('D'))] }
    ]
  };
})();

// Las de cuerda que son la misma figura, paso a paso, llevan el mismo recorrido.
for (const [cuerda, telas, pasos] of [['trepada', 'trepada-francesa'], ['trepada-rusa', 'trepada-rusa'], ['amazona', 'amazona'], ['invertida', 'invertida'], ['rodadas-cadera', 'rodadas-cadera'],
  ['catcher', 'catcher'], ['stag', 'stag'], ['llave-cadera', 'llave-cadera', [1, 2, 3]], ['sirena', 'sirena', [1, 1, 2]]]) {
  const de = PASOS_MANIQUI['tel-' + telas];
  PASOS_MANIQUI['cue-' + cuerda] = pasos ? pasos.map(n => de[n]) : de;
}

// La pared del pino, que en el plano es una línea.
PASOS_MANIQUI['ver-pared'] = DIBUJOS['ver-pared'].fotogramas.map(() => ({ aparato: [['pared', [36, 20], [36, 237]]] }));

// Todas las figuras se ven con el maniquí, también las que no necesitan nada de aquí.
for (const id in DIBUJOS) {
  const fig = DIBUJOS[id], pasos = PASOS_MANIQUI[id];
  fig.maniqui = true;
  if (pasos) fig.fotogramas = fig.fotogramas.map((f, i) => pasos[i] ? { ...f, maniqui: pasos[i] } : f);
}

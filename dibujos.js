// Dibujos animados paso a paso, por id de figura.
//
// Cada figura tiene un fotograma por paso, en el mismo orden que `pasos` en
// tricks.js. Un fotograma es la pose del monigote al terminar ese paso: las
// coordenadas de sus articulaciones en un lienzo de 200×240.
//
//   Articulaciones: cabeza, cuello, cadera, codoI, manoI, codoD, manoD,
//                   rodillaI, pieI, rodillaD, pieD   (I = izquierda, D = derecha)
//   Opcionales:     hombroI, hombroD (si no están, los brazos salen del cuello)
//
// `aparato` es la lista de piezas del aparato. Puede ir en la figura (vale para
// todos los fotogramas) o en un fotograma concreto (solo para ese paso).
// Un punto es [x, y] o el nombre de una articulación, y entonces sigue al cuerpo.
//
//   ['linea', a, b]     tela o correa (se dibuja detrás del cuerpo)
//   ['cuerda', a, b]    cuerda o tela que pasa por delante del cuerpo (trepadas, llaves de pie)
//   ['barra', a, b]     barra del trapecio
//   ['lazo', p]         lazo de straps alrededor de la muñeca
//   ['envoltura', p]    vuelta de tela alrededor del pie
//   ['anclaje', p]      punto de anclaje
//
// `giro: grados` en un fotograma hace que la transición desde el anterior rote
// el cuerpo además de moverlo (p. ej. 180 para pasar de agrupada a cabeza abajo).
// Los fotogramas se dibujan siempre de frente (cabeza abajo, la izquierda sigue
// a la izquierda); con giro de 180 la animación ya empareja cada extremidad
// con la del otro lado para que el cuerpo ruede sin aplastarse.
// El giro es alrededor del centro del tronco; con `centroGiro: 'cadera'` (o
// cualquier otra articulación) gira alrededor de ese punto, p. ej. la barra.
// `suelo: true` dibuja el suelo, para las figuras que empiezan de pie.
// Entre fotogramas, las articulaciones se interpolan, así que basta con
// mantener las mismas articulaciones en todos los fotogramas de una figura.

const DIBUJOS = {

  'tel-invertida': {
    suelo: true,
    aparato: [['linea', [78, 0], [68, 240]], ['linea', [122, 0], [132, 240]]],
    fotogramas: [
      // 1. Agarra las telas a la altura de la cara.
      { cabeza: [100, 98], cuello: [100, 112], cadera: [100, 168],
        codoI: [80, 118], manoI: [74, 96], codoD: [120, 118], manoD: [126, 96],
        rodillaI: [96, 200], pieI: [95, 232], rodillaD: [104, 200], pieD: [105, 232] },
      // 2. Rodillas al pecho, ya colgada.
      { cabeza: [100, 104], cuello: [100, 118], cadera: [100, 164],
        codoI: [82, 122], manoI: [74, 96], codoD: [118, 122], manoD: [126, 96],
        rodillaI: [82, 144], pieI: [95, 172], rodillaD: [118, 144], pieD: [105, 172] },
      // 3. Rueda la cadera hasta quedar cabeza abajo, aún agrupada.
      { giro: 180, cabeza: [100, 176], cuello: [100, 160], cadera: [100, 116],
        codoI: [84, 158], manoI: [72, 142], codoD: [116, 158], manoD: [128, 142],
        rodillaI: [82, 134], pieI: [95, 106], rodillaD: [118, 134], pieD: [105, 106] },
      // 4. Piernas estiradas hacia el techo.
      { cabeza: [100, 182], cuello: [100, 164], cadera: [100, 118],
        codoI: [84, 162], manoI: [72, 146], codoD: [116, 162], manoD: [128, 146],
        rodillaI: [96, 79], pieI: [92, 40], rodillaD: [104, 79], pieD: [108, 40] }
    ]
  },

  'tel-doble-llave-pie': {
    fotogramas: [
      // 1. Llave de pie en el pie izquierdo; la otra tela cuelga libre.
      { cabeza: [100, 52], cuello: [100, 66], cadera: [100, 128],
        codoI: [88, 52], manoI: [82, 28], codoD: [112, 52], manoD: [120, 28],
        rodillaI: [95, 166], pieI: [92, 204], rodillaD: [112, 160], pieD: [106, 190],
        aparato: [['linea', [80, 0], 'pieI'], ['envoltura', 'pieI'], ['linea', 'pieI', [88, 238]],
                  ['linea', [120, 0], [124, 238]]] },
      // 2. Envoltura también en el pie derecho, piernas juntas.
      { cabeza: [100, 52], cuello: [100, 66], cadera: [100, 128],
        codoI: [88, 52], manoI: [82, 28], codoD: [112, 52], manoD: [118, 28],
        rodillaI: [97, 166], pieI: [94, 204], rodillaD: [103, 166], pieD: [106, 204],
        aparato: [['linea', [80, 0], 'pieI'], ['envoltura', 'pieI'], ['linea', 'pieI', [90, 238]],
                  ['linea', [120, 0], 'pieD'], ['envoltura', 'pieD'], ['linea', 'pieD', [110, 238]]] },
      // 3. Piernas estiradas y abiertas en segunda.
      { cabeza: [100, 52], cuello: [100, 66], cadera: [100, 128],
        codoI: [86, 52], manoI: [78, 28], codoD: [114, 52], manoD: [122, 28],
        rodillaI: [83, 165], pieI: [66, 202], rodillaD: [117, 165], pieD: [134, 202],
        aparato: [['linea', [80, 0], 'pieI'], ['envoltura', 'pieI'], ['linea', 'pieI', [60, 238]],
                  ['linea', [120, 0], 'pieD'], ['envoltura', 'pieD'], ['linea', 'pieD', [140, 238]]] }
    ]
  },

  'tra-sentada': {
    aparato: [['anclaje', [60, 10]], ['anclaje', [140, 10]],
              ['linea', [60, 10], [60, 150]], ['linea', [140, 10], [140, 150]],
              ['barra', [54, 150], [146, 150]]],
    fotogramas: [
      // 1. En apoyo tras la subida, colocando la barra bajo los isquios.
      { cabeza: [100, 86], cuello: [100, 100], cadera: [100, 150],
        codoI: [90, 125], manoI: [86, 150], codoD: [110, 125], manoD: [114, 150],
        rodillaI: [97, 184], pieI: [97, 220], rodillaD: [103, 184], pieD: [103, 220] },
      // 2. Sentada, manos a las cuerdas a la altura del pecho.
      { cabeza: [100, 82], cuello: [100, 98], cadera: [100, 146],
        codoI: [78, 120], manoI: [61, 106], codoD: [122, 120], manoD: [139, 106],
        rodillaI: [92, 162], pieI: [92, 206], rodillaD: [108, 162], pieD: [108, 206] },
      // 3. Columna larga, en equilibrio.
      { cabeza: [100, 76], cuello: [100, 92], cadera: [100, 144],
        codoI: [78, 118], manoI: [61, 104], codoD: [122, 118], manoD: [139, 104],
        rodillaI: [92, 162], pieI: [92, 206], rodillaD: [108, 162], pieD: [108, 206] }
    ]
  },

  'str-colgada': {
    suelo: true,
    aparato: [['anclaje', [100, 10]], ['linea', [100, 10], 'manoI'], ['lazo', 'manoI'],
              ['linea', [100, 10], 'manoD'], ['lazo', 'manoD']],
    fotogramas: [
      // 1. De pie, comprobando que los lazos están a la misma altura.
      { cabeza: [100, 102], cuello: [100, 116], cadera: [100, 168],
        hombroI: [90, 116], hombroD: [110, 116],
        codoI: [88, 142], manoI: [88, 168], codoD: [112, 142], manoD: [112, 168],
        rodillaI: [97, 201], pieI: [96, 233], rodillaD: [103, 201], pieD: [104, 233],
        aparato: [['anclaje', [100, 10]], ['linea', [100, 10], [84, 59]], ['lazo', [84, 68]],
                  ['linea', [100, 10], [116, 59]], ['lazo', [116, 68]]] },
      // 2. Manos en los lazos, todavía de pie.
      { cabeza: [100, 102], cuello: [100, 116], cadera: [100, 168],
        hombroI: [90, 116], hombroD: [110, 116],
        codoI: [82, 98], manoI: [82, 72], codoD: [118, 98], manoD: [118, 72],
        rodillaI: [97, 201], pieI: [96, 233], rodillaD: [103, 201], pieD: [104, 233] },
      // 3. Colgada con los brazos estirados y los hombros lejos de las orejas.
      { cabeza: [100, 107], cuello: [100, 121], cadera: [100, 172],
        hombroI: [91, 121], hombroD: [109, 121],
        codoI: [86, 96], manoI: [82, 72], codoD: [114, 96], manoD: [118, 72],
        rodillaI: [94, 199], pieI: [97, 224], rodillaD: [106, 199], pieD: [103, 224] },
      // 4. Mantén, sin balancearte.
      { cabeza: [100, 107], cuello: [100, 121], cadera: [100, 172],
        hombroI: [91, 121], hombroD: [109, 121],
        codoI: [86, 96], manoI: [82, 72], codoD: [114, 96], manoD: [118, 72],
        rodillaI: [94, 199], pieI: [97, 224], rodillaD: [106, 199], pieD: [103, 224] }
    ]
  },

  'str-invertida': {
    aparato: [['anclaje', [100, 10]], ['linea', [100, 10], 'manoI'], ['lazo', 'manoI'],
              ['linea', [100, 10], 'manoD'], ['lazo', 'manoD']],
    fotogramas: [
      // 1. Desde colgada activa, rodillas al pecho.
      { cabeza: [100, 107], cuello: [100, 121], cadera: [100, 168],
        hombroI: [91, 121], hombroD: [109, 121],
        codoI: [86, 96], manoI: [82, 72], codoD: [114, 96], manoD: [118, 72],
        rodillaI: [82, 150], pieI: [95, 176], rodillaD: [118, 150], pieD: [105, 176] },
      // 2. Rueda la cadera arriba, brazos estirados y pegados al cuerpo.
      { giro: 180, cabeza: [100, 192], cuello: [100, 178], cadera: [100, 130],
        hombroI: [91, 178], hombroD: [109, 178],
        codoI: [88, 154], manoI: [86, 130], codoD: [112, 154], manoD: [114, 130],
        rodillaI: [82, 148], pieI: [95, 122], rodillaD: [118, 148], pieD: [105, 122] },
      // 3. Piernas estiradas hacia el techo, cabeza abajo.
      { cabeza: [100, 192], cuello: [100, 178], cadera: [100, 130],
        hombroI: [91, 178], hombroD: [109, 178],
        codoI: [88, 154], manoI: [86, 130], codoD: [112, 154], manoD: [114, 130],
        rodillaI: [97, 90], pieI: [94, 50], rodillaD: [103, 90], pieD: [106, 50] },
      // 4. Baja por el mismo camino hasta la colgada.
      { giro: -180, cabeza: [100, 107], cuello: [100, 121], cadera: [100, 172],
        hombroI: [91, 121], hombroD: [109, 121],
        codoI: [86, 96], manoI: [82, 72], codoD: [114, 96], manoD: [118, 72],
        rodillaI: [98, 200], pieI: [97, 228], rodillaD: [102, 200], pieD: [103, 228] }
    ]
  },

  'str-straddle': {
    aparato: [['anclaje', [100, 10]], ['linea', [100, 10], 'manoI'], ['lazo', 'manoI'],
              ['linea', [100, 10], 'manoD'], ['lazo', 'manoD']],
    fotogramas: [
      // 1. Desde invertida, abre las piernas en straddle.
      { cabeza: [100, 192], cuello: [100, 178], cadera: [100, 130],
        hombroI: [91, 178], hombroD: [109, 178],
        codoI: [88, 154], manoI: [86, 130], codoD: [112, 154], manoD: [114, 130],
        rodillaI: [83, 98], pieI: [66, 66], rodillaD: [117, 98], pieD: [134, 66] },
      // 2. Mantén la cadera encima de los hombros.
      { cabeza: [100, 192], cuello: [100, 178], cadera: [100, 130],
        hombroI: [91, 178], hombroD: [109, 178],
        codoI: [88, 154], manoI: [86, 130], codoD: [112, 154], manoD: [114, 130],
        rodillaI: [83, 98], pieI: [66, 66], rodillaD: [117, 98], pieD: [134, 66] },
      // 3. Cierra las piernas: vuelta a la invertida.
      { cabeza: [100, 192], cuello: [100, 178], cadera: [100, 130],
        hombroI: [91, 178], hombroD: [109, 178],
        codoI: [88, 154], manoI: [86, 130], codoD: [112, 154], manoD: [114, 130],
        rodillaI: [97, 90], pieI: [94, 50], rodillaD: [103, 90], pieD: [106, 50] }
    ]
  },

  'str-cascanueces': {
    aparato: [['anclaje', [100, 10]], ['linea', [100, 10], 'manoI'], ['lazo', 'manoI'],
              ['linea', [100, 10], 'manoD'], ['lazo', 'manoD']],
    fotogramas: [
      // 1. Desde invertida, abre las piernas.
      { cabeza: [100, 192], cuello: [100, 178], cadera: [100, 130],
        hombroI: [91, 178], hombroD: [109, 178],
        codoI: [88, 154], manoI: [86, 130], codoD: [112, 154], manoD: [114, 130],
        rodillaI: [83, 98], pieI: [66, 66], rodillaD: [117, 98], pieD: [134, 66] },
      // 2. Pasa las piernas para que una correa quede entre ellas.
      { cabeza: [100, 192], cuello: [100, 178], cadera: [99, 130],
        hombroI: [91, 178], hombroD: [109, 178],
        codoI: [88, 154], manoI: [86, 130], codoD: [112, 154], manoD: [114, 130],
        rodillaI: [86, 95], pieI: [74, 60], rodillaD: [102, 92], pieD: [104, 54] },
      // 3. Junta las piernas con la correa en medio.
      { cabeza: [100, 192], cuello: [100, 178], cadera: [98, 130],
        hombroI: [91, 178], hombroD: [109, 178],
        codoI: [88, 154], manoI: [86, 130], codoD: [112, 154], manoD: [114, 130],
        rodillaI: [93, 90], pieI: [89, 50], rodillaD: [100, 90], pieD: [102, 50] },
      // 4. Vuelve a la invertida por el mismo camino.
      { cabeza: [100, 192], cuello: [100, 178], cadera: [100, 130],
        hombroI: [91, 178], hombroD: [109, 178],
        codoI: [88, 154], manoI: [86, 130], codoD: [112, 154], manoD: [114, 130],
        rodillaI: [97, 90], pieI: [94, 50], rodillaD: [103, 90], pieD: [106, 50] }
    ]
  },

  'cue-trepada': {
    suelo: true,
    fotogramas: [
      // 1. Manos en la cuerda por encima de la cabeza.
      { cabeza: [100, 98], cuello: [100, 112], cadera: [100, 168],
        hombroI: [91, 112], hombroD: [109, 112],
        codoI: [84, 92], manoI: [100, 74], codoD: [116, 82], manoD: [100, 58],
        rodillaI: [97, 201], pieI: [96, 233], rodillaD: [103, 201], pieD: [104, 233],
        aparato: [['cuerda', [100, 0], [100, 240]]] },
      // 2. Rodillas arriba; la cuerda por fuera del muslo y sobre el empeine.
      { cabeza: [100, 104], cuello: [100, 118], cadera: [100, 164],
        hombroI: [91, 118], hombroD: [109, 118],
        codoI: [86, 96], manoI: [100, 74], codoD: [114, 86], manoD: [100, 58],
        rodillaI: [86, 146], pieI: [94, 172], rodillaD: [114, 146], pieD: [106, 174],
        aparato: [['cuerda', [100, 0], [100, 138]], ['cuerda', [100, 138], 'rodillaD'],
                  ['cuerda', 'rodillaD', 'pieD'], ['cuerda', 'pieD', [100, 240]]] },
      // 3. Pisa con el otro pie para bloquear.
      { cabeza: [100, 104], cuello: [100, 118], cadera: [100, 164],
        hombroI: [91, 118], hombroD: [109, 118],
        codoI: [86, 96], manoI: [100, 74], codoD: [114, 86], manoD: [100, 58],
        rodillaI: [90, 146], pieI: [102, 170], rodillaD: [114, 146], pieD: [106, 174],
        aparato: [['cuerda', [100, 0], [100, 138]], ['cuerda', [100, 138], 'rodillaD'],
                  ['cuerda', 'rodillaD', 'pieD'], ['cuerda', 'pieD', 'pieI'], ['cuerda', 'pieI', [100, 240]]] },
      // 4. Estira las piernas y sube las manos: un tramo más arriba.
      { cabeza: [100, 44], cuello: [100, 58], cadera: [100, 112],
        hombroI: [91, 58], hombroD: [109, 58],
        codoI: [84, 38], manoI: [100, 22], codoD: [116, 28], manoD: [100, 8],
        rodillaI: [100, 144], pieI: [102, 174], rodillaD: [107, 144], pieD: [106, 176],
        aparato: [['cuerda', [100, 0], [100, 128]], ['cuerda', [100, 128], 'rodillaD'],
                  ['cuerda', 'rodillaD', 'pieD'], ['cuerda', 'pieD', 'pieI'], ['cuerda', 'pieI', [100, 240]]] }
    ]
  },

  'cue-invertida': {
    suelo: true,
    aparato: [['cuerda', [100, 0], [100, 240]]],
    fotogramas: [
      // 1. Manos en la cuerda a la altura de la cara.
      { cabeza: [100, 98], cuello: [100, 112], cadera: [100, 168],
        hombroI: [91, 112], hombroD: [109, 112],
        codoI: [82, 96], manoI: [100, 80], codoD: [118, 92], manoD: [100, 68],
        rodillaI: [97, 201], pieI: [96, 233], rodillaD: [103, 201], pieD: [104, 233] },
      // 2. Rodillas al pecho con el abdomen.
      { cabeza: [100, 104], cuello: [100, 118], cadera: [100, 164],
        hombroI: [91, 118], hombroD: [109, 118],
        codoI: [84, 100], manoI: [100, 80], codoD: [116, 94], manoD: [100, 68],
        rodillaI: [82, 146], pieI: [95, 172], rodillaD: [118, 146], pieD: [105, 172] },
      // 3. Rueda la cadera y estira las piernas, con la cuerda entre ellas.
      { giro: 180, cabeza: [100, 182], cuello: [100, 166], cadera: [100, 118],
        hombroI: [91, 166], hombroD: [109, 166],
        codoI: [80, 150], manoI: [100, 132], codoD: [120, 156], manoD: [100, 144],
        rodillaI: [97, 79], pieI: [93, 40], rodillaD: [103, 79], pieD: [107, 40] }
    ]
  },

  'tra-colgada-rodillas': {
    aparato: [['anclaje', [60, 10]], ['anclaje', [140, 10]],
              ['linea', [60, 10], [60, 110]], ['linea', [140, 10], [140, 110]],
              ['barra', [54, 110], [146, 110]]],
    fotogramas: [
      // 1. Sentada, con las corvas enganchadas en la barra.
      { cabeza: [100, 40], cuello: [100, 56], cadera: [100, 108],
        codoI: [78, 82], manoI: [61, 68], codoD: [122, 82], manoD: [139, 68],
        rodillaI: [92, 126], pieI: [92, 170], rodillaD: [108, 126], pieD: [108, 170] },
      // 2. Bajando el tronco con las manos en las cuerdas.
      { giro: 180, cabeza: [100, 166], cuello: [100, 152], cadera: [100, 128],
        codoI: [78, 140], manoI: [61, 106], codoD: [122, 140], manoD: [139, 106],
        rodillaI: [88, 110], pieI: [86, 88], rodillaD: [112, 110], pieD: [114, 88] },
      // 3. Enganche firme: brazos sueltos hacia el suelo.
      { cabeza: [100, 200], cuello: [100, 184], cadera: [100, 132],
        codoI: [90, 206], manoI: [88, 228], codoD: [110, 206], manoD: [112, 228],
        rodillaI: [88, 110], pieI: [86, 88], rodillaD: [112, 110], pieD: [114, 88] }
    ]
  },

  'str-un-brazo': {
    aparato: [['anclaje', [100, 10]], ['linea', [100, 10], 'manoI'], ['lazo', 'manoI'],
              ['linea', [100, 10], 'manoD'], ['lazo', 'manoD']],
    fotogramas: [
      // 1. Colgada activa, apretando la escápula del brazo que se queda.
      { cabeza: [100, 107], cuello: [100, 121], cadera: [100, 172],
        hombroI: [91, 121], hombroD: [109, 121],
        codoI: [86, 96], manoI: [82, 72], codoD: [114, 96], manoD: [118, 72],
        rodillaI: [98, 200], pieI: [97, 228], rodillaD: [102, 200], pieD: [103, 228] },
      // 2. Suelta poco a poco la otra mano; el lazo se queda colgando.
      { cabeza: [95, 108], cuello: [96, 122], cadera: [94, 172],
        hombroI: [87, 122], hombroD: [105, 122],
        codoI: [84, 97], manoI: [82, 72], codoD: [120, 112], manoD: [128, 94],
        rodillaI: [92, 200], pieI: [91, 228], rodillaD: [97, 200], pieD: [97, 228],
        aparato: [['anclaje', [100, 10]], ['linea', [100, 10], 'manoI'], ['lazo', 'manoI'],
                  ['linea', [100, 10], [118, 63]], ['lazo', [118, 72]]] },
      // 3. Frena el giro con la mano libre pegada al cuerpo.
      { cabeza: [91, 108], cuello: [92, 122], cadera: [90, 172],
        hombroI: [83, 122], hombroD: [101, 122],
        codoI: [82, 97], manoI: [82, 72], codoD: [106, 146], manoD: [102, 170],
        rodillaI: [89, 200], pieI: [88, 228], rodillaD: [93, 200], pieD: [94, 228],
        aparato: [['anclaje', [100, 10]], ['linea', [100, 10], 'manoI'], ['lazo', 'manoI'],
                  ['linea', [100, 10], [118, 63]], ['lazo', [118, 72]]] },
      // 4. Vuelve a agarrar la segunda correa.
      { cabeza: [100, 107], cuello: [100, 121], cadera: [100, 172],
        hombroI: [91, 121], hombroD: [109, 121],
        codoI: [86, 96], manoI: [82, 72], codoD: [114, 96], manoD: [118, 72],
        rodillaI: [98, 200], pieI: [97, 228], rodillaD: [102, 200], pieD: [103, 228] }
    ]
  },

  'tra-vuelta-cadera': {
    aparato: [['anclaje', [60, 10]], ['anclaje', [140, 10]],
              ['linea', [60, 10], [60, 150]], ['linea', [140, 10], [140, 150]],
              ['barra', [54, 150], [146, 150]]],
    fotogramas: [
      // 1. En apoyo: barra en la cadera, brazos estirados.
      { cabeza: [100, 86], cuello: [100, 100], cadera: [100, 150],
        codoI: [90, 125], manoI: [86, 150], codoD: [110, 125], manoD: [114, 150],
        rodillaI: [97, 184], pieI: [97, 220], rodillaD: [103, 184], pieD: [103, 220] },
      // 2. Piernas un poco atrás y de vuelta hacia la barra.
      { cabeza: [100, 86], cuello: [100, 100], cadera: [100, 150],
        codoI: [90, 125], manoI: [86, 150], codoD: [110, 125], manoD: [114, 150],
        rodillaI: [96, 178], pieI: [95, 204], rodillaD: [104, 178], pieD: [105, 204] },
      // 3. Gira hacia atrás alrededor de la barra, pegada a la cadera.
      { giro: 180, centroGiro: 'cadera',
        cabeza: [100, 214], cuello: [100, 200], cadera: [100, 150],
        codoI: [90, 175], manoI: [86, 150], codoD: [110, 175], manoD: [114, 150],
        rodillaI: [97, 116], pieI: [97, 80], rodillaD: [103, 116], pieD: [103, 80] },
      // 4. Termina otra vez en apoyo.
      { giro: 180, centroGiro: 'cadera',
        cabeza: [100, 86], cuello: [100, 100], cadera: [100, 150],
        codoI: [90, 125], manoI: [86, 150], codoD: [110, 125], manoD: [114, 150],
        rodillaI: [97, 184], pieI: [97, 220], rodillaD: [103, 184], pieD: [103, 220] }
    ]
  },

  'cue-llave-pie': {
    fotogramas: [
      // 1. La cuerda alrededor del tobillo y bajo el empeine.
      { cabeza: [100, 104], cuello: [100, 118], cadera: [100, 164],
        hombroI: [91, 118], hombroD: [109, 118],
        codoI: [86, 96], manoI: [100, 74], codoD: [114, 86], manoD: [100, 58],
        rodillaI: [97, 196], pieI: [96, 226], rodillaD: [114, 146], pieD: [106, 174],
        aparato: [['cuerda', [100, 0], [100, 138]], ['cuerda', [100, 138], 'rodillaD'],
                  ['cuerda', 'rodillaD', 'pieD'], ['envoltura', 'pieD'], ['cuerda', 'pieD', [100, 240]]] },
      // 2. El otro pie pisa la vuelta para fijarla.
      { cabeza: [100, 104], cuello: [100, 118], cadera: [100, 164],
        hombroI: [91, 118], hombroD: [109, 118],
        codoI: [86, 96], manoI: [100, 74], codoD: [114, 86], manoD: [100, 58],
        rodillaI: [90, 146], pieI: [102, 170], rodillaD: [114, 146], pieD: [106, 174],
        aparato: [['cuerda', [100, 0], [100, 138]], ['cuerda', [100, 138], 'rodillaD'],
                  ['cuerda', 'rodillaD', 'pieD'], ['envoltura', 'pieD'], ['cuerda', 'pieD', [100, 240]]] },
      // 3. Carga un poco de peso para comprobar la tensión.
      { cabeza: [100, 100], cuello: [100, 114], cadera: [100, 158],
        hombroI: [91, 114], hombroD: [109, 114],
        codoI: [84, 94], manoI: [100, 74], codoD: [116, 84], manoD: [100, 58],
        rodillaI: [92, 144], pieI: [102, 172], rodillaD: [112, 144], pieD: [106, 175],
        aparato: [['cuerda', [100, 0], [100, 136]], ['cuerda', [100, 136], 'rodillaD'],
                  ['cuerda', 'rodillaD', 'pieD'], ['envoltura', 'pieD'], ['cuerda', 'pieD', [100, 240]]] }
    ]
  },

  'tel-llave-pie': {
    fotogramas: [
      // 1. La tela por fuera del tobillo y por debajo del empeine.
      { cabeza: [100, 104], cuello: [100, 118], cadera: [100, 164],
        hombroI: [91, 118], hombroD: [109, 118],
        codoI: [86, 96], manoI: [100, 74], codoD: [114, 86], manoD: [100, 58],
        rodillaI: [97, 196], pieI: [96, 226], rodillaD: [114, 146], pieD: [106, 174],
        aparato: [['cuerda', [100, 0], [100, 138]], ['cuerda', [100, 138], 'rodillaD'],
                  ['cuerda', 'rodillaD', 'pieD'], ['envoltura', 'pieD'], ['cuerda', 'pieD', [100, 240]]] },
      // 2. Pisa la tela con el otro pie.
      { cabeza: [100, 104], cuello: [100, 118], cadera: [100, 164],
        hombroI: [91, 118], hombroD: [109, 118],
        codoI: [86, 96], manoI: [100, 74], codoD: [114, 86], manoD: [100, 58],
        rodillaI: [90, 146], pieI: [102, 170], rodillaD: [114, 146], pieD: [106, 174],
        aparato: [['cuerda', [100, 0], [100, 138]], ['cuerda', [100, 138], 'rodillaD'],
                  ['cuerda', 'rodillaD', 'pieD'], ['envoltura', 'pieD'], ['cuerda', 'pieD', [100, 240]]] },
      // 3. Comprueba que la envoltura está tensa.
      { cabeza: [100, 100], cuello: [100, 114], cadera: [100, 158],
        hombroI: [91, 114], hombroD: [109, 114],
        codoI: [84, 94], manoI: [100, 74], codoD: [116, 84], manoD: [100, 58],
        rodillaI: [92, 144], pieI: [102, 172], rodillaD: [112, 144], pieD: [106, 175],
        aparato: [['cuerda', [100, 0], [100, 136]], ['cuerda', [100, 136], 'rodillaD'],
                  ['cuerda', 'rodillaD', 'pieD'], ['envoltura', 'pieD'], ['cuerda', 'pieD', [100, 240]]] },
      // 4. Estira la pierna: de pie en la llave, manos a la altura del pecho.
      { cabeza: [100, 44], cuello: [100, 58], cadera: [100, 112],
        hombroI: [91, 58], hombroD: [109, 58],
        codoI: [82, 76], manoI: [100, 80], codoD: [118, 70], manoD: [100, 66],
        rodillaI: [100, 144], pieI: [102, 174], rodillaD: [107, 144], pieD: [106, 176],
        aparato: [['cuerda', [100, 0], [100, 128]], ['cuerda', [100, 128], 'rodillaD'],
                  ['cuerda', 'rodillaD', 'pieD'], ['envoltura', 'pieD'], ['cuerda', 'pieD', [100, 240]]] }
    ]
  },

  'cue-fuetes': {
    aparato: [['cuerda', [100, 0], 'manoI'], ['lazo', 'manoI']],
    fotogramas: [
      // 1. Balanceo circular alrededor de la cuerda, colgada del lazo de muñeca.
      { cabeza: [102, 77], cuello: [92, 88], cadera: [74, 137], hombroI: [84, 85], hombroD: [100, 91],
        codoI: [92, 63], manoI: [100, 40], codoD: [98, 116], manoD: [88, 138],
        rodillaI: [61, 166], pieI: [50, 196], rodillaD: [65, 168], pieD: [55, 198] },
      // 2. Lanza las piernas hacia fuera para dar el latigazo.
      { giro: -42, centroGiro: 'manoI',
        cabeza: [126, 66], cuello: [126, 81], cadera: [146, 129], hombroI: [118, 85], hombroD: [135, 78],
        codoI: [109, 62], manoI: [100, 40], codoD: [149, 98], manoD: [156, 121],
        rodillaI: [167, 154], pieI: [188, 177], rodillaD: [169, 151], pieD: [192, 173] },
      // 3. Hombro del lazo activo y cuerpo largo en la vuelta.
      { giro: 44, centroGiro: 'manoI',
        cabeza: [100, 77], cuello: [90, 88], cadera: [71, 136], hombroI: [82, 85], hombroD: [99, 91],
        codoI: [91, 62], manoI: [100, 40], codoD: [95, 116], manoD: [84, 137],
        rodillaI: [57, 165], pieI: [44, 194], rodillaD: [61, 167], pieD: [50, 197] },
      // 4. Reduce el impulso hasta quedarte quieta.
      { giro: -22, centroGiro: 'manoI',
        cabeza: [114, 74], cuello: [109, 88], cadera: [109, 140], hombroI: [100, 88], hombroD: [118, 88],
        codoI: [100, 64], manoI: [100, 40], codoD: [124, 112], manoD: [122, 136],
        rodillaI: [107, 172], pieI: [106, 204], rodillaD: [111, 172], pieD: [112, 204] }
    ]
  },

  'cue-llave-cadera': {
    fotogramas: [
      // 1. Invertida, con la cuerda en el pliegue de la cadera.
      { cabeza: [100, 182], cuello: [100, 166], cadera: [100, 118],
        hombroI: [91, 166], hombroD: [109, 166],
        codoI: [80, 150], manoI: [100, 132], codoD: [120, 156], manoD: [100, 144],
        rodillaI: [96, 79], pieI: [92, 40], rodillaD: [104, 79], pieD: [108, 40],
        aparato: [['cuerda', [100, 0], 'cadera'], ['linea', 'cadera', [100, 240]]] },
      // 2. La cuerda pasa por delante de la cadera y las piernas se cruzan.
      { cabeza: [100, 182], cuello: [100, 166], cadera: [100, 118],
        hombroI: [91, 166], hombroD: [109, 166],
        codoI: [80, 150], manoI: [100, 132], codoD: [120, 156], manoD: [100, 144],
        rodillaI: [104, 80], pieI: [111, 42], rodillaD: [96, 80], pieD: [89, 42],
        aparato: [['cuerda', [100, 0], [100, 96]], ['cuerda', [100, 96], [113, 126]], ['linea', [113, 126], [100, 240]]] },
      // 3. Bloqueo con el muslo; ya sin manos.
      { cabeza: [100, 182], cuello: [100, 166], cadera: [100, 118],
        hombroI: [91, 166], hombroD: [109, 166],
        codoI: [88, 188], manoI: [86, 210], codoD: [112, 188], manoD: [114, 210],
        rodillaI: [105, 80], pieI: [113, 42], rodillaD: [95, 80], pieD: [87, 42],
        aparato: [['cuerda', [100, 0], [100, 96]], ['cuerda', [100, 96], [113, 126]], ['linea', [113, 126], [100, 240]]] }
    ]
  },

  'str-dislocacion': {
    aparato: [['anclaje', [100, 10]], ['linea', [100, 10], 'manoI'], ['lazo', 'manoI'],
              ['linea', [100, 10], 'manoD'], ['lazo', 'manoD']],
    fotogramas: [
      // 1. Invertida, cuerpo extendido hacia arriba con las piernas juntas.
      { cabeza: [100, 192], cuello: [100, 178], cadera: [100, 126],
        hombroI: [91, 178], hombroD: [109, 178],
        codoI: [88, 152], manoI: [86, 126], codoD: [112, 152], manoD: [114, 126],
        rodillaI: [98, 86], pieI: [97, 46], rodillaD: [102, 86], pieD: [103, 46] },
      // 2. Abre los brazos hacia los lados.
      { cabeza: [100, 192], cuello: [100, 178], cadera: [100, 128],
        hombroI: [91, 178], hombroD: [109, 178],
        codoI: [70, 170], manoI: [48, 160], codoD: [130, 170], manoD: [152, 160],
        rodillaI: [98, 88], pieI: [97, 48], rodillaD: [102, 88], pieD: [103, 48] },
      // 3. Gira por los hombros, brazos estirados, hasta la colgada.
      { giro: 180, centroGiro: 'cuello',
        cabeza: [100, 107], cuello: [100, 121], cadera: [100, 172],
        hombroI: [91, 121], hombroD: [109, 121],
        codoI: [70, 100], manoI: [50, 80], codoD: [130, 100], manoD: [150, 80],
        rodillaI: [98, 200], pieI: [97, 228], rodillaD: [102, 200], pieD: [103, 228] },
      // 4. Recibe con los hombros activos.
      { cabeza: [100, 107], cuello: [100, 121], cadera: [100, 172],
        hombroI: [91, 121], hombroD: [109, 121],
        codoI: [86, 96], manoI: [82, 72], codoD: [114, 96], manoD: [118, 72],
        rodillaI: [98, 200], pieI: [97, 228], rodillaD: [102, 200], pieD: [103, 228] }
    ]
  },

  'str-invertida-batido': {
    aparato: [['anclaje', [100, 10]], ['linea', [100, 10], 'manoI'], ['lazo', 'manoI'],
              ['linea', [100, 10], 'manoD'], ['lazo', 'manoD']],
    fotogramas: [
      // 1. Batidos: el cuerpo balancea colgado de las correas.
      { cabeza: [70, 102], cuello: [66, 116], cadera: [50, 164], hombroI: [57, 113], hombroD: [74, 118],
        codoI: [60, 87], manoI: [64, 63], codoD: [87, 96], manoD: [98, 75],
        rodillaI: [39, 190], pieI: [30, 216], rodillaD: [43, 191], pieD: [35, 218] },
      // 2. En el batido hacia delante, la cadera empieza a subir.
      { cabeza: [125, 104], cuello: [129, 117], cadera: [141, 163], hombroI: [120, 120], hombroD: [137, 115],
        codoI: [109, 97], manoI: [99, 75], codoD: [136, 89], manoD: [133, 65],
        rodillaI: [119, 150], pieI: [138, 172], rodillaD: [154, 141], pieD: [148, 169] },
      // 3. Termina en invertida, brazos estirados y pegados al cuerpo.
      { giro: 195, cabeza: [100, 192], cuello: [100, 178], cadera: [100, 130],
        hombroI: [91, 178], hombroD: [109, 178],
        codoI: [88, 154], manoI: [86, 130], codoD: [112, 154], manoD: [114, 130],
        rodillaI: [97, 90], pieI: [94, 50], rodillaD: [103, 90], pieD: [106, 50] },
      // 4. Frena el balanceo en la invertida.
      { cabeza: [100, 192], cuello: [100, 178], cadera: [100, 130],
        hombroI: [91, 178], hombroD: [109, 178],
        codoI: [88, 154], manoI: [86, 130], codoD: [112, 154], manoD: [114, 130],
        rodillaI: [97, 90], pieI: [94, 50], rodillaD: [103, 90], pieD: [106, 50] }
    ]
  }

};

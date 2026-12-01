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
// Si hace falta, `espejo: true/false` fuerza ese emparejamiento (por defecto,
// solo cuando el giro pasa de 90°).
// El giro es alrededor del centro del tronco; con `centroGiro: 'cadera'` (o
// cualquier otra articulación) gira alrededor de ese punto, p. ej. la barra.
// `suelo: true` dibuja el suelo, para las figuras que empiezan de pie.
// `posicion: n` (opcional) es el fotograma (desde 0) en el que la figura se
// mantiene, si no es el último: p. ej. la invertida de straps, que termina
// bajando a la colgada. En el combo animado, la figura siguiente y las vueltas
// salen de ese fotograma.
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
    posicion: 2,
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
  },

  'tel-trepada-francesa': {
    suelo: true,
    // Las dos telas bajan de las manos y se juntan entre los pies.
    fotogramas: [
      // 1. Una tela en cada mano, por encima de la cabeza.
      { cabeza: [100, 98], cuello: [100, 112], cadera: [100, 168],
        hombroI: [91, 112], hombroD: [109, 112],
        codoI: [84, 90], manoI: [94, 68], codoD: [116, 90], manoD: [106, 68],
        rodillaI: [97, 201], pieI: [96, 233], rodillaD: [103, 201], pieD: [104, 233],
        aparato: [['linea', [96, 0], 'manoI'], ['linea', [104, 0], 'manoD'],
                  ['linea', 'manoI', [100, 236]], ['linea', 'manoD', [100, 236]], ['linea', [100, 236], [100, 240]]] },
      // 2. Rodillas al pecho; la tela queda pillada entre los empeines.
      { cabeza: [100, 104], cuello: [100, 118], cadera: [100, 164],
        hombroI: [91, 118], hombroD: [109, 118],
        codoI: [86, 93], manoI: [94, 68], codoD: [114, 93], manoD: [106, 68],
        rodillaI: [84, 146], pieI: [96, 172], rodillaD: [116, 146], pieD: [104, 172],
        aparato: [['linea', [96, 0], 'manoI'], ['linea', [104, 0], 'manoD'],
                  ['linea', 'manoI', [100, 174]], ['linea', 'manoD', [100, 174]], ['linea', [100, 174], [100, 240]]] },
      // 3. Estira las piernas empujando la pisada y sube las manos.
      { cabeza: [100, 44], cuello: [100, 58], cadera: [100, 110],
        hombroI: [91, 58], hombroD: [109, 58],
        codoI: [84, 36], manoI: [94, 12], codoD: [116, 36], manoD: [106, 12],
        rodillaI: [97, 142], pieI: [96, 174], rodillaD: [103, 142], pieD: [104, 174],
        aparato: [['linea', [96, 0], 'manoI'], ['linea', [104, 0], 'manoD'],
                  ['linea', 'manoI', [100, 176]], ['linea', 'manoD', [100, 176]], ['linea', [100, 176], [100, 240]]] },
      // 4. Otra vez rodillas al pecho, un tramo más arriba.
      { cabeza: [100, 48], cuello: [100, 62], cadera: [100, 108],
        hombroI: [91, 62], hombroD: [109, 62],
        codoI: [86, 37], manoI: [94, 12], codoD: [114, 37], manoD: [106, 12],
        rodillaI: [84, 90], pieI: [96, 116], rodillaD: [116, 90], pieD: [104, 116],
        aparato: [['linea', [96, 0], 'manoI'], ['linea', [104, 0], 'manoD'],
                  ['linea', 'manoI', [100, 118]], ['linea', 'manoD', [100, 118]], ['linea', [100, 118], [100, 240]]] }
    ]
  },

  'tel-llave-cadera': {
    // Del paso 2 en adelante: la tela izquierda cruza por delante de la cadera
    // y la derecha pasa por detrás.
    fotogramas: [
      // 1. Invertida con las telas separadas.
      { cabeza: [100, 182], cuello: [100, 164], cadera: [100, 118],
        hombroI: [91, 164], hombroD: [109, 164],
        codoI: [76, 166], manoI: [72, 146], codoD: [124, 166], manoD: [128, 146],
        rodillaI: [90, 82], pieI: [80, 44], rodillaD: [110, 82], pieD: [120, 44],
        aparato: [['linea', [78, 0], [75, 80]], ['cuerda', [75, 80], [73, 112]], ['linea', [73, 112], [68, 240]],
                  ['linea', [122, 0], [127, 118]], ['linea', [127, 118], [132, 240]]] },
      // 2. Una tela por delante de la cadera y la otra por detrás.
      { cabeza: [100, 182], cuello: [100, 164], cadera: [100, 118],
        hombroI: [91, 164], hombroD: [109, 164],
        codoI: [82, 148], manoI: [92, 128], codoD: [118, 148], manoD: [108, 128],
        rodillaI: [97, 80], pieI: [94, 42], rodillaD: [103, 80], pieD: [106, 42],
        aparato: [['linea', [92, 0], [94, 100]], ['cuerda', [94, 100], [110, 126]], ['linea', [110, 126], [104, 240]],
                  ['linea', [108, 0], 'cadera'], ['linea', 'cadera', [96, 240]]] },
      // 3. Cruza las piernas por encima de la envoltura.
      { cabeza: [100, 182], cuello: [100, 164], cadera: [100, 118],
        hombroI: [91, 164], hombroD: [109, 164],
        codoI: [82, 148], manoI: [92, 128], codoD: [118, 148], manoD: [108, 128],
        rodillaI: [105, 80], pieI: [112, 42], rodillaD: [95, 80], pieD: [88, 42],
        aparato: [['linea', [92, 0], [94, 100]], ['cuerda', [94, 100], [110, 126]], ['linea', [110, 126], [104, 240]],
                  ['linea', [108, 0], 'cadera'], ['linea', 'cadera', [96, 240]]] },
      // 4. Bloqueo comprobado: suelta las manos.
      { cabeza: [100, 182], cuello: [100, 164], cadera: [100, 118],
        hombroI: [91, 164], hombroD: [109, 164],
        codoI: [88, 188], manoI: [86, 210], codoD: [112, 188], manoD: [114, 210],
        rodillaI: [105, 80], pieI: [112, 42], rodillaD: [95, 80], pieD: [88, 42],
        aparato: [['linea', [92, 0], [94, 100]], ['cuerda', [94, 100], [110, 126]], ['linea', [110, 126], [104, 240]],
                  ['linea', [108, 0], 'cadera'], ['linea', 'cadera', [96, 240]]] }
    ]
  },

  'tel-sirena': {
    aparato: [['linea', [92, 0], [94, 100]], ['cuerda', [94, 100], [110, 126]], ['linea', [110, 126], [104, 240]],
              ['linea', [108, 0], 'cadera'], ['linea', 'cadera', [96, 240]], ['envoltura', 'pieD']],
    fotogramas: [
      // 1. Desde llave de cadera, desliza una pierna por delante de la envoltura.
      { cabeza: [100, 182], cuello: [100, 164], cadera: [100, 118],
        hombroI: [91, 164], hombroD: [109, 164],
        codoI: [88, 188], manoI: [86, 210], codoD: [112, 188], manoD: [114, 210],
        rodillaI: [97, 80], pieI: [94, 42], rodillaD: [118, 90], pieD: [130, 58],
        aparato: [['linea', [92, 0], [94, 100]], ['cuerda', [94, 100], [110, 126]], ['linea', [110, 126], [104, 240]],
                  ['linea', [108, 0], 'cadera'], ['linea', 'cadera', [96, 240]]] },
      // 2. Engancha el empeine de la pierna de arriba en la tela.
      { cabeza: [88, 178], cuello: [92, 162], cadera: [100, 118],
        hombroI: [84, 160], hombroD: [101, 164],
        codoI: [80, 184], manoI: [76, 206], codoD: [100, 188], manoD: [100, 210],
        rodillaI: [92, 82], pieI: [84, 46], rodillaD: [124, 96], pieD: [103, 72] },
      // 3. Abre el pecho y deja caer la cabeza: el cuerpo hace una media luna.
      { cabeza: [52, 158], cuello: [66, 146], cadera: [100, 118],
        hombroI: [60, 139], hombroD: [72, 153],
        codoI: [44, 124], manoI: [30, 108], codoD: [66, 176], manoD: [62, 199],
        rodillaI: [84, 88], pieI: [70, 58], rodillaD: [124, 96], pieD: [103, 72] }
    ]
  },

  'tel-bandera': {
    fotogramas: [
      // 1. Desde invertida, separa las telas abriendo las piernas.
      { cabeza: [100, 182], cuello: [100, 164], cadera: [100, 118],
        hombroI: [91, 164], hombroD: [109, 164],
        codoI: [76, 166], manoI: [72, 146], codoD: [124, 166], manoD: [128, 146],
        rodillaI: [84, 84], pieI: [70, 50], rodillaD: [116, 84], pieD: [130, 50],
        aparato: [['linea', [78, 0], [68, 240]], ['linea', [122, 0], [127, 118]], ['linea', [127, 118], [132, 240]]] },
      // 2. Pasa una pierna por fuera de la tela; la tela queda en el pliegue de la cadera.
      { cabeza: [104, 179], cuello: [106, 163], cadera: [118, 118],
        hombroI: [97, 162], hombroD: [115, 164],
        codoI: [82, 166], manoI: [72, 146], codoD: [124, 162], manoD: [121, 146],
        rodillaI: [110, 82], pieI: [102, 46], rodillaD: [146, 100], pieD: [162, 72],
        aparato: [['linea', [78, 0], [68, 240]], ['linea', [122, 0], 'cadera'], ['linea', 'cadera', [132, 240]]] },
      // 3. Extiende la otra pierna en línea y abre el pecho: cuerpo en horizontal.
      { giro: 90,
        cabeza: [56, 102], cuello: [72, 106], cadera: [118, 116],
        hombroI: [74, 97], hombroD: [70, 115],
        codoI: [66, 76], manoI: [76, 56], codoD: [56, 132], manoD: [72, 150],
        rodillaI: [150, 122], pieI: [182, 128], rodillaD: [138, 142], pieD: [120, 166],
        aparato: [['linea', [78, 0], [68, 240]], ['linea', [122, 0], 'cadera'], ['linea', 'cadera', [132, 240]]] },
      // 4. Suelta una mano y abre el brazo para marcar la forma.
      { cabeza: [56, 100], cuello: [72, 106], cadera: [118, 116],
        hombroI: [74, 97], hombroD: [70, 115],
        codoI: [66, 76], manoI: [76, 56], codoD: [52, 120], manoD: [34, 132],
        rodillaI: [150, 122], pieI: [182, 128], rodillaD: [138, 142], pieD: [120, 166],
        aparato: [['linea', [78, 0], [68, 240]], ['linea', [122, 0], 'cadera'], ['linea', 'cadera', [132, 240]]] }
    ]
  },

  'tel-rodadas-cadera': {
    aparato: [['linea', [92, 0], [94, 100]], ['cuerda', [94, 100], [110, 126]], ['linea', [110, 126], [104, 240]],
              ['linea', [108, 0], 'cadera'], ['linea', 'cadera', [96, 240]]],
    fotogramas: [
      // 1. Llave de cadera montada, con la envoltura en el pliegue.
      { cabeza: [100, 182], cuello: [100, 164], cadera: [100, 118],
        hombroI: [91, 164], hombroD: [109, 164],
        codoI: [88, 188], manoI: [86, 210], codoD: [112, 188], manoD: [114, 210],
        rodillaI: [105, 80], pieI: [112, 42], rodillaD: [95, 80], pieD: [88, 42] },
      // 2. Agarra la tela y lleva el peso hacia atrás.
      { giro: -40, centroGiro: 'cadera',
        cabeza: [141, 167], cuello: [130, 153], cadera: [100, 118],
        hombroI: [123, 159], hombroD: [136, 147],
        codoI: [105, 153], manoI: [100, 131], codoD: [133, 129], manoD: [113, 121],
        rodillaI: [73, 91], pieI: [47, 64], rodillaD: [78, 87], pieD: [56, 56] },
      // 3. La cadera gira alrededor de la tela con las piernas juntas.
      { giro: -140, centroGiro: 'cadera',
        cabeza: [100, 54], cuello: [100, 72], cadera: [100, 118],
        hombroI: [91, 72], hombroD: [109, 72],
        codoI: [82, 88], manoI: [92, 108], codoD: [118, 88], manoD: [108, 108],
        rodillaI: [97, 156], pieI: [94, 194], rodillaD: [103, 156], pieD: [106, 194] },
      // 4. Termina la vuelta y recoloca la envoltura.
      { giro: -180, centroGiro: 'cadera',
        cabeza: [100, 182], cuello: [100, 164], cadera: [100, 118],
        hombroI: [91, 164], hombroD: [109, 164],
        codoI: [82, 148], manoI: [92, 128], codoD: [118, 148], manoD: [108, 128],
        rodillaI: [97, 80], pieI: [94, 42], rodillaD: [103, 80], pieD: [106, 42] }
    ]
  },
  'cue-sirena': {
    aparato: [['cuerda', [100, 0], [100, 96]], ['cuerda', [100, 96], [113, 126]], ['linea', [113, 126], [100, 240]],
              ['envoltura', 'pieD']],
    fotogramas: [
      // 1. Desde llave de cadera, engancha el empeine de arriba en la cuerda.
      { cabeza: [100, 182], cuello: [100, 166], cadera: [100, 118],
        hombroI: [91, 166], hombroD: [109, 166],
        codoI: [88, 188], manoI: [86, 210], codoD: [112, 188], manoD: [114, 210],
        rodillaI: [96, 80], pieI: [92, 42], rodillaD: [124, 96], pieD: [101, 72] },
      // 2. Desliza la pierna de abajo hacia delante.
      { cabeza: [88, 180], cuello: [92, 164], cadera: [100, 118],
        hombroI: [84, 161], hombroD: [101, 166],
        codoI: [80, 185], manoI: [76, 207], codoD: [100, 190], manoD: [100, 212],
        rodillaI: [86, 88], pieI: [72, 58], rodillaD: [124, 96], pieD: [101, 72] },
      // 3. Arquea abriendo el pecho: media luna.
      { cabeza: [52, 158], cuello: [66, 146], cadera: [100, 118],
        hombroI: [60, 139], hombroD: [72, 153],
        codoI: [44, 124], manoI: [30, 108], codoD: [66, 176], manoD: [62, 199],
        rodillaI: [84, 88], pieI: [70, 58], rodillaD: [124, 96], pieD: [101, 72] }
    ]
  },

  'cue-banco': {
    // La cuerda baja por detrás, cruza por delante del muslo (o de los muslos
    // al sentarse) y sigue hacia abajo.
    fotogramas: [
      // 1. Desde llave de cadera, pasa la cuerda por detrás del muslo.
      { cabeza: [100, 182], cuello: [100, 166], cadera: [100, 118],
        hombroI: [91, 166], hombroD: [109, 166],
        codoI: [84, 148], manoI: [97, 130], codoD: [114, 146], manoD: [101, 124],
        rodillaI: [97, 80], pieI: [94, 42], rodillaD: [120, 90], pieD: [138, 116],
        aparato: [['linea', [100, 0], [102, 96]], ['cuerda', [102, 96], [118, 100]], ['linea', [118, 100], [100, 240]]] },
      // 2. Sube y siéntate sobre la envoltura.
      { giro: 180, centroGiro: 'cadera',
        cabeza: [100, 58], cuello: [100, 74], cadera: [100, 120],
        hombroI: [91, 74], hombroD: [109, 74],
        codoI: [80, 58], manoI: [81, 40], codoD: [104, 96], manoD: [83, 92],
        rodillaI: [90, 134], pieI: [90, 168], rodillaD: [110, 134], pieD: [110, 168],
        aparato: [['linea', [80, 0], [84, 128]], ['cuerda', [84, 128], [116, 128]], ['linea', [116, 128], [100, 240]]] },
      // 3. Estira una pierna y abre el brazo para marcar la forma.
      { cabeza: [100, 58], cuello: [100, 74], cadera: [100, 120],
        hombroI: [91, 74], hombroD: [109, 74],
        codoI: [80, 58], manoI: [81, 40], codoD: [130, 66], manoD: [152, 60],
        rodillaI: [90, 134], pieI: [90, 168], rodillaD: [132, 124], pieD: [164, 126],
        aparato: [['linea', [80, 0], [84, 128]], ['cuerda', [84, 128], [116, 128]], ['linea', [116, 128], [100, 240]]] }
    ]
  },

  'cue-rodadas-cadera': {
    aparato: [['cuerda', [100, 0], [100, 96]], ['cuerda', [100, 96], [113, 126]], ['linea', [113, 126], [100, 240]]],
    fotogramas: [
      // 1. Llave de cadera, con la cuerda en el pliegue y no en la cintura.
      { cabeza: [100, 182], cuello: [100, 166], cadera: [100, 118],
        hombroI: [91, 166], hombroD: [109, 166],
        codoI: [88, 188], manoI: [86, 210], codoD: [112, 188], manoD: [114, 210],
        rodillaI: [105, 80], pieI: [113, 42], rodillaD: [95, 80], pieD: [87, 42] },
      // 2. Agarra la cuerda y lleva el peso hacia atrás.
      { giro: -40, centroGiro: 'cadera',
        cabeza: [141, 167], cuello: [131, 155], cadera: [100, 118],
        hombroI: [124, 161], hombroD: [138, 149],
        codoI: [107, 154], manoI: [102, 132], codoD: [134, 131], manoD: [114, 122],
        rodillaI: [73, 91], pieI: [47, 64], rodillaD: [78, 87], pieD: [56, 56] },
      // 3. Gira alrededor de la cuerda con las piernas juntas.
      { giro: -140, centroGiro: 'cadera',
        cabeza: [100, 54], cuello: [100, 70], cadera: [100, 118],
        hombroI: [91, 70], hombroD: [109, 70],
        codoI: [82, 86], manoI: [92, 106], codoD: [118, 86], manoD: [108, 106],
        rodillaI: [97, 156], pieI: [94, 194], rodillaD: [103, 156], pieD: [106, 194] },
      // 4. Recoloca la envoltura antes de la siguiente vuelta.
      { giro: -180, centroGiro: 'cadera',
        cabeza: [100, 182], cuello: [100, 166], cadera: [100, 118],
        hombroI: [91, 166], hombroD: [109, 166],
        codoI: [82, 150], manoI: [92, 130], codoD: [118, 150], manoD: [108, 130],
        rodillaI: [97, 80], pieI: [94, 42], rodillaD: [103, 80], pieD: [106, 42] }
    ]
  },

  'cue-lazo-muneca': {
    suelo: true,
    fotogramas: [
      // 1. Haz el lazo en la cuerda y comprueba que no se corre.
      { cabeza: [100, 98], cuello: [100, 112], cadera: [100, 168],
        hombroI: [91, 112], hombroD: [109, 112],
        codoI: [88, 89], manoI: [97, 67], codoD: [112, 89], manoD: [103, 67],
        rodillaI: [97, 201], pieI: [96, 233], rodillaD: [103, 201], pieD: [104, 233],
        aparato: [['cuerda', [100, 0], [100, 240]], ['lazo', [100, 64]]] },
      // 2. Mano en el lazo, ajustado a la muñeca, y agarra la cuerda por encima.
      { cabeza: [100, 98], cuello: [100, 112], cadera: [100, 168],
        hombroI: [91, 112], hombroD: [109, 112],
        codoI: [94, 87], manoI: [100, 62], codoD: [114, 138], manoD: [116, 162],
        rodillaI: [97, 201], pieI: [96, 233], rodillaD: [103, 201], pieD: [104, 233],
        aparato: [['cuerda', [100, 0], [100, 240]], ['lazo', 'manoI']] },
      // 3. Cuelga con el hombro activo, lejos de la oreja.
      { cabeza: [108, 103], cuello: [100, 115], cadera: [102, 167],
        hombroI: [92, 112], hombroD: [108, 116],
        codoI: [94, 87], manoI: [100, 62], codoD: [113, 140], manoD: [114, 164],
        rodillaI: [97, 196], pieI: [100, 224], rodillaD: [106, 196], pieD: [104, 224],
        aparato: [['cuerda', [100, 0], [100, 240]], ['lazo', 'manoI']] },
      // 4. La otra mano en la cuerda para estabilizarte.
      { cabeza: [108, 103], cuello: [100, 115], cadera: [102, 167],
        hombroI: [92, 112], hombroD: [108, 116],
        codoI: [94, 87], manoI: [100, 62], codoD: [118, 128], manoD: [100, 132],
        rodillaI: [97, 196], pieI: [100, 224], rodillaD: [106, 196], pieD: [104, 224],
        aparato: [['cuerda', [100, 0], [100, 240]], ['lazo', 'manoI']] }
    ]
  },
  'tra-subida': {
    // Barra más alta que en la sentada para que quepa la colgada.
    aparato: [['anclaje', [60, 10]], ['anclaje', [140, 10]],
              ['linea', [60, 10], [60, 80]], ['linea', [140, 10], [140, 80]],
              ['barra', [54, 80], [146, 80]]],
    fotogramas: [
      // 1. Colgada de la barra, manos a la anchura de los hombros.
      { cabeza: [100, 108], cuello: [100, 122], cadera: [100, 174],
        hombroI: [91, 122], hombroD: [109, 122],
        codoI: [84, 101], manoI: [91, 80], codoD: [116, 101], manoD: [109, 80],
        rodillaI: [97, 206], pieI: [96, 236], rodillaD: [103, 206], pieD: [104, 236] },
      // 2. Rodillas al pecho y piernas por encima de la barra.
      { giro: 180, centroGiro: 'manoI',
        cabeza: [100, 140], cuello: [100, 126], cadera: [100, 80],
        hombroI: [91, 126], hombroD: [109, 126],
        codoI: [84, 103], manoI: [91, 80], codoD: [116, 103], manoD: [109, 80],
        rodillaI: [82, 98], pieI: [95, 70], rodillaD: [118, 98], pieD: [105, 70] },
      // 3. Rueda la cadera sobre la barra y quédate sentada en apoyo.
      { giro: 180, centroGiro: 'cadera',
        cabeza: [100, 16], cuello: [100, 30], cadera: [100, 80],
        hombroI: [91, 30], hombroD: [109, 30],
        codoI: [90, 55], manoI: [91, 80], codoD: [110, 55], manoD: [109, 80],
        rodillaI: [97, 114], pieI: [97, 150], rodillaD: [103, 114], pieD: [103, 150] }
    ]
  },

  'tra-media-luna': {
    aparato: [['anclaje', [60, 10]], ['anclaje', [140, 10]],
              ['linea', [60, 10], [60, 150]], ['linea', [140, 10], [140, 150]],
              ['barra', [54, 150], [146, 150]]],
    fotogramas: [
      // 1. Desde sentada, pasa una pierna por fuera de la cuerda.
      { cabeza: [108, 78], cuello: [108, 94], cadera: [110, 146],
        hombroI: [99, 94], hombroD: [117, 94],
        codoI: [80, 104], manoI: [61, 100], codoD: [128, 106], manoD: [139, 96],
        rodillaI: [102, 162], pieI: [102, 196], rodillaD: [140, 132], pieD: [158, 158] },
      // 2. Engancha la corva y deja caer el tronco hacia el lado.
      { cabeza: [52, 178], cuello: [66, 168], cadera: [110, 146],
        hombroI: [62, 160], hombroD: [70, 176],
        codoI: [50, 148], manoI: [61, 136], codoD: [72, 198], manoD: [74, 220],
        rodillaI: [126, 170], pieI: [134, 202], rodillaD: [140, 132], pieD: [158, 158] },
      // 3. Estira la pierna libre y abre el pecho.
      { cabeza: [50, 180], cuello: [66, 168], cadera: [110, 146],
        hombroI: [62, 160], hombroD: [70, 176],
        codoI: [44, 150], manoI: [26, 140], codoD: [62, 198], manoD: [54, 220],
        rodillaI: [134, 170], pieI: [158, 194], rodillaD: [140, 132], pieD: [158, 158] }
    ]
  },

  'tra-angel': {
    aparato: [['anclaje', [60, 10]], ['anclaje', [140, 10]],
              ['linea', [60, 10], [60, 150]], ['linea', [140, 10], [140, 150]],
              ['barra', [54, 150], [146, 150]]],
    fotogramas: [
      // 1. Desde sentada, una pierna estirada sobre la barra.
      { cabeza: [84, 78], cuello: [84, 94], cadera: [84, 146],
        hombroI: [75, 94], hombroD: [93, 94],
        codoI: [62, 98], manoI: [61, 118], codoD: [116, 99], manoD: [139, 104],
        rodillaI: [80, 162], pieI: [80, 196], rodillaD: [116, 147], pieD: [146, 148] },
      // 2. Engancha el pie de atrás en la cuerda.
      { cabeza: [84, 78], cuello: [84, 94], cadera: [84, 146],
        hombroI: [75, 94], hombroD: [93, 94],
        codoI: [62, 98], manoI: [61, 118], codoD: [116, 99], manoD: [139, 104],
        rodillaI: [70, 172], pieI: [61, 142], rodillaD: [116, 147], pieD: [146, 148] },
      // 3. Arquea abriendo brazos y pecho.
      { cabeza: [66, 82], cuello: [74, 96], cadera: [84, 146],
        hombroI: [65, 94], hombroD: [83, 98],
        codoI: [48, 82], manoI: [34, 66], codoD: [100, 82], manoD: [114, 64],
        rodillaI: [70, 172], pieI: [61, 142], rodillaD: [116, 147], pieD: [146, 148] }
    ]
  },

  'tra-batidos': {
    aparato: [['anclaje', [60, 10]], ['anclaje', [140, 10]],
              ['linea', [60, 10], [60, 70]], ['linea', [140, 10], [140, 70]],
              ['barra', [54, 70], [146, 70]]],
    fotogramas: [
      // 1. Colgada con agarre activo y hombros encajados.
      { cabeza: [100, 98], cuello: [100, 112], cadera: [100, 164],
        hombroI: [91, 112], hombroD: [109, 112],
        codoI: [88, 91], manoI: [91, 70], codoD: [112, 91], manoD: [109, 70],
        rodillaI: [98, 197], pieI: [98, 229], rodillaD: [102, 197], pieD: [102, 229] },
      // 2. Arquea llevando las piernas hacia atrás.
      { cabeza: [93, 97], cuello: [90, 111], cadera: [77, 161],
        hombroI: [81, 109], hombroD: [99, 113],
        codoI: [83, 87], manoI: [91, 70], codoD: [107, 93], manoD: [109, 70],
        rodillaI: [59, 189], pieI: [43, 217], rodillaD: [62, 191], pieD: [46, 219] },
      // 3. Posición hueca, piernas hacia delante.
      { cabeza: [107, 97], cuello: [110, 111], cadera: [123, 161],
        hombroI: [101, 113], hombroD: [119, 109],
        codoI: [93, 93], manoI: [91, 70], codoD: [117, 87], manoD: [109, 70],
        rodillaI: [141, 189], pieI: [160, 215], rodillaD: [144, 187], pieD: [162, 213] },
      // 4. Frena el balanceo antes de soltar.
      { cabeza: [100, 98], cuello: [100, 112], cadera: [100, 164],
        hombroI: [91, 112], hombroD: [109, 112],
        codoI: [88, 91], manoI: [91, 70], codoD: [112, 91], manoD: [109, 70],
        rodillaI: [98, 197], pieI: [98, 229], rodillaD: [102, 197], pieD: [102, 229] }
    ]
  },

  'str-batidos': {
    aparato: [['anclaje', [100, 10]], ['linea', [100, 10], 'manoI'], ['lazo', 'manoI'],
              ['linea', [100, 10], 'manoD'], ['lazo', 'manoD']],
    fotogramas: [
      // 1. Desde colgada activa, arquea llevando las piernas atrás.
      { cabeza: [83, 106], cuello: [81, 119], cadera: [72, 170],
        hombroI: [72, 118], hombroD: [90, 121],
        codoI: [71, 92], manoI: [72, 68], codoD: [99, 97], manoD: [107, 74],
        rodillaI: [59, 195], pieI: [46, 219], rodillaD: [63, 195], pieD: [52, 222] },
      // 2. Posición hueca, piernas por delante.
      { cabeza: [117, 106], cuello: [119, 119], cadera: [128, 170],
        hombroI: [110, 121], hombroD: [128, 118],
        codoI: [101, 97], manoI: [93, 74], codoD: [129, 92], manoD: [128, 68],
        rodillaI: [140, 194], pieI: [153, 219], rodillaD: [144, 193], pieD: [159, 216] },
      // 3. Encadena el balanceo desde el abdomen, hombros activos.
      { cabeza: [73, 103], cuello: [69, 117], cadera: [55, 166],
        hombroI: [61, 114], hombroD: [78, 119],
        codoI: [63, 89], manoI: [66, 65], codoD: [90, 97], manoD: [100, 75],
        rodillaI: [39, 189], pieI: [23, 212], rodillaD: [43, 191], pieD: [29, 215] },
      // 4. Frena poco a poco hasta quedarte quieta.
      { cabeza: [100, 107], cuello: [100, 121], cadera: [100, 172],
        hombroI: [91, 121], hombroD: [109, 121],
        codoI: [86, 96], manoI: [82, 72], codoD: [114, 96], manoD: [118, 72],
        rodillaI: [98, 200], pieI: [97, 228], rodillaD: [102, 200], pieD: [103, 228] }
    ]
  },

  'tel-angel': {
    // Como en la llave de cadera, pero la tela derecha sube por delante del
    // pecho hasta el hombro.
    aparato: [['linea', [92, 0], [94, 100]], ['cuerda', [94, 100], [110, 126]], ['linea', [110, 126], [104, 240]],
              ['linea', [108, 0], 'cadera'], ['cuerda', 'cadera', 'hombroD'], ['linea', 'hombroD', [96, 240]],
              ['envoltura', 'pieI']],
    fotogramas: [
      // 1. Desde llave de cadera, coloca una tela por delante del hombro.
      { cabeza: [100, 182], cuello: [100, 164], cadera: [100, 118],
        hombroI: [91, 164], hombroD: [109, 164],
        codoI: [88, 188], manoI: [86, 210], codoD: [112, 188], manoD: [114, 210],
        rodillaI: [105, 80], pieI: [112, 42], rodillaD: [95, 80], pieD: [88, 42],
        aparato: [['linea', [92, 0], [94, 100]], ['cuerda', [94, 100], [110, 126]], ['linea', [110, 126], [104, 240]],
                  ['linea', [108, 0], 'cadera'], ['cuerda', 'cadera', 'hombroD'], ['linea', 'hombroD', [96, 240]]] },
      // 2. Engancha la pierna de atrás en la tela y arquea la espalda.
      { giro: -90, centroGiro: 'cadera',
        cabeza: [154, 126], cuello: [140, 136], cadera: [100, 118],
        hombroI: [136, 144], hombroD: [144, 128],
        codoI: [138, 166], manoI: [140, 188], codoD: [152, 150], manoD: [156, 172],
        rodillaI: [78, 92], pieI: [103, 70], rodillaD: [70, 104], pieD: [40, 92] },
      // 3. Estira los brazos hacia atrás abriendo el pecho.
      { cabeza: [154, 124], cuello: [140, 136], cadera: [100, 118],
        hombroI: [136, 144], hombroD: [144, 128],
        codoI: [118, 150], manoI: [98, 156], codoD: [130, 106], manoD: [116, 88],
        rodillaI: [78, 92], pieI: [103, 70], rodillaD: [70, 104], pieD: [40, 92] }
    ]
  },

  'cue-giro-llave-pie': {
    aparato: [['cuerda', [100, 0], [100, 128]], ['cuerda', [100, 128], 'rodillaD'],
              ['cuerda', 'rodillaD', 'pieD'], ['envoltura', 'pieD'], ['cuerda', 'pieD', [100, 240]]],
    fotogramas: [
      // 1. De pie en la llave de pie, comprobando la vuelta.
      { cabeza: [100, 44], cuello: [100, 58], cadera: [100, 112],
        hombroI: [91, 58], hombroD: [109, 58],
        codoI: [82, 76], manoI: [100, 80], codoD: [118, 70], manoD: [100, 66],
        rodillaI: [100, 144], pieI: [102, 174], rodillaD: [107, 144], pieD: [106, 176] },
      // 2. Las dos manos en la cuerda y el cuerpo pegado a ella.
      { cabeza: [100, 44], cuello: [100, 58], cadera: [100, 112],
        hombroI: [91, 58], hombroD: [109, 58],
        codoI: [90, 80], manoI: [100, 70], codoD: [110, 84], manoD: [100, 82],
        rodillaI: [98, 144], pieI: [101, 174], rodillaD: [107, 144], pieD: [106, 176] },
      // 3. Girando: cuerpo compacto (de perfil a mitad de vuelta).
      { cabeza: [100, 44], cuello: [100, 58], cadera: [100, 112],
        hombroI: [98, 58], hombroD: [102, 58],
        codoI: [94, 80], manoI: [100, 70], codoD: [106, 82], manoD: [100, 82],
        rodillaI: [101, 144], pieI: [102, 174], rodillaD: [104, 144], pieD: [106, 176] },
      // 4. Parada, de frente, con la mirada fija en un punto.
      { cabeza: [100, 44], cuello: [100, 58], cadera: [100, 112],
        hombroI: [91, 58], hombroD: [109, 58],
        codoI: [82, 76], manoI: [100, 80], codoD: [118, 70], manoD: [100, 66],
        rodillaI: [100, 144], pieI: [102, 174], rodillaD: [107, 144], pieD: [106, 176] }
    ]
  },

  'cue-plancha': {
    // La cuerda baja por detrás hasta el hombro derecho y sale por debajo de la axila.
    aparato: [['linea', [100, 0], 'hombroD'], ['cuerda', 'hombroD', [100, 240]]],
    fotogramas: [
      // 1. Invertida, con la cuerda por detrás del hombro y bajo la axila.
      { cabeza: [92, 182], cuello: [92, 166], cadera: [92, 118],
        hombroI: [83, 166], hombroD: [101, 166],
        codoI: [82, 148], manoI: [99, 134], codoD: [112, 152], manoD: [101, 136],
        rodillaI: [89, 79], pieI: [85, 40], rodillaD: [95, 79], pieD: [99, 40] },
      // 2. Bloquea con el dorsal, brazo pegado al cuerpo; la otra mano, libre.
      { cabeza: [92, 182], cuello: [92, 166], cadera: [92, 118],
        hombroI: [83, 166], hombroD: [101, 166],
        codoI: [80, 188], manoI: [76, 210], codoD: [104, 142], manoD: [100, 120],
        rodillaI: [89, 79], pieI: [85, 40], rodillaD: [95, 79], pieD: [99, 40] },
      // 3. Estira las piernas fuera del eje sin perder el bloqueo.
      { giro: -38, centroGiro: 'hombroD',
        cabeza: [104, 184], cuello: [94, 172], cadera: [64, 134],
        hombroI: [87, 177], hombroD: [101, 166],
        codoI: [86, 199], manoI: [85, 221], codoD: [89, 145], manoD: [72, 130],
        rodillaI: [38, 105], pieI: [11, 77], rodillaD: [43, 101], pieD: [22, 68] }
    ]
  },

  'tel-trepada-rusa': {
    suelo: true,
    // Las dos telas juntas: una sola franja que cruza el empeine y queda pisada.
    fotogramas: [
      // 1. Las dos telas juntas, agarradas por encima de la cabeza.
      { cabeza: [100, 98], cuello: [100, 112], cadera: [100, 168],
        hombroI: [91, 112], hombroD: [109, 112],
        codoI: [84, 92], manoI: [100, 74], codoD: [116, 82], manoD: [100, 58],
        rodillaI: [97, 201], pieI: [96, 233], rodillaD: [103, 201], pieD: [104, 233],
        aparato: [['cuerda', [100, 0], [100, 138]], ['cuerda', [100, 138], [100, 180]], ['cuerda', [100, 180], [100, 200]],
                  ['cuerda', [100, 200], [100, 220]], ['cuerda', [100, 220], [100, 240]]] },
      // 2. Cruza la tela por delante del empeine y písala con el otro pie.
      { cabeza: [100, 104], cuello: [100, 118], cadera: [100, 164],
        hombroI: [91, 118], hombroD: [109, 118],
        codoI: [86, 96], manoI: [100, 74], codoD: [114, 86], manoD: [100, 58],
        rodillaI: [90, 146], pieI: [102, 170], rodillaD: [114, 146], pieD: [106, 174],
        aparato: [['cuerda', [100, 0], [100, 138]], ['cuerda', [100, 138], 'rodillaD'], ['cuerda', 'rodillaD', 'pieD'],
                  ['cuerda', 'pieD', 'pieI'], ['cuerda', 'pieI', [100, 240]]] },
      // 3. De pie sobre la pisada, subiendo las manos.
      { cabeza: [100, 44], cuello: [100, 58], cadera: [100, 112],
        hombroI: [91, 58], hombroD: [109, 58],
        codoI: [84, 38], manoI: [100, 22], codoD: [116, 28], manoD: [100, 8],
        rodillaI: [100, 144], pieI: [102, 174], rodillaD: [107, 144], pieD: [106, 176],
        aparato: [['cuerda', [100, 0], [100, 128]], ['cuerda', [100, 128], 'rodillaD'], ['cuerda', 'rodillaD', 'pieD'],
                  ['cuerda', 'pieD', 'pieI'], ['cuerda', 'pieI', [100, 240]]] },
      // 4. Nuevo enganche, un escalón más arriba.
      { cabeza: [100, 54], cuello: [100, 68], cadera: [100, 114],
        hombroI: [91, 68], hombroD: [109, 68],
        codoI: [86, 46], manoI: [100, 24], codoD: [114, 36], manoD: [100, 8],
        rodillaI: [90, 96], pieI: [102, 120], rodillaD: [114, 96], pieD: [106, 124],
        aparato: [['cuerda', [100, 0], [100, 88]], ['cuerda', [100, 88], 'rodillaD'], ['cuerda', 'rodillaD', 'pieD'],
                  ['cuerda', 'pieD', 'pieI'], ['cuerda', 'pieI', [100, 240]]] }
    ]
  },

  'tel-arabesque': {
    fotogramas: [
      // 1. En doble llave de pie, agarra la tela por encima.
      { cabeza: [100, 52], cuello: [100, 66], cadera: [100, 128],
        hombroI: [91, 66], hombroD: [109, 66],
        codoI: [86, 43], manoI: [88, 20], codoD: [114, 43], manoD: [112, 20],
        rodillaI: [97, 166], pieI: [94, 204], rodillaD: [103, 166], pieD: [106, 204],
        aparato: [['linea', [80, 0], 'pieI'], ['envoltura', 'pieI'], ['linea', 'pieI', [90, 238]],
                  ['linea', [120, 0], 'pieD'], ['envoltura', 'pieD'], ['linea', 'pieD', [110, 238]]] },
      // 2. Saca un pie de su llave y lleva la pierna atrás, cadera cerrada.
      { cabeza: [98, 52], cuello: [98, 66], cadera: [100, 128],
        hombroI: [89, 66], hombroD: [107, 66],
        codoI: [84, 43], manoI: [86, 20], codoD: [116, 43], manoD: [120, 22],
        rodillaI: [97, 166], pieI: [94, 204], rodillaD: [131, 140], pieD: [162, 152],
        aparato: [['linea', [80, 0], 'pieI'], ['envoltura', 'pieI'], ['linea', 'pieI', [90, 238]],
                  ['linea', [120, 0], [124, 140]], ['linea', [124, 140], [126, 238]]] },
      // 3. Abre el pecho y estira los brazos para alargar la línea.
      { cabeza: [92, 54], cuello: [95, 68], cadera: [100, 128],
        hombroI: [86, 67], hombroD: [104, 69],
        codoI: [82, 44], manoI: [84, 20], codoD: [126, 60], manoD: [148, 50],
        rodillaI: [97, 166], pieI: [94, 204], rodillaD: [131, 138], pieD: [163, 146],
        aparato: [['linea', [80, 0], 'pieI'], ['envoltura', 'pieI'], ['linea', 'pieI', [90, 238]],
                  ['linea', [120, 0], [124, 140]], ['linea', [124, 140], [126, 238]]] }
    ]
  },

  'tel-cruz-espalda': {
    // Cada tela baja por un lado, pasa por su muslo y cruza por detrás de la espalda.
    fotogramas: [
      // 1. Invertida con las telas separadas, pasadas por detrás de la espalda.
      { cabeza: [100, 182], cuello: [100, 164], cadera: [100, 118],
        hombroI: [91, 164], hombroD: [109, 164],
        codoI: [80, 150], manoI: [84, 128], codoD: [120, 150], manoD: [116, 128],
        rodillaI: [97, 80], pieI: [94, 42], rodillaD: [103, 80], pieD: [106, 42],
        aparato: [['linea', [78, 0], [76, 60]], ['linea', [76, 60], 'hombroD'], ['linea', 'hombroD', [110, 240]],
                  ['linea', [122, 0], [124, 60]], ['linea', [124, 60], 'hombroI'], ['linea', 'hombroI', [90, 240]]] },
      // 2. Envuelve cada tela en un muslo, de dentro a fuera.
      { cabeza: [100, 182], cuello: [100, 164], cadera: [100, 118],
        hombroI: [91, 164], hombroD: [109, 164],
        codoI: [80, 150], manoI: [84, 128], codoD: [120, 150], manoD: [116, 128],
        rodillaI: [92, 82], pieI: [86, 44], rodillaD: [108, 82], pieD: [114, 44],
        aparato: [['linea', [78, 0], 'rodillaI'], ['envoltura', 'rodillaI'], ['linea', 'rodillaI', 'hombroD'], ['linea', 'hombroD', [110, 240]],
                  ['linea', [122, 0], 'rodillaD'], ['envoltura', 'rodillaD'], ['linea', 'rodillaD', 'hombroI'], ['linea', 'hombroI', [90, 240]]] },
      // 3. Abre en straddle y suelta las manos con control.
      { cabeza: [100, 182], cuello: [100, 164], cadera: [100, 118],
        hombroI: [91, 164], hombroD: [109, 164],
        codoI: [88, 188], manoI: [86, 210], codoD: [112, 188], manoD: [114, 210],
        rodillaI: [80, 92], pieI: [56, 66], rodillaD: [120, 92], pieD: [144, 66],
        aparato: [['linea', [78, 0], 'rodillaI'], ['envoltura', 'rodillaI'], ['linea', 'rodillaI', 'hombroD'], ['linea', 'hombroD', [110, 240]],
                  ['linea', [122, 0], 'rodillaD'], ['envoltura', 'rodillaD'], ['linea', 'rodillaD', 'hombroI'], ['linea', 'hombroI', [90, 240]]] }
    ]
  },

  'cue-crucifijo': {
    // La cuerda baja a una mano, sube por ese brazo, cruza la espalda, baja por
    // el otro brazo y cuelga desde la otra mano.
    fotogramas: [
      // 1. La cuerda envuelta en un brazo hasta la axila.
      { cabeza: [100, 90], cuello: [100, 104], cadera: [100, 156],
        hombroI: [91, 104], hombroD: [109, 104],
        codoI: [72, 90], manoI: [60, 70], codoD: [114, 80], manoD: [104, 58],
        rodillaI: [97, 189], pieI: [96, 221], rodillaD: [103, 189], pieD: [104, 221],
        aparato: [['cuerda', [100, 0], 'manoI'], ['cuerda', 'manoI', 'codoI'], ['cuerda', 'codoI', 'hombroI'],
                  ['linea', 'hombroI', 'hombroD'], ['cuerda', 'hombroD', 'codoD'], ['cuerda', 'codoD', 'manoD'],
                  ['linea', 'manoD', [104, 240]]] },
      // 2. También en el otro brazo, con el pecho alto.
      { cabeza: [100, 84], cuello: [100, 98], cadera: [100, 150],
        hombroI: [91, 98], hombroD: [109, 98],
        codoI: [72, 84], manoI: [54, 70], codoD: [128, 84], manoD: [146, 70],
        rodillaI: [97, 183], pieI: [96, 215], rodillaD: [103, 183], pieD: [104, 215],
        aparato: [['cuerda', [100, 0], 'manoI'], ['cuerda', 'manoI', 'codoI'], ['cuerda', 'codoI', 'hombroI'],
                  ['linea', 'hombroI', 'hombroD'], ['cuerda', 'hombroD', 'codoD'], ['cuerda', 'codoD', 'manoD'],
                  ['linea', 'manoD', [146, 240]]] },
      // 3. Brazos abiertos en cruz, escápulas activas.
      { cabeza: [100, 76], cuello: [100, 90], cadera: [100, 142],
        hombroI: [91, 90], hombroD: [109, 90],
        codoI: [66, 90], manoI: [42, 90], codoD: [134, 90], manoD: [158, 90],
        rodillaI: [97, 175], pieI: [96, 207], rodillaD: [103, 175], pieD: [104, 207],
        aparato: [['cuerda', [100, 0], 'manoI'], ['cuerda', 'manoI', 'codoI'], ['cuerda', 'codoI', 'hombroI'],
                  ['linea', 'hombroI', 'hombroD'], ['cuerda', 'hombroD', 'codoD'], ['cuerda', 'codoD', 'manoD'],
                  ['linea', 'manoD', [158, 240]]] }
    ]
  },

  'cue-piruetas': {
    aparato: [['cuerda', [100, 0], [100, 240]], ['lazo', 'manoI']],
    fotogramas: [
      // 1. Desde el lazo, el cuerpo pegado a la cuerda y en línea con el brazo.
      { cabeza: [108, 103], cuello: [100, 115], cadera: [102, 168],
        hombroI: [92, 112], hombroD: [108, 116],
        codoI: [94, 87], manoI: [100, 62], codoD: [113, 140], manoD: [114, 164],
        rodillaI: [100, 199], pieI: [100, 229], rodillaD: [104, 199], pieD: [104, 229] },
      // 2. Impulso de cadera: empieza el giro.
      { cabeza: [104, 102], cuello: [100, 115], cadera: [102, 168],
        hombroI: [96, 113], hombroD: [104, 116],
        codoI: [96, 88], manoI: [100, 62], codoD: [114, 136], manoD: [122, 156],
        rodillaI: [100, 199], pieI: [100, 229], rodillaD: [104, 199], pieD: [104, 229] },
      // 3. Cuerpo cerrado para girar más rápido (de perfil a mitad de vuelta).
      { cabeza: [103, 101], cuello: [100, 115], cadera: [102, 168],
        hombroI: [99, 113], hombroD: [101, 114],
        codoI: [99, 88], manoI: [100, 62], codoD: [103, 140], manoD: [103, 164],
        rodillaI: [101, 199], pieI: [101, 229], rodillaD: [103, 199], pieD: [103, 229] },
      // 4. Abre el cuerpo y frena del todo.
      { cabeza: [108, 103], cuello: [100, 115], cadera: [102, 168],
        hombroI: [92, 112], hombroD: [108, 116],
        codoI: [94, 87], manoI: [100, 62], codoD: [120, 134], manoD: [132, 152],
        rodillaI: [98, 199], pieI: [96, 229], rodillaD: [106, 199], pieD: [108, 229] }
    ]
  },

  'tra-amazona': {
    aparato: [['anclaje', [60, 10]], ['anclaje', [140, 10]],
              ['linea', [60, 10], [60, 150]], ['linea', [140, 10], [140, 150]],
              ['barra', [54, 150], [146, 150]]],
    fotogramas: [
      // 1. Desde sentada, apoya una rodilla sobre la barra.
      { cabeza: [100, 60], cuello: [100, 76], cadera: [100, 128],
        hombroI: [91, 76], hombroD: [109, 76],
        codoI: [76, 86], manoI: [61, 88], codoD: [124, 86], manoD: [139, 88],
        rodillaI: [92, 150], pieI: [88, 158], rodillaD: [106, 161], pieD: [106, 195] },
      // 2. Sube el cuerpo agarrada a las cuerdas hasta quedar erguida.
      { cabeza: [100, 48], cuello: [100, 64], cadera: [100, 116],
        hombroI: [91, 64], hombroD: [109, 64],
        codoI: [76, 70], manoI: [61, 70], codoD: [124, 70], manoD: [139, 70],
        rodillaI: [92, 150], pieI: [88, 158], rodillaD: [106, 150], pieD: [108, 184] },
      // 3. Estira la pierna libre hacia atrás.
      { cabeza: [99, 47], cuello: [100, 64], cadera: [100, 116],
        hombroI: [91, 64], hombroD: [109, 64],
        codoI: [76, 70], manoI: [61, 70], codoD: [124, 70], manoD: [139, 70],
        rodillaI: [92, 150], pieI: [88, 158], rodillaD: [124, 140], pieD: [148, 164] }
    ]
  },

  'tra-molinillo': {
    aparato: [['anclaje', [60, 10]], ['anclaje', [140, 10]],
              ['linea', [60, 10], [60, 150]], ['linea', [140, 10], [140, 150]],
              ['barra', [54, 150], [146, 150]]],
    fotogramas: [
      // 1. A horcajadas: una pierna por delante de la barra y otra por detrás.
      { cabeza: [100, 80], cuello: [100, 96], cadera: [100, 148],
        hombroI: [91, 96], hombroD: [109, 96],
        codoI: [84, 122], manoI: [88, 148], codoD: [116, 122], manoD: [112, 148],
        rodillaI: [80, 174], pieI: [68, 204], rodillaD: [120, 174], pieD: [132, 204] },
      // 2. Agarrada, deja caer el peso hacia atrás.
      { giro: 70, centroGiro: 'cadera',
        cabeza: [164, 125], cuello: [149, 130], cadera: [100, 148],
        hombroI: [146, 122], hombroD: [152, 139],
        codoI: [119, 124], manoI: [96, 137], codoD: [130, 154], manoD: [104, 159],
        rodillaI: [69, 138], pieI: [36, 137], rodillaD: [82, 176], pieD: [58, 197] },
      // 3. Gira alrededor de la barra con las piernas en tijera, hasta arriba.
      { giro: 290, centroGiro: 'cadera',
        cabeza: [100, 80], cuello: [100, 96], cadera: [100, 148],
        hombroI: [91, 96], hombroD: [109, 96],
        codoI: [84, 122], manoI: [88, 148], codoD: [116, 122], manoD: [112, 148],
        rodillaI: [80, 174], pieI: [68, 204], rodillaD: [120, 174], pieD: [132, 204] }
    ]
  },

  'tra-caida-espalda': {
    aparato: [['anclaje', [60, 10]], ['anclaje', [140, 10]],
              ['linea', [60, 10], [60, 110]], ['linea', [140, 10], [140, 110]],
              ['barra', [54, 110], [146, 110]]],
    fotogramas: [
      // 1. Sentada, con las corvas enganchadas y las manos en las cuerdas.
      { cabeza: [100, 40], cuello: [100, 56], cadera: [100, 108],
        hombroI: [91, 56], hombroD: [109, 56],
        codoI: [78, 76], manoI: [61, 68], codoD: [122, 76], manoD: [139, 68],
        rodillaI: [92, 126], pieI: [92, 170], rodillaD: [108, 126], pieD: [108, 170] },
      // 2. Deja caer el tronco hacia atrás; el impulso lo lleva más allá.
      { giro: 208,
        cabeza: [58, 189], cuello: [65, 175], cadera: [90, 129],
        hombroI: [57, 171], hombroD: [73, 180],
        codoI: [46, 190], manoI: [34, 209], codoD: [64, 199], manoD: [55, 220],
        rodillaI: [89, 104], pieI: [98, 84], rodillaD: [111, 116], pieD: [123, 97] },
      // 3. Frena con las piernas y el abdomen: colgada quieta.
      { giro: -28,
        cabeza: [100, 200], cuello: [100, 184], cadera: [100, 132],
        hombroI: [91, 184], hombroD: [109, 184],
        codoI: [90, 206], manoI: [88, 228], codoD: [110, 206], manoD: [112, 228],
        rodillaI: [88, 110], pieI: [86, 88], rodillaD: [112, 110], pieD: [114, 88] }
    ]
  },

  'str-meathook': {
    aparato: [['anclaje', [100, 10]], ['linea', [100, 10], 'manoI'], ['lazo', 'manoI'],
              ['linea', [100, 10], 'manoD'], ['lazo', 'manoD']],
    fotogramas: [
      // 1. Invertida, brazos pegados al cuerpo y dorsal activo.
      { cabeza: [100, 192], cuello: [100, 178], cadera: [100, 130],
        hombroI: [91, 178], hombroD: [109, 178],
        codoI: [90, 154], manoI: [90, 132], codoD: [110, 154], manoD: [110, 132],
        rodillaI: [97, 90], pieI: [94, 50], rodillaD: [103, 90], pieD: [106, 50] },
      // 2. Piernas juntas y estiradas hacia un lado, fuera del eje.
      { giro: -38, centroGiro: 'cuello',
        cabeza: [109, 189], cuello: [100, 178], cadera: [70, 140],
        hombroI: [93, 184], hombroD: [107, 172],
        codoI: [77, 165], manoI: [64, 148], codoD: [93, 153], manoD: [80, 136],
        rodillaI: [43, 111], pieI: [16, 81], rodillaD: [48, 107], pieD: [26, 73] },
      // 3. Sujeta la línea sin que caiga la cadera.
      { cabeza: [109, 189], cuello: [100, 178], cadera: [70, 140],
        hombroI: [93, 184], hombroD: [107, 172],
        codoI: [77, 165], manoI: [64, 148], codoD: [93, 153], manoD: [80, 136],
        rodillaI: [43, 111], pieI: [16, 81], rodillaD: [48, 107], pieD: [26, 73] },
      // 4. Vuelve a la invertida por el mismo camino.
      { giro: 38, centroGiro: 'cuello',
        cabeza: [100, 192], cuello: [100, 178], cadera: [100, 130],
        hombroI: [91, 178], hombroD: [109, 178],
        codoI: [90, 154], manoI: [90, 132], codoD: [110, 154], manoD: [110, 132],
        rodillaI: [97, 90], pieI: [94, 50], rodillaD: [103, 90], pieD: [106, 50] }
    ]
  },

  'str-front-lever': {
    aparato: [['anclaje', [100, 10]], ['linea', [100, 10], 'manoI'], ['lazo', 'manoI'],
              ['linea', [100, 10], 'manoD'], ['lazo', 'manoD']],
    fotogramas: [
      // 1. Desde invertida con el cuerpo recto, empieza a bajar boca arriba.
      { cabeza: [130, 183], cuello: [122, 171], cadera: [94, 132],
        hombroI: [114, 176], hombroD: [129, 166],
        codoI: [100, 157], manoI: [86, 138], codoD: [116, 146], manoD: [102, 126],
        rodillaI: [70, 100], pieI: [46, 68], rodillaD: [73, 98], pieD: [51, 65] },
      // 2. Empuja las correas hacia la cadera con los brazos estirados.
      { giro: -30,
        cabeza: [147, 162], cuello: [134, 156], cadera: [91, 136],
        hombroI: [131, 164], hombroD: [138, 148],
        codoI: [108, 155], manoI: [87, 145], codoD: [117, 137], manoD: [95, 127],
        rodillaI: [54, 121], pieI: [17, 105], rodillaD: [56, 117], pieD: [20, 99] },
      // 3. Cuerpo horizontal, glúteo y abdomen apretados.
      { giro: -25,
        cabeza: [160, 140], cuello: [146, 140], cadera: [98, 140],
        hombroI: [146, 149], hombroD: [146, 131],
        codoI: [122, 150], manoI: [98, 150], codoD: [122, 130], manoD: [98, 130],
        rodillaI: [58, 142], pieI: [18, 143], rodillaD: [58, 138], pieD: [18, 137] }
    ]
  },

  'str-piruetas': {
    fotogramas: [
      // 1. Colgada a un brazo, con el cuerpo alineado bajo el agarre.
      { cabeza: [93, 110], cuello: [85, 123], cadera: [84, 174],
        hombroI: [77, 121], hombroD: [93, 125],
        codoI: [78, 97], manoI: [82, 72], codoD: [96, 150], manoD: [94, 174],
        rodillaI: [82, 202], pieI: [82, 230], rodillaD: [87, 202], pieD: [87, 230],
        aparato: [['anclaje', [100, 10]], ['linea', [100, 10], 'manoI'], ['lazo', 'manoI'],
                  ['linea', [100, 10], [118, 63]], ['lazo', [118, 72]]] },
      // 2. Impulso de cadera para empezar a girar.
      { cabeza: [88, 108], cuello: [85, 123], cadera: [85, 174],
        hombroI: [80, 121], hombroD: [90, 124],
        codoI: [80, 97], manoI: [82, 72], codoD: [100, 146], manoD: [108, 166],
        rodillaI: [83, 202], pieI: [83, 230], rodillaD: [88, 202], pieD: [88, 230],
        aparato: [['anclaje', [100, 10]], ['linea', [100, 10], 'manoI'], ['lazo', 'manoI'],
                  ['linea', [100, 10], [118, 63]], ['lazo', [118, 72]]] },
      // 3. Cuerpo cerrado para girar más rápido (de perfil a mitad de vuelta).
      { cabeza: [86, 108], cuello: [85, 122], cadera: [85, 174],
        hombroI: [83, 121], hombroD: [87, 122],
        codoI: [82, 97], manoI: [82, 72], codoD: [88, 148], manoD: [88, 172],
        rodillaI: [84, 202], pieI: [84, 230], rodillaD: [86, 202], pieD: [86, 230],
        aparato: [['anclaje', [100, 10]], ['linea', [100, 10], 'manoI'], ['lazo', 'manoI'],
                  ['linea', [100, 10], [118, 63]], ['lazo', [118, 72]]] },
      // 4. Frena y vuelve a agarrar la segunda correa.
      { cabeza: [100, 107], cuello: [100, 121], cadera: [100, 172],
        hombroI: [91, 121], hombroD: [109, 121],
        codoI: [86, 96], manoI: [82, 72], codoD: [114, 96], manoD: [118, 72],
        rodillaI: [98, 200], pieI: [97, 228], rodillaD: [102, 200], pieD: [103, 228],
        aparato: [['anclaje', [100, 10]], ['linea', [100, 10], 'manoI'], ['lazo', 'manoI'],
                  ['linea', [100, 10], 'manoD'], ['lazo', 'manoD']] }
    ]
  },

  'tel-caida-estrella': {
    // Las telas se juntan en la envoltura de la cadera y la siguen al caer.
    aparato: [['linea', [96, 0], 'cadera'], ['linea', [104, 0], 'cadera'], ['envoltura', 'cadera'],
              ['linea', 'cadera', [96, 240]], ['linea', 'cadera', [104, 240]]],
    fotogramas: [
      // 1. Envoltura completa montada y verificada.
      { cabeza: [100, 182], cuello: [100, 164], cadera: [100, 118],
        hombroI: [91, 164], hombroD: [109, 164],
        codoI: [88, 188], manoI: [86, 210], codoD: [112, 188], manoD: [114, 210],
        rodillaI: [105, 80], pieI: [112, 42], rodillaD: [95, 80], pieD: [88, 42] },
      // 2. Sube a la altura de trabajo con la forma cerrada.
      { giro: 180,
        cabeza: [100, 40], cuello: [100, 54], cadera: [100, 100],
        hombroI: [91, 54], hombroD: [109, 54],
        codoI: [88, 32], manoI: [96, 12], codoD: [112, 32], manoD: [104, 12],
        rodillaI: [84, 84], pieI: [92, 110], rodillaD: [116, 84], pieD: [108, 110] },
      // 3. Abre en estrella: la envoltura se suelta y el cuerpo rueda hacia abajo.
      { giro: -90,
        cabeza: [38, 130], cuello: [54, 130], cadera: [100, 130],
        hombroI: [54, 139], hombroD: [54, 121],
        codoI: [40, 160], manoI: [26, 180], codoD: [40, 100], manoD: [26, 80],
        rodillaI: [128, 148], pieI: [156, 166], rodillaD: [128, 112], pieD: [156, 94] },
      // 4. Recibe la caída más abajo, con el cuerpo tenso y la estrella marcada.
      { giro: -90,
        cabeza: [100, 212], cuello: [100, 196], cadera: [100, 150],
        hombroI: [109, 196], hombroD: [91, 196],
        codoI: [120, 212], manoI: [136, 226], codoD: [80, 212], manoD: [64, 226],
        rodillaI: [114, 116], pieI: [128, 82], rodillaD: [86, 116], pieD: [72, 82] }
    ]
  },

  'tel-caida-cruz': {
    aparato: [['linea', [78, 0], 'rodillaI'], ['envoltura', 'rodillaI'], ['linea', 'rodillaI', 'hombroD'], ['linea', 'hombroD', [110, 240]],
              ['linea', [122, 0], 'rodillaD'], ['envoltura', 'rodillaD'], ['linea', 'rodillaD', 'hombroI'], ['linea', 'hombroI', [90, 240]]],
    fotogramas: [
      // 1. Cruz de espalda montada, revisando las dos envolturas.
      { cabeza: [100, 182], cuello: [100, 164], cadera: [100, 118],
        hombroI: [91, 164], hombroD: [109, 164],
        codoI: [88, 188], manoI: [86, 210], codoD: [112, 188], manoD: [114, 210],
        rodillaI: [80, 92], pieI: [56, 66], rodillaD: [120, 92], pieD: [144, 66] },
      // 2. Compacta y sube a la altura elegida.
      { giro: 180,
        cabeza: [100, 36], cuello: [100, 50], cadera: [100, 96],
        hombroI: [91, 50], hombroD: [109, 50],
        codoI: [86, 30], manoI: [90, 8], codoD: [114, 30], manoD: [110, 8],
        rodillaI: [84, 80], pieI: [92, 106], rodillaD: [116, 80], pieD: [108, 106] },
      // 3. Abre las piernas para soltar y frena en straddle, más abajo.
      { giro: 180,
        cabeza: [100, 212], cuello: [100, 196], cadera: [100, 150],
        hombroI: [91, 196], hombroD: [109, 196],
        codoI: [84, 212], manoI: [72, 228], codoD: [116, 212], manoD: [128, 228],
        rodillaI: [80, 124], pieI: [56, 98], rodillaD: [120, 124], pieD: [144, 98] }
    ]
  },

  'tel-caida-back-balance': {
    aparato: [['linea', [96, 0], 'cadera'], ['linea', [104, 0], 'cadera'], ['envoltura', 'cadera'],
              ['linea', 'cadera', [96, 240]], ['linea', 'cadera', [104, 240]]],
    fotogramas: [
      // 1. La tela en la zona lumbar: equilibrio de espaldas.
      { cabeza: [42, 110], cuello: [58, 112], cadera: [104, 118],
        hombroI: [60, 104], hombroD: [56, 120],
        codoI: [70, 84], manoI: [90, 74], codoD: [66, 98], manoD: [88, 82],
        rodillaI: [138, 116], pieI: [172, 114], rodillaD: [138, 122], pieD: [172, 122] },
      // 2. Revisa la envoltura antes de soltar.
      { cabeza: [44, 106], cuello: [58, 112], cadera: [104, 118],
        hombroI: [60, 104], hombroD: [56, 120],
        codoI: [70, 84], manoI: [90, 74], codoD: [66, 98], manoD: [88, 82],
        rodillaI: [138, 116], pieI: [172, 114], rodillaD: [138, 122], pieD: [172, 122] },
      // 3. Suelta las manos y cae hacia atrás con el cuerpo tenso.
      { giro: -45,
        cabeza: [55, 172], cuello: [67, 162], cadera: [104, 134],
        hombroI: [63, 155], hombroD: [71, 169],
        codoI: [43, 155], manoI: [22, 151], codoD: [67, 185], manoD: [71, 206],
        rodillaI: [127, 109], pieI: [149, 83], rodillaD: [131, 113], pieD: [155, 89] },
      // 4. Recibe la caída cabeza abajo, abdomen y piernas activos.
      { giro: -45,
        cabeza: [104, 212], cuello: [104, 196], cadera: [104, 150],
        hombroI: [95, 196], hombroD: [113, 196],
        codoI: [86, 212], manoI: [76, 228], codoD: [122, 212], manoD: [132, 228],
        rodillaI: [102, 112], pieI: [100, 74], rodillaD: [106, 112], pieD: [108, 74] }
    ]
  },

  'tel-slack-drop': {
    // La tela izquierda deja un tramo flojo que cuelga en lazo; al caer se tensa.
    fotogramas: [
      // 1. Envoltura montada y tramo de tela floja preparado.
      { cabeza: [100, 174], cuello: [100, 156], cadera: [100, 110],
        hombroI: [91, 156], hombroD: [109, 156],
        codoI: [88, 180], manoI: [86, 202], codoD: [112, 180], manoD: [114, 202],
        rodillaI: [105, 72], pieI: [112, 34], rodillaD: [95, 72], pieD: [88, 34],
        aparato: [['linea', [96, 0], [78, 90]], ['linea', [78, 90], [66, 190]], ['linea', [66, 190], 'cadera'],
                  ['linea', [104, 0], 'cadera'], ['envoltura', 'cadera'], ['linea', 'cadera', [100, 240]]] },
      // 2. Comprueba la longitud de la tela floja.
      { cabeza: [100, 174], cuello: [100, 156], cadera: [100, 110],
        hombroI: [91, 156], hombroD: [109, 156],
        codoI: [76, 176], manoI: [68, 196], codoD: [112, 180], manoD: [114, 202],
        rodillaI: [105, 72], pieI: [112, 34], rodillaD: [95, 72], pieD: [88, 34],
        aparato: [['linea', [96, 0], [78, 90]], ['linea', [78, 90], 'manoI'], ['linea', 'manoI', 'cadera'],
                  ['linea', [104, 0], 'cadera'], ['envoltura', 'cadera'], ['linea', 'cadera', [100, 240]]] },
      // 3. Suelta con el cuerpo tenso: cae hasta que la tela floja se acaba.
      { cabeza: [100, 210], cuello: [100, 192], cadera: [100, 146],
        hombroI: [91, 192], hombroD: [109, 192],
        codoI: [88, 170], manoI: [90, 148], codoD: [112, 170], manoD: [110, 148],
        rodillaI: [98, 108], pieI: [96, 70], rodillaD: [102, 108], pieD: [104, 70],
        aparato: [['linea', [96, 0], [97, 47]], ['linea', [97, 47], [99, 93]], ['linea', [99, 93], 'cadera'],
                  ['linea', [104, 0], 'cadera'], ['envoltura', 'cadera'], ['linea', 'cadera', [100, 240]]] },
      // 4. Recibe el tirón con el abdomen y los hombros activos.
      { cabeza: [100, 204], cuello: [100, 186], cadera: [100, 140],
        hombroI: [91, 186], hombroD: [109, 186],
        codoI: [76, 200], manoI: [62, 212], codoD: [124, 200], manoD: [138, 212],
        rodillaI: [97, 102], pieI: [93, 64], rodillaD: [103, 102], pieD: [107, 64],
        aparato: [['linea', [96, 0], [97, 45]], ['linea', [97, 45], [99, 90]], ['linea', [99, 90], 'cadera'],
                  ['linea', [104, 0], 'cadera'], ['envoltura', 'cadera'], ['linea', 'cadera', [100, 240]]] }
    ]
  },

  'cue-caida-sirena': {
    fotogramas: [
      // 1. Envoltura de sirena montada y revisada.
      { cabeza: [52, 158], cuello: [66, 146], cadera: [100, 118],
        hombroI: [60, 139], hombroD: [72, 153],
        codoI: [44, 124], manoI: [30, 108], codoD: [66, 176], manoD: [62, 199],
        rodillaI: [84, 88], pieI: [70, 58], rodillaD: [124, 96], pieD: [101, 72],
        aparato: [['cuerda', [100, 0], [100, 96]], ['cuerda', [100, 96], [113, 126]], ['linea', [113, 126], [100, 240]], ['envoltura', 'pieD']] },
      // 2. Compacta sin perder la forma.
      { cabeza: [60, 84], cuello: [70, 96], cadera: [100, 118],
        hombroI: [66, 90], hombroD: [74, 102],
        codoI: [72, 74], manoI: [86, 70], codoD: [84, 96], manoD: [94, 84],
        rodillaI: [84, 86], pieI: [96, 64], rodillaD: [124, 96], pieD: [101, 72],
        aparato: [['cuerda', [100, 0], [100, 96]], ['cuerda', [100, 96], [113, 126]], ['linea', [113, 126], [100, 240]], ['envoltura', 'pieD']] },
      // 3. Suelta y frena más abajo arqueando, con el cuerpo tenso.
      { cabeza: [52, 208], cuello: [66, 196], cadera: [100, 168],
        hombroI: [60, 189], hombroD: [72, 203],
        codoI: [44, 174], manoI: [30, 158], codoD: [52, 214], manoD: [36, 224],
        rodillaI: [84, 138], pieI: [70, 108], rodillaD: [124, 146], pieD: [101, 122],
        aparato: [['cuerda', [100, 0], [100, 146]], ['cuerda', [100, 146], [113, 176]], ['linea', [113, 176], [100, 240]], ['envoltura', 'pieD']] }
    ]
  },

  'cue-caida-cadera': {
    aparato: [['cuerda', [100, 0], 'cadera'], ['envoltura', 'cadera'], ['linea', 'cadera', [100, 240]]],
    fotogramas: [
      // 1. Envoltura de la caída montada y revisada.
      { cabeza: [100, 182], cuello: [100, 166], cadera: [100, 118],
        hombroI: [91, 166], hombroD: [109, 166],
        codoI: [88, 188], manoI: [86, 210], codoD: [112, 188], manoD: [114, 210],
        rodillaI: [105, 80], pieI: [113, 42], rodillaD: [95, 80], pieD: [87, 42] },
      // 2. Compacta manteniendo la forma.
      { cabeza: [100, 180], cuello: [100, 164], cadera: [100, 118],
        hombroI: [91, 164], hombroD: [109, 164],
        codoI: [84, 150], manoI: [90, 134], codoD: [116, 150], manoD: [110, 134],
        rodillaI: [84, 136], pieI: [96, 108], rodillaD: [116, 136], pieD: [104, 108] },
      // 3. Suelta: la cuerda se desenrolla y el cuerpo rueda, tenso.
      { giro: 180, centroGiro: 'cadera',
        cabeza: [100, 90], cuello: [100, 104], cadera: [100, 150],
        hombroI: [91, 104], hombroD: [109, 104],
        codoI: [92, 128], manoI: [94, 150], codoD: [108, 128], manoD: [106, 150],
        rodillaI: [98, 183], pieI: [97, 215], rodillaD: [102, 183], pieD: [103, 215] },
      // 4. Frena al final del recorrido con cadera y abdomen activos.
      { giro: 180, centroGiro: 'cadera',
        cabeza: [100, 212], cuello: [100, 196], cadera: [100, 150],
        hombroI: [91, 196], hombroD: [109, 196],
        codoI: [82, 210], manoI: [70, 226], codoD: [118, 210], manoD: [130, 226],
        rodillaI: [97, 112], pieI: [94, 74], rodillaD: [103, 112], pieD: [106, 74] }
    ]
  },

  'cue-mortal': {
    // La mano del lazo no se mueve: el cuerpo gira a su alrededor.
    aparato: [['cuerda', [100, 0], 'manoI'], ['lazo', 'manoI']],
    fotogramas: [
      // 1. Balanceo controlado con el cuerpo largo.
      { cabeza: [90, 141], cuello: [78, 149], cadera: [47, 189],
        hombroI: [70, 144], hombroD: [85, 155],
        codoI: [85, 125], manoI: [100, 106], codoD: [75, 178], manoD: [59, 194],
        rodillaI: [30, 209], pieI: [11, 227], rodillaD: [34, 212], pieD: [16, 230] },
      // 2. En el punto alto, agrupa las rodillas al pecho.
      { giro: -78, centroGiro: 'manoI', espejo: false,
        cabeza: [134, 122], cuello: [138, 137], cadera: [166, 171],
        hombroI: [131, 143], hombroD: [145, 131],
        codoI: [115, 124], manoI: [100, 106], codoD: [162, 140], manoD: [173, 149],
        rodillaI: [168, 143], pieI: [177, 170], rodillaD: [173, 144], pieD: [182, 170] },
      // 3. Rota alrededor del agarre con el brazo del lazo estirado.
      { giro: -140, centroGiro: 'manoI', espejo: false,
        cabeza: [84, 72], cuello: [91, 58], cadera: [91, 14],
        hombroI: [100, 58], hombroD: [82, 58],
        codoI: [100, 82], manoI: [100, 106], codoD: [74, 40], manoD: [72, 26],
        rodillaI: [72, 34], pieI: [82, 8], rodillaD: [68, 30], pieD: [78, 4] },
      // 4. Abre el cuerpo para recibir y frena el balanceo.
      { giro: -150, centroGiro: 'manoI', espejo: false,
        cabeza: [95, 142], cuello: [84, 152], cadera: [59, 195],
        hombroI: [76, 148], hombroD: [92, 157],
        codoI: [88, 127], manoI: [100, 106], codoD: [93, 178], manoD: [100, 198],
        rodillaI: [45, 217], pieI: [30, 234], rodillaD: [49, 220], pieD: [36, 236] }
    ]
  },

  'tra-nido': {
    aparato: [['anclaje', [60, 10]], ['anclaje', [140, 10]],
              ['linea', [60, 10], [60, 110]], ['linea', [140, 10], [140, 110]],
              ['barra', [54, 110], [146, 110]]],
    fotogramas: [
      // 1. Desde colgada de rodillas, agarra las cuerdas por detrás.
      { cabeza: [62, 180], cuello: [72, 168], cadera: [100, 132],
        hombroI: [66, 162], hombroD: [78, 174],
        codoI: [56, 140], manoI: [62, 118], codoD: [80, 148], manoD: [72, 124],
        rodillaI: [88, 110], pieI: [86, 88], rodillaD: [112, 110], pieD: [114, 88] },
      // 2. Engancha los empeines en la barra.
      { cabeza: [62, 126], cuello: [72, 138], cadera: [100, 174],
        hombroI: [66, 132], hombroD: [78, 144],
        codoI: [56, 114], manoI: [62, 96], codoD: [80, 120], manoD: [70, 100],
        rodillaI: [120, 148], pieI: [124, 112], rodillaD: [124, 150], pieD: [130, 112] },
      // 3. Arquea la espalda llevando el pecho hacia delante.
      { cabeza: [56, 140], cuello: [70, 148], cadera: [100, 182],
        hombroI: [63, 142], hombroD: [77, 154],
        codoI: [54, 122], manoI: [62, 98], codoD: [82, 128], manoD: [72, 104],
        rodillaI: [122, 154], pieI: [126, 114], rodillaD: [126, 156], pieD: [132, 114] }
    ]
  },

  'tra-plancha': {
    aparato: [['anclaje', [60, 10]], ['anclaje', [140, 10]],
              ['linea', [60, 10], [60, 150]], ['linea', [140, 10], [140, 150]],
              ['barra', [54, 150], [146, 150]]],
    fotogramas: [
      // 1. Agarra las dos cuerdas justo por encima de la barra.
      { cabeza: [100, 80], cuello: [100, 96], cadera: [100, 146],
        hombroI: [91, 96], hombroD: [109, 96],
        codoI: [72, 112], manoI: [61, 128], codoD: [128, 112], manoD: [139, 128],
        rodillaI: [92, 162], pieI: [92, 196], rodillaD: [108, 162], pieD: [108, 196] },
      // 2. Bloquea escápulas y lleva el cuerpo a la horizontal.
      { giro: -90,
        cabeza: [60, 104], cuello: [72, 112], cadera: [122, 114],
        hombroI: [72, 119], hombroD: [72, 105],
        codoI: [64, 128], manoI: [61, 136], codoD: [64, 94], manoD: [61, 86],
        rodillaI: [155, 117], pieI: [188, 119], rodillaD: [155, 111], pieD: [188, 111] },
      // 3. Mantén la línea con abdomen y glúteo activos.
      { cabeza: [60, 106], cuello: [72, 112], cadera: [122, 112],
        hombroI: [72, 119], hombroD: [72, 105],
        codoI: [64, 128], manoI: [61, 136], codoD: [64, 94], manoD: [61, 86],
        rodillaI: [155, 114], pieI: [188, 115], rodillaD: [155, 109], pieD: [188, 108] }
    ]
  },

  'tra-colgada-tobillos': {
    // Barra alta para que quepa la colgada entera.
    aparato: [['anclaje', [60, 10]], ['anclaje', [140, 10]],
              ['linea', [60, 10], [60, 50]], ['linea', [140, 10], [140, 50]],
              ['barra', [54, 50], [146, 50]]],
    fotogramas: [
      // 1. Desde el nido, empeines sobre la barra y talones por fuera.
      { cabeza: [56, 80], cuello: [70, 88], cadera: [100, 122],
        hombroI: [63, 82], hombroD: [77, 94],
        codoI: [56, 60], manoI: [61, 38], codoD: [80, 68], manoD: [66, 44],
        rodillaI: [122, 94], pieI: [126, 54], rodillaD: [126, 96], pieD: [132, 54] },
      // 2. Bloquea los tobillos apretando contra la barra.
      { cabeza: [62, 70], cuello: [72, 82], cadera: [100, 120],
        hombroI: [66, 76], hombroD: [78, 88],
        codoI: [56, 58], manoI: [61, 38], codoD: [78, 62], manoD: [66, 44],
        rodillaI: [97, 86], pieI: [96, 52], rodillaD: [103, 86], pieD: [104, 52] },
      // 3. Baja el tronco con las manos en las cuerdas hasta soltar.
      { cabeza: [100, 182], cuello: [100, 166], cadera: [100, 120],
        hombroI: [91, 166], hombroD: [109, 166],
        codoI: [88, 190], manoI: [86, 212], codoD: [112, 190], manoD: [114, 212],
        rodillaI: [97, 86], pieI: [96, 52], rodillaD: [103, 86], pieD: [104, 52] }
    ]
  },

  'tra-corvas-talones': {
    // Barra alta: primero colgada de rodillas y luego de los talones.
    aparato: [['anclaje', [60, 10]], ['anclaje', [140, 10]],
              ['linea', [60, 10], [60, 60]], ['linea', [140, 10], [140, 60]],
              ['barra', [54, 60], [146, 60]]],
    fotogramas: [
      // 1. Colgada de rodillas, balanceo controlado.
      { cabeza: [66, 143], cuello: [72, 129], cadera: [92, 80],
        hombroI: [64, 125], hombroD: [81, 132],
        codoI: [55, 145], manoI: [45, 165], codoD: [73, 153], manoD: [67, 174],
        rodillaI: [89, 56], pieI: [95, 34], rodillaD: [111, 64], pieD: [121, 45] },
      // 2. En el punto marcado, suelta las corvas y estira las piernas.
      { cabeza: [134, 152], cuello: [128, 137], cadera: [112, 94],
        hombroI: [120, 140], hombroD: [137, 134],
        codoI: [128, 160], manoI: [133, 180], codoD: [143, 155], manoD: [152, 173],
        rodillaI: [98, 63], pieI: [84, 32], rodillaD: [104, 61], pieD: [94, 28] },
      // 3. La barra resbala hasta los talones, pies en flexión.
      { cabeza: [77, 188], cuello: [80, 172], cadera: [88, 127],
        hombroI: [71, 171], hombroD: [89, 174],
        codoI: [69, 193], manoI: [63, 214], codoD: [84, 195], manoD: [82, 217],
        rodillaI: [91, 93], pieI: [96, 59], rodillaD: [97, 94], pieD: [104, 61] },
      // 4. Recibe con los tobillos firmes y el cuerpo tenso.
      { cabeza: [100, 190], cuello: [100, 174], cadera: [100, 128],
        hombroI: [91, 174], hombroD: [109, 174],
        codoI: [92, 196], manoI: [90, 218], codoD: [108, 196], manoD: [110, 218],
        rodillaI: [97, 94], pieI: [96, 60], rodillaD: [103, 94], pieD: [104, 60] }
    ]
  },

  'str-alemana': {
    aparato: [['anclaje', [100, 10]], ['linea', [100, 10], 'manoI'], ['lazo', 'manoI'],
              ['linea', [100, 10], 'manoD'], ['lazo', 'manoD']],
    fotogramas: [
      // 1. Desde invertida, sigue bajando las piernas por detrás, brazos estirados.
      { cabeza: [62, 165], cuello: [74, 158], cadera: [116, 134],
        hombroI: [70, 150], hombroD: [79, 166],
        codoI: [76, 127], manoI: [84, 104], codoD: [88, 143], manoD: [96, 120],
        rodillaI: [149, 111], pieI: [182, 89], rodillaD: [152, 117], pieD: [188, 99] },
      // 2. Los hombros van a extensión sin perder la activación.
      { giro: 83, centroGiro: 'cuello', espejo: false,
        cabeza: [86, 93], cuello: [94, 104], cadera: [123, 142],
        hombroI: [101, 99], hombroD: [87, 109],
        codoI: [99, 76], manoI: [96, 52], codoD: [84, 84], manoD: [80, 60],
        rodillaI: [149, 172], pieI: [176, 203], rodillaD: [145, 176], pieD: [166, 210] },
      // 3. Para al notar el estiramiento y aguanta.
      { cabeza: [86, 93], cuello: [94, 104], cadera: [123, 142],
        hombroI: [101, 99], hombroD: [87, 109],
        codoI: [99, 76], manoI: [96, 52], codoD: [84, 84], manoD: [80, 60],
        rodillaI: [149, 172], pieI: [176, 203], rodillaD: [145, 176], pieD: [166, 210] },
      // 4. Vuelve por el mismo camino hasta la invertida.
      { giro: -143, espejo: false,
        cabeza: [100, 192], cuello: [100, 178], cadera: [100, 130],
        hombroI: [91, 178], hombroD: [109, 178],
        codoI: [88, 154], manoI: [86, 130], codoD: [112, 154], manoD: [114, 130],
        rodillaI: [97, 90], pieI: [94, 50], rodillaD: [103, 90], pieD: [106, 50] }
    ]
  },

  'str-back-lever': {
    aparato: [['anclaje', [100, 10]], ['linea', [100, 10], 'manoI'], ['lazo', 'manoI'],
              ['linea', [100, 10], 'manoD'], ['lazo', 'manoD']],
    fotogramas: [
      // 1. Desde la alemana, sube el cuerpo hacia la horizontal, mirando al suelo.
      { cabeza: [68, 97], cuello: [80, 104], cadera: [122, 127],
        hombroI: [84, 96], hombroD: [76, 112],
        codoI: [84, 73], manoI: [82, 50], codoD: [72, 88], manoD: [70, 64],
        rodillaI: [159, 143], pieI: [196, 159], rodillaD: [156, 148], pieD: [190, 169] },
      // 2. Cuerpo horizontal, brazos estirados y escápulas activas.
      { giro: -28, espejo: false,
        cabeza: [42, 134], cuello: [56, 134], cadera: [104, 134],
        hombroI: [56, 125], hombroD: [56, 143],
        codoI: [77, 124], manoI: [98, 124], codoD: [77, 144], manoD: [98, 144],
        rodillaI: [144, 131], pieI: [184, 128], rodillaD: [144, 137], pieD: [184, 140] },
      // 3. Glúteo y abdomen apretados para que la cadera no caiga.
      { cabeza: [42, 134], cuello: [56, 134], cadera: [104, 133],
        hombroI: [56, 125], hombroD: [56, 143],
        codoI: [77, 124], manoI: [98, 124], codoD: [77, 144], manoD: [98, 144],
        rodillaI: [144, 132], pieI: [184, 131], rodillaD: [144, 137], pieD: [184, 137] }
    ]
  },

  'str-inlocate': {
    aparato: [['anclaje', [100, 10]], ['linea', [100, 10], 'manoI'], ['lazo', 'manoI'],
              ['linea', [100, 10], 'manoD'], ['lazo', 'manoD']],
    fotogramas: [
      // 1. Desde la alemana, balanceo controlado.
      { cabeza: [74, 90], cuello: [81, 102], cadera: [104, 144],
        hombroI: [89, 98], hombroD: [73, 107],
        codoI: [88, 74], manoI: [86, 50], codoD: [72, 84], manoD: [70, 60],
        rodillaI: [126, 178], pieI: [148, 211], rodillaD: [121, 181], pieD: [138, 217] },
      // 2. En el balanceo atrás, empuja las correas hacia abajo y sube la cadera.
      { giro: -70, espejo: false,
        cabeza: [57, 138], cuello: [70, 134], cadera: [116, 120],
        hombroI: [67, 125], hombroD: [73, 143],
        codoI: [86, 116], manoI: [104, 112], codoD: [88, 138], manoD: [104, 130],
        rodillaI: [153, 105], pieI: [191, 91], rodillaD: [155, 111], pieD: [194, 102] },
      // 3. Gira por los hombros con los brazos estirados hasta la invertida.
      { giro: -73, espejo: false,
        cabeza: [100, 192], cuello: [100, 178], cadera: [100, 130],
        hombroI: [91, 178], hombroD: [109, 178],
        codoI: [88, 154], manoI: [86, 130], codoD: [112, 154], manoD: [114, 130],
        rodillaI: [97, 90], pieI: [94, 50], rodillaD: [103, 90], pieD: [106, 50] },
      // 4. Recibe la invertida con los hombros activos.
      { cabeza: [100, 192], cuello: [100, 178], cadera: [100, 130],
        hombroI: [91, 178], hombroD: [109, 178],
        codoI: [90, 154], manoI: [90, 132], codoD: [110, 154], manoD: [110, 132],
        rodillaI: [98, 90], pieI: [97, 50], rodillaD: [102, 90], pieD: [103, 50] }
    ]
  },

  'str-fuetes': {
    fotogramas: [
      // 1. Desde colgada a un brazo, balanceo circular alrededor del anclaje.
      { cabeza: [102, 77], cuello: [92, 88], cadera: [74, 137], hombroI: [84, 85], hombroD: [100, 91],
        codoI: [92, 63], manoI: [100, 40], codoD: [98, 116], manoD: [88, 138],
        rodillaI: [61, 166], pieI: [50, 196], rodillaD: [65, 168], pieD: [55, 198],
        aparato: [['anclaje', [100, 10]], ['linea', [100, 10], 'manoI'], ['lazo', 'manoI'],
                  ['linea', [100, 10], [118, 53]], ['lazo', [118, 62]]] },
      // 2. Lanza las piernas hacia fuera y recógelas: el latigazo.
      { giro: -42, centroGiro: 'manoI',
        cabeza: [126, 66], cuello: [126, 81], cadera: [146, 129], hombroI: [118, 85], hombroD: [135, 78],
        codoI: [109, 62], manoI: [100, 40], codoD: [149, 98], manoD: [156, 121],
        rodillaI: [167, 154], pieI: [188, 177], rodillaD: [169, 151], pieD: [192, 173],
        aparato: [['anclaje', [100, 10]], ['linea', [100, 10], 'manoI'], ['lazo', 'manoI'],
                  ['linea', [100, 10], [118, 53]], ['lazo', [118, 62]]] },
      // 3. Hombro del lazo activo y cuerpo largo en cada vuelta.
      { giro: 44, centroGiro: 'manoI',
        cabeza: [100, 77], cuello: [90, 88], cadera: [71, 136], hombroI: [82, 85], hombroD: [99, 91],
        codoI: [91, 62], manoI: [100, 40], codoD: [95, 116], manoD: [84, 137],
        rodillaI: [57, 165], pieI: [44, 194], rodillaD: [61, 167], pieD: [50, 197],
        aparato: [['anclaje', [100, 10]], ['linea', [100, 10], 'manoI'], ['lazo', 'manoI'],
                  ['linea', [100, 10], [118, 53]], ['lazo', [118, 62]]] },
      // 4. Frena y vuelve a agarrar la segunda correa.
      { giro: -22, centroGiro: 'manoI',
        cabeza: [109, 74], cuello: [109, 88], cadera: [109, 140], hombroI: [100, 88], hombroD: [118, 88],
        codoI: [100, 64], manoI: [100, 40], codoD: [121, 64], manoD: [116, 42],
        rodillaI: [107, 172], pieI: [106, 204], rodillaD: [111, 172], pieD: [112, 204],
        aparato: [['anclaje', [100, 10]], ['linea', [100, 10], 'manoI'], ['lazo', 'manoI'],
                  ['linea', [100, 10], 'manoD'], ['lazo', 'manoD']] }
    ]
  }

};

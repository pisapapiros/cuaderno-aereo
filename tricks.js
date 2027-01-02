// `grupo`: dónde sale en la pantalla de elegir aparato. `muestra`: la figura
// cuyo dibujo lo representa allí.
const APARATOS = {
  telas:  { nombre: 'Telas',       corto: 'TEL', grupo: 'aereo', muestra: 'tel-bandera' },
  cuerda: { nombre: 'Cuerda lisa', corto: 'CUE', breve: 'Cuerda', grupo: 'aereo', muestra: 'cue-sirena' },
  trapecio:{ nombre: 'Trapecio',   corto: 'TRA', grupo: 'aereo', muestra: 'tra-media-luna' },
  aro:    { nombre: 'Aro',         corto: 'ARO', grupo: 'aereo', muestra: 'aro-sirena' },
  straps: { nombre: 'Straps',      corto: 'STR', grupo: 'aereo', muestra: 'str-straddle',
    consejoCombo: 'Alterna figuras colgada y en apoyo, y a uno y a dos brazos, para repartir la carga de los hombros, y trabaja los dos lados. Encadena solo lo que ya aguantas quieta; el balanceo y el giro, después.' },
  // En el suelo y por parejas: `deSuelo` quita del calentamiento lo de colgarse.
  // En acroyoga el portor está tumbado; en portes, de pie, de rodillas o a cuatro patas.
  acroyoga: { nombre: 'Acroyoga',   corto: 'AYO', deSuelo: true, grupo: 'pareja', muestra: 'acr-avion' },
  portes:   { nombre: 'Portes',     corto: 'POR', deSuelo: true, grupo: 'pareja', muestra: 'acr-sentada-hombros' },
  // Banquina: dos portores hacen una plataforma con las manos y lanzan al ágil.
  banquina: { nombre: 'Banquina',   corto: 'BAN', deSuelo: true, grupo: 'pareja', muestra: 'ban-plataforma',
    consejoCombo: 'Encadenad solo lo que os sale limpio por separado, con colchonetas, alguien de seguridad y las señales del ritmo acordadas. El ágil no se equilibra: lo hacen los portores.' },
  // En el suelo y sin aparato: volteretas, ruedas, mortales… `consejoCombo`
  // sustituye el consejo general (subir poco a poco) al final del combo.
  acrobacias: { nombre: 'Acrobacias', corto: 'ACB', breve: 'Acrob.', deSuelo: true, grupo: 'suelo', muestra: 'acb-rueda-lateral',
    consejoCombo: 'Trabaja cada figura por separado hasta que caigas siempre de pie y con control, y prueba la serie entera en colchoneta y con tu profe.' },
  // Equilibrios sobre las manos (y sobre la cabeza o los antebrazos). Como las
  // acrobacias: en el suelo y con su propio consejo de combo.
  verticales: { nombre: 'Verticales', corto: 'VER', deSuelo: true, grupo: 'suelo', muestra: 'acb-pino',
    consejoCombo: 'Encadena las formas sin bajar solo cuando aguantes cada una 10 segundos por separado. Si pierdes el equilibrio, sal girando una mano o en voltereta, nunca dejándote caer en plátano. Para practicar, haz la serie entera, descansa unos minutos y repite: hasta seis rondas si es fácil, y tres cuando le añadas algo difícil.' },
  // Rueda Cyr: de pie, colgada o rodando dentro de un aro de metal, en el suelo.
  cyr: { nombre: 'Rueda Cyr', corto: 'CYR', breve: 'Cyr', deSuelo: true, grupo: 'suelo', muestra: 'cyr-rueda',
    consejoCombo: 'Entre figura y figura, vuelve al vals o al centrado las vueltas que necesites para recuperar el ritmo. Deja sitio de sobra alrededor, abre la mano y estira los dedos cada vez que pase por el suelo y, si te caes, no sueltes la rueda del todo: que no salga rodando hacia nadie.' }
};

// Progresiones que comparten varias figuras (campo `progresion`): los pasos
// para aprenderla, de más fácil a más difícil.
const PROGRESION_INVERTIDA = [
  'Brazos doblados: sube las piernas dobladas y separadas, y estira brazos y piernas cuando la cadera haya pasado por encima de la cabeza.',
  'Brazos doblados y piernas en straddle; estira los brazos ya invertida.',
  'Brazos doblados y piernas juntas en carpa.',
  'Repite las tres con los brazos estirados: agrupada, en straddle y en carpa.'
];
const progresionLlaveCadera = tela => [
  `Desde el suelo: una pierna por delante de la ${tela} y otra por detrás; sube las piernas en tijera para atraparla y gira hacia ella. Con las piernas bien abiertas es más fácil.`,
  `Colgada, con la ${tela} por detrás de la rodilla de arriba: sube la pierna de abajo mientras bajas la de arriba y gira hacia la ${tela}, para que quede en la ingle y no enrollada en la pierna. Dóblate rápido y suelta la mano de arriba.`,
  'Desde la invertida, sin tocar el suelo.'
];

// Aro: las figuras que acaban sentada en la barra de abajo o que se deshacen volviendo a la
// sentada, de las que salen las mismas.
const DESDE_SENTADA_ARO = ['aro-subida-straddle', 'aro-molinillo', 'aro-sirena', 'aro-gacela'];

// Straps: las figuras que acaban cabeza abajo (con los brazos pegados al
// cuerpo) o en apoyo, de las que salen las mismas.
const DESDE_INVERTIDA_STR = ['str-invertida', 'str-invertida-carpa', 'str-invertida-batido', 'str-desenrollada', 'str-caida-atras',
  'str-caida-adelante', 'str-dislocacion-doblados'];
const DESDE_APOYO_STR = ['str-subida-fuerza', 'str-balanceo-apoyo', 'str-kip-adelante', 'str-vueltas-adelante'];

// Verticales: las figuras que acaban en el pino con los brazos estirados (o
// vuelven a él), de las que salen las mismas. Sin la propia figura.
const desdePino = (id, ...otras) => [...['acb-pino', 'ver-subida-agrupada', 'ver-subida-carpa', 'ver-subida-fuerza',
  'ver-subida-cuervo', 'ver-subida-sentada', 'ver-caminar', 'ver-tijera', 'ver-cabeza-dentro', 'ver-tigre',
  'ver-mexicano', 'ver-saltos'].filter(d => d !== id), ...otras];

// Rueda Cyr: las figuras que acaban en el vals (la rueda se inclina de un pie al
// otro) y las que acaban centradas (gira sobre un punto). De un vals se puede
// pasar a otra figura de vals, y de un centrado, a otra centrada; para volver de
// centrada al vals basta con inclinar la rueda (el vals sale de las dos).
const CYR_VALS = ['cyr-entrada', 'cyr-entrada-detras', 'cyr-vals', 'cyr-vals-pies-juntos', 'cyr-vals-un-brazo', 'cyr-vals-cruzado',
  'cyr-flores', 'cyr-bandera', 'cyr-glissades', 'cyr-picado', 'cyr-paloma', 'cyr-flic', 'cyr-surfista', 'cyr-moneda',
  'cyr-moneda-pequena', 'cyr-moneda-atras'];
const CYR_SPIN = ['cyr-spin', 'cyr-spin-perfil', 'cyr-media-vuelta', 'cyr-vuelta-un-pie', 'cyr-medio-giro', 'cyr-giro-suspension',
  'cyr-developpe', 'cyr-colgada', 'cyr-axilas', 'cyr-codo', 'cyr-bola', 'cyr-escalada', 'cyr-salto-apoyo'];
const desdeVals = (id, ...otras) => [...new Set([...CYR_VALS, ...otras])].filter(d => d !== id);
const desdeSpin = (id, ...otras) => [...new Set([...CYR_SPIN, ...otras])].filter(d => d !== id);

const TRUCOS = [
  { id:'tel-trepada-francesa', nombre:'Trepada francesa', alias:'French climb', italiano:'Salita francese', otros:['Subida francesa'], aparato:'telas', nivel:1,
    pasos:['Con las dos telas juntas, agárralas por encima de la cabeza.','Sube las rodillas y envuelve la tela una vez alrededor de una pierna, de forma que acabe por encima del empeine.','Pisa la tela sobre el empeine con la planta del otro pie para hacer la pinza.','Ponte de pie sobre la pinza, sube las manos y repite.'],
    requisitos:['Colgarse de las telas 20 segundos sin soltar.','Bloqueo de escápulas activo.'],
    errores:['Tirar solo con brazos en vez de empujar con piernas.','Perder la presión entre los pies y resbalar.','Pie de abajo torcido hacia dentro (en hoz): mantenlo recto para que la tela no se escape.','Hombros subidos al trepar: bájalos y abre el pecho para trepar con el tronco y no solo con los brazos.'] },

  { id:'tel-trepada-rusa', nombre:'Trepada rusa', alias:'Russian climb', italiano:'Salita russa', otros:['Subida rusa','Salita classica'], aparato:'telas', nivel:1,
    pasos:['Con las dos telas juntas, agárralas por encima de la cabeza.','Sube las rodillas y engancha la tela con un pie, sin darle la vuelta a la pierna, de forma que pase por encima del empeine.','Pisa la tela sobre ese empeine con el otro pie.','Ponte de pie sobre la pisada, sube las manos y repite el enganche en cada escalón.'],
    requisitos:['[Trepada francesa](tel-trepada-francesa) cómoda.'],
    errores:['Enganchar el tejido flojo y que ceda al cargar peso.','Mirar los pies en vez de mantener el pecho alto.','Estirar del todo la rodilla de arriba: déjala un poco doblada, con la tela entre las rodillas, para que no se tuerza.'] },

  { id:'tel-trepada-corvas', nombre:'Trepada de corvas en telas', alias:'Hocks climb', otros:['Straddle climb','Tourniquet climb','Trepada en straddle'], aparato:'telas', nivel:2, desde:['tel-invertida'], inicio:true,
    pasos:['Con las telas juntas a un lado del cuerpo, invierte con las piernas abiertas en straddle.','Engancha las telas con la corva de la pierna contraria al lado en el que están, con la rodilla un poco girada hacia fuera y el pie en punta.','Suelta la mano del lado de esa rodilla y agarra las telas por encima de ella, mientras la otra tira de la cola hacia arriba para encajarla en la corva.','Aprieta la corva, lleva arriba la otra mano y sube el cuerpo, con la pierna libre levantada para que la tela no resbale.','Agárrate más arriba, suelta la corva y vuelve a invertir: la pierna que engancha va alternando.'],
    requisitos:['[Invertida en telas](tel-invertida) sin impulso.','[Trepada francesa](tel-trepada-francesa) cómoda.'],
    progresion:['Invirtiendo con los brazos doblados, que es más fácil.','Invirtiendo con los brazos estirados.'],
    errores:['Llevar la rodilla recta a la tela: gírala un poco hacia fuera para que el enganche quede firme.','Pie flojo: en punta mantiene el enganche.','Dejar caer la pierna libre al subir: levantada, da más fricción.'] },

  { id:'tel-trepada-corvas-abiertas', nombre:'Trepada de corvas con telas separadas', alias:'Split knee climb', otros:['Knee climb','Open silk hocks climb','Lobster climb'], aparato:'telas', nivel:2, desde:['tel-invertida'], inicio:true,
    pasos:['Con las telas separadas, agarra una con cada mano y sube las piernas juntas, en carpa.','Abre las piernas y apoya la corva de cada una en su tela.','Tira de las colas hacia arriba para meter la tela bien dentro de la corva, y aprieta fuerte.','Sube las manos por encima de las rodillas, de una en una.','Suelta las corvas, vuelve a colgar de las manos con los hombros activos y repite.'],
    requisitos:['[Invertida en telas](tel-invertida) sin impulso.','Colgada activa con una tela en cada mano.'],
    progresion:['Variante: las dos corvas en la misma tela, cambiando de tela en cada escalón.'],
    errores:['Apretar la rodilla antes de meter la tela dentro de la corva.','Soltar las corvas con los hombros pasivos.'] },

  // La amazona, el catcher, el stag, la enrollada y el spagat de frente, del
  // capítulo 2 del manual de la FEDEC («Rope and silk skills»): lo que enseña en
  // cuerda se hace igual con las dos telas juntas.
  { id:'tel-amazona', nombre:'Amazona en telas', alias:'Amazon', italiano:'Amazzone', aparato:'telas', nivel:1, desde:['tel-trepada-francesa','tel-trepada-rusa'],
    pasos:['De pie en la trepada, con las telas juntas, agárralas por arriba con una mano y gira un poco el cuerpo hacia ese lado.','Pasa el otro brazo por delante de las telas y estíralo todo lo que puedas, hasta que te queden por detrás del hombro, más allá del omóplato.','Afloja un poco los pies y vuelve a pisar, para que el cuerpo quede recto y en diagonal.','Suelta la mano de arriba y abre los dos brazos, con el pecho alto: te sujetan los pies y la espalda.'],
    requisitos:['[Trepada francesa](tel-trepada-francesa) o [rusa](tel-trepada-rusa) cómoda.'],
    progresion:['Con la otra mano en las telas, de apoyo.','Cuando la postura sea estable, suéltala y abre los dos brazos.'],
    errores:['Dejar las telas en la axila en vez de por detrás del hombro: al soltar la mano, te vas.','Doblar la cadera: vuelve a pisar hasta quedar recta.'],
    seguridad:'Es una postura de descanso, pero te sujetan los pies: no sueltes la mano hasta notar la pisada firme.' },

  { id:'tel-llave-pie', nombre:'Llave de pie simple', alias:'Single footlock', italiano:'Chiave di piede', otros:['Llave de pie','Footlock','Foot lock','Nodo piede'], aparato:'telas', nivel:1, desde:['tel-trepada-francesa','tel-trepada-rusa'],
    pasos:['Cuelga con la cadera lejos de la tela y los pies delante. Da una vuelta completa al tobillo: la tela baja por dentro, pasa por detrás, sale por fuera y cruza por delante; la cola cae por dentro.','Con el pie libre, engancha la tela de arriba (no la cola), recoge bastante y llévala por delante de los dedos del otro pie.','Pásala por debajo de la planta: sube por fuera y cruza sobre el tobillo.','Mira la envoltura y comprueba que queda tensa bajo la planta antes de cargar peso.','Estira las piernas para quedarte de pie en la llave.'],
    requisitos:['[Trepada básica](tel-trepada-francesa).','Saber deshacer la llave con control.'],
    errores:['Enganchar la cola en vez de la tela de arriba: la vuelta no se bloquea.','Cargar peso sin verificar la vuelta.','Hacer la llave con los pies pegados al cuerpo: cuelga con la cadera separada de la tela y los pies delante, a la altura de la cadera.','Recoger poca tela con el pie libre: la vuelta sale corta y se escapa.'],
    seguridad:'Practica siempre a la altura de la cadera hasta que la envoltura te salga idéntica diez veces seguidas.' },

  { id:'tel-equilibrio-frontal', nombre:'Equilibrio frontal en telas', alias:'Front balance', italiano:'Front balance', otros:['Ball'], aparato:'telas', nivel:2, desde:['tel-trepada-francesa','tel-trepada-rusa','tel-llave-pie'],
    pasos:['De pie en las telas juntas, baja rápido la mano de abajo hasta debajo de la cadera, para hacerte un asiento con ellas.','A la vez, lleva las dos piernas a un lado de las telas.','Dóblate por la mitad rápido y suelta enseguida la mano de arriba: la cadera queda arriba, y el tronco y las piernas cuelgan doblados hacia el mismo lado. La mano de abajo sujeta la cola junto a la cadera.'],
    requisitos:['[Trepada](tel-trepada-francesa) o [llave de pie](tel-llave-pie) cómodas.','Fuerza de abdomen.'],
    errores:['Hacer el asiento despacio: las telas se escapan de la cadera.','Quedarte con la mano de arriba agarrada: el equilibrio no llega.'] },

  // De «5 beautiful beginner foot lock moves» (Uplift Active). La enrollada es
  // también la «Roll ups» de la FEDEC.
  { id:'tel-recostada', nombre:'Recostada en llave de pie', alias:'Lean back', aparato:'telas', nivel:1, desde:['tel-llave-pie'],
    pasos:['De pie en la llave de pie, con las dos manos en las telas, dobla despacio la rodilla hasta quedar sentada sobre el talón.','Cruza la pierna libre por encima de la otra, como un cuatro.','Échate hacia atrás con los brazos estirados, sin soltar las telas.','Cuando estés estable, suelta las manos y abre los brazos.'],
    requisitos:['[Llave de pie simple](tel-llave-pie) fiable.'],
    progresion:['Sin soltar las manos, solo echándote atrás.','Soltando una mano.','Soltando las dos.'],
    errores:['Dejarte caer de golpe sobre el talón en vez de bajar con los brazos.','Soltar las manos antes de tener la pierna cruzada.'],
    seguridad:'Descansa en ella para coger aire, pero revisa antes la llave: todo el peso va en ese pie.' },

  { id:'tel-enrollada', nombre:'Enrollada en llave de pie', alias:'Candy cane', otros:['Roll ups','Candy cane roll'], aparato:'telas', nivel:2, desde:['tel-llave-pie'],
    pasos:['De pie en una llave de pie y con las telas separadas, agarra con las dos manos la tela que no lleva la llave.','Échate hacia delante, hacia el lado de la pierna de la llave, con la pierna estirada.','Tira con los brazos y gira el cuerpo entre las dos telas: la de la llave se enrolla en la pierna.','Empuja la tela hacia abajo por la pierna y repite: una, dos o tres vueltas. Para salir, gira al revés.'],
    requisitos:['[Llave de pie simple](tel-llave-pie) fiable.','Colgarse de las telas 30 segundos.'],
    progresion:['Una sola vuelta, y deshazla.','Dos vueltas seguidas, a los dos lados.','Tres vueltas.'],
    errores:['Doblar la pierna de la llave: estirada, la tela se enrolla limpia.','Girar hacia el lado contrario: la llave se afloja.','No empujar la tela hacia abajo: las vueltas se amontonan en el muslo.'] },

  { id:'tel-una-corva', nombre:'Colgada de una corva en telas', alias:'Single knee hang', italiano:'Singola poplitea', otros:['Colgada de una rodilla en telas','One knee hang'], aparato:'telas', nivel:2, desde:['tel-enrollada'],
    pasos:['Desde la enrollada, con dos vueltas en la pierna, pasa la pierna libre por en medio de las telas.','Engancha la corva en la tela de la llave, la misma en la que está enrollada la otra pierna, y aprieta el talón hacia el glúteo.','Échate hacia atrás con los brazos estirados, hasta quedar cabeza abajo.','Suelta las manos y abre los brazos.'],
    requisitos:['[Enrollada en llave de pie](tel-enrollada), con dos vueltas, a los dos lados.','Sentirte cómoda cabeza abajo.'],
    progresion:['Con las dos manos en las telas.','Con una mano.','Sin manos.'],
    errores:['Aflojar la corva al echarte atrás.','Hacerla con una sola vuelta: sujeta mucho menos.'],
    seguridad:'A poca altura y con colchoneta hasta que te salga sin pensar. Para volver, sube con el abdomen y agarra la tela antes de desenganchar.' },

  { id:'tel-colgada-corvas', nombre:'Colgada de corvas en telas', alias:'Hocks hang', italiano:'Doppia poplitea', otros:['Two leg hocks','Knee hang','Colgada de rodillas en telas'], aparato:'telas', nivel:2, desde:['tel-trepada-francesa','tel-trepada-rusa'],
    pasos:['Desde la trepada, con las telas juntas y en una pierna, engánchalas con la corva de la otra.','Con la mano de abajo, pasa por debajo de las rodillas y empuja las telas hacia arriba mientras las rodillas las aprietan.','Baja la cadera con las puntas estiradas, apretando las telas detrás de las rodillas.','Suelta una mano y luego, despacio, la otra: cuelga cabeza abajo.'],
    requisitos:['[Trepada francesa](tel-trepada-francesa) cómoda.','[Invertida en telas](tel-invertida).'],
    errores:['Dejar mucho rato la mano de abajo: tira de las telas y las saca de las corvas.','Puntas sueltas: estíralas para cerrar el enganche.'],
    seguridad:'Solo te sujetan las corvas: apréndela a poca altura y con colchoneta.' },

  { id:'tel-colgada-pie', nombre:'Colgada de un pie en telas', alias:'Foot hang', otros:['Single ankle hang','Eagle','Colgada de un tobillo en telas'], aparato:'telas', nivel:3, desde:['tel-trepada-francesa'],
    pasos:['En la trepada, con la tela pisada entre los dos pies, agárrate con las dos manos por encima.','Sin soltarte, siéntate hacia atrás y baja el cuerpo: el pie de arriba queda al lado del pie de base.','Con la pierna de base estirada, para que el pie llegue a su sitio, ponlo en flexión y sin torcer, y empuja la tela con su borde de fuera.','Suelta las manos poco a poco y cuelga cabeza abajo de ese pie, con la otra pierna libre.'],
    requisitos:['[Trepada francesa](tel-trepada-francesa) cómoda.','Sentirte cómoda cabeza abajo.','Supervisión de tu profe.'],
    errores:['Doblar la pierna de base al bajar: el pie no llega a su sitio.','Pie en punta o torcido hacia dentro (en hoz).'],
    seguridad:'Solo te sujeta un pie: a poca altura, con colchoneta y con tu profe mirando el enganche antes de soltar las manos. Para salir, agárrate a la tela y sube mano sobre mano hasta agarrarla por encima del pie, baja la pierna libre y suelta el pie de base. Por confirmar con mi profe.' },

  { id:'tel-doble-llave-pie', nombre:'Doble llave de pie', alias:'Double footlock', italiano:'Doppia chiave di piede', otros:['Doble llave','Double foot lock'], aparato:'telas', nivel:1, desde:['tel-llave-pie'],
    pasos:['Haz una llave de pie en un pie.','Repite la envoltura en el segundo pie con la otra tela.','Estira ambas piernas y abre en segunda para comprobar la tensión.'],
    requisitos:['[Llave de pie simple](tel-llave-pie) fiable en ambos lados.'],
    errores:['Envolturas de distinta tensión: una carga más que la otra.'] },

  { id:'tel-invertida', nombre:'Invertida', alias:'Inversion', italiano:'Inversione', otros:['Inversión','Tuck up','Tuck inversion'], aparato:'telas', nivel:1, desde:['tel-trepada-francesa','tel-trepada-rusa'], inicio:true,
    pasos:['Agarra las telas a la altura de la cara, codos ligeramente flexionados.','Activa abdomen y lleva las rodillas al pecho sin balancearte.','Sigue rodando la cadera hacia arriba hasta quedar cabeza abajo.','Estira las piernas hacia el techo, mirada al suelo.'],
    requisitos:['Colgada activa con hombros encajados.','Compactar en L colgada 5 segundos.'],
    progresion:PROGRESION_INVERTIDA,
    errores:['Usar impulso de piernas en vez de abdomen.','Dejar los hombros pasivos, colgando de las articulaciones.'] },

  { id:'tel-bandera', nombre:'Bandera', alias:'Flag', italiano:'Bandiera', aparato:'telas', nivel:2, desde:['tel-invertida'],
    pasos:['Desde invertida, separa las telas.','Pasa una pierna por fuera de una tela y engánchala en el pliegue de la cadera.','Extiende la otra pierna en línea y abre el pecho.','Suelta progresivamente una mano para marcar la forma.'],
    requisitos:['[Invertida](tel-invertida) limpia.','[Llave de cadera](tel-llave-cadera).'],
    errores:['Cadera desalineada que rompe la línea.','Enganchar demasiado bajo y resbalar.'] },

  { id:'tel-llave-cadera', nombre:'Llave de cadera', alias:'Hip key', italiano:'Chiave di ventre', otros:['Hip lock','Hiplock'], aparato:'telas', nivel:2, desde:['tel-invertida','tel-trepada-corvas'],
    pasos:['Invierte con las telas juntas, por fuera de una cadera. Pasan por delante de la pelvis y las enganchas con la corva de la otra pierna.','Sube la pierna libre mientras empujas la enganchada hacia abajo y la giras alrededor de la tela: resbala de la corva a la ingle.','Dóblate y quédate de lado, con una cadera encima de la otra: la tela rodea el muslo de abajo por la ingle y vuelve a cruzar por encima de la cadera de arriba.','Comprueba el bloqueo antes de soltar las manos.'],
    requisitos:['[Invertida](tel-invertida) sin impulso.'],
    progresion:progresionLlaveCadera('tela'),
    errores:['Envoltura floja que se deshace al girar.','Soltar las manos antes de verificar.','Que la tela se enrolle en la pierna en vez de quedar en la ingle.'],
    seguridad:'Es la base de casi todas las caídas. Si la llave no está perfecta, no sigas a una caída.' },

  { id:'tel-arabesque', nombre:'Arabesque en llave de pie', alias:'Footlock arabesque', italiano:'Arabesque in chiave di piede', otros:['Arabesca','Arabesque'], aparato:'telas', nivel:2, desde:['tel-llave-pie'],
    pasos:['De pie en una llave de pie, agarra la tela por encima con las dos manos.','Sube la pierna libre por detrás, manteniendo la cadera cerrada.','Abre el pecho y estira el brazo libre hacia delante para alargar la línea.'],
    requisitos:['[Llave de pie simple](tel-llave-pie) fiable.','Flexibilidad de espalda básica.'],
    errores:['Abrir la cadera y perder la línea de arabesque.'] },

  { id:'tel-sirena', nombre:'Sirena', alias:'Mermaid', italiano:'Sirena', aparato:'telas', nivel:2, desde:['tel-llave-cadera'],
    pasos:['Desde llave de cadera, desliza una pierna por delante de la envoltura.','Engancha el empeine de la pierna de arriba en la tela.','Abre el pecho y deja caer la cabeza para marcar la curva.'],
    requisitos:['[Llave de cadera](tel-llave-cadera) sólida.'],
    errores:['Perder tensión y que la envoltura se afloje al arquear.'] },

  { id:'tel-cruz-espalda', nombre:'Cruz de espalda', alias:'Cross back straddle', italiano:'Croce dietro', otros:['Cross back','CBS'], aparato:'telas', nivel:2, desde:['tel-doble-llave-pie'],
    pasos:['Haz una doble llave de pie y ponte de pie, con una tela en cada mano.','Pasa las manos y los hombros entre las telas: se cruzan en X por detrás y cada una sale por debajo de una axila.','Abre las piernas rectas, con los pies delante y la cadera atrás, hasta que la X suba del glúteo a la lumbar.','Tira hacia arriba para ganar holgura, sube las piernas e invierte en straddle, empujando las telas hacia delante.','Con la X firme en la lumbar, suelta las manos con control.'],
    requisitos:['[Doble llave de pie](tel-doble-llave-pie) fiable.','[Invertida](tel-invertida) sin impulso.'],
    errores:['Envolturas asimétricas: una tela carga más que la otra.','Invertir con la X aún en el glúteo: tiene que quedar en la lumbar.','Soltar las manos de golpe.'] },

  { id:'tel-angel', nombre:'Ángel', alias:'Angel', italiano:'Angelo', aparato:'telas', nivel:2, desde:['tel-llave-cadera'],
    pasos:['Desde llave de cadera, coloca una tela por delante del hombro.','Engancha la pierna de atrás y arquea la espalda.','Estira los brazos hacia atrás abriendo el pecho.'],
    requisitos:['[Llave de cadera](tel-llave-cadera).','Movilidad de hombros.'],
    errores:['Comprimir la lumbar en vez de abrir el pecho.'] },

  { id:'tel-catcher', nombre:'Catcher en telas', alias:'Catcher’s', italiano:'Catcher', otros:['Catchers','Catcher’s hang'], aparato:'telas', nivel:2, desde:['tel-invertida'],
    pasos:['Con las telas juntas, invierte y engancha la corva de una pierna: la cadera sube por encima de las manos.','Sujeta las telas en la ingle con la mano de abajo y busca la cola por encima de la cabeza, no por detrás de la espalda.','En cuanto agarres la cola, suelta la mano de la ingle.','Cuelga cabeza abajo con la cadera nivelada y relajada, y el cuerpo recto hacia el suelo.'],
    requisitos:['[Invertida en telas](tel-invertida) sin impulso.','[Llave de cadera](tel-llave-cadera).'],
    progresion:['Medio catcher: solo hasta agarrar la cola, y deshaz.','Catcher completo, con las rodillas juntas.','Variantes: rodillas separadas o las dos piernas estiradas.'],
    errores:['Buscar la cola por detrás de la espalda.','Dejar la mano en la ingle después de agarrar la cola.','Cadera torcida: nivélala para colgar recta.'] },

  { id:'tel-back-balance', nombre:'Equilibrio de espalda en telas', alias:'Back balance', italiano:'Back balance', aparato:'telas', nivel:3, desde:['tel-catcher'],
    pasos:['Desde el medio catcher, coloca las telas sobre la cadera, no en la cintura.','Estira el brazo de abajo y empuja con él contra la cadera, mientras las piernas bajan.','Con el cuerpo en su sitio, suelta la mano de arriba, echa la cabeza atrás y lleva el peso del brazo más allá de la cabeza: quedas arqueada, con la cadera arriba y las piernas por debajo.'],
    requisitos:['[Catcher en telas](tel-catcher) sólido.','Movilidad de espalda y hombros.'],
    progresion:['Si te falta flexibilidad, abre y dobla un poco las piernas.','Con las piernas estiradas.'],
    errores:['Telas en la cintura en vez de en la cadera.','Doblar el brazo de abajo.'],
    seguridad:'La caída en back balance no sale de aquí: se monta desde la llave de cadera.' },

  { id:'tel-stag', nombre:'Stag en telas', alias:'Stag', aparato:'telas', nivel:2, desde:['tel-catcher'],
    pasos:['Desde el catcher, pega el cuerpo a las telas, sin dejar que se separe.','Pasa el brazo por debajo de la rodilla contraria y agarra las telas.','Barre la pierna estirada hacia abajo para incorporarte, apretando las telas detrás de la rodilla.','Ya derecha, abre el brazo libre y la pierna estirada.'],
    requisitos:['[Catcher](tel-catcher) sólido.'],
    errores:['Dejar que el cuerpo se separe de las telas.','Aflojar la corva al incorporarte: las telas se escapan.'] },

  { id:'tel-caida-estrella', nombre:'Caída de estrella', alias:'Star drop', italiano:'Caduta a stella', otros:['Drop de estrella','Stella','Mezzo solaire'], aparato:'telas', nivel:3, desde:['tel-llave-cadera'], final:true, dinamico:true,
    pasos:['Monta la envoltura completa y verifícala punto por punto.','Sube a la altura de trabajo manteniendo la forma cerrada.','Abre en estrella para liberar la envoltura.','Recibe la caída con el cuerpo tenso y la forma marcada.'],
    requisitos:['Todas las envolturas base automatizadas.','Supervisión de tu profe.'],
    errores:['Envoltura incompleta.','Cuerpo blando al recibir el tirón.'],
    seguridad:'Nunca una caída sin colchoneta y sin alguien que haya revisado la envoltura. Móntala primero a baja altura.' },

  { id:'tel-caida-cruz', nombre:'Caída en cruz', alias:'Cross back straddle drop', italiano:'Caduta da croce dietro', otros:['Cross back drop','CBS drop'], aparato:'telas', nivel:3, desde:['tel-cruz-espalda'], final:true, dinamico:true,
    pasos:['Monta la cruz de espalda y revisa ambas envolturas.','Compacta y sube a la altura elegida.','Abre las piernas para soltar la envoltura y frenar en straddle.'],
    requisitos:['[Cruz de espalda](tel-cruz-espalda) perfecta.','Experiencia previa en caídas cortas.'],
    errores:['Abrir antes de tiempo.','Piernas flojas al frenar.'],
    seguridad:'Empieza por caídas de medio metro y ve subiendo solo cuando la recepción sea limpia.' },

  { id:'tel-rodadas-cadera', nombre:'Rodadas en llave de cadera', alias:'Hip key rolls', italiano:'Giri in chiave di ventre', otros:['Rolls de cadera','Hip rolls'], aparato:'telas', nivel:2, desde:['tel-llave-cadera'], dinamico:true,
    pasos:['Monta la llave de cadera y comprueba que la envoltura está bien asentada en el pliegue.','Agarra la tela de arriba y lleva el peso hacia atrás para iniciar la rodada.','Deja que la cadera gire alrededor de la tela con las piernas juntas y el abdomen activo.','Al terminar cada vuelta, recoloca la envoltura antes de encadenar la siguiente.'],
    requisitos:['[Llave de cadera](tel-llave-cadera) automatizada en ambos lados.','[Invertida](tel-invertida) sin impulso.'],
    errores:['Separar las piernas durante el giro y perder la envoltura.','Encadenar rodadas sin revisar la envoltura.'],
    seguridad:'Empieza a la altura de la cadera y con una sola rodada. Añade vueltas solo cuando salgan limpias.' },

  { id:'tel-caida-back-balance', nombre:'Caída en back balance', alias:'Back balance drop', italiano:'Caduta da back balance', aparato:'telas', nivel:3, desde:['tel-llave-cadera'], final:true, dinamico:true,
    pasos:['Desde llave de cadera, coloca la tela en la zona lumbar y busca el equilibrio de espaldas.','Revisa que la tela queda envuelta como te ha enseñado tu profe antes de soltar.','Suelta las manos y deja caer el cuerpo hacia atrás con el cuerpo tenso.','Recibe la caída con el abdomen y las piernas activos.'],
    requisitos:['[Llave de cadera](tel-llave-cadera) perfecta.','[Back balance](tel-back-balance) estático cómodo.','Supervisión de tu profe.'],
    errores:['Soltar antes de estar en equilibrio.','Cuerpo blando al recibir.'],
    seguridad:'Colchoneta y supervisión siempre. Móntala primero a baja altura y no sigas si la envoltura te genera dudas.' },

  { id:'tel-slack-drop', nombre:'Caída con tela floja', alias:'Slack drop', italiano:'Slack drop', otros:['Caída en slack','Caída de tela suelta'], aparato:'telas', nivel:3, desde:['tel-llave-cadera'], final:true, dinamico:true,
    pasos:['Monta la envoltura y prepara el tramo de tela floja tal y como te lo ha enseñado tu profe.','Comprueba la longitud de la tela floja: es la que decide cuánto caes.','Suelta con el cuerpo tenso y la forma marcada.','Recibe el tirón con el abdomen y los hombros activos.'],
    requisitos:['Caídas cortas ([estrella](tel-caida-estrella) o [cruz](tel-caida-cruz)) limpias.','Supervisión de tu profe.'],
    errores:['Dejar más tela floja de la que controlas.','Cuerpo blando al recibir el tirón.'],
    seguridad:'De las caídas con más tirón: más tela floja es más caída. Empieza con muy poca tela, con colchoneta y siempre con supervisión.' },

  { id:'tel-spagat', nombre:'Spagat en las telas', alias:'Splits', italiano:'Spaccata', otros:['Split','Straddle split'], aparato:'telas', nivel:2, desde:['tel-doble-llave-pie'],
    pasos:['Desde la doble llave de pie, siéntate sobre los talones con las manos en las telas.','Sube las manos por las telas, con los brazos estirados.','Abre las piernas a los lados hasta el spagat, con el pecho alto.'],
    requisitos:['[Doble llave de pie](tel-doble-llave-pie) fiable.','Spagat lateral en el suelo, o casi.'],
    errores:['Abrir más de lo que te da el spagat del suelo.','Dejar caer el pecho.'],
    seguridad:'Las telas tiran de los pies hacia fuera: abre poco a poco y con las manos sujetando.' },

  { id:'tel-spagat-frontal', nombre:'Spagat de frente en las telas', alias:'Front splits', otros:['Front split'], aparato:'telas', nivel:2, desde:['tel-doble-llave-pie','tel-spagat'],
    pasos:['En la doble llave de pie, sentada sobre los talones, sube las manos por las telas con los brazos estirados.','Gira el cuerpo hacia una de las telas, hasta tenerla delante, y deja la otra detrás.','Abre las piernas, una hacia delante y otra hacia atrás, hasta el spagat, con la cadera cuadrada y el pecho alto.'],
    requisitos:['[Doble llave de pie](tel-doble-llave-pie) fiable.','Spagat de frente en el suelo, o casi, con las dos piernas.'],
    errores:['Dejar la cadera abierta hacia un lado: gira del todo hacia la tela de delante.','Abrir más de lo que te da el spagat del suelo.'],
    seguridad:'Las telas tiran de los pies: abre poco a poco y con las manos sujetando.' },

  { id:'tel-paracaidas', nombre:'Paracaídas', alias:'Parachute', italiano:'Paracadute', aparato:'telas', nivel:3, desde:['tel-invertida'], final:true, dinamico:true,
    pasos:['Invierte en straddle con las telas separadas.','Envuelve cada pierna por fuera y luego por dentro de su tela, y atrapa las telas entre las piernas.','Pasa las telas por la espalda y luego por delante del cuerpo.','Agarra las telas y rueda hacia delante, con los brazos abiertos.'],
    requisitos:['[Invertida](tel-invertida) en straddle sin impulso.','[Cruz de espalda](tel-cruz-espalda).','Supervisión de tu profe.'],
    errores:['Envolturas flojas o desiguales.','Rodar con el cuerpo blando.'],
    seguridad:'Revisa las envolturas antes de rodar. Colchoneta y supervisión, y primero a poca altura.' },

  { id:'cue-trepada', nombre:'Trepada en cuerda', alias:'Rope climb', italiano:'Salita in corda', otros:['Subida en cuerda','Climb'], aparato:'cuerda', nivel:1,
    pasos:['Agarra la cuerda por encima de la cabeza con las dos manos.','Sube las rodillas y pasa la cuerda por fuera de un muslo y sobre el empeine.','Pisa con la planta del otro pie, apretando la cuerda contra el empeine de abajo.','Estira las piernas, empujando la pierna de abajo un poco hacia delante, y sube las manos.'],
    requisitos:['Colgada activa 20 segundos.'],
    errores:['Bloquear con el pie equivocado y resbalar.','Trepar solo con brazos.','Pie de abajo torcido hacia dentro (en hoz): mantenlo recto.','Hombros subidos: bájalos y abre el pecho para trepar con el tronco.'] },

  { id:'cue-trepada-rusa', nombre:'Trepada rusa en cuerda', alias:'Russian climb', italiano:'Salita russa', otros:['Subida rusa'], aparato:'cuerda', nivel:1,
    pasos:['Agarra la cuerda por encima de la cabeza con las dos manos.','Sube las rodillas y engancha la cuerda con un pie, sin darle la vuelta a la pierna, de forma que pase por encima del empeine.','Pisa la cuerda sobre ese empeine con el otro pie.','Ponte de pie sobre la pisada, sube las manos y repite el enganche en cada escalón.'],
    requisitos:['Colgada activa 20 segundos.'],
    errores:['Enganchar la cuerda floja y que ceda al cargar peso.','Estirar del todo la rodilla de arriba: déjala un poco doblada, con la cuerda entre las rodillas, para que no se tuerza.','Hombros subidos: bájalos y abre el pecho para trepar con el tronco.'] },

  { id:'cue-trepada-corvas', nombre:'Trepada de corvas en cuerda', alias:'Hocks climb', otros:['Straddle climb','Tourniquet climb','Trepada en straddle'], aparato:'cuerda', nivel:2, desde:['cue-invertida'], inicio:true,
    pasos:['Con la cuerda a un lado del cuerpo, invierte con las piernas abiertas en straddle.','Engancha la cuerda con la corva de la pierna contraria al lado en el que está, con la rodilla un poco girada hacia fuera y el pie en punta.','Suelta la mano del lado de esa rodilla y agarra la cuerda por encima de ella, mientras la otra tira de la cola hacia arriba para encajarla en la corva.','Aprieta la corva, lleva arriba la otra mano y sube el cuerpo, con la pierna libre levantada para que la cuerda no resbale.','Agárrate más arriba, suelta la corva y vuelve a invertir: la pierna que engancha va alternando.'],
    requisitos:['[Invertida en cuerda](cue-invertida) sin impulso.','[Trepada en cuerda](cue-trepada).'],
    progresion:['Invirtiendo con los brazos doblados, que es más fácil.','Invirtiendo con los brazos estirados.'],
    errores:['Llevar la rodilla recta a la cuerda: gírala un poco hacia fuera para que el enganche quede firme.','Pie flojo: en punta mantiene el enganche.','Dejar caer la pierna libre al subir: levantada, da más fricción.'] },

  { id:'cue-amazona', nombre:'Amazona en cuerda', alias:'Amazon', italiano:'Amazzone', aparato:'cuerda', nivel:1, desde:['cue-trepada','cue-trepada-rusa'],
    pasos:['De pie en la trepada, agarra la cuerda por arriba con una mano y gira un poco el cuerpo hacia ese lado.','Pasa el otro brazo por delante de la cuerda y estíralo todo lo que puedas, hasta que te quede por detrás del hombro, más allá del omóplato.','Afloja un poco los pies y vuelve a pisar, para que el cuerpo quede recto y en diagonal.','Suelta la mano de arriba y abre los dos brazos, con el pecho alto: te sujetan los pies y la espalda.'],
    requisitos:['[Trepada en cuerda](cue-trepada) cómoda.'],
    progresion:['Con la otra mano en la cuerda, de apoyo.','Cuando la postura sea estable, suéltala y abre los dos brazos.'],
    errores:['Dejar la cuerda en la axila en vez de por detrás del hombro: al soltar la mano, te vas.','Doblar la cadera: vuelve a pisar hasta quedar recta.'],
    seguridad:'Es una postura de descanso, pero te sujetan los pies: no sueltes la mano hasta notar la pisada firme.' },

  { id:'cue-llave-pie', nombre:'Llave de pie en cuerda', alias:'Foot lock', italiano:'Chiave di piede', otros:['Footlock','Llave de pie','Nodo piede'], aparato:'cuerda', nivel:1, desde:['cue-trepada','cue-trepada-rusa'],
    pasos:['Colgada con la cadera separada de la cuerda y los pies delante, a la altura de la cadera, envuelve la cuerda alrededor del tobillo y bajo el empeine.','Fija la vuelta pisando con el otro pie.','Verifica la tensión antes de cargar.'],
    requisitos:['[Trepada básica](cue-trepada).'],
    errores:['Vuelta floja.','Cargar sin comprobar.','Recoger poca cuerda con el pie libre: la vuelta sale corta y se escapa.'],
    seguridad:'La cuerda quema más que la tela: revisa la envoltura y evita deslizamientos con la piel descubierta.' },

  { id:'cue-invertida', nombre:'Invertida en cuerda', alias:'Inversion', italiano:'Inversione', otros:['Inversión','Tuck inversion'], aparato:'cuerda', nivel:1, desde:['cue-trepada','cue-trepada-rusa','cue-trepada-pinza'], inicio:true,
    pasos:['Agarra la cuerda a la altura de la cara.','Compacta las rodillas al pecho con el abdomen.','Rueda la cadera hacia arriba hasta quedar cabeza abajo, aún agrupada.','Estira las piernas hacia el techo.'],
    requisitos:['Compactar en L colgada.'],
    progresion:PROGRESION_INVERTIDA,
    errores:['Impulso en vez de control abdominal.','Estirar las piernas antes de que la cadera pase por encima de la cabeza.'] },

  { id:'cue-llave-cadera', nombre:'Llave de cadera en cuerda', alias:'Hip key', italiano:'Chiave di ventre', otros:['Hip lock','Hiplock'], aparato:'cuerda', nivel:2, desde:['cue-invertida','cue-trepada-corvas'],
    pasos:['Invierte y pasa la pierna de delante por delante de la cuerda: la cuerda queda en el pliegue de la cadera.','Lleva la otra pierna atrás, estirada, para bloquear la envoltura.','Comprueba el bloqueo con el muslo antes de soltar las manos.'],
    requisitos:['[Invertida en cuerda](cue-invertida).'],
    progresion:progresionLlaveCadera('cuerda'),
    errores:['Envoltura demasiado alta en la cintura.','Que la cuerda se enrolle en la pierna en vez de quedar en la ingle.'] },

  { id:'cue-banco', nombre:'Banco', alias:'Seat wrap', italiano:'Seduta', otros:['Asiento','Sit wrap','Seat'], aparato:'cuerda', nivel:2, desde:['cue-llave-cadera'],
    pasos:['Desde llave de cadera, pasa la cuerda por detrás del muslo.','Siéntate sobre la envoltura repartiendo el peso.','Estira una pierna para marcar la forma.'],
    requisitos:['[Llave de cadera en cuerda](cue-llave-cadera).'],
    errores:['Sentarse sobre una envoltura sin bloquear.'] },

  { id:'cue-sirena', nombre:'Sirena en cuerda', alias:'Mermaid', italiano:'Sirena', aparato:'cuerda', nivel:2, desde:['cue-llave-cadera'],
    pasos:['Desde llave de cadera, engancha el empeine superior en la cuerda.','Desliza la pierna de abajo hacia delante.','Arquea abriendo el pecho.'],
    requisitos:['[Llave de cadera](cue-llave-cadera).'],
    errores:['Perder la tensión de la envoltura al arquear.'] },

  { id:'cue-crucifijo', nombre:'Crucifijo', alias:'Crucifix', italiano:'Croce', otros:['Cruz'], aparato:'cuerda', nivel:2,
    pasos:['Envuelve la cuerda alrededor de un brazo hasta la axila.','Pasa la cuerda por detrás de la espalda y envuelve con ella el otro brazo, con el pecho alto.','Abre los brazos en cruz con las escápulas activas.'],
    requisitos:['Buena resistencia de hombros.'],
    errores:['Colgar de las articulaciones con hombros pasivos.'],
    seguridad:'Mucha carga en los hombros: entra progresivamente y no lo mantengas más de unos segundos al principio.' },

  { id:'cue-plancha', nombre:'Plancha invertida', alias:'Meathook', italiano:'Meat hook', otros:['Meat hook'], aparato:'cuerda', nivel:3, desde:['cue-invertida'],
    pasos:['Invierte y coloca la cuerda por detrás de un hombro y bajo la axila.','Bloquea con el dorsal y el brazo pegado al cuerpo.','Estira las piernas fuera del eje manteniendo el bloqueo.'],
    requisitos:['Mucha fuerza de dorsal y core.','[Invertida](cue-invertida) sin esfuerzo.'],
    errores:['Separar el brazo del cuerpo y perder el bloqueo.'] },

  { id:'cue-caida-sirena', nombre:'Caída de sirena', alias:'Mermaid drop', italiano:'Caduta da sirena', aparato:'cuerda', nivel:3, desde:['cue-sirena'], final:true, dinamico:true,
    pasos:['Monta la envoltura de sirena y revísala.','Compacta manteniendo la forma.','Suelta la envoltura y frena arqueando con el cuerpo tenso.'],
    requisitos:['[Sirena](cue-sirena) automatizada.','Supervisión.'],
    errores:['Cuerpo blando al recibir.'],
    seguridad:'Colchoneta y supervisión siempre. Monta la caída primero a baja altura.' },

  { id:'cue-giro-llave-pie', nombre:'Giro en llave de pie', alias:'Footlock spin', italiano:'Spin da chiave di piede', aparato:'cuerda', nivel:1, desde:['cue-llave-pie'], dinamico:true,
    pasos:['Monta la llave de pie y verifica la vuelta.','Agarra la cuerda con las dos manos y pega el cuerpo a ella.','Quien está abajo gira la cuerda: compacta el cuerpo para girar más rápido y ábrelo para frenar.','Al terminar, fija la mirada en un punto para recuperar la orientación.'],
    requisitos:['[Llave de pie en cuerda](cue-llave-pie) fiable.','Alguien que sepa girar la cuerda desde abajo.'],
    errores:['Separarse de la cuerda y aflojar la llave con la fuerza del giro.'],
    seguridad:'El giro marea: empieza con pocas vueltas, para en cuanto te marees y baja con calma.' },

  { id:'cue-rodadas-cadera', nombre:'Rodadas en llave de cadera en cuerda', alias:'Hip key rolls', italiano:'Giri in chiave di ventre', otros:['Rolls de cadera','Hip rolls'], aparato:'cuerda', nivel:2, desde:['cue-llave-cadera'], dinamico:true,
    pasos:['Monta la llave de cadera y comprueba que la cuerda está en el pliegue, no en la cintura.','Agarra la cuerda por encima y lleva el peso hacia atrás para iniciar la rodada.','Gira alrededor de la cuerda con las piernas juntas y el abdomen activo.','Recoloca la envoltura antes de encadenar la siguiente vuelta.'],
    requisitos:['[Llave de cadera en cuerda](cue-llave-cadera) automatizada.'],
    errores:['Envoltura alta en la cintura que se desplaza al girar.','Encadenar vueltas sin revisar.'],
    seguridad:'La cuerda roza más que la tela: ropa larga en cadera y piernas, y empieza a baja altura.' },

  { id:'cue-caida-cadera', nombre:'Caída de llave de cadera', alias:'Hip key drop', italiano:'Caduta da chiave di ventre', aparato:'cuerda', nivel:3, desde:['cue-llave-cadera'], final:true, dinamico:true,
    pasos:['Monta la envoltura de la caída como te la ha enseñado tu profe y revísala.','Compacta manteniendo la forma.','Suelta y deja que la cuerda se desenrolle con el cuerpo tenso.','Frena con la cadera y el abdomen activos al final del recorrido.'],
    requisitos:['[Llave de cadera en cuerda](cue-llave-cadera) perfecta.','Supervisión de tu profe.'],
    errores:['Envoltura incompleta.','Cuerpo blando al frenar.'],
    seguridad:'Colchoneta y supervisión siempre. La cuerda quema: ropa larga y nunca piel descubierta en la zona de la envoltura.' },

  { id:'cue-lazo-muneca', nombre:'Lazo de muñeca', alias:'Hand loop', italiano:'Cappio al polso', otros:['Lazo de mano','Wrist loop','Loop'], aparato:'cuerda', nivel:2,
    pasos:['Haz el lazo en la cuerda a la altura que te marque tu profe y comprueba que no se corre.','Mete la mano hasta que el lazo quede ajustado en la muñeca y agarra la cuerda por encima.','Cuelga con el hombro activo, lejos de la oreja.','Usa la otra mano en la cuerda para estabilizarte hasta que la colgada sea sólida.'],
    requisitos:['Colgada a un brazo en barra.','Hombros activos en colgadas largas.'],
    errores:['Lazo flojo que se escurre hacia la mano.','Hombro pasivo, colgando de la articulación.'],
    seguridad:'Toda la carga va a una muñeca y un hombro: revisa el lazo antes de cada subida y empieza con tiempos cortos.' },

  { id:'cue-piruetas', nombre:'Piruetas', alias:'Spins', italiano:'Spin', otros:['Pirouettes','Giros','Vueltas'], aparato:'cuerda', nivel:2, desde:['cue-lazo-muneca'], dinamico:true,
    pasos:['Desde el lazo de muñeca, pega el cuerpo a la cuerda en línea con el brazo.','Inicia el giro con un impulso de cadera, o deja que alguien gire la cuerda desde abajo.','Cierra el cuerpo (brazo libre y piernas pegados) para girar más rápido y ábrelo para frenar.','Frena del todo antes de cambiar de figura o bajar.'],
    requisitos:['[Lazo de muñeca](cue-lazo-muneca) sólido.','[Giro en llave de pie](cue-giro-llave-pie) cómodo.'],
    errores:['Separarse del eje y convertir el giro en un balanceo.','Dejar que el hombro ceda con la fuerza del giro.'],
    seguridad:'Marea y carga mucho el hombro: pocas vueltas al principio y para en cuanto te marees.' },

  { id:'cue-fuetes', nombre:'Fuetes', alias:'Fouettés', italiano:'Fouetté', otros:['Fouetté'], aparato:'cuerda', nivel:3, desde:['cue-lazo-muneca'], dinamico:true,
    pasos:['Desde el lazo de muñeca, genera un balanceo circular alrededor de la cuerda.','En cada vuelta, lanza las piernas hacia fuera y recógelas para dar el latigazo.','Mantén el hombro del lazo activo y el cuerpo largo en todas las vueltas.','Reduce el impulso poco a poco hasta quedarte quieta antes de soltar.'],
    requisitos:['[Piruetas](cue-piruetas) controladas.','Mucha fuerza de hombro y de agarre.','Supervisión de tu profe.'],
    errores:['Hombro que cede en el latigazo.','Parar o soltar de golpe.'],
    seguridad:'Fuerza centrífuga alta sobre la muñeca y el hombro. Solo con tu profe, con el lazo revisado y espacio libre alrededor.' },

  { id:'cue-mortal', nombre:'Mortal en lazo de muñeca', alias:'Somersault', italiano:'Salto mortale nel cappio', otros:['Salto mortal','Flip'], aparato:'cuerda', nivel:3, desde:['cue-lazo-muneca'], final:true, dinamico:true,
    pasos:['Desde el lazo de muñeca, genera un balanceo controlado con el cuerpo largo.','En el punto que te marque tu profe, agrupa las rodillas al pecho.','Rota alrededor del agarre con el brazo del lazo estirado y el hombro activo.','Abre el cuerpo para recibir y frena el balanceo.'],
    requisitos:['[Fuetes](cue-fuetes) y [piruetas](cue-piruetas) controlados.','Mortal en suelo o cama elástica.','Supervisión directa de tu profe.'],
    errores:['Agrupar tarde y quedarse sin rotación.','Recibir con el hombro pasivo.'],
    seguridad:'La figura con más riesgo de la cuerda. Nunca sin supervisión directa, colchoneta gruesa y progresiones previas en suelo.' },

  { id:'cue-trepada-pinza', nombre:'Trepada sin piernas', alias:'Straddle climb', italiano:'Salita in squadra', otros:['Pike climb','Trepada en pinza','Rope climb without legs'], aparato:'cuerda', nivel:3,
    pasos:['Colgada de la cuerda, sube las piernas estiradas hasta la horizontal, en straddle o en carpa.','Sube una mano por encima de la otra sin bajar las piernas.','Sigue mano a mano, con los hombros activos y las piernas quietas.'],
    requisitos:['L colgada 10 segundos.','Dominadas.'],
    progresion:['Apréndela primero bajando: mano a mano hacia abajo, con las piernas arriba.','Subiendo, con las rodillas dobladas (agrupada).','Subiendo, con las piernas estiradas en straddle o en carpa.'],
    errores:['Dejar caer las piernas al cambiar de mano.','Balancearse para subir.'] },

  { id:'cue-bandera', nombre:'Bandera en cuerda', alias:'Flag', italiano:'Bandiera', otros:['Rope flag'], aparato:'cuerda', nivel:3,
    pasos:['Agarra la cuerda con las dos manos, una arriba y otra más abajo, con los brazos estirados.','Empuja la mano de abajo hacia abajo y hacia fuera, con el brazo a 90° del cuerpo o algo más, nunca menos.','Separa el cuerpo de la cuerda, de lado y en línea, con los dos brazos estirados y tensos.'],
    requisitos:['Colgada activa sólida.','Plancha lateral en el suelo 30 segundos.'],
    errores:['Doblar los brazos.','Cerrar el brazo de abajo por debajo de 90°.','Cadera caída que rompe la línea.'],
    seguridad:'Mucha carga en los hombros: empieza con el cuerpo casi vertical y ábrelo poco a poco.' },

  { id:'cue-colgada-corvas', nombre:'Colgada de corvas en cuerda', alias:'Hocks hang', italiano:'Doppia poplitea', otros:['Knee hang','Colgada de rodillas'], aparato:'cuerda', nivel:2, desde:['cue-trepada','cue-trepada-rusa'],
    pasos:['Desde la trepada en una pierna, engancha la cuerda con la corva de la otra.','Con la mano de abajo, pasa por debajo de las rodillas y empuja la cuerda hacia arriba mientras las rodillas la aprietan.','Baja la cadera con las puntas estiradas, apretando la cuerda detrás de las rodillas.','Suelta una mano y luego, despacio, la otra: cuelga cabeza abajo.'],
    requisitos:['[Trepada en cuerda](cue-trepada).','[Invertida en cuerda](cue-invertida).'],
    progresion:['Desde la trepada, a poca altura.','Desde un lazo de cuerda: pasa las piernas estiradas y algo separadas por el lazo, con las rodillas mirando arriba antes de doblarlas.'],
    errores:['Dejar mucho rato la mano de abajo: tira de la cuerda y la saca de las corvas.','Puntas sueltas: estíralas para cerrar el enganche.'],
    seguridad:'Solo te sujetan las corvas: apréndela a poca altura y con colchoneta.' },

  { id:'cue-colgada-pie', nombre:'Colgada de un pie en cuerda', alias:'Foot hang', otros:['Single ankle hang','Eagle','Colgada de un tobillo en cuerda'], aparato:'cuerda', nivel:3, desde:['cue-trepada'],
    pasos:['En la trepada, con la cuerda pisada entre los dos pies, agárrate con las dos manos por encima.','Sin soltarte, siéntate hacia atrás y baja el cuerpo: el pie de arriba queda al lado del pie de base.','Con la pierna de base estirada, para que el pie llegue a su sitio, ponlo en flexión y sin torcer, y empuja la cuerda con su borde de fuera.','Suelta las manos poco a poco y cuelga cabeza abajo de ese pie, con la otra pierna libre.'],
    requisitos:['[Trepada en cuerda](cue-trepada) cómoda.','Sentirte cómoda cabeza abajo.','Supervisión de tu profe.'],
    errores:['Doblar la pierna de base al bajar: el pie no llega a su sitio.','Pie en punta o torcido hacia dentro (en hoz).'],
    seguridad:'Solo te sujeta un pie: a poca altura, con colchoneta y con tu profe mirando el enganche antes de soltar las manos. Para salir, agárrate a la cuerda y sube mano sobre mano hasta agarrarla por encima del pie, baja la pierna libre y suelta el pie de base. Por confirmar con mi profe.' },

  { id:'cue-rueda-corvas', nombre:'Rueda de corvas', alias:'Hocks cartwheel', aparato:'cuerda', nivel:3, desde:['cue-colgada-corvas'], final:true, dinamico:true,
    pasos:['Desde la colgada de corvas, pasa la cuerda por delante del cuerpo y alrededor de la espalda.','Agarra con una mano la cuerda más cercana a las rodillas y con la otra la cola, lejos, por encima de la cabeza.','Suelta las piernas, mejor una y luego la otra: el cuerpo rueda de lado.','Abajo, arquea la espalda, mira arriba y abre los brazos en un crucifijo fuerte.'],
    requisitos:['[Colgada de corvas en cuerda](cue-colgada-corvas) sólida.','[Crucifijo](cue-crucifijo).','Supervisión de tu profe.'],
    progresion:['Con media vuelta de envoltura.','Soltando una pierna y luego la otra.','Soltando las dos piernas a la vez.'],
    errores:['Cuerpo blando al rodar.','No abrir los brazos al final: el crucifijo es lo que te frena.'],
    seguridad:'Colchoneta y supervisión. Empieza con media vuelta de envoltura y a poca altura.' },

  { id:'cue-catcher', nombre:'Catcher', alias:'Catcher’s', italiano:'Catcher', otros:['Catchers','Catch','Catcher’s hang','Medio catcher'], aparato:'cuerda', nivel:2, desde:['cue-invertida'],
    pasos:['Invierte y engancha la cuerda con la corva de una pierna: la cadera sube por encima de las manos.','Sujeta la cuerda en la ingle con la mano de abajo y busca la cola por encima de la cabeza, no por detrás de la espalda.','En cuanto agarres la cola, suelta la mano de la ingle.','Cuelga cabeza abajo con la cadera nivelada y relajada, y el cuerpo recto hacia el suelo.'],
    requisitos:['[Invertida en cuerda](cue-invertida) sin impulso.','[Llave de cadera en cuerda](cue-llave-cadera).'],
    progresion:['Medio catcher: solo hasta agarrar la cola, y deshaz.','Catcher completo, con las rodillas juntas.','Variantes: rodillas separadas o las dos piernas estiradas.'],
    errores:['Buscar la cola por detrás de la espalda.','Dejar la mano en la ingle después de agarrar la cola.','Cadera torcida: nivélala para colgar recta.'] },

  { id:'cue-stag', nombre:'Stag', alias:'Stag', aparato:'cuerda', nivel:2, desde:['cue-catcher'],
    pasos:['Desde el catcher, pega el cuerpo a la cuerda, sin dejar que se separe.','Pasa el brazo por debajo de la rodilla contraria y agarra la cuerda.','Barre la pierna estirada hacia abajo para incorporarte, apretando la cuerda detrás de la rodilla.','Ya derecha, abre el brazo libre y la pierna estirada.'],
    requisitos:['[Catcher](cue-catcher) sólido.'],
    errores:['Dejar que el cuerpo se separe de la cuerda.','Aflojar la corva al incorporarte: la cuerda se escapa.'] },

  { id:'cue-caida-catcher', nombre:'Caída de catcher', alias:'Catcher’s drop', aparato:'cuerda', nivel:3, desde:['cue-catcher'], final:true, dinamico:true,
    pasos:['Desde el catcher, tira de la cuerda en la cadera hasta hacer un lazo de unos 60 cm.','A la vez, sujeta la cuerda en la ingle y junta las rodillas.','Suelta las manos y cae: el lazo se recoge hasta frenarte.','Recibe con el cuerpo tenso y las rodillas juntas.'],
    requisitos:['[Catcher](cue-catcher) automatizado.','Supervisión de tu profe.'],
    errores:['Separar las rodillas al caer.','Hacer el lazo más largo de lo que controlas: más lazo, más caída.'],
    seguridad:'Colchoneta y supervisión siempre. Empieza con un lazo corto y a poca altura.' },

  { id:'cue-estrella-mar', nombre:'Estrella de mar', alias:'Starfish', otros:['Catcher’s baby drop','Baby drop'], aparato:'cuerda', nivel:3, desde:['cue-catcher'], final:true, dinamico:true,
    pasos:['Desde el catcher, pasa la cuerda por delante del cuerpo.','Estira brazos y piernas en estrella, con todo el cuerpo tenso.','Suelta y deja que el cuerpo ruede de lado con la estrella marcada.','Recibe cabeza abajo cuando la cuerda te frene, sin perder la forma.'],
    requisitos:['[Catcher](cue-catcher) automatizado.','Supervisión de tu profe.'],
    errores:['Perder la tensión de la estrella mientras ruedas.','Soltar antes de tener la cuerda por delante.'],
    seguridad:'Es la caída más pequeña del catcher, pero sigue siendo una caída: colchoneta, poca altura y tu profe delante.' },

  { id:'cue-equilibrio-frontal', nombre:'Equilibrio frontal en cuerda', alias:'Front balance', italiano:'Front balance', otros:['Ball'], aparato:'cuerda', nivel:2, desde:['cue-trepada','cue-trepada-rusa','cue-llave-pie'],
    pasos:['De pie en la cuerda, baja rápido la mano de abajo hasta debajo de la cadera, para hacerte un asiento con la cuerda.','A la vez, lleva las dos piernas a un lado de la cuerda.','Dóblate por la mitad rápido y suelta enseguida la mano de arriba: la cadera queda arriba, y el tronco y las piernas cuelgan doblados hacia el mismo lado. La mano de abajo sujeta la cola junto a la cadera.'],
    requisitos:['[Trepada](cue-trepada) o [llave de pie](cue-llave-pie) cómodas.','Fuerza de abdomen.'],
    errores:['Hacer el asiento despacio: la cuerda se escapa de la cadera.','Quedarte con la mano de arriba agarrada: el equilibrio no llega.'] },

  { id:'cue-back-balance', nombre:'Equilibrio de espalda en cuerda', alias:'Back balance', italiano:'Back balance', aparato:'cuerda', nivel:3, desde:['cue-catcher'],
    pasos:['Desde el medio catcher, coloca la cuerda sobre la cadera, no en la cintura.','Estira el brazo de abajo y empuja con él contra la cadera, mientras las piernas bajan.','Con el cuerpo en su sitio, suelta la mano de arriba, echa la cabeza atrás y lleva el peso del brazo más allá de la cabeza: quedas arqueada, con la cadera arriba y las piernas por debajo.'],
    requisitos:['[Catcher](cue-catcher) sólido.','Movilidad de espalda y hombros.'],
    progresion:['Si te falta flexibilidad, abre y dobla un poco las piernas.','Con las piernas estiradas.'],
    errores:['Cuerda en la cintura en vez de en la cadera.','Doblar el brazo de abajo.'] },

  { id:'tra-subida', nombre:'Subida a la barra', alias:'Pullover', italiano:'Salita in capovolta', otros:['Pull over','Subida de barriga'], aparato:'trapecio', nivel:1, desde:['tra-batidos'], inicio:true,
    pasos:['Agarra la barra con las manos a la anchura de los hombros y empieza a tirar.','Apunta con las rodillas a la barra a la vez que tiras con los brazos, y pasa las piernas por encima.','Lleva la cadera a la barra y, mientras los pies bajan por el otro lado, sube el tronco hasta quedar en apoyo, con los brazos estirados.'],
    requisitos:['Colgada activa.','Compactar colgada.'],
    progresion:['Primero desde los batidos: el balanceo te ayuda a subir.','Después desde parada, sin batido: pide bastante más fuerza.'],
    errores:['Impulsar con las piernas sin activar el abdomen.','Tirar con los brazos tarde, cuando las piernas ya han subido.','Barra por debajo de la cadera al rodar.'] },

  { id:'tra-sentada', nombre:'Sentada en barra', alias:'Sit', italiano:'Seduta', otros:['Sentado','Seat','Sitting'], aparato:'trapecio', nivel:1, desde:['tra-subida'],
    pasos:['Desde el apoyo, pasa las piernas por delante de la barra y siéntate con la barra bajo los isquios.','Agarra las cuerdas a la altura del pecho.','Alarga la columna y encuentra el equilibrio.'],
    requisitos:['[Subida a la barra](tra-subida).'],
    errores:['Sentarse demasiado atrás y perder el equilibrio.'] },

  { id:'tra-colgada-rodillas', nombre:'Colgada de rodillas', alias:'Knee hang', italiano:'Doppia poplitea', otros:['Colgada de corvas','Hock hang','Hocks'], aparato:'trapecio', nivel:1, desde:['tra-sentada','tra-skinners','tra-voltereta-adelante','tra-subida-corvas'],
    pasos:['Desde sentada, échate atrás con las manos en las cuerdas hasta tener la barra en las corvas.','Sujétate a las cuerdas mientras bajas el tronco.','Deja caer los brazos cuando el enganche esté firme.'],
    requisitos:['[Sentada](tra-sentada) estable.'],
    errores:['Enganchar con la corva demasiado abierta.','Cadera echada atrás: empújala hacia delante para que las corvas agarren bien la barra.'],
    seguridad:'Baja siempre el tronco con las manos en las cuerdas, nunca soltándote de golpe.' },

  { id:'tra-nido', nombre:'Nido', alias:"Bird's nest", italiano:'Nido', otros:['Nido de pájaro','Nest','Basket'], aparato:'trapecio', nivel:2, desde:['tra-batidos'],
    pasos:['Colgada de la barra con las manos, sube las piernas agrupadas hasta quedar cabeza abajo.','Engancha los empeines en las cuerdas, uno en cada una, por encima de las manos.','Empuja la cadera hacia delante y arquea la espalda: tripa hacia el suelo, pecho al frente y una curva continua de los hombros a la cadera.'],
    requisitos:['Colgada activa de la barra.','Subir las piernas agrupadas colgada de las manos.','Movilidad de espalda.'],
    progresion:['Primero con las manos en la barra.','Cuando la postura sea cómoda, con las manos en las cuerdas.'],
    errores:['Forzar la lumbar en vez de repartir el arco.','Doblar las rodillas: las piernas van estiradas.'] },

  { id:'tra-sirena', nombre:'Sirena en trapecio', alias:'Mermaid', italiano:'Sirena', aparato:'trapecio', nivel:2, desde:['tra-nido'],
    pasos:['Desde el nido, con las manos en la barra, lleva los dos empeines a la misma cuerda, por encima de las manos, con las piernas juntas.','Empuja la cadera hacia delante y arquea: piernas estiradas, pecho al frente y una curva continua, como en el nido.','Suelta la mano del lado de los pies y alarga ese brazo hacia el suelo; la otra se queda en la barra, junto a la otra cuerda.'],
    requisitos:['[Nido](tra-nido) cómodo.','Movilidad de espalda.'],
    progresion:['Con las dos manos en la barra.','Con una mano.','Con las manos en las cuerdas, por encima de la barra (mermaid in the ropes).'],
    errores:['Doblar las rodillas: las piernas van estiradas.','Forzar la lumbar en vez de repartir el arco.'] },

  { id:'tra-medio-angel', nombre:'Medio ángel', alias:'Half angel', otros:['Angel','Half angel forwards','Half angel backwards'], aparato:'trapecio', nivel:2, desde:['tra-sirena'],
    pasos:['Desde la sirena, deja un solo pie enganchado en la cuerda, en flexión y sin torcerlo.','Saca la otra pierna y estírala hacia abajo.','Con una mano en la barra, junto a la otra cuerda, alarga el brazo libre y abre el pecho.'],
    requisitos:['[Nido](tra-nido) y [sirena](tra-sirena) cómodos.','Movilidad de espalda.'],
    progresion:['Hacia delante (half angel forwards), con el pecho mirando al suelo.','Hacia atrás (half angel backwards), con el pecho hacia el techo: baja la pierna libre hasta el máximo estiramiento.'],
    errores:['Pie de la cuerda torcido hacia dentro (en hoz) o en punta: va en flexión.'],
    seguridad:'Te sujetan un pie y una mano: a poca altura y con colchoneta hasta que el pie no se mueva de la cuerda.' },

  { id:'tra-media-luna', nombre:'Media luna', alias:'Half moon', italiano:'Mezzaluna', aparato:'trapecio', nivel:2, desde:['tra-sentada','tra-skinners','tra-voltereta-adelante','tra-subida-corvas'],
    pasos:['Desde sentada, pasa una pierna por fuera de la cuerda.','Engancha la corva y deja caer el tronco hacia el lado.','Estira la pierna libre y abre el pecho.'],
    requisitos:['[Sentada](tra-sentada) estable.'],
    errores:['Cadera girada que rompe la línea.'] },

  { id:'tra-angel', nombre:'Gacela', alias:'Gazelle', italiano:'Gazzella', aparato:'trapecio', nivel:2, desde:['tra-sentada','tra-skinners','tra-voltereta-adelante','tra-subida-corvas'],
    pasos:['Desde sentada, ponte de lado sobre la barra, con la barra entre los glúteos, y estira una pierna a lo largo de ella, con el tobillo por fuera de la cuerda.','Dobla la otra pierna, con la cuerda entre la rodilla y el cuerpo.','Déjate caer hacia atrás por debajo de la barra y abre los brazos.'],
    requisitos:['[Sentada](tra-sentada) estable.','[Colgada de rodillas](tra-colgada-rodillas).'],
    errores:['Apoyo inestable en la barra.','Dejarse caer sin la cuerda bien sujeta entre la rodilla y el cuerpo.'] },

  { id:'tra-amazona', nombre:'Amazona', alias:'Amazon', italiano:'Amazzone', aparato:'trapecio', nivel:2, desde:['tra-sentada','tra-skinners','tra-voltereta-adelante','tra-subida-corvas'],
    pasos:['Desde sentada junto a una cuerda, pásala por detrás del cuello.','Inclínate hacia fuera: la cuerda queda atrapada entre el cuello y el hombro.','Estira hacia abajo el brazo de ese lado hasta agarrar la barra, y suelta la otra mano.'],
    requisitos:['[Sentada](tra-sentada) estable.','Hombros estables.'],
    progresion:['Primero con la otra mano en la cuerda, de apoyo.','Cuando la postura sea estable, suéltala y estira el brazo libre.'],
    errores:['Dejar que la cuerda suba hacia la garganta en vez de quedar entre el cuello y el hombro.'] },

  { id:'tra-molinillo', nombre:'Molinillo', alias:'Mill circle', italiano:'Mulinello', otros:['Molino','Stride circle','Mill wheels'], aparato:'trapecio', nivel:2, desde:['tra-sentada','tra-skinners','tra-voltereta-adelante','tra-subida-corvas'], dinamico:true,
    pasos:['Desde sentada, pasa una pierna por detrás de la barra: quedas a horcajadas, con una pierna delante y otra detrás.','Agarra la barra con las dos manos, a los lados del cuerpo, estira los brazos y abre las piernas: la barra queda en la ingle.','Lánzate hacia delante con el pecho alto y gira alrededor de la barra, con las piernas abiertas en tijera.','Vuelve arriba, otra vez apoyada a horcajadas, y frena con los brazos estirados.'],
    requisitos:['[Sentada](tra-sentada) estable.','Apoyo en la barra con los brazos estirados.'],
    errores:['Cerrar la tijera durante el giro.','Dejar que la barra resbale de la ingle hacia la rodilla.','Agarrarse a las cuerdas: se enrollan con el giro.'],
    seguridad:'Apréndelo con el trapecio bajo y con tu profe acompañando el giro, hasta que llegues arriba sin perder la tijera.' },

  { id:'tra-plancha', nombre:'Plancha en cuerdas', alias:'Planche', italiano:'Planche', otros:['Plancha'], aparato:'trapecio', nivel:3, desde:['tra-sentada','tra-skinners','tra-voltereta-adelante','tra-subida-corvas'],
    pasos:['Desde sentada, agarra cada cuerda con una mano, justo por encima de la barra.','Bloquea las escápulas, adelanta los hombros por delante de las manos y despega la cadera con las rodillas agrupadas.','Estira las piernas hacia atrás hasta que el cuerpo quede horizontal, con abdomen y glúteo activos.'],
    requisitos:['Mucha fuerza de core y hombros.','Plancha agrupada en paralelas o en el suelo.'],
    errores:['Cadera caída.','Hombros encima de las manos, sin adelantarlos: el peso de las piernas te tumba hacia atrás.','Doblar los codos.'] },

  { id:'tra-colgada-tobillos', nombre:'Colgada de tobillos', alias:'Ankle hang', italiano:'Tenuta talloni', aparato:'trapecio', nivel:3, desde:['tra-nido'],
    pasos:['Desde el nido, baja los pies por las cuerdas hasta la barra.','Con la barra detrás de los tobillos y un pie en cada cuerda, por el empeine, pon los pies en flexión y estira las piernas.','Suelta las manos poco a poco y baja el tronco con control hasta colgar de los tobillos.'],
    requisitos:['Bloqueo de tobillos verificado.','Supervisión.'],
    errores:['Bloqueo flojo.','Pies relajados: mantenlos en flexión, empujando las cuerdas hacia dentro.','Soltar las manos sin comprobar.'],
    seguridad:'De las figuras con más riesgo del trapecio. Nunca sin colchoneta y sin alguien mirando el bloqueo.' },

  { id:'tra-colgada-empeines', nombre:'Colgada de empeines', alias:'Toe hang', aparato:'trapecio', nivel:3, desde:['tra-batidos','tra-straddle'],
    pasos:['Colgada de las manos, agrúpate y sube los pies a la barra, entre las manos.','Engancha la barra con la parte alta de los dos pies, cerca del tobillo, no con los dedos.','Suelta las manos y estira el cuerpo, con la cadera empujando hacia delante, hasta colgar cabeza abajo.'],
    requisitos:['[Colgada de tobillos](tra-colgada-tobillos) sólida.','Supervisión de tu profe.'],
    errores:['Barra en los dedos en vez de en la parte alta del pie.','Cadera echada atrás: empújala hacia delante.'],
    seguridad:'Solo te sujetan los empeines. Nunca sin colchoneta y sin tu profe al lado. Para salir, dóblate por la cadera, agarra la barra con las dos manos, suelta los pies y baja a colgada. Por confirmar con mi profe, igual que la entrada.' },

  { id:'tra-caida-espalda', nombre:'Caída de espalda', alias:'Drop to hocks', italiano:'Caduta indietro in poplitea', aparato:'trapecio', nivel:3, desde:['tra-sentada','tra-skinners','tra-voltereta-adelante','tra-subida-corvas'], dinamico:true,
    pasos:['Desde sentada, con las manos en las cuerdas, echa el tronco un poco atrás.','Suelta y déjate caer hacia atrás con control: la barra resbala hasta las corvas.','Frena el movimiento con las piernas y el abdomen.'],
    requisitos:['[Colgada de rodillas](tra-colgada-rodillas) sólida.','Fuerza de isquios.'],
    errores:['Soltar el control y caer de golpe.'],
    seguridad:'Colchoneta y progresión: primero el movimiento a medio recorrido, con las manos siempre disponibles.' },

  { id:'tra-batidos', nombre:'Batidos', alias:'Beats', italiano:'Slanci', otros:['Balanceos','Swings'], aparato:'trapecio', nivel:1, dinamico:true,
    pasos:['Cuelga de la barra con agarre activo y los hombros encajados.','Arquea ligeramente llevando las piernas hacia atrás.','Pasa a posición hueca llevando las piernas hacia delante.','Encadena el movimiento desde el abdomen, sin doblar los codos, y frena antes de soltar.'],
    requisitos:['Colgada activa 30 segundos.'],
    errores:['Generar el impulso con los brazos en vez de con el cuerpo.','Hombros subidos hacia las orejas: bájalos para que el cuello quede largo.','Piernas y lumbar sueltas: el batido sale del cuerpo tenso, llevando las piernas hacia abajo y atrás.','Soltar la barra en pleno balanceo.'],
    seguridad:'Suelta siempre con el cuerpo quieto, nunca en el punto alto del balanceo.' },

  { id:'tra-vuelta-cadera', nombre:'Vuelta de cadera atrás', alias:'Back hip circle', italiano:'Giro addominale indietro', otros:['Vuelta de cadera','Hip circle'], aparato:'trapecio', nivel:2, desde:['tra-subida','tra-equilibrio-frontal'], dinamico:true,
    pasos:['Desde la subida, quédate en apoyo con la barra en la cadera y los brazos estirados.','Lleva las piernas un poco atrás y déjalas volver hacia la barra.','Gira hacia atrás alrededor de la barra manteniéndola pegada a la cadera.','Termina otra vez en apoyo con los brazos estirados.'],
    requisitos:['[Subida a la barra](tra-subida) limpia.','Buena fuerza de agarre.'],
    errores:['Separar la cadera de la barra durante el giro.','Doblar los codos.'] },

  { id:'tra-vuelta-cadera-adelante', nombre:'Vuelta de cadera adelante', alias:'Front hip circle', italiano:'Giro addominale avanti', otros:['Barrel rolls','Russian rolls'], aparato:'trapecio', nivel:3, desde:['tra-equilibrio-frontal'], dinamico:true,
    pasos:['Empieza en equilibrio frontal, con la barra justo debajo de los huesos de la cadera.','Vuelca hacia delante, dóblate sobre la barra y agárrate los muslos.','Dobla las rodillas y deja que el impulso te lleve rodando alrededor de la barra, pegada a la cadera.','Suelta los muslos y ábrete para volver al equilibrio frontal.'],
    requisitos:['[Equilibrio frontal](tra-equilibrio-frontal) estable.','[Vuelta de cadera atrás](tra-vuelta-cadera).','Supervisión de tu profe.'],
    errores:['Separar la cadera de la barra durante el giro.'],
    seguridad:'Ruedas de cabeza y sin manos en la barra: con colchoneta y con tu profe al lado. Por confirmar con mi profe: que las rodillas van dobladas en el giro. Por completar con mi profe: los escalones para aprenderla.' },

  { id:'tra-corvas-talones', nombre:'Caída de corvas a talones', alias:'Hocks to heels', italiano:'Caduta da poplitea ai talloni', otros:['Corvas a talones','Caída a talones','Knee hang to heel hang'], aparato:'trapecio', nivel:3, desde:['tra-colgada-rodillas'], final:true, dinamico:true,
    pasos:['Desde colgada de rodillas, genera un balanceo controlado.','En el punto que te marque tu profe, suelta las corvas.','Deja que la barra resbale hasta el bloqueo de talones con los pies en flexión.','Recibe con los tobillos firmes y el cuerpo tenso.'],
    requisitos:['[Colgada de tobillos](tra-colgada-tobillos) sólida y verificada.','Supervisión de tu profe.'],
    errores:['Pies relajados que no bloquean.','Soltar las corvas fuera de tiempo.'],
    progresion:['Colgada de talones estática, primero con loncha (el arnés con cuerda que sujeta tu profe): abre despacio y sube siempre con la cabeza primero.','La caída desde un balanceo pequeño, también con loncha.','Sin loncha, solo cuando tu profe lo vea claro.'],
    seguridad:'De los dinámicos con más riesgo del trapecio. Nunca sin colchoneta gruesa, supervisión directa y progresiones previas.' },

  { id:'tra-equilibrio-frontal', nombre:'Equilibrio frontal', alias:'Front balance', italiano:'Front balance', aparato:'trapecio', nivel:2, desde:['tra-subida','tra-vuelta-cadera'],
    pasos:['Desde el apoyo, con las manos en la barra, desliza la barra hasta justo debajo de los huesos de la cadera.','Inclina el tronco hacia delante mientras las piernas, estiradas y juntas, suben por detrás.','En el punto de equilibrio, suelta las manos y abre los brazos: pecho alto y glúteos apretados.'],
    requisitos:['[Subida a la barra](tra-subida) con un apoyo estable.','Fuerza de espalda y glúteos: superman y extensiones en el suelo.'],
    progresion:['Busca el punto de equilibrio con las manos en las cuerdas.','Suelta una mano y luego la otra.'],
    errores:['Dejar caer el pecho: mantenlo alto.','Glúteos y piernas sueltos: la línea se rompe y pierdes el equilibrio.','Apoyar en la tripa: el apoyo va justo debajo de los huesos de la cadera, aunque el punto exacto cambia de una persona a otra.'],
    seguridad:'Si pierdes el equilibrio, caes de cabeza hacia delante: practícalo con las manos cerca de las cuerdas y colchoneta debajo.' },

  { id:'tra-catcher', nombre:'Catcher en trapecio', alias:'Catchers', italiano:'Catcher', otros:['Catcher’s lock','Front balance to catchers'], aparato:'trapecio', nivel:3, desde:['tra-equilibrio-frontal','tra-vuelta-cadera-adelante'], dinamico:true,
    pasos:['Empieza en equilibrio frontal, con el cuerpo largo.','Déjate caer hacia delante, alargándote, y ve abriendo las piernas estiradas mientras bajas.','Cuando las piernas toquen las cuerdas, y no antes, dobla las rodillas para engancharlas.','Cuelga cabeza abajo, con la barra por delante de los muslos y las cuerdas por dentro de las rodillas dobladas.'],
    requisitos:['[Equilibrio frontal](tra-equilibrio-frontal) estable.','[Colgada de rodillas](tra-colgada-rodillas) sólida.','Supervisión de tu profe.'],
    progresion:['Primero, la postura sin caída: colgada de las manos, sube las piernas hasta quedar cabeza abajo, ábrelas por fuera de las cuerdas, dobla las rodillas para engancharlas y suelta las manos.','Desde el equilibrio frontal, con la caída.'],
    errores:['Doblar las rodillas antes de tocar las cuerdas.','Encogerte al caer: alárgate hacia delante.'],
    seguridad:'Caes de cabeza hacia delante: con colchoneta y con tu profe al lado. Para salir, vuelve a agarrar la barra, estira las piernas, júntalas y baja a colgada. Por confirmar con mi profe, igual que la postura sin caída.' },

  { id:'tra-equilibrio-sentada', nombre:'Equilibrio sentada', alias:'Seat balance', italiano:'Seat balance', aparato:'trapecio', nivel:2, desde:['tra-sentada','tra-skinners','tra-voltereta-adelante','tra-subida-corvas'],
    pasos:['Sentada con las manos en las cuerdas, échate un poco atrás hasta apoyarte en la base de la pelvis.','Sube las rodillas y aprieta el abdomen.','Suelta las manos y estira las piernas: mantén el equilibrio moviéndolas lo mínimo.'],
    requisitos:['[Sentada](tra-sentada) estable.','V en el suelo (piernas y tronco arriba) 10 segundos.'],
    progresion:['Con las rodillas dobladas y las manos cerca de las cuerdas.','Con las piernas estiradas.'],
    errores:['Quedarse sentada sobre los muslos: el apoyo va en la base de la pelvis.','Corregir el equilibrio con grandes movimientos de piernas.','Abdomen suelto.'] },

  { id:'tra-equilibrio-espalda', nombre:'Equilibrio de espalda', alias:'Back balance', italiano:'Back balance', aparato:'trapecio', nivel:3, desde:['tra-sentada','tra-equilibrio-sentada','tra-skinners','tra-voltereta-adelante','tra-subida-corvas'],
    pasos:['Sentada con las manos en las cuerdas, desliza la cadera hacia delante hasta tener la barra bajo el coxis.','Échate atrás y alarga el cuerpo de las costillas a los pies, con las piernas arriba y las manos todavía en las cuerdas.','En el punto de equilibrio, suelta las manos y deja caer los brazos hacia el suelo, con los hombros en vertical.'],
    requisitos:['[Equilibrio sentada](tra-equilibrio-sentada) estable.','Movilidad de hombros y espalda.'],
    errores:['Cerrar la cadera: el cuerpo va largo, de las costillas a los pies.','Apoyar en la cintura en vez de en el coxis (el punto exacto cambia de una persona a otra).'],
    seguridad:'Si pierdes el equilibrio, caes de espaldas y de cabeza: apréndelo a poca altura, con colchoneta y alguien que te asegure.' },

  { id:'tra-voltereta-atras', nombre:'Voltereta atrás a de pie', alias:'Backward roll to stand', italiano:'Capovolta indietro', otros:['Backward roll from sitting','Back roll'], aparato:'trapecio', nivel:2, desde:['tra-sentada','tra-skinners','tra-voltereta-adelante','tra-subida-corvas'],
    pasos:['Sentada, agarra las cuerdas bien arriba con los brazos estirados.','Sube las piernas y tira con los brazos: rueda hacia atrás hasta quedar cabeza abajo, en carpa.','Sigue rodando hasta apoyar las puntas de los pies en la barra.','Desenrolla el cuerpo hasta quedar de pie en la barra, con las manos en las cuerdas.'],
    requisitos:['[Sentada](tra-sentada) estable.','Invertida o subida de piernas colgada.'],
    errores:['Agarrar bajo, con los brazos doblados: estíralos y agarra alto.','Soltar la tensión cuando los pies llegan a la barra.'] },

  { id:'tra-voltereta-adelante', nombre:'Voltereta adelante a sentada', alias:'Forward roll to sit', italiano:'Capovolta avanti', otros:['Forward roll from stand'], aparato:'trapecio', nivel:2, desde:['tra-voltereta-atras','tra-de-pie'],
    pasos:['De pie en la barra con las manos en las cuerdas, dóblate por la cadera hasta quedar en carpa.','Levanta los pies de la barra y rueda hacia delante, cabeza abajo.','Tira con los brazos para llegar sentada a la barra.'],
    requisitos:['[De pie en la barra](tra-de-pie) estable ([voltereta atrás](tra-voltereta-atras)).','Fuerza para tirar con los brazos.'],
    errores:['Soltar las cuerdas o aflojar los brazos al rodar.','Llegar a la barra de golpe: frena tirando con los brazos.'] },

  { id:'tra-equilibrio-rodillas', nombre:'Equilibrio de rodillas', alias:'Knee balance', italiano:'Knee balance', aparato:'trapecio', nivel:3, desde:['tra-voltereta-atras','tra-de-pie'],
    pasos:['De pie en la barra con las manos en las cuerdas, baja hasta apoyar las rodillas: la barra queda bajo la cabeza de la tibia, justo debajo de la rodilla.','Lleva la cadera atrás hasta encontrar el equilibrio, con las manos aún en las cuerdas.','Suelta las manos y estira los brazos al frente.'],
    requisitos:['[De pie en la barra](tra-de-pie) estable.','[Equilibrio sentada](tra-equilibrio-sentada).'],
    errores:['Cadera adelantada: llévala atrás.','Apoyar la rótula en vez de la tibia: duele y resbala.'],
    seguridad:'Si pierdes el equilibrio, agárrate a las cuerdas antes de caer. Colchoneta y poca altura hasta que sea estable.' },

  { id:'tra-skinners', nombre:'De corvas a sentada', alias:'Skinners', otros:['Skinners to sit'], aparato:'trapecio', nivel:2, desde:['tra-colgada-rodillas','tra-caida-espalda'],
    pasos:['Colgada de rodillas, con la barra bien sujeta en las corvas, pasa las manos por debajo de la barra y agarra las cuerdas.','Tira hacia atrás y rueda agrupada alrededor de la barra, sin soltar las corvas.','Sigue rodando hasta quedar sentada en la barra.'],
    requisitos:['[Colgada de rodillas](tra-colgada-rodillas) sólida.','Subir las rodillas al pecho colgada de las manos.'],
    progresion:['Desde colgada de rodillas quieta.','Desde un batido de corvas: al final del balanceo lleva el pecho a la barra y sigue igual.','Con una sola pierna en la barra: la libre ayuda a coger impulso, y la de la corva no se suelta hasta estar sentada.'],
    errores:['Soltar las corvas antes de estar sentada.','Tirar solo con los brazos, sin agruparte.'] },

  // De aquí al final del trapecio, figuras sacadas de la «Méthodologie trapézoïdale»
  // de Yvette Challande (subidas, de pie en la barra, planchas, cruces y salidas).
  { id:'tra-subida-corvas', nombre:'Subida por corvas', alias:'Monkey roll', italiano:'Monkey roll', otros:['Subida clásica'], aparato:'trapecio', nivel:1, desde:['tra-batidos'], inicio:true,
    pasos:['Cuelga de la barra con las manos a la anchura de los hombros y sube las piernas estiradas hasta la L.','Agrupa y rueda hacia atrás, con las piernas entre las cuerdas, hasta quedar cabeza abajo con la cadera junto a la barra.','Lleva las piernas por encima de la barra y dobla las rodillas para engancharla en las corvas, sin soltar las manos.','Suelta las manos y cuelga de las corvas, con los brazos largos hacia el suelo.','Enróllate hacia arriba con el abdomen hasta agarrar las cuerdas por encima de la barra.','Tira de las cuerdas y pasa la cadera por encima de la barra hasta quedar sentada.'],
    requisitos:['Colgada activa 20 segundos.','Subir las piernas a la L colgada.','[Colgada de rodillas](tra-colgada-rodillas).'],
    errores:['Enganchar las corvas sin pasar antes los muslos por encima de la barra: se quedan cortas y resbalan.','Soltar las manos antes de notar las dos corvas apretadas.','Subir tirando solo de los brazos en vez de enrollarse con el abdomen.'],
    seguridad:'Es la subida de base del trapecio: hazla primero con la barra baja y colchoneta. Si una corva no engancha, no sueltes las manos.' },

  { id:'tra-straddle', nombre:'Straddle bajo la barra', alias:'Straddle', italiano:'Straddle', otros:['Invertida en straddle','Inverted straddle','Straddle under the bar'], aparato:'trapecio', nivel:1, desde:['tra-batidos'], inicio:true,
    pasos:['Colgada de la barra con las manos a la anchura de los hombros, sube las piernas hasta quedar cabeza abajo, con la cadera junto a la barra y las piernas juntas hacia el techo.','Abre las piernas por fuera de los brazos y estíralas hacia el techo, en V.','Bájalas abiertas hasta la horizontal, estiradas y con los pies en punta, con la cadera a la altura de la barra.'],
    requisitos:['Colgada activa 20 segundos.','Subir las piernas a la L colgada.'],
    errores:['Doblar los codos para subir: tira con el abdomen, no con los brazos.','Dejar caer la cadera y que las piernas se cierren.'] },

  { id:'tra-spagat', nombre:'Spagat bajo la barra', alias:'Splits under the bar', italiano:'Spaccata', aparato:'trapecio', nivel:2, desde:['tra-batidos','tra-straddle'],
    pasos:['Colgada de la barra con las dos manos, sube las piernas hasta quedar cabeza abajo, con la cadera junto a la barra y las piernas juntas hacia el techo.','Abre las piernas, una hacia delante y otra hacia atrás, cada una por un lado de la barra.','Estíralas hasta el spagat, sin soltar las manos.'],
    requisitos:['[Straddle bajo la barra](tra-straddle).','Spagat de frente en el suelo, o casi.'],
    errores:['Doblar los codos para subir: tira con el abdomen, no con los brazos.','Abrir más de lo que te da el spagat del suelo.'] },

  { id:'tra-una-corva', nombre:'Colgada de una corva', alias:'Single knee hang', italiano:'Singola poplitea', otros:['Colgada de una rodilla','One knee hang'], aparato:'trapecio', nivel:2, desde:['tra-colgada-rodillas'],
    pasos:['Desde la colgada de rodillas, flexiona fuerte las dos rodillas: talones hacia los glúteos.','Sin aflojar la otra corva, desengancha una pierna y estírala hacia el techo.','Abre los brazos y alarga el cuerpo hacia el suelo, con la rodilla que sujeta bien cerrada.'],
    requisitos:['[Colgada de rodillas](tra-colgada-rodillas) sin manos, estable, 20 segundos.'],
    errores:['Aflojar la rodilla que sujeta: el talón va siempre hacia el glúteo.','Soltar la pierna de golpe en vez de deslizarla.'],
    seguridad:'Practícala a poca altura y con colchoneta. Si notas que la corva resbala, vuelve a enganchar la otra pierna antes de hacer nada más.' },

  { id:'tra-de-pie', nombre:'De pie en la barra', alias:'Standing', italiano:'In piedi sulla barra', otros:['Equilibrio de pie','Stand'], aparato:'trapecio', nivel:1, desde:['tra-sentada','tra-subida-corvas','tra-skinners','tra-voltereta-adelante'],
    pasos:['Desde sentada, sube las manos por las cuerdas por encima de la cabeza.','Sin mover las manos, tira de las cuerdas, sube la cadera y apoya los pies en la barra, junto a las cuerdas: quedas en cuclillas.','Estira las piernas hasta quedar de pie, con las manos a la altura de los hombros.','Para el equilibrio, suelta una mano y abre ese brazo.'],
    requisitos:['[Sentada](tra-sentada) estable.'],
    errores:['Pisar la barra con la punta del pie: apoya el arco.','Dejar la cadera atrás, lejos de las cuerdas.'],
    seguridad:'De pie estás muy alta: los primeros días, con el trapecio bajo y colchoneta, y siempre con una mano en una cuerda.' },

  { id:'tra-cruz-espalda', nombre:'Cruz por detrás', alias:'Crossback', italiano:'Croce dietro', otros:['Cross back'], aparato:'trapecio', nivel:2, desde:['tra-de-pie','tra-voltereta-atras'],
    pasos:['De pie en la barra, agarra cada cuerda a la altura de los hombros.','Gira media vuelta junto con la barra, empujándola con los pies: las cuerdas se cruzan en X a tu espalda. Sube las manos por las cuerdas.','Deja que el cruce quede a media espalda, con cada cuerda bajo una axila, y agarra las cuerdas junto a los hombros.','Empuja la barra atrás con los pies, inclínate adelante sobre el cruce y abre los brazos.'],
    requisitos:['[De pie en la barra](tra-de-pie) estable.','Hombros fuertes y sin dolor.'],
    errores:['Que el cruce suba hacia el cuello: tiene que quedar a media espalda, bajo las axilas.','Inclinarse sin empujar la barra atrás con los pies.'],
    seguridad:'Antes de soltar las manos, comprueba que el cruce está bajo las axilas y no en el cuello. Si sube, vuelve a agarrar las cuerdas y endereza el cuerpo.' },

  { id:'tra-estrella', nombre:'Estrella en las cuerdas', alias:'Star in the ropes', otros:['Estrella','Star','Splits in the ropes'], aparato:'trapecio', nivel:2, desde:['tra-de-pie','tra-voltereta-atras'],
    pasos:['De pie en la barra, sube las manos por las cuerdas por encima de la cabeza.','Pisa una cuerda con el arco del pie, por dentro, a la altura de la rodilla.','Pisa la otra y estira brazos y piernas en X, empujando las cuerdas hacia fuera.'],
    requisitos:['[De pie en la barra](tra-de-pie) estable.','Agarre fuerte.'],
    errores:['Pisar con la punta del pie: resbala por la cuerda.','Colgar de los brazos sin empujar con las piernas: la estrella se cierra.'] },

  { id:'tra-pino', nombre:'Pino en trapecio', alias:'Handstand', italiano:'Verticale', otros:['Vertical','Handstand on the bar'], aparato:'trapecio', nivel:3, desde:['tra-de-pie','tra-voltereta-atras'],
    pasos:['Por completar con mi profe: cómo subir al pino. Llegas con las manos en la barra a la anchura de los hombros, los brazos estirados y la cadera encima de las manos, con las piernas dobladas.','Abre las piernas y apoya un pie en cada cuerda, con las rodillas todavía un poco dobladas.','Empuja la barra y estira las piernas, con los pies en las cuerdas: hombros encima de las manos, abdomen y glúteos apretados y mirada entre las manos.'],
    requisitos:['[Pino libre](acb-pino) en el suelo, 10 segundos.','[De pie en la barra](tra-de-pie) estable.','Supervisión de tu profe.'],
    progresion:['Pino en paralelas bajas, para acostumbrarte a agarrar una barra en vez de apoyar la palma.','En el trapecio, con los pies en las cuerdas y tu profe sujetándote.','Lo mismo sin que te sujete, con tu profe al lado.','Separa un pie de su cuerda y luego el otro (avanzado).'],
    errores:['Doblar los brazos o hundir los hombros.','Arquear la espalda en forma de plátano en vez de apretar el abdomen.'],
    seguridad:'La barra se mueve y aquí no puedes salir como en el suelo, girando una mano o rodando. Solo con el trapecio bajo, colchoneta y tu profe al lado. Faltan por completar con mi profe la entrada, la salida y cómo se colocan los pies en las cuerdas.' },

  { id:'tra-plancha-facial', nombre:'Plancha facial', alias:'Front lever', italiano:'Front lever', otros:['Plancha frontal'], aparato:'trapecio', nivel:3, desde:['tra-batidos'], inicio:true,
    pasos:['Cuelga de la barra con los brazos estirados y los hombros encajados, sin balanceo.','Con las rodillas al pecho, lleva la espalda hacia atrás hasta que quede horizontal, boca arriba, con los brazos estirados.','Estira las piernas: el cuerpo, recto y horizontal, boca arriba.'],
    requisitos:['Colgada activa 30 segundos.','Plancha facial agrupada en barra fija, 10 segundos.'],
    errores:['Doblar los codos.','Cadera caída: el cuerpo va recto del hombro al pie.'],
    seguridad:'Progresa por pasos: agrupada, con una pierna estirada, con las piernas abiertas y, por último, entera.' },

  { id:'tra-plancha-dorsal', nombre:'Plancha dorsal', alias:'Back lever', italiano:'Back lever', aparato:'trapecio', nivel:3, desde:['tra-batidos'], inicio:true,
    pasos:['Cuelga de la barra con los brazos estirados.','Agrupa y rueda hacia atrás hasta quedar cabeza abajo, con la cadera junto a la barra.','Estira las piernas y baja el cuerpo despacio por detrás, boca abajo, hasta la horizontal, con los brazos estirados.'],
    requisitos:['Colgada activa 30 segundos.','Pasar por la colgada invertida con control.','Hombros flexibles hacia atrás, sin dolor.'],
    errores:['Arquear la zona lumbar.','Bajar de golpe: el peso cae entero sobre la parte delantera del hombro.'],
    seguridad:'Carga mucho la parte delantera del hombro: progresa agrupada y no bajes nunca más de lo que puedas volver a subir.' },

  { id:'tra-bajada-atras', nombre:'Bajada por detrás', alias:'Back roll to hang', otros:['Bajada clásica','Salida clásica'], aparato:'trapecio', nivel:1, desde:['tra-sentada','tra-subida-corvas','tra-skinners','tra-voltereta-adelante'], final:true,
    pasos:['Desde sentada, estira las piernas al frente y agarra la barra con las dos manos, junto a la cadera.','Rueda hacia atrás agrupada, sin soltar la barra, hasta quedar cabeza abajo con las rodillas al pecho.','Baja las piernas por delante, despacio, hasta la L.','Estira el cuerpo hasta la colgada, frena el balanceo y suelta con el cuerpo quieto.'],
    requisitos:['[Sentada](tra-sentada) estable.','Colgada activa.','Subir las piernas a la L colgada.'],
    errores:['Soltar una mano al rodar.','Bajar las piernas de golpe y salir balanceándose.'],
    seguridad:'Es la forma de bajar del trapecio con control: no saltes nunca desde sentada. Suelta solo cuando el cuerpo esté quieto y con los pies cerca del suelo.' },

  { id:'tra-bajada-delante', nombre:'Bajada por delante', alias:'Forward roll to hang', otros:['Salida de vientre'], aparato:'trapecio', nivel:1, desde:['tra-subida','tra-equilibrio-frontal','tra-vuelta-cadera','tra-vuelta-cadera-adelante'], final:true,
    pasos:['En apoyo, con la barra en la parte alta de los muslos y los brazos estirados.','Dobla la cadera sobre la barra y rueda hacia delante, despacio, sin soltar las manos.','Frena con el abdomen y deja las piernas por delante, en L.','Baja las piernas hasta la colgada, frena el balanceo y suelta con el cuerpo quieto.'],
    requisitos:['[Subida a la barra](tra-subida).','Colgada activa.'],
    errores:['Rodar de golpe y que las manos se suelten.','Abrir la cadera antes de tiempo y salir balanceándose.'],
    seguridad:'Rueda despacio y con las manos bien cerradas: es la vuelta de la subida, hecha al revés.' },

  // Aro. De dónde sale la técnica de cada una está en el README, «Contenido»: lo que ninguna
  // fuente explica va como «Por completar con mi profe».
  { id:'aro-subida-straddle', nombre:'Subida en straddle', alias:'Straddle mount', otros:['Straddle up'], aparato:'aro', nivel:1, inicio:true, desde:['aro-nido'], dinamico:true,
    pasos:['De pie debajo del aro, agarra la barra de abajo con las dos manos juntas, en el centro.','Sube la cadera y abre las piernas, una por fuera de cada mano, hasta quedar cabeza abajo en straddle.','Pasa las piernas por encima de la barra y dóblalas: la barra queda en las corvas.','Con las corvas firmes, sube las manos por los lados del aro, agarrándolo por fuera, hasta media altura o más.','Estira las piernas: la pelvis queda abajo y los pies arriba, como en un balancín.','Empuja las piernas hacia abajo contra la barra para subir la pelvis y deslízate hasta quedar sentada.'],
    requisitos:['Colgada activa de la barra.','Straddle cabeza abajo.','[Colgada de las dos corvas](aro-corvas).'],
    progresion:['Primero el straddle solo: súbelo, aguántalo y bájalo despacio.','Después, engancha las corvas y vuelve al suelo por el straddle.','Para sentarte, prueba primero estirando las dos piernas a la vez, para notar cómo pasa el peso; con una sola, después.'],
    errores:['Saltar para llegar al straddle: súbelo con fuerza.','Subir a la sentada a tirones de brazos: suben las piernas, empujando la barra.'],
    seguridad:'Quien ayuda pone una mano en la parte alta de la espalda y la cabeza, y la otra en la cadera.' },

  { id:'aro-corvas', nombre:'Colgada de corvas en aro', alias:'Double knee hang', italiano:'Knee hang', otros:['Double leg hocks','Hocks'], aparato:'aro', nivel:1, desde:DESDE_SENTADA_ARO,
    pasos:['Sentada en la barra de abajo, con una mano a cada lado del aro, échate atrás hasta tener la barra en las corvas.','Baja el tronco con control, deslizando las manos por los lados del aro.','Con el enganche firme y los glúteos activos, suelta las manos y cuelga cabeza abajo.'],
    requisitos:['Sentada estable en el aro.'],
    progresion:['Primero sin soltar las manos del aro.','Suelta una mano y luego la otra, con alguien al lado.'],
    errores:['Soltarte de golpe.','Estirar las piernas: sin las rodillas dobladas no hay enganche.','Arquear la espalda de golpe.'],
    seguridad:'No sueltes las manos por primera vez sin tu profe o alguien que te ayude al lado. Al principio, lleva cubierta la parte de atrás de las rodillas: el aro roza la piel.' },

  { id:'aro-nido', nombre:'Nido en aro', alias:"Bird's nest", italiano:'Birds nest', aparato:'aro', nivel:2, desde:['aro-corvas'], inicio:true,
    pasos:['Colgada de la barra de abajo con las manos, sube las piernas agrupadas hasta quedar cabeza abajo.','Engancha los pies o los tobillos en el aro, uno a cada lado, por fuera de las manos.','Estira brazos y piernas y arquea la espalda: cuelgas con la tripa hacia el suelo.'],
    requisitos:['Colgada activa de la barra.','Subir las piernas agrupadas colgada de las manos.','Movilidad de espalda.'],
    errores:['Doblar las rodillas o los codos: brazos y piernas van estirados.'],
    seguridad:'Con colchoneta y con tu profe al lado. Para salir, suelta los pies, junta las piernas entre los brazos, agrúpate, pásalas por encima de la barra hasta tenerla en las corvas y sube a sentada. Por confirmar con mi profe.' },

  { id:'aro-vela', nombre:'Vela en aro', alias:'Candlestick', italiano:'Candlestick', aparato:'aro', nivel:2, desde:['aro-nido'], inicio:true,
    pasos:['Colgada de la barra de abajo, de lado, sube las piernas hasta quedar cabeza abajo y pásalas por encima de la barra, una por cada cara: el aro queda entre las dos.','Tira de los brazos para acercar la cadera a la barra todo lo que puedas y cruza los tobillos alrededor del lateral del aro que queda a tu espalda.','Estira las piernas: el cuerpo queda en línea, con la barra por delante de la cadera y las manos aún en ella.','Si te sientes estable, suelta las manos, arquea la espalda y alarga los brazos por detrás de la cabeza.'],
    requisitos:['[Colgada de corvas en aro](aro-corvas) cómoda.','Straddle cabeza abajo.'],
    progresion:['Primero quédate en el paso 3, con las manos en la barra.','Suelta las manos solo cuando ahí estés estable, y con tu profe al lado.'],
    errores:['Dejar la cadera lejos de la barra.','Doblar la cadera y llevar las piernas hacia delante: van hacia la espalda.','Doblar las rodillas: las piernas van estiradas.'],
    seguridad:'Cuidado con las rodillas: la autora de «The Aerial Hoop Manual» se lesionó una aquí, al soltar las manos sin verlo claro. Si dudas, no sueltes. Para salir, vuelve a agarrar la barra, dobla las rodillas, descruza los tobillos y baja agrupada. Por confirmar con mi profe.' },

  { id:'aro-sirena', nombre:'Sirena en aro', alias:'Mermaid', italiano:'Mermaid', otros:['Inside mermaid'], aparato:'aro', nivel:2, desde:DESDE_SENTADA_ARO.filter(d => d !== 'aro-sirena'),
    pasos:['Sentada en la barra de abajo, agarra el aro por un lado con las dos manos: la de ese lado a media altura, con los nudillos hacia ti, y la otra más arriba, con las yemas hacia ti.','Inclínate de lado, pasando las manos por el aro hasta estirar los brazos: el peso va de los isquiones al muslo de abajo.','Suelta la mano de abajo y alarga ese brazo lejos del aro, con las piernas juntas y estiradas.'],
    requisitos:['Sentada estable en el aro.','Inclinarte desde sentada con los dos brazos en el aro.'],
    progresion:['Primero así, por dentro: el cuerpo va paralelo al aro y la parte de delante mira hacia él.','Por fuera, después: el cuerpo rueda hacia fuera sobre un muslo y arquea la parte alta de la espalda. Solo te sujetan el muslo y una mano, y el aro se mueve mucho: con alguien al lado.'],
    errores:['Separar las piernas: van apretadas, como una cola.'],
    seguridad:'Para salir, acerca el tronco al aro, dobla la cadera y baja la pelvis hasta quedar sentada.' },

  { id:'aro-gacela', nombre:'Gacela en aro', alias:'Gazelle', italiano:'Gazelle', aparato:'aro', nivel:2, desde:DESDE_SENTADA_ARO.filter(d => d !== 'aro-gacela'),
    pasos:['Siéntate de lado en la barra de abajo, con las piernas estiradas a lo largo del aro y una mano a cada lado.','Dobla la pierna de abajo hacia el pecho y échate atrás, pasando las manos por el aro, hasta que el cuerpo quede a un lado y la rodilla doblada al otro.','Mueve la pelvis hasta que el sacro quede centrado en la barra. Lleva la pierna doblada al lateral del aro y engánchalo con la corva, con el pie por dentro.','Dobla la otra pierna por encima del otro lado del aro, con el pie hacia abajo, y baja el tronco por debajo de la barra, con una mano aún en el aro.','Si el sacro sigue centrado y te sientes segura, suelta la mano y cuelga.'],
    requisitos:['Sentada de lado en el aro.','Mejor si ya haces la [gacela en trapecio](tra-angel): el aro es curvo y al principio se hace raro.'],
    progresion:['Variante: la otra pierna, estirada y apretada contra el lado contrario del aro, y la rodilla doblada, abrazada con las manos, que se sueltan al final.'],
    errores:['Dejar que el sacro se vaya del centro de la barra.','Soltar las manos sin tener enganchadas las dos piernas.','En la variante, aflojar la pierna estirada: su presión contra el aro es la que te sujeta.'],
    seguridad:'Quien ayuda sujeta la espalda y el hombro al soltar los brazos. Para salir, vuelve por el mismo camino, trepando por el aro mano sobre mano. Por confirmar con mi profe: cómo se enganchan las dos piernas.' },

  { id:'aro-amazona', nombre:'Amazona en aro', alias:'Front amazon', italiano:'Front amazon', otros:['Amazon'], aparato:'aro', nivel:2, desde:DESDE_SENTADA_ARO,
    pasos:['Sentada en la barra de abajo, agarra el aro con una mano arriba, a un lado, y la otra abajo, en el lado contrario.','Levanta la cadera y deslízate fuera de la barra, por delante: el aro queda detrás de la espalda y debajo de la axila del brazo de arriba.','Estira ese brazo hacia fuera, con la axila cerrada sobre el aro. La otra mano sigue agarrada, con el brazo estirado, y las piernas cuelgan libres.'],
    requisitos:['Sentada estable en el aro.','Hombros estables.'],
    progresion:['Dobla la pierna de abajo, como variante.'],
    errores:['Soltar la mano que agarra: te sujetan la axila, la espalda y esa mano.'],
    seguridad:'Con colchoneta y con tu profe al lado hasta que la axila sujete de verdad. Para salir, vuelve a agarrar el aro arriba con la mano libre, encoge las rodillas, pasa las piernas por dentro del aro y siéntate. Por confirmar con mi profe, igual que la bajada desde la sentada.' },

  { id:'aro-molinillo', nombre:'Molinillo en aro', alias:'Mill circle', otros:['Mill wheel','Forward roll'], aparato:'aro', nivel:2, desde:DESDE_SENTADA_ARO.filter(d => d !== 'aro-molinillo'), dinamico:true,
    pasos:['Desde sentada, pasa una pierna por detrás de la barra de abajo: quedas a horcajadas, con el aro entre las piernas.','Agarra la barra con una mano a cada lado de la cadera, donde el aro empieza a subir, y abre las piernas estiradas: la barra queda en la ingle.','Lánzate hacia delante y gira alrededor de la barra, con las piernas abiertas en tijera.','Vuelve arriba, otra vez a horcajadas, con la tijera abierta, y frena.'],
    requisitos:['Sentada estable en el aro.','[Molinillo en trapecio](tra-molinillo) o en barra baja.'],
    errores:['Cerrar la tijera durante el giro.'],
    seguridad:'Pasas de cabeza por debajo de la barra: apréndelo con el aro bajo y con tu profe acompañando el giro. Para salir, sube las manos por los lados del aro y pasa la pierna de atrás hacia delante hasta quedar sentada: por confirmar con mi profe, igual que el sitio de las manos. Por completar con mi profe: hacia dónde miran las palmas y cómo se frena.' },

  { id:'aro-equilibrio-frontal', nombre:'Equilibrio frontal en aro', alias:'Front balance', italiano:'Front balance', otros:['Front hip balance'], aparato:'aro', nivel:2, desde:DESDE_SENTADA_ARO, inicio:true,
    pasos:['Con las dos manos en la barra de abajo, sube hasta tener la barra en el pliegue de la cadera. Si vienes de sentada, agarra el aro arriba con una mano y la barra con la otra, sal de la barra y gírate hacia el aro hasta apoyar ahí la cadera.','Alarga a la vez el pecho, hacia delante y hacia arriba, y las piernas, hacia atrás, con abdomen y glúteos activos.','Cuando encuentres el equilibrio, suelta una mano, luego la otra, y abre los brazos en cruz.'],
    requisitos:['Apoyo en la barra con los brazos estirados.','Superman en el suelo.'],
    errores:['Apoyar demasiado arriba: te doblas sobre la barra. Demasiado abajo: te vuelcas.','Dejar caer el pecho o las piernas.','Seguir agarrada a la barra: así no encuentras el equilibrio.'],
    seguridad:'Si pierdes el equilibrio, te vas de cabeza hacia delante: con colchoneta y con las manos cerca de la barra. Para salir a sentada, agarra el lateral del aro y rueda de lado: por confirmar con mi profe, igual que la entrada desde sentada.' },

  { id:'aro-equilibrio-espalda', nombre:'Equilibrio de espalda en aro', alias:'Back balance', italiano:'Back balance', aparato:'aro', nivel:3, desde:DESDE_SENTADA_ARO,
    pasos:['Desde sentada, con una mano a cada lado del aro, desliza la cadera hacia delante.','Baja el tronco por detrás de la barra, sin soltar las manos, hasta que la barra quede en la zona lumbar.','Estira las piernas juntas, a la altura de la barra, y suelta las manos cuando estés en equilibrio, con la espalda arqueada y el tronco colgando por detrás.'],
    requisitos:['Sentada estable en el aro.','Movilidad de espalda.','[Equilibrio frontal en aro](aro-equilibrio-frontal).'],
    errores:['Apoyar la barra debajo de los omóplatos: va en la zona lumbar.','Echar la cabeza muy atrás: la barbilla, algo recogida.','Dejar caer las piernas.','Aguantar la respiración.'],
    seguridad:'Si pierdes el equilibrio, caes hacia atrás, de cabeza: con colchoneta y con tu profe al lado hasta que lo encuentres siempre. Para salir, agarra el aro por los lados, sube las piernas y siéntate: por confirmar con mi profe.' },

  // Straps. Muchas figuras, sus correcciones y sus progresiones vienen del
  // capítulo 3 del manual de la FEDEC, «Aerial Straps». Las que acaban cabeza
  // abajo o en apoyo comparten entradas (DESDE_INVERTIDA_STR, DESDE_APOYO_STR).
  { id:'str-colgada', nombre:'Colgada activa en straps', alias:'Active hang', italiano:'Sospensione attiva', aparato:'straps', nivel:1,
    pasos:['Comprueba que los dos lazos están a la misma altura.','Mete cada mano en su lazo hasta que quede ajustado alrededor de la muñeca y agarra la correa por encima.','Cuelga con los brazos estirados y aleja los hombros de las orejas.','Mantén el cuerpo quieto, sin balancearte, de 10 a 20 segundos.'],
    requisitos:['Colgada activa en barra 30 segundos.'],
    errores:['Hombros pasivos, colgando de las articulaciones.','Lazo flojo que se desliza hacia la mano.','Agarrar la correa sin el lazo en la muñeca (agarre libre) para balancearte o caer: solo vale para colocarte o para figuras quietas.'],
    seguridad:'Revisa los lazos antes de cada subida: si uno se escurre de la muñeca, te suelta. Si las correas no tienen lazo, asegura al menos una mano con una vuelta de correa en la muñeca. Empieza siempre con los pies cerca del suelo. Muchas figuras de straps se hacen con el aparato girando: apréndelas primero sin giro y añádelo cuando estén sólidas.' },

  { id:'str-un-brazo', nombre:'Colgada a un brazo', alias:'One-arm hang', italiano:'Sospensione a un braccio', otros:['Colgada a una mano','One arm hang','Single arm hang'], aparato:'straps', nivel:2, desde:['str-colgada'],
    pasos:['Desde colgada activa, aprieta la escápula del brazo que se queda.','Suelta poco a poco la otra mano, sin dejar caer el hombro.','Frena el giro con el abdomen y la mano libre pegada al cuerpo.','Vuelve a agarrar la segunda correa antes de que el hombro ceda.'],
    requisitos:['[Colgada activa](str-colgada) sólida en ambos brazos.','Colgada a un brazo en barra.','Fuerza para unas 15 dominadas: es la prueba que propone la FEDEC para empezar en straps.'],
    errores:['Dejar que el hombro suba hacia la oreja.','Girar sin control.'],
    seguridad:'Mucha carga en un solo hombro: tiempos cortos y alterna lados. Las figuras a un brazo, al principio con dos y poco a poco con uno.' },

  { id:'str-batidos', nombre:'Batidos en straps', alias:'Beats', italiano:'Slanci', otros:['Balanceos','Swings','Ring swing'], aparato:'straps', nivel:1, desde:['str-colgada'], dinamico:true,
    pasos:['Desde colgada activa, deja ir el cuerpo atrás un poco arqueado: espalda y hombros abiertos, brazos algo separados y mirada al frente.','Pasa por la vertical estirada, alargando el cuerpo hacia abajo.','Delante, cierra en hueco con los pies subiendo: brazos empujando hacia atrás y mirada a los pies.','Vuelve en hueco por la vertical, guiando con los talones, y encadena. Para frenar, haz cada batido más pequeño hasta quedarte quieta.'],
    requisitos:['[Colgada activa en straps](str-colgada) estable.'],
    errores:['Hombros pasivos en el punto más bajo.','Doblar los codos para generar impulso.','Pasar por la vertical con la cadera doblada en vez de estirada.'],
    seguridad:'Revisa los lazos antes de empezar: el balanceo multiplica la carga sobre las muñecas.' },

  { id:'str-gran-balanceo', nombre:'Gran balanceo desde el suelo', alias:'Large swing', italiano:'Large swing', aparato:'straps', nivel:2, dinamico:true,
    pasos:['De pie bajo los straps, con las manos en los lazos y los brazos estirados por encima de la cabeza.','Da unos pasos atrás, despega los pies y balancéate hacia delante con el cuerpo en hueco.','Atrás, ábrete un poco en arco, con margen para no rozar el suelo con los talones.','Para bajar, en el último balanceo hacia atrás haz una pequeña dominada antes de apoyar los pies.'],
    requisitos:['[Batidos en straps](str-batidos).'],
    errores:['Abrirte en arco atrás sin margen y clavar los talones en el suelo.','Soltar los hombros en el punto más bajo.'],
    seguridad:'Necesita espacio libre delante y detrás. Con los lazos bien ajustados: el balanceo multiplica la carga sobre las muñecas.' },

  { id:'str-invertida', nombre:'Invertida en straps', alias:'Inversion', italiano:'Inversione', otros:['Inversión','Tuck inversion'], aparato:'straps', nivel:1, desde:['str-colgada'],
    pasos:['Desde colgada activa, lleva las rodillas al pecho con el abdomen.','Rueda la cadera hacia arriba con los brazos estirados y pegados al cuerpo.','Estira las piernas hacia el techo hasta quedar cabeza abajo.','Baja por el mismo camino, sin dejarte caer.'],
    requisitos:['[Colgada activa](str-colgada) estable.','[Invertida en telas](tel-invertida) o [cuerda](cue-invertida).'],
    progresion:PROGRESION_INVERTIDA,
    errores:['Separar los brazos del cuerpo.','Subir con impulso en vez de con el abdomen.'] },

  { id:'str-invertida-batido', nombre:'Invertida con batido', alias:'Beat to inversion', italiano:'Inversione da slancio', aparato:'straps', nivel:2, desde:['str-batidos'], dinamico:true,
    pasos:['Genera dos o tres batidos controlados.','En el batido hacia delante, aprovecha el impulso para subir la cadera.','Termina en invertida con los brazos estirados y pegados al cuerpo.','Frena el balanceo en la invertida antes de seguir.'],
    requisitos:['[Batidos en straps](str-batidos).','[Invertida en straps](str-invertida) sin impulso.'],
    errores:['Subir tarde y perder el impulso.','Abrir los brazos al llegar arriba.'] },

  { id:'str-straddle', nombre:'Straddle invertido', alias:'Inverted straddle', italiano:'Inversione divaricata', otros:['Straddle','Straddle invertida'], aparato:'straps', nivel:1, desde:DESDE_INVERTIDA_STR,
    pasos:['Desde invertida, abre las piernas en straddle.','Mantén la cadera encima de los hombros.','Cierra las piernas para volver a la invertida.'],
    requisitos:['[Invertida en straps](str-invertida).'],
    errores:['Dejar caer la cadera al abrir.'] },

  { id:'str-invertida-carpa', nombre:'Invertida en carpa', alias:'Inverted pike', otros:['Pike','Pike hang','Pike upside down'], aparato:'straps', nivel:1, desde:['str-colgada'],
    pasos:['Desde colgada activa, sube las piernas por delante, juntas y estiradas.','Sigue subiendo la cadera, con los brazos estirados y pegados al cuerpo, hasta quedar cabeza abajo.','Aguanta doblada por la cadera, bien cerrada, con las piernas estiradas por encima de la cara.','Para volver, baja la cadera y sube los pies hacia las correas antes de bajar las piernas.'],
    requisitos:['[Colgada activa](str-colgada) estable.','[Invertida en straps](str-invertida).'],
    progresion:['Con las piernas juntas.','Variantes: piernas abiertas o una sola.'],
    errores:['Separar los brazos del cuerpo.','Abrir la forma y dejar caer la cadera.'] },

  { id:'str-cascanueces', nombre:'Cascanueces', alias:'Nutcracker', italiano:'Nutcracker', aparato:'straps', nivel:2, desde:DESDE_INVERTIDA_STR,
    pasos:['Desde la invertida, con los brazos estirados y pegados al cuerpo, abre las piernas en straddle.','Deja bajar las piernas abiertas a los lados, por fuera de las correas, con la cadera pegada a las muñecas.','Gira las piernas hacia fuera y alarga la espalda hacia arriba: la cadera empuja hacia las muñecas, como si se tragara los brazos.','Vuelve a la invertida cerrando las piernas por el mismo camino.'],
    requisitos:['[Invertida en straps](str-invertida) controlada.','[Straddle invertido](str-straddle).'],
    progresion:['Con dos brazos, desde la colgada o desde la invertida.','Del meat hook con dos brazos al cascanueces y vuelta, con la cadera cerrada y las piernas cerca de los brazos.','A un brazo, con la mano libre apoyada en la de tu profe: la pierna de fuera hace el gancho del meat hook.','Del meat hook a un brazo al cascanueces y vuelta.','Desde la colgada a un brazo, directa al cascanueces.','Cascanueces invertido, a un brazo: desde la invertida, baja las piernas abiertas con la espalda abierta y el brazo entre las piernas, y el brazo libre hacia el suelo.'],
    errores:['Dejar que la cadera se aleje de las muñecas.','Perderte de vista al abrir las piernas: abre un poco los hombros y mírate el cuerpo.'] },

  { id:'str-meathook', nombre:'Meat hook', alias:'Meathook', italiano:'Meat hook', otros:['Meat-hook','Meathook a un brazo'], aparato:'straps', nivel:3, desde:['str-colgada','str-un-brazo','str-invertida-carpa'],
    pasos:['Desde la colgada, sube las piernas juntas y estiradas por delante.','Sigue subiendo la cadera hasta las muñecas y lleva los pies hacia un lado de las correas: el cuerpo se cierra en un gancho, con la cadera arriba.','Pega a la cadera el brazo del lado de las piernas y suelta la otra mano.','Estira el brazo libre junto a la oreja, en la línea del tronco, y aguanta la forma cerrada. Para volver, baja la cadera y sube los pies hacia las correas antes de bajar las piernas.'],
    requisitos:['[Invertida en straps](str-invertida) sin impulso.','[Colgada a un brazo](str-un-brazo) sólida.'],
    progresion:['Colgada de los dos brazos: colócate en la forma y suelta una mano.','Colgada de un brazo, con la mano libre apoyada en la de tu profe.','Colgada de un brazo, sin ayuda.','Aguanta la forma con la cadera más alta y más baja: prepara los cambios a la bandera.','Varía las piernas: juntas, abiertas o una sola.'],
    errores:['Separar el brazo del cuerpo: la cadera tiene que tapar el brazo colgado, que sigue la línea de la correa.','Abrir la forma: el peso del brazo libre y de las piernas es lo que cierra el gancho.'],
    seguridad:'Carga mucho el hombro y el costado: entra primero con dos brazos y trabaja los dos lados.' },

  { id:'str-invertida-un-brazo', nombre:'Invertida a un brazo', alias:'One-arm inversion', italiano:'Inversione a un braccio', otros:['One-arm inverted'], aparato:'straps', nivel:3, desde:['str-meathook'],
    pasos:['En el meat hook a un brazo, con la mano colgada pegada a la cadera.','Abre la cadera: las piernas suben hacia el techo en la línea del tronco.','Estira el brazo libre hacia el suelo, con la cabeza recta y la mirada en los pies.','Vuelve al meat hook cerrando la cadera, sin que se mueva el tronco.'],
    requisitos:['[Meat hook a un brazo](str-meathook).','[Invertida en straps](str-invertida).'],
    progresion:['Con dos brazos, desde el meat hook: sube a la invertida y vuelve a bajar. Solo se mueven las piernas.','Con dos brazos y con ayuda, abre y cierra la cadera en la invertida.','Desde el meat hook a un brazo, sube a la línea con una sola pierna.','Con las dos piernas: primero con ayuda y luego sola.'],
    errores:['Mover el tronco en vez de solo las piernas.','Alejar el cuerpo del brazo colgado.'],
    seguridad:'Es la entrada a los cambios rápidos: trabájala con alguien que te sujete la cadera y las piernas hasta que la aguantes sola.' },

  { id:'str-bandera', nombre:'Bandera a un brazo', alias:'One-arm flag', italiano:'Bandiera', otros:['Flag','Bandera'], aparato:'straps', nivel:3, desde:['str-invertida','str-invertida-batido','str-invertida-un-brazo'],
    pasos:['Desde la invertida, lleva las dos manos detrás, junto a la cadera.','Baja el cuerpo de lado, por delante de las correas, hasta la horizontal: largo y un poco abierto.','Suelta una mano y llévala junto a la cabeza, en la línea del tronco; el brazo colgado se queda pegado a la espalda, cerca de la cadera.','Cabeza recta, un poco hacia atrás, y la mirada en la mano libre. Para salir, gira antes la muñeca, que arrastra al hombro.'],
    requisitos:['[Invertida en straps](str-invertida) sin impulso.','[Meat hook a un brazo](str-meathook).'],
    progresion:['Con dos brazos, desde la invertida: baja a la bandera por delante de las correas y vuelve a subir.','Con dos brazos, desde el meat hook: abre el cuerpo hasta la bandera y vuelve al meat hook y a la invertida.','Desde la invertida, baja hacia la bandera y suelta una mano.'],
    errores:['Dejar caer la cadera: la bandera se sostiene con el cuerpo largo y abierto.','Salir de golpe sin girar la muñeca.'],
    seguridad:'Al principio, con alguien que te sujete la cadera y las piernas. Controla la salida: si sales sin girar la muñeca, el hombro se va a dislocación.' },

  { id:'str-cambio-lento', nombre:'Cambio de meat hook a bandera', alias:'Slow switch', italiano:'Slow switch', otros:['Meathook to flag','Cambio lento'], aparato:'straps', nivel:3, desde:['str-meathook'],
    pasos:['En el meat hook a un brazo.','Abre la cadera y sube las piernas hasta la invertida a un brazo, con el brazo libre hacia el suelo.','Gira la muñeca y el hombro del brazo colgado y baja el cuerpo de lado hasta la bandera.','Para volver, empieza girando la muñeca, sube a la invertida y cierra en el meat hook.'],
    requisitos:['[Meat hook a un brazo](str-meathook).','[Bandera a un brazo](str-bandera).','[Invertida a un brazo](str-invertida-un-brazo).'],
    progresion:['En el suelo, tumbada: imita el paso del meat hook a la bandera y vuelta, girando la muñeca hacia fuera al salir de la bandera.','En los straps, con ayuda, afianza la vuelta de la bandera al meat hook.','Con dos brazos: meat hook, bandera y vuelta.','Con dos brazos: meat hook, bandera, plancha, bandera y meat hook.','Con un brazo, ida y vuelta.'],
    errores:['Salir de la bandera sin girar antes la muñeca.','Perder la línea en la invertida y caer de golpe al meat hook.'],
    seguridad:'El reflejo de girar la muñeca al salir de la bandera protege el hombro: ensáyalo tumbada en el suelo antes de hacerlo colgada.' },

  { id:'str-cambio-rapido', nombre:'Cambio rápido', alias:'Fast switch', italiano:'Fast switch', otros:['Fast switch abierto'], aparato:'straps', nivel:3, desde:['str-meathook','str-cambio-lento'], dinamico:true,
    pasos:['En el meat hook a un brazo, marca un tiempo con las piernas: arriba, abajo y arriba.','Estírate hasta la vertical con las piernas juntas, cerca de la correa.','Gira la muñeca, que arrastra al resto del cuerpo, y cae de lado a la bandera mirando al suelo.','Vuelve a estirarte en vertical y, con medio giro, cierra otra vez en el meat hook.'],
    requisitos:['[Cambio de meat hook a bandera](str-cambio-lento).','[Invertida a un brazo](str-invertida-un-brazo) sólida.'],
    progresion:['Del meat hook a la invertida estirada y vuelta: primero con dos brazos y luego con uno.','En la invertida, baja y sube la cadera: con dos brazos y luego con uno.','Con las piernas abiertas: empieza el meat hook abierto, júntalas en el giro y ábrelas otra vez en la bandera.'],
    errores:['Separar las piernas de la correa en la vertical.','Girar con el hombro en vez de empezar por la muñeca.'],
    seguridad:'Quien te ayude sujeta la pierna de arriba, la que va pegada a la correa. Siempre con ayuda hasta que el giro salga limpio.' },

  { id:'str-alemana', nombre:'Colgada alemana', alias:'German hang', italiano:'German hang', otros:['Skin the cat'], aparato:'straps', nivel:2, desde:DESDE_INVERTIDA_STR,
    pasos:['Desde invertida, sigue bajando las piernas por detrás con los brazos estirados.','Deja que los hombros vayan a extensión sin perder la activación, girando las muñecas sin parar.','Para en cuanto notes el estiramiento y aguanta un par de segundos.','Vuelve por el mismo camino hasta la invertida.'],
    requisitos:['[Invertida](str-invertida) controlada.','Movilidad de hombro en extensión.'],
    errores:['Dejarse caer en la posición sin control.','Pasar del rango de movilidad que tienes.','Parar el giro de las muñecas: acompaña la bajada de los pies girándolas hasta el final.'],
    seguridad:'Baja solo hasta donde llegue tu movilidad. Es la base de las dislocaciones: no la fuerces nunca.' },

  { id:'str-front-lever', nombre:'Plancha frontal', alias:'Front lever', italiano:'Front lever', otros:['Palanca frontal','Forward planche'], aparato:'straps', nivel:3, desde:DESDE_INVERTIDA_STR,
    pasos:['Desde la invertida con el cuerpo recto, deja bajar el cuerpo entero, boca arriba y sin doblar la cadera.','Empuja las correas hacia la cadera con los brazos estirados.','Detente con el cuerpo horizontal y glúteo y abdomen apretados.'],
    requisitos:['Plancha frontal agrupada en barra.','Mucha fuerza de dorsal y core.'],
    progresion:['Con ayuda, con un cinturón y la longe o con una goma elástica atada a las correas que te quite peso.','Con una pierna doblada.','Con las piernas abiertas.','Con las piernas juntas y estiradas.'],
    errores:['Doblar los codos.','Arquear la zona lumbar.'] },

  { id:'str-pom-pom', nombre:'Pom-pom', alias:'Pom-pom', italiano:'Pom-pom', otros:['Front lever raise'], aparato:'straps', nivel:3, desde:['str-colgada'],
    pasos:['Colgada activa, con los brazos estirados y el cuerpo recto.','Sube el cuerpo entero sin doblar la cadera, empujando las correas hacia la cadera.','Para en la plancha frontal, horizontal y boca arriba.','Baja despacio, sin perder la línea, hasta la colgada.'],
    requisitos:['[Plancha frontal](str-front-lever).'],
    progresion:['Con ayuda, con un cinturón y la longe o con una goma en las correas.','Con una pierna doblada, luego con las piernas abiertas y, al final, juntas.'],
    errores:['Doblar la cadera para subir.','Doblar los codos.','Dejarte caer al bajar en vez de frenar.'] },

  { id:'str-back-lever', nombre:'Plancha dorsal', alias:'Back lever', italiano:'Back lever', otros:['Palanca dorsal','Palanca trasera','Back planche'], aparato:'straps', nivel:3, desde:['str-alemana'],
    pasos:['Desde colgada alemana, sube el cuerpo hasta la horizontal, mirando al suelo.','Mantén los brazos estirados y cerca del cuerpo, con las escápulas activas.','Aprieta glúteo y abdomen para que la cadera no caiga; cabeza recta y mirada un poco al frente.'],
    requisitos:['[Colgada alemana](str-alemana) cómoda.','Fuerza de hombro en extensión.'],
    progresion:['Con ayuda, con un cinturón y la longe o con una goma en las correas.','Con una pierna doblada.','Con las piernas abiertas.','Con las piernas juntas y estiradas.'],
    errores:['Cadera caída.','Doblar los codos.','Abrir mucho los brazos: el ángulo entre los brazos y el tronco, pequeño.'],
    seguridad:'Carga alta en hombro y bíceps. Progresa con la versión agrupada antes de estirar las piernas.' },

  { id:'str-dislocacion', nombre:'Dislocación', alias:'Dislocate', italiano:'Dislocazione', otros:['Straight arm dislocate','Dislock'], aparato:'straps', nivel:3, desde:DESDE_INVERTIDA_STR, final:true, dinamico:true,
    pasos:['Desde invertida, extiende el cuerpo hacia arriba con las piernas juntas.','Abre los brazos hacia los lados mientras el cuerpo pasa por delante.','Gira por los hombros con los brazos estirados hasta volver a colgada.','Recibe el final del giro con los hombros activos, sin quedarte colgando de las articulaciones.'],
    requisitos:['[Colgada alemana](str-alemana) sin molestias.','Mucha fuerza y movilidad de hombro.','Supervisión de tu profe.'],
    errores:['Doblar los codos durante el giro.','Recibir el final con los hombros pasivos.'],
    seguridad:'Una de las figuras con más riesgo de lesión de hombro. Solo con tu profe, con progresiones previas y nunca en frío.' },

  { id:'str-dislocacion-doblados', nombre:'Dislocación con brazos doblados', alias:'Bent-arm dislocate', italiano:'Dislocazione a braccia piegate', otros:['Bent arm dislocate'], aparato:'straps', nivel:3, desde:DESDE_INVERTIDA_STR, dinamico:true,
    pasos:['Desde la invertida en carpa, empieza como una dislocación: la cadera sale hacia arriba y atrás.','Mientras baja la cadera, dobla los brazos y cierra bien las manos.','Pasa por la vertical con el cuerpo recto.','Sigue hacia delante hasta la invertida, estirando los brazos a la vez, y vuelve a empezar.'],
    requisitos:['[Dislocación](str-dislocacion).','[Colgada alemana](str-alemana) sin molestias.','Supervisión de tu profe.'],
    errores:['Doblar los brazos tarde, cuando ya cuelgas de los hombros.','Pasar por la vertical con la cadera doblada.'],
    seguridad:'Mucha carga de hombro: solo en caliente y con tu profe. Más adelante, al pasar la vertical se puede soltar una correa y girar a la bandera, pero eso ya es avanzado.' },

  { id:'str-inlocate', nombre:'Inlocate', alias:'Inlocate', italiano:'Inlocate', aparato:'straps', nivel:3, desde:['str-alemana'], final:true, dinamico:true,
    pasos:['Desde colgada alemana, genera un balanceo controlado.','En el balanceo hacia atrás, empuja las correas hacia abajo y sube la cadera.','Gira por los hombros con los brazos estirados hasta la invertida.','Recibe la invertida con los hombros activos.'],
    requisitos:['[Colgada alemana](str-alemana) sin molestias.','Las progresiones que te marque tu profe.','Supervisión.'],
    errores:['Doblar los codos durante el giro.','Recibir con los hombros pasivos.'],
    seguridad:'Riesgo alto de lesión de hombro. Solo con tu profe, con progresiones previas y nunca en frío.' },

  { id:'str-subida-fuerza', nombre:'Subida al apoyo', alias:'Muscle-up', italiano:'Muscle-up', otros:['Muscle up'], aparato:'straps', nivel:2, desde:['str-colgada'],
    pasos:['Colgada, con las muñecas un poco dobladas sobre los lazos y el cuerpo recto.','Tira hasta tener las manos delante del pecho, con los codos pegados al cuerpo.','Gira las muñecas y pasa el pecho por encima de las manos.','Empuja hasta estirar los brazos: apoyo, con las manos junto a la cadera y la mirada al frente.'],
    requisitos:['Unas 10 dominadas seguidas.','Fondos en paralelas.','[Colgada activa en straps](str-colgada).'],
    progresion:['Con los pies en el suelo o en un cajón, para quitarte peso.','Con una goma elástica bajo los pies.','Sola, despacio y sin balanceo.'],
    errores:['Separar las manos del cuerpo.','Subir con un tirón de piernas en vez de en vertical: nota el peso de los pies hacia el suelo.','Mirar arriba: la mirada, al frente.'] },

  { id:'str-balanceo-apoyo', nombre:'Balanceo en apoyo', alias:'Support swing', italiano:'Slanci in appoggio', aparato:'straps', nivel:2, desde:['str-subida-fuerza','str-kip-adelante','str-vueltas-adelante'], dinamico:true,
    pasos:['En apoyo, con los brazos estirados y bloqueados y los puños cerrados junto a la cadera.','Lleva las piernas por delante con el cuerpo tenso, guiando con la pelvis.','Pásalas atrás, sin doblar los codos ni hundir los hombros.','Frena poco a poco hasta quedarte quieta en el apoyo.'],
    requisitos:['[Subida al apoyo](str-subida-fuerza).','Apoyo en paralelas o anillas, 20 segundos.'],
    errores:['Doblar los codos en el balanceo.','Hundir los hombros hacia las orejas.'],
    seguridad:'Es la preparación de los equilibrios en apoyo y de las caídas. Con el agarre bloqueado y, al principio, los straps cerca del suelo.' },

  { id:'str-equilibrio-frontal', nombre:'Equilibrio frontal en apoyo', alias:'Front balance', italiano:'Front balance', aparato:'straps', nivel:2, desde:DESDE_APOYO_STR,
    pasos:['En apoyo, cierra los puños con el agarre bloqueado.','Echa los hombros un poco atrás, dobla los brazos y apoya las manos, con las palmas hacia arriba, en la pelvis.','Inclínate hacia delante hasta la horizontal, boca abajo, con la espalda abierta y el apoyo justo debajo del centro del cuerpo.'],
    requisitos:['[Subida al apoyo](str-subida-fuerza).','[Balanceo en apoyo](str-balanceo-apoyo).'],
    progresion:['Con los straps bajos y los pies en el suelo: busca el apoyo de los puños y, cuando sea estable, despega los talones.','Desde el balanceo en apoyo: en el balanceo de atrás, cierra las manos y pasa al equilibrio.'],
    errores:['Manos lejos de la pelvis: el apoyo tiene que quedar debajo del centro del cuerpo.','Hundir el pecho en vez de abrir la espalda.'] },

  { id:'str-bandera-apoyo', nombre:'Bandera en apoyo', alias:'Flag in support', italiano:'Bandiera in appoggio', aparato:'straps', nivel:2, desde:['str-equilibrio-frontal'],
    pasos:['Desde el equilibrio frontal, pasa el peso a un brazo.','Gira la pelvis y lleva el pie de atrás estirado hacia atrás, con la parte baja de la espalda en las correas.','Estira el brazo de apoyo y lleva el libre junto a la cabeza: tumbada de lado, en arco, con la pelvis y los hombros abiertos.','Para salir o cambiar de lado, vuelve a poner la mano libre bajo la pelvis y luego pasa el peso.'],
    requisitos:['[Equilibrio frontal en apoyo](str-equilibrio-frontal).'],
    progresion:['Desde el balanceo en apoyo: en el balanceo de atrás, cierra las manos y pasa a la bandera.','Con el aparato girando: de la bandera al pino a un brazo, al meat hook o al pino abierto (avanzado).'],
    errores:['Pasar el peso al otro lado sin haber vuelto a poner la mano libre bajo la pelvis.','Cerrar la pelvis o los hombros: la bandera va abierta, en arco.'] },

  { id:'str-equilibrio-dorsal', nombre:'Equilibrio dorsal en apoyo', alias:'Back balance', italiano:'Back balance', otros:['Coffee table'], aparato:'straps', nivel:2, desde:DESDE_APOYO_STR,
    pasos:['En apoyo, con el agarre bloqueado.','Dobla los brazos y aprieta el dorso de las manos contra los glúteos, con los hombros un poco abiertos.','Inclínate hacia atrás hasta la horizontal, boca arriba y con el cuerpo recto, mirándote los pies.','Busca el equilibrio abriendo o cerrando un poco las piernas.'],
    requisitos:['[Subida al apoyo](str-subida-fuerza).','[Balanceo en apoyo](str-balanceo-apoyo).'],
    progresion:['Con los straps cerca del suelo y con ayuda.','Desde el balanceo en apoyo: en el balanceo hacia delante, cierra las manos y pasa al equilibrio.'],
    errores:['Cadera caída: el cuerpo, recto como una tabla.','Manos lejos de los glúteos.'] },

  { id:'str-vueltas-adelante', nombre:'Vueltas adelante en apoyo', alias:'Front flips', italiano:'Front flip', otros:['Forward rolls','Rodadas adelante'], aparato:'straps', nivel:2, desde:['str-subida-fuerza','str-balanceo-apoyo','str-kip-adelante'], dinamico:true,
    pasos:['En apoyo, recoge las piernas: agrupada.','Rueda hacia delante, con los codos pegados al cuerpo y las muñecas girando hacia delante y hacia dentro.','Pasa cabeza abajo, agrupada, con la cadera junto a las manos.','Sigue rodando hasta el apoyo y encadena otra vuelta, sin dejar de girar las muñecas.'],
    requisitos:['[Subida al apoyo](str-subida-fuerza).','[Invertida en straps](str-invertida).'],
    errores:['Separar los codos del cuerpo.','Parar de girar las muñecas a mitad de vuelta.'],
    seguridad:'Con cada vuelta las correas se retuercen: el anclaje tiene que llevar giratorios que las dejen deshacerse. Empieza con una sola vuelta.' },

  { id:'str-kip-adelante', nombre:'Kip adelante', alias:'Forward kip', italiano:'Kip avanti', aparato:'straps', nivel:2, desde:DESDE_INVERTIDA_STR, dinamico:true,
    pasos:['Invertida, con las piernas apuntando al techo y las manos pegadas al cuerpo.','Deja caer las piernas en carpa por delante de la cara.','Con un golpe de cadera, abre el cuerpo: las piernas bajan y el pecho sube por encima de las manos.','Termina en apoyo, con los brazos estirados.'],
    requisitos:['[Invertida en straps](str-invertida).','[Subida al apoyo](str-subida-fuerza).'],
    progresion:['Con las piernas abiertas y una mano debajo del glúteo: es la preparación de la enrollada con un brazo y una pierna.'],
    errores:['Separar las manos del cuerpo.','Abrir antes de tiempo, sin el golpe de cadera.'] },

  { id:'str-caida-atras', nombre:'Caída atrás desde el apoyo', alias:'Tip back', italiano:'Tip back', otros:['Wip-up tip back','Whip-up tip back'], aparato:'straps', nivel:3, desde:DESDE_APOYO_STR, dinamico:true,
    pasos:['En apoyo, con los brazos pegados al cuerpo y el cuerpo en hueco.','Déjate caer hacia atrás en bloque, sin abrir los brazos.','Sigue la diagonal hasta una plancha frontal pequeña, con la cabeza más baja que los pies.','Termina en la invertida, con los brazos pegados.'],
    requisitos:['[Balanceo en apoyo](str-balanceo-apoyo).','[Invertida en straps](str-invertida).','Supervisión de tu profe.'],
    errores:['Abrir los brazos al caer.','Perder el hueco y caer en plátano.'],
    seguridad:'Es el primer paso hacia la caída desde el pino. Con colchoneta, los straps bajos y alguien que te acompañe la cadera.' },

  { id:'str-caida-adelante', nombre:'Caída adelante desde el apoyo', alias:'Tip forward', italiano:'Tip forward', otros:['Wip-up tip forward','Whip-up tip forward'], aparato:'straps', nivel:3, desde:DESDE_APOYO_STR, dinamico:true,
    pasos:['En apoyo, con los brazos pegados al cuerpo y el cuerpo en hueco.','Déjate caer hacia delante en bloque, mirando un poco al frente.','Sigue la diagonal, mirando al suelo, hasta una plancha dorsal pequeña.','Termina en la invertida, con los brazos pegados.'],
    requisitos:['[Caída atrás desde el apoyo](str-caida-atras).','Supervisión de tu profe.'],
    errores:['Abrir los brazos al caer.','Doblar la cadera: el cuerpo cae alineado.'],
    seguridad:'Con colchoneta, los straps bajos y alguien que te acompañe la cadera.' },

  { id:'str-pino', nombre:'Pino en straps', alias:'Handstand', italiano:'Verticale', otros:['Vertical','Press to handstand'], aparato:'straps', nivel:3, desde:DESDE_APOYO_STR,
    pasos:['En apoyo, con el agarre bloqueado y los hombros todavía un poco cerrados.','Inclínate adelante y sube la cadera por encima de los hombros, con las piernas juntas o abiertas.','Abre los hombros en el momento justo y estira el cuerpo hasta el pino.','Brazos estirados y bloqueados; para equilibrarte, una pierna por delante de las correas y la otra por detrás.'],
    requisitos:['[Pino libre](acb-pino) en el suelo.','[Subida al apoyo](str-subida-fuerza).','[Subida en fuerza](ver-subida-fuerza) en el suelo o en paralelas.'],
    progresion:['Pino con una pierna por delante de las correas y otra por detrás, para equilibrarte con ellas.','Subida desde el apoyo con las piernas abiertas.','Subida con las piernas juntas y equilibrio sin usar las piernas.','Kip a pino desde la colgada: tira con los brazos doblados, sigue invirtiéndote y empuja hacia el suelo hasta abrir en el pino (avanzado).'],
    errores:['Abrir los hombros demasiado pronto, antes de tener la cadera arriba.','Doblar los codos.'],
    seguridad:'Con el agarre bloqueado, colchoneta y los straps bajos hasta que el pino sea estable.' },

  { id:'str-pino-una-pierna', nombre:'Pino con un pie enganchado', alias:'One-leg handstand', italiano:'One-leg handstand', aparato:'straps', nivel:3, desde:['str-pino'],
    pasos:['En el pino en straps.','Engancha las dos correas con un pie.','Baja la otra pierna estirada hasta la horizontal.','Abre los hombros para empujar las manos adelante y mírate las manos.'],
    requisitos:['[Pino en straps](str-pino) estable.'],
    errores:['Soltar el pie de las correas al bajar la otra pierna.','Cerrar los hombros.'] },

  { id:'str-caida-pino', nombre:'Caída desde el pino', alias:'Handstand drop', italiano:'Handstand drop', aparato:'straps', nivel:3, desde:['str-pino','str-pino-una-pierna'], final:true, dinamico:true,
    pasos:['En el pino, con el agarre bloqueado y bien asegurado, y un pie enganchado en las correas.','Mete los brazos muy rápido, en la línea del cuerpo.','Cae en diagonal con el cuerpo alineado, frenando con el pie enganchado y mirando un poco al frente.','Termina en una plancha pequeña, cabeza abajo.'],
    requisitos:['[Caídas atrás](str-caida-atras) y [adelante](str-caida-adelante) desde el apoyo.','[Pino en straps](str-pino) estable.','Supervisión de tu profe.'],
    progresion:['Caída atrás desde el apoyo.','Caída adelante desde el apoyo.','Desde el pino, baja al apoyo y cae hacia atrás.','Desde el pino, con el pie frenando.','Con dos vueltas de correa en la muñeca, que se deshacen al caer (avanzado).'],
    errores:['Caer con el cuerpo blando.','Soltar el pie de las correas.'],
    seguridad:'Una de las caídas con más tirón: los hombros hacen de amortiguador. Solo con el agarre bloqueado y asegurado, unas correas que no sean demasiado rígidas, colchoneta y tu profe.' },

  { id:'str-enrollada', nombre:'Enrollada', alias:'Roll-up', italiano:'Roll-up', otros:['Roll up','Enrollada en carpa'], aparato:'straps', nivel:2, desde:DESDE_APOYO_STR,
    pasos:['En apoyo, sube la cadera como al empezar un pino, para dejar las correas por encima de los codos.','Rueda hacia delante en carpa, girando las muñecas y los hombros: la correa se enrolla en el brazo.','Encadena vueltas con el cuerpo redondo y la mirada en la cintura.','Arriba, abre los brazos en cristo.'],
    requisitos:['[Vueltas adelante en apoyo](str-vueltas-adelante).'],
    progresion:['Con ayuda: de pie en el suelo, con las correas ya enrolladas en los codos, haz la primera vuelta justo encima de ellos.','En unos straps cortos y fijos, sin agarrar con la mano.','Desde el apoyo con los brazos doblados.','Desde la subida al apoyo y una vuelta adelante.','Desde el apoyo con los brazos estirados.','Enrollada estirada: sube guiando con los talones y la pelvis, y baja con los talones dibujando un círculo grande (avanzado).'],
    errores:['Perder la carpa: el cuerpo, redondo, con la mirada en la cintura.','Parar el giro de las muñecas.'],
    seguridad:'Duele: las correas aprietan los brazos. Usa protecciones en los brazos y no hagas muchas seguidas al principio.' },

  { id:'str-desenrollada', nombre:'Desenrollada', alias:'Roll-down', italiano:'Roll-down', otros:['Roll down'], aparato:'straps', nivel:2, desde:['str-enrollada'],
    pasos:['Desde el cristo, cierra los brazos y recoge el cuerpo en carpa.','Rueda hacia atrás girando las muñecas hacia fuera: la correa se desenrolla.','En la última vuelta, dobla los brazos para seguir en apoyo y que las correas no te den un tirón en las muñecas.','Termina en la invertida.'],
    requisitos:['[Enrollada](str-enrollada).'],
    progresion:['Desenrollada en carpa.','Desenrollada estirada: al pasar a la invertida, alarga el cuerpo y baja con la pelvis firme, como una palanca, con las muñecas girando antes que el cuerpo.'],
    errores:['Dejarte caer en vez de rodar: el giro de las muñecas va por delante del cuerpo.','Estirar los brazos en la última vuelta.'] },

  { id:'str-balanceo-un-brazo', nombre:'Balanceo a un brazo', alias:'One-arm swing', italiano:'Slanci a un braccio', aparato:'straps', nivel:3, desde:['str-batidos'], dinamico:true,
    pasos:['Pon las dos correas en la misma muñeca: una la sujeta sin la mano y la otra la bloqueas con la mano.','Desde los batidos, suelta la otra mano y estírala: alarga el cuerpo hasta los pies.','Atrás, baja con el cuerpo abierto y nota la mano colgada junto al muslo.','Delante, lleva el brazo libre y la mirada hacia el suelo para que los pies suban lo más alto posible.'],
    requisitos:['[Batidos en straps](str-batidos).','[Colgada a un brazo](str-un-brazo) sólida.'],
    progresion:['Batidos a dos brazos: baja con hombros, espalda y cadera abiertos, estírate en la vertical y cierra los hombros a partir de ahí.','Balanceo a un brazo.','Con medias vueltas en serie: en lo más alto, gira empezando por los pies.','Con subida a la bandera en cada balanceo (avanzado).'],
    errores:['Doblar el brazo colgado.','Dejar el brazo libre suelto: estirarlo es lo que alarga el cuerpo.'],
    seguridad:'El hombro colgado recibe todo el balanceo: alterna los lados y empieza con balanceos pequeños.' },

  { id:'str-piruetas', nombre:'Piruetas en straps', alias:'Spins', italiano:'Spin', otros:['Giros','Pirouettes'], aparato:'straps', nivel:2, desde:['str-un-brazo'], dinamico:true,
    pasos:['Desde colgada a un brazo, alinea el cuerpo bajo el agarre con el hombro activo.','Inicia el giro con un impulso de cadera, o deja que alguien gire el aparato desde abajo.','Cierra el cuerpo (brazo libre y piernas pegados) para girar más rápido y ábrelo para frenar.','Frena del todo y vuelve a agarrar la segunda correa antes de cambiar de figura.'],
    requisitos:['[Colgada a un brazo](str-un-brazo) sólida en ambos lados.','[Colgada activa](str-colgada) con giro sin marearte.'],
    errores:['Separarse del eje y convertir el giro en un balanceo.','Dejar que el hombro ceda con la fuerza del giro.'],
    seguridad:'Marea y carga mucho un solo hombro: pocas vueltas al principio, alterna lados y para en cuanto te marees.' },

  { id:'str-fuetes', nombre:'Fuetes en straps', alias:'Fouettés', italiano:'Fouetté', otros:['Fouetté'], aparato:'straps', nivel:3, desde:['str-un-brazo'], dinamico:true,
    pasos:['Desde colgada a un brazo, genera un balanceo circular alrededor del punto de anclaje.','En cada vuelta, lanza las piernas hacia fuera y recógelas para dar el latigazo.','Mantén el hombro del lazo activo y el cuerpo largo en todas las vueltas.','Reduce el impulso poco a poco y vuelve a agarrar la segunda correa antes de parar.'],
    requisitos:['[Piruetas en straps](str-piruetas) controladas.','Mucha fuerza de hombro y de agarre.','Supervisión de tu profe.'],
    errores:['Hombro que cede en el latigazo.','Parar o soltar de golpe.'],
    seguridad:'Fuerza centrífuga alta sobre la muñeca y el hombro. Solo con tu profe, con los lazos revisados y espacio libre alrededor.' },

  { id:'str-spagat', nombre:'Spagat en los lazos', alias:'Split balance', italiano:'Spaccata', aparato:'straps', nivel:2,
    pasos:['De pie en los lazos grandes, un pie en cada uno, agarrando las correas por encima.','Deja que los pies se separen, uno hacia delante y otro hacia atrás, mientras bajas la cadera.','Abre hasta el spagat, con el pecho alto y los brazos agarrando las correas.','Sube cerrando las piernas y tirando de las correas.'],
    requisitos:['Spagat frontal en el suelo, o casi.','Straps con lazos grandes.'],
    errores:['Bajar más de lo que te da el spagat del suelo.','Soltar las manos.'],
    seguridad:'Los lazos tiran de los pies hacia fuera: baja poco a poco y con las manos bien agarradas.' },

  // Figuras por parejas (acroyoga y portes). El portor (la base) sostiene y el
  // ágil (quien vuela) va encima. Los pasos dicen qué hace cada uno. Las que ya
  // estaban cuando las dos secciones eran una («Acroportes») conservan el `id`
  // con `acr-`, para no perder las figuras marcadas ni los combos guardados.

  // Acroyoga: el portor, tumbado boca arriba.

  { id:'acr-avion', nombre:'Avión', alias:'Front bird', italiano:'Front bird', otros:['Pájaro','Pájaro frontal','Bird','Airplane'], aparato:'acroyoga', nivel:1,
    pasos:['Portor: túmbate boca arriba y apoya las plantas en los huesos de la cadera del ágil, que está de pie frente a ti, con las puntas un poco hacia fuera.','Agarraos de las manos. Ágil: inclínate hacia delante y deja caer el peso en sus pies.','Portor: estira las piernas hasta tener los tobillos encima de la cadera. Ágil: despega los pies del suelo con el cuerpo recto y tenso.','Cuando estéis estables, soltad las manos. Ágil: abre los brazos y mira al frente.'],
    requisitos:['Ágil: cuerpo tenso en plancha 30 segundos.','Portor: piernas estiradas en vertical, tumbado, sin que se doblen las rodillas.','Alguien que haga de seguridad las primeras veces.'],
    errores:['Portor: pies en la tripa o en los muslos en vez de en los huesos de la cadera: el ágil se cae hacia un lado.','Portor: tobillos por delante o por detrás de la cadera: las piernas se cansan y el ágil se escurre.','Ágil: cuerpo blando, doblado por la cadera.'],
    seguridad:'Las primeras veces, con alguien de seguridad al lado y las manos cerca de los hombros del ágil. Si algo se tuerce, el portor dobla las rodillas y deja al ágil de pie en el suelo: nada de aguantar a la fuerza.' },

  { id:'acr-hoja-plegada', nombre:'Hoja plegada', alias:'Folded leaf', italiano:'Folded leaf', otros:['Hoja doblada'], aparato:'acroyoga', nivel:1, desde:['acr-avion','ayo-pop-avion','ayo-trono-avion'],
    pasos:['Desde el avión, portor: lleva los pies un poco hacia el pliegue de la cadera del ágil, sin sacar los tobillos de encima de tu cadera.','Ágil: dobla el tronco hacia abajo y deja colgar la cabeza y los brazos.','Ágil: suelta también las piernas y deja que el cuerpo cuelgue doblado por la cadera. Para salir, vuelve a estirarte hasta el avión.'],
    requisitos:['[Avión](acr-avion) estable.'],
    errores:['Portor: pies tan arriba que se clavan en la tripa: el ágil no se puede doblar.','Ágil: aguantar las piernas o el cuello en vez de soltarlos.'] },

  // El arco, el murciélago y la estrella, del manual gratuito de VanCity Acro.
  { id:'ayo-murcielago', nombre:'Murciélago', alias:'Resting bat', italiano:'Resting bat', otros:['Bat'], aparato:'acroyoga', nivel:2, desde:['acr-hoja-plegada'],
    pasos:['Desde la hoja plegada, portor: separa un poco las rodillas y deja sitio entre las piernas. Ágil: pasa los brazos entre sus piernas, despacio.','Ágil: dobla las rodillas, junta las plantas de los pies y agárrate los tobillos, sin dejar que las piernas suban.','Portor: apoya las palmas en la parte alta de su espalda y acompáñala para que la redondee. Ágil: suelta la cabeza, los hombros y la espalda.'],
    requisitos:['[Hoja plegada](acr-hoja-plegada) estable.','Ágil: doblarse por la cadera sin apretar.'],
    errores:['Ágil: dejar que suban las piernas: los pies del portor resbalan de la cadera.','Portor: piernas en vertical del todo: llévalas un poco hacia el ágil y con las rodillas blandas.','Portor: apretar la espalda del ágil en vez de acompañarla.'],
    seguridad:'El ágil tiene las manos ocupadas: nada de cambios bruscos. Para salir, suelta los tobillos, vuelve a la hoja plegada y luego al avión.' },

  { id:'acr-trono', nombre:'Trono', alias:'Throne', italiano:'Throne', aparato:'acroyoga', nivel:1, desde:['acr-avion','ayo-pop-avion','ayo-trono-avion'],
    pasos:['Desde el avión, agarraos de las manos. Ágil: lleva el peso a una cadera y recoge la otra rodilla hacia el pecho. Portor: pasa ese pie bajo su glúteo.','Repetid con el otro lado: los dos pies del portor quedan bajo los glúteos del ágil.','Ágil: incorpora el tronco y siéntate en sus pies, con las rodillas dobladas por encima de sus hombros. Portor: suelta las manos y agárrale los tobillos.','Portor: piernas estiradas, con los tobillos encima de la cadera. Ágil: espalda larga y brazos abiertos.'],
    requisitos:['[Avión](acr-avion) estable.','Ágil: abdomen para recoger las rodillas sin dejar caer la cadera.'],
    errores:['Portor: pies bajo los muslos en vez de bajo los glúteos: el ágil se va hacia atrás.','Ágil: sentarse por detrás de los pies, con la cadera fuera de su vertical.'],
    seguridad:'Si el ágil se va hacia atrás, el portor dobla las rodillas para bajarlo. Las primeras veces, con alguien de seguridad detrás del ágil.' },

  { id:'ayo-arco', nombre:'Arco', alias:'Bow', italiano:'Bow', otros:['Bow pose'], aparato:'acroyoga', nivel:2, desde:['acr-avion','ayo-pop-avion','ayo-trono-avion'],
    pasos:['Desde el avión con las manos sueltas, ágil: levanta el pecho. Portor: empuja con la parte de delante de los pies, como al pisar un pedal, para ayudarle a subirlo.','Ágil: dobla una rodilla y agárrate ese pie por fuera, con el pulgar hacia abajo.','Ágil: agárrate el otro pie igual, sin moverte deprisa. Portor: equilibra tú, con las manos arriba, listas para recogerlo.','Ágil: empuja los pies contra las manos y abre el pecho. Para salir, suelta una mano y luego la otra.'],
    requisitos:['[Avión](acr-avion) sin manos, estable.','Ágil: el arco boca abajo en el suelo, sin dolor en las lumbares.'],
    errores:['Ágil: subir mucho las piernas: el peso se va hacia la cabeza del portor.','Ágil: soltar los dos pies de golpe: las piernas salen disparadas y perdéis el equilibrio.','Portor: bajar las manos: tienen que estar listas todo el rato.'],
    seguridad:'Con las manos en los pies, el ágil no puede frenarse: el portor tiene los brazos arriba, y las primeras veces, con alguien de seguridad al lado.' },

  { id:'acr-pajaro-espalda', nombre:'Pájaro de espalda', alias:'Back bird', italiano:'Back bird', aparato:'acroyoga', nivel:2,
    pasos:['Portor: túmbate boca arriba y apoya las plantas en la parte baja de la espalda del ágil, que está de pie de espaldas a ti: justo encima de los glúteos y con las puntas hacia fuera.','Ágil: echa el peso atrás sobre sus pies y lleva los brazos atrás. Portor: agárrale las manos.','Portor: estira las piernas hasta tener los tobillos encima de la cadera. Ágil: despega los pies del suelo y túmbate de espaldas sobre sus pies.','Ágil: abre el pecho y alarga el cuerpo, con las piernas estiradas. Si estáis estables, soltad las manos y abre los brazos.'],
    requisitos:['[Avión](acr-avion) estable.','Ágil: algo de movilidad de espalda y de hombros.'],
    errores:['Portor: pies en mitad de la espalda, en las lumbares: duele y no sujeta.','Ágil: cuerpo blando, que se dobla por la cadera hacia el suelo.'],
    seguridad:'Los pies, siempre en el sacro, nunca en las lumbares. Si el ágil se desequilibra, el portor dobla las rodillas y lo deja de pie en el suelo.' },

  { id:'ayo-vela', nombre:'Vela', alias:'Candlestick', italiano:'Candlestick', otros:['Candelero','Hombros en manos','Candle stick'], aparato:'acroyoga', nivel:2,
    pasos:['Portor: túmbate boca arriba con las rodillas dobladas y los pies cerca de la cadera. Ágil: de pie, con un pie a cada lado de su cadera y mirando hacia su cabeza.','Ágil: dóblate hacia delante y apoya los hombros en sus manos; pasa las manos entre tus piernas y agárrale las piernas. Portor: brazos estirados y un poco inclinados hacia tus rodillas.','Ágil: sube los pies a sus rodillas, primero uno y luego el otro, y lleva la cadera encima de los hombros.','Ágil: estira las piernas hacia el techo, juntas y con el cuerpo recto. Para bajar, vuelve a apoyar los pies en sus rodillas y luego en el suelo.'],
    requisitos:['Ágil: subir la cadera encima de los hombros con control, como en la vela o el [pino de cabeza](ver-cabeza).','Portor: aguantar peso con los brazos estirados, sin doblar los codos.','Alguien que haga de seguridad, detrás de la espalda del ágil.'],
    errores:['Portor: doblar los codos: el ágil se hunde y carga el cuello.','Portor: brazos en vertical o inclinados hacia tu cabeza: el ágil se va por encima de ti. Inclinados hacia tus rodillas, lo mantienen pegado.','Ágil: subir la cadera de golpe, sin pasar por las rodillas del portor.','Ágil: soltar las piernas del portor o arquear la espalda arriba.'],
    seguridad:'Acordad una palabra para bajar («abajo»): al oírla, el ágil vuelve a poner los pies en las rodillas del portor. Las primeras veces, en colchoneta y con alguien de seguridad de cara a la espalda del ágil.' },

  // De aquí al final de acroyoga, figuras del capítulo 6 del manual de la FEDEC
  // («Hand to hand balancing», con el portor tumbado).

  { id:'ayo-hombros-pies', nombre:'Hombros en pies', alias:'Shoulderstand', italiano:'Shoulderstand', otros:['Vela en pies','Foot to shoulder','Shoulder stand on feet'], aparato:'acroyoga', nivel:2, desde:['ayo-vela','ayo-estrella'], inicio:true,
    pasos:['Portor: túmbate boca arriba con las rodillas dobladas hacia el pecho y los brazos estirados hacia el techo. Ágil: de pie junto a su cabeza, de cara a sus pies; agarraos de las manos.','Portor: apoya las plantas en la parte de delante de sus hombros, junto a las clavículas. Ágil: inclínate hacia delante sin soltar sus manos y deja el peso en sus pies.','Ágil: sube la cadera agrupada hasta tenerla encima de los hombros. Los dos: empujad fuerte en las manos hasta encontrar el equilibrio.','Portor: estira las piernas cuando esté en equilibrio. Ágil: estira las piernas hacia el techo, juntas y con el cuerpo recto.'],
    requisitos:['Ágil: [pino de cabeza](ver-cabeza) estable.','Portor: aguantar peso con las piernas estiradas en vertical.','Alguien que haga de seguridad.'],
    progresion:['Con las piernas del ágil agrupadas y las del portor dobladas.','Estirando las piernas del portor con el ágil todavía agrupado.','Con las piernas del ágil estiradas.','Sin las rodillas: desde la vela, el portor pasa los hombros del ágil de sus manos a sus pies, y el ágil se agarra por delante de sus antebrazos.'],
    errores:['Portor: pies en el cuello o en el pecho del ágil: van en la parte de delante de los hombros.','Brazos flojos: hasta tener el equilibrio, los dos empujan fuerte en las manos.','Portor: estirar las piernas antes de que el ágil esté encima.','Ágil: arquear la espalda arriba.'],
    seguridad:'Las primeras veces, en colchoneta y con alguien de seguridad al lado de la espalda del ágil. Para bajar, el ágil recoge las piernas y vuelve a apoyar los pies junto a la cabeza del portor.' },

  { id:'ayo-estrella', nombre:'Estrella', alias:'Star', italiano:'Star', aparato:'acroyoga', nivel:2, desde:['acr-pajaro-espalda','ayo-hombros-pies'], inicio:true,
    pasos:['Portor: túmbate boca arriba con las rodillas dobladas y los brazos estirados hacia el techo. Ágil: de pie junto a su cabeza, de cara a sus pies; agarraos de las manos y pon los hombros en sus pies, con sus dedos un poco más allá de tus clavículas.','Ágil: redondea la espalda, mete la barbilla y, con un saltito y empujando en las manos, lleva la cadera encima de los hombros, con las rodillas al pecho. Portor: brazos bloqueados.','Ágil: cuando estés estable, abre las piernas en straddle, estiradas y activas hasta las puntas.','Portor: pies encima de la cadera y manos encima de los hombros. Ágil: codos pegados al cuerpo, doblados en ángulo recto.'],
    requisitos:['Ágil: [pino de cabeza](ver-cabeza) estable.','Portor: aguantar peso con las piernas estiradas en vertical.','Alguien que haga de seguridad.'],
    progresion:['Solo hasta la posición agrupada, y baja.','Con las piernas abiertas.','Desde hombros en pies: abre las piernas sin mover la cadera.','Desde el pájaro de espalda: sin soltar las manos, el ágil recoge las rodillas y rueda hacia atrás, y el portor pasa los pies a sus hombros.'],
    errores:['Ágil: abrir los codos: van pegados al cuerpo.','Portor: doblar los brazos cuando el ágil salta.','Los dos: apretar mucho las manos: casi todo el peso va en los pies del portor.'],
    seguridad:'Las primeras veces, en colchoneta y con alguien de seguridad al lado de la espalda del ágil. Para bajar, el ágil recoge las rodillas y vuelve a apoyar los pies junto a la cabeza del portor.' },

  { id:'ayo-mano-mano', nombre:'Mano a mano tumbado', alias:'Low hand to hand', italiano:'Low hand to hand', otros:['Low H2H','Hand to hand','Pino en manos'], aparato:'acroyoga', nivel:3, desde:['ayo-hombros-pies'], inicio:true,
    pasos:['Portor: túmbate con las rodillas dobladas, los codos en el suelo y los antebrazos en vertical, con las palmas hacia arriba encima de los hombros. Ágil: de pie junto a su cabeza, de cara a sus pies.','Ágil: dóblate y pon las manos en las suyas, palma con palma, con los hombros encima de ellas.','Ágil: salta con las piernas abiertas y sube la cadera hasta encima de las manos. Portor: estira los brazos a medida que el peso llega encima.','Ágil: junta las piernas arriba, con el cuerpo recto. Portor: brazos estirados; equilibra con las muñecas y los dedos, sin mover los codos.'],
    requisitos:['Ágil: [pino libre](acb-pino), 30 segundos, y la subida con salto abierto en bloques o tacos.','Portor: aguantar peso con los brazos estirados, sin doblar los codos.','Alguien que haga de seguridad.'],
    progresion:['Desde hombros en pies: el portor dobla las piernas y pasa el peso del ágil de sus pies a sus manos, con los brazos doblados. Con los pies puede ayudarle a equilibrar.','Con los brazos del portor doblados, como al empezar aquí.','Estirando los brazos del portor cuando la cadera del ágil llega encima.','Con salto agrupado o en carpa en vez de abierto.'],
    errores:['Muñecas muy dobladas o casi rectas: van dobladas entre 45° y 60°, con la presión en el centro de la palma.','Manos que se tuercen hacia dentro o hacia fuera: la mano sigue la línea del antebrazo.','Portor: antebrazos inclinados: el ágil se va hacia ese lado.','Ágil: saltar antes de tener los hombros encima de las manos.'],
    seguridad:'Antes de probarlo en el portor, el ágil tiene que dominar el pino. Las primeras veces, con alguien de seguridad de pie junto al ágil; si se pasa, el portor dobla los brazos y le ayuda con los pies a bajar de lado.' },

  { id:'ayo-de-pie-manos', nombre:'De pie en manos', alias:'Standing hand to foot', italiano:'Standing hand to foot', otros:['Hand to foot','Foot to hand','Standing on hands'], aparato:'acroyoga', nivel:2,
    pasos:['Portor: túmbate con los codos en el suelo, los antebrazos en vertical y las palmas hacia arriba, y sube las piernas. Ágil: de pie junto a su cabeza, de cara a sus pies; agárrate a sus pies y sube un pie a una mano.','Ágil: sube el otro pie a la otra mano y ve estirándote, apoyado en sus pies hasta estar estable. Portor: agárrale los pies por el arco, con un dedo en el talón si te ayuda.','Portor: empuja hasta estirar los brazos. Ágil: suelta sus pies y lleva el peso un poco atrás para seguir en equilibrio.','Portor: baja las piernas. Ágil: cuerpo recto, talones un poco levantados y brazos abiertos.'],
    requisitos:['Ágil: equilibrio de pie con el cuerpo tenso.','Portor: aguantar peso con los brazos estirados, sin doblar los codos.'],
    progresion:['Con los brazos del portor doblados, el ágil agarrado a sus pies.','Estirando los brazos del portor.','Entrando desde el suelo: el ágil de pie en sus manos, con sus brazos doblados, da un saltito y el portor lo sube a brazos estirados. Es más difícil pero cansa menos al portor.','A un pie: el ágil pasa el peso a un pie, que el portor sujeta con las dos manos y luego con una.'],
    errores:['Portor: antebrazos inclinados: tienen que ir en vertical.','Ágil: el peso en los talones: el pecho se va hacia delante. Con el peso muy adelante, se doblan las rodillas.','Portor: muñecas que se tuercen hacia dentro: se dobla un poco el codo y la espalda se arquea.'],
    seguridad:'Las primeras veces, con alguien de seguridad de pie junto al ágil. Para bajar, el portor dobla los brazos y el ágil baja un pie al suelo junto a su cabeza, y luego el otro.' },

  // Del libro de Paulinetti: el pino del ágil en los brazos y en los pies del portor.
  { id:'ayo-brazos', nombre:'Pino en los brazos', alias:'Muscle balance', aparato:'acroyoga', nivel:2,
    pasos:['Portor: túmbate boca arriba con las rodillas dobladas y los brazos estirados hacia el techo. Ágil: de pie a horcajadas de su cintura, mirando a su cabeza, dóblate y agárrale la parte alta de los brazos, por fuera. Portor: agárrale los suyos, cerca de los hombros.','Los dos: los cuatro brazos, estirados y firmes. Ágil: lanza una pierna hacia arriba, como al subir al pino en el suelo.','Ágil: junta las piernas arriba, con el cuerpo recto y los hombros encima de los del portor. Portor: equilibra tú, moviendo solo un poco los brazos.'],
    requisitos:['Ágil: [pino en la pared](ver-pared), 30 segundos.','Portor: aguantar peso con los brazos estirados, sin doblar los codos.','Alguien que haga de seguridad.'],
    progresion:['La postura del principio, pasando el peso poco a poco, sin despegar los pies.','Con alguien que le lleve las piernas al ágil.','Con una pierna arriba y la otra baja.','Libre. Después, el mano a mano tumbado.'],
    errores:['Doblar los codos, cualquiera de los dos.','Ágil: corregir por tu cuenta. El cuerpo, tenso, y que equilibre el portor.','Ágil: lanzar fuerte: te pasas por encima de su cabeza.','Portor: brazos inclinados: van en vertical, encima de los hombros.'],
    seguridad:'En colchoneta, con alguien de seguridad junto a la cabeza del portor, que es hacia donde se puede pasar el ágil. Para bajar, el ágil baja una pierna y luego la otra por donde ha subido.' },

  { id:'ayo-pino-pies', nombre:'Pino en pies', alias:'Handstand on feet', otros:['Pino sobre los pies'], aparato:'acroyoga', nivel:3,
    pasos:['Portor: túmbate con las rodillas algo dobladas, las plantas hacia el techo y las manos en los muslos, con los codos en el suelo. Ágil: de pie con los pies a los lados de su cabeza, de cara a sus pies, pon las manos en sus plantas.','Ágil: inclínate, con los brazos estirados, hasta tener los hombros encima de sus pies.','Ágil: da un saltito y sube la cadera encima de las manos, con las rodillas al pecho. Portor: piernas quietas, el peso va hacia el suelo.','Ágil: estira las piernas hacia el techo. Portor: cuando esté en equilibrio, estira las tuyas debajo, en vertical.'],
    requisitos:['Ágil: [pino](acb-pino), 30 segundos, y [subida agrupada](ver-subida-agrupada) o con un saltito.','Portor: aguantar al ágil en [hombros en pies](ayo-hombros-pies).','Alguien que haga de seguridad.'],
    progresion:['El ágil, en bloques o en un plinto a la misma altura.','Con las piernas del portor dobladas y sus manos en los muslos, hasta el agrupado, y baja.','Con las piernas del ágil estiradas.','Con las piernas del portor estiradas.'],
    errores:['Portor: mover los pies para buscar al ágil: los movimientos, pequeños y con las piernas en vertical.','Portor: tobillos flojos: las plantas, planas, como un suelo.','Ágil: agarrar los pies con los dedos en vez de apoyar la palma entera.','Ágil: saltar sin tener los hombros encima.'],
    seguridad:'Siempre con colchoneta y alguien de seguridad de pie al lado del ágil. Acordad antes la salida: el ágil baja las piernas agrupadas, por donde ha subido.' },

  // Icarians: el portor lanza al ágil con los pies y lo recibe con los pies. Con las
  // manos cogidas se suele llamar pop; el icarian de verdad se suelta del todo. De dónde
  // sale cada una, y qué falta por contrastar, en «Icarians» del README.

  { id:'ayo-pop-avion', nombre:'Pop de avión', alias:'Bird to bird pop', italiano:'Bird to bird', otros:['Bird pop','Front plank pop','Bird straight throw','Icarian bird to bird'], aparato:'acroyoga', nivel:2, desde:['acr-avion','ayo-trono-avion'], dinamico:true,
    pasos:['Desde el avión, cogidos de las manos y con los brazos firmes. Acordad quién da la señal, por ejemplo con un apretón de manos, y respirad a la vez.','Portor: dobla las piernas, con los pies planos en los huesos de su cadera. Ágil: baja con él y deja caer un poco las piernas, para darte impulso.','Portor: estira las piernas hacia el techo, de una vez. Ágil: sube las piernas a la línea del cuerpo y aprieta la plancha: la cadera se despega de sus pies. Seguid cogidos de las manos; soltarlas arriba, como en los icarians (icarios), viene después.','Portor: con los pies donde estaban, recíbelo en los huesos de la cadera y dobla las piernas para amortiguar. Ágil: llega en plancha, sin dejarte caer.','Portor: estira las piernas hasta el avión. Parad ahí o, con el mismo ritmo, haced otro.'],
    requisitos:['[Avión](acr-avion) estable, con manos y sin manos.','Ágil: cuerpo tenso en plancha 30 segundos.','Portor: doblar y estirar las piernas con el ágil en avión sin que se mueva de sitio.','Alguien que haga de seguridad y conozca la figura.'],
    progresion:['De pie en el suelo, cogidos de las manos: señal, respirar, doblar las rodillas y un saltito a la vez.','Solo el ágil: el portor, con las piernas estiradas y quietas; el ágil baja un poco las piernas y se impulsa él.','Solo el portor: el ágil, en plancha rígida, y el portor lo despega unos centímetros.','Los dos a la vez, bajito y siempre igual, antes de buscar altura.','Soltando las manos arriba y volviendo a cogerlas al llegar: el icarian más sencillo (straight throw).'],
    errores:['Buscar altura antes que ritmo: primero, que salga y llegue siempre igual.','Portor: recibir con las piernas rígidas: los pies ceden con el ágil desde que lo tocan.','Portor: lanzar hacia un lado en vez de hacia el techo.','Ágil: doblarse por la cadera en el aire o llegar blando.'],
    seguridad:'En colchoneta y con alguien de seguridad al lado, con las manos cerca del ágil. Un portor fuerte lo lanza más alto y más lejos de lo que parece: empezad bajito, sobre todo si es la primera vez que voláis juntos.' },

  { id:'ayo-pop-trono', nombre:'Pop de trono', alias:'Throne to throne pop', italiano:'Chair to chair', otros:['Throne pop','Throne straight throw','Icarian throne to throne','Straight american'], aparato:'acroyoga', nivel:2, desde:['acr-trono','ayo-avion-trono','ayo-mortal-trono'], dinamico:true,
    pasos:['Desde el trono, ágil: espalda larga, abdomen apretado y mirada al frente. Portor: agárrale los tobillos. Acordad la señal.','Portor: dobla las piernas, con los pies planos bajo sus glúteos. Ágil: baja sentado con él, sin echarte atrás.','Portor: estira las piernas hacia el techo, de una vez, y suelta sus tobillos. Ágil: sube recto y sin cambiar de forma, sentado en el aire y con los brazos arriba. Como en todos los icarians (icarios), arriba no os tocáis.','Portor: con los pies donde estaban, recíbelo bajo los glúteos y dobla las piernas para amortiguar. Ágil: sigue sentado, sin buscar sus pies con las piernas.','Portor: vuelve a agarrarle los tobillos y estira las piernas hasta el trono.'],
    requisitos:['[Trono](acr-trono) estable, con los brazos abiertos.','[Pop de avión](ayo-pop-avion) con el ritmo siempre igual.','Alguien que haga de seguridad y conozca la figura.'],
    progresion:['En el trono, doblar y estirar las piernas sin despegarse, para encontrar el ritmo.','Un pop corto, sin que el portor suelte los tobillos.','Soltando los tobillos, a la misma altura.','Varios seguidos, sin parar en medio.','Más alto, solo cuando el ágil caiga siempre en el mismo sitio.'],
    errores:['Ágil: echarse atrás al despegar: cae por detrás de los pies.','Ágil: estirar las piernas o abrir la cadera en el aire: llega sin asiento.','Portor: pies inclinados al lanzar: el ágil sale torcido.','Portor: recibir con las piernas rígidas en vez de ceder con él.'],
    seguridad:'En colchoneta y con alguien de seguridad detrás del ágil, que es hacia donde se suele ir. La altura, al final: antes tiene que caer siempre en el mismo sitio.' },

  { id:'ayo-avion-trono', nombre:'Pop de avión a trono', alias:'Bird to throne pop', italiano:'Bird to chair', otros:['Front plank to throne','Plank to throne','Icarian bird to throne'], aparato:'acroyoga', nivel:3, desde:['acr-avion','ayo-pop-avion','ayo-trono-avion'], dinamico:true,
    pasos:['Desde el avión, cogidos de las manos y con los brazos firmes. Acordad la señal.','Portor: dobla las piernas. Ágil: baja con él en plancha y deja caer un poco las piernas.','Portor: estira las piernas de una vez. Ágil: cuando la cadera se despegue, dóblate por ella y trae las rodillas hacia el pecho. Seguid cogidos de las manos: soltarse, como en los icarians (icarios), viene después.','Portor: lleva los pies de su cadera a debajo de los glúteos y recíbelo, doblando las piernas y los brazos para amortiguar. Ágil: siéntate en sus pies y sube el pecho.','Portor: suelta las manos, agárrale los tobillos y estira las piernas hasta el trono. Ágil: espalda larga y brazos abiertos.'],
    requisitos:['[Pop de avión](ayo-pop-avion) y [pop de trono](ayo-pop-trono) limpios.','El paso del [avión](acr-avion) al [trono](acr-trono) sin saltar, con soltura.','Alguien que haga de seguridad y conozca la figura.'],
    progresion:['Del avión al trono paso a paso, cambiando primero un pie y luego el otro.','Pop de avión, varios seguidos.','El pop al trono con poca altura: solo la justa para cambiar los pies de sitio.','Soltando las manos arriba.','Ida y vuelta: a trono y, en el siguiente pop, a avión.'],
    errores:['Ágil: doblarse antes de despegar: el portor empuja en blando y no hay vuelo.','Ágil: encogerse poco: no deja sitio para los pies.','Portor: mover los pies antes de acabar de lanzar.','Buscar altura: basta con la que hace falta para cambiar los pies.'],
    seguridad:'En colchoneta y con alguien de seguridad que sepa dónde acaba la figura: el ágil llega sentado, así que tiene que poder sujetarle la espalda. No soltéis las manos hasta que esté sentado y estable.' },

  { id:'ayo-trono-avion', nombre:'Pop de trono a avión', alias:'Throne to bird pop', italiano:'Chair to bird', otros:['Throne to plank','American to front plank','Icarian throne to bird'], aparato:'acroyoga', nivel:3, desde:['acr-trono','ayo-pop-trono','ayo-avion-trono','ayo-mortal-trono'], dinamico:true,
    pasos:['Desde el trono, ágil: inclínate hacia delante. Portor: suelta sus tobillos y dobla un poco las piernas, hasta cogeros de las manos con los brazos estirados.','A la señal, portor: dobla un poco más las piernas. Ágil: baja con él, con el abdomen apretado.','Portor: estira las piernas de una vez. Ágil: cuando te despegues, abre la cadera y estira las piernas hacia atrás. Seguid cogidos de las manos: soltarse, como en los icarians (icarios), viene después.','Portor: lleva los pies de debajo de los glúteos a los huesos de su cadera y recíbelo, doblando las piernas para amortiguar. Ágil: llega ya en plancha, recto y tenso.','Portor: estira las piernas hasta el avión, con los tobillos encima de la cadera.'],
    requisitos:['[Pop de avión](ayo-pop-avion) y [pop de trono](ayo-pop-trono) limpios.','El paso del [trono](acr-trono) al [avión](acr-avion) sin saltar, con soltura.','Alguien que haga de seguridad y conozca la figura.'],
    progresion:['Del trono al avión paso a paso, sin saltar.','Pop de trono, varios seguidos.','El pop al avión con poca altura: solo la justa para cambiar los pies de sitio.','Soltando las manos arriba.','Ida y vuelta: a avión y, en el siguiente pop, a trono.'],
    errores:['Ágil: abrir tarde o a medias: los pies le llegan a la tripa o a los muslos en vez de a los huesos de la cadera.','Ágil: tirarse hacia la cabeza del portor en vez de subir.','Portor: cambiar los pies antes de que el ágil se despegue.','Portor: recibir con las piernas rígidas en vez de ceder con él.'],
    seguridad:'En colchoneta y con alguien de seguridad al lado, que sepa que el ágil acaba boca abajo y en plancha. No soltéis las manos: son lo que le protege la cara si los pies no llegan a la cadera.' },

  { id:'ayo-mortal-trono', nombre:'Mortal atrás de trono a trono', alias:'Icarian back tuck', otros:['Icarian backtuck','Throne back flip'], aparato:'acroyoga', nivel:3, desde:['ayo-pop-trono','ayo-avion-trono'], dinamico:true,
    pasos:['Desde el trono, ágil: espalda larga y mirada al frente. Portor: suelta sus tobillos. Acordad la señal.','Portor: dobla las piernas, con los pies planos bajo sus glúteos. Ágil: baja sentado con él, sin echarte atrás.','Portor: estira las piernas hacia el techo, de una vez. Ágil: lanza los brazos arriba y sube recto, como en el pop de trono: todavía no gires.','Ágil: en lo más alto, sube las rodillas al pecho y agárralas: el cuerpo gira hacia atrás. Portor: piernas arriba y pies planos, sin perder de vista su cadera. Es de los icarians (icarios) difíciles: aquí no hay ningún contacto.','Ágil: al acabar la vuelta, abre sentado, con la espalda recta. Portor: recíbelo bajo los glúteos y dobla las piernas para amortiguar.','Portor: agárrale los tobillos y estira las piernas hasta el trono.'],
    requisitos:['[Pop de trono](ayo-pop-trono) alto, soltando del todo y cayendo siempre en el mismo sitio.','Ágil: [mortal atrás](acb-mortal-atras) agrupado seguro en cama elástica.','Otros icarians con giro, como el mortal adelante (front tuck), que se suele aprender antes.','Loncha (el cinturón con cuerdas) y gente que sepa asegurar mortales.'],
    progresion:['En cama elástica: mortal atrás que acaba sentado.','Pop de trono cada vez más alto, hasta que el ágil tenga tiempo de sobra arriba.','El mortal con loncha, sujeta desde los lados.','Sin loncha, con gente de seguridad a los lados y solo cuando lo diga vuestro profe.'],
    errores:['Ágil: echar la cabeza o el pecho atrás al despegar: el mortal sale bajo y cae lejos de los pies.','Ágil: agrupar antes de llegar arriba: gira pronto y cae corto.','Ágil: abrir tarde o pronto: no llega sentado.','Portor: bajar las piernas o mover los pies mientras el ágil gira.'],
    seguridad:'No lo aprendáis por vuestra cuenta ni solo con la app: con un profe de icarians, loncha y colchoneta gruesa. Acordad antes qué hace cada uno si sale mal. El ágil gira justo encima del portor, así que el riesgo es para los dos.' },

  // Portes: el portor, de pie, en cuclillas, de rodillas o a cuatro patas.

  { id:'por-espalda', nombre:'De pie en la espalda', alias:'Table stand', italiano:'In piedi sulla schiena', otros:['Mesa','De pie sobre la mesa','Standing on back'], aparato:'portes', nivel:1,
    pasos:['Portor: ponte a cuatro patas, con las rodillas debajo de la cadera, las manos debajo de los hombros y la espalda recta, como una mesa. Ágil: de pie a su lado, de cara a él.','Ágil: sube un pie a su cadera, sobre el hueso, y carga el peso poco a poco.','Ágil: sube el otro pie a sus hombros, sobre los omóplatos, y quédate con las rodillas un poco dobladas.','Ágil: estira las piernas y abre los brazos. Para bajar, baja primero el pie de los hombros y luego el otro, por el lado por el que subiste.'],
    requisitos:['Portor: a cuatro patas con la espalda recta y el abdomen activo, 30 segundos.','Ágil: equilibrio de pie con el cuerpo tenso.'],
    errores:['Ágil: pisar en mitad de la espalda, en las lumbares: ahí el portor no aguanta y es donde se hace daño.','Portor: espalda hundida o redonda, o las manos por delante de los hombros.','Ágil: subir o bajar de un salto.'],
    seguridad:'Los pies, siempre sobre la cadera y los hombros del portor, nunca en mitad de la espalda. Las primeras veces, con alguien de seguridad al lado que sujete al ágil por la cintura, sobre todo al bajar.' },

  { id:'por-pino-agarrado', nombre:'Pino agarrado', alias:'Supported handstand', italiano:'Verticale assistita', otros:['Pino con ayuda','Pino sujeto','Pino con portor'], aparato:'portes', nivel:1,
    pasos:['Portor: de pie, a un paso largo del ágil y de cara a él, con los brazos preparados. Ágil: en zancada, con los brazos arriba.','Ágil: manos al suelo a la anchura de los hombros, a un palmo de los pies del portor, y lanza la pierna de atrás hacia arriba.','Portor: cuando lleguen sus piernas, agárralas por los tobillos o las pantorrillas, júntalas y colócalas en la vertical. Ágil: cuerpo recto, hombros empujando el suelo y abdomen apretado.','Para bajar, el portor suelta una pierna, que baja por el mismo camino, y luego la otra.'],
    requisitos:['Ágil: plancha con los brazos estirados, 30 segundos.','Ágil: [pino contra la pared](ver-pared).'],
    errores:['Portor: tirar de las piernas hacia ti: el ágil se arquea y se le hunden los hombros.','Portor: agarrar por los pies, que se escurren, en vez de por los tobillos.','Ágil: lanzar la pierna con tanta fuerza que se pasa, o doblar los brazos.'],
    seguridad:'El portor no aguanta el peso del ágil: solo le coloca las piernas en la vertical. Si el ágil se cansa o dobla los brazos, el portor le baja las piernas de una en una; nunca las suelta de golpe.' },

  { id:'por-contrapeso', nombre:'Contrapeso', alias:'Counterbalance', italiano:'Contrappeso', otros:['Contrapeso de frente','Counter-balance'], aparato:'portes', nivel:1, desde:['por-contrapeso-mismo-lado'], inicio:true,
    pasos:['De pie, frente a frente, con las puntas de los pies casi tocándose. Agarraos de las muñecas.','Echaos los dos hacia atrás a la vez, con el cuerpo recto, hasta estirar los brazos: el peso de cada uno sujeta al otro.','Bajad juntos a sentadilla sin soltaros, con la espalda recta.','Subid a la vez, empujando con las piernas, hasta volver a estar de pie.'],
    requisitos:['Sentadilla con la espalda recta.'],
    errores:['Tirar con los brazos en vez de dejar caer el peso.','Echarse atrás uno antes que el otro: contad y salid a la vez.','Doblar la cadera hacia atrás en vez de inclinar todo el cuerpo.'],
    seguridad:'Es el primer ejercicio de confianza: si uno suelta, el otro cae de espaldas. Agarraos siempre por las muñecas, nunca por los dedos, y no soltéis sin avisar.' },

  { id:'por-contrapeso-mismo-lado', nombre:'Contrapeso mirando al mismo lado', alias:'Counterbalance facing same direction', aparato:'portes', nivel:1, desde:['por-contrapeso'], inicio:true,
    pasos:['Los dos de pie y mirando al mismo lado: el ágil delante y el portor justo detrás, con los pies casi tocando los suyos.','Ágil: lleva los brazos atrás. Portor: agárrale las muñecas.','Ágil: inclínate hacia delante con el cuerpo recto. Portor: échate hacia atrás a la vez, hasta que los cuatro brazos queden estirados.','Quedaos quietos, cada uno sujetando el peso del otro. Para volver, el portor tira un poco y los dos os ponéis rectos a la vez.'],
    requisitos:['Ágil: plancha 30 segundos, con el cuerpo recto y tenso.'],
    progresion:['De pie los dos.','Con el portor de rodillas, sentado en los talones: la diferencia de altura es como la de la figura de pie en muslos.','Con el ágil de pie en los muslos del portor, arrodillado: cerca de la cadera y con cuidado con las rodillas.'],
    errores:['Ágil: doblarse por la cadera en vez de inclinar todo el cuerpo.','Portor: tirar con los brazos en vez de dejar caer el peso atrás.','Ágil: hombros sueltos: mantenlos activos, que el peso va en los brazos hacia atrás.'],
    seguridad:'Si el portor suelta, el ágil cae de cara: agarraos por las muñecas y no soltéis sin avisar.' },

  { id:'por-contrapeso-muslos', nombre:'Contrapeso en muslos', alias:'Facing thigh stand', italiano:'Contrappeso sulle cosce', otros:['De pie en muslos de frente','Thigh stand counterbalance'], aparato:'portes', nivel:2, desde:['por-contrapeso'],
    pasos:['Portor: sentadilla con los pies algo más abiertos que la cadera y la espalda recta. Ágil: de pie delante, de cara a él. Agarraos de las muñecas.','Ágil: sube un pie a su muslo, junto al pliegue de la cadera y con la punta hacia fuera.','Ágil: sube el otro pie al otro muslo y estira las piernas, con el peso encima de los pies.','Cuando los pies estén firmes, echaos los dos hacia atrás con los brazos estirados: el portor, sentándose un poco más; el ágil, con el cuerpo recto.'],
    requisitos:['[Contrapeso de pie](por-contrapeso).','Portor: sentadilla con la espalda recta, 30 segundos.'],
    progresion:['Con el portor de rodillas: los muslos quedan a poca altura y el ágil se acostumbra a estar encima.','Con el portor sentado en un banco, que se va despegando del banco a medida que gana confianza.','Libre, con el portor en sentadilla.','Variantes: con un solo brazo (cruzad los brazos al empezar y agarraos con la misma mano) o con un pie del ágil enganchado detrás de la nuca del portor, con el pie bien flexionado.'],
    errores:['Ágil: pisar en mitad del muslo o en la rodilla: es lo que más duele y lo que antes cede.','Portor: rodillas que se meten hacia dentro.','Echarse atrás antes de tener los pies firmes.'],
    seguridad:'Las primeras veces, con alguien de seguridad detrás del ágil. Para bajar, el ágil baja un pie al suelo y luego el otro, sin soltar las muñecas hasta estar de pie.' },

  { id:'por-contrapeso-un-brazo', nombre:'Contrapeso en muslos a un brazo', alias:'One arm counterbalance', otros:['One arm thigh stand','Backward counter balance one arm'], aparato:'portes', nivel:2, desde:['por-contrapeso-muslos'],
    pasos:['Frente a frente, con los brazos cruzados: agarraos los dos con la misma mano (derecha con derecha e izquierda con izquierda).','Ágil: sube un pie a su muslo, junto al pliegue de la cadera. Portor: dobla las rodillas a medida que sube.','Ágil: sube el otro pie y estira las piernas. Echaos los dos hacia atrás hasta estirar los brazos.','Cuando estéis estables, soltad una mano y abrid ese brazo. Los hombros, de frente, sin girar hacia la mano que sujeta.'],
    requisitos:['[Contrapeso en muslos](por-contrapeso-muslos) estable.','Los dos: agarre firme de muñeca con una sola mano.'],
    progresion:['El contrapeso de pie, a un brazo.','En los muslos, aflojando una mano sin soltarla.','Soltándola y abriendo el brazo.'],
    errores:['Soltar antes de tener los brazos estirados y los pies firmes.','Dejar que el cuerpo gire hacia la mano que sujeta: aprieta el abdomen.','Portor: rodillas que se meten hacia dentro.'],
    seguridad:'Todo el peso va en una sola muñeca: agarre de muñeca a muñeca y alguien de seguridad detrás del ágil. Para bajar, volved a agarraros con las dos manos.' },

  { id:'por-contrapeso-nuca', nombre:'Contrapeso con el pie en la nuca', alias:'Counterbalance with foot behind neck', otros:['Counter balance with foot behind catcher’s neck'], aparato:'portes', nivel:2, desde:['por-contrapeso-muslos'],
    pasos:['Desde el contrapeso en muslos, los dos hacia atrás y con los brazos estirados.','Ágil: pasa el peso a un pie, despega el otro y llévalo por encima del hombro del portor hasta engancharlo detrás de su nuca, con el pie bien flexionado.','Soltad la mano del lado contrario y dejad la otra hasta que el equilibrio sea estable.','Soltad también esa mano y abrid los brazos: os sujeta el pie del ágil en la nuca del portor.'],
    requisitos:['[Contrapeso en muslos](por-contrapeso-muslos) estable.','Ágil: subir una pierna estirada a la altura del pecho.','Portor: cuello fuerte y sin molestias.'],
    progresion:['Enganchar el pie sin soltar ninguna mano, y volver.','Soltando una mano.','Soltando las dos.'],
    errores:['Ágil: aflojar el pie enganchado: si no está flexionado, resbala.','Ágil: doblar la pierna de apoyo.','Portor: dejar que la cabeza se vaya hacia delante: barbilla metida y cuello firme.'],
    seguridad:'Siempre con alguien de seguridad detrás del ágil y con colchoneta. El portor avisa si nota cualquier molestia en el cuello, y se baja volviendo a agarrar las manos antes de soltar el pie.' },

  { id:'acr-muslos', nombre:'De pie en muslos', alias:'Thigh stand', italiano:'Thigh stand', aparato:'portes', nivel:2, desde:['por-contrapeso-mismo-lado','acr-sentada-hombros'], inicio:true,
    pasos:['Portor: pies algo más abiertos que la cadera y en sentadilla, con las rodillas encima de los pies y la espalda recta. Ágil: de pie delante, de espaldas al portor.','Agarraos de las manos. Ágil: sube un pie al muslo del portor, junto al pliegue de la cadera, nunca encima de la rodilla.','Ágil: sube el otro pie al otro muslo y estira las piernas. Portor: suelta las manos y abrázale los muslos por encima de las rodillas.','Portor: estira los brazos y lleva el peso atrás para hacer de contrapeso. Ágil: cuerpo recto, pecho abierto y brazos arriba.'],
    requisitos:['Portor: sentadilla con la espalda recta 30 segundos.','Ágil: equilibrio de pie con el cuerpo tenso.'],
    progresion:['Contrapeso de pie, mirando los dos hacia el mismo lado: el ágil delante, echándose hacia delante, y el portor detrás, sujetándole las manos.','El mismo contrapeso con el portor de rodillas: la diferencia de altura es como la de la figura, así que da la misma sensación sin subir a ningún sitio.','Con el portor sentado en un banco, que se va despegando a medida que gana confianza.','Libre. Otra entrada: el portor agarra al ágil por la cadera y lo sube a sus muslos, mientras el ágil apoya las manos en sus muñecas y empuja.','Desde la sentada en hombros: el portor baja a sentadilla, el ágil pone los pies en sus muslos y se pone de pie, y el portor saca la cabeza y le sujeta los muslos.'],
    errores:['Ágil: pisar en mitad del muslo o en la rodilla: es lo que más duele y lo que antes cede.','Portor: rodillas que se meten hacia dentro.','Portor: brazos doblados, que tiran del ágil hacia atrás.'],
    seguridad:'Para bajar, el ágil salta hacia delante con las rodillas dobladas mientras el portor le suelta los muslos. Las primeras veces, con alguien de seguridad delante del ágil.' },

  { id:'acr-sentada-hombros', nombre:'Sentada en hombros', alias:'Shoulder sit', italiano:'Seduta sulle spalle', otros:['A hombros'], aparato:'portes', nivel:1,
    pasos:['Portor: agáchate en sentadilla con la espalda recta. Ágil: colócate detrás y pasa una pierna por encima de su hombro.','Ágil: pasa la otra pierna, siéntate en sus hombros pegando la cadera a su nuca y mete los pies por detrás de su espalda, bajo las axilas. Portor: agárrale las rodillas.','Portor: levántate empujando con las piernas, con la espalda recta y la mirada al frente.','Ágil: tronco recto encima de su cabeza y brazos abiertos. Para bajar, el portor vuelve a la sentadilla.'],
    requisitos:['Portor: sentadilla con la espalda recta y sin dolor de rodillas.','Ágil: sentarse con el abdomen activo, sin echarse atrás.'],
    errores:['Portor: levantarse doblando la espalda en vez de empujar con las piernas.','Ágil: echarse hacia atrás: el portor no lo puede compensar.'],
    seguridad:'Las primeras veces, con alguien de seguridad detrás. Si el ágil se va hacia atrás, el portor le sujeta las rodillas y se agacha.' },

  { id:'acr-hombros', nombre:'De pie en hombros', alias:'Two-high', italiano:'In piedi sulle spalle', otros:['Columna','Standing on shoulders','Shoulder stand'], aparato:'portes', nivel:3, desde:['acr-sentada-hombros'],
    pasos:['Desde la sentada en hombros, agarraos de las manos: el portor con las palmas hacia arriba, por encima de sus hombros, y el ágil apoyando el peso en ellas.','Ágil: empujando en sus manos, sube los pies a sus hombros, primero uno y luego el otro, y quédate en cuclillas.','Ágil: ponte de pie estirando las piernas. Portor: suelta las manos de una en una y agárrale las pantorrillas, apretándolas contra tu cabeza.','Ágil: cuerpo recto, con glúteo y abdomen apretados, y brazos abiertos. Portor: rodillas un poco dobladas y mirada al frente.'],
    requisitos:['[Sentada en hombros](acr-sentada-hombros) cómoda.','Ágil: ponerse de pie desde cuclillas sin manos, encima de algo bajo y estable.','Alguien que haga de seguridad.'],
    progresion:['Con el portor de rodillas (o sentado en los talones) y el ágil subiendo desde un plinto.','Con el portor de rodillas y el ágil subiendo desde el suelo.','De pie, desde la sentada en hombros, como aquí.','Subiendo de lado: el portor en plié, con el tronco recto, y cogidos de las manos por encima de su cabeza; el ágil pisa su muslo y sube a los hombros. El portor empuja fuerte con los brazos y, cuando el ágil está estable, estira y junta las piernas.','Subiendo por detrás, pisando su pantorrilla: el portor estira la pierna de atrás para impulsarlo.'],
    errores:['Ágil: pies en el borde de los hombros, donde resbalan: van cerca del cuello.','Ágil: cadera doblada o por detrás de los pies.','Portor: mirar hacia arriba: se pierde el equilibrio.','Ágil: tardar en llevar el peso encima del portor al subir: cuanto antes esté encima, menos le cuesta.'],
    seguridad:'Siempre con colchoneta y con alguien de seguridad detrás. Si algo falla, el ágil baja hacia delante, de pie y sin soltar las manos; nunca hacia atrás.' },

  { id:'acr-bajada-hombros', nombre:'Bajada por delante', alias:'Front dismount', italiano:'Uscita in avanti', otros:['Bajada de hombros','Salida por delante'], aparato:'portes', nivel:3, desde:['acr-hombros'], final:true, dinamico:true,
    pasos:['Con el ágil de pie en los hombros del portor, agarraos de las manos: el portor con los brazos arriba y el ágil con las rodillas un poco dobladas.','Ágil: da un paso al frente desde sus hombros, con el cuerpo recto y sin saltar hacia arriba.','Portor: aguanta sus manos y baja los brazos poco a poco para frenar la caída.','Ágil: aterriza de pie delante del portor, con las rodillas dobladas, y soltad las manos.'],
    requisitos:['[De pie en hombros](acr-hombros) estable.','Ágil: aterrizar con las rodillas dobladas al saltar desde una altura parecida.'],
    errores:['Ágil: saltar hacia arriba o hacia atrás en vez de dar un paso al frente.','Portor: soltar las manos antes de que el ágil toque el suelo.','Ágil: aterrizar con las piernas estiradas.'],
    seguridad:'Colchoneta y alguien de seguridad delante, a un lado. Practícala antes desde la sentada en hombros o desde un plinto, cogidos de las manos.' },

  // De aquí al final de portes, figuras del capítulo 6 del manual de la FEDEC
  // («Hand to hand balancing»). Los consejos sobre cómo se agarran las manos
  // y los pies son del artículo de Fabrice Berthet que trae el manual.

  { id:'por-angel', nombre:'Ángel', alias:'Front angel', italiano:'Front angel', otros:['Ángel de frente','Angel'], aparato:'portes', nivel:3,
    pasos:['Frente a frente. Portor: pies abiertos, rodillas dobladas y manos en los huesos de la cadera del ágil. Ágil: agárrale las muñecas.','Ágil: salta empujando en sus muñecas. Portor: estira las piernas y sube los brazos de un tirón, como al empujar una barra.','Portor: brazos estirados encima de la cabeza. Ágil: pasa por encima con la cadera en sus manos, el cuerpo recto y los brazos todavía en sus muñecas.','Ágil: suelta las muñecas, abre los brazos y alarga el cuerpo, en horizontal y tenso, con el pecho un poco abierto.'],
    requisitos:['Portor: empujar con los brazos estirados por encima de la cabeza (con barra o con alguien ligero).','Ágil: boca abajo, despegar brazos y piernas del suelo con el cuerpo tenso (superman), 20 segundos.','Alguien que haga de seguridad.'],
    errores:['Portor: manos en la tripa en vez de en los huesos de la cadera.','Portor: brazos doblados al final: el ágil se hunde.','Ágil: cuerpo blando, que se dobla por la cadera.','Ágil: saltar hacia el portor en vez de hacia arriba.'],
    seguridad:'El sitio exacto de las manos se encuentra probando, y mientras tanto, siempre con alguien de seguridad. Para bajar, el ágil vuelve a agarrar las muñecas y el portor dobla los codos y lo deja de pie delante de él.' },

  { id:'por-angel-espalda', nombre:'Ángel de espaldas', alias:'Back angel', italiano:'Back angel', aparato:'portes', nivel:3,
    pasos:['Ágil: de pie, de espaldas al portor. Portor: rodillas dobladas y las manos en la parte baja de su espalda, justo encima de los glúteos.','Ágil: salta hacia arriba con el cuerpo recto. Portor: estira las piernas y sube los brazos de un tirón.','Portor: brazos estirados encima de la cabeza. Ágil: túmbate de espaldas en sus manos, con las piernas juntas.','Ágil: abre los brazos, abre el pecho y alarga el cuerpo, tenso y en horizontal.'],
    requisitos:['[Ángel de frente](por-angel) estable.','Ágil: algo de movilidad de espalda y de hombros.'],
    errores:['Portor: manos demasiado altas o demasiado bajas: el ágil se va de cabeza o de pies. Hay que probar hasta encontrar su sitio.','Ágil: doblarse por la cadera.','Ágil: saltar hacia atrás, encima del portor.'],
    seguridad:'Mientras buscáis la posición de las manos, siempre con alguien de seguridad detrás del portor, listo para recoger al ágil.' },

  { id:'por-pino-hombros', nombre:'Pino en hombros', alias:'Shoulder handstand', italiano:'Verticale sulle spalle', otros:['Handstand on shoulders'], aparato:'portes', nivel:3,
    pasos:['Frente a frente. Portor: sentadilla con las manos en estribo a la altura de las rodillas (el dorso de una en la palma de la otra y los pulgares enganchados). Ágil: mete un pie en sus manos y apoya las manos en sus hombros.','Portor: estira las piernas y sube las manos. Ágil: empuja con ese pie y sube la cadera por encima de su cabeza, con los brazos estirados.','Ágil: junta las piernas arriba, con los hombros encima de las manos y la cabeza delante de su cara. Portor: agárrale los brazos por encima de los codos.','Cuando esté estable, el portor le suelta los brazos y equilibra con las piernas, sin moverse de sitio.'],
    requisitos:['Ágil: [pino libre](acb-pino), 30 segundos, y pino en bloques.','Portor: aguantar a alguien [de pie en los hombros](acr-hombros).','Alguien que haga de seguridad.'],
    progresion:['Practicad el estribo: el ágil se pone de pie en las manos del portor y el portor lo sube estirando las piernas y los brazos, con el ágil recto y el peso encima de sus manos.','Con el portor sujetando los brazos del ágil todo el rato.','Libre: el portor suelta los brazos cuando el ágil está estable.'],
    errores:['Ágil: doblar los brazos o hundir los hombros.','Ágil: subir con la cadera lejos de su cabeza: el peso no llega encima.','Portor: soltar los brazos antes de que esté en equilibrio.','Portor: espalda encorvada en el estribo: con los pies juntos se apoyan las manos en los muslos, pero se carga la espalda; en plié, con los pies abiertos, la espalda va recta.'],
    seguridad:'Antes de probarlo, el ágil tiene que dominar el pino. Colchoneta y alguien de seguridad; para bajar, el ágil baja las piernas por delante del portor, que le sigue sujetando los brazos.' },

  { id:'por-mano-a-mano', nombre:'Mano a mano', alias:'Hand to hand', italiano:'Mano a mano', otros:['Hand-to-hand','H2H','Pino en manos'], aparato:'portes', nivel:3, desde:['acr-hombros'],
    pasos:['Con el ágil de pie en los hombros del portor. Portor: sube los brazos estirados, con las palmas hacia arriba. Ágil: dóblate hacia delante y pon las manos en las suyas, con la cadera alta.','Ágil: salta de sus hombros, justo cuando el portor empuja hacia arriba, y sube la cadera hasta el pino en sus manos.','Portor: cuando esté en equilibrio, baja las manos hasta la altura de los hombros, con los codos delante y en horizontal y los antebrazos en vertical.','Portor: empuja hasta estirar otra vez los brazos, sin cambiar el ángulo de las muñecas. Tiene que quedar una línea recta desde tus pies hasta los del ágil.'],
    requisitos:['Ágil: pino en bloques, 60 segundos, y [pino en hombros](por-pino-hombros).','Portor: aguantar al ágil de pie en las manos.','Los dos: mucho trabajo de muñecas y de dedos.'],
    progresion:['Mano a mano tumbado (en acroyoga), con el portor en el suelo, y luego con el portor sentado.','Media subida: desde los hombros del portor, con las manos en las suyas, sube la cadera con los pies juntos hasta doblarte del todo y vuelve a bajar.','Pino con los brazos del portor doblados, hasta que sea estable.','Con los brazos del portor estirados.','Mucho más adelante, a una mano: cada uno domina antes el pino a una mano en el suelo, y lo probáis con el portor tumbado.'],
    errores:['Agarrar con las puntas de los dedos en las muñecas, o apretar: las palmas van planas una contra otra, los dedos juntos cubren el borde de la mano del otro y los pulgares quedan paralelos. Apretar cansa y hace temblar.','Manos y codos más abiertos que los hombros.','Muñecas muy dobladas o casi rectas: van dobladas entre 45° y 60°, con la presión en el centro de la palma.','Manos que se tuercen hacia dentro: el portor arquea la espalda y el ágil adelanta los hombros.','Portor: codos bajos: las muñecas giran hacia fuera, la espalda se arquea y el ágil pierde la línea.','Portor: empujar doblando las muñecas al estirar los brazos: el ángulo tiene que ser el mismo de principio a fin.'],
    seguridad:'Es avanzado: no lo probéis hasta que el pino en hombros sea estable. Siempre con colchoneta, alguien de seguridad y, las primeras veces, con lonja (el cinturón con cuerdas) o con tu profe ayudando.' },

  { id:'por-mano-a-mano-sentado', nombre:'Mano a mano sentado', alias:'Seated hand to hand', otros:['Hand to hand con el portor sentado'], aparato:'portes', nivel:3,
    pasos:['Portor: siéntate con las piernas cruzadas y la espalda recta, y sube los brazos estirados, con las palmas hacia arriba. Ágil: de pie en sus hombros, dóblate y pon las manos en las suyas.','Ágil: lleva los hombros encima de las manos, despega los pies y sube la cadera con las rodillas al pecho, como en la subida agrupada. Portor: empuja hacia arriba, sin doblar los codos.','Ágil: estira las piernas hacia el techo. Portor: equilibra con las muñecas y la espalda, en línea con él. Para bajar, el ágil vuelve despacio a tus hombros.'],
    requisitos:['Ágil: [subida agrupada](ver-subida-agrupada) limpia y pino en bloques, 60 segundos.','Los dos: [mano a mano tumbado](ayo-mano-mano).','Portor: sentarse con las piernas cruzadas y los brazos en vertical sin arquear la espalda.'],
    progresion:['Mano a mano tumbado, con los codos en el suelo y luego con los brazos estirados (en acroyoga).','Con el portor sentado: del doblado en sus hombros, sube la cadera agrupada y vuelve a apoyar los pies.','Hasta el pino, con alguien que sujete al ágil por las piernas.','Libre. Es el paso antes del mano a mano de pie: más bajo, pero sin poder corregir con las piernas.'],
    errores:['Portor: espalda redonda: el ágil se va hacia delante.','Agarrar con las puntas de los dedos en las muñecas: las palmas van planas, una contra otra, y los dedos cubren el borde de la mano.','Apretar las manos: cansa y hace temblar. Firmes, pero sin estrujar.','Manos o codos más abiertos que los hombros.'],
    seguridad:'Con colchoneta y alguien de seguridad de pie al lado. Acordad la salida: de vuelta a los hombros o, si se pasa, un paso al suelo con el portor sin soltar las manos.' },

  { id:'por-mano-pie', nombre:'Mano a pie', alias:'Hand to foot', italiano:'Hand to foot', otros:['De pie en manos','Standing on hands'], aparato:'portes', nivel:3, desde:['acr-hombros'],
    pasos:['Con el ágil de pie en los hombros del portor. Portor: sube un brazo estirado junto a la cabeza, con la palma hacia arriba. Ágil: pon un pie en su mano y pasa el peso a ese pie.','Ágil: empuja con el otro pie y ponlo en la otra mano del portor, que sigue con los brazos estirados.','Portor: baja las manos hasta la altura de los hombros, con los codos delante y los antebrazos en vertical. Ágil: cuerpo recto y talones un poco levantados.','Ágil: abre los brazos. Portor: agarra cada pie con los dedos alrededor y uno en el centro del talón, y equilibra con las muñecas.'],
    requisitos:['[De pie en hombros](acr-hombros) estable.','Ágil: aguantar de pie en un taco inclinado, con los talones más altos que las puntas.'],
    progresion:['Con el portor tumbado (De pie en manos, en acroyoga).','Desde los hombros del portor, como aquí.','Desde el suelo, con el estribo: el pie del ágil en la mano de arriba del portor, que se agacha justo al final para recibirlo.','Con media vuelta en el estribo, con el peso del ágil siempre encima de las manos del portor.'],
    errores:['Ágil: el peso en los talones: el pecho se va hacia delante. Con el peso muy adelante, se doblan las rodillas.','Portor: muñecas que se tuercen hacia dentro o hacia fuera: el ágil pierde el equilibrio.','Portor: codos bajos que se cierran: la espalda se arquea.'],
    seguridad:'Con colchoneta y alguien de seguridad. Para bajar, el portor vuelve a estirar los brazos y el ágil baja un pie a sus hombros y luego el otro.' },

  // Banquina: dos portores, frente a frente, se agarran de las muñecas y hacen
  // una plataforma para el ágil, que salta desde ella. Del capítulo 6 del manual
  // de la FEDEC («Banquine»), solo lo básico: los mortales se aprenden con lonja
  // y con quien los enseñe.

  { id:'ban-plataforma', nombre:'Plataforma', alias:'Platform', italiano:'Platform', otros:['Subida a la plataforma','Platform mount'], aparato:'banquina', nivel:1,
    pasos:['Portores: frente a frente, con los pies en las cuatro esquinas de un cuadrado, algo más abiertos que los hombros y con las puntas un poco hacia fuera. Cada uno agarra su propia muñeca y la del otro: la plataforma, justo del tamaño de los pies del ágil.','Portores: bajad en plié, con el tronco recto y las rodillas hacia fuera. Ágil: apoya las manos en sus hombros y salta a la plataforma, en cuclillas.','Portores: estirad las piernas. Ágil: estírate a la vez hasta quedarte de pie, con el cuerpo tenso pero no rígido: ni la espalda hundida ni las rodillas bloqueadas.','Ágil: brazos arriba y mirada al frente. No te equilibres tú: el equilibrio lo hacen los portores.'],
    requisitos:['Portores: sentadilla con peso y con el tronco recto.','Ágil: saltos en cama elástica con buena postura.'],
    progresion:['El ágil de pie en una barra que sujetan los portores, primero a la altura de la cintura y luego en los hombros.','Ritmo, cada día al calentar: los portores flexionan y estiran sin lanzar; luego flexiona solo el ágil; luego todos a la vez, con el ágil empujando de vuelta a la plataforma.','Los portores lanzan un poco y lo recogen otra vez en la plataforma, con las piernas dobladas.','Equilibrio: con el ágil en la plataforma, los portores lo desequilibran y lo recuperan.'],
    errores:['Portores: inclinar el tronco: se carga la espalda y chocan las cabezas. Si chocáis, adelantad un pie respecto al otro.','Agarrar las muñecas muy arriba: la plataforma crece, pero queda un agujero en medio.','Portores: rodillas que se meten hacia dentro al bajar.'],
    seguridad:'Colchonetas alrededor y alguien de seguridad. Acordad antes las señales del ritmo. Si un portor es bastante más alto, abre más las piernas para que la plataforma quede plana.' },

  // Los ejercicios de ritmo del manual («Timing exercises for pitching»), que
  // los grupos hacen cada día para calentar y antes de lanzar.
  { id:'ban-ritmo', nombre:'Ritmo en la plataforma', alias:'Timing exercises', otros:['Timing drills'], aparato:'banquina', nivel:1, desde:['ban-plataforma'],
    pasos:['Desde la plataforma, el ágil de pie y quieto, con el cuerpo tenso.','Portores: bajad en plié y estirad, con los brazos quietos en la plataforma, sin lanzar.','Portores: quietos. Ágil: flexiona y estira las piernas tú solo, sin perder la postura.','Todos a la vez: los portores bajan en plié y el ágil flexiona con ellos.','Estirad todos a la vez; el ágil empuja de vuelta a la plataforma, sin despegarse.'],
    requisitos:['[Plataforma](ban-plataforma) estable.'],
    errores:['Portores: subir los brazos: aquí solo trabajan las piernas.','Portores: inclinar el tronco al bajar.','Ir a destiempo: acordad quién cuenta y con qué palabras.'],
    seguridad:'Aunque no haya lanzamiento, colchoneta y alguien de seguridad. Es el mejor momento para ver si un día el grupo no va al mismo tiempo.' },

  { id:'ban-vuelta-plataforma', nombre:'Lanzamiento a plataforma', alias:'Pitch to platform', otros:['Tempo'], aparato:'banquina', nivel:2, desde:['ban-plataforma','ban-ritmo','ban-plataforma-alta'], dinamico:true,
    pasos:['Desde la plataforma, el ágil de pie y con los brazos abajo.','Portores: plié todos a la vez. Ágil: flexiona un poco con ellos.','Portores: estirad las piernas y empujad al ágil hacia arriba, sin soltar las manos. Ágil: salto recto, sin inclinarte: se despega solo un poco.','Portores: recibidlo otra vez en la plataforma y amortiguad doblando las piernas. Ágil: cae con el cuerpo tenso y las rodillas un poco dobladas.','Estirad las piernas todos a la vez. El ágil queda de pie, listo para el siguiente.'],
    requisitos:['[Ritmo en la plataforma](ban-ritmo), siempre a la vez.'],
    progresion:['Empujando sin que el ágil llegue a despegar.','Despegando un palmo.','Varios seguidos, con el plié de la recogida como preparación del siguiente.'],
    errores:['Ágil: saltar por tu cuenta, antes que los portores.','Ágil: caer blando o con los pies abiertos: la plataforma es pequeña.','Portores: recoger con las piernas estiradas.','Portores: separar las manos al subir.'],
    seguridad:'Colchoneta y alguien de seguridad. No subáis la altura hasta que el ágil caiga siempre en el mismo sitio.' },

  { id:'ban-plataforma-alta', nombre:'Plataforma alta', alias:'Pitch to high arms', otros:['High platform'], aparato:'banquina', nivel:2, desde:['ban-plataforma','ban-ritmo','ban-vuelta-plataforma'], dinamico:true,
    pasos:['Desde la plataforma, el ágil de pie.','Portores: plié todos a la vez. Ágil: flexiona un poco con ellos.','Portores: estirad las piernas y subid la plataforma hasta estirar los brazos por encima de la cabeza. Ágil: cuerpo tenso, sin saltar.','Aguantad arriba. Ágil: brazos abiertos y mirada al frente; el equilibrio lo hacen los portores.','Portores: bajad la plataforma a su sitio y amortiguad doblando las piernas.'],
    requisitos:['[Lanzamiento a plataforma](ban-vuelta-plataforma) limpio.','Portores: aguantar peso con los brazos estirados por encima de la cabeza.'],
    progresion:['Sin ágil: el plié y los brazos arriba, los dos portores a la vez.','Subiendo y bajando sin parar arriba.','Aguantando arriba tres segundos.','Dos seguidas, con un plié en medio.'],
    errores:['Portores: empujar con los brazos antes que con las piernas.','Portores: arquear la espalda para subir.','Un portor más rápido que el otro: la plataforma se inclina.'],
    seguridad:'El ágil está a unos dos metros de altura: colchonetas alrededor y alguien de seguridad delante y detrás. Si se desequilibra, baja saltando recto y los portores lo recogen por los brazos.' },

  { id:'ban-salto', nombre:'Lanzamiento a suelo', alias:'Pitch to stand', italiano:'Pitch to stand', otros:['Salto vertical'], aparato:'banquina', nivel:2, desde:['ban-plataforma','ban-ritmo','ban-vuelta-plataforma','ban-plataforma-alta','ban-mortal-plataforma','ban-courbette'], final:true, dinamico:true,
    pasos:['Desde la plataforma, el ágil de pie y con los brazos abajo.','Portores: bajad en plié todos a la vez, con el tronco recto. Ágil: flexiona un poco las piernas con ellos.','Portores: estirad las piernas y subid los brazos de golpe, soltando la plataforma arriba. Ágil: empuja con las piernas y sube los brazos: un salto recto, hacia arriba y sin inclinarte.','Portores: con los brazos arriba desde que despega, recogedlo cada uno por una muñeca y por el brazo, y acompañad la bajada. Ágil: cae de pie, con las rodillas dobladas.'],
    requisitos:['[Plataforma](ban-plataforma) estable.','Ágil: salto recto en cama elástica, con los brazos largos.'],
    progresion:['Ágil, en cama elástica: salta con los brazos pegados al cuerpo y sin moverlos, para notar si la postura es buena; luego, con las rodillas bloqueadas, coge altura solo con círculos de brazos largos.','Saltando desde un plinto, para que los portores practiquen la recogida.','El ritmo de la plataforma, lanzando cada vez un poco más.','Lanzamiento corto, hasta que el ágil despegue de las manos.','Lanzamiento entero.'],
    errores:['Portores: inclinar el tronco al lanzar o al recoger.','Lanzar a destiempo, uno antes que el otro: el ágil sale torcido.','Ágil: frenar los brazos arriba o llevarlos muy atrás: el cuerpo se dobla o se arquea en el aire.'],
    seguridad:'Colchoneta y alguien de seguridad. Antes de lanzar alto, la recogida tiene que salir siempre igual. El ágil no se equilibra: deja que los portores lo coloquen.' },

  { id:'ban-cuna', nombre:'Lanzamiento a cuna', alias:'Pitch to cradle', italiano:'Cradle', otros:['Cuna','Cradle catch'], aparato:'banquina', nivel:2, desde:['ban-plataforma','ban-ritmo','ban-vuelta-plataforma','ban-plataforma-alta','ban-mortal-plataforma','ban-courbette'], final:true, dinamico:true,
    pasos:['Desde la plataforma, el ágil de pie.','Portores: plié más profundo que para el lanzamiento a suelo. Ágil: flexiona con ellos.','Portores: lanzad hacia arriba y soltad la plataforma. Ágil: salto recto y, arriba, siéntate en el aire, con las piernas estiradas al frente.','Portores: recogedlo en cuna, cada uno con una mano bajo sus muslos, cerca de las rodillas, y la otra en la cintura o justo debajo, y amortiguad doblando las piernas.'],
    requisitos:['[Lanzamiento a suelo](ban-salto) limpio.','Ágil: en cama elástica, salto a sentado con buena postura.'],
    errores:['Ágil: sentarse antes de llegar arriba: el lanzamiento se queda corto.','Portores: recoger con los brazos rígidos en vez de amortiguar con las piernas.','Portores: manos a distinta altura: el ágil cae torcido.'],
    seguridad:'Colchoneta y alguien de seguridad. Si el ágil pesa más o es más grande, los portores bajan más en el plié para lanzar con más fuerza, nunca tirando con la espalda.' },

  // Mortales, cascada y courbette: los dibujos van de lado, como en el manual,
  // para que se vea el giro. La plataforma vuelve a formarse arriba en el mortal
  // a plataforma y en la courbette, así que de ahí se sigue con otro lanzamiento.

  { id:'ban-mortal-suelo', nombre:'Mortal atrás a suelo', alias:'Back somersault dismount', italiano:'Salto indietro', otros:['Somersault dismount','Back tuck dismount'], aparato:'banquina', nivel:3, desde:['ban-plataforma','ban-ritmo','ban-vuelta-plataforma','ban-plataforma-alta','ban-mortal-plataforma','ban-courbette'], final:true, dinamico:true,
    pasos:['Desde la plataforma, el ágil de pie y con los brazos abajo.','Portores: plié todos a la vez, con el tronco recto. Ágil: flexiona un poco con ellos, sin echar la cadera atrás.','Portores: estirad las piernas y lanzad, soltando la plataforma arriba y con los brazos preparados. Ágil: empuja y lanza los brazos: salto recto hacia arriba, sin echarte atrás.','Ágil: en lo más alto, sube las rodillas al pecho y agárralas: el cuerpo gira hacia atrás.','Ágil: cuando veas el suelo, abre y cae de pie con las rodillas dobladas. Portores: recogedlo por la muñeca y el brazo, como en el lanzamiento a suelo.'],
    requisitos:['[Lanzamiento a suelo](ban-salto) limpio.','Ágil: [mortal atrás](acb-mortal-atras) agrupado seguro en cama elástica y en el suelo.'],
    progresion:['En cama elástica: salto recto con los brazos largos y, cuando sale siempre igual, mortal atrás agrupado sin perder altura.','Lanzamiento a suelo cada vez más alto, hasta que el ágil tenga tiempo de sobra arriba.','El mortal desde la plataforma con loncha (el cinturón con cuerdas), sujeta desde los lados.','Sin loncha, con alguien de seguridad.'],
    errores:['Ágil: echarse atrás al despegar en vez de saltar recto: el mortal sale bajo y se aleja de los portores.','Ágil: agrupar antes de llegar arriba: gira pronto y cae corto.','Portores: lanzar uno antes que el otro: el ágil sale torcido y gira de lado.','Portores: bajar los brazos mientras el ágil está en el aire.'],
    seguridad:'Antes, en cama elástica: el mortal tiene que salir siempre igual. Al principio, con loncha y colchoneta gruesa. Los portores tienen los brazos arriba y no pierden de vista al ágil desde que despega.' },

  { id:'ban-mortal-cuna', nombre:'Mortal a cuna', alias:'Somersault to cradle', italiano:'Somersault to cradle', aparato:'banquina', nivel:3, desde:['ban-plataforma','ban-ritmo','ban-vuelta-plataforma','ban-plataforma-alta','ban-mortal-plataforma','ban-courbette'], final:true, dinamico:true,
    pasos:['Desde la plataforma, el ágil de pie.','Portores: plié profundo, como para el lanzamiento a cuna. Ágil: flexiona con ellos.','Portores: lanzad y soltad la plataforma arriba. Ágil: salto recto, con los brazos arriba.','Ágil: en lo más alto, agrupa: el cuerpo gira hacia atrás.','Ágil: al acabar la vuelta, abre sentado, con las piernas estiradas al frente. Portores: recogedlo en cuna, con una mano bajo sus muslos y la otra en la cintura, y amortiguad doblando las piernas.'],
    requisitos:['[Lanzamiento a cuna](ban-cuna) limpio.','[Mortal atrás a suelo](ban-mortal-suelo).'],
    progresion:['En cama elástica: mortal atrás que acaba sentado.','Lanzamiento a cuna, con los portores recogiendo siempre a la misma altura.','El mortal con loncha y, luego, con alguien de seguridad.'],
    errores:['Ágil: abrir tarde: llega con los pies por delante, casi de pie, en vez de sentado.','Ágil: abrir pronto: cae de espaldas, con la cabeza baja.','Portores: recoger con los brazos rígidos en vez de amortiguar con las piernas.'],
    seguridad:'Colchoneta gruesa y alguien de seguridad. Los portores dan un paso hacia donde cae el ágil si hace falta, nunca se agachan tirando con la espalda.' },

  { id:'ban-mortal-plataforma', nombre:'Mortal atrás a plataforma', alias:'Somersault to platform', italiano:'Somersault to platform', otros:['Somersault to return to platform'], aparato:'banquina', nivel:3, desde:['ban-plataforma','ban-ritmo','ban-vuelta-plataforma','ban-plataforma-alta','ban-courbette'], dinamico:true,
    pasos:['Desde la plataforma, el ágil de pie y con los brazos abajo.','Portores: plié todos a la vez. Ágil: flexiona un poco con ellos.','Portores: lanzad sin soltar las manos y subid la plataforma por encima de la cabeza. Ágil: salto recto hacia arriba, sin echarte atrás: tienes que volver al mismo sitio.','Ágil: en lo más alto, agrupa: el cuerpo gira hacia atrás.','Ágil: abre y cae de pie en la plataforma, con el cuerpo tenso y las rodillas un poco dobladas. Portores: recogedlo con los brazos estirados arriba y amortiguad doblando las piernas.','Portores: bajad la plataforma a su sitio y estirad las piernas. El ágil queda de pie, listo para el siguiente lanzamiento.'],
    requisitos:['[Mortal atrás a suelo](ban-mortal-suelo) limpio.','[Ritmo de la plataforma](ban-ritmo): lanzar y recoger arriba sin perder el sitio.'],
    progresion:['Ritmo: los portores lanzan un poco y recogen al ágil en la plataforma, cada vez con los brazos más arriba.','En cama elástica: mortal atrás que cae en el mismo sitio del que salió.','El mortal con loncha.','Sin loncha, con alguien de seguridad.'],
    errores:['Ágil: echarse atrás: cae por detrás de la plataforma.','Ágil: caer blando: se dobla al llegar a la plataforma y los portores no lo pueden equilibrar.','Portores: separar las manos al subir: la plataforma se abre.'],
    seguridad:'Con loncha hasta que el ágil caiga siempre en el mismo sitio. Si no llega a la plataforma, los portores lo recogen como en el lanzamiento a suelo.' },

  { id:'ban-cascada', nombre:'Lanzamiento a pino', alias:'Cascade', italiano:'Cascade', aparato:'banquina', nivel:3, desde:['ban-plataforma','ban-ritmo','ban-vuelta-plataforma','ban-plataforma-alta','ban-mortal-plataforma','ban-courbette'], dinamico:true,
    pasos:['Desde la plataforma, el ágil de pie y con los brazos arriba.','Portores: plié todos a la vez. Ágil: flexiona un poco con ellos.','Portores: lanzad sin soltar las manos y subid la plataforma por encima de la cabeza. Ágil: salta, dobla la cadera y lleva las manos a la plataforma, con la cabeza entre los brazos.','Ágil: estira el cuerpo hasta el pino, con los brazos bloqueados. Portores: recibid el peso con los brazos arriba y amortiguad doblando las piernas.','Portores: estirad las piernas con la plataforma arriba. Ágil: aguanta el pino y deja que te equilibren ellos.'],
    requisitos:['Ágil: [pino](acb-pino) sólido, de 30 segundos, y pino en las manos de un portor.','[Lanzamiento a suelo](ban-salto) limpio.'],
    progresion:['El ágil, en pino en la plataforma, colocado con ayuda: los portores aprenden a equilibrarlo.','Lanzamiento bajo: el ágil salta poco y apoya las manos con la cadera aún doblada.','Lanzamiento entero, con alguien de seguridad.'],
    errores:['Ágil: doblar los brazos al recibir: la cabeza se hunde hacia la plataforma.','Ágil: pasarse del pino al llegar.','Portores: separar las manos al subir: la plataforma se abre.'],
    seguridad:'Colchonetas y alguien de seguridad atento a la caída hacia delante. Si el ágil se pasa, gira y cae de pie: nunca intenta salvar el pino arqueando la espalda.' },

  { id:'ban-courbette', nombre:'Courbette', alias:'Courbette', italiano:'Courbette', aparato:'banquina', nivel:3, desde:['ban-cascada'], dinamico:true,
    pasos:['Desde el lanzamiento a pino: el ágil en pino en la plataforma, por encima de la cabeza de los portores.','Portores: plié todos a la vez. Ágil: brazos bloqueados y cuerpo tenso.','Portores: lanzad y subid la plataforma por encima de la cabeza. Ágil: empuja con los hombros y baja las piernas de golpe, doblando la cadera.','Ágil: cae de pie en la plataforma. Portores: recogedlo con los brazos estirados arriba y amortiguad doblando las piernas.','Portores: bajad la plataforma a su sitio y estirad las piernas. El ágil queda de pie, listo para el siguiente lanzamiento.'],
    requisitos:['[Lanzamiento a pino](ban-cascada) limpio.','Ágil: [courbette en el suelo](acb-corveta) (del pino a de pie, bajando las piernas de golpe).'],
    progresion:['En el suelo: desde el pino, empujar con los hombros y caer de pie.','En la plataforma, sin lanzar: los portores solo acompañan la bajada de las piernas.','Con lanzamiento, cada vez más alto.'],
    errores:['Ágil: soltar el cuerpo antes de que lancen: pierde la fuerza del lanzamiento.','Ágil: bajar las piernas tarde: cae de rodillas o sentado.','Portores: lanzar con los brazos y no con las piernas.'],
    seguridad:'Colchonetas y alguien de seguridad. Si el ágil no llega a la plataforma, los portores lo recogen como en el lanzamiento a suelo.' },

  // Acrobacias de suelo. Las series se encadenan como en el tapiz: la rondada
  // entra a las figuras hacia atrás (flic flac, mortal atrás, arabian) y la
  // paloma, al mortal adelante. Los mortales cierran la serie.

  { id:'acb-voltereta-adelante', nombre:'Voltereta adelante', alias:'Forward roll', italiano:'Capovolta avanti', otros:['Voltereta hacia delante','Rol adelante','Front roll'], aparato:'acrobacias', nivel:1,
    pasos:['De pie, con los brazos estirados al frente, agáchate en cuclillas.','Apoya las manos en el suelo a la anchura de los hombros, un poco por delante de los pies.','Mete la barbilla en el pecho, empuja con las piernas y rueda apoyando la nuca y la espalda, nunca la cabeza.','Agárrate las espinillas al rodar, para seguir hecho una bola, y levántate sin apoyar las manos.'],
    requisitos:['Ponerte en cuclillas y levantarte sin manos.','Cuello sin molestias.'],
    errores:['Apoyar la coronilla en vez de la nuca: el peso va al cuello.','Soltar las rodillas a mitad: te quedas tumbado.','Apoyar las manos para levantarte.'],
    seguridad:'Siempre en colchoneta. La cabeza no carga peso: si te molesta el cuello, para.' },

  { id:'acb-voltereta-atras', nombre:'Voltereta atrás', alias:'Backward roll', italiano:'Capovolta indietro', otros:['Voltereta hacia atrás','Rol atrás','Back roll'], aparato:'acrobacias', nivel:1, inicio:true, desde:['acb-voltereta-adelante','acb-kip'],
    pasos:['De pie, de espaldas a la colchoneta, agáchate en cuclillas con la barbilla en el pecho.','Lleva las manos junto a las orejas, con las palmas hacia arriba y los dedos hacia los hombros.','Siéntate hacia atrás y rueda por la espalda, hecho una bola, hasta apoyar las manos detrás de la cabeza.','Empuja fuerte con las manos para quitar el peso del cuello, pasa las rodillas por encima de la cabeza y cae en cuclillas.'],
    requisitos:['[Voltereta adelante](acb-voltereta-adelante).','Rodar adelante y atrás tumbado y hecho una bola (la mecedora).'],
    errores:['No empujar con las manos: todo el peso va al cuello.','Abrir la bola a mitad y quedarte atascado sobre la espalda.','Pasar la cabeza de lado.'],
    seguridad:'Empieza en un plano inclinado (una cuña), para que ruedes solo. Si notas el peso en el cuello, para y trabaja el empuje de brazos.' },

  { id:'acb-puente', nombre:'Puente', alias:'Bridge', italiano:'Ponte', otros:['Backbend'], aparato:'acrobacias', nivel:1,
    pasos:['Túmbate boca arriba con las rodillas dobladas y los pies apoyados cerca del glúteo, a la anchura de la cadera.','Apoya las manos junto a las orejas, con los dedos hacia los hombros y los codos hacia el techo.','Empuja con las piernas y los brazos a la vez y sube la cadera hasta estirar los brazos.','Lleva los hombros por encima de las manos y mira al suelo. Para bajar, mete la barbilla y apoya la espalda despacio.'],
    requisitos:['Brazos estirados por encima de la cabeza, pegados a las orejas, sin arquear la espalda.','Espalda calentada (gato-vaca, cobra).'],
    errores:['Pies demasiado lejos: todo el arco va a la zona lumbar.','Rodillas que se abren hacia fuera.','Brazos doblados, con la cabeza apoyada en el suelo.'],
    seguridad:'Calienta bien la espalda y los hombros antes. Si notas pinchazos en la zona lumbar, para.' },

  { id:'acb-rueda-lateral', nombre:'Rueda lateral', alias:'Cartwheel', italiano:'Ruota', otros:['Rueda','Medialuna','Rueda de carro'], aparato:'acrobacias', nivel:1, inicio:true, desde:['acb-voltereta-atras'],
    pasos:['De pie, con los brazos arriba, da un paso largo de lado hacia donde vas a ir, doblando esa pierna.','Apoya en el suelo la mano de ese lado y lanza la otra pierna hacia arriba.','Apoya la otra mano en la misma línea y pasa por el pino con las piernas abiertas.','Baja una pierna cerca de la segunda mano, sobre la misma línea, mientras la primera mano se despega.','Empuja con la otra mano, baja la otra pierna y termina de pie con los brazos arriba.'],
    requisitos:['Pino con las piernas abiertas, contra la pared o un momento.','Aguantar el peso en las manos con los codos estirados.'],
    errores:['Doblar la cadera: las piernas pasan de lado en vez de por encima.','Manos y pies fuera de la línea.','Doblar los brazos.'] },

  { id:'acb-rondada', nombre:'Rondada', alias:'Round-off', italiano:'Rondata', otros:['Round off','Rondó'], aparato:'acrobacias', nivel:2, dinamico:true,
    pasos:['Coge carrerilla, da un saltito sobre una pierna y apóyate en zancada, con los brazos arriba.','Apoya las manos una tras otra, como en una rueda, girando un cuarto de vuelta: la segunda, de lado y un poco girada hacia dentro.','Junta las piernas arriba, en el pino, y sigue girando hasta quedar de espaldas a donde ibas.','Empuja el suelo con los hombros y lleva los pies juntos al suelo con un latigazo: caes de cara a donde empezaste, con los brazos arriba.'],
    requisitos:['[Rueda lateral](acb-rueda-lateral) recta.','[Pino](acb-pino) sólido.','Hombros fuertes para empujar el suelo.'],
    errores:['Juntar las piernas tarde: caes de lado o con los pies separados.','No empujar el suelo con los hombros: sales bajo y sin impulso.','Caer con el pecho hacia delante y encorvado.'],
    seguridad:'Es la entrada de casi todas las series hacia atrás. Hasta que no caigas con los pies juntos y el cuerpo recto, no encadenes nada detrás.' },

  { id:'acb-inversion-adelante', nombre:'Inversión adelante', alias:'Front walkover', italiano:'Rovesciata avanti', otros:['Pasada adelante','Walkover'], aparato:'acrobacias', nivel:2,
    pasos:['De pie, con los brazos arriba, da un paso al frente con una pierna.','Apoya las manos y lanza la pierna de atrás hacia arriba.','Pasa por el pino con las piernas abiertas y apoya en el suelo el pie de la pierna que subió primero, arqueando la espalda: quedas en puente, con la otra pierna arriba.','Empuja el suelo con las manos y sube el pecho hasta quedar de pie, con la otra pierna estirada al frente.'],
    requisitos:['[Puente](acb-puente) con los hombros encima de las manos.','Pino con las piernas abiertas.','Spagat o casi.'],
    errores:['Doblar los brazos al pasar por el pino.','Subir tirando de la cabeza en vez de empujar con el pecho y los brazos.','Doblar la pierna de apoyo.'],
    seguridad:'Las primeras veces, con alguien que te ayude con una mano en la espalda baja al subir del puente.' },

  { id:'acb-inversion-atras', nombre:'Inversión atrás', alias:'Back walkover', italiano:'Rovesciata indietro', otros:['Pasada atrás'], aparato:'acrobacias', nivel:2,
    pasos:['De pie, con los brazos arriba pegados a las orejas, sube una pierna estirada al frente.','Echa la cadera adelante y arquea la espalda hacia atrás, mirando las manos, hasta apoyarlas en el suelo.','Empuja con la pierna de apoyo, pasa por el pino con las piernas abiertas y apoya en el suelo el pie de la pierna que subió primero.','Empuja el suelo con las manos, baja la otra pierna por delante y sube el pecho hasta quedar de pie, con los brazos arriba.'],
    requisitos:['Bajar al [puente](acb-puente) desde de pie y volver a subir.','Spagat o casi.'],
    errores:['Doblar las rodillas y bajar sentado.','Echar la cabeza atrás antes que los brazos.','Hombros cerrados: todo el arco va a la zona lumbar.'],
    seguridad:'Las primeras veces, con alguien que te ayude con una mano en la espalda baja.' },

  { id:'acb-paloma', nombre:'Paloma', alias:'Front handspring', italiano:'Ribaltata avanti', otros:['Handspring','Ribaltata'], aparato:'acrobacias', nivel:2, dinamico:true,
    pasos:['Coge carrerilla, da el saltito de entrada y cae en zancada, con los brazos arriba pegados a las orejas.','Apoya las manos lejos, en línea con los brazos, y lanza la pierna de atrás hacia arriba.','Junta las piernas en el pino y empuja el suelo con los hombros para despegar las manos.','Vuela un momento con el cuerpo recto y cae con los dos pies a la vez, los brazos arriba y la cadera adelantada.'],
    requisitos:['[Pino](acb-pino) sólido.','[Puente](acb-puente).','Empujar el suelo con los hombros desde el pino ([saltitos de manos en el pino](ver-saltos)).'],
    errores:['Doblar los brazos al apoyar las manos.','Llevar los hombros por delante de las manos: no hay empuje.','Caer con las piernas separadas o sentado.'],
    seguridad:'Al principio, con alguien que te ayude bajo los hombros y la espalda, y cae en una colchoneta alta.' },

  { id:'acb-flic-flac', nombre:'Flic flac', alias:'Back handspring', italiano:'Flic-flac', otros:['Flic-flac','Flick-flack','Flick','BHS','Ribaltata indietro'], aparato:'acrobacias', nivel:2, inicio:true, desde:['acb-rondada','acb-corveta'], dinamico:true,
    pasos:['De pie, con los brazos arriba, bájalos hacia atrás y siéntate como en una silla: las rodillas encima de los pies y el peso atrás.','Lanza los brazos arriba y atrás y empuja con las piernas: salta hacia atrás, con el cuerpo arqueado, hasta las manos.','Al apoyar las manos, empuja el suelo con los hombros y lleva los pies juntos al suelo con un latigazo.','Cae de pie, con los brazos arriba y listo para encadenar.'],
    requisitos:['[Puente](acb-puente).','[Pino](acb-pino) sólido.','[Rondada](acb-rondada) con caída limpia, si lo haces detrás de ella.'],
    errores:['Dejarse caer hacia atrás sin saltar: el cuerpo no llega a las manos y apoyas la cabeza.','Sentarse demasiado, con las rodillas por delante de los pies.','Doblar los brazos al apoyar.'],
    seguridad:'Nunca solo al principio: con tu profe ayudándote en la espalda y los muslos, o sobre un rulo o una cuña. Si los brazos ceden, cae la cabeza.' },

  { id:'acb-mortal-atras', nombre:'Mortal atrás', alias:'Backflip', italiano:'Salto indietro', otros:['Back tuck','Mortal atrás agrupado','Salto indietro raccolto','Salto mortale all’indietro'], aparato:'acrobacias', nivel:3, inicio:true, desde:['acb-rondada','acb-flic-flac'], final:true, dinamico:true,
    pasos:['De pie, con los pies a la anchura de la cadera, baja los brazos y dobla las rodillas, sin echar la cadera atrás.','Lanza los brazos arriba y salta hacia arriba con todo el cuerpo estirado, no hacia atrás.','En lo más alto, sube las rodillas al pecho y agárralas: el cuerpo gira hacia atrás.','Cuando veas el suelo, abre y cae con los pies juntos y las rodillas dobladas.'],
    requisitos:['Saltar alto en vertical con los brazos arriba y el cuerpo recto.','[Flic flac](acb-flic-flac) o, como mínimo, [voltereta atrás](acb-voltereta-atras) y saltos agrupados en el trampolín.','Alguien que sepa hacerte la ayuda.'],
    errores:['Saltar hacia atrás en vez de hacia arriba: sale bajo y caes de cabeza.','Echar la cabeza atrás antes de despegar.','Abrir tarde y caer de rodillas o sentado.'],
    seguridad:'Solo con tu profe ayudándote (una mano en la espalda baja y otra en los muslos) y en colchoneta blanda, hasta que caigas siempre de pie. Mejor aprenderlo antes en el trampolín o en el foso.' },

  { id:'acb-mortal-adelante', nombre:'Mortal adelante', alias:'Front flip', italiano:'Salto avanti', otros:['Front tuck','Mortal adelante agrupado','Salto avanti raccolto'], aparato:'acrobacias', nivel:3, inicio:true, desde:['acb-paloma'], final:true, dinamico:true,
    pasos:['Coge carrerilla y da el saltito de entrada para caer con los dos pies juntos, con los brazos arriba.','Rebota en el suelo y salta hacia arriba con el cuerpo recto, sin echar el pecho adelante.','Arriba, lleva los brazos hacia abajo, mete la barbilla y agarra las rodillas contra el pecho.','Cuando veas el suelo, abre y cae con los pies juntos, las rodillas dobladas y el pecho alto.'],
    requisitos:['[Voltereta adelante](acb-voltereta-adelante).','Saltos agrupados en el trampolín.','[Paloma](acb-paloma), si lo haces detrás de ella.'],
    errores:['Tirarte hacia delante en vez de saltar hacia arriba: no te da la vuelta.','Abrir pronto y caer sentado.','Bajar la cabeza antes de despegar.'],
    seguridad:'Con tu profe ayudándote y en colchoneta blanda o en el foso. Si no completas el giro, mete la barbilla y rueda.' },

  { id:'acb-aerial', nombre:'Rueda sin manos', alias:'Aerial', italiano:'Ruota senza mani', otros:['Aerial','Mortal lateral','Side aerial'], aparato:'acrobacias', nivel:3, dinamico:true,
    pasos:['Coge carrerilla y cae en zancada, con la pierna de delante doblada y los brazos arriba.','Baja el pecho a la vez que lanzas la pierna de atrás hacia arriba con fuerza, y empuja el suelo con la de delante.','En el aire, gira de lado con las piernas abiertas y los brazos recogidos: las manos no tocan el suelo.','Cae primero sobre la pierna que lanzaste y luego sobre la otra, y sube el pecho.'],
    requisitos:['[Rueda lateral](acb-rueda-lateral) rápida y con una sola mano.','Spagat o casi.','Piernas fuertes para lanzar alto.'],
    errores:['Girar de lado sin subir la pierna de atrás: no hay altura.','Mirar al suelo y encogerte: caes encima.','Doblar la pierna de apoyo al despegar.'],
    seguridad:'Empieza con ruedas a una mano y luego con la mano solo rozando el suelo. Las primeras sin manos, en colchoneta y con tu profe ayudándote en la cadera.' },

  { id:'acb-webster', nombre:'Webster', alias:'Webster', italiano:'Webster', aparato:'acrobacias', nivel:3, dinamico:true,
    pasos:['Coge carrerilla y cae en zancada sobre la pierna de delante, con los brazos arriba.','Baja el pecho mientras lanzas la pierna de atrás hacia arriba con fuerza y empujas el suelo con la de delante.','Gira hacia delante en el aire con las piernas abiertas, sin poner las manos.','Cae sobre la pierna que lanzaste y sube el pecho; la otra baja después, por delante.'],
    requisitos:['[Inversión adelante](acb-inversion-adelante).','[Paloma](acb-paloma) o [mortal adelante](acb-mortal-adelante).','Spagat o casi.'],
    errores:['No lanzar la pierna: sin ella no hay giro.','Subir el pecho tarde y caer hacia delante.','Caer con la pierna de apoyo estirada.'],
    seguridad:'Aprende antes la inversión adelante a una mano y luego sin manos, con ayuda. Siempre en colchoneta blanda y, al principio, con tu profe al lado.' },

  { id:'acb-arabian', nombre:'Arabian', alias:'Arabian', italiano:'Arabian', otros:['Arabian tuck'], aparato:'acrobacias', nivel:3, inicio:true, desde:['acb-rondada','acb-flic-flac'], final:true, dinamico:true,
    pasos:['De pie, baja los brazos y dobla las rodillas, como para un mortal atrás.','Salta hacia arriba y hacia atrás y, nada más despegar, gira media vuelta: quedas de cara a donde vas.','Agrupa, metiendo la barbilla y subiendo las rodillas al pecho: terminas el giro como en un mortal adelante.','Abre y cae con los pies juntos y las rodillas dobladas, de cara a donde has saltado.'],
    requisitos:['[Mortal atrás](acb-mortal-atras) y [mortal adelante](acb-mortal-adelante) seguros.','Saltos con media vuelta en el trampolín.'],
    errores:['Girar antes de despegar: sale torcido.','Saltar demasiado hacia atrás y quedarte sin altura para el mortal.','Abrir tarde.'],
    seguridad:'Solo cuando tengas los dos mortales seguros. Apréndelo en el trampolín o en el foso, y con tu profe.' },


  // Del libro de Paulinetti: pasos del suelo al pino y del pino a los pies.
  { id:'acb-atras-pino', nombre:'Voltereta atrás a pino', alias:'Back extension roll', italiano:'Capovolta indietro alla verticale', otros:['Quinta','Back roll to handstand','Voltereta atrás con paso por el pino'], aparato:'acrobacias', nivel:2, desde:['acb-voltereta-atras'],
    pasos:['De pie, agáchate en cuclillas con la barbilla en el pecho y las manos junto a las orejas, con las palmas hacia arriba.','Siéntate y rueda hacia atrás hasta los hombros, con las piernas en carpa, y apoya las manos junto a la cabeza.','Cuando el peso llegue a los hombros, abre la cadera hacia el techo y empuja fuerte el suelo: la cabeza se despega.','Estira los brazos hasta el pino, con los hombros empujando. Baja una pierna y luego la otra, o las dos en carpa.'],
    requisitos:['[Voltereta atrás](acb-voltereta-atras) empujando con las manos.','[Pino](acb-pino), 10 segundos.'],
    progresion:['Voltereta atrás terminando en cuclillas y, luego, con las piernas estiradas.','Desde la vela: baja los pies un palmo, lánzalos al techo y empuja, con alguien que te ayude por las piernas.','En un plano inclinado (una cuña).','Desde tumbado boca arriba, con las manos junto a las caderas: sube las piernas estiradas hasta los hombros, cambia las manos junto a la cabeza y empuja (en inglés, fish tail).','Desde de pie, primero con los brazos doblados al apoyar y luego casi estirados.'],
    errores:['Lanzar las piernas hacia atrás en vez de hacia el techo: te pasas.','Empujar tarde, con los pies ya por encima de la cabeza.','No empujar con los brazos: el peso se queda en el cuello.','Sacar la cabeza antes de que esté despegada.'],
    seguridad:'En colchoneta y, al principio, con tu profe ayudándote por las piernas. Si notas el peso en el cuello, vuelve a la voltereta atrás y trabaja el empuje.' },

  { id:'acb-corveta', nombre:'Corveta', alias:'Snap-down', italiano:'Courbette', otros:['Courbette','Mule kick','Donkey kick','Patada de mula'], aparato:'acrobacias', nivel:2, dinamico:true, desde:['acb-atras-pino','acb-salto-pino'],
    pasos:['En el pino, deja que las piernas se vayan un poco hacia la espalda, con las rodillas algo dobladas y el pecho abierto.','Latigazo: lleva los pies de golpe por encima de la cabeza y hacia el suelo, estirando las rodillas, mientras los hombros empujan.','Despega las manos antes de que lleguen los pies: el cuerpo vuela un momento en hueco.','Cae con los dos pies juntos, las rodillas un poco dobladas, el pecho alto y los brazos arriba.'],
    requisitos:['[Pino](acb-pino), 10 segundos.','Aguantar el hueco (hollow) y el arco (superman), 20 segundos.'],
    progresion:['En plancha con los pies en un plinto bajo, pasa de arco a hueco empujando con los hombros.','Desde el pino, con las manos en un plinto bajo o en dos colchonetas, para tener más tiempo.','En el suelo, una sola.','Seguidas: de los pies vuelve a saltar a las manos y otra vez a los pies, con ritmo. Al principio, saliendo de un solo pie.','Encadenada con el flic flac.'],
    errores:['Doblar la cadera y bajar los pies sin empujar: caes con el pecho en las rodillas.','Doblar los codos en el latigazo.','Caer con los pies lejos de las manos: métete los pies debajo.'],
    seguridad:'En colchoneta y con las muñecas calientes. Al caer, dobla las rodillas.' },

  { id:'acb-salto-pino', nombre:'Salto a pino', alias:'Dive to handstand', otros:['Jump to handstand'], aparato:'acrobacias', nivel:3, dinamico:true,
    pasos:['De pie, dobla un poco las rodillas y lleva los brazos atrás.','Salta un poco hacia delante mientras los brazos dibujan un círculo hacia el suelo: los pies suben y las manos bajan a la vez.','Apoya las manos cerca de donde estaban los pies. Los codos se doblan un poco, para amortiguar.','Estira los brazos y frena arriba, en el pino.'],
    requisitos:['[Pino](acb-pino), 20 segundos.','Subida al pino desde cuclillas, con un saltito y sin pasarte.'],
    progresion:['Lanzando un solo pie: así las manos llegan más suaves.','Con los dos pies, desde cuclillas.','Con los dos pies, desde casi de pie.','Seguidas con la corveta: de los pies a las manos y de las manos a los pies.','Con medio giro en el aire antes de apoyar las manos, cuando el recto sea seguro.'],
    errores:['Saltar lejos: las manos frenan y los hombros se hunden. Arriba, no hacia delante.','Llegar con los codos bloqueados: el golpe va a las muñecas.','Llegar con los pies bajos: cae todo el peso de golpe.'],
    seguridad:'En colchoneta y con tu profe las primeras veces. Si los codos no aguantan el frenazo, vuelve a lanzar un solo pie.' },

  { id:'acb-kip', nombre:'Kip', alias:'Kip-up', italiano:'Kippe', otros:['Nip-up','Kick-up'], aparato:'acrobacias', nivel:2, dinamico:true,
    pasos:['Tumbado boca arriba, sube las piernas estiradas hacia el techo.','Rueda hasta los hombros, con los pies por encima de la cara, y apoya las manos junto a las orejas.','Da una patada hacia arriba y hacia delante, abriendo la cadera de golpe, a la vez que empujas con las manos: vuelas arqueado.','Mete los pies debajo del cuerpo y cae en cuclillas, con los brazos al frente. Sube.'],
    requisitos:['[Puente](acb-puente).','[Voltereta adelante](acb-voltereta-adelante) y [atrás](acb-voltereta-atras).'],
    progresion:['Rueda de tumbado a los hombros y vuelve, buscando el ritmo.','La patada, hasta el puente.','Desde una colchoneta alta, cayendo en el suelo: más altura y más tiempo.','En el suelo, cayendo en cuclillas.','Cayendo cada vez más de pie y, después, sin las manos.'],
    errores:['Dar la patada hacia delante y no hacia arriba: no hay altura.','Patada antes de que el peso esté en los hombros.','No empujar con las manos.','Dejar los pies lejos: caes sentado.'],
    seguridad:'En colchoneta. Empuja con las manos para no cargar el cuello; si lo notas, vuelve a la patada hasta el puente.' },

  // Verticales: equilibrios sobre las manos. El pino, que ya estaba en
  // acrobacias, conserva su `id` con `acb-`. Las formas (abierto, agrupado, a
  // una mano) se encadenan sin bajar del pino.

  { id:'ver-pared', nombre:'Pino de cara a la pared', alias:'Chest-to-wall handstand', italiano:'Verticale al muro', otros:['Pino en la pared','Wall handstand','Verticale al muro frontale'], aparato:'verticales', nivel:1,
    pasos:['En plancha, con los pies junto a la pared y las manos a la anchura de los hombros.','Sube los pies por la pared hasta que la cadera quede encima de los hombros, con el cuerpo en L.','Acerca las manos a la pared, una y otra, mientras subes los pies.','Quédate con el pecho hacia la pared y las manos a un palmo de ella, hasta que la frente casi la roce y las puntas de los pies la toquen: cuerpo recto, hombros empujando el suelo y mirada entre las manos. Para bajar, aleja las manos y baja los pies por la pared.'],
    requisitos:['Plancha con los brazos estirados, 30 segundos.','Muñecas calientes y sin dolor al cargar peso.'],
    progresion:['Con los pies en un plinto: desde la plancha, camina con las manos hacia el plinto hasta que la espalda y los brazos queden en vertical, y sube una pierna a la vertical y luego la otra.','Con los pies en la pared, en L.','De cara a la pared, con las manos cada vez más cerca de ella.'],
    errores:['Manos lejos de la pared: el cuerpo se queda en plátano.','Hombros hundidos o codos doblados.','Sacar la cabeza para mirar la pared: se arquea la espalda.'],
    seguridad:'Antes de subir del todo, practica la salida: gira una mano y baja los pies de lado, como en una rueda.' },

  { id:'acb-pino', nombre:'Pino', alias:'Handstand', italiano:'Verticale', otros:['Vertical','Parada de manos'], aparato:'verticales', nivel:1,
    pasos:['De pie, con los brazos arriba pegados a las orejas, da un paso al frente.','Baja las manos al suelo a la anchura de los hombros, con los índices paralelos y los dedos un poco doblados, y lanza la pierna de atrás hacia arriba.','Junta las piernas arriba: cuerpo recto, hombros justo encima del centro de las manos y empujando el suelo, abdomen y glúteo apretados, mirada entre las manos.','Para bajar, baja una pierna hasta apoyar el pie cerca de las manos, con la otra todavía arriba.','Empuja el suelo con las manos y sube a la zancada, con los brazos arriba.'],
    requisitos:['Plancha con los brazos estirados, 30 segundos.','[Pino de cara a la pared](ver-pared), 30 segundos.'],
    progresion:['Pino de espaldas a la pared: entra con la patada y apoya los talones.','Pino de cara a la pared, con las manos cada vez más cerca de ella.','Con la pared detrás, despega los talones y busca el equilibrio sin tocarla.','Pino agarrado, con alguien que te coloque las piernas (en Portes).','Desde cuclillas, con un saltito, a un pino con las piernas dobladas: la espalda, recta como en el pino de cabeza.','Al principio, deja que las rodillas se doblen y los pies cuelguen: es más fácil que con las piernas rectas y te pasas menos.','Libre: 5, 10 y 30 segundos.'],
    errores:['Doblar los brazos o hundir los hombros.','Arquear la espalda en forma de plátano en vez de apretar el abdomen.','Paso demasiado largo: llegas balanceándote y los hombros no se colocan. Para el pino, mejor un paso corto, que deja los hombros en su sitio en cuanto apoyas las manos; el largo es para las acrobacias (paloma, flic flac).','Alargar los brazos para apoyar lejos: deja caer las manos a unos 35 cm del pie de delante, sin buscar el suelo.','Todo el peso en la base de la mano: repártelo por la mano entera, con los dedos bien abiertos, y corrige con ellos.'],
    seguridad:'Aprende a salir si te pasas: gira una mano y baja de lado, como en una rueda, o, en colchoneta, mete la barbilla y rueda.' },

  { id:'ver-cuervo', nombre:'Cuervo', alias:'Crow pose', italiano:'Corvo', otros:['Grulla','Kakasana','Bakasana','Crow'], aparato:'verticales', nivel:1,
    pasos:['En cuclillas, apoya las manos en el suelo delante de los pies, a la anchura de los hombros y con los dedos abiertos.','Dobla los codos hacia atrás y apoya las rodillas en la parte de atrás de los brazos, cerca de las axilas.','Lleva el peso hacia delante, mirando al suelo por delante de las manos, hasta que los pies se despeguen solos.','Junta los pies y acércalos a los glúteos, con el abdomen activo, y aguanta.'],
    requisitos:['Plancha con los brazos estirados, 30 segundos.','Cuclillas con los talones en el suelo o casi.'],
    progresion:['Con las rodillas en los brazos y las puntas de los pies en el suelo, pasando el peso a las manos poco a poco.','Tocando el suelo con las puntas cada vez menos, hasta notar el equilibrio.','Con los pies despegados y cerca de los glúteos, 20 segundos.','Con los brazos casi estirados.','De ahí, al pino (Subida desde cuervo).'],
    errores:['Mirarte los pies: el peso se va atrás y no despegas.','Abrir los codos hacia fuera: las rodillas resbalan.','Saltar para despegar en vez de llevar el peso adelante.'],
    seguridad:'Pon un cojín o una colchoneta delante de las manos: si te vas hacia delante, apoyas ahí la frente.' },

  { id:'ver-cabeza', nombre:'Pino de cabeza', alias:'Tripod headstand', italiano:'Verticale sulla testa', otros:['Trípode','Headstand','Sirsasana'], aparato:'verticales', nivel:1, inicio:true, desde:['ver-cuervo'],
    pasos:['De rodillas, apoya las manos en el suelo a la anchura de los hombros y la parte alta de la cabeza por delante de ellas: cabeza y manos forman un triángulo con los tres lados iguales, con los codos encima de las muñecas.','Estira las piernas y camina con los pies hacia la cara hasta que la cadera quede encima de la cabeza.','Recoge las piernas y despega los pies del suelo, sin saltar: los muslos hacia el pecho y las espinillas en vertical.','Estira las piernas hacia el techo, juntas. Reparte el peso entre la cabeza y las manos.'],
    requisitos:['Cuello sin molestias.','Abdomen para recoger las rodillas sin dar impulso.'],
    errores:['Cabeza y manos en línea en vez de en triángulo: te caes de lado.','Todo el peso en la cabeza: empuja también con las manos.','Subir de un salto.','Arquear la espalda al estirar las piernas: la espalda y la cadera, en línea, como tumbado con las piernas arriba.'],
    seguridad:'Si te pasas, mete la barbilla y rueda en voltereta. Si tienes molestias de cuello o de cervicales, no la hagas.',
    progresion:['Con la cadera encima de la cabeza y los pies en el suelo, aguantando.','Con las rodillas apoyadas en los codos.','Con las piernas recogidas arriba.','Con las piernas estiradas.','Variantes: con los brazos abiertos o apoyando el dorso de las manos, y la subida y la bajada en carpa (Pino de cabeza en carpa).'] },

  { id:'ver-cabeza-carpa', nombre:'Pino de cabeza en carpa', alias:'Pike headstand', italiano:'Pike headstand', otros:['Pike up to headstand','Subida en carpa al pino de cabeza'], aparato:'verticales', nivel:2,
    pasos:['De pie con las piernas estiradas, apoya las manos y la cabeza en el suelo en triángulo, con los codos encima de las muñecas.','Camina con los pies hacia la cara hasta que la cadera quede encima de la cabeza.','Despega los pies con las piernas juntas y estiradas, sin saltar, y súbelas despacio con la cadera quieta.','Sigue hasta tener las piernas en vertical. Para bajar, haz el mismo camino al revés, en carpa, hasta tocar el suelo con los pies.'],
    requisitos:['[Pino de cabeza](ver-cabeza), 30 segundos.','Tronco a las rodillas con las piernas juntas y estiradas.'],
    errores:['Saltar para despegar: la cadera tiene que estar encima de la cabeza antes de subir las piernas.','Doblar las rodillas.','Echar la cadera hacia atrás al subir las piernas: te pasas.'],
    seguridad:'Si te pasas, mete la barbilla y rueda en voltereta. Si tienes molestias de cuello o de cervicales, no la hagas.',
    progresion:['Bajada en carpa desde el pino de cabeza, despacio.','Subida con las piernas abiertas.','Subida con las piernas juntas.'] },

  { id:'ver-escuadra', nombre:'Escuadra', alias:'L-sit', italiano:'Squadra', otros:['L-sit','Escuadra en el suelo'], aparato:'verticales', nivel:2,
    pasos:['Sentada con las piernas estiradas y juntas, apoya las manos en el suelo junto a la cadera, con los dedos hacia delante.','Empuja el suelo con los brazos estirados y baja los hombros, lejos de las orejas: la cadera se despega.','Aprieta el abdomen y los muslos y levanta las piernas estiradas hasta la horizontal.'],
    requisitos:['Sentada con las piernas estiradas, llegar a los pies con la espalda recta.','Despegar la cadera del suelo con las piernas dobladas, 15 segundos.'],
    errores:['Hombros encogidos hacia las orejas.','Rodillas dobladas o piernas por debajo de la horizontal.','Codos doblados.'],
    seguridad:'Carga mucho las muñecas: caliéntalas bien. Si los talones rozan el suelo, apoya las manos en dos bloques.',
    progresion:['Con las rodillas dobladas, recogidas al pecho.','Una pierna estirada y la otra doblada, alternando.','En dos bloques o en paralelas bajas, que dejan sitio a los talones.','Las dos piernas estiradas.'] },

  { id:'ver-abierto', nombre:'Pino abierto', alias:'Straddle handstand', italiano:'Verticale divaricata', otros:['Pino en straddle','Straddle'], aparato:'verticales', nivel:2, desde:desdePino('ver-abierto','ver-agrupado','ver-carpa'),
    pasos:['Desde el pino, con el cuerpo recto y los hombros empujando el suelo.','Abre las dos piernas hacia los lados a la vez, despacio y estiradas.','Aguanta con la cadera encima de los hombros y la espalda recta, corrigiendo con los dedos. Para cerrar, junta las piernas por el mismo camino.'],
    requisitos:['[Pino](acb-pino) estable, 15 segundos.','Piernas abiertas a los lados a 90° o más.'],
    errores:['Arquear la espalda al abrir.','Abrir una pierna antes que la otra.','Doblar las rodillas.'],
    seguridad:'Si te pasas, sal girando una mano, como en una rueda.' },

  { id:'ver-agrupado', nombre:'Pino agrupado', alias:'Tuck handstand', italiano:'Verticale raccolta', otros:['Tuck'], aparato:'verticales', nivel:2, desde:desdePino('ver-agrupado','ver-abierto','ver-carpa'),
    pasos:['Desde el pino, con el cuerpo recto.','Dobla las rodillas y bájalas despacio hacia el pecho, con los talones hacia los glúteos.','Aguanta con la cadera encima de las manos, empujando el suelo y corrigiendo con los dedos. Para salir, vuelve a estirar las piernas hacia el techo.'],
    requisitos:['[Pino](acb-pino) estable, 15 segundos.'],
    errores:['Dejar caer la cadera: el cuerpo se va hacia atrás.','Abrir las rodillas.','Hundir los hombros.'],
    seguridad:'Si te pasas, sal girando una mano o mete la barbilla y rueda en colchoneta.' },

  { id:'ver-antebrazos', nombre:'Pino de antebrazos', alias:'Forearm stand', italiano:'Verticale sugli avambracci', otros:['Pino de codos','Pincha mayurasana','Forearm handstand'], aparato:'verticales', nivel:2,
    pasos:['De rodillas, apoya los antebrazos en el suelo, paralelos y a la anchura de los hombros, con las palmas hacia abajo.','Estira las piernas y camina con los pies hacia los codos hasta que la cadera quede alta, encima de los hombros.','Lanza una pierna hacia arriba y síguela con la otra, sin impulso de más.','Junta las piernas arriba: cuerpo recto, hombros encima de los codos y mirada al suelo entre las manos.'],
    requisitos:['Plancha de antebrazos, 30 segundos.','[Pino de cabeza](ver-cabeza) estable: el de antebrazos es el paso de tres apoyos a dos.','Brazos estirados por encima de la cabeza, pegados a las orejas, sin arquear la espalda.'],
    errores:['Codos que se abren hacia fuera.','Hombros que se hunden: empuja el suelo con los antebrazos.','Espalda arqueada en plátano.'],
    seguridad:'Las primeras veces, con la pared detrás para no pasarte. Sin pared, si te pasas, gira y baja de lado.' },

  { id:'ver-subida-fuerza', nombre:'Subida en fuerza', alias:'Straddle press', italiano:'Verticale di forza', otros:['Press','Press to handstand','Pino en fuerza'], aparato:'verticales', nivel:3,
    pasos:['De pie con las piernas abiertas, dóblate hacia delante y apoya las manos en el suelo entre los pies, a la anchura de los hombros.','Lleva los hombros por delante de las manos y carga el peso en ellas hasta que los pies se despeguen solos.','Sube la cadera hasta encima de los hombros, con las piernas abiertas y estiradas, sin impulso.','Con la cadera arriba, vuelve a llevar los hombros encima de las manos y junta las piernas.'],
    requisitos:['[Pino](acb-pino) estable, 30 segundos.','Sentada con las piernas abiertas, levantarlas del suelo.','Tronco al suelo con las piernas abiertas, o casi.'],
    errores:['Saltar en vez de dejar que los pies se despeguen solos.','Doblar los brazos.','Dejar los hombros encima de las manos: la cadera no sube.'],
    seguridad:'Practícala con la pared detrás o con alguien que te ayude por la cadera. Si te pasas, sal girando una mano.',
    progresion:['Sentada con las piernas abiertas, levantarlas del suelo con las manos por delante (compresión).','Desde de rodillas, con las manos en el suelo: sube la cadera hasta el pino abriendo las piernas, al principio con un pequeño impulso.','Media subida: de pie con las piernas abiertas, lleva los pies hacia las manos con el cuerpo lo más cerrado posible y vuelve despacio.','Con los pies en un escalón o un plinto, más altos que las manos.','Bajada a escuadra entre dos plintos: desde el pino, baja despacio con las piernas abiertas hasta la horizontal. Y la media subida desde ahí, hasta que los pies pasen por encima de las manos.','Con ayuda: alguien sentado en una silla o un plinto te guía la cadera hacia arriba.','Con la pared detrás, para no pasarte.'] },

  { id:'ver-una-mano', nombre:'Pino a una mano', alias:'One arm handstand', italiano:'Verticale a un braccio', otros:['Pino a un brazo','OAHS'], aparato:'verticales', nivel:3, desde:['ver-abierto'],
    pasos:['Desde el pino abierto, con las piernas bien abiertas.','Lleva el peso a una mano desplazando la cadera y los hombros hacia ese lado, sin girar el cuerpo.','Cuando casi no cargues la otra mano, despégala poco a poco, dejando antes solo las yemas, y ábrela hacia el lado hasta la altura del hombro: te ayuda a equilibrar. Para volver, apóyala y vuelve al centro.'],
    requisitos:['[Pino](acb-pino), 60 segundos.','[Pino abierto](ver-abierto), 60 segundos.'],
    errores:['Girar la cadera hacia el lado de la mano libre.','Subir o inclinar el hombro de la mano de apoyo: al pasar el peso, el hombro se queda quieto y solo se mueve el codo de la otra mano.','Mover deprisa el brazo libre: el giro te desequilibra. Llévalo despacio.','Cerrar las piernas antes de estar estable.','Cargar la base de la mano: el peso va en la parte de delante de la palma, junto al índice, y los dedos quedan libres para equilibrar.','Dejar caer el hombro de apoyo: estírate hacia arriba, con el brazo firme.'],
    seguridad:'Carga mucho la muñeca y el hombro: tiempos cortos y alterna lados. Si pierdes el equilibrio, apoya la otra mano o gira y baja de lado.',
    progresion:['En el pino, mueve las piernas (abrir, cerrar, en tijera) y gira la cadera, para notar mejor el cuerpo.','En plancha, pasa parte del peso de una mano a otra sin mover los hombros.','En pino abierto, lleva el peso de una mano a otra sin despegar ninguna.','Con una mano en el suelo y la otra en un bloque o un cajón unos 30 cm más alto: carga la de abajo todo lo que puedas y ve dejando la otra solo en las yemas.','Con tres bloques bajo una mano, que vas quitando con un toque de dedos.','Equilibrio en los dedos: inclina la cadera hacia un lado, despega la mano libre y equilibra solo con sus yemas.','Con una cuerda tensa a la altura de los pies en vez de la pared: no te frena si te pasas, y si un pie la toca y el otro no, el cuerpo está girado.','Rueda contra la pared, pasando por el pino a una mano al subir y al bajar.','Libre, con las piernas abiertas.'] },

  // De aquí al final, figuras del capítulo 6 del manual de la FEDEC
  // («Handstand»): las subidas agrupada y en carpa, el cocodrilo, el pino
  // mexicano y los saltos.

  { id:'ver-subida-agrupada', nombre:'Subida agrupada', alias:'Tuck press', italiano:'Tuck press', otros:['Press agrupado','Tuck up to handstand'], aparato:'verticales', nivel:2,
    pasos:['En cuclillas, apoya las manos en el suelo delante de los pies, a la anchura de los hombros, con los índices paralelos y los dedos un poco doblados.','Lleva los hombros por delante de las manos, con los brazos estirados, hasta que los pies se despeguen solos.','Sube la cadera hasta encima de los hombros con las rodillas pegadas al pecho y la espalda recta.','Con la cadera arriba, vuelve a llevar los hombros encima de las manos y estira las piernas hacia el techo.'],
    requisitos:['[Pino](acb-pino) estable, 15 segundos.','[Cuervo](ver-cuervo), 15 segundos.'],
    progresion:['Desde de rodillas, con las manos en el suelo: sube la cadera agrupada hasta el pino, al principio con un pequeño impulso.','Desde cuclillas, con un saltito: usa las piernas todo lo que puedas para no cansarte, y llega a un pino con las piernas dobladas y la espalda recta.','Con los pies en un escalón, más altos que las manos.','Medias subidas: agrupada y con los pies en el aire, empuja un poco hacia arriba y vuelve a bajar sin apoyarlos. Cada vez un poco más alto, hasta llegar al pino.','Sin salto: los pies se despegan solos.'],
    errores:['Saltar con fuerza: la cadera se pasa y la espalda se arquea.','Dejar los hombros encima de las manos: la cadera no sube.','Abrir las rodillas o estirar las piernas antes de que la cadera esté arriba.'],
    seguridad:'Practícala con la pared detrás, a un palmo, o con alguien que te ayude por la cadera. Si te pasas, sal girando una mano.' },

  { id:'ver-subida-carpa', nombre:'Subida en carpa', alias:'Pike press', italiano:'Pike press', otros:['Press en carpa','Pike press to handstand'], aparato:'verticales', nivel:3,
    pasos:['De pie con los pies juntos, dóblate hacia delante con las piernas estiradas y apoya las manos en el suelo, a la anchura de los hombros y tan cerca de los pies como te dejen los brazos estirados.','Lleva los hombros por delante de las manos hasta que los pies se despeguen solos, con las piernas juntas y estiradas.','Sube la cadera hasta encima de los hombros, con el cuerpo muy cerrado y los pies cerca de las manos.','Con la cadera arriba, vuelve a llevar los hombros encima de las manos y sube las piernas juntas hasta el pino.'],
    requisitos:['[Subida en fuerza](ver-subida-fuerza) (con las piernas abiertas) limpia.','Tronco a las rodillas con las piernas juntas y estiradas.'],
    progresion:['Media subida: de pie, con las manos en el suelo, lleva los pies hacia las manos con el cuerpo lo más cerrado posible y vuelve despacio.','Bajada en carpa desde el pino, despacio, hasta tocar el suelo con los pies.','Con los pies en un plinto, más altos que las manos.','Despega los pies un palmo, con las piernas rectas, y aguanta ahí unos segundos, con las manos giradas hacia fuera para que no sufran las muñecas.','Desde el suelo, con la pared detrás.'],
    errores:['Doblar las rodillas para despegar.','Saltar en vez de llevar los hombros adelante.','Abrir el cuerpo antes de que la cadera esté encima de los hombros: los pies vuelven al suelo.'],
    seguridad:'Pide mucha flexibilidad de isquios: si no llegas al suelo con las palmas y las piernas estiradas, trabaja antes la subida con las piernas abiertas. Si te pasas, sal girando una mano.' },

  { id:'ver-cocodrilo', nombre:'Cocodrilo', alias:'Crocodile', italiano:'Coccodrillo', otros:['Elbow lever','One arm elbow lever'], aparato:'verticales', nivel:2,
    pasos:['En plancha, con las manos a la anchura de la cadera y los dedos un poco hacia fuera, dobla los codos y clávalos a los lados del ombligo.','Inclínate hacia delante sobre los codos, mirando al suelo por delante de las manos, hasta que los pies se despeguen: el cuerpo, recto y en horizontal.','Lleva el peso a un brazo, con los dedos de esa mano hacia fuera: gira un poco el cuerpo hacia ese lado y clava el codo justo por dentro del hueso de la cadera.','Despega la otra mano y estírala al frente, con el codo un poco doblado: ayuda a equilibrar las piernas. Empuja el suelo con la mano de apoyo y aprieta el glúteo y la lumbar del otro lado para no perder la horizontal.'],
    requisitos:['Plancha con los brazos estirados, 30 segundos.','[Cuervo](ver-cuervo), 15 segundos.'],
    progresion:['Con los pies en el suelo, en la postura del cocodrilo, para notar dónde van los codos y los hombros.','Con las dos manos y los pies despegados.','Con una mano, y tu profe sujetándote por la cintura y bajo la pierna, o cogiéndote la mano libre.','Con una mano casi sin peso: la otra se queda en el suelo, a un palmo del hombro, hasta que notes el equilibrio en el brazo de apoyo.','En un plinto: las manos como para el pino y el cuerpo gira 90° hasta el cocodrilo.','Girando en el sitio, con la mano en una base giratoria baja: mira hacia el lado al que giras.'],
    errores:['Codos que se abren hacia fuera: resbalan de la cintura.','Hombro de apoyo hundido: empuja el suelo con la mano para subirlo.','Cadera que cae o piernas que bajan: aprieta glúteo y lumbar.','Cabeza baja: va a la altura de los pies, con la espalda un poco arqueada.'],
    seguridad:'Pon un cojín delante de la cara: si te vas hacia delante, apoyas la frente. Carga mucho la muñeca: caliéntala bien y empieza con tiempos cortos.' },

  { id:'ver-mexicano', nombre:'Pino mexicano', alias:'Mexican handstand', italiano:'Mexican handstand', otros:['Mexicana'], aparato:'verticales', nivel:3, desde:desdePino('ver-mexicano'),
    pasos:['Desde el pino, con los hombros empujando el suelo.','Abre los hombros llevándolos por delante de las manos y arquea la espalda: los pies bajan por detrás, hacia la cabeza.','Aguanta con la mirada al frente y el equilibrio en los dedos.','Vuelve al pino por el mismo camino: lleva los hombros encima de las manos mientras los pies suben.'],
    requisitos:['[Pino](acb-pino), 30 segundos.','[Puente](acb-puente) con los brazos estirados y los hombros encima de las manos.'],
    progresion:['De espaldas a la pared: deja que los pies bajen por ella y aleja las manos de la pared poco a poco, cada vez un poco más. Equilibra con los dedos de los pies.','Con tu profe detrás, que te sujeta y te lleva hacia la forma mientras empujas los hombros hacia atrás y los pies van hacia delante.','Libre, volviendo siempre al pino.'],
    errores:['Doblar los codos al abrir los hombros.','Bajar los pies de golpe: sin control, no hay vuelta.','Olvidarse de la vuelta: lo más importante es volver al pino.'],
    seguridad:'Necesita mucha flexibilidad de espalda y de hombros: caliéntalos bien. Empieza en la pared y aumenta el arco poco a poco; si te pasas, baja los pies al suelo como en una inversión atrás.' },

  { id:'ver-saltos', nombre:'Saltos en pino', alias:'Handstand hops', italiano:'Handstand hops', otros:['Hops','Saltitos en pino'], aparato:'verticales', nivel:3, dinamico:true, desde:desdePino('ver-saltos'),
    pasos:['Desde el pino, déjate ir un poco hacia el lado de la espalda, sin doblar el cuerpo.','Hunde los hombros hacia el suelo y dobla un poco las piernas.','Empuja de golpe: sube los hombros a la vez que estiras las piernas, y las manos se despegan del suelo.','Cae con las manos un poco más allá, ya en el pino, y repite.'],
    requisitos:['[Pino libre](acb-pino), 30 segundos.','[Caminar con las manos](ver-caminar) en el pino.'],
    progresion:['Saltos con las dos manos hacia el lado de la espalda, de uno en uno.','Saltos seguidos, en línea recta.','Saltos de lado, y de una mano a la otra.','A una mano: primero arrastrando la mano en vez de saltar, en zigzag para no girar sin querer; luego girando en un círculo grande, hacia el lado de la espalda, que se va cerrando hasta girar en el sitio.'],
    errores:['Saltar solo con los brazos: el salto sale de hundir y subir los hombros.','Piernas quietas: deja caer los pies desde las rodillas y súbelos de golpe, que tiran de ti hacia arriba.','Doblar la cadera al despegar: el cuerpo, recto y apretado.','Saltar hacia el lado de la tripa: se empieza siempre hacia la espalda.'],
    seguridad:'Sobre colchoneta fina y con las muñecas bien calientes. Si pierdes el pino, baja de lado girando una mano.' },

  // De aquí al final, figuras del libro de Paulinetti (1931): las formas y los
  // paseos en pino, las subidas y las bajadas, la planche y el paso de cocodrilo.

  { id:'ver-caminar', nombre:'Caminar en pino', alias:'Handstand walk', italiano:'Camminata in verticale', otros:['Andar con las manos','Caminar con las manos','Walking on hands'], aparato:'verticales', nivel:2, desde:desdePino('ver-caminar'),
    pasos:['Desde el pino, deja que el cuerpo entero se vaya un poco hacia los dedos, sin doblarte.','Justo antes de caer, pasa el peso a un brazo, estirado y con el hombro empujando, y pon la otra mano un paso corto por delante.','Pasa el peso a esa mano y adelanta la otra: los brazos van como dos zancos y el movimiento sale de los hombros.','Para cuando quieras: junta las manos y empuja con los dedos hasta volver a la vertical.'],
    requisitos:['[Pino](acb-pino), 10 segundos, o [de cara a la pared](ver-pared), 45 segundos.','Saber salir del pino girando una mano.'],
    progresion:['De cara a la pared: pasa el peso de una mano a la otra y despega un poco la que queda libre.','En la pared, camina de lado con las manos.','Dos o tres pasos hacia delante, y baja con control.','Hacia delante, hacia atrás, de lado y en círculo.'],
    errores:['Dar pasos largos: el cuerpo se balancea y se pierde la línea.','Doblar los codos: con las manos un poco giradas hacia fuera es más fácil tenerlos estirados.','Mover las manos antes de pasar el peso.','Separar las piernas o arquear la espalda para compensar.'],
    seguridad:'Con sitio libre delante y a los lados. Si te pasas, gira una mano y baja de lado, como en una rueda.' },

  { id:'ver-tijera', nombre:'Tijeras en pino', alias:'Handstand scissors', otros:['Scissors','Scissors handstand'], aparato:'verticales', nivel:2, desde:desdePino('ver-tijera','ver-abierto'),
    pasos:['Desde el pino, con los hombros empujando el suelo.','Separa las piernas, una hacia delante y otra hacia atrás, las dos igual de lejos y con las rodillas estiradas.','Cámbialas cruzándolas por el centro, en tijera: despacio al principio y cada vez más rápido.','Para de golpe con las piernas juntas, rectas y quietas.'],
    requisitos:['[Pino](acb-pino), 15 segundos.','[Pino abierto](ver-abierto), 10 segundos.'],
    progresion:['Con la pared detrás, despacio, abriendo poco.','Libre, parando en cada apertura.','Seguidas, cada vez más rápido.','Mientras caminas en pino.','Con la cabeza metida entre los brazos.'],
    errores:['Abrir solo la pierna de delante: el cuerpo se va hacia ese lado.','Girar la cadera al abrir: queda mirando al frente.','Doblar las rodillas.','Hundir los hombros mientras miras las piernas.'],
    seguridad:'Si pierdes el equilibrio con las piernas abiertas, baja la de delante al suelo, como al salir de una patada a pino.' },

  { id:'ver-carpa', nombre:'Pino en carpa', alias:'Pike handstand', otros:['Jack-knife handstand'], aparato:'verticales', nivel:2, desde:desdePino('ver-carpa','ver-agrupado','ver-abierto'),
    pasos:['Desde el pino, estira bien los brazos y empuja el suelo.','Baja las piernas juntas y estiradas hasta la horizontal; la cadera se va un poco hacia el lado de la espalda, para compensar el peso.','Si tienes flexibilidad, cierra más: los pies bajan hacia la cara y los hombros se adelantan un poco. Aguanta a un palmo del suelo.','Vuelve a subir las piernas por el mismo camino hasta el pino.'],
    requisitos:['[Pino](acb-pino), 20 segundos.','[Pino agrupado](ver-agrupado), 10 segundos.','De pie y con las piernas estiradas, palmas en el suelo.'],
    progresion:['De cara a la pared, en L, con los pies apoyados y la cadera encima de las manos.','En L, despega un pie y luego el otro.','Desde el pino libre, baja a la L y vuelve.','Cada día un poco más cerrado, hasta parar los pies cerca del suelo: es la base de la subida en carpa y de la planche.'],
    errores:['Dejar la cadera quieta al bajar las piernas: el peso te tira hacia los pies.','Doblar los brazos o las rodillas.','Hundir los hombros.','Bajar las piernas de golpe.'],
    seguridad:'Si caes hacia los pies, apóyalos: estás cerca del suelo. Calienta bien los isquios y las muñecas.' },

  { id:'ver-cabeza-dentro', nombre:'Pino con la cabeza dentro', alias:'Head-in handstand', aparato:'verticales', nivel:2, desde:desdePino('ver-cabeza-dentro'),
    pasos:['Desde el pino, mirando al suelo entre las manos.','Crece: empuja el suelo con los hombros hacia las orejas y, a la vez, mete la cabeza entre los brazos. La espalda y la cadera se alisan.','Sigue hasta llevar la barbilla hacia el pecho, con la mirada en los pies, las puntas estiradas y el cuerpo en línea recta.'],
    requisitos:['[Pino](acb-pino), 30 segundos.','Brazos por encima de la cabeza, pegados a las orejas, sin arquear la espalda.'],
    progresion:['De cara a la pared, con los pies apoyados: mete y saca la cabeza sin mover el resto.','En la pared, con la cabeza dentro, despega un pie y luego el otro.','Libre, metiendo la cabeza poco a poco.','Con la cabeza dentro, abre las piernas y bájalas a la altura de la cadera.'],
    errores:['Meter la cabeza de golpe: sin mirar el suelo, el equilibrio cambia. Equilibra con los dedos, notando dónde está el peso.','Hundir los hombros al mirar los pies.','Doblar la cadera en vez de alisar la espalda.'],
    seguridad:'Se pierde la referencia del suelo: empieza siempre en la pared. Antes de salir, vuelve a mirar las manos.' },

  { id:'ver-dedos', nombre:'Pino en los dedos', alias:'Fingertip handstand', otros:['Pino en las yemas','Finger handstand'], aparato:'verticales', nivel:3,
    pasos:['En cuclillas, abre mucho los dedos y apoya solo las yemas, un poco doblados, con la palma en alto y las manos giradas hacia fuera.','Estira los brazos, pasa el peso a los diez dedos y lanza una pierna hacia arriba, sin que bajen las palmas.','Junta las piernas arriba y aguanta con el peso repartido entre todos los dedos.'],
    requisitos:['[Pino](acb-pino), 30 segundos.','Plancha sobre las yemas, 30 segundos.','Dedos y muñecas sin molestias.'],
    progresion:['Plancha sobre las yemas, con las rodillas en el suelo y luego sin ellas.','Pies en un plinto y manos en las yemas, pasando el peso poco a poco.','Pino en las yemas de cara a la pared.','Libre. Y, mucho más adelante, unos pasos.'],
    errores:['Doblar las puntas de los dedos hacia atrás: van firmes, en garra.','Los dedos al frente y el pulgar atrás: casi todo el peso cae en los pulgares. Gira las manos hacia fuera.','Apoyarlos sin mirar: cada vez que lo hagas, coloca bien los dedos antes de cargar.'],
    seguridad:'Los dedos se fortalecen mucho más despacio que los músculos: pocos segundos, pocas veces y con días de descanso. Si duele una articulación, para.' },

  { id:'ver-subida-cuervo', nombre:'Subida desde cuervo', alias:'Crow to handstand', otros:['Crow press','Press desde cuervo'], aparato:'verticales', nivel:2, inicio:true, desde:['ver-cuervo'],
    pasos:['En cuervo, con las rodillas apoyadas en los brazos, los pies cerca de los glúteos y la mirada por delante de las manos.','Lleva los hombros un poco más adelante y sube la cadera hasta que las rodillas se despeguen de los brazos.','Sigue hasta tener la cadera encima de los hombros, con las rodillas recogidas y los codos todavía doblados y cerrados.','Estira a la vez los brazos y las piernas hacia el techo, hasta el pino.'],
    requisitos:['[Cuervo](ver-cuervo), 20 segundos.','[Pino](acb-pino), 15 segundos.','Flexiones con los codos pegados al cuerpo.'],
    progresion:['Cuervo, tocando el suelo con las puntas cada vez menos.','Del cuervo, sube solo un poco la cadera y vuelve a apoyar las rodillas.','Con la pared delante de ti, para apoyar los pies al estirarte.','Libre, despacio.'],
    errores:['Subir los pies antes que la cadera: el peso se va atrás.','Abrir los codos.','Saltar de los brazos en vez de llevar el peso adelante.','Estirar las piernas antes de que la cadera esté encima de los hombros.'],
    seguridad:'Las primeras veces, con un cojín delante de la cabeza. Si te pasas al estirarte, gira una mano y baja de lado.' },

  { id:'ver-subida-sentada', nombre:'Subida desde escuadra abierta', alias:'Stalder press', otros:['Straddle L to handstand','Straddle press desde sentado','Press desde sentado'], aparato:'verticales', nivel:3, inicio:true, desde:['ver-escuadra'],
    pasos:['Sentada, abre las piernas todo lo que puedas y apoya las manos delante, entre ellas, con los brazos estirados y el pecho alto.','Empuja el suelo y baja los hombros: se despegan la cadera y las piernas, en escuadra abierta.','Lleva los hombros por delante de las manos y sube la cadera por detrás, con las piernas pegadas a los brazos.','Con la cadera encima de los hombros, abre las piernas hacia los lados, estiradas y con las puntas largas.','Junta las piernas arriba, a la vez que los hombros vuelven encima de las manos.'],
    requisitos:['[Subida en fuerza](ver-subida-fuerza) limpia.','[Escuadra](ver-escuadra), 15 segundos.','Sentada con las piernas abiertas, tronco al suelo o casi.'],
    progresion:['Sentada con las piernas abiertas, despega solo los talones, con las manos delante.','Escuadra abierta, 10 segundos, en el suelo o en paralelas bajas.','Desde el pino, baja despacio con las piernas abiertas hasta la escuadra abierta.','En dos bloques o en paralelas bajas, que dejan sitio a la cadera.','En el suelo.'],
    errores:['Doblar los brazos al pasar la cadera.','Rozar el suelo con los pies.','Dejar los hombros encima de las manos: la cadera no sube.','Cerrar las piernas antes de tiempo.'],
    seguridad:'Pide mucha compresión y carga las muñecas: caliéntalas, y los aductores también. Si te pasas arriba, sal girando una mano.' },

  { id:'ver-flexion', nombre:'Flexión en pino', alias:'Handstand push-up', italiano:'Handstand push-up', otros:['HSPU','Flexiones en pino'], aparato:'verticales', nivel:3, desde:desdePino('ver-flexion'),
    pasos:['Desde el pino, con el cuerpo apretado.','Dobla los codos hacia atrás, pegados al cuerpo, y baja despacio llevando los hombros por delante de las manos; los pies se van un poco al otro lado, para compensar.','Sigue hasta rozar el suelo con la cabeza o la barbilla: manos y cabeza forman un triángulo.','Empuja el suelo hasta estirar los brazos, con los hombros otra vez encima de las manos.'],
    requisitos:['[Pino](acb-pino), 30 segundos.','Diez flexiones en carpa, con los pies en alto.'],
    progresion:['Flexiones en carpa, con los pies en un plinto.','De cara a la pared, bajando solo un poco; cada día un poco más.','Bajada lenta en la pared hasta el suelo.','Libre, con las rodillas dobladas, para que las piernas cuelguen y pesen menos.','Libre, con las piernas estiradas.'],
    errores:['Abrir los codos hacia los lados.','Bajar la cabeza en línea con las manos: va por delante.','Arquear mucho la espalda para empujar.','Dejarte caer en vez de frenar.'],
    seguridad:'Pon una colchoneta fina o un cojín donde va la cabeza y no dejes que frene ella el peso. Para cuando aún te quede una repetición.' },

  { id:'ver-tigre', nombre:'De antebrazos a pino', alias:'Tiger bend', italiano:'Tiger bend', otros:['Subida desde antebrazos','Forearm stand to handstand'], aparato:'verticales', nivel:3, desde:['ver-antebrazos'],
    pasos:['En el pino de antebrazos, con los codos cerrados y la mirada entre las manos.','Lleva los hombros hacia delante, hacia las manos, hasta que todo el peso esté en ellas y los codos se despeguen.','Empuja el suelo y ve estirando los codos, con los hombros un poco por delante de las manos.','Termina de estirar los brazos y vuelve a poner los hombros encima de las manos.'],
    requisitos:['[Pino de antebrazos](ver-antebrazos), 30 segundos.','Tres [flexiones en pino](ver-flexion) en la pared.'],
    progresion:['Baja del pino a los antebrazos en la pared, lo más despacio que puedas.','En el suelo, de plancha de antebrazos a plancha con los brazos estirados, los dos codos a la vez.','La subida en la pared, con las rodillas dobladas.','Libre: baja, aguanta unos segundos y sube.'],
    errores:['Empujar sin llevar antes el peso a las manos: los codos no se despegan.','Subir un brazo antes que el otro.','Abrir los codos.'],
    seguridad:'Carga mucho los codos y las muñecas: pocas repeticiones y con buen calentamiento. Primero domina la bajada.' },

  { id:'ver-pecho', nombre:'Bajada al pecho', alias:'Handstand to chest roll', otros:['Chest roll'], aparato:'verticales', nivel:2, desde:desdePino('ver-pecho','ver-abierto'), final:true,
    pasos:['Desde el pino, con las manos un poco más giradas hacia fuera.','Adelanta el pecho y dobla los codos despacio, con la espalda arqueada y la cabeza atrás, mirando al frente.','Apoya el pecho en el suelo entre las manos y deja que el cuerpo ruede por él.','Detrás del pecho van la tripa, los muslos y, por último, los pies: acabas tumbado boca abajo.'],
    requisitos:['[Pino](acb-pino), 15 segundos.','Flexiones con los codos pegados al cuerpo.','Cobra sin molestias en la espalda.'],
    progresion:['Boca abajo, con las manos junto al pecho, balancéate adelante y atrás sobre el pecho y la tripa, arqueado.','Con alguien que te sujete por los tobillos y te guíe toda la bajada.','Solo, con las rodillas dobladas.','Con las piernas estiradas.','Al revés: desde tumbado, o desde de rodillas, rueda hacia delante sobre el pecho, lanza las piernas y empuja hasta el pino.'],
    errores:['Meter la barbilla: es lo primero que toca. La cabeza va siempre atrás.','Llegar con la espalda recta: el pecho golpea en vez de rodar.','Doblar los codos de golpe.'],
    seguridad:'En colchoneta. Si no frenas la bajada con los brazos, no la hagas sin ayuda. Evítala si tienes molestias de cuello o de lumbares.' },

  { id:'ver-plancha', nombre:'Planche', alias:'Planche', italiano:'Planche', otros:['Plancha a dos manos','Full planche','Orizzontale in appoggio'], aparato:'verticales', nivel:3, inicio:true, desde:['ver-cocodrilo','ver-cuervo'],
    pasos:['En plancha con los brazos estirados y las manos giradas hacia fuera, empuja el suelo y lleva los hombros muy por delante de las manos.','Sigue hasta que los pies se despeguen y recoge las rodillas hacia el pecho, con la cadera a la altura de los hombros: planche agrupada.','Sin bajar la cadera, estira las piernas hacia los lados: planche abierta.','Lleva los hombros aún más adelante y junta las piernas: el cuerpo, recto y en horizontal.'],
    requisitos:['[Cocodrilo](ver-cocodrilo), 20 segundos, y [cuervo](ver-cuervo) con los brazos estirados.','[Subida agrupada](ver-subida-agrupada).','Plancha con los hombros por delante de las manos, 30 segundos.'],
    progresion:['Plancha inclinada, con los hombros cada vez más adelante.','Cuervo con los brazos estirados.','Agrupada, primero con la espalda redonda y luego plana.','Desde el pino, baja despacio con las rodillas dobladas, para que las piernas pesen menos, y estíralas poco a poco.','Con una pierna estirada, y luego con las dos abiertas.','Con las piernas juntas.','En paralelas bajas al principio: descansan las muñecas.'],
    errores:['Doblar los codos.','Cadera más alta que los hombros, o espalda hundida.','Juntar los omóplatos: empuja el suelo para separarlos.','Pasar a la forma siguiente antes de aguantar 10 segundos la anterior.'],
    seguridad:'Lleva años, y carga mucho los codos, los hombros y las muñecas. Tiempos cortos, dos o tres días por semana, y para si te duele la parte de dentro del codo. La versión a un brazo, que Paulinetti hacía en sus números, es cosa de muy poca gente.' },

  { id:'ver-bajada-cocodrilo', nombre:'Del pino al cocodrilo', alias:'Handstand to crocodile', otros:['Handstand to elbow lever'], aparato:'verticales', nivel:3, desde:desdePino('ver-bajada-cocodrilo'),
    pasos:['Desde el pino, carga casi todo el peso en la mano que te va a sostener, con los dedos hacia fuera.','Dobla los codos y baja despacio con el cuerpo recto, girando los pies hacia ese lado.','Clava el codo justo por dentro del hueso de la cadera, no más adentro, y dobla un poco el cuerpo de lado sobre él: quedas en horizontal.','Despega la otra mano y estírala al frente, con el codo un poco doblado. La cabeza, alta y a la altura de los pies.'],
    requisitos:['[Cocodrilo](ver-cocodrilo) a una mano, 10 segundos.','[Bajada al pecho](ver-pecho) con control.','[Pino](acb-pino), 20 segundos.'],
    progresion:['Desde un plinto: los pies en alto y las manos en el suelo, baja al cocodrilo girando el cuerpo.','Con alguien que te lleve los tobillos.','Hasta el cocodrilo con las dos manos.','Hasta el cocodrilo a una mano, y a los dos lados.','De vuelta: del cocodrilo, empuja hasta el pino.'],
    errores:['Meter el codo demasiado hacia el ombligo: el cuerpo no queda plano.','Bajar en línea recta, sin girar: el codo no encuentra la cadera.','Dejarte caer sobre el codo.'],
    seguridad:'El codo contra la cadera o las costillas puede hacer daño si caes de golpe: baja lento y con un cojín delante de la cara.' },

  { id:'ver-paso-cocodrilo', nombre:'Paso de cocodrilo', alias:'Alligator walk', aparato:'verticales', nivel:3, desde:['ver-cocodrilo','ver-bajada-cocodrilo'],
    pasos:['En el cocodrilo a un brazo, dobla las rodillas, ábrelas y junta las plantas de los pies, como una rana. La otra mano, en el suelo.','Pasa el peso al otro brazo: el codo se clava por dentro de la otra cadera y las piernas se balancean un poco hacia ese lado.','Con la mano que queda libre, da un paso corto hacia delante.','Pasa el peso a esa mano y adelanta la otra. Coge ritmo, balanceándote de un lado a otro.'],
    requisitos:['[Cocodrilo](ver-cocodrilo) a una mano, 10 segundos por lado.'],
    progresion:['Cambia de un brazo al otro sin avanzar.','Dos o tres pasos, parando en cada lado.','Seguidos y con ritmo.','Girando en el sitio, con la mano en una base giratoria baja.'],
    errores:['Pasos largos: el codo no llega debajo de la cadera.','Bajar las piernas: van paralelas al suelo.','Adelantar la mano antes de haber pasado el peso.'],
    seguridad:'Calienta bien las muñecas y trabaja igual los dos lados. Despeja el suelo por delante.' },

  // Rueda Cyr. Los pasos y los dibujos giran hacia la izquierda (visto desde
  // arriba, al revés que las agujas del reloj); para el otro lado, se cambian
  // la derecha y la izquierda. Las que no salen de otra son entradas.

  { id:'cyr-entrada', nombre:'Entrada de patín', alias:'Skate start', otros:['Comienzo del patín'], aparato:'cyr', nivel:1,
    pasos:['De pie detrás de la rueda, agárrala con los brazos en alto, a unos 45°. La rueda va casi vertical: no la inclines mucho.','Pon el pie derecho en la rueda, justo donde toca el suelo.','Con el pie izquierdo, empuja el suelo, como en un patinete, para que la rueda gire como una peonza.','Sube ese pie a la rueda, un poco separado del otro, y deja que el giro te lleve antes de hacer nada más.'],
    requisitos:['Una rueda de tu talla: tu altura más 13-15 cm.','Mantener el cuerpo tenso, con los brazos por encima de la cabeza.'],
    progresion:['Con tu profe sujetando la rueda: de pie dentro, te lleva despacio de un lado a otro y gira contigo.','Un empujón y un giro en el sitio, con los dos pies juntos en la rueda.','Con el segundo pie algo separado, lista para el vals.'],
    errores:['Empezar con la rueda muy inclinada: se cae antes de coger velocidad.','Meterte dentro de la rueda: quédate detrás, con la rueda siempre delante de ti.','Mirar los pies: la mirada va lejos y por delante del giro.'],
    seguridad:'Antes de empezar, comprueba que las uniones de la rueda están apretadas, que el suelo está limpio y no resbala demasiado, y que no hay nadie ni nada alrededor. Si te caes, no sueltes la rueda del todo: una mano en ella para que no salga rodando hacia nadie.' },

  { id:'cyr-entrada-detras', nombre:'Entrada por detrás', alias:'Back entrance', aparato:'cyr', nivel:1,
    pasos:['Haz girar la rueda sola y colócate de espaldas a ella, en el centro de su giro.','Lleva los brazos atrás y arriba y cógela cuando pasa por detrás de ti.','Pon un pie atrás, en la rueda, donde toca el suelo. Ayuda con los brazos a que siga girando.','Sube el otro pie y sigue en vals.'],
    requisitos:['[Entrada de patín](cyr-entrada).','[Vals](cyr-vals) seguro.'],
    progresion:['Haz girar la rueda sola y estudia su ritmo: cuánto tarda en volver.','Entra con los brazos y un pie, da media vuelta y sal.','Los dos pies a la vez: cuélgate con los brazos doblados y la cabeza delante de la rueda, y apóyalos.'],
    errores:['Entrar a destiempo: espera a que la rueda llegue a ti, no vayas a buscarla.','Frenarla al cogerla: acompáñala con los brazos.'],
    seguridad:'La rueda suelta pega fuerte. Practica con ella despacio y sin nadie cerca.' },

  { id:'cyr-vals', nombre:'Vals', alias:'Waltz', italiano:'Waltz', otros:['Paso básico','Basic step','Valse','Passo base'], aparato:'cyr', nivel:1, desde:['cyr-entrada','cyr-entrada-detras','cyr-rueda-circulo','cyr-cambio','cyr-caminar',...CYR_SPIN],
    pasos:['Pies en la rueda, separados como la cadera y con los talones levantados; brazos casi estirados y la rueda un poco inclinada hacia delante. Tú, en vertical y siempre detrás de ella.','Media vuelta adelante: el peso va al pie derecho, que empuja la rueda contra el suelo. La rueda se inclina hacia delante.','Media vuelta atrás: el peso pasa al pie izquierdo y la rueda se inclina hacia atrás. No tires de ella para evitarlo: deja que pase.','Vuelve al derecho y repite, siempre al mismo ritmo, como un metrónomo. Las piernas se doblan y se estiran, y los brazos acompañan: uno empuja y el otro tira.'],
    requisitos:['[Entrada de patín](cyr-entrada).'],
    progresion:['Sin girar, con tu profe sujetando la rueda: pasa el peso de un pie al otro y nota cómo se inclina.','Con los pies juntos, en un círculo pequeño.','Con los pies separados, cada vez más amplio.','Con el recorrido que elijas: un círculo pequeño, uno grande (más ritmo y los pies más separados) y en línea recta, mirando siempre hacia donde vas.','Hacia el otro lado.'],
    errores:['Meterte dentro de la rueda: va delante del cuerpo.','Rodillas o codos bloqueados: la rueda te lleva a ti en vez de llevarla tú.','Empujar más con un pie que con el otro: el círculo se desplaza.','Mirar al suelo: la mirada se adelanta al giro.'],
    seguridad:'Deja sitio: con el vals amplio, la rueda barre un círculo mucho más grande que tú. Ropa ajustada y que no llegue al suelo, para que la rueda no la pise.' },

  { id:'cyr-vals-pies-juntos', nombre:'Vals con los pies juntos', alias:'Waltz with feet together', otros:['Pies juntos'], aparato:'cyr', nivel:1, desde:desdeVals('cyr-vals-pies-juntos'),
    pasos:['Haz un vals pequeño, con poca inclinación.','En la media vuelta adelante, con el peso en el pie derecho, trae el izquierdo a su lado.','Ahora la rueda se mueve con las rodillas y los brazos: dobla al pasar por atrás…','…y estira al volver adelante, sin perder el ritmo.'],
    requisitos:['[Vals](cyr-vals) seguro.'],
    errores:['Parar las rodillas: con los pies juntos son ellas las que mantienen el giro.','Sacar la cadera de la línea del cuerpo.'] },

  { id:'cyr-vals-un-brazo', nombre:'Vals a un brazo', alias:'Waltz with one arm', otros:['Basic step with one arm'], aparato:'cyr', nivel:1, desde:desdeVals('cyr-vals-un-brazo'),
    pasos:['Vals estable.','En la media vuelta adelante, lleva la mano izquierda hacia lo alto de la rueda y fija ese hombro.','Suelta la derecha y abre el brazo a un lado.','Sigue con las piernas: son ellas las que llevan el vals. Vuelve a coger la rueda cuando pase por delante de la mano.'],
    requisitos:['[Vals](cyr-vals) seguro, hacia los dos lados.'],
    progresion:['Suelta la mano solo media vuelta.','Una vuelta entera.','Con el otro brazo, y luego con los brazos cruzados o en otros agarres: palmas hacia ti, hacia fuera o cubital (la mano girada del todo hacia dentro).'],
    errores:['Dejar flojo el hombro del brazo que se queda: la rueda se va.','Agarrar con la mano a un lado en vez de cerca de lo alto.'] },

  { id:'cyr-vals-cruzado', nombre:'Vals cruzando las piernas', alias:'Waltz with crossed legs', otros:['Basic step with crossed legs'], aparato:'cyr', nivel:2, desde:desdeVals('cyr-vals-cruzado'),
    pasos:['Vals con los pies juntos.','En la media vuelta adelante, lleva el pie izquierdo al centro.','En la transición, cruza la pierna derecha por detrás y pásale el peso: llega la media vuelta atrás.','En la siguiente, cruza la izquierda por detrás y pásale el peso, y así, alternando.'],
    requisitos:['[Vals con los pies juntos](cyr-vals-pies-juntos).'],
    progresion:['Quieta, con un pie delante del otro, sin alternar.','Alternando hacia atrás.','Alternando hacia delante y, luego, mezclando los dos.'],
    errores:['Cruzar sin cambiar el peso: el pie tiene que cargar en cuanto llega.','Mirar los pies.'] },

  { id:'cyr-developpe', nombre:'Développé', alias:'Développé', italiano:'Développé', otros:['One leg développé'], aparato:'cyr', nivel:1, desde:desdeVals('cyr-developpe'),
    pasos:['Vals estable.','En la media vuelta atrás, levanta el pie derecho y sube la rodilla.','En la media vuelta adelante, estira esa pierna por dentro de la rueda, hacia donde gira, mientras la de apoyo y los brazos la empujan adelante. Repite: cada développé da velocidad.','Cuando tengas velocidad, los dos pies en la rueda y arriba: centrada.'],
    requisitos:['[Vals](cyr-vals) seguro.','Equilibrio sobre un pie, de puntillas.'],
    progresion:['Vals con una pierna delante, baja y quieta.','Un développé pequeño en cada vuelta.','Más amplio: cuanto más lejos llega la pierna, más cambia el ritmo.','Con la otra pierna, que sale en la media vuelta contraria y gira más la cadera.'],
    errores:['Lanzar la pierna a un lado en vez de seguir la dirección de la rueda.','Doblar la pierna de apoyo al estirar la otra.'] },

  { id:'cyr-flores', nombre:'Coger flores', alias:'Flower picker', otros:['Picking flowers'], aparato:'cyr', nivel:2, desde:desdeVals('cyr-flores'),
    pasos:['Vals con las piernas abiertas.','En la media vuelta adelante, baja la mano derecha por la rueda.','Gira el tronco, dobla la pierna derecha y deja que la mano izquierda resbale hasta el suelo, hacia ese pie, como si cogieras una flor.','En la media vuelta atrás, estira todo el cuerpo hacia atrás y gira el tronco al otro lado: eso te levanta.'],
    requisitos:['[Vals](cyr-vals) amplio y lento.','Sentadilla lateral profunda cómoda.'],
    progresion:['Baja solo a media altura, sin tocar el suelo.','Toca el suelo con la mano.','Con la otra mano: cambia el lado hacia el que doblas.'],
    errores:['Bajar con la espalda y las piernas estiradas: baja doblando la pierna.','Llegar tarde abajo: la bajada es en la media vuelta adelante y la subida, en la de atrás.'],
    seguridad:'La mano pasa muy cerca de donde la rueda toca el suelo: dedos estirados y nunca debajo de ella.' },

  { id:'cyr-bandera', nombre:'Bandera', alias:'Flag', italiano:'Bandiera', aparato:'cyr', nivel:2, desde:desdeVals('cyr-bandera','cyr-vals-un-brazo'),
    pasos:['Vals con las piernas abiertas.','En la media vuelta adelante, girando sobre el pie derecho y sin salir de debajo de la rueda, suelta a la vez la mano y el pie izquierdos y recógelos.','En la media vuelta atrás, estira la pierna, gira el tronco y abre el brazo por detrás de la rueda: cuelgas solo de la mano y el pie derechos.','Trae la mano y el pie a la rueda y sigue el vals.'],
    requisitos:['[Vals a un brazo](cyr-vals-un-brazo).','Vals sobre una pierna.'],
    progresion:['Suelta solo el pie.','Suelta solo la mano.','Los dos a la vez, pero sin abrirte.','La bandera entera. Luego, hacia el otro lado.'],
    errores:['Soltar primero la mano y luego el pie: van a la vez.','Colgarte del brazo con el hombro flojo.','Abrirte antes de que llegue la media vuelta atrás.'] },

  { id:'cyr-spin', nombre:'Centrado', alias:'Spin', italiano:'Spinning', otros:['Centrar','Center spin','Centreing','Centrage'], aparato:'cyr', nivel:1, desde:[...desdeVals('cyr-spin'),'cyr-spin-perfil'],
    pasos:['Vals amplio, para coger velocidad.','Pasa el peso de un pie al otro con más empuje, sin dejar que el círculo crezca.','Sube a puntillas con las piernas estiradas: tú y la rueda os enderezáis a la vez y entras un poco en ella.','Aguanta con el cuerpo tenso: ya no hay adelante ni atrás, la rueda gira sobre un punto. Para salir, vuelve a inclinarla y sigue el vals.'],
    requisitos:['[Vals](cyr-vals) seguro, con velocidad.'],
    progresion:['Vals cada vez más pequeño hasta que casi no se mueva del sitio.','Centrar dos vueltas y volver al vals.','Aguantar hasta que se frene.','Centrar desde el développé, que da más velocidad.'],
    errores:['Subir antes de tener velocidad.','Doblar la cadera o las rodillas: la rueda vuelve a inclinarse.','Entrar mucho en la rueda: se va hacia atrás.'] },

  { id:'cyr-spin-perfil', nombre:'Centrado de perfil', alias:'Spin in profile position', otros:['Centreing in a profile position'], aparato:'cyr', nivel:1, desde:desdeSpin('cyr-spin-perfil'),
    pasos:['Centra de frente.','Gira los pies, la cadera y los hombros un cuarto de vuelta, sin salir de la rueda: un pie delante y el otro detrás, y una mano delante y la otra por encima de la cabeza.','Para cambiar, lleva la mano libre detrás de la otra, en lo alto de la rueda.','Aguanta el giro con el cuerpo en vertical, dentro de la rueda.'],
    requisitos:['[Centrado de frente](cyr-spin).'],
    progresion:['Vals con los pies y la cadera de lado.','También los hombros: vals de perfil.','Centrar desde el vals de perfil.','Con una mano delante, inclina la rueda a un lado, tráela otra vez encima de la cabeza y cambia de mano y de lado.'],
    errores:['Girar solo los hombros: los pies y la cadera van también.','Sacar la cadera fuera de la rueda.'] },

  { id:'cyr-media-vuelta', nombre:'Media vuelta', alias:'Half turn', otros:['Órbita','Orbit','Basic half turn'], aparato:'cyr', nivel:1, desde:desdeSpin('cyr-media-vuelta'),
    pasos:['Centra.','Lleva la mano derecha a lo alto de la rueda, encima de la cabeza.','Suelta la izquierda: la rueda sigue girando y tú te quedas mirando al mismo sitio, sobre el pie derecho. Las piernas se cruzan un momento.','Coge la rueda con la izquierda por el otro lado y trae el pie izquierdo junto al otro.','Recoloca la mano de arriba, que ha quedado con la palma hacia ti, y sigue girando. Puedes encadenar varias.'],
    requisitos:['[Centrado de frente](cyr-spin).'],
    progresion:['En parado, con la rueda sujeta: aprende dónde va cada mano.','Una media vuelta y vuelta a centrar.','Varias seguidas.','Empezando con la mano izquierda en agarre cubital, para no tener que recolocarla después.'],
    errores:['Girarte con la rueda: aquí gira ella y tú no.','Apoyar el peso en los dos pies: se pivota sobre uno.','Inclinar el cuerpo: en vertical todo el rato.'] },

  { id:'cyr-vuelta-un-pie', nombre:'Vuelta en un pie', alias:'Full turn', otros:['Full turn on one foot'], aparato:'cyr', nivel:2, desde:desdeSpin('cyr-vuelta-un-pie','cyr-media-vuelta'),
    pasos:['Centra y pon la mano derecha en lo alto de la rueda, en agarre cubital (la mano girada del todo hacia dentro).','Suelta la mano y el pie izquierdos.','Quédate en vertical sobre el pie derecho mientras la rueda da una vuelta entera a tu alrededor.','Cuando vuelva a pasar por delante, pon la mano y el pie en ella.','Recoloca la mano de arriba y sigue. Repite con el otro lado.'],
    requisitos:['[Media vuelta](cyr-media-vuelta), varias seguidas.'],
    errores:['Brazo o pierna libres muy abiertos: la rueda les da al pasar.','Bajar el talón del pie de apoyo: cuesta pivotar.','Coger la rueda antes de que complete la vuelta.'],
    seguridad:'Recoge el brazo y la pierna libres: la rueda pasa entre ellos y tú.' },

  { id:'cyr-medio-giro', nombre:'Medio giro', alias:'Half twist', otros:['Half spin'], aparato:'cyr', nivel:1, desde:desdeSpin('cyr-medio-giro'),
    pasos:['Centra.','Lleva la mano izquierda a lo alto de la rueda y el peso al pie izquierdo.','Suelta la mano y el pie derechos y gira tú, hacia donde va la rueda y más deprisa que ella, sobre el pie izquierdo.','Al completar la media vuelta de más, la mano y el pie cogen la rueda por el otro lado.','Recoloca la mano de arriba y sigue girando.'],
    requisitos:['[Centrado de frente](cyr-spin).','[Media vuelta](cyr-media-vuelta), para no confundirlas: en aquella gira la rueda y en esta giras tú.'],
    progresion:['Hacia delante: la mano y el pie que sueltas van por delante.','Hacia atrás: pones antes una mano con la palma hacia ti y te giras de espaldas.','Uno adelante y uno atrás seguidos.'],
    errores:['Soltar la mano y el pie por separado: el lado que se abre da el impulso, y va entero.','Dejar caer el cuerpo hacia un lado: pivota en vertical.'] },

  { id:'cyr-giro-suspension', nombre:'Giro en suspensión', alias:'Hanging full twist', otros:['Complete spin in hang','One-armed hanging full twist'], aparato:'cyr', nivel:3, desde:desdeSpin('cyr-giro-suspension','cyr-colgada'), dinamico:true,
    pasos:['Centra con los pies casi juntos y la mano izquierda en lo alto de la rueda, en agarre cubital.','Dobla las piernas hasta que ese brazo quede estirado del todo: ya cuelgas de él.','Cuando el brazo esté vertical, suelta la otra mano y los pies y gira hacia donde va la rueda.','Tras una vuelta entera, pon los pies en la rueda y coge con la otra mano.','Estira las piernas, recoloca la mano y sigue.'],
    requisitos:['[Medio giro](cyr-medio-giro) y [vuelta en un pie](cyr-vuelta-un-pie).','Colgarse de un brazo, con el hombro activo, 5 segundos.'],
    progresion:['Medio giro colgada.','El giro entero con un pie rozando la rueda.','El giro entero en el aire.','Al revés, la vuelta en suspensión: empuja el lado de la rueda con una pierna, quédate colgada y espera a que dé una vuelta entera a tu alrededor.'],
    errores:['Soltar antes de que el brazo esté estirado y vertical.','Colgarte del hombro flojo.','Abrir las piernas en el aire: recogidas giras más.'],
    seguridad:'Con el hombro caliente y sin dolor. Aprende antes a bajar: si te quedas a medias, pies a la rueda y vuelta al centrado.' },

  { id:'cyr-caminar', nombre:'Caminar en la rueda', alias:'Walking inside the wheel', aparato:'cyr', nivel:1, inicio:true, desde:['cyr-rueda','cyr-cambio'],
    pasos:['De perfil dentro de la rueda, con las dos manos por encima de la cabeza, un pie donde la rueda toca el suelo y el otro un poco más arriba, delante.','Empuja la rueda hacia delante: el pie de delante baja al suelo con ella.','Da el paso con el pie de atrás y cambia la mano, siempre por encima de la cabeza.','Un paso, una mano: sigue a la rueda sin correr.'],
    requisitos:['Mantener la rueda vertical en parado, de perfil.'],
    progresion:['En línea recta, despacio.','En círculo: inclina la rueda hacia dentro y guíala con una sola mano.','Con un chassé y un cuarto de giro, para pasar al vals.'],
    errores:['Pisar lejos de la vertical: la rueda se adelanta.','Dejar las manos atrás: cámbialas en cada paso.'] },

  { id:'cyr-glissades', nombre:'Glissades', alias:'Glissades', aparato:'cyr', nivel:1, desde:desdeVals('cyr-glissades'),
    pasos:['Vals.','En la media vuelta atrás, baja los pies al suelo: una pierna doblada detrás de la rueda y la otra estirada delante.','En la media vuelta adelante, estira la de detrás y dobla la de delante.','Sigue el vals así: el pie de la pierna doblada se apoya y el de la estirada se desliza por el suelo y dibuja el círculo.'],
    requisitos:['[Vals](cyr-vals) seguro.'],
    progresion:['Con saltos: en la media vuelta adelante, junta los pies delante, empuja la rueda con las manos y salta en vertical; cae con un pie delante y otro detrás.'],
    errores:['Levantar del suelo el pie que se desliza: se pierde el dibujo.','Cargar el peso en las manos: los pies llevan el ritmo.'],
    seguridad:'Los pies están fuera de la rueda: apártalos de donde toca el suelo.' },

  { id:'cyr-colgada', nombre:'Colgada agrupada', alias:'Hanging tucked', otros:['Hanging with two bent arms'], aparato:'cyr', nivel:1, desde:desdeSpin('cyr-colgada'),
    pasos:['Centra con las manos cerca de lo alto de la rueda.','Dobla un poco las piernas.','Salta y tira de los brazos a la vez: te quedas colgada con los codos doblados y abiertos, la cabeza por delante de la rueda y las rodillas recogidas.','Aguanta el giro sin moverte.','Baja los dos pies a la vez a la rueda y sigue.'],
    requisitos:['[Centrado](cyr-spin) con velocidad.','Aguantar colgada con los brazos doblados 5 segundos.'],
    errores:['Saltar con la rueda inclinada: se cae hacia ese lado. Primero, centrada.','Dejar caer los hombros al colgarte.','Bajar un pie y luego el otro: la rueda se ladea.'] },

  { id:'cyr-vals-colgado', nombre:'Vals colgado', alias:'Hanging waltz', otros:['Basic step without feet'], aparato:'cyr', nivel:2, desde:desdeVals('cyr-vals-colgado','cyr-colgada'),
    pasos:['Vals con los pies juntos y las piernas dobladas, hasta quedar casi colgada de los brazos estirados.','Quita peso de los pies poco a poco y levántalos, recogidos por debajo de la rueda. Media vuelta adelante.','Media vuelta atrás: los brazos y el abdomen hacen lo que hacían las piernas.','Sigue el ritmo con tirones cortos: cadera y abdomen para inclinar la rueda, y brazos para acompañarla.'],
    requisitos:['[Vals con los pies juntos](cyr-vals-pies-juntos).','[Colgada agrupada](cyr-colgada).'],
    progresion:['Vals con los pies juntos y las piernas cada vez más dobladas.','De puntillas, con casi todo el peso en los brazos.','Sin pies, dos o tres vueltas.','Con las piernas abiertas o estiradas.'],
    errores:['Parar el movimiento al levantar los pies: el ritmo no cambia.','Hombros pasivos: cuelga activa.'] },

  { id:'cyr-superman', nombre:'Superman', alias:'Superman', italiano:'Superman', otros:['Straight hang'], aparato:'cyr', nivel:2, desde:desdeSpin('cyr-superman','cyr-colgada','cyr-vals-colgado'),
    pasos:['Centra, con la rueda bastante vertical y las manos cerca de lo alto.','Déjate llevar hacia donde gira la rueda y levanta la primera pierna hacia atrás.','Junta la otra: el cuerpo en arco, con los talones arriba y los hombros abiertos, empujando contra la rueda.','Mantén la mirada al frente y déjate ir con el giro. Para bajar, junta y dobla las piernas y pon los pies en la rueda.'],
    requisitos:['[Colgada agrupada](cyr-colgada).','Hombros abiertos y fuerza de espalda.'],
    progresion:['Con un pie en la rueda y la otra pierna atrás.','Las dos piernas, media vuelta.','Entrando directa: pones la rueda a girar, la centras y, en vez de subir el segundo pie, levantas los dos talones atrás.','De lado: desde el développé, una pierna se cruza por detrás de la otra hacia la rueda, el cuerpo cae un poco hacia el giro y la otra la sigue.'],
    errores:['Subir las piernas doblando la cadera: es el pecho el que se abre.','Empezar con la rueda inclinada.','Mirar al suelo.'],
    seguridad:'Las piernas barren un círculo grande: nadie cerca.' },

  { id:'cyr-axilas', nombre:'Colgada de axilas', alias:'Arm-lock position', otros:['Arm position'], aparato:'cyr', nivel:2, desde:desdeSpin('cyr-axilas','cyr-colgada'),
    pasos:['Centra, con las manos juntas en lo alto de la rueda.','Dobla las piernas.','Salta y pasa los codos por encima de la rueda.','Fija la rueda con las axilas y los brazos, con el cuerpo largo, y aguanta el giro.','Baja deslizando los brazos hasta colgar de las manos y pon los pies en la rueda.'],
    requisitos:['[Colgada agrupada](cyr-colgada).','Colgarte de las axilas en una barra sin que te duela.'],
    progresion:['Salto y bajada, sin girar, con tu profe sujetando la rueda.','Centrada, una vuelta.','Sigue en vals así, con el cuerpo estirado, tirando y empujando con los brazos.'],
    errores:['Saltar hacia delante en vez de hacia arriba.','Soltar la presión de los brazos: la rueda resbala.'] },

  { id:'cyr-codo', nombre:'Colgada de un codo', alias:'Hanging from one elbow', aparato:'cyr', nivel:2, desde:desdeSpin('cyr-codo','cyr-colgada','cyr-axilas'),
    pasos:['Centra.','Pasa un brazo por encima de la rueda.','Engancha el codo en lo más alto y recoge las piernas.','Suelta la otra mano: cuelgas del codo, con el cuerpo justo debajo de la rueda.','Coge la rueda con la mano libre y baja los pies.'],
    requisitos:['[Colgada agrupada](cyr-colgada).','[Colgada de axilas](cyr-axilas).'],
    progresion:['Los dos codos: primero el del lado hacia el que giras y, en la transición, el otro.','Un codo, con la otra mano todavía en la rueda.','Un codo solo.'],
    errores:['Enganchar el codo a un lado: la rueda se inclina hacia ahí.','Dejar las piernas lejos del cuerpo.'] },

  { id:'cyr-bola', nombre:'Bola a un brazo', alias:'Hanging from one arm', otros:['Cannon ball'], aparato:'cyr', nivel:3, desde:['cyr-superman','cyr-giro-suspension','cyr-codo'],
    pasos:['Superman.','Dobla las piernas, con las rodillas por delante.','Espera a que la mano de arriba quede justo en lo alto de la rueda, encima de tu cabeza: ya estás de perfil.','Tira de ese hombro, suelta la otra mano y agárrate la rodilla: una bola colgada de un brazo. Una vuelta entera.','Abre, apoya los pies y coge la rueda.'],
    requisitos:['[Superman](cyr-superman) limpio.','Colgarse de un brazo, con el hombro activo, 10 segundos.'],
    errores:['Soltar antes de que la mano esté en lo alto: la rueda cae hacia el otro lado.','Colgar del hombro flojo.','Abrir la bola antes de tiempo.'],
    seguridad:'El hombro es lo que más se lesiona en la rueda Cyr: si molesta, no cuelgues de un brazo.' },

  { id:'cyr-escalada', nombre:'Escalada', alias:'Climbing', otros:['Hanging with one arm bent'], aparato:'cyr', nivel:2, desde:desdeSpin('cyr-escalada','cyr-vals','cyr-colgada'), dinamico:true,
    pasos:['Centra.','Baja un poco la mano izquierda por su lado de la rueda. En la media vuelta adelante, el peso va al pie derecho.','Salta con ese pie a la vez que tiras de los brazos y empuja con la pierna derecha contra el lado de la rueda: subes dentro de ella.','Aguanta ahí arriba una vuelta entera, con el tronco tranquilo.','Baja a la posición de inicio. También se puede hacer en cada vals.'],
    requisitos:['[Colgada agrupada](cyr-colgada).','Dominadas.'],
    errores:['Tirar solo con los brazos: la pierna empuja a la vez.','Saltar tarde, con el pie ya lejos del suelo.'] },

  { id:'cyr-salto-apoyo', nombre:'Salto a apoyo', alias:'Straight jump into front support', otros:['Jump up to a straight arm grip'], aparato:'cyr', nivel:3, desde:desdeSpin('cyr-salto-apoyo','cyr-escalada','cyr-axilas'), dinamico:true,
    pasos:['Centra y gira un poco los puños hacia delante.','Carga las piernas, con el tronco vertical.','Salta recto hacia arriba, empujando la rueda contra el suelo, y deja un poco de espacio entre ella y el cuerpo.','Estira los brazos: en apoyo, por encima de la rueda, apretada contra los muslos. Estírate hasta las puntas de los pies.','Tras una vuelta, baja con control y pon los pies en la rueda.'],
    requisitos:['[Centrado](cyr-spin) muy estable.','Apoyo de brazos estirados en una barra, 15 segundos.'],
    progresion:['El apoyo en una barra baja, desde un salto.','En la rueda parada, sujeta por tu profe.','Centrada, con media vuelta en apoyo.','Una vuelta entera y, luego, bajar directamente al vals colgado.','Sin parar en el apoyo: sigue subiendo y pon los pies en la rueda, junto a las manos.'],
    errores:['Saltar hacia delante: la rueda se inclina contigo.','Doblar los brazos arriba.','Saltar sin sentir antes la vertical.'],
    seguridad:'Estás por encima de la rueda y girando. Apréndelo con alguien de seguridad y, si notas que se inclina, baja en cuanto puedas, sin soltarla.' },

  { id:'cyr-picado', nombre:'Picado', alias:'Diving', otros:['Dive','Horizontal tilt'], aparato:'cyr', nivel:1, desde:desdeVals('cyr-picado'), dinamico:true,
    pasos:['Vals.','En la media vuelta atrás, junta las piernas (la derecha va con la izquierda) y dobla las rodillas.','En la media vuelta adelante, estira las piernas empujando el lado de la rueda con los pies y lánzate con las manos hacia el suelo: el cuerpo queda horizontal, colgado de un brazo y apoyado en el otro.','En la media vuelta atrás, dobla las piernas y sube los brazos y el tronco hasta la vertical.'],
    requisitos:['[Vals con los pies juntos](cyr-vals-pies-juntos).'],
    progresion:['Una inclinación pequeña, sin llegar a la horizontal.','Horizontal, uno y volver al vals.','Con un brazo doblado y una pierna levantada.','De espaldas: la misma inclinación en la media vuelta atrás, con la pelvis por delante.'],
    errores:['Doblar la cadera en la horizontal: el cuerpo, largo y abierto, y la espalda guía el movimiento.','Frenar con los brazos en vez de empujar con los pies.'],
    seguridad:'Cada vez que una mano pase entre la rueda y el suelo, ábrela y estira los dedos. Practícalo hasta que te salga sin pensar.' },

  { id:'cyr-paloma', nombre:'Paloma', alias:'Front handspring', italiano:'Ribaltata', otros:['Handspring','FHS','Ribaltata avanti'], aparato:'cyr', nivel:2, desde:desdeVals('cyr-paloma','cyr-picado','cyr-moneda'), dinamico:true,
    pasos:['Frena el ritmo del vals.','En la media vuelta adelante, pasa todo el peso al pie derecho y deja caer el cuerpo hacia delante y hacia ese lado, un poco fuera de la rueda.','Empuja la rueda contra el suelo con la mano derecha: brazo estirado, hombro abierto y dedos bien abiertos. Las dos piernas, dobladas.','Cuando la mano está en el suelo, lleva la rueda por encima de la cabeza: estira las piernas contra ella y abre la pelvis y los hombros.','Vuelve a la vertical con el peso en un pie y sigue el vals. Se pueden encadenar.'],
    requisitos:['[Picado](cyr-picado).','[Moneda](cyr-moneda).','[Paloma](acb-paloma) o [pino en el suelo](acb-pino), con los hombros abiertos.'],
    progresion:['Picado cada vez más inclinado.','Con ayuda: tu profe acompaña la rueda y la cadera.','Una paloma y volver al vals.','Varias seguidas.','De perfil, o cayendo sobre una sola pierna.'],
    errores:['Doblar el brazo que llega al suelo.','Tirarse antes de que la rueda baje: es el peso del cuerpo el que la inclina.','Mirarse los pies: la cabeza va con los brazos.'],
    seguridad:'Mano abierta y dedos estirados al pasar por el suelo. Con tu profe hasta que salga siempre igual.' },

  { id:'cyr-flic', nombre:'Flic atrás', alias:'Back handspring', italiano:'Flic-flac', otros:['Flic','Backward flip','BHS','Ribaltata indietro'], aparato:'cyr', nivel:3, desde:desdeVals('cyr-flic','cyr-paloma','cyr-flores'), dinamico:true,
    pasos:['Frena el ritmo del vals.','En la media vuelta atrás, baja mucho, como si te sentaras, y pasa el peso al pie izquierdo.','Mientras caes hacia atrás, ábrete entera (hombros, espalda, pelvis y rodillas), un poco fuera de la rueda, y lleva la mano izquierda al suelo con el brazo estirado y los dedos abiertos.','Cabeza abajo, la otra mano ayuda tirando de la rueda; las piernas siguen dobladas.','Al pasar, recoge las piernas y vuelve a la vertical.'],
    requisitos:['[Paloma](cyr-paloma), varias seguidas.','[Puente](acb-puente) y [flic flac](acb-flic-flac) en el suelo.'],
    progresion:['La S, para acostumbrarte a abrirte atrás: media rueda lateral cerrada y, cuando la segunda mano llega al suelo, llevas la rueda encima de la cabeza, abres hombros y cadera y terminas de espaldas.','Picado de espaldas en la media vuelta atrás.','El flic con tu profe acompañando.','Uno sin ayuda y volver al vals.'],
    errores:['Girar la cabeza para buscar el suelo antes de abrir los hombros.','Saltar: se cae sentándose, no se salta.','Doblar el brazo de apoyo.'],
    seguridad:'Solo con tu profe al principio. Dedos estirados: la rueda pasa por encima de la mano si la cierras.' },

  { id:'cyr-surfista', nombre:'Surfista', alias:'Surfer', otros:['Surf'], aparato:'cyr', nivel:2, desde:desdeSpin('cyr-surfista','cyr-developpe','cyr-picado'), dinamico:true,
    pasos:['Centra y cambia la mano derecha a agarre cubital, más hacia el otro lado.','Haz un développé con la pierna izquierda.','Al volver a la media vuelta adelante, cae en picado.','Dobla la pierna izquierda sin apoyarla y suelta el brazo izquierdo. Pégalos al cuerpo y tira de la rueda con el brazo estirado para acercarte a ella: surfeas en horizontal.','Tras la vuelta, las piernas bajan en la media vuelta atrás y el pie libre vuelve a la rueda.'],
    requisitos:['[Picado](cyr-picado) horizontal.','[Développé](cyr-developpe).'],
    progresion:['Picado con una mano y un pie sueltos un momento.','Surfista quieta, una vuelta.','Dinámica: baja y vuelve a subir a la horizontal varias veces, con la pierna de apoyo.'],
    errores:['Alejarte de la rueda: cuanto más cerca, más estable.','Dejar caer la cadera.'],
    seguridad:'Mano abierta si pasa por el suelo, y sitio de sobra alrededor.' },

  { id:'cyr-rueda', nombre:'Rueda lateral', alias:'Cartwheel', italiano:'Ruota', otros:['Straight cartwheel','Rueda de carro'], aparato:'cyr', nivel:1, inicio:true, desde:['cyr-caminar','cyr-cambio'], dinamico:true,
    pasos:['De pie dentro de la rueda, con un pie algo más arriba de lo normal en el lado hacia el que vas.','Empuja la rueda contra el suelo con ese pie y síguela con el cuerpo tenso y las piernas bien abiertas.','Pasan por el suelo una mano y luego la otra, con los brazos estirados y los dedos abiertos.','La rueda sigue en línea recta, como un aro, con el cuerpo dentro.','Llegan los pies, uno detrás del otro, y estás de pie otra vez. Puedes seguir.'],
    requisitos:['[Rueda lateral en el suelo](acb-rueda-lateral).','Cuerpo tenso con las piernas y los brazos abiertos en X.'],
    progresion:['Balancea la rueda de un pie al otro, sin llegar a las manos.','Hasta la primera mano y volver.','La rueda entera con tu profe acompañando.','Varias seguidas, y hacia el otro lado.'],
    errores:['Doblar la cadera o dejar que la barriga se caiga.','Doblar los brazos al pasar por el suelo.','Mirar las manos: la dirección la dan las manos y los pies; imagina el recorrido antes de salir.'],
    seguridad:'Las manos pasan entre la rueda y el suelo: ábrelas y estira los dedos, siempre. Comprueba que tienes sitio: cada rueda avanza más de cinco metros.' },

  { id:'cyr-rueda-circulo', nombre:'Rueda en círculo', alias:'Big spiral', otros:['Circular cartwheel'], aparato:'cyr', nivel:1, desde:['cyr-rueda','cyr-vals','cyr-moneda','cyr-cambio'], dinamico:true,
    pasos:['Empieza como la rueda lateral, pero con la rueda inclinada hacia dentro del círculo y el cuerpo un poco por fuera.','Empuja con el pie y con el brazo un poco hacia dentro: la rueda dibuja una curva.','Pasan las manos, con los dedos abiertos.','Mantén la inclinación: cuanto más inclinada, más pequeño es el círculo.','De pie, sigue en el círculo o endereza la rueda para pasar al vals.'],
    requisitos:['[Rueda lateral](cyr-rueda) en línea recta.'],
    progresion:['Un círculo grande.','Cada vez más pequeño.','El ocho: al llegar de pie, medio giro hacia el otro lado y otra rueda en círculo en la dirección contraria.'],
    errores:['Inclinar el cuerpo sin inclinar la rueda: se cae hacia dentro.','Dejar de empujar: la rueda se frena y se tumba.'],
    seguridad:'Dedos estirados al pasar por el suelo. Si la rueda se tumba, acompáñala hasta el suelo con una mano.' },

  { id:'cyr-moneda', nombre:'Moneda', alias:'Coin', italiano:'Moneta', otros:['Coin spin','Big coin'], aparato:'cyr', nivel:1, desde:desdeVals('cyr-moneda','cyr-rueda-circulo','cyr-picado'), dinamico:true,
    pasos:['Frena el ritmo del vals y hazlo más amplio.','En la media vuelta adelante, inclina la rueda y baja: la mano derecha empuja la rueda contra el suelo con el brazo estirado y la otra tira de ella hacia arriba.','Luego baja la izquierda. El cuerpo, tenso y dentro de la rueda; los pies, con las piernas dobladas, la llevan hacia arriba.','Cuando pasa la segunda mano, empuja el suelo con un pie y luego con el otro, estirando las piernas, mientras los brazos tiran.','Repite o, para salir, empuja con las piernas, endereza la rueda y vuelve al vals.'],
    requisitos:['[Vals](cyr-vals) amplio y lento.','[Rueda en círculo](cyr-rueda-circulo).'],
    progresion:['Caer hasta la primera mano y volver.','Una moneda entera con tu profe acompañando la rueda.','Varias seguidas.','Cambiando de lado.'],
    errores:['Salir de la rueda al caer: desequilíbrate hacia delante, pero quédate dentro.','Doblar la cadera o arquearte: el cuerpo, en hueco.','Dejar de empujar con los pies: la rueda se tumba.'],
    seguridad:'En cada vuelta pasan las dos manos entre la rueda y el suelo: ábrelas y estira los dedos del todo cada vez.' },

  { id:'cyr-moneda-pequena', nombre:'Moneda pequeña', alias:'Small coin', otros:['Small forward coins'], aparato:'cyr', nivel:2, desde:['cyr-moneda'], dinamico:true,
    pasos:['Encadena monedas grandes.','Acelera: tira y empuja más deprisa con brazos y piernas, y lleva menos la rueda hacia arriba con los pies.','La rueda se tumba y gira cada vez más rápido: mano, mano…','…pie, pie, sin dejar de mirar hacia dónde vas.','Para salir, empuja fuerte con las piernas, endereza la rueda y vuelve al vals.'],
    requisitos:['[Moneda](cyr-moneda), varias seguidas.'],
    errores:['Perder la tensión del cuerpo: se toca el suelo con la cadera.','Frenar el ritmo: es la velocidad la que sujeta la rueda.'],
    seguridad:'Va muy deprisa y muy cerca del suelo: no la intentes hasta que abrir los dedos te salga solo. Si se te va, estira el cuerpo y deja que la rueda acabe de caer despacio, con las manos por dentro.' },

  { id:'cyr-cambio', nombre:'Cambio de lado', alias:'Change of direction', otros:['Right/left transfer'], aparato:'cyr', nivel:1, inicio:true, desde:['cyr-rueda','cyr-caminar'],
    pasos:['De pie en la rueda, con un pie donde toca el suelo y todo el peso en él, y el otro, con la pierna doblada, más arriba en el lado.','Empuja la rueda contra el suelo con el segundo pie y dobla la pierna del primero.','La rueda pasa al otro lado y resbala por tus manos, siempre delante del cuerpo.','Empuja con el otro pie y vuelve. La mano contraria a la pierna de apoyo es la que mantiene la rueda en equilibrio.'],
    requisitos:['Mantener la rueda vertical en parado.'],
    progresion:['De un lado a otro, despacio.','Cada vez más amplio.','De una moneda o una rueda hacia la derecha a una hacia la izquierda.'],
    errores:['Agarrar fuerte: la rueda tiene que resbalar por las manos.','Dejar que la rueda se vaya detrás de ti.'] },

  { id:'cyr-moneda-atras', nombre:'Moneda hacia atrás', alias:'Backward coin', otros:['Reverse bridge'], aparato:'cyr', nivel:3, desde:['cyr-moneda','cyr-moneda-pequena','cyr-flic'], dinamico:true,
    pasos:['Frena el ritmo del vals.','En la media vuelta atrás, déjate caer de espaldas, muy abierta y con los brazos estirados, hasta que la mano izquierda llegue al suelo. El cuerpo sale por delante de la rueda.','Con los hombros abiertos, empuja el suelo con la segunda mano mientras los pies aguantan la rueda detrás.','Pasa el peso de la mano al primer pie sin prisa, con el cuerpo abierto, y luego al segundo.','Los brazos tiran, la rueda se levanta y sigues el vals.'],
    requisitos:['[Moneda](cyr-moneda).','[Flic atrás](cyr-flic).','[Puente](acb-puente) cómodo, con los hombros abiertos.'],
    progresion:['La S: media moneda hacia delante y media hacia atrás.','Una moneda atrás con tu profe.','Varias seguidas.'],
    errores:['Cerrar la cadera o las rodillas a mitad: toda la moneda va abierta.','Poner la mano antes de desequilibrarte.','Soltar la presión de los pies: la rueda se te viene encima.'],
    seguridad:'De espaldas no ves el suelo: hazla con tu profe hasta que la S te salga siempre igual. Dedos estirados en cada mano.' },

  { id:'cyr-spin-mano', nombre:'Giro sobre una mano', alias:'Spinning on one arm', otros:['Centreing on one arm'], aparato:'cyr', nivel:2, desde:['cyr-moneda','cyr-moneda-pequena'], dinamico:true,
    pasos:['Monedas pequeñas, para coger velocidad, y luego más amplias, con los pies bien metidos en la rueda.','Cuando la mano derecha llega al suelo, lleva la rueda con los pies justo encima de la cabeza.','El cuerpo queda recto, cabeza abajo, dentro de la rueda: gira sobre esa mano.','Tira con la otra mano para quedarte ahí.','Para salir, deja que los pies bajen uno detrás de otro, como en la moneda.'],
    requisitos:['[Moneda pequeña](cyr-moneda-pequena) con velocidad.','[Pino a la pared](ver-pared), 45 segundos, con las manos a la anchura de la rueda.'],
    progresion:['Pino dentro de la rueda parada, sujeta por tu profe.','Monedas en las que la rueda pase cada vez más alta.','Una vuelta sobre la mano y salir.','Con las dos manos sin tocar el suelo, empujando con los brazos estirados para girar sobre el punto que queda entre ellas.'],
    errores:['Dejar ir la pelvis hacia atrás: se pierde la línea y la rueda cae.','Pararse antes de tiempo: hay que llegar con velocidad.','Quitar presión a los pies: son los que sujetan la rueda arriba.'],
    seguridad:'Mano abierta y dedos estirados: giras encima de ella. Aprende antes a bajar los pies con control.' },

  { id:'cyr-vals-manos', nombre:'Vals sobre las manos', alias:'Waltz on hands', otros:['Basic step reversed'], aparato:'cyr', nivel:3, desde:['cyr-spin-mano'], dinamico:true,
    pasos:['Gira cabeza abajo sobre la mano derecha.','Empuja la rueda con los pies un poco más allá de la cabeza: el peso pasa a la mano izquierda y el cuerpo se abre.','Trae la rueda de vuelta hacia la vertical y vuelve a la derecha.','Sigue de una mano a la otra, con el mismo metrónomo que en el vals. Los pies no pierden el contacto con la rueda.','Para salir, deja caer los pies uno detrás de otro.'],
    requisitos:['[Giro sobre una mano](cyr-spin-mano).','[Pino](acb-pino) de resistencia con las manos separadas, 1 minuto.'],
    progresion:['Cabeza abajo en la rueda, con tu profe sujetándola: aguanta y, luego, balancea adelante y atrás.','De la primera mano a la segunda y volver.','Dos o tres pasos seguidos.','Cambiando la velocidad y el recorrido: en círculo o en línea recta.'],
    errores:['Doblar los brazos.','Dejar los pies flojos: son ellos los que mueven la rueda.','Cerrar los hombros.'],
    seguridad:'Para cuando los hombros se cansen, no después. Dedos estirados en cada apoyo.' },

  { id:'cyr-salida', nombre:'Salida simple', alias:'Simple exit', aparato:'cyr', nivel:1, desde:desdeVals('cyr-salida',...CYR_SPIN), final:true,
    pasos:['Haz el vals cada vez más pequeño y más lento.','En la media vuelta adelante, baja el pie derecho al suelo, delante de la rueda.','Baja el otro y suelta una mano; la otra sigue en la rueda.','Acompaña la rueda con esa mano hasta pararla, o deja que siga girando sola y contrólala.'],
    requisitos:['[Vals](cyr-vals) seguro.'],
    progresion:['En la media vuelta adelante.','En la media vuelta atrás.','Sin manos: centrada, las sueltas a la vez, das una vuelta y bajas los dos pies juntos delante cuando la rueda se inclina.'],
    errores:['Soltar la rueda con las dos manos: se va sola hacia cualquiera.','Salir con mucha velocidad. Si tienes que parar de golpe, planta bien los pies en el suelo.'],
    seguridad:'Una mano en la rueda siempre, hasta que esté parada.' },

  { id:'cyr-salida-colgada', nombre:'Salida colgada', alias:'Exit from hanging', aparato:'cyr', nivel:2, desde:['cyr-colgada','cyr-vals-colgado','cyr-superman','cyr-axilas','cyr-codo','cyr-bola','cyr-escalada','cyr-salto-apoyo'], final:true,
    pasos:['Dobla las piernas hasta colgar de los brazos estirados.','En la media vuelta atrás, saca la pierna izquierda por delante.','Lleva la otra junto a ella: cuelgas con la rueda detrás.','Pon un pie en el suelo y luego el otro, sin dejar de mover la rueda con las manos.','Puedes terminar con media vuelta hacia la rueda y pararla con las dos manos.'],
    requisitos:['[Colgada agrupada](cyr-colgada).','[Salida simple](cyr-salida).'],
    errores:['Pisar con la rueda encima: los pies van lejos, por delante.','Frenar la rueda con la espalda.'] }
];

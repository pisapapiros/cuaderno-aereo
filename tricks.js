const APARATOS = {
  telas:  { nombre: 'Telas',       corto: 'TEL' },
  cuerda: { nombre: 'Cuerda lisa', corto: 'CUE', breve: 'Cuerda' },
  trapecio:{ nombre: 'Trapecio',   corto: 'TRA' },
  straps: { nombre: 'Straps',      corto: 'STR' },
  // En el suelo y por parejas: `deSuelo` quita del calentamiento lo de colgarse.
  // En acroyoga el portor está tumbado; en portes, de pie, de rodillas o a cuatro patas.
  acroyoga: { nombre: 'Acroyoga',   corto: 'AYO', deSuelo: true },
  portes:   { nombre: 'Portes',     corto: 'POR', deSuelo: true },
  // En el suelo y sin aparato: volteretas, ruedas, mortales… `consejoCombo`
  // sustituye el consejo general (subir poco a poco) al final del combo.
  acrobacias: { nombre: 'Acrobacias', corto: 'ACB', breve: 'Acrob.', deSuelo: true,
    consejoCombo: 'Trabaja cada figura por separado hasta que caigas siempre de pie y con control, y prueba la serie entera en colchoneta y con tu profe.' },
  // Equilibrios sobre las manos (y sobre la cabeza o los antebrazos). Como las
  // acrobacias: en el suelo y con su propio consejo de combo.
  verticales: { nombre: 'Verticales', corto: 'VER', deSuelo: true,
    consejoCombo: 'Encadena las formas sin bajar solo cuando aguantes cada una 10 segundos por separado. Si pierdes el equilibrio, sal girando una mano o en voltereta, nunca dejándote caer en plátano.' }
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

const TRUCOS = [
  { id:'tel-trepada-francesa', nombre:'Trepada francesa', alias:'French climb', italiano:'Salita francese', otros:['Subida francesa'], aparato:'telas', nivel:1,
    pasos:['Con las dos telas juntas, agárralas por encima de la cabeza.','Sube las rodillas y envuelve la tela una vez alrededor de una pierna, de forma que acabe por encima del empeine.','Pisa la tela sobre el empeine con la planta del otro pie para hacer la pinza.','Ponte de pie sobre la pinza, sube las manos y repite.'],
    requisitos:['Colgarse de las telas 20 segundos sin soltar.','Bloqueo de escápulas activo.'],
    errores:['Tirar solo con brazos en vez de empujar con piernas.','Perder la presión entre los pies y resbalar.','Pie de abajo torcido hacia dentro (en hoz): mantenlo recto para que la tela no se escape.','Hombros subidos al trepar: bájalos y abre el pecho para trepar con el tronco y no solo con los brazos.'] },

  { id:'tel-trepada-rusa', nombre:'Trepada rusa', alias:'Russian climb', italiano:'Salita russa', otros:['Subida rusa','Salita classica'], aparato:'telas', nivel:1,
    pasos:['Con las dos telas juntas, agárralas por encima de la cabeza.','Sube las rodillas y engancha la tela con un pie, sin darle la vuelta a la pierna, de forma que pase por encima del empeine.','Pisa la tela sobre ese empeine con el otro pie.','Ponte de pie sobre la pisada, sube las manos y repite el enganche en cada escalón.'],
    requisitos:['Trepada francesa cómoda.'],
    errores:['Enganchar el tejido flojo y que ceda al cargar peso.','Mirar los pies en vez de mantener el pecho alto.','Estirar del todo la rodilla de arriba: déjala un poco doblada, con la tela entre las rodillas, para que no se tuerza.'] },

  { id:'tel-llave-pie', nombre:'Llave de pie simple', alias:'Single footlock', italiano:'Chiave di piede', otros:['Llave de pie','Footlock','Foot lock','Nodo piede'], aparato:'telas', nivel:1, desde:['tel-trepada-francesa','tel-trepada-rusa'],
    pasos:['Desde la trepada, con las rodillas arriba, pasa la tela por fuera del pie y por debajo, hasta que la cola quede sobre el empeine.','Pisa la cola sobre el empeine con el otro pie para fijar la vuelta.','Comprueba que la envoltura queda tensa antes de cargar peso.','Estira las piernas para quedarte de pie en la llave.'],
    requisitos:['Trepada básica.','Saber deshacer la llave con control.'],
    errores:['Envolver por dentro del tobillo: la llave se suelta al cargar.','Cargar peso sin verificar la vuelta.','Hacer la llave con los pies pegados al cuerpo: cuelga con la cadera separada de la tela y los pies delante, a la altura de la cadera.','Recoger poca tela con el pie libre: la vuelta sale corta y se escapa.'],
    seguridad:'Practica siempre a la altura de la cadera hasta que la envoltura te salga idéntica diez veces seguidas.' },

  { id:'tel-doble-llave-pie', nombre:'Doble llave de pie', alias:'Double footlock', italiano:'Doppia chiave di piede', otros:['Doble llave','Double foot lock'], aparato:'telas', nivel:1, desde:['tel-llave-pie'],
    pasos:['Haz una llave de pie en un pie.','Repite la envoltura en el segundo pie con la otra tela.','Estira ambas piernas y abre en segunda para comprobar la tensión.'],
    requisitos:['Llave de pie simple fiable en ambos lados.'],
    errores:['Envolturas de distinta tensión: una carga más que la otra.'] },

  { id:'tel-invertida', nombre:'Invertida', alias:'Inversion', italiano:'Inversione', otros:['Inversión','Tuck up','Tuck inversion'], aparato:'telas', nivel:1,
    pasos:['Agarra las telas a la altura de la cara, codos ligeramente flexionados.','Activa abdomen y lleva las rodillas al pecho sin balancearte.','Sigue rodando la cadera hacia arriba hasta quedar cabeza abajo.','Estira las piernas hacia el techo, mirada al suelo.'],
    requisitos:['Colgada activa con hombros encajados.','Compactar en L colgada 5 segundos.'],
    progresion:PROGRESION_INVERTIDA,
    errores:['Usar impulso de piernas en vez de abdomen.','Dejar los hombros pasivos, colgando de las articulaciones.'] },

  { id:'tel-bandera', nombre:'Bandera', alias:'Flag', italiano:'Bandiera', aparato:'telas', nivel:2, desde:['tel-invertida'],
    pasos:['Desde invertida, separa las telas.','Pasa una pierna por fuera de una tela y engánchala en el pliegue de la cadera.','Extiende la otra pierna en línea y abre el pecho.','Suelta progresivamente una mano para marcar la forma.'],
    requisitos:['Invertida limpia.','Llave de cadera.'],
    errores:['Cadera desalineada que rompe la línea.','Enganchar demasiado bajo y resbalar.'] },

  { id:'tel-llave-cadera', nombre:'Llave de cadera', alias:'Hip key', italiano:'Chiave di ventre', otros:['Hip lock','Hiplock'], aparato:'telas', nivel:2, desde:['tel-invertida'],
    pasos:['Invierte con las telas separadas.','Pasa la pierna de delante por delante de su tela y bájala: la tela queda en el pliegue de la cadera.','Lleva la otra pierna atrás, estirada, para bloquear la envoltura.','Comprueba el bloqueo antes de soltar las manos.'],
    requisitos:['Invertida sin impulso.'],
    progresion:progresionLlaveCadera('tela'),
    errores:['Envoltura floja que se deshace al girar.','Soltar las manos antes de verificar.','Que la tela se enrolle en la pierna en vez de quedar en la ingle.'],
    seguridad:'Es la base de casi todas las caídas. Si la llave no está perfecta, no sigas a una caída.' },

  { id:'tel-arabesque', nombre:'Arabesque en llave de pie', alias:'Footlock arabesque', italiano:'Arabesque in chiave di piede', otros:['Arabesca','Arabesque'], aparato:'telas', nivel:2, desde:['tel-llave-pie'],
    pasos:['De pie en una llave de pie, agarra la tela por encima con las dos manos.','Sube la pierna libre por detrás, manteniendo la cadera cerrada.','Abre el pecho y estira el brazo libre hacia delante para alargar la línea.'],
    requisitos:['Llave de pie simple fiable.','Flexibilidad de espalda básica.'],
    errores:['Abrir la cadera y perder la línea de arabesque.'] },

  { id:'tel-sirena', nombre:'Sirena', alias:'Mermaid', italiano:'Sirena', aparato:'telas', nivel:2, desde:['tel-llave-cadera'],
    pasos:['Desde llave de cadera, desliza una pierna por delante de la envoltura.','Engancha el empeine de la pierna de arriba en la tela.','Abre el pecho y deja caer la cabeza para marcar la curva.'],
    requisitos:['Llave de cadera sólida.'],
    errores:['Perder tensión y que la envoltura se afloje al arquear.'] },

  { id:'tel-cruz-espalda', nombre:'Cruz de espalda', alias:'Cross back straddle', italiano:'Croce dietro', otros:['Cross back','CBS'], aparato:'telas', nivel:2, desde:['tel-invertida'],
    pasos:['Invierte con las telas separadas y pásalas por detrás de la espalda.','Envuelve cada tela alrededor de un muslo, de dentro a fuera.','Abre las piernas en straddle y suelta las manos con control.'],
    requisitos:['Invertida y llave de cadera.'],
    errores:['Envolturas asimétricas.','Soltar las manos de golpe.'] },

  { id:'tel-angel', nombre:'Ángel', alias:'Angel', italiano:'Angelo', aparato:'telas', nivel:2, desde:['tel-llave-cadera'],
    pasos:['Desde llave de cadera, coloca una tela por delante del hombro.','Engancha la pierna de atrás y arquea la espalda.','Estira los brazos hacia atrás abriendo el pecho.'],
    requisitos:['Llave de cadera.','Movilidad de hombros.'],
    errores:['Comprimir la lumbar en vez de abrir el pecho.'] },

  { id:'tel-caida-estrella', nombre:'Caída de estrella', alias:'Star drop', italiano:'Caduta a stella', otros:['Drop de estrella','Stella','Mezzo solaire'], aparato:'telas', nivel:3, desde:['tel-llave-cadera'], final:true, dinamico:true,
    pasos:['Monta la envoltura completa y verifícala punto por punto.','Sube a la altura de trabajo manteniendo la forma cerrada.','Abre en estrella para liberar la envoltura.','Recibe la caída con el cuerpo tenso y la forma marcada.'],
    requisitos:['Todas las envolturas base automatizadas.','Supervisión de tu profe.'],
    errores:['Envoltura incompleta.','Cuerpo blando al recibir el tirón.'],
    seguridad:'Nunca una caída sin colchoneta y sin alguien que haya revisado la envoltura. Móntala primero a baja altura.' },

  { id:'tel-caida-cruz', nombre:'Caída en cruz', alias:'Cross back straddle drop', italiano:'Caduta da croce dietro', otros:['Cross back drop','CBS drop'], aparato:'telas', nivel:3, desde:['tel-cruz-espalda'], final:true, dinamico:true,
    pasos:['Monta la cruz de espalda y revisa ambas envolturas.','Compacta y sube a la altura elegida.','Abre las piernas para soltar la envoltura y frenar en straddle.'],
    requisitos:['Cruz de espalda perfecta.','Experiencia previa en caídas cortas.'],
    errores:['Abrir antes de tiempo.','Piernas flojas al frenar.'],
    seguridad:'Empieza por caídas de medio metro y ve subiendo solo cuando la recepción sea limpia.' },

  { id:'tel-rodadas-cadera', nombre:'Rodadas en llave de cadera', alias:'Hip key rolls', italiano:'Giri in chiave di ventre', otros:['Rolls de cadera','Hip rolls'], aparato:'telas', nivel:2, desde:['tel-llave-cadera'], dinamico:true,
    pasos:['Monta la llave de cadera y comprueba que la envoltura está bien asentada en el pliegue.','Agarra la tela de arriba y lleva el peso hacia atrás para iniciar la rodada.','Deja que la cadera gire alrededor de la tela con las piernas juntas y el abdomen activo.','Al terminar cada vuelta, recoloca la envoltura antes de encadenar la siguiente.'],
    requisitos:['Llave de cadera automatizada en ambos lados.','Invertida sin impulso.'],
    errores:['Separar las piernas durante el giro y perder la envoltura.','Encadenar rodadas sin revisar la envoltura.'],
    seguridad:'Empieza a la altura de la cadera y con una sola rodada. Añade vueltas solo cuando salgan limpias.' },

  { id:'tel-caida-back-balance', nombre:'Caída en back balance', alias:'Back balance drop', italiano:'Caduta da back balance', aparato:'telas', nivel:3, desde:['tel-llave-cadera'], final:true, dinamico:true,
    pasos:['Desde llave de cadera, coloca la tela en la zona lumbar y busca el equilibrio de espaldas.','Revisa que la tela queda envuelta como te ha enseñado tu profe antes de soltar.','Suelta las manos y deja caer el cuerpo hacia atrás con el cuerpo tenso.','Recibe la caída con el abdomen y las piernas activos.'],
    requisitos:['Llave de cadera perfecta.','Back balance estático cómodo.','Supervisión de tu profe.'],
    errores:['Soltar antes de estar en equilibrio.','Cuerpo blando al recibir.'],
    seguridad:'Colchoneta y supervisión siempre. Móntala primero a baja altura y no sigas si la envoltura te genera dudas.' },

  { id:'tel-slack-drop', nombre:'Caída con tela floja', alias:'Slack drop', italiano:'Slack drop', otros:['Caída en slack','Caída de tela suelta'], aparato:'telas', nivel:3, desde:['tel-llave-cadera'], final:true, dinamico:true,
    pasos:['Monta la envoltura y prepara el tramo de tela floja tal y como te lo ha enseñado tu profe.','Comprueba la longitud de la tela floja: es la que decide cuánto caes.','Suelta con el cuerpo tenso y la forma marcada.','Recibe el tirón con el abdomen y los hombros activos.'],
    requisitos:['Caídas cortas (estrella o cruz) limpias.','Supervisión de tu profe.'],
    errores:['Dejar más tela floja de la que controlas.','Cuerpo blando al recibir el tirón.'],
    seguridad:'De las caídas con más tirón: más tela floja es más caída. Empieza con muy poca tela, con colchoneta y siempre con supervisión.' },

  { id:'tel-spagat', nombre:'Spagat en las telas', alias:'Splits', italiano:'Spaccata', otros:['Split','Straddle split'], aparato:'telas', nivel:2, desde:['tel-doble-llave-pie'],
    pasos:['Desde la doble llave de pie, siéntate sobre los talones con las manos en las telas.','Sube las manos por las telas, con los brazos estirados.','Abre las piernas a los lados hasta el spagat, con el pecho alto.'],
    requisitos:['Doble llave de pie fiable.','Spagat lateral en el suelo, o casi.'],
    errores:['Abrir más de lo que te da el spagat del suelo.','Dejar caer el pecho.'],
    seguridad:'Las telas tiran de los pies hacia fuera: abre poco a poco y con las manos sujetando.' },

  { id:'tel-paracaidas', nombre:'Paracaídas', alias:'Parachute', italiano:'Paracadute', aparato:'telas', nivel:3, desde:['tel-invertida'], final:true, dinamico:true,
    pasos:['Invierte en straddle con las telas separadas.','Envuelve cada pierna por fuera y luego por dentro de su tela, y atrapa las telas entre las piernas.','Pasa las telas por la espalda y luego por delante del cuerpo.','Agarra las telas y rueda hacia delante, con los brazos abiertos.'],
    requisitos:['Invertida en straddle sin impulso.','Cruz de espalda.','Supervisión de tu profe.'],
    errores:['Envolturas flojas o desiguales.','Rodar con el cuerpo blando.'],
    seguridad:'Revisa las envolturas antes de rodar. Colchoneta y supervisión, y primero a poca altura.' },

  { id:'cue-trepada', nombre:'Trepada en cuerda', alias:'Rope climb', italiano:'Salita in corda', otros:['Subida en cuerda','Climb'], aparato:'cuerda', nivel:1,
    pasos:['Agarra la cuerda por encima de la cabeza con las dos manos.','Sube las rodillas y pasa la cuerda por fuera de un muslo y sobre el empeine.','Pisa con la planta del otro pie, apretando la cuerda contra el empeine de abajo.','Estira las piernas, empujando la pierna de abajo un poco hacia delante, y sube las manos.'],
    requisitos:['Colgada activa 20 segundos.'],
    errores:['Bloquear con el pie equivocado y resbalar.','Trepar solo con brazos.','Pie de abajo torcido hacia dentro (en hoz): mantenlo recto.','Hombros subidos: bájalos y abre el pecho para trepar con el tronco.'] },

  { id:'cue-llave-pie', nombre:'Llave de pie en cuerda', alias:'Foot lock', italiano:'Chiave di piede', otros:['Footlock','Llave de pie','Nodo piede'], aparato:'cuerda', nivel:1, desde:['cue-trepada'],
    pasos:['Colgada con la cadera separada de la cuerda y los pies delante, a la altura de la cadera, envuelve la cuerda alrededor del tobillo y bajo el empeine.','Fija la vuelta pisando con el otro pie.','Verifica la tensión antes de cargar.'],
    requisitos:['Trepada básica.'],
    errores:['Vuelta floja.','Cargar sin comprobar.','Recoger poca cuerda con el pie libre: la vuelta sale corta y se escapa.'],
    seguridad:'La cuerda quema más que la tela: revisa la envoltura y evita deslizamientos con la piel descubierta.' },

  { id:'cue-invertida', nombre:'Invertida en cuerda', alias:'Inversion', italiano:'Inversione', otros:['Inversión','Tuck inversion'], aparato:'cuerda', nivel:1, desde:['cue-trepada-pinza'], inicio:true,
    pasos:['Agarra la cuerda a la altura de la cara.','Compacta las rodillas al pecho con el abdomen.','Rueda la cadera hacia arriba hasta quedar cabeza abajo, aún agrupada.','Estira las piernas hacia el techo.'],
    requisitos:['Compactar en L colgada.'],
    progresion:PROGRESION_INVERTIDA,
    errores:['Impulso en vez de control abdominal.','Estirar las piernas antes de que la cadera pase por encima de la cabeza.'] },

  { id:'cue-llave-cadera', nombre:'Llave de cadera en cuerda', alias:'Hip key', italiano:'Chiave di ventre', otros:['Hip lock','Hiplock'], aparato:'cuerda', nivel:2, desde:['cue-invertida'],
    pasos:['Invierte y pasa la pierna de delante por delante de la cuerda: la cuerda queda en el pliegue de la cadera.','Lleva la otra pierna atrás, estirada, para bloquear la envoltura.','Comprueba el bloqueo con el muslo antes de soltar las manos.'],
    requisitos:['Invertida en cuerda.'],
    progresion:progresionLlaveCadera('cuerda'),
    errores:['Envoltura demasiado alta en la cintura.','Que la cuerda se enrolle en la pierna en vez de quedar en la ingle.'] },

  { id:'cue-banco', nombre:'Banco', alias:'Seat wrap', italiano:'Seduta', otros:['Asiento','Sit wrap','Seat'], aparato:'cuerda', nivel:2, desde:['cue-llave-cadera'],
    pasos:['Desde llave de cadera, pasa la cuerda por detrás del muslo.','Siéntate sobre la envoltura repartiendo el peso.','Estira una pierna para marcar la forma.'],
    requisitos:['Llave de cadera en cuerda.'],
    errores:['Sentarse sobre una envoltura sin bloquear.'] },

  { id:'cue-sirena', nombre:'Sirena en cuerda', alias:'Mermaid', italiano:'Sirena', aparato:'cuerda', nivel:2, desde:['cue-llave-cadera'],
    pasos:['Desde llave de cadera, engancha el empeine superior en la cuerda.','Desliza la pierna de abajo hacia delante.','Arquea abriendo el pecho.'],
    requisitos:['Llave de cadera.'],
    errores:['Perder la tensión de la envoltura al arquear.'] },

  { id:'cue-crucifijo', nombre:'Crucifijo', alias:'Crucifix', italiano:'Croce', otros:['Cruz'], aparato:'cuerda', nivel:2,
    pasos:['Envuelve la cuerda alrededor de un brazo hasta la axila.','Pasa la cuerda por detrás de la espalda y envuelve con ella el otro brazo, con el pecho alto.','Abre los brazos en cruz con las escápulas activas.'],
    requisitos:['Buena resistencia de hombros.'],
    errores:['Colgar de las articulaciones con hombros pasivos.'],
    seguridad:'Mucha carga en los hombros: entra progresivamente y no lo mantengas más de unos segundos al principio.' },

  { id:'cue-plancha', nombre:'Plancha invertida', alias:'Meathook', italiano:'Meat hook', otros:['Meat hook'], aparato:'cuerda', nivel:3, desde:['cue-invertida'],
    pasos:['Invierte y coloca la cuerda por detrás de un hombro y bajo la axila.','Bloquea con el dorsal y el brazo pegado al cuerpo.','Estira las piernas fuera del eje manteniendo el bloqueo.'],
    requisitos:['Mucha fuerza de dorsal y core.','Invertida sin esfuerzo.'],
    errores:['Separar el brazo del cuerpo y perder el bloqueo.'] },

  { id:'cue-caida-sirena', nombre:'Caída de sirena', alias:'Mermaid drop', italiano:'Caduta da sirena', aparato:'cuerda', nivel:3, desde:['cue-sirena'], final:true, dinamico:true,
    pasos:['Monta la envoltura de sirena y revísala.','Compacta manteniendo la forma.','Suelta la envoltura y frena arqueando con el cuerpo tenso.'],
    requisitos:['Sirena automatizada.','Supervisión.'],
    errores:['Cuerpo blando al recibir.'],
    seguridad:'Colchoneta y supervisión siempre. Monta la caída primero a baja altura.' },

  { id:'cue-giro-llave-pie', nombre:'Giro en llave de pie', alias:'Footlock spin', italiano:'Spin da chiave di piede', aparato:'cuerda', nivel:1, desde:['cue-llave-pie'], dinamico:true,
    pasos:['Monta la llave de pie y verifica la vuelta.','Agarra la cuerda con las dos manos y pega el cuerpo a ella.','Quien está abajo gira la cuerda: compacta el cuerpo para girar más rápido y ábrelo para frenar.','Al terminar, fija la mirada en un punto para recuperar la orientación.'],
    requisitos:['Llave de pie en cuerda fiable.','Alguien que sepa girar la cuerda desde abajo.'],
    errores:['Separarse de la cuerda y aflojar la llave con la fuerza del giro.'],
    seguridad:'El giro marea: empieza con pocas vueltas, para en cuanto te marees y baja con calma.' },

  { id:'cue-rodadas-cadera', nombre:'Rodadas en llave de cadera en cuerda', alias:'Hip key rolls', italiano:'Giri in chiave di ventre', otros:['Rolls de cadera','Hip rolls'], aparato:'cuerda', nivel:2, desde:['cue-llave-cadera'], dinamico:true,
    pasos:['Monta la llave de cadera y comprueba que la cuerda está en el pliegue, no en la cintura.','Agarra la cuerda por encima y lleva el peso hacia atrás para iniciar la rodada.','Gira alrededor de la cuerda con las piernas juntas y el abdomen activo.','Recoloca la envoltura antes de encadenar la siguiente vuelta.'],
    requisitos:['Llave de cadera en cuerda automatizada.'],
    errores:['Envoltura alta en la cintura que se desplaza al girar.','Encadenar vueltas sin revisar.'],
    seguridad:'La cuerda roza más que la tela: ropa larga en cadera y piernas, y empieza a baja altura.' },

  { id:'cue-caida-cadera', nombre:'Caída de llave de cadera', alias:'Hip key drop', italiano:'Caduta da chiave di ventre', aparato:'cuerda', nivel:3, desde:['cue-llave-cadera'], final:true, dinamico:true,
    pasos:['Monta la envoltura de la caída como te la ha enseñado tu profe y revísala.','Compacta manteniendo la forma.','Suelta y deja que la cuerda se desenrolle con el cuerpo tenso.','Frena con la cadera y el abdomen activos al final del recorrido.'],
    requisitos:['Llave de cadera en cuerda perfecta.','Supervisión de tu profe.'],
    errores:['Envoltura incompleta.','Cuerpo blando al frenar.'],
    seguridad:'Colchoneta y supervisión siempre. La cuerda quema: ropa larga y nunca piel descubierta en la zona de la envoltura.' },

  { id:'cue-lazo-muneca', nombre:'Lazo de muñeca', alias:'Hand loop', italiano:'Cappio al polso', otros:['Lazo de mano','Wrist loop','Loop'], aparato:'cuerda', nivel:2,
    pasos:['Haz el lazo en la cuerda a la altura que te marque tu profe y comprueba que no se corre.','Mete la mano hasta que el lazo quede ajustado en la muñeca y agarra la cuerda por encima.','Cuelga con el hombro activo, lejos de la oreja.','Usa la otra mano en la cuerda para estabilizarte hasta que la colgada sea sólida.'],
    requisitos:['Colgada a un brazo en barra.','Hombros activos en colgadas largas.'],
    errores:['Lazo flojo que se escurre hacia la mano.','Hombro pasivo, colgando de la articulación.'],
    seguridad:'Toda la carga va a una muñeca y un hombro: revisa el lazo antes de cada subida y empieza con tiempos cortos.' },

  { id:'cue-piruetas', nombre:'Piruetas', alias:'Spins', italiano:'Spin', otros:['Pirouettes','Giros','Vueltas'], aparato:'cuerda', nivel:2, desde:['cue-lazo-muneca'], dinamico:true,
    pasos:['Desde el lazo de muñeca, pega el cuerpo a la cuerda en línea con el brazo.','Inicia el giro con un impulso de cadera, o deja que alguien gire la cuerda desde abajo.','Cierra el cuerpo (brazo libre y piernas pegados) para girar más rápido y ábrelo para frenar.','Frena del todo antes de cambiar de figura o bajar.'],
    requisitos:['Lazo de muñeca sólido.','Giro en llave de pie cómodo.'],
    errores:['Separarse del eje y convertir el giro en un balanceo.','Dejar que el hombro ceda con la fuerza del giro.'],
    seguridad:'Marea y carga mucho el hombro: pocas vueltas al principio y para en cuanto te marees.' },

  { id:'cue-fuetes', nombre:'Fuetes', alias:'Fouettés', italiano:'Fouetté', otros:['Fouetté'], aparato:'cuerda', nivel:3, desde:['cue-lazo-muneca'], dinamico:true,
    pasos:['Desde el lazo de muñeca, genera un balanceo circular alrededor de la cuerda.','En cada vuelta, lanza las piernas hacia fuera y recógelas para dar el latigazo.','Mantén el hombro del lazo activo y el cuerpo largo en todas las vueltas.','Reduce el impulso poco a poco hasta quedarte quieta antes de soltar.'],
    requisitos:['Piruetas controladas.','Mucha fuerza de hombro y de agarre.','Supervisión de tu profe.'],
    errores:['Hombro que cede en el latigazo.','Parar o soltar de golpe.'],
    seguridad:'Fuerza centrífuga alta sobre la muñeca y el hombro. Solo con tu profe, con el lazo revisado y espacio libre alrededor.' },

  { id:'cue-mortal', nombre:'Mortal en lazo de muñeca', alias:'Somersault', italiano:'Salto mortale nel cappio', otros:['Salto mortal','Flip'], aparato:'cuerda', nivel:3, desde:['cue-lazo-muneca'], final:true, dinamico:true,
    pasos:['Desde el lazo de muñeca, genera un balanceo controlado con el cuerpo largo.','En el punto que te marque tu profe, agrupa las rodillas al pecho.','Rota alrededor del agarre con el brazo del lazo estirado y el hombro activo.','Abre el cuerpo para recibir y frena el balanceo.'],
    requisitos:['Fuetes y piruetas controlados.','Mortal en suelo o cama elástica.','Supervisión directa de tu profe.'],
    errores:['Agrupar tarde y quedarse sin rotación.','Recibir con el hombro pasivo.'],
    seguridad:'La figura con más riesgo de la cuerda. Nunca sin supervisión directa, colchoneta gruesa y progresiones previas en suelo.' },

  { id:'cue-trepada-pinza', nombre:'Trepada sin piernas', alias:'Straddle climb', otros:['Pike climb','Trepada en pinza','Rope climb without legs'], aparato:'cuerda', nivel:3,
    pasos:['Colgada de la cuerda, sube las piernas estiradas hasta la horizontal, en straddle o en carpa.','Sube una mano por encima de la otra sin bajar las piernas.','Sigue mano a mano, con los hombros activos y las piernas quietas.'],
    requisitos:['L colgada 10 segundos.','Dominadas.'],
    progresion:['Apréndela primero bajando: mano a mano hacia abajo, con las piernas arriba.','Subiendo, con las rodillas dobladas (agrupada).','Subiendo, con las piernas estiradas en straddle o en carpa.'],
    errores:['Dejar caer las piernas al cambiar de mano.','Balancearse para subir.'] },

  { id:'cue-bandera', nombre:'Bandera en cuerda', alias:'Flag', otros:['Rope flag'], aparato:'cuerda', nivel:3,
    pasos:['Agarra la cuerda con las dos manos, una arriba y otra más abajo, con los brazos estirados.','Empuja la mano de abajo hacia abajo y hacia fuera, con el brazo a 90° del cuerpo o algo más, nunca menos.','Separa el cuerpo de la cuerda, de lado y en línea, con los dos brazos estirados y tensos.'],
    requisitos:['Colgada activa sólida.','Plancha lateral en el suelo 30 segundos.'],
    errores:['Doblar los brazos.','Cerrar el brazo de abajo por debajo de 90°.','Cadera caída que rompe la línea.'],
    seguridad:'Mucha carga en los hombros: empieza con el cuerpo casi vertical y ábrelo poco a poco.' },

  { id:'cue-colgada-corvas', nombre:'Colgada de corvas en cuerda', alias:'Hocks hang', otros:['Knee hang','Colgada de rodillas'], aparato:'cuerda', nivel:2, desde:['cue-trepada'],
    pasos:['Desde la trepada en una pierna, engancha la cuerda con la corva de la otra.','Con la mano de abajo, pasa por debajo de las rodillas y empuja la cuerda hacia arriba mientras las rodillas la aprietan.','Baja la cadera con las puntas estiradas, apretando la cuerda detrás de las rodillas.','Suelta una mano y luego, despacio, la otra: cuelga cabeza abajo.'],
    requisitos:['Trepada en cuerda.','Invertida en cuerda.'],
    progresion:['Desde la trepada, a poca altura.','Desde un lazo de cuerda: pasa las piernas estiradas y algo separadas por el lazo, con las rodillas mirando arriba antes de doblarlas.'],
    errores:['Dejar mucho rato la mano de abajo: tira de la cuerda y la saca de las corvas.','Puntas sueltas: estíralas para cerrar el enganche.'],
    seguridad:'Solo te sujetan las corvas: apréndela a poca altura y con colchoneta.' },

  { id:'cue-rueda-corvas', nombre:'Rueda de corvas', alias:'Hocks cartwheel', aparato:'cuerda', nivel:3, desde:['cue-colgada-corvas'], final:true, dinamico:true,
    pasos:['Desde la colgada de corvas, pasa la cuerda por delante del cuerpo y alrededor de la espalda.','Agarra con una mano la cuerda más cercana a las rodillas y con la otra la cola, lejos, por encima de la cabeza.','Suelta las piernas, mejor una y luego la otra: el cuerpo rueda de lado.','Abajo, arquea la espalda, mira arriba y abre los brazos en un crucifijo fuerte.'],
    requisitos:['Colgada de corvas en cuerda sólida.','Crucifijo.','Supervisión de tu profe.'],
    progresion:['Con media vuelta de envoltura.','Soltando una pierna y luego la otra.','Soltando las dos piernas a la vez.'],
    errores:['Cuerpo blando al rodar.','No abrir los brazos al final: el crucifijo es lo que te frena.'],
    seguridad:'Colchoneta y supervisión. Empieza con media vuelta de envoltura y a poca altura.' },

  { id:'cue-catcher', nombre:'Catcher', alias:'Catcher’s', otros:['Catchers','Catcher’s hang','Medio catcher'], aparato:'cuerda', nivel:2, desde:['cue-invertida'],
    pasos:['Invierte y engancha la cuerda con la corva de una pierna: la cadera sube por encima de las manos.','Sujeta la cuerda en la ingle con la mano de abajo y busca la cola por encima de la cabeza, no por detrás de la espalda.','En cuanto agarres la cola, suelta la mano de la ingle.','Cuelga cabeza abajo con la cadera nivelada y relajada, y el cuerpo recto hacia el suelo.'],
    requisitos:['Invertida en cuerda sin impulso.','Llave de cadera en cuerda.'],
    progresion:['Medio catcher: solo hasta agarrar la cola, y deshaz.','Catcher completo, con las rodillas juntas.','Variantes: rodillas separadas o las dos piernas estiradas.'],
    errores:['Buscar la cola por detrás de la espalda.','Dejar la mano en la ingle después de agarrar la cola.','Cadera torcida: nivélala para colgar recta.'] },

  { id:'cue-stag', nombre:'Stag', alias:'Stag', aparato:'cuerda', nivel:2, desde:['cue-catcher'],
    pasos:['Desde el catcher, pega el cuerpo a la cuerda, sin dejar que se separe.','Pasa el brazo por debajo de la rodilla contraria y agarra la cuerda.','Barre la pierna estirada hacia abajo para incorporarte, apretando la cuerda detrás de la rodilla.','Ya derecha, abre el brazo libre y la pierna estirada.'],
    requisitos:['Catcher sólido.'],
    errores:['Dejar que el cuerpo se separe de la cuerda.','Aflojar la corva al incorporarte: la cuerda se escapa.'] },

  { id:'cue-caida-catcher', nombre:'Caída de catcher', alias:'Catcher’s drop', aparato:'cuerda', nivel:3, desde:['cue-catcher'], final:true, dinamico:true,
    pasos:['Desde el catcher, tira de la cuerda en la cadera hasta hacer un lazo de unos 60 cm.','A la vez, sujeta la cuerda en la ingle y junta las rodillas.','Suelta las manos y cae: el lazo se recoge hasta frenarte.','Recibe con el cuerpo tenso y las rodillas juntas.'],
    requisitos:['Catcher automatizado.','Supervisión de tu profe.'],
    errores:['Separar las rodillas al caer.','Hacer el lazo más largo de lo que controlas: más lazo, más caída.'],
    seguridad:'Colchoneta y supervisión siempre. Empieza con un lazo corto y a poca altura.' },

  { id:'cue-estrella-mar', nombre:'Estrella de mar', alias:'Starfish', otros:['Catcher’s baby drop','Baby drop'], aparato:'cuerda', nivel:3, desde:['cue-catcher'], final:true, dinamico:true,
    pasos:['Desde el catcher, pasa la cuerda por delante del cuerpo.','Estira brazos y piernas en estrella, con todo el cuerpo tenso.','Suelta y deja que el cuerpo ruede de lado con la estrella marcada.','Recibe cabeza abajo cuando la cuerda te frene, sin perder la forma.'],
    requisitos:['Catcher automatizado.','Supervisión de tu profe.'],
    errores:['Perder la tensión de la estrella mientras ruedas.','Soltar antes de tener la cuerda por delante.'],
    seguridad:'Es la caída más pequeña del catcher, pero sigue siendo una caída: colchoneta, poca altura y tu profe delante.' },

  { id:'cue-equilibrio-frontal', nombre:'Equilibrio frontal en cuerda', alias:'Front balance', italiano:'Front balance', aparato:'cuerda', nivel:2, desde:['cue-trepada','cue-llave-pie'],
    pasos:['De pie en la cuerda, baja rápido la mano de abajo hasta debajo de la cadera, para hacerte un asiento con la cuerda.','A la vez, lleva las dos piernas a un lado de la cuerda.','Dóblate por la mitad rápido y suelta enseguida la mano de arriba.'],
    requisitos:['Trepada o llave de pie cómodas.','Fuerza de abdomen.'],
    errores:['Hacer el asiento despacio: la cuerda se escapa de la cadera.','Quedarte con la mano de arriba agarrada: el equilibrio no llega.'] },

  { id:'cue-back-balance', nombre:'Equilibrio de espalda en cuerda', alias:'Back balance', italiano:'Back balance', aparato:'cuerda', nivel:3, desde:['cue-catcher'],
    pasos:['Desde el medio catcher, coloca la cuerda sobre la cadera, no en la cintura.','Estira el brazo de abajo y empuja con él contra la cadera.','Con el cuerpo en su sitio, suelta la mano de arriba, echa la cabeza atrás y lleva el peso del brazo más allá de la cabeza.'],
    requisitos:['Catcher sólido.','Movilidad de espalda y hombros.'],
    progresion:['Si te falta flexibilidad, abre y dobla un poco las piernas.','Con las piernas estiradas.'],
    errores:['Cuerda en la cintura en vez de en la cadera.','Doblar el brazo de abajo.'] },

  { id:'tra-subida', nombre:'Subida a la barra', alias:'Pullover', italiano:'Salita in capovolta', otros:['Pull over','Subida de barriga'], aparato:'trapecio', nivel:1, desde:['tra-batidos'], inicio:true,
    pasos:['Agarra la barra con las manos a la anchura de los hombros y empieza a tirar.','Apunta con las rodillas a la barra a la vez que tiras con los brazos, y pasa las piernas por encima.','Lleva la cadera a la barra y, mientras los pies bajan por el otro lado, sube el tronco hasta quedar en apoyo, con los brazos estirados.'],
    requisitos:['Colgada activa.','Compactar colgada.'],
    progresion:['Primero desde los batidos: el balanceo te ayuda a subir.','Después desde parada, sin batido: pide bastante más fuerza.'],
    errores:['Impulsar con las piernas sin activar el abdomen.','Tirar con los brazos tarde, cuando las piernas ya han subido.','Barra por debajo de la cadera al rodar.'] },

  { id:'tra-sentada', nombre:'Sentada en barra', alias:'Sit', italiano:'Seduta', otros:['Sentado','Seat','Sitting'], aparato:'trapecio', nivel:1, desde:['tra-subida'],
    pasos:['Desde el apoyo, pasa las piernas por delante de la barra y siéntate con la barra bajo los isquios.','Agarra las cuerdas a la altura del pecho.','Alarga la columna y encuentra el equilibrio.'],
    requisitos:['Subida a la barra.'],
    errores:['Sentarse demasiado atrás y perder el equilibrio.'] },

  { id:'tra-colgada-rodillas', nombre:'Colgada de rodillas', alias:'Knee hang', italiano:'Doppia poplitea', otros:['Colgada de corvas','Hock hang','Hocks'], aparato:'trapecio', nivel:1, desde:['tra-sentada','tra-skinners','tra-voltereta-adelante','tra-subida-corvas'],
    pasos:['Desde sentada, échate atrás con las manos en las cuerdas hasta tener la barra en las corvas.','Sujétate a las cuerdas mientras bajas el tronco.','Deja caer los brazos cuando el enganche esté firme.'],
    requisitos:['Sentada estable.'],
    errores:['Enganchar con la corva demasiado abierta.','Cadera echada atrás: empújala hacia delante para que las corvas agarren bien la barra.'],
    seguridad:'Baja siempre el tronco con las manos en las cuerdas, nunca soltándote de golpe.' },

  { id:'tra-nido', nombre:'Nido', alias:"Bird's nest", italiano:'Nido', otros:['Nido de pájaro','Nest'], aparato:'trapecio', nivel:2, desde:['tra-batidos'],
    pasos:['Colgada de la barra con las manos, sube las piernas agrupadas hasta quedar cabeza abajo.','Engancha los empeines en las cuerdas, uno en cada una, por encima de las manos.','Empuja la cadera hacia delante y arquea la espalda: tripa hacia el suelo, pecho al frente y una curva continua de los hombros a la cadera.'],
    requisitos:['Colgada activa de la barra.','Subir las piernas agrupadas colgada de las manos.','Movilidad de espalda.'],
    progresion:['Primero con las manos en la barra.','Cuando la postura sea cómoda, con las manos en las cuerdas.'],
    errores:['Forzar la lumbar en vez de repartir el arco.','Doblar las rodillas: las piernas van estiradas.'] },

  { id:'tra-media-luna', nombre:'Media luna', alias:'Half moon', italiano:'Mezzaluna', aparato:'trapecio', nivel:2, desde:['tra-sentada','tra-skinners','tra-voltereta-adelante','tra-subida-corvas'],
    pasos:['Desde sentada, pasa una pierna por fuera de la cuerda.','Engancha la corva y deja caer el tronco hacia el lado.','Estira la pierna libre y abre el pecho.'],
    requisitos:['Sentada estable.'],
    errores:['Cadera girada que rompe la línea.'] },

  { id:'tra-angel', nombre:'Gacela', alias:'Gazelle', italiano:'Gazzella', aparato:'trapecio', nivel:2, desde:['tra-sentada','tra-skinners','tra-voltereta-adelante','tra-subida-corvas'],
    pasos:['Desde sentada, ponte de lado sobre la barra, con la barra entre los glúteos, y estira una pierna a lo largo de ella, con el tobillo por fuera de la cuerda.','Dobla la otra pierna, con la cuerda entre la rodilla y el cuerpo.','Déjate caer hacia atrás por debajo de la barra y abre los brazos.'],
    requisitos:['Sentada estable.','Colgada de rodillas.'],
    errores:['Apoyo inestable en la barra.','Dejarse caer sin la cuerda bien sujeta entre la rodilla y el cuerpo.'] },

  { id:'tra-amazona', nombre:'Amazona', alias:'Amazon', italiano:'Amazzone', aparato:'trapecio', nivel:2, desde:['tra-sentada','tra-skinners','tra-voltereta-adelante','tra-subida-corvas'],
    pasos:['Desde sentada junto a una cuerda, pásala por detrás del cuello.','Inclínate hacia fuera: la cuerda queda atrapada entre el cuello y el hombro.','Estira hacia abajo el brazo de ese lado hasta agarrar la barra, y suelta la otra mano.'],
    requisitos:['Sentada estable.','Hombros estables.'],
    progresion:['Primero con la otra mano en la cuerda, de apoyo.','Cuando la postura sea estable, suéltala y estira el brazo libre.'],
    errores:['Dejar que la cuerda suba hacia la garganta en vez de quedar entre el cuello y el hombro.'] },

  { id:'tra-molinillo', nombre:'Molinillo', alias:'Mill circle', italiano:'Mulinello', otros:['Molino','Stride circle'], aparato:'trapecio', nivel:2, desde:['tra-sentada','tra-skinners','tra-voltereta-adelante','tra-subida-corvas'], dinamico:true,
    pasos:['Desde sentada, pasa una pierna por detrás de la barra: quedas a horcajadas, con una pierna delante y otra detrás.','Agarra la barra con las dos manos, a los lados del cuerpo, estira los brazos y abre las piernas: la barra queda en la ingle.','Lánzate hacia delante con el pecho alto y gira alrededor de la barra, con las piernas abiertas en tijera.','Vuelve arriba, otra vez apoyada a horcajadas, y frena con los brazos estirados.'],
    requisitos:['Sentada estable.','Apoyo en la barra con los brazos estirados.'],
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

  { id:'tra-caida-espalda', nombre:'Caída de espalda', alias:'Drop to hocks', italiano:'Caduta indietro in poplitea', aparato:'trapecio', nivel:3, desde:['tra-sentada','tra-skinners','tra-voltereta-adelante','tra-subida-corvas'], dinamico:true,
    pasos:['Desde sentada, con las manos en las cuerdas, echa el tronco un poco atrás.','Suelta y déjate caer hacia atrás con control: la barra resbala hasta las corvas.','Frena el movimiento con las piernas y el abdomen.'],
    requisitos:['Colgada de rodillas sólida.','Fuerza de isquios.'],
    errores:['Soltar el control y caer de golpe.'],
    seguridad:'Colchoneta y progresión: primero el movimiento a medio recorrido, con las manos siempre disponibles.' },

  { id:'tra-batidos', nombre:'Batidos', alias:'Beats', italiano:'Slanci', otros:['Balanceos','Swings'], aparato:'trapecio', nivel:1, dinamico:true,
    pasos:['Cuelga de la barra con agarre activo y los hombros encajados.','Arquea ligeramente llevando las piernas hacia atrás.','Pasa a posición hueca llevando las piernas hacia delante.','Encadena el movimiento desde el abdomen, sin doblar los codos, y frena antes de soltar.'],
    requisitos:['Colgada activa 30 segundos.'],
    errores:['Generar el impulso con los brazos en vez de con el cuerpo.','Hombros subidos hacia las orejas: bájalos para que el cuello quede largo.','Piernas y lumbar sueltas: el batido sale del cuerpo tenso, llevando las piernas hacia abajo y atrás.','Soltar la barra en pleno balanceo.'],
    seguridad:'Suelta siempre con el cuerpo quieto, nunca en el punto alto del balanceo.' },

  { id:'tra-vuelta-cadera', nombre:'Vuelta de cadera atrás', alias:'Back hip circle', italiano:'Giro addominale indietro', otros:['Vuelta de cadera','Hip circle'], aparato:'trapecio', nivel:2, desde:['tra-subida','tra-equilibrio-frontal'], dinamico:true,
    pasos:['Desde la subida, quédate en apoyo con la barra en la cadera y los brazos estirados.','Lleva las piernas un poco atrás y déjalas volver hacia la barra.','Gira hacia atrás alrededor de la barra manteniéndola pegada a la cadera.','Termina otra vez en apoyo con los brazos estirados.'],
    requisitos:['Subida a la barra limpia.','Buena fuerza de agarre.'],
    errores:['Separar la cadera de la barra durante el giro.','Doblar los codos.'] },

  { id:'tra-corvas-talones', nombre:'Caída de corvas a talones', alias:'Hocks to heels', italiano:'Caduta da poplitea ai talloni', otros:['Corvas a talones','Caída a talones','Knee hang to heel hang'], aparato:'trapecio', nivel:3, desde:['tra-colgada-rodillas'], final:true, dinamico:true,
    pasos:['Desde colgada de rodillas, genera un balanceo controlado.','En el punto que te marque tu profe, suelta las corvas.','Deja que la barra resbale hasta el bloqueo de talones con los pies en flexión.','Recibe con los tobillos firmes y el cuerpo tenso.'],
    requisitos:['Colgada de tobillos sólida y verificada.','Supervisión de tu profe.'],
    errores:['Pies relajados que no bloquean.','Soltar las corvas fuera de tiempo.'],
    progresion:['Colgada de talones estática, primero con loncha (el arnés con cuerda que sujeta tu profe): abre despacio y sube siempre con la cabeza primero.','La caída desde un balanceo pequeño, también con loncha.','Sin loncha, solo cuando tu profe lo vea claro.'],
    seguridad:'De los dinámicos con más riesgo del trapecio. Nunca sin colchoneta gruesa, supervisión directa y progresiones previas.' },

  { id:'tra-equilibrio-frontal', nombre:'Equilibrio frontal', alias:'Front balance', italiano:'Front balance', aparato:'trapecio', nivel:2, desde:['tra-subida','tra-vuelta-cadera'],
    pasos:['Desde el apoyo, con las manos en la barra, desliza la barra hasta justo debajo de los huesos de la cadera.','Inclina el tronco hacia delante mientras las piernas, estiradas y juntas, suben por detrás.','En el punto de equilibrio, suelta las manos y abre los brazos: pecho alto y glúteos apretados.'],
    requisitos:['Subida a la barra con un apoyo estable.','Fuerza de espalda y glúteos: superman y extensiones en el suelo.'],
    progresion:['Busca el punto de equilibrio con las manos en las cuerdas.','Suelta una mano y luego la otra.'],
    errores:['Dejar caer el pecho: mantenlo alto.','Glúteos y piernas sueltos: la línea se rompe y pierdes el equilibrio.','Apoyar en la tripa: el apoyo va justo debajo de los huesos de la cadera, aunque el punto exacto cambia de una persona a otra.'],
    seguridad:'Si pierdes el equilibrio, caes de cabeza hacia delante: practícalo con las manos cerca de las cuerdas y colchoneta debajo.' },

  { id:'tra-equilibrio-sentada', nombre:'Equilibrio sentada', alias:'Seat balance', italiano:'Seat balance', aparato:'trapecio', nivel:2, desde:['tra-sentada','tra-skinners','tra-voltereta-adelante','tra-subida-corvas'],
    pasos:['Sentada con las manos en las cuerdas, échate un poco atrás hasta apoyarte en la base de la pelvis.','Sube las rodillas y aprieta el abdomen.','Suelta las manos y estira las piernas: mantén el equilibrio moviéndolas lo mínimo.'],
    requisitos:['Sentada estable.','V en el suelo (piernas y tronco arriba) 10 segundos.'],
    progresion:['Con las rodillas dobladas y las manos cerca de las cuerdas.','Con las piernas estiradas.'],
    errores:['Quedarse sentada sobre los muslos: el apoyo va en la base de la pelvis.','Corregir el equilibrio con grandes movimientos de piernas.','Abdomen suelto.'] },

  { id:'tra-equilibrio-espalda', nombre:'Equilibrio de espalda', alias:'Back balance', italiano:'Back balance', aparato:'trapecio', nivel:3, desde:['tra-sentada','tra-equilibrio-sentada','tra-skinners','tra-voltereta-adelante','tra-subida-corvas'],
    pasos:['Sentada con las manos en las cuerdas, desliza la cadera hacia delante hasta tener la barra bajo el coxis.','Échate atrás y alarga el cuerpo de las costillas a los pies, con las piernas arriba y las manos todavía en las cuerdas.','En el punto de equilibrio, suelta las manos y deja caer los brazos hacia el suelo, con los hombros en vertical.'],
    requisitos:['Equilibrio sentada estable.','Movilidad de hombros y espalda.'],
    errores:['Cerrar la cadera: el cuerpo va largo, de las costillas a los pies.','Apoyar en la cintura en vez de en el coxis (el punto exacto cambia de una persona a otra).'],
    seguridad:'Si pierdes el equilibrio, caes de espaldas y de cabeza: apréndelo a poca altura, con colchoneta y alguien que te asegure.' },

  { id:'tra-voltereta-atras', nombre:'Voltereta atrás a de pie', alias:'Backward roll to stand', italiano:'Capovolta indietro', otros:['Backward roll from sitting','Back roll'], aparato:'trapecio', nivel:2, desde:['tra-sentada','tra-skinners','tra-voltereta-adelante','tra-subida-corvas'],
    pasos:['Sentada, agarra las cuerdas bien arriba con los brazos estirados.','Sube las piernas y tira con los brazos: rueda hacia atrás hasta quedar cabeza abajo, en carpa.','Sigue rodando hasta apoyar las puntas de los pies en la barra.','Desenrolla el cuerpo hasta quedar de pie en la barra, con las manos en las cuerdas.'],
    requisitos:['Sentada estable.','Invertida o subida de piernas colgada.'],
    errores:['Agarrar bajo, con los brazos doblados: estíralos y agarra alto.','Soltar la tensión cuando los pies llegan a la barra.'] },

  { id:'tra-voltereta-adelante', nombre:'Voltereta adelante a sentada', alias:'Forward roll to sit', italiano:'Capovolta avanti', otros:['Forward roll from stand'], aparato:'trapecio', nivel:2, desde:['tra-voltereta-atras','tra-de-pie'],
    pasos:['De pie en la barra con las manos en las cuerdas, dóblate por la cadera hasta quedar en carpa.','Levanta los pies de la barra y rueda hacia delante, cabeza abajo.','Tira con los brazos para llegar sentada a la barra.'],
    requisitos:['De pie en la barra estable (voltereta atrás).','Fuerza para tirar con los brazos.'],
    errores:['Soltar las cuerdas o aflojar los brazos al rodar.','Llegar a la barra de golpe: frena tirando con los brazos.'] },

  { id:'tra-equilibrio-rodillas', nombre:'Equilibrio de rodillas', alias:'Knee balance', italiano:'Knee balance', aparato:'trapecio', nivel:3, desde:['tra-voltereta-atras','tra-de-pie'],
    pasos:['De pie en la barra con las manos en las cuerdas, baja hasta apoyar las rodillas: la barra queda bajo la cabeza de la tibia, justo debajo de la rodilla.','Lleva la cadera atrás hasta encontrar el equilibrio, con las manos aún en las cuerdas.','Suelta las manos y estira los brazos al frente.'],
    requisitos:['De pie en la barra estable.','Equilibrio sentada.'],
    errores:['Cadera adelantada: llévala atrás.','Apoyar la rótula en vez de la tibia: duele y resbala.'],
    seguridad:'Si pierdes el equilibrio, agárrate a las cuerdas antes de caer. Colchoneta y poca altura hasta que sea estable.' },

  { id:'tra-skinners', nombre:'De corvas a sentada', alias:'Skinners', otros:['Skinners to sit'], aparato:'trapecio', nivel:2, desde:['tra-colgada-rodillas','tra-caida-espalda'],
    pasos:['Colgada de rodillas, con la barra bien sujeta en las corvas, pasa las manos por debajo de la barra y agarra las cuerdas.','Tira hacia atrás y rueda agrupada alrededor de la barra, sin soltar las corvas.','Sigue rodando hasta quedar sentada en la barra.'],
    requisitos:['Colgada de rodillas sólida.','Subir las rodillas al pecho colgada de las manos.'],
    progresion:['Desde colgada de rodillas quieta.','Desde un batido de corvas: al final del balanceo lleva el pecho a la barra y sigue igual.','Con una sola pierna en la barra: la libre ayuda a coger impulso, y la de la corva no se suelta hasta estar sentada.'],
    errores:['Soltar las corvas antes de estar sentada.','Tirar solo con los brazos, sin agruparte.'] },

  // De aquí al final del trapecio, figuras sacadas de la «Méthodologie trapézoïdale»
  // de Yvette Challande (subidas, de pie en la barra, planchas, cruces y salidas).
  { id:'tra-subida-corvas', nombre:'Subida por corvas', alias:'Monkey roll', italiano:'Monkey roll', otros:['Subida clásica'], aparato:'trapecio', nivel:1, desde:['tra-batidos'], inicio:true,
    pasos:['Cuelga de la barra con las manos a la anchura de los hombros y sube las piernas estiradas hasta la L.','Agrupa y rueda hacia atrás, con las piernas entre las cuerdas, hasta quedar cabeza abajo con la cadera junto a la barra.','Lleva las piernas por encima de la barra y dobla las rodillas para engancharla en las corvas, sin soltar las manos.','Suelta las manos y cuelga de las corvas, con los brazos largos hacia el suelo.','Enróllate hacia arriba con el abdomen hasta agarrar las cuerdas por encima de la barra.','Tira de las cuerdas y pasa la cadera por encima de la barra hasta quedar sentada.'],
    requisitos:['Colgada activa 20 segundos.','Subir las piernas a la L colgada.','Colgada de rodillas.'],
    errores:['Enganchar las corvas sin pasar antes los muslos por encima de la barra: se quedan cortas y resbalan.','Soltar las manos antes de notar las dos corvas apretadas.','Subir tirando solo de los brazos en vez de enrollarse con el abdomen.'],
    seguridad:'Es la subida de base del trapecio: hazla primero con la barra baja y colchoneta. Si una corva no engancha, no sueltes las manos.' },

  { id:'tra-straddle', nombre:'Straddle bajo la barra', alias:'Straddle', italiano:'Straddle', otros:['Invertida en straddle','Inverted straddle','Straddle under the bar'], aparato:'trapecio', nivel:1, desde:['tra-batidos'], inicio:true,
    pasos:['Colgada de la barra con las manos a la anchura de los hombros, sube las piernas hasta quedar cabeza abajo, con la cadera junto a la barra y las piernas juntas hacia el techo.','Abre las piernas por fuera de los brazos y estíralas hacia el techo, en V.','Bájalas abiertas hasta la horizontal, estiradas y con los pies en punta, con la cadera a la altura de la barra.'],
    requisitos:['Colgada activa 20 segundos.','Subir las piernas a la L colgada.'],
    errores:['Doblar los codos para subir: tira con el abdomen, no con los brazos.','Dejar caer la cadera y que las piernas se cierren.'] },

  { id:'tra-una-corva', nombre:'Colgada de una corva', alias:'Single knee hang', italiano:'Singola poplitea', otros:['Colgada de una rodilla','One knee hang'], aparato:'trapecio', nivel:2, desde:['tra-colgada-rodillas'],
    pasos:['Desde la colgada de rodillas, flexiona fuerte las dos rodillas: talones hacia los glúteos.','Sin aflojar la otra corva, desengancha una pierna y estírala hacia el techo.','Abre los brazos y alarga el cuerpo hacia el suelo, con la rodilla que sujeta bien cerrada.'],
    requisitos:['Colgada de rodillas sin manos, estable, 20 segundos.'],
    errores:['Aflojar la rodilla que sujeta: el talón va siempre hacia el glúteo.','Soltar la pierna de golpe en vez de deslizarla.'],
    seguridad:'Practícala a poca altura y con colchoneta. Si notas que la corva resbala, vuelve a enganchar la otra pierna antes de hacer nada más.' },

  { id:'tra-de-pie', nombre:'De pie en la barra', alias:'Standing', otros:['Equilibrio de pie','Stand'], aparato:'trapecio', nivel:1, desde:['tra-sentada','tra-subida-corvas','tra-skinners','tra-voltereta-adelante'],
    pasos:['Desde sentada, sube las manos por las cuerdas por encima de la cabeza.','Sin mover las manos, tira de las cuerdas, sube la cadera y apoya los pies en la barra, junto a las cuerdas: quedas en cuclillas.','Estira las piernas hasta quedar de pie, con las manos a la altura de los hombros.','Para el equilibrio, suelta una mano y abre ese brazo.'],
    requisitos:['Sentada estable.'],
    errores:['Pisar la barra con la punta del pie: apoya el arco.','Dejar la cadera atrás, lejos de las cuerdas.'],
    seguridad:'De pie estás muy alta: los primeros días, con el trapecio bajo y colchoneta, y siempre con una mano en una cuerda.' },

  { id:'tra-cruz-espalda', nombre:'Cruz por detrás', alias:'Crossback', italiano:'Croce dietro', otros:['Cross back'], aparato:'trapecio', nivel:2, desde:['tra-de-pie','tra-voltereta-atras'],
    pasos:['De pie en la barra, agarra cada cuerda a la altura de los hombros.','Gira media vuelta junto con la barra, empujándola con los pies: las cuerdas se cruzan en X a tu espalda. Sube las manos por las cuerdas.','Deja que el cruce quede a media espalda, con cada cuerda bajo una axila, y agarra las cuerdas junto a los hombros.','Empuja la barra atrás con los pies, inclínate adelante sobre el cruce y abre los brazos.'],
    requisitos:['De pie en la barra estable.','Hombros fuertes y sin dolor.'],
    errores:['Que el cruce suba hacia el cuello: tiene que quedar a media espalda, bajo las axilas.','Inclinarse sin empujar la barra atrás con los pies.'],
    seguridad:'Antes de soltar las manos, comprueba que el cruce está bajo las axilas y no en el cuello. Si sube, vuelve a agarrar las cuerdas y endereza el cuerpo.' },

  { id:'tra-estrella', nombre:'Estrella en las cuerdas', alias:'Star in the ropes', otros:['Estrella','Star','Splits in the ropes'], aparato:'trapecio', nivel:2, desde:['tra-de-pie','tra-voltereta-atras'],
    pasos:['De pie en la barra, sube las manos por las cuerdas por encima de la cabeza.','Pisa una cuerda con el arco del pie, por dentro, a la altura de la rodilla.','Pisa la otra y estira brazos y piernas en X, empujando las cuerdas hacia fuera.'],
    requisitos:['De pie en la barra estable.','Agarre fuerte.'],
    errores:['Pisar con la punta del pie: resbala por la cuerda.','Colgar de los brazos sin empujar con las piernas: la estrella se cierra.'] },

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
    requisitos:['Sentada estable.','Colgada activa.','Subir las piernas a la L colgada.'],
    errores:['Soltar una mano al rodar.','Bajar las piernas de golpe y salir balanceándose.'],
    seguridad:'Es la forma de bajar del trapecio con control: no saltes nunca desde sentada. Suelta solo cuando el cuerpo esté quieto y con los pies cerca del suelo.' },

  { id:'tra-bajada-delante', nombre:'Bajada por delante', alias:'Forward roll to hang', otros:['Salida de vientre'], aparato:'trapecio', nivel:1, desde:['tra-subida','tra-equilibrio-frontal','tra-vuelta-cadera'], final:true,
    pasos:['En apoyo, con la barra en la parte alta de los muslos y los brazos estirados.','Dobla la cadera sobre la barra y rueda hacia delante, despacio, sin soltar las manos.','Frena con el abdomen y deja las piernas por delante, en L.','Baja las piernas hasta la colgada, frena el balanceo y suelta con el cuerpo quieto.'],
    requisitos:['Subida a la barra.','Colgada activa.'],
    errores:['Rodar de golpe y que las manos se suelten.','Abrir la cadera antes de tiempo y salir balanceándose.'],
    seguridad:'Rueda despacio y con las manos bien cerradas: es la vuelta de la subida, hecha al revés.' },

  { id:'str-colgada', nombre:'Colgada activa en straps', alias:'Active hang', italiano:'Sospensione attiva', aparato:'straps', nivel:1,
    pasos:['Comprueba que los dos lazos están a la misma altura.','Mete cada mano en su lazo hasta que quede ajustado alrededor de la muñeca y agarra la correa por encima.','Cuelga con los brazos estirados y aleja los hombros de las orejas.','Mantén el cuerpo quieto, sin balancearte, de 10 a 20 segundos.'],
    requisitos:['Colgada activa en barra 30 segundos.'],
    errores:['Hombros pasivos, colgando de las articulaciones.','Lazo flojo que se desliza hacia la mano.'],
    seguridad:'Revisa los lazos antes de cada subida: si uno se escurre de la muñeca, te suelta. Empieza siempre con los pies cerca del suelo. Muchas figuras de straps se hacen con el aparato girando: apréndelas primero sin giro y añádelo cuando estén sólidas.' },

  { id:'str-un-brazo', nombre:'Colgada a un brazo', alias:'One-arm hang', italiano:'Sospensione a un braccio', otros:['Colgada a una mano','One arm hang','Single arm hang'], aparato:'straps', nivel:2, desde:['str-colgada'],
    pasos:['Desde colgada activa, aprieta la escápula del brazo que se queda.','Suelta poco a poco la otra mano, sin dejar caer el hombro.','Frena el giro con el abdomen y la mano libre pegada al cuerpo.','Vuelve a agarrar la segunda correa antes de que el hombro ceda.'],
    requisitos:['Colgada activa sólida en ambos brazos.','Colgada a un brazo en barra.'],
    errores:['Dejar que el hombro suba hacia la oreja.','Girar sin control.'],
    seguridad:'Mucha carga en un solo hombro: tiempos cortos y alterna lados.' },

  { id:'str-invertida', nombre:'Invertida en straps', alias:'Inversion', italiano:'Inversione', otros:['Inversión','Tuck inversion'], aparato:'straps', nivel:1, desde:['str-colgada'],
    pasos:['Desde colgada activa, lleva las rodillas al pecho con el abdomen.','Rueda la cadera hacia arriba con los brazos estirados y pegados al cuerpo.','Estira las piernas hacia el techo hasta quedar cabeza abajo.','Baja por el mismo camino, sin dejarte caer.'],
    requisitos:['Colgada activa estable.','Invertida en telas o cuerda.'],
    errores:['Separar los brazos del cuerpo.','Subir con impulso en vez de con el abdomen.'] },

  { id:'str-straddle', nombre:'Straddle invertido', alias:'Inverted straddle', italiano:'Inversione divaricata', otros:['Straddle','Straddle invertida'], aparato:'straps', nivel:1, desde:['str-invertida'],
    pasos:['Desde invertida, abre las piernas en straddle.','Mantén la cadera encima de los hombros.','Cierra las piernas para volver a la invertida.'],
    requisitos:['Invertida en straps.'],
    errores:['Dejar caer la cadera al abrir.'] },

  { id:'str-cascanueces', nombre:'Cascanueces', alias:'Nutcracker', italiano:'Nutcracker', aparato:'straps', nivel:2, desde:['str-invertida'],
    pasos:['Desde invertida, con los brazos estirados y pegados al cuerpo, abre las piernas.','Pasa las piernas de forma que una de las correas quede entre ellas.','Junta las piernas con la correa en medio, sin perder la tensión de los brazos.','Mantén la cadera encima de los hombros y vuelve a la invertida por el mismo camino.'],
    requisitos:['Invertida en straps controlada.','Straddle invertido.'],
    errores:['Dejar caer la cadera al pasar las piernas.','Enganchar la correa con el pie al volver a la invertida.'] },

  { id:'str-meathook', nombre:'Meat hook', alias:'Meathook', italiano:'Meat hook', otros:['Plancha invertida'], aparato:'straps', nivel:3, desde:['str-invertida'],
    pasos:['Desde invertida, bloquea los brazos pegados al cuerpo con el dorsal activo.','Lleva las piernas juntas y estiradas hacia un lado, fuera del eje de las correas.','Sujeta la línea del cuerpo con oblicuos y glúteo, sin que la cadera caiga.','Vuelve a la invertida por el mismo camino.'],
    requisitos:['Invertida en straps sin impulso.','Mucha fuerza de dorsal y oblicuos.'],
    errores:['Separar los brazos del cuerpo y perder el bloqueo.','Dejar caer la cadera y romper la línea.'],
    seguridad:'Carga mucho el hombro y el costado: entra poco a poco, primero con las piernas agrupadas, y trabaja los dos lados.' },

  { id:'str-alemana', nombre:'Colgada alemana', alias:'German hang', italiano:'German hang', otros:['Skin the cat'], aparato:'straps', nivel:2, desde:['str-invertida'],
    pasos:['Desde invertida, sigue bajando las piernas por detrás con los brazos estirados.','Deja que los hombros vayan a extensión sin perder la activación.','Para en cuanto notes el estiramiento y aguanta un par de segundos.','Vuelve por el mismo camino hasta la invertida.'],
    requisitos:['Invertida controlada.','Movilidad de hombro en extensión.'],
    errores:['Dejarse caer en la posición sin control.','Pasar del rango de movilidad que tienes.'],
    seguridad:'Baja solo hasta donde llegue tu movilidad. Es la base de las dislocaciones: no la fuerces nunca.' },

  { id:'str-front-lever', nombre:'Plancha frontal', alias:'Front lever', italiano:'Front lever', otros:['Palanca frontal'], aparato:'straps', nivel:3, desde:['str-invertida'],
    pasos:['Desde invertida con el cuerpo recto, empieza a bajar hacia delante, boca arriba.','Empuja las correas hacia la cadera con los brazos estirados.','Detente con el cuerpo horizontal y glúteo y abdomen apretados.'],
    requisitos:['Plancha frontal agrupada en barra.','Mucha fuerza de dorsal y core.'],
    errores:['Doblar los codos.','Arquear la zona lumbar.'] },

  { id:'str-back-lever', nombre:'Plancha dorsal', alias:'Back lever', italiano:'Back lever', otros:['Palanca dorsal','Palanca trasera'], aparato:'straps', nivel:3, desde:['str-alemana'],
    pasos:['Desde colgada alemana, sube el cuerpo hasta la horizontal, mirando al suelo.','Mantén los brazos estirados y las escápulas activas.','Aprieta glúteo y abdomen para que la cadera no caiga.'],
    requisitos:['Colgada alemana cómoda.','Fuerza de hombro en extensión.'],
    errores:['Cadera caída.','Doblar los codos.'],
    seguridad:'Carga alta en hombro y bíceps. Progresa con la versión agrupada antes de estirar las piernas.' },

  { id:'str-dislocacion', nombre:'Dislocación', alias:'Dislocate', italiano:'Dislocazione', aparato:'straps', nivel:3, desde:['str-invertida'], final:true, dinamico:true,
    pasos:['Desde invertida, extiende el cuerpo hacia arriba con las piernas juntas.','Abre los brazos hacia los lados mientras el cuerpo pasa por delante.','Gira por los hombros con los brazos estirados hasta volver a colgada.','Recibe el final del giro con los hombros activos, sin quedarte colgando de las articulaciones.'],
    requisitos:['Colgada alemana sin molestias.','Mucha fuerza y movilidad de hombro.','Supervisión de tu profe.'],
    errores:['Doblar los codos durante el giro.','Recibir el final con los hombros pasivos.'],
    seguridad:'Una de las figuras con más riesgo de lesión de hombro. Solo con tu profe, con progresiones previas y nunca en frío.' },

  { id:'str-batidos', nombre:'Batidos en straps', alias:'Beats', italiano:'Slanci', otros:['Balanceos','Swings'], aparato:'straps', nivel:1, desde:['str-colgada'], dinamico:true,
    pasos:['Desde colgada activa, arquea ligeramente llevando las piernas atrás.','Pasa a posición hueca llevando las piernas por delante.','Encadena el balanceo desde el abdomen, con los hombros activos todo el rato.','Frena poco a poco hasta quedarte quieta antes de bajar.'],
    requisitos:['Colgada activa en straps estable.'],
    errores:['Hombros pasivos en el punto más bajo.','Doblar los codos para generar impulso.'],
    seguridad:'Revisa los lazos antes de empezar: el balanceo multiplica la carga sobre las muñecas.' },

  { id:'str-invertida-batido', nombre:'Invertida con batido', alias:'Beat to inversion', italiano:'Inversione da slancio', aparato:'straps', nivel:2, desde:['str-batidos'], dinamico:true,
    pasos:['Genera dos o tres batidos controlados.','En el batido hacia delante, aprovecha el impulso para subir la cadera.','Termina en invertida con los brazos estirados y pegados al cuerpo.','Frena el balanceo en la invertida antes de seguir.'],
    requisitos:['Batidos en straps.','Invertida en straps sin impulso.'],
    errores:['Subir tarde y perder el impulso.','Abrir los brazos al llegar arriba.'] },

  { id:'str-inlocate', nombre:'Inlocate', alias:'Inlocate', italiano:'Inlocate', aparato:'straps', nivel:3, desde:['str-alemana'], final:true, dinamico:true,
    pasos:['Desde colgada alemana, genera un balanceo controlado.','En el balanceo hacia atrás, empuja las correas hacia abajo y sube la cadera.','Gira por los hombros con los brazos estirados hasta la invertida.','Recibe la invertida con los hombros activos.'],
    requisitos:['Colgada alemana sin molestias.','Las progresiones que te marque tu profe.','Supervisión.'],
    errores:['Doblar los codos durante el giro.','Recibir con los hombros pasivos.'],
    seguridad:'Riesgo alto de lesión de hombro. Solo con tu profe, con progresiones previas y nunca en frío.' },

  { id:'str-piruetas', nombre:'Piruetas en straps', alias:'Spins', italiano:'Spin', otros:['Giros','Pirouettes'], aparato:'straps', nivel:2, desde:['str-un-brazo'], dinamico:true,
    pasos:['Desde colgada a un brazo, alinea el cuerpo bajo el agarre con el hombro activo.','Inicia el giro con un impulso de cadera, o deja que alguien gire el aparato desde abajo.','Cierra el cuerpo (brazo libre y piernas pegados) para girar más rápido y ábrelo para frenar.','Frena del todo y vuelve a agarrar la segunda correa antes de cambiar de figura.'],
    requisitos:['Colgada a un brazo sólida en ambos lados.','Colgada activa con giro sin marearte.'],
    errores:['Separarse del eje y convertir el giro en un balanceo.','Dejar que el hombro ceda con la fuerza del giro.'],
    seguridad:'Marea y carga mucho un solo hombro: pocas vueltas al principio, alterna lados y para en cuanto te marees.' },

  { id:'str-fuetes', nombre:'Fuetes en straps', alias:'Fouettés', italiano:'Fouetté', otros:['Fouetté'], aparato:'straps', nivel:3, desde:['str-un-brazo'], dinamico:true,
    pasos:['Desde colgada a un brazo, genera un balanceo circular alrededor del punto de anclaje.','En cada vuelta, lanza las piernas hacia fuera y recógelas para dar el latigazo.','Mantén el hombro del lazo activo y el cuerpo largo en todas las vueltas.','Reduce el impulso poco a poco y vuelve a agarrar la segunda correa antes de parar.'],
    requisitos:['Piruetas en straps controladas.','Mucha fuerza de hombro y de agarre.','Supervisión de tu profe.'],
    errores:['Hombro que cede en el latigazo.','Parar o soltar de golpe.'],
    seguridad:'Fuerza centrífuga alta sobre la muñeca y el hombro. Solo con tu profe, con los lazos revisados y espacio libre alrededor.' },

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

  { id:'acr-hoja-plegada', nombre:'Hoja plegada', alias:'Folded leaf', italiano:'Folded leaf', otros:['Hoja doblada'], aparato:'acroyoga', nivel:1, desde:['acr-avion'],
    pasos:['Desde el avión, portor: lleva los pies un poco hacia el pliegue de la cadera del ágil, sin sacar los tobillos de encima de tu cadera.','Ágil: dobla el tronco hacia abajo y deja colgar la cabeza y los brazos.','Ágil: suelta también las piernas y deja que el cuerpo cuelgue doblado por la cadera. Para salir, vuelve a estirarte hasta el avión.'],
    requisitos:['Avión estable.'],
    errores:['Portor: pies tan arriba que se clavan en la tripa: el ágil no se puede doblar.','Ágil: aguantar las piernas o el cuello en vez de soltarlos.'] },

  { id:'acr-trono', nombre:'Trono', alias:'Throne', italiano:'Throne', aparato:'acroyoga', nivel:1, desde:['acr-avion'],
    pasos:['Desde el avión, agarraos de las manos. Ágil: lleva el peso a una cadera y recoge la otra rodilla hacia el pecho. Portor: pasa ese pie bajo su glúteo.','Repetid con el otro lado: los dos pies del portor quedan bajo los glúteos del ágil.','Ágil: incorpora el tronco y siéntate en sus pies, con las rodillas dobladas por encima de sus hombros. Portor: suelta las manos y agárrale los tobillos.','Portor: piernas estiradas, con los tobillos encima de la cadera. Ágil: espalda larga y brazos abiertos.'],
    requisitos:['Avión estable.','Ágil: abdomen para recoger las rodillas sin dejar caer la cadera.'],
    errores:['Portor: pies bajo los muslos en vez de bajo los glúteos: el ágil se va hacia atrás.','Ágil: sentarse por detrás de los pies, con la cadera fuera de su vertical.'],
    seguridad:'Si el ágil se va hacia atrás, el portor dobla las rodillas para bajarlo. Las primeras veces, con alguien de seguridad detrás del ágil.' },

  { id:'acr-pajaro-espalda', nombre:'Pájaro de espalda', alias:'Back bird', italiano:'Back bird', aparato:'acroyoga', nivel:2,
    pasos:['Portor: túmbate boca arriba y apoya las plantas en la parte baja de la espalda del ágil, que está de pie de espaldas a ti: justo encima de los glúteos y con las puntas hacia fuera.','Ágil: echa el peso atrás sobre sus pies y lleva los brazos atrás. Portor: agárrale las manos.','Portor: estira las piernas hasta tener los tobillos encima de la cadera. Ágil: despega los pies del suelo y túmbate de espaldas sobre sus pies.','Ágil: abre el pecho y alarga el cuerpo, con las piernas estiradas. Si estáis estables, soltad las manos y abre los brazos.'],
    requisitos:['Avión estable.','Ágil: algo de movilidad de espalda y de hombros.'],
    errores:['Portor: pies en mitad de la espalda, en las lumbares: duele y no sujeta.','Ágil: cuerpo blando, que se dobla por la cadera hacia el suelo.'],
    seguridad:'Los pies, siempre en el sacro, nunca en las lumbares. Si el ágil se desequilibra, el portor dobla las rodillas y lo deja de pie en el suelo.' },

  { id:'ayo-vela', nombre:'Vela', alias:'Candlestick', italiano:'Candlestick', otros:['Candelero','Hombros en manos','Candle stick'], aparato:'acroyoga', nivel:2,
    pasos:['Portor: túmbate boca arriba con las rodillas dobladas y los pies cerca de la cadera. Ágil: de pie, con un pie a cada lado de su cadera y mirando hacia su cabeza.','Ágil: dóblate hacia delante y apoya los hombros en sus manos; pasa las manos entre tus piernas y agárrale las piernas. Portor: brazos estirados y un poco inclinados hacia tus rodillas.','Ágil: sube los pies a sus rodillas, primero uno y luego el otro, y lleva la cadera encima de los hombros.','Ágil: estira las piernas hacia el techo, juntas y con el cuerpo recto. Para bajar, vuelve a apoyar los pies en sus rodillas y luego en el suelo.'],
    requisitos:['Ágil: subir la cadera encima de los hombros con control, como en la vela o el pino de cabeza.','Portor: aguantar peso con los brazos estirados, sin doblar los codos.','Alguien que haga de seguridad, detrás de la espalda del ágil.'],
    errores:['Portor: doblar los codos: el ágil se hunde y carga el cuello.','Portor: brazos en vertical o inclinados hacia tu cabeza: el ágil se va por encima de ti. Inclinados hacia tus rodillas, lo mantienen pegado.','Ágil: subir la cadera de golpe, sin pasar por las rodillas del portor.','Ágil: soltar las piernas del portor o arquear la espalda arriba.'],
    seguridad:'Acordad una palabra para bajar («abajo»): al oírla, el ágil vuelve a poner los pies en las rodillas del portor. Las primeras veces, en colchoneta y con alguien de seguridad de cara a la espalda del ágil.' },

  // Portes: el portor, de pie, en cuclillas, de rodillas o a cuatro patas.

  { id:'por-espalda', nombre:'De pie en la espalda', alias:'Table stand', italiano:'In piedi sulla schiena', otros:['Mesa','De pie sobre la mesa','Standing on back'], aparato:'portes', nivel:1,
    pasos:['Portor: ponte a cuatro patas, con las rodillas debajo de la cadera, las manos debajo de los hombros y la espalda recta, como una mesa. Ágil: de pie a su lado, de cara a él.','Ágil: sube un pie a su cadera, sobre el hueso, y carga el peso poco a poco.','Ágil: sube el otro pie a sus hombros, sobre los omóplatos, y quédate con las rodillas un poco dobladas.','Ágil: estira las piernas y abre los brazos. Para bajar, baja primero el pie de los hombros y luego el otro, por el lado por el que subiste.'],
    requisitos:['Portor: a cuatro patas con la espalda recta y el abdomen activo, 30 segundos.','Ágil: equilibrio de pie con el cuerpo tenso.'],
    errores:['Ágil: pisar en mitad de la espalda, en las lumbares: ahí el portor no aguanta y es donde se hace daño.','Portor: espalda hundida o redonda, o las manos por delante de los hombros.','Ágil: subir o bajar de un salto.'],
    seguridad:'Los pies, siempre sobre la cadera y los hombros del portor, nunca en mitad de la espalda. Las primeras veces, con alguien de seguridad al lado que sujete al ágil por la cintura, sobre todo al bajar.' },

  { id:'por-pino-agarrado', nombre:'Pino agarrado', alias:'Supported handstand', italiano:'Verticale assistita', otros:['Pino con ayuda','Pino sujeto','Pino con portor'], aparato:'portes', nivel:1,
    pasos:['Portor: de pie, a un paso largo del ágil y de cara a él, con los brazos preparados. Ágil: en zancada, con los brazos arriba.','Ágil: manos al suelo a la anchura de los hombros, a un palmo de los pies del portor, y lanza la pierna de atrás hacia arriba.','Portor: cuando lleguen sus piernas, agárralas por los tobillos o las pantorrillas, júntalas y colócalas en la vertical. Ágil: cuerpo recto, hombros empujando el suelo y abdomen apretado.','Para bajar, el portor suelta una pierna, que baja por el mismo camino, y luego la otra.'],
    requisitos:['Ágil: plancha con los brazos estirados, 30 segundos.','Ágil: pino contra la pared.'],
    errores:['Portor: tirar de las piernas hacia ti: el ágil se arquea y se le hunden los hombros.','Portor: agarrar por los pies, que se escurren, en vez de por los tobillos.','Ágil: lanzar la pierna con tanta fuerza que se pasa, o doblar los brazos.'],
    seguridad:'El portor no aguanta el peso del ágil: solo le coloca las piernas en la vertical. Si el ágil se cansa o dobla los brazos, el portor le baja las piernas de una en una; nunca las suelta de golpe.' },

  { id:'acr-muslos', nombre:'De pie en muslos', alias:'Thigh stand', italiano:'Thigh stand', aparato:'portes', nivel:2,
    pasos:['Portor: pies algo más abiertos que la cadera y en sentadilla, con las rodillas encima de los pies y la espalda recta. Ágil: de pie delante, de espaldas al portor.','Agarraos de las manos. Ágil: sube un pie al muslo del portor, junto al pliegue de la cadera, nunca encima de la rodilla.','Ágil: sube el otro pie al otro muslo y estira las piernas. Portor: suelta las manos y abrázale los muslos por encima de las rodillas.','Portor: estira los brazos y lleva el peso atrás para hacer de contrapeso. Ágil: cuerpo recto, pecho abierto y brazos arriba.'],
    requisitos:['Portor: sentadilla con la espalda recta 30 segundos.','Ágil: equilibrio de pie con el cuerpo tenso.'],
    errores:['Ágil: pisar en mitad del muslo o en la rodilla: es lo que más duele y lo que antes cede.','Portor: rodillas que se meten hacia dentro.','Portor: brazos doblados, que tiran del ágil hacia atrás.'],
    seguridad:'Para bajar, el ágil salta hacia delante con las rodillas dobladas mientras el portor le suelta los muslos. Las primeras veces, con alguien de seguridad delante del ágil.' },

  { id:'acr-sentada-hombros', nombre:'Sentada en hombros', alias:'Shoulder sit', italiano:'Seduta sulle spalle', otros:['A hombros'], aparato:'portes', nivel:1,
    pasos:['Portor: agáchate en sentadilla con la espalda recta. Ágil: colócate detrás y pasa una pierna por encima de su hombro.','Ágil: pasa la otra pierna, siéntate en sus hombros pegando la cadera a su nuca y mete los pies por detrás de su espalda, bajo las axilas. Portor: agárrale las rodillas.','Portor: levántate empujando con las piernas, con la espalda recta y la mirada al frente.','Ágil: tronco recto encima de su cabeza y brazos abiertos. Para bajar, el portor vuelve a la sentadilla.'],
    requisitos:['Portor: sentadilla con la espalda recta y sin dolor de rodillas.','Ágil: sentarse con el abdomen activo, sin echarse atrás.'],
    errores:['Portor: levantarse doblando la espalda en vez de empujar con las piernas.','Ágil: echarse hacia atrás: el portor no lo puede compensar.'],
    seguridad:'Las primeras veces, con alguien de seguridad detrás. Si el ágil se va hacia atrás, el portor le sujeta las rodillas y se agacha.' },

  { id:'acr-hombros', nombre:'De pie en hombros', alias:'Two-high', italiano:'In piedi sulle spalle', otros:['Columna','Standing on shoulders','Shoulder stand'], aparato:'portes', nivel:3, desde:['acr-sentada-hombros'],
    pasos:['Desde la sentada en hombros, agarraos de las manos: el portor con las palmas hacia arriba, por encima de sus hombros, y el ágil apoyando el peso en ellas.','Ágil: empujando en sus manos, sube los pies a sus hombros, primero uno y luego el otro, y quédate en cuclillas.','Ágil: ponte de pie estirando las piernas. Portor: suelta las manos de una en una y agárrale las pantorrillas, apretándolas contra tu cabeza.','Ágil: cuerpo recto, con glúteo y abdomen apretados, y brazos abiertos. Portor: rodillas un poco dobladas y mirada al frente.'],
    requisitos:['Sentada en hombros cómoda.','Ágil: ponerse de pie desde cuclillas sin manos, encima de algo bajo y estable.','Alguien que haga de seguridad.'],
    errores:['Ágil: pies en el borde de los hombros, donde resbalan: van cerca del cuello.','Ágil: cadera doblada o por detrás de los pies.','Portor: mirar hacia arriba: se pierde el equilibrio.'],
    seguridad:'Siempre con colchoneta y con alguien de seguridad detrás. Si algo falla, el ágil baja hacia delante, de pie y sin soltar las manos; nunca hacia atrás.' },

  { id:'acr-bajada-hombros', nombre:'Bajada por delante', alias:'Front dismount', italiano:'Uscita in avanti', otros:['Bajada de hombros','Salida por delante'], aparato:'portes', nivel:3, desde:['acr-hombros'], final:true, dinamico:true,
    pasos:['Con el ágil de pie en los hombros del portor, agarraos de las manos: el portor con los brazos arriba y el ágil con las rodillas un poco dobladas.','Ágil: da un paso al frente desde sus hombros, con el cuerpo recto y sin saltar hacia arriba.','Portor: aguanta sus manos y baja los brazos poco a poco para frenar la caída.','Ágil: aterriza de pie delante del portor, con las rodillas dobladas, y soltad las manos.'],
    requisitos:['De pie en hombros estable.','Ágil: aterrizar con las rodillas dobladas al saltar desde una altura parecida.'],
    errores:['Ágil: saltar hacia arriba o hacia atrás en vez de dar un paso al frente.','Portor: soltar las manos antes de que el ágil toque el suelo.','Ágil: aterrizar con las piernas estiradas.'],
    seguridad:'Colchoneta y alguien de seguridad delante, a un lado. Practícala antes desde la sentada en hombros o desde un plinto, cogidos de las manos.' },

  // Acrobacias de suelo. Las series se encadenan como en el tapiz: la rondada
  // entra a las figuras hacia atrás (flic flac, mortal atrás, arabian) y la
  // paloma, al mortal adelante. Los mortales cierran la serie.

  { id:'acb-voltereta-adelante', nombre:'Voltereta adelante', alias:'Forward roll', italiano:'Capovolta avanti', otros:['Voltereta hacia delante','Rol adelante','Front roll'], aparato:'acrobacias', nivel:1,
    pasos:['De pie, con los brazos estirados al frente, agáchate en cuclillas.','Apoya las manos en el suelo a la anchura de los hombros, un poco por delante de los pies.','Mete la barbilla en el pecho, empuja con las piernas y rueda apoyando la nuca y la espalda, nunca la cabeza.','Agárrate las espinillas al rodar, para seguir hecho una bola, y levántate sin apoyar las manos.'],
    requisitos:['Ponerte en cuclillas y levantarte sin manos.','Cuello sin molestias.'],
    errores:['Apoyar la coronilla en vez de la nuca: el peso va al cuello.','Soltar las rodillas a mitad: te quedas tumbado.','Apoyar las manos para levantarte.'],
    seguridad:'Siempre en colchoneta. La cabeza no carga peso: si te molesta el cuello, para.' },

  { id:'acb-voltereta-atras', nombre:'Voltereta atrás', alias:'Backward roll', italiano:'Capovolta indietro', otros:['Voltereta hacia atrás','Rol atrás','Back roll'], aparato:'acrobacias', nivel:1, inicio:true, desde:['acb-voltereta-adelante'],
    pasos:['De pie, de espaldas a la colchoneta, agáchate en cuclillas con la barbilla en el pecho.','Lleva las manos junto a las orejas, con las palmas hacia arriba y los dedos hacia los hombros.','Siéntate hacia atrás y rueda por la espalda, hecho una bola, hasta apoyar las manos detrás de la cabeza.','Empuja fuerte con las manos para quitar el peso del cuello, pasa las rodillas por encima de la cabeza y cae en cuclillas.'],
    requisitos:['Voltereta adelante.','Rodar adelante y atrás tumbado y hecho una bola (la mecedora).'],
    errores:['No empujar con las manos: todo el peso va al cuello.','Abrir la bola a mitad y quedarte atascado sobre la espalda.','Pasar la cabeza de lado.'],
    seguridad:'Empieza en un plano inclinado (una cuña), para que ruedes solo. Si notas el peso en el cuello, para y trabaja el empuje de brazos.' },

  { id:'acb-puente', nombre:'Puente', alias:'Bridge', italiano:'Ponte', otros:['Backbend'], aparato:'acrobacias', nivel:1,
    pasos:['Túmbate boca arriba con las rodillas dobladas y los pies apoyados cerca del glúteo, a la anchura de la cadera.','Apoya las manos junto a las orejas, con los dedos hacia los hombros y los codos hacia el techo.','Empuja con las piernas y los brazos a la vez y sube la cadera hasta estirar los brazos.','Lleva los hombros por encima de las manos y mira al suelo. Para bajar, mete la barbilla y apoya la espalda despacio.'],
    requisitos:['Brazos estirados por encima de la cabeza, pegados a las orejas, sin arquear la espalda.','Espalda calentada (gato-vaca, cobra).'],
    errores:['Pies demasiado lejos: todo el arco va a la zona lumbar.','Rodillas que se abren hacia fuera.','Brazos doblados, con la cabeza apoyada en el suelo.'],
    seguridad:'Calienta bien la espalda y los hombros antes. Si notas pinchazos en la zona lumbar, para.' },

  { id:'acb-rueda-lateral', nombre:'Rueda lateral', alias:'Cartwheel', italiano:'Ruota', otros:['Rueda','Medialuna','Rueda de carro'], aparato:'acrobacias', nivel:1, inicio:true, desde:['acb-voltereta-atras'],
    pasos:['De pie, con los brazos arriba, da un paso largo de lado hacia donde vas a ir, doblando esa pierna.','Apoya en el suelo la mano de ese lado y lanza la otra pierna hacia arriba.','Apoya la otra mano en la misma línea y pasa por el pino con las piernas abiertas.','Baja una pierna y luego la otra, sobre la misma línea, y termina de pie con los brazos arriba.'],
    requisitos:['Pino con las piernas abiertas, contra la pared o un momento.','Aguantar el peso en las manos con los codos estirados.'],
    errores:['Doblar la cadera: las piernas pasan de lado en vez de por encima.','Manos y pies fuera de la línea.','Doblar los brazos.'] },

  { id:'acb-rondada', nombre:'Rondada', alias:'Round-off', italiano:'Rondata', otros:['Round off','Rondó'], aparato:'acrobacias', nivel:2, dinamico:true,
    pasos:['Coge carrerilla, da un saltito sobre una pierna y apóyate en zancada, con los brazos arriba.','Apoya las manos una tras otra, como en una rueda, girando un cuarto de vuelta: la segunda, de lado y un poco girada hacia dentro.','Junta las piernas arriba, en el pino, y sigue girando hasta quedar de espaldas a donde ibas.','Empuja el suelo con los hombros y lleva los pies juntos al suelo con un latigazo: caes de cara a donde empezaste, con los brazos arriba.'],
    requisitos:['Rueda lateral recta.','Pino sólido.','Hombros fuertes para empujar el suelo.'],
    errores:['Juntar las piernas tarde: caes de lado o con los pies separados.','No empujar el suelo con los hombros: sales bajo y sin impulso.','Caer con el pecho hacia delante y encorvado.'],
    seguridad:'Es la entrada de casi todas las series hacia atrás. Hasta que no caigas con los pies juntos y el cuerpo recto, no encadenes nada detrás.' },

  { id:'acb-inversion-adelante', nombre:'Inversión adelante', alias:'Front walkover', italiano:'Rovesciata avanti', otros:['Pasada adelante','Walkover'], aparato:'acrobacias', nivel:2,
    pasos:['De pie, con los brazos arriba, da un paso al frente con una pierna.','Apoya las manos y lanza la pierna de atrás hacia arriba.','Pasa por el pino con las piernas abiertas y apoya en el suelo el pie de la pierna que subió primero, arqueando la espalda: quedas en puente, con la otra pierna arriba.','Empuja el suelo con las manos y sube el pecho hasta quedar de pie, con la otra pierna estirada al frente.'],
    requisitos:['Puente con los hombros encima de las manos.','Pino con las piernas abiertas.','Spagat o casi.'],
    errores:['Doblar los brazos al pasar por el pino.','Subir tirando de la cabeza en vez de empujar con el pecho y los brazos.','Doblar la pierna de apoyo.'],
    seguridad:'Las primeras veces, con alguien que te ayude con una mano en la espalda baja al subir del puente.' },

  { id:'acb-inversion-atras', nombre:'Inversión atrás', alias:'Back walkover', italiano:'Rovesciata indietro', otros:['Pasada atrás'], aparato:'acrobacias', nivel:2,
    pasos:['De pie, con los brazos arriba pegados a las orejas, sube una pierna estirada al frente.','Echa la cadera adelante y arquea la espalda hacia atrás, mirando las manos, hasta apoyarlas en el suelo.','Empuja con la pierna de apoyo, pasa por el pino con las piernas abiertas y apoya en el suelo el pie de la pierna que subió primero.','Empuja el suelo con las manos, baja la otra pierna por delante y sube el pecho hasta quedar de pie, con los brazos arriba.'],
    requisitos:['Bajar al puente desde de pie y volver a subir.','Spagat o casi.'],
    errores:['Doblar las rodillas y bajar sentado.','Echar la cabeza atrás antes que los brazos.','Hombros cerrados: todo el arco va a la zona lumbar.'],
    seguridad:'Las primeras veces, con alguien que te ayude con una mano en la espalda baja.' },

  { id:'acb-paloma', nombre:'Paloma', alias:'Front handspring', italiano:'Ribaltata avanti', otros:['Handspring','Ribaltata'], aparato:'acrobacias', nivel:2, dinamico:true,
    pasos:['Coge carrerilla, da el saltito de entrada y cae en zancada, con los brazos arriba pegados a las orejas.','Apoya las manos lejos, en línea con los brazos, y lanza la pierna de atrás hacia arriba.','Junta las piernas en el pino y empuja el suelo con los hombros para despegar las manos.','Vuela un momento con el cuerpo recto y cae con los dos pies a la vez, los brazos arriba y la cadera adelantada.'],
    requisitos:['Pino sólido.','Puente.','Empujar el suelo con los hombros desde el pino (saltitos de manos en el pino).'],
    errores:['Doblar los brazos al apoyar las manos.','Llevar los hombros por delante de las manos: no hay empuje.','Caer con las piernas separadas o sentado.'],
    seguridad:'Al principio, con alguien que te ayude bajo los hombros y la espalda, y cae en una colchoneta alta.' },

  { id:'acb-flic-flac', nombre:'Flic flac', alias:'Back handspring', italiano:'Flic-flac', otros:['Flic-flac','Flick-flack','Flick','BHS','Ribaltata indietro'], aparato:'acrobacias', nivel:2, inicio:true, desde:['acb-rondada'], dinamico:true,
    pasos:['De pie, con los brazos arriba, bájalos hacia atrás y siéntate como en una silla: las rodillas encima de los pies y el peso atrás.','Lanza los brazos arriba y atrás y empuja con las piernas: salta hacia atrás, con el cuerpo arqueado, hasta las manos.','Al apoyar las manos, empuja el suelo con los hombros y lleva los pies juntos al suelo con un latigazo.','Cae de pie, con los brazos arriba y listo para encadenar.'],
    requisitos:['Puente.','Pino sólido.','Rondada con caída limpia, si lo haces detrás de ella.'],
    errores:['Dejarse caer hacia atrás sin saltar: el cuerpo no llega a las manos y apoyas la cabeza.','Sentarse demasiado, con las rodillas por delante de los pies.','Doblar los brazos al apoyar.'],
    seguridad:'Nunca solo al principio: con tu profe ayudándote en la espalda y los muslos, o sobre un rulo o una cuña. Si los brazos ceden, cae la cabeza.' },

  { id:'acb-mortal-atras', nombre:'Mortal atrás', alias:'Backflip', italiano:'Salto indietro', otros:['Back tuck','Mortal atrás agrupado','Salto indietro raccolto','Salto mortale all’indietro'], aparato:'acrobacias', nivel:3, inicio:true, desde:['acb-rondada','acb-flic-flac'], final:true, dinamico:true,
    pasos:['De pie, con los pies a la anchura de la cadera, baja los brazos y dobla las rodillas, sin echar la cadera atrás.','Lanza los brazos arriba y salta hacia arriba con todo el cuerpo estirado, no hacia atrás.','En lo más alto, sube las rodillas al pecho y agárralas: el cuerpo gira hacia atrás.','Cuando veas el suelo, abre y cae con los pies juntos y las rodillas dobladas.'],
    requisitos:['Saltar alto en vertical con los brazos arriba y el cuerpo recto.','Flic flac o, como mínimo, voltereta atrás y saltos agrupados en el trampolín.','Alguien que sepa hacerte la ayuda.'],
    errores:['Saltar hacia atrás en vez de hacia arriba: sale bajo y caes de cabeza.','Echar la cabeza atrás antes de despegar.','Abrir tarde y caer de rodillas o sentado.'],
    seguridad:'Solo con tu profe ayudándote (una mano en la espalda baja y otra en los muslos) y en colchoneta blanda, hasta que caigas siempre de pie. Mejor aprenderlo antes en el trampolín o en el foso.' },

  { id:'acb-mortal-adelante', nombre:'Mortal adelante', alias:'Front flip', italiano:'Salto avanti', otros:['Front tuck','Mortal adelante agrupado','Salto avanti raccolto'], aparato:'acrobacias', nivel:3, inicio:true, desde:['acb-paloma'], final:true, dinamico:true,
    pasos:['Coge carrerilla y da el saltito de entrada para caer con los dos pies juntos, con los brazos arriba.','Rebota en el suelo y salta hacia arriba con el cuerpo recto, sin echar el pecho adelante.','Arriba, lleva los brazos hacia abajo, mete la barbilla y agarra las rodillas contra el pecho.','Cuando veas el suelo, abre y cae con los pies juntos, las rodillas dobladas y el pecho alto.'],
    requisitos:['Voltereta adelante.','Saltos agrupados en el trampolín.','Paloma, si lo haces detrás de ella.'],
    errores:['Tirarte hacia delante en vez de saltar hacia arriba: no te da la vuelta.','Abrir pronto y caer sentado.','Bajar la cabeza antes de despegar.'],
    seguridad:'Con tu profe ayudándote y en colchoneta blanda o en el foso. Si no completas el giro, mete la barbilla y rueda.' },

  { id:'acb-aerial', nombre:'Rueda sin manos', alias:'Aerial', italiano:'Ruota senza mani', otros:['Aerial','Mortal lateral','Side aerial'], aparato:'acrobacias', nivel:3, dinamico:true,
    pasos:['Coge carrerilla y cae en zancada, con la pierna de delante doblada y los brazos arriba.','Baja el pecho a la vez que lanzas la pierna de atrás hacia arriba con fuerza, y empuja el suelo con la de delante.','En el aire, gira de lado con las piernas abiertas y los brazos recogidos: las manos no tocan el suelo.','Cae primero sobre la pierna que lanzaste y luego sobre la otra, y sube el pecho.'],
    requisitos:['Rueda lateral rápida y con una sola mano.','Spagat o casi.','Piernas fuertes para lanzar alto.'],
    errores:['Girar de lado sin subir la pierna de atrás: no hay altura.','Mirar al suelo y encogerte: caes encima.','Doblar la pierna de apoyo al despegar.'],
    seguridad:'Empieza con ruedas a una mano y luego con la mano solo rozando el suelo. Las primeras sin manos, en colchoneta y con tu profe ayudándote en la cadera.' },

  { id:'acb-webster', nombre:'Webster', alias:'Webster', italiano:'Webster', aparato:'acrobacias', nivel:3, dinamico:true,
    pasos:['Coge carrerilla y cae en zancada sobre la pierna de delante, con los brazos arriba.','Baja el pecho mientras lanzas la pierna de atrás hacia arriba con fuerza y empujas el suelo con la de delante.','Gira hacia delante en el aire con las piernas abiertas, sin poner las manos.','Cae sobre la pierna que lanzaste y sube el pecho; la otra baja después, por delante.'],
    requisitos:['Inversión adelante.','Paloma o mortal adelante.','Spagat o casi.'],
    errores:['No lanzar la pierna: sin ella no hay giro.','Subir el pecho tarde y caer hacia delante.','Caer con la pierna de apoyo estirada.'],
    seguridad:'Aprende antes la inversión adelante a una mano y luego sin manos, con ayuda. Siempre en colchoneta blanda y, al principio, con tu profe al lado.' },

  { id:'acb-arabian', nombre:'Arabian', alias:'Arabian', italiano:'Arabian', otros:['Arabian tuck'], aparato:'acrobacias', nivel:3, inicio:true, desde:['acb-rondada','acb-flic-flac'], final:true, dinamico:true,
    pasos:['De pie, baja los brazos y dobla las rodillas, como para un mortal atrás.','Salta hacia arriba y hacia atrás y, nada más despegar, gira media vuelta: quedas de cara a donde vas.','Agrupa, metiendo la barbilla y subiendo las rodillas al pecho: terminas el giro como en un mortal adelante.','Abre y cae con los pies juntos y las rodillas dobladas, de cara a donde has saltado.'],
    requisitos:['Mortal atrás y mortal adelante seguros.','Saltos con media vuelta en el trampolín.'],
    errores:['Girar antes de despegar: sale torcido.','Saltar demasiado hacia atrás y quedarte sin altura para el mortal.','Abrir tarde.'],
    seguridad:'Solo cuando tengas los dos mortales seguros. Apréndelo en el trampolín o en el foso, y con tu profe.' },

  // Verticales: equilibrios sobre las manos. El pino, que ya estaba en
  // acrobacias, conserva su `id` con `acb-`. Las formas (abierto, agrupado, a
  // una mano) se encadenan sin bajar del pino.

  { id:'ver-pared', nombre:'Pino de cara a la pared', alias:'Chest-to-wall handstand', italiano:'Verticale al muro', otros:['Pino en la pared','Wall handstand','Verticale al muro frontale'], aparato:'verticales', nivel:1,
    pasos:['En plancha, con los pies junto a la pared y las manos a la anchura de los hombros.','Sube los pies por la pared hasta que la cadera quede encima de los hombros, con el cuerpo en L.','Acerca las manos a la pared, una y otra, mientras subes los pies.','Quédate con el pecho hacia la pared y las manos a un palmo de ella: cuerpo recto, hombros empujando el suelo y mirada entre las manos. Para bajar, aleja las manos y baja los pies por la pared.'],
    requisitos:['Plancha con los brazos estirados, 30 segundos.','Muñecas calientes y sin dolor al cargar peso.'],
    errores:['Manos lejos de la pared: el cuerpo se queda en plátano.','Hombros hundidos o codos doblados.','Sacar la cabeza para mirar la pared: se arquea la espalda.'],
    seguridad:'Antes de subir del todo, practica la salida: gira una mano y baja los pies de lado, como en una rueda.' },

  { id:'acb-pino', nombre:'Pino', alias:'Handstand', italiano:'Verticale', otros:['Vertical','Parada de manos'], aparato:'verticales', nivel:1,
    pasos:['De pie, con los brazos arriba pegados a las orejas, da un paso largo al frente.','Baja las manos al suelo a la anchura de los hombros y lanza la pierna de atrás hacia arriba.','Junta las piernas arriba: cuerpo recto, hombros empujando el suelo, abdomen y glúteo apretados, mirada entre las manos.','Para bajar, baja una pierna y luego la otra, por el mismo camino.'],
    requisitos:['Plancha con los brazos estirados, 30 segundos.','Pino de cara a la pared, 30 segundos.'],
    progresion:['Pino de espaldas a la pared: entra con la patada y apoya los talones.','Pino de cara a la pared, con las manos cada vez más cerca de ella.','Con la pared detrás, despega los talones y busca el equilibrio sin tocarla.','Pino agarrado, con alguien que te coloque las piernas (en Portes).','Libre: 5, 10 y 30 segundos.'],
    errores:['Doblar los brazos o hundir los hombros.','Arquear la espalda en forma de plátano en vez de apretar el abdomen.','Manos demasiado cerca o demasiado lejos del pie de delante.'],
    seguridad:'Aprende a salir si te pasas: gira una mano y baja de lado, como en una rueda, o, en colchoneta, mete la barbilla y rueda.' },

  { id:'ver-cuervo', nombre:'Cuervo', alias:'Crow pose', italiano:'Corvo', otros:['Grulla','Kakasana','Bakasana','Crow'], aparato:'verticales', nivel:1,
    pasos:['En cuclillas, apoya las manos en el suelo delante de los pies, a la anchura de los hombros y con los dedos abiertos.','Dobla los codos hacia atrás y apoya las rodillas en la parte de atrás de los brazos, cerca de las axilas.','Lleva el peso hacia delante, mirando al suelo por delante de las manos, hasta que los pies se despeguen solos.','Junta los pies y acércalos a los glúteos, con el abdomen activo, y aguanta.'],
    requisitos:['Plancha con los brazos estirados, 30 segundos.','Cuclillas con los talones en el suelo o casi.'],
    errores:['Mirarte los pies: el peso se va atrás y no despegas.','Abrir los codos hacia fuera: las rodillas resbalan.','Saltar para despegar en vez de llevar el peso adelante.'],
    seguridad:'Pon un cojín o una colchoneta delante de las manos: si te vas hacia delante, apoyas ahí la frente.' },

  { id:'ver-cabeza', nombre:'Pino de cabeza', alias:'Tripod headstand', italiano:'Verticale sulla testa', otros:['Trípode','Headstand','Sirsasana'], aparato:'verticales', nivel:1, inicio:true, desde:['ver-cuervo'],
    pasos:['De rodillas, apoya las manos en el suelo a la anchura de los hombros y la parte alta de la cabeza por delante de ellas: cabeza y manos forman un triángulo, con los codos encima de las muñecas.','Estira las piernas y camina con los pies hacia la cara hasta que la cadera quede encima de la cabeza.','Recoge las rodillas al pecho y despega los pies del suelo, sin saltar.','Estira las piernas hacia el techo, juntas. Reparte el peso entre la cabeza y las manos.'],
    requisitos:['Cuello sin molestias.','Abdomen para recoger las rodillas sin dar impulso.'],
    errores:['Cabeza y manos en línea en vez de en triángulo: te caes de lado.','Todo el peso en la cabeza: empuja también con las manos.','Subir de un salto.'],
    seguridad:'Si te pasas, mete la barbilla y rueda en voltereta. Si tienes molestias de cuello o de cervicales, no la hagas.',
    progresion:['Con la cadera encima de la cabeza y los pies en el suelo, aguantando.','Con las rodillas apoyadas en los codos.','Con las piernas recogidas arriba.','Con las piernas estiradas.'] },

  { id:'ver-escuadra', nombre:'Escuadra', alias:'L-sit', italiano:'Squadra', otros:['L-sit','Escuadra en el suelo'], aparato:'verticales', nivel:2,
    pasos:['Sentada con las piernas estiradas y juntas, apoya las manos en el suelo junto a la cadera, con los dedos hacia delante.','Empuja el suelo con los brazos estirados y baja los hombros, lejos de las orejas: la cadera se despega.','Aprieta el abdomen y los muslos y levanta las piernas estiradas hasta la horizontal.'],
    requisitos:['Sentada con las piernas estiradas, llegar a los pies con la espalda recta.','Despegar la cadera del suelo con las piernas dobladas, 15 segundos.'],
    errores:['Hombros encogidos hacia las orejas.','Rodillas dobladas o piernas por debajo de la horizontal.','Codos doblados.'],
    seguridad:'Carga mucho las muñecas: caliéntalas bien. Si los talones rozan el suelo, apoya las manos en dos bloques.',
    progresion:['Con las rodillas dobladas, recogidas al pecho.','Una pierna estirada y la otra doblada, alternando.','En dos bloques o en paralelas bajas, que dejan sitio a los talones.','Las dos piernas estiradas.'] },

  { id:'ver-abierto', nombre:'Pino abierto', alias:'Straddle handstand', italiano:'Verticale divaricata', otros:['Pino en straddle','Straddle'], aparato:'verticales', nivel:2, desde:['acb-pino','ver-agrupado','ver-subida-fuerza'],
    pasos:['Desde el pino, con el cuerpo recto y los hombros empujando el suelo.','Abre las dos piernas hacia los lados a la vez, despacio y estiradas.','Aguanta con la cadera encima de los hombros y la espalda recta, corrigiendo con los dedos. Para cerrar, junta las piernas por el mismo camino.'],
    requisitos:['Pino estable, 15 segundos.','Piernas abiertas a los lados a 90° o más.'],
    errores:['Arquear la espalda al abrir.','Abrir una pierna antes que la otra.','Doblar las rodillas.'],
    seguridad:'Si te pasas, sal girando una mano, como en una rueda.' },

  { id:'ver-agrupado', nombre:'Pino agrupado', alias:'Tuck handstand', italiano:'Verticale raccolta', otros:['Tuck'], aparato:'verticales', nivel:2, desde:['acb-pino','ver-abierto'],
    pasos:['Desde el pino, con el cuerpo recto.','Dobla las rodillas y bájalas despacio hacia el pecho, con los talones hacia los glúteos.','Aguanta con la cadera encima de las manos, empujando el suelo y corrigiendo con los dedos. Para salir, vuelve a estirar las piernas hacia el techo.'],
    requisitos:['Pino estable, 15 segundos.'],
    errores:['Dejar caer la cadera: el cuerpo se va hacia atrás.','Abrir las rodillas.','Hundir los hombros.'],
    seguridad:'Si te pasas, sal girando una mano o mete la barbilla y rueda en colchoneta.' },

  { id:'ver-antebrazos', nombre:'Pino de antebrazos', alias:'Forearm stand', italiano:'Verticale sugli avambracci', otros:['Pino de codos','Pincha mayurasana','Forearm handstand'], aparato:'verticales', nivel:2,
    pasos:['De rodillas, apoya los antebrazos en el suelo, paralelos y a la anchura de los hombros, con las palmas hacia abajo.','Estira las piernas y camina con los pies hacia los codos hasta que la cadera quede alta, encima de los hombros.','Lanza una pierna hacia arriba y síguela con la otra, sin impulso de más.','Junta las piernas arriba: cuerpo recto, hombros encima de los codos y mirada al suelo entre las manos.'],
    requisitos:['Plancha de antebrazos, 30 segundos.','Brazos estirados por encima de la cabeza, pegados a las orejas, sin arquear la espalda.'],
    errores:['Codos que se abren hacia fuera.','Hombros que se hunden: empuja el suelo con los antebrazos.','Espalda arqueada en plátano.'],
    seguridad:'Las primeras veces, con la pared detrás para no pasarte. Sin pared, si te pasas, gira y baja de lado.' },

  { id:'ver-subida-fuerza', nombre:'Subida en fuerza', alias:'Straddle press', italiano:'Verticale di forza', otros:['Press','Press to handstand','Pino en fuerza'], aparato:'verticales', nivel:3,
    pasos:['De pie con las piernas abiertas, dóblate hacia delante y apoya las manos en el suelo entre los pies, a la anchura de los hombros.','Lleva los hombros por delante de las manos y carga el peso en ellas hasta que los pies se despeguen solos.','Sube la cadera hasta encima de los hombros, con las piernas abiertas y estiradas, sin impulso.','Con la cadera arriba, vuelve a llevar los hombros encima de las manos y junta las piernas.'],
    requisitos:['Pino estable, 30 segundos.','Sentada con las piernas abiertas, levantarlas del suelo.','Tronco al suelo con las piernas abiertas, o casi.'],
    errores:['Saltar en vez de dejar que los pies se despeguen solos.','Doblar los brazos.','Dejar los hombros encima de las manos: la cadera no sube.'],
    seguridad:'Practícala con la pared detrás o con alguien que te ayude por la cadera. Si te pasas, sal girando una mano.',
    progresion:['Sentada con las piernas abiertas, levantarlas del suelo con las manos por delante (compresión).','Con los pies en un escalón o un plinto, más altos que las manos.','Bajada en fuerza desde el pino, despacio: la subida al revés.','Con la pared detrás, para no pasarte.'] },

  { id:'ver-una-mano', nombre:'Pino a una mano', alias:'One arm handstand', italiano:'Verticale a un braccio', otros:['Pino a un brazo','OAHS'], aparato:'verticales', nivel:3, desde:['ver-abierto'],
    pasos:['Desde el pino abierto, con las piernas bien abiertas.','Lleva el peso a una mano desplazando la cadera y los hombros hacia ese lado, sin girar el cuerpo.','Cuando casi no cargues la otra mano, despégala poco a poco, dejando antes solo las yemas, y llévala al costado. Para volver, apóyala y vuelve al centro.'],
    requisitos:['Pino, 60 segundos.','Pino abierto, 60 segundos.'],
    errores:['Girar la cadera hacia el lado de la mano libre.','Hundir el hombro de la mano de apoyo.','Cerrar las piernas antes de estar estable.'],
    seguridad:'Carga mucho la muñeca y el hombro: tiempos cortos y alterna lados. Si pierdes el equilibrio, apoya la otra mano o gira y baja de lado.',
    progresion:['En pino abierto, lleva el peso de una mano a otra sin despegar ninguna.','Deja solo las yemas de los dedos de la mano libre.','Con la mano libre en un bloque o tocando la pierna.','Libre, con las piernas abiertas.'] }
];

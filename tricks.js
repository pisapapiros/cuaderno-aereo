const APARATOS = {
  telas:  { nombre: 'Telas',       corto: 'TEL' },
  cuerda: { nombre: 'Cuerda lisa', corto: 'CUE' },
  trapecio:{ nombre: 'Trapecio',   corto: 'TRA' },
  straps: { nombre: 'Straps',      corto: 'STR' }
};

const TRUCOS = [
  { id:'tel-trepada-francesa', nombre:'Trepada francesa', alias:'French climb', aparato:'telas', nivel:1,
    pasos:['Separa las dos telas y agarra una con cada mano por encima de la cabeza.','Sube las rodillas al pecho y engancha la tela entre los empeines, presionando pie contra pie.','Estira las piernas empujando hacia abajo mientras subes las manos.','Repite: manos arriba, rodillas al pecho, engancha, estira.'],
    requisitos:['Colgarse de las telas 20 segundos sin soltar.','Bloqueo de escápulas activo.'],
    errores:['Tirar solo con brazos en vez de empujar con piernas.','Perder la presión entre los pies y resbalar.'] },

  { id:'tel-trepada-rusa', nombre:'Trepada rusa', alias:'Russian climb', aparato:'telas', nivel:1,
    pasos:['Con las dos telas juntas, agárralas por encima de la cabeza.','Cruza una tela por delante del empeine y píllala con el otro pie.','Ponte de pie sobre la pisada mientras subes las manos.','Repite el enganche en cada escalón.'],
    requisitos:['Trepada francesa cómoda.'],
    errores:['Enganchar el tejido flojo y que ceda al cargar peso.','Mirar los pies en vez de mantener el pecho alto.'] },

  { id:'tel-llave-pie', nombre:'Llave de pie simple', alias:'Single footlock', aparato:'telas', nivel:1, desde:['tel-trepada-francesa','tel-trepada-rusa'],
    pasos:['Desde parada, envuelve la tela por fuera del tobillo y por debajo del empeine.','Pisa la tela con el otro pie para fijar la vuelta.','Comprueba que la envoltura queda tensa antes de cargar peso.','Estira la pierna para quedarte suspendida.'],
    requisitos:['Trepada básica.','Saber deshacer la llave con control.'],
    errores:['Envolver por dentro del tobillo: la llave se suelta al cargar.','Cargar peso sin verificar la vuelta.'],
    seguridad:'Practica siempre a la altura de la cadera hasta que la envoltura te salga idéntica diez veces seguidas.' },

  { id:'tel-doble-llave-pie', nombre:'Doble llave de pie', alias:'Double footlock', aparato:'telas', nivel:1, desde:['tel-llave-pie'],
    pasos:['Haz una llave de pie en un pie.','Repite la envoltura en el segundo pie con la otra tela.','Estira ambas piernas y abre en segunda para comprobar la tensión.'],
    requisitos:['Llave de pie simple fiable en ambos lados.'],
    errores:['Envolturas de distinta tensión: una carga más que la otra.'] },

  { id:'tel-invertida', nombre:'Invertida', alias:'Inversion / tuck up', aparato:'telas', nivel:1,
    pasos:['Agarra las telas a la altura de la cara, codos ligeramente flexionados.','Activa abdomen y lleva las rodillas al pecho sin balancearte.','Sigue rodando la cadera hacia arriba hasta quedar cabeza abajo.','Estira las piernas hacia el techo, mirada al suelo.'],
    requisitos:['Colgada activa con hombros encajados.','Compactar en L colgada 5 segundos.'],
    errores:['Usar impulso de piernas en vez de abdomen.','Dejar los hombros pasivos, colgando de las articulaciones.'] },

  { id:'tel-bandera', nombre:'Bandera', alias:'Flag', aparato:'telas', nivel:2, desde:['tel-invertida'],
    pasos:['Desde invertida, separa las telas.','Pasa una pierna por fuera de una tela y engánchala en el pliegue de la cadera.','Extiende la otra pierna en línea y abre el pecho.','Suelta progresivamente una mano para marcar la forma.'],
    requisitos:['Invertida limpia.','Llave de cadera.'],
    errores:['Cadera desalineada que rompe la línea.','Enganchar demasiado bajo y resbalar.'] },

  { id:'tel-llave-cadera', nombre:'Llave de cadera', alias:'Hip key', aparato:'telas', nivel:2, desde:['tel-invertida'],
    pasos:['Invierte con las telas separadas.','Lleva una tela por delante de la cadera y la otra por detrás.','Cruza las piernas por encima de la envoltura para bloquearla.','Comprueba el bloqueo antes de soltar las manos.'],
    requisitos:['Invertida sin impulso.'],
    errores:['Envoltura floja que se deshace al girar.','Soltar las manos antes de verificar.'],
    seguridad:'Es la base de casi todas las caídas. Si la llave no está perfecta, no sigas a una caída.' },

  { id:'tel-arabesque', nombre:'Arabesque en llave de pie', alias:'Footlock arabesque', aparato:'telas', nivel:2, desde:['tel-doble-llave-pie'],
    pasos:['Desde doble llave de pie, agarra la tela por encima.','Lleva una pierna atrás manteniendo la cadera cerrada.','Abre el pecho y estira los brazos para alargar la línea.'],
    requisitos:['Doble llave de pie.','Flexibilidad de espalda básica.'],
    errores:['Abrir la cadera y perder la línea de arabesque.'] },

  { id:'tel-sirena', nombre:'Sirena', alias:'Mermaid', aparato:'telas', nivel:2, desde:['tel-llave-cadera'],
    pasos:['Desde llave de cadera, desliza una pierna por delante de la envoltura.','Engancha el empeine de la pierna de arriba en la tela.','Abre el pecho y deja caer la cabeza para marcar la curva.'],
    requisitos:['Llave de cadera sólida.'],
    errores:['Perder tensión y que la envoltura se afloje al arquear.'] },

  { id:'tel-cruz-espalda', nombre:'Cruz de espalda', alias:'Cross back straddle', aparato:'telas', nivel:2, desde:['tel-invertida'],
    pasos:['Invierte con las telas separadas y pásalas por detrás de la espalda.','Envuelve cada tela alrededor de un muslo, de dentro a fuera.','Abre las piernas en straddle y suelta las manos con control.'],
    requisitos:['Invertida y llave de cadera.'],
    errores:['Envolturas asimétricas.','Soltar las manos de golpe.'] },

  { id:'tel-angel', nombre:'Ángel', alias:'Angel', aparato:'telas', nivel:2, desde:['tel-llave-cadera'],
    pasos:['Desde llave de cadera, coloca una tela por delante del hombro.','Engancha la pierna de atrás y arquea la espalda.','Estira los brazos hacia atrás abriendo el pecho.'],
    requisitos:['Llave de cadera.','Movilidad de hombros.'],
    errores:['Comprimir la lumbar en vez de abrir el pecho.'] },

  { id:'tel-caida-estrella', nombre:'Caída de estrella', alias:'Star drop', aparato:'telas', nivel:3, desde:['tel-llave-cadera'], final:true, dinamico:true,
    pasos:['Monta la envoltura completa y verifícala punto por punto.','Sube a la altura de trabajo manteniendo la forma cerrada.','Abre en estrella para liberar la envoltura.','Recibe la caída con el cuerpo tenso y la forma marcada.'],
    requisitos:['Todas las envolturas base automatizadas.','Supervisión de tu profe.'],
    errores:['Envoltura incompleta.','Cuerpo blando al recibir el tirón.'],
    seguridad:'Nunca una caída sin colchoneta y sin alguien que haya revisado la envoltura. Móntala primero a baja altura.' },

  { id:'tel-caida-cruz', nombre:'Caída en cruz', alias:'Cross back straddle drop', aparato:'telas', nivel:3, desde:['tel-cruz-espalda'], final:true, dinamico:true,
    pasos:['Monta la cruz de espalda y revisa ambas envolturas.','Compacta y sube a la altura elegida.','Abre las piernas para soltar la envoltura y frenar en straddle.'],
    requisitos:['Cruz de espalda perfecta.','Experiencia previa en caídas cortas.'],
    errores:['Abrir antes de tiempo.','Piernas flojas al frenar.'],
    seguridad:'Empieza por caídas de medio metro y ve subiendo solo cuando la recepción sea limpia.' },

  { id:'tel-rodadas-cadera', nombre:'Rodadas en llave de cadera', alias:'Hip key rolls', aparato:'telas', nivel:2, desde:['tel-llave-cadera'], dinamico:true,
    pasos:['Monta la llave de cadera y comprueba que la envoltura está bien asentada en el pliegue.','Agarra la tela de arriba y lleva el peso hacia atrás para iniciar la rodada.','Deja que la cadera gire alrededor de la tela con las piernas juntas y el abdomen activo.','Al terminar cada vuelta, recoloca la envoltura antes de encadenar la siguiente.'],
    requisitos:['Llave de cadera automatizada en ambos lados.','Invertida sin impulso.'],
    errores:['Separar las piernas durante el giro y perder la envoltura.','Encadenar rodadas sin revisar la envoltura.'],
    seguridad:'Empieza a la altura de la cadera y con una sola rodada. Añade vueltas solo cuando salgan limpias.' },

  { id:'tel-caida-back-balance', nombre:'Caída en back balance', alias:'Back balance drop', aparato:'telas', nivel:3, desde:['tel-llave-cadera'], final:true, dinamico:true,
    pasos:['Desde llave de cadera, coloca la tela en la zona lumbar y busca el equilibrio de espaldas.','Revisa que la tela queda envuelta como te ha enseñado tu profe antes de soltar.','Suelta las manos y deja caer el cuerpo hacia atrás con el cuerpo tenso.','Recibe la caída con el abdomen y las piernas activos.'],
    requisitos:['Llave de cadera perfecta.','Back balance estático cómodo.','Supervisión de tu profe.'],
    errores:['Soltar antes de estar en equilibrio.','Cuerpo blando al recibir.'],
    seguridad:'Colchoneta y supervisión siempre. Móntala primero a baja altura y no sigas si la envoltura te genera dudas.' },

  { id:'tel-slack-drop', nombre:'Caída con tela floja', alias:'Slack drop', aparato:'telas', nivel:3, desde:['tel-llave-cadera'], final:true, dinamico:true,
    pasos:['Monta la envoltura y prepara el tramo de tela floja tal y como te lo ha enseñado tu profe.','Comprueba la longitud de la tela floja: es la que decide cuánto caes.','Suelta con el cuerpo tenso y la forma marcada.','Recibe el tirón con el abdomen y los hombros activos.'],
    requisitos:['Caídas cortas (estrella o cruz) limpias.','Supervisión de tu profe.'],
    errores:['Dejar más tela floja de la que controlas.','Cuerpo blando al recibir el tirón.'],
    seguridad:'De las caídas con más tirón: más tela floja es más caída. Empieza con muy poca tela, con colchoneta y siempre con supervisión.' },

  { id:'cue-trepada', nombre:'Trepada en cuerda', alias:'Rope climb', aparato:'cuerda', nivel:1,
    pasos:['Agarra la cuerda por encima de la cabeza con las dos manos.','Sube las rodillas y pasa la cuerda por fuera de un muslo y sobre el empeine.','Pisa con el otro pie para bloquear.','Estira las piernas y sube las manos.'],
    requisitos:['Colgada activa 20 segundos.'],
    errores:['Bloquear con el pie equivocado y resbalar.','Trepar solo con brazos.'] },

  { id:'cue-llave-pie', nombre:'Llave de pie en cuerda', alias:'Foot lock', aparato:'cuerda', nivel:1, desde:['cue-trepada'],
    pasos:['Envuelve la cuerda alrededor del tobillo y bajo el empeine.','Fija la vuelta pisando con el otro pie.','Verifica la tensión antes de cargar.'],
    requisitos:['Trepada básica.'],
    errores:['Vuelta floja.','Cargar sin comprobar.'],
    seguridad:'La cuerda quema más que la tela: revisa la envoltura y evita deslizamientos con la piel descubierta.' },

  { id:'cue-invertida', nombre:'Invertida en cuerda', alias:'Inversion', aparato:'cuerda', nivel:1,
    pasos:['Agarra la cuerda a la altura de la cara.','Compacta las rodillas al pecho con el abdomen.','Rueda la cadera hacia arriba y estira las piernas.'],
    requisitos:['Compactar en L colgada.'],
    errores:['Impulso en vez de control abdominal.'] },

  { id:'cue-llave-cadera', nombre:'Llave de cadera en cuerda', alias:'Hip key', aparato:'cuerda', nivel:2, desde:['cue-invertida'],
    pasos:['Invierte y lleva la cuerda al pliegue de la cadera.','Envuelve pasando la cuerda por delante y cruzando las piernas.','Bloquea con el muslo antes de soltar manos.'],
    requisitos:['Invertida en cuerda.'],
    errores:['Envoltura demasiado alta en la cintura.'] },

  { id:'cue-banco', nombre:'Banco', alias:'Seat wrap', aparato:'cuerda', nivel:2, desde:['cue-llave-cadera'],
    pasos:['Desde llave de cadera, pasa la cuerda por detrás del muslo.','Siéntate sobre la envoltura repartiendo el peso.','Estira una pierna para marcar la forma.'],
    requisitos:['Llave de cadera en cuerda.'],
    errores:['Sentarse sobre una envoltura sin bloquear.'] },

  { id:'cue-sirena', nombre:'Sirena en cuerda', alias:'Mermaid', aparato:'cuerda', nivel:2, desde:['cue-llave-cadera'],
    pasos:['Desde llave de cadera, engancha el empeine superior en la cuerda.','Desliza la pierna de abajo hacia delante.','Arquea abriendo el pecho.'],
    requisitos:['Llave de cadera.'],
    errores:['Perder la tensión de la envoltura al arquear.'] },

  { id:'cue-crucifijo', nombre:'Crucifijo', alias:'Crucifix', aparato:'cuerda', nivel:2,
    pasos:['Envuelve la cuerda alrededor de un brazo hasta la axila.','Repite en el otro brazo manteniendo el pecho alto.','Abre los brazos en cruz con las escápulas activas.'],
    requisitos:['Buena resistencia de hombros.'],
    errores:['Colgar de las articulaciones con hombros pasivos.'],
    seguridad:'Mucha carga en los hombros: entra progresivamente y no lo mantengas más de unos segundos al principio.' },

  { id:'cue-plancha', nombre:'Plancha invertida', alias:'Meathook', aparato:'cuerda', nivel:3, desde:['cue-invertida'],
    pasos:['Invierte y coloca la cuerda por detrás de un hombro y bajo la axila.','Bloquea con el dorsal y el brazo pegado al cuerpo.','Estira las piernas fuera del eje manteniendo el bloqueo.'],
    requisitos:['Mucha fuerza de dorsal y core.','Invertida sin esfuerzo.'],
    errores:['Separar el brazo del cuerpo y perder el bloqueo.'] },

  { id:'cue-caida-sirena', nombre:'Caída de sirena', alias:'Mermaid drop', aparato:'cuerda', nivel:3, desde:['cue-sirena'], final:true, dinamico:true,
    pasos:['Monta la envoltura de sirena y revísala.','Compacta manteniendo la forma.','Suelta la envoltura y frena arqueando con el cuerpo tenso.'],
    requisitos:['Sirena automatizada.','Supervisión.'],
    errores:['Cuerpo blando al recibir.'],
    seguridad:'Colchoneta y supervisión siempre. Monta la caída primero a baja altura.' },

  { id:'cue-giro-llave-pie', nombre:'Giro en llave de pie', alias:'Footlock spin', aparato:'cuerda', nivel:1, desde:['cue-llave-pie'], dinamico:true,
    pasos:['Monta la llave de pie y verifica la vuelta.','Agarra la cuerda con las dos manos y pega el cuerpo a ella.','Quien está abajo gira la cuerda: compacta el cuerpo para girar más rápido y ábrelo para frenar.','Al terminar, fija la mirada en un punto para recuperar la orientación.'],
    requisitos:['Llave de pie en cuerda fiable.','Alguien que sepa girar la cuerda desde abajo.'],
    errores:['Separarse de la cuerda y aflojar la llave con la fuerza del giro.'],
    seguridad:'El giro marea: empieza con pocas vueltas, para en cuanto te marees y baja con calma.' },

  { id:'cue-rodadas-cadera', nombre:'Rodadas en llave de cadera en cuerda', alias:'Hip key rolls', aparato:'cuerda', nivel:2, desde:['cue-llave-cadera'], dinamico:true,
    pasos:['Monta la llave de cadera y comprueba que la cuerda está en el pliegue, no en la cintura.','Agarra la cuerda por encima y lleva el peso hacia atrás para iniciar la rodada.','Gira alrededor de la cuerda con las piernas juntas y el abdomen activo.','Recoloca la envoltura antes de encadenar la siguiente vuelta.'],
    requisitos:['Llave de cadera en cuerda automatizada.'],
    errores:['Envoltura alta en la cintura que se desplaza al girar.','Encadenar vueltas sin revisar.'],
    seguridad:'La cuerda roza más que la tela: ropa larga en cadera y piernas, y empieza a baja altura.' },

  { id:'cue-caida-cadera', nombre:'Caída de llave de cadera', alias:'Hip key drop', aparato:'cuerda', nivel:3, desde:['cue-llave-cadera'], final:true, dinamico:true,
    pasos:['Monta la envoltura de la caída como te la ha enseñado tu profe y revísala.','Compacta manteniendo la forma.','Suelta y deja que la cuerda se desenrolle con el cuerpo tenso.','Frena con la cadera y el abdomen activos al final del recorrido.'],
    requisitos:['Llave de cadera en cuerda perfecta.','Supervisión de tu profe.'],
    errores:['Envoltura incompleta.','Cuerpo blando al frenar.'],
    seguridad:'Colchoneta y supervisión siempre. La cuerda quema: ropa larga y nunca piel descubierta en la zona de la envoltura.' },

  { id:'tra-subida', nombre:'Subida a la barra', alias:'Pullover', aparato:'trapecio', nivel:1, desde:['tra-batidos'], inicio:true,
    pasos:['Agarra la barra con las manos a la anchura de los hombros.','Lleva las rodillas al pecho y pasa las piernas por encima de la barra.','Rueda la cadera sobre la barra y siéntate.'],
    requisitos:['Colgada activa.','Compactar colgada.'],
    errores:['Impulsar con las piernas sin activar el abdomen.','Barra por debajo de la cadera al rodar.'] },

  { id:'tra-sentada', nombre:'Sentada en barra', alias:'Sit', aparato:'trapecio', nivel:1, desde:['tra-subida'],
    pasos:['Desde la subida, coloca la barra bajo los isquios.','Agarra las cuerdas a la altura del pecho.','Alarga la columna y encuentra el equilibrio.'],
    requisitos:['Subida a la barra.'],
    errores:['Sentarse demasiado atrás y perder el equilibrio.'] },

  { id:'tra-colgada-rodillas', nombre:'Colgada de rodillas', alias:'Knee hang', aparato:'trapecio', nivel:1, desde:['tra-sentada'],
    pasos:['Desde sentada, engancha las corvas en la barra.','Sujétate a las cuerdas mientras bajas el tronco.','Deja caer los brazos cuando el enganche esté firme.'],
    requisitos:['Sentada estable.'],
    errores:['Enganchar con la corva demasiado abierta.'],
    seguridad:'Baja siempre el tronco con las manos en las cuerdas, nunca soltándote de golpe.' },

  { id:'tra-nido', nombre:'Nido', alias:"Bird's nest", aparato:'trapecio', nivel:2, desde:['tra-colgada-rodillas'],
    pasos:['Desde colgada de rodillas, agarra las cuerdas por detrás.','Engancha los empeines en la barra.','Arquea la espalda llevando el pecho hacia delante.'],
    requisitos:['Colgada de rodillas.','Movilidad de espalda.'],
    errores:['Forzar la lumbar en vez de repartir el arco.'] },

  { id:'tra-media-luna', nombre:'Media luna', alias:'Half moon', aparato:'trapecio', nivel:2, desde:['tra-sentada'],
    pasos:['Desde sentada, pasa una pierna por fuera de la cuerda.','Engancha la corva y deja caer el tronco hacia el lado.','Estira la pierna libre y abre el pecho.'],
    requisitos:['Sentada estable.'],
    errores:['Cadera girada que rompe la línea.'] },

  { id:'tra-angel', nombre:'Ángel', alias:'Gazelle', aparato:'trapecio', nivel:2, desde:['tra-sentada'],
    pasos:['Desde sentada, coloca una pierna estirada sobre la barra.','Engancha el pie de atrás en la cuerda.','Arquea abriendo brazos y pecho.'],
    requisitos:['Sentada y media luna.'],
    errores:['Apoyo inestable en la barra.'] },

  { id:'tra-amazona', nombre:'Amazona', alias:'Amazon', aparato:'trapecio', nivel:2, desde:['tra-sentada'],
    pasos:['Desde sentada, apoya una rodilla sobre la barra.','Sujeta las cuerdas y sube el cuerpo hasta quedar erguida.','Estira la pierna libre hacia atrás.'],
    requisitos:['Sentada estable.','Fuerza de pierna de apoyo.'],
    errores:['Rodilla mal colocada sobre la barra.'] },

  { id:'tra-molinillo', nombre:'Molinillo', alias:'Mill circle', aparato:'trapecio', nivel:2, desde:['tra-sentada'], dinamico:true,
    pasos:['Desde sentada, pasa una pierna por delante de la barra y otra por detrás.','Agarra las cuerdas y deja caer el peso hacia atrás.','Gira alrededor de la barra manteniendo las piernas en tijera.'],
    requisitos:['Sentada y colgada de rodillas.'],
    errores:['Cerrar la tijera durante el giro.'] },

  { id:'tra-plancha', nombre:'Plancha en cuerdas', alias:'Planche', aparato:'trapecio', nivel:3, desde:['tra-sentada'],
    pasos:['Agarra las dos cuerdas por encima de la barra.','Bloquea escápulas y lleva el cuerpo a la horizontal.','Mantén la línea con abdomen y glúteo activos.'],
    requisitos:['Mucha fuerza de core y hombros.'],
    errores:['Cadera caída.','Hombros por delante de las manos.'] },

  { id:'tra-colgada-tobillos', nombre:'Colgada de tobillos', alias:'Ankle hang', aparato:'trapecio', nivel:3, desde:['tra-nido'],
    pasos:['Desde nido u otra forma, coloca los empeines sobre la barra y los talones por fuera.','Bloquea los tobillos apretando contra la barra.','Baja el tronco con las manos en las cuerdas hasta soltar.'],
    requisitos:['Bloqueo de tobillos verificado.','Supervisión.'],
    errores:['Bloqueo flojo.','Soltar las manos sin comprobar.'],
    seguridad:'De las figuras con más riesgo del trapecio. Nunca sin colchoneta y sin alguien mirando el bloqueo.' },

  { id:'tra-caida-espalda', nombre:'Caída de espalda', alias:'Back balance', aparato:'trapecio', nivel:3, desde:['tra-sentada'], dinamico:true,
    pasos:['Desde sentada, engancha las corvas y agarra las cuerdas.','Deja caer el tronco hacia atrás con control.','Frena el movimiento con las piernas y el abdomen.'],
    requisitos:['Colgada de rodillas sólida.','Fuerza de isquios.'],
    errores:['Soltar el control y caer de golpe.'],
    seguridad:'Colchoneta y progresión: primero el movimiento a medio recorrido, con las manos siempre disponibles.' },

  { id:'tra-batidos', nombre:'Batidos', alias:'Beats', aparato:'trapecio', nivel:1, dinamico:true,
    pasos:['Cuelga de la barra con agarre activo y los hombros encajados.','Arquea ligeramente llevando las piernas hacia atrás.','Pasa a posición hueca llevando las piernas hacia delante.','Encadena el movimiento desde el abdomen, sin doblar los codos, y frena antes de soltar.'],
    requisitos:['Colgada activa 30 segundos.'],
    errores:['Generar el impulso con los brazos en vez de con el cuerpo.','Soltar la barra en pleno balanceo.'],
    seguridad:'Suelta siempre con el cuerpo quieto, nunca en el punto alto del balanceo.' },

  { id:'tra-vuelta-cadera', nombre:'Vuelta de cadera atrás', alias:'Back hip circle', aparato:'trapecio', nivel:2, desde:['tra-subida'], dinamico:true,
    pasos:['Desde la subida, quédate en apoyo con la barra en la cadera y los brazos estirados.','Lleva las piernas un poco atrás y déjalas volver hacia la barra.','Gira hacia atrás alrededor de la barra manteniéndola pegada a la cadera.','Termina otra vez en apoyo con los brazos estirados.'],
    requisitos:['Subida a la barra limpia.','Buena fuerza de agarre.'],
    errores:['Separar la cadera de la barra durante el giro.','Doblar los codos.'] },

  { id:'tra-corvas-talones', nombre:'Caída de corvas a talones', alias:'Hocks to heels', aparato:'trapecio', nivel:3, desde:['tra-colgada-rodillas'], final:true, dinamico:true,
    pasos:['Desde colgada de rodillas, genera un balanceo controlado.','En el punto que te marque tu profe, suelta las corvas.','Deja que la barra resbale hasta el bloqueo de talones con los pies en flexión.','Recibe con los tobillos firmes y el cuerpo tenso.'],
    requisitos:['Colgada de tobillos sólida y verificada.','Supervisión de tu profe.'],
    errores:['Pies relajados que no bloquean.','Soltar las corvas fuera de tiempo.'],
    seguridad:'De los dinámicos con más riesgo del trapecio. Nunca sin colchoneta gruesa, supervisión directa y progresiones previas.' },

  { id:'str-colgada', nombre:'Colgada activa en straps', alias:'Active hang', aparato:'straps', nivel:1,
    pasos:['Comprueba que los dos lazos están a la misma altura.','Mete cada mano en su lazo hasta que quede ajustado alrededor de la muñeca y agarra la correa por encima.','Cuelga con los brazos estirados y aleja los hombros de las orejas.','Mantén el cuerpo quieto, sin balancearte, de 10 a 20 segundos.'],
    requisitos:['Colgada activa en barra 30 segundos.'],
    errores:['Hombros pasivos, colgando de las articulaciones.','Lazo flojo que se desliza hacia la mano.'],
    seguridad:'Revisa los lazos antes de cada subida: si uno se escurre de la muñeca, te suelta. Empieza siempre con los pies cerca del suelo.' },

  { id:'str-un-brazo', nombre:'Colgada a un brazo', alias:'One-arm hang', aparato:'straps', nivel:2, desde:['str-colgada'],
    pasos:['Desde colgada activa, aprieta la escápula del brazo que se queda.','Suelta poco a poco la otra mano, sin dejar caer el hombro.','Frena el giro con el abdomen y la mano libre pegada al cuerpo.','Vuelve a agarrar la segunda correa antes de que el hombro ceda.'],
    requisitos:['Colgada activa sólida en ambos brazos.','Colgada a un brazo en barra.'],
    errores:['Dejar que el hombro suba hacia la oreja.','Girar sin control.'],
    seguridad:'Mucha carga en un solo hombro: tiempos cortos y alterna lados.' },

  { id:'str-invertida', nombre:'Invertida en straps', alias:'Inversion', aparato:'straps', nivel:1, desde:['str-colgada'],
    pasos:['Desde colgada activa, lleva las rodillas al pecho con el abdomen.','Rueda la cadera hacia arriba con los brazos estirados y pegados al cuerpo.','Estira las piernas hacia el techo hasta quedar cabeza abajo.','Baja por el mismo camino, sin dejarte caer.'],
    requisitos:['Colgada activa estable.','Invertida en telas o cuerda.'],
    errores:['Separar los brazos del cuerpo.','Subir con impulso en vez de con el abdomen.'] },

  { id:'str-straddle', nombre:'Straddle invertido', alias:'Inverted straddle', aparato:'straps', nivel:1, desde:['str-invertida'],
    pasos:['Desde invertida, abre las piernas en straddle.','Mantén la cadera encima de los hombros.','Cierra las piernas para volver a la invertida.'],
    requisitos:['Invertida en straps.'],
    errores:['Dejar caer la cadera al abrir.'] },

  { id:'str-alemana', nombre:'Colgada alemana', alias:'German hang / Skin the cat', aparato:'straps', nivel:2, desde:['str-invertida'],
    pasos:['Desde invertida, sigue bajando las piernas por detrás con los brazos estirados.','Deja que los hombros vayan a extensión sin perder la activación.','Para en cuanto notes el estiramiento y aguanta un par de segundos.','Vuelve por el mismo camino hasta la invertida.'],
    requisitos:['Invertida controlada.','Movilidad de hombro en extensión.'],
    errores:['Dejarse caer en la posición sin control.','Pasar del rango de movilidad que tienes.'],
    seguridad:'Baja solo hasta donde llegue tu movilidad. Es la base de las dislocaciones: no la fuerces nunca.' },

  { id:'str-front-lever', nombre:'Plancha frontal', alias:'Front lever', aparato:'straps', nivel:3, desde:['str-invertida'],
    pasos:['Desde invertida con el cuerpo recto, empieza a bajar hacia delante, boca arriba.','Empuja las correas hacia la cadera con los brazos estirados.','Detente con el cuerpo horizontal y glúteo y abdomen apretados.'],
    requisitos:['Plancha frontal agrupada en barra.','Mucha fuerza de dorsal y core.'],
    errores:['Doblar los codos.','Arquear la zona lumbar.'] },

  { id:'str-back-lever', nombre:'Plancha dorsal', alias:'Back lever', aparato:'straps', nivel:3, desde:['str-alemana'],
    pasos:['Desde colgada alemana, sube el cuerpo hasta la horizontal, mirando al suelo.','Mantén los brazos estirados y las escápulas activas.','Aprieta glúteo y abdomen para que la cadera no caiga.'],
    requisitos:['Colgada alemana cómoda.','Fuerza de hombro en extensión.'],
    errores:['Cadera caída.','Doblar los codos.'],
    seguridad:'Carga alta en hombro y bíceps. Progresa con la versión agrupada antes de estirar las piernas.' },

  { id:'str-dislocacion', nombre:'Dislocación', alias:'Dislocate', aparato:'straps', nivel:3, desde:['str-invertida'], final:true, dinamico:true,
    pasos:['Desde invertida, extiende el cuerpo hacia arriba con las piernas juntas.','Abre los brazos hacia los lados mientras el cuerpo pasa por delante.','Gira por los hombros con los brazos estirados hasta volver a colgada.','Recibe el final del giro con los hombros activos, sin quedarte colgando de las articulaciones.'],
    requisitos:['Colgada alemana sin molestias.','Mucha fuerza y movilidad de hombro.','Supervisión de tu profe.'],
    errores:['Doblar los codos durante el giro.','Recibir el final con los hombros pasivos.'],
    seguridad:'Una de las figuras con más riesgo de lesión de hombro. Solo con tu profe, con progresiones previas y nunca en frío.' },

  { id:'str-batidos', nombre:'Batidos en straps', alias:'Beats', aparato:'straps', nivel:1, desde:['str-colgada'], dinamico:true,
    pasos:['Desde colgada activa, arquea ligeramente llevando las piernas atrás.','Pasa a posición hueca llevando las piernas por delante.','Encadena el balanceo desde el abdomen, con los hombros activos todo el rato.','Frena poco a poco hasta quedarte quieta antes de bajar.'],
    requisitos:['Colgada activa en straps estable.'],
    errores:['Hombros pasivos en el punto más bajo.','Doblar los codos para generar impulso.'],
    seguridad:'Revisa los lazos antes de empezar: el balanceo multiplica la carga sobre las muñecas.' },

  { id:'str-invertida-batido', nombre:'Invertida con batido', alias:'Beat to inversion', aparato:'straps', nivel:2, desde:['str-batidos'], dinamico:true,
    pasos:['Genera dos o tres batidos controlados.','En el batido hacia delante, aprovecha el impulso para subir la cadera.','Termina en invertida con los brazos estirados y pegados al cuerpo.','Frena el balanceo en la invertida antes de seguir.'],
    requisitos:['Batidos en straps.','Invertida en straps sin impulso.'],
    errores:['Subir tarde y perder el impulso.','Abrir los brazos al llegar arriba.'] },

  { id:'str-inlocate', nombre:'Inlocate', alias:'Inlocate', aparato:'straps', nivel:3, desde:['str-alemana'], final:true, dinamico:true,
    pasos:['Desde colgada alemana, genera un balanceo controlado.','En el balanceo hacia atrás, empuja las correas hacia abajo y sube la cadera.','Gira por los hombros con los brazos estirados hasta la invertida.','Recibe la invertida con los hombros activos.'],
    requisitos:['Colgada alemana sin molestias.','Las progresiones que te marque tu profe.','Supervisión.'],
    errores:['Doblar los codos durante el giro.','Recibir con los hombros pasivos.'],
    seguridad:'Riesgo alto de lesión de hombro. Solo con tu profe, con progresiones previas y nunca en frío.' }
];

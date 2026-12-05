const APARATOS = {
  telas:  { nombre: 'Telas',       corto: 'TEL' },
  cuerda: { nombre: 'Cuerda lisa', corto: 'CUE', breve: 'Cuerda' },
  trapecio:{ nombre: 'Trapecio',   corto: 'TRA' },
  straps: { nombre: 'Straps',      corto: 'STR' },
  // En el suelo y por parejas: `deSuelo` quita del calentamiento lo de colgarse.
  acroportes: { nombre: 'Acroportes', corto: 'ACR', breve: 'Acro', deSuelo: true }
};

const TRUCOS = [
  { id:'tel-trepada-francesa', nombre:'Trepada francesa', alias:'French climb', italiano:'Salita francese', otros:['Subida francesa'], aparato:'telas', nivel:1,
    pasos:['Con las dos telas juntas, agárralas por encima de la cabeza.','Sube las rodillas y envuelve la tela una vez alrededor de una pierna, de forma que acabe por encima del empeine.','Pisa la tela sobre el empeine con el otro pie para hacer la pinza.','Ponte de pie sobre la pinza, sube las manos y repite.'],
    requisitos:['Colgarse de las telas 20 segundos sin soltar.','Bloqueo de escápulas activo.'],
    errores:['Tirar solo con brazos en vez de empujar con piernas.','Perder la presión entre los pies y resbalar.'] },

  { id:'tel-trepada-rusa', nombre:'Trepada rusa', alias:'Russian climb', italiano:'Salita russa', otros:['Subida rusa','Salita classica'], aparato:'telas', nivel:1,
    pasos:['Con las dos telas juntas, agárralas por encima de la cabeza.','Sube las rodillas y engancha la tela con un pie, sin darle la vuelta a la pierna, de forma que pase por encima del empeine.','Pisa la tela sobre ese empeine con el otro pie.','Ponte de pie sobre la pisada, sube las manos y repite el enganche en cada escalón.'],
    requisitos:['Trepada francesa cómoda.'],
    errores:['Enganchar el tejido flojo y que ceda al cargar peso.','Mirar los pies en vez de mantener el pecho alto.'] },

  { id:'tel-llave-pie', nombre:'Llave de pie simple', alias:'Single footlock', italiano:'Chiave di piede', otros:['Llave de pie','Footlock','Foot lock','Nodo piede'], aparato:'telas', nivel:1, desde:['tel-trepada-francesa','tel-trepada-rusa'],
    pasos:['Desde la trepada, con las rodillas arriba, pasa la tela por fuera del pie y por debajo, hasta que la cola quede sobre el empeine.','Pisa la cola sobre el empeine con el otro pie para fijar la vuelta.','Comprueba que la envoltura queda tensa antes de cargar peso.','Estira las piernas para quedarte de pie en la llave.'],
    requisitos:['Trepada básica.','Saber deshacer la llave con control.'],
    errores:['Envolver por dentro del tobillo: la llave se suelta al cargar.','Cargar peso sin verificar la vuelta.'],
    seguridad:'Practica siempre a la altura de la cadera hasta que la envoltura te salga idéntica diez veces seguidas.' },

  { id:'tel-doble-llave-pie', nombre:'Doble llave de pie', alias:'Double footlock', italiano:'Doppia chiave di piede', otros:['Doble llave','Double foot lock'], aparato:'telas', nivel:1, desde:['tel-llave-pie'],
    pasos:['Haz una llave de pie en un pie.','Repite la envoltura en el segundo pie con la otra tela.','Estira ambas piernas y abre en segunda para comprobar la tensión.'],
    requisitos:['Llave de pie simple fiable en ambos lados.'],
    errores:['Envolturas de distinta tensión: una carga más que la otra.'] },

  { id:'tel-invertida', nombre:'Invertida', alias:'Inversion', italiano:'Inversione', otros:['Inversión','Tuck up','Tuck inversion'], aparato:'telas', nivel:1,
    pasos:['Agarra las telas a la altura de la cara, codos ligeramente flexionados.','Activa abdomen y lleva las rodillas al pecho sin balancearte.','Sigue rodando la cadera hacia arriba hasta quedar cabeza abajo.','Estira las piernas hacia el techo, mirada al suelo.'],
    requisitos:['Colgada activa con hombros encajados.','Compactar en L colgada 5 segundos.'],
    errores:['Usar impulso de piernas en vez de abdomen.','Dejar los hombros pasivos, colgando de las articulaciones.'] },

  { id:'tel-bandera', nombre:'Bandera', alias:'Flag', italiano:'Bandiera', aparato:'telas', nivel:2, desde:['tel-invertida'],
    pasos:['Desde invertida, separa las telas.','Pasa una pierna por fuera de una tela y engánchala en el pliegue de la cadera.','Extiende la otra pierna en línea y abre el pecho.','Suelta progresivamente una mano para marcar la forma.'],
    requisitos:['Invertida limpia.','Llave de cadera.'],
    errores:['Cadera desalineada que rompe la línea.','Enganchar demasiado bajo y resbalar.'] },

  { id:'tel-llave-cadera', nombre:'Llave de cadera', alias:'Hip key', italiano:'Chiave di ventre', otros:['Hip lock','Hiplock'], aparato:'telas', nivel:2, desde:['tel-invertida'],
    pasos:['Invierte con las telas separadas.','Pasa la pierna de delante por delante de su tela y bájala: la tela queda en el pliegue de la cadera.','Lleva la otra pierna atrás, estirada, para bloquear la envoltura.','Comprueba el bloqueo antes de soltar las manos.'],
    requisitos:['Invertida sin impulso.'],
    errores:['Envoltura floja que se deshace al girar.','Soltar las manos antes de verificar.'],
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

  { id:'cue-trepada', nombre:'Trepada en cuerda', alias:'Rope climb', italiano:'Salita in corda', otros:['Subida en cuerda','Climb'], aparato:'cuerda', nivel:1,
    pasos:['Agarra la cuerda por encima de la cabeza con las dos manos.','Sube las rodillas y pasa la cuerda por fuera de un muslo y sobre el empeine.','Pisa con el otro pie para bloquear.','Estira las piernas y sube las manos.'],
    requisitos:['Colgada activa 20 segundos.'],
    errores:['Bloquear con el pie equivocado y resbalar.','Trepar solo con brazos.'] },

  { id:'cue-llave-pie', nombre:'Llave de pie en cuerda', alias:'Foot lock', italiano:'Chiave di piede', otros:['Footlock','Llave de pie','Nodo piede'], aparato:'cuerda', nivel:1, desde:['cue-trepada'],
    pasos:['Envuelve la cuerda alrededor del tobillo y bajo el empeine.','Fija la vuelta pisando con el otro pie.','Verifica la tensión antes de cargar.'],
    requisitos:['Trepada básica.'],
    errores:['Vuelta floja.','Cargar sin comprobar.'],
    seguridad:'La cuerda quema más que la tela: revisa la envoltura y evita deslizamientos con la piel descubierta.' },

  { id:'cue-invertida', nombre:'Invertida en cuerda', alias:'Inversion', italiano:'Inversione', otros:['Inversión','Tuck inversion'], aparato:'cuerda', nivel:1,
    pasos:['Agarra la cuerda a la altura de la cara.','Compacta las rodillas al pecho con el abdomen.','Rueda la cadera hacia arriba y estira las piernas.'],
    requisitos:['Compactar en L colgada.'],
    errores:['Impulso en vez de control abdominal.'] },

  { id:'cue-llave-cadera', nombre:'Llave de cadera en cuerda', alias:'Hip key', italiano:'Chiave di ventre', otros:['Hip lock','Hiplock'], aparato:'cuerda', nivel:2, desde:['cue-invertida'],
    pasos:['Invierte y pasa la pierna de delante por delante de la cuerda: la cuerda queda en el pliegue de la cadera.','Lleva la otra pierna atrás, estirada, para bloquear la envoltura.','Comprueba el bloqueo con el muslo antes de soltar las manos.'],
    requisitos:['Invertida en cuerda.'],
    errores:['Envoltura demasiado alta en la cintura.'] },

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

  { id:'tra-subida', nombre:'Subida a la barra', alias:'Pullover', italiano:'Salita in capovolta', otros:['Pull over','Subida de barriga'], aparato:'trapecio', nivel:1, desde:['tra-batidos'], inicio:true,
    pasos:['Agarra la barra con las manos a la anchura de los hombros y empieza a tirar.','Lleva las rodillas al pecho y pasa las piernas por encima de la barra.','Rueda la cadera por encima de la barra hasta quedar en apoyo, con los brazos estirados.'],
    requisitos:['Colgada activa.','Compactar colgada.'],
    errores:['Impulsar con las piernas sin activar el abdomen.','Barra por debajo de la cadera al rodar.'] },

  { id:'tra-sentada', nombre:'Sentada en barra', alias:'Sit', italiano:'Seduta', otros:['Sentado','Seat','Sitting'], aparato:'trapecio', nivel:1, desde:['tra-subida'],
    pasos:['Desde el apoyo, pasa las piernas por delante de la barra y siéntate con la barra bajo los isquios.','Agarra las cuerdas a la altura del pecho.','Alarga la columna y encuentra el equilibrio.'],
    requisitos:['Subida a la barra.'],
    errores:['Sentarse demasiado atrás y perder el equilibrio.'] },

  { id:'tra-colgada-rodillas', nombre:'Colgada de rodillas', alias:'Knee hang', italiano:'Doppia poplitea', otros:['Colgada de corvas','Hock hang','Hocks'], aparato:'trapecio', nivel:1, desde:['tra-sentada'],
    pasos:['Desde sentada, échate atrás con las manos en las cuerdas hasta tener la barra en las corvas.','Sujétate a las cuerdas mientras bajas el tronco.','Deja caer los brazos cuando el enganche esté firme.'],
    requisitos:['Sentada estable.'],
    errores:['Enganchar con la corva demasiado abierta.'],
    seguridad:'Baja siempre el tronco con las manos en las cuerdas, nunca soltándote de golpe.' },

  { id:'tra-nido', nombre:'Nido', alias:"Bird's nest", italiano:'Nido', otros:['Nido de pájaro','Nest'], aparato:'trapecio', nivel:2, desde:['tra-batidos'],
    pasos:['Colgada de la barra con las manos, sube las piernas agrupadas hasta quedar cabeza abajo.','Engancha los empeines en las cuerdas, uno en cada una, por encima de las manos.','Empuja la cadera hacia delante y arquea la espalda: tripa hacia el suelo y pecho al frente.'],
    requisitos:['Colgada activa de la barra.','Subir las piernas agrupadas colgada de las manos.','Movilidad de espalda.'],
    errores:['Forzar la lumbar en vez de repartir el arco.'] },

  { id:'tra-media-luna', nombre:'Media luna', alias:'Half moon', italiano:'Mezzaluna', aparato:'trapecio', nivel:2, desde:['tra-sentada'],
    pasos:['Desde sentada, pasa una pierna por fuera de la cuerda.','Engancha la corva y deja caer el tronco hacia el lado.','Estira la pierna libre y abre el pecho.'],
    requisitos:['Sentada estable.'],
    errores:['Cadera girada que rompe la línea.'] },

  { id:'tra-angel', nombre:'Gacela', alias:'Gazelle', italiano:'Gazzella', aparato:'trapecio', nivel:2, desde:['tra-sentada'],
    pasos:['Desde sentada, ponte de lado sobre la barra y estira una pierna a lo largo de ella, con el tobillo por fuera de la cuerda.','Dobla la otra pierna, con la cuerda entre la rodilla y el cuerpo.','Déjate caer hacia atrás por debajo de la barra y abre los brazos.'],
    requisitos:['Sentada estable.','Colgada de rodillas.'],
    errores:['Apoyo inestable en la barra.','Dejarse caer sin la cuerda bien sujeta entre la rodilla y el cuerpo.'] },

  { id:'tra-amazona', nombre:'Amazona', alias:'Amazon', italiano:'Amazzone', aparato:'trapecio', nivel:2, desde:['tra-sentada'],
    pasos:['Desde sentada junto a una cuerda, pásala por detrás del cuello.','Inclínate hacia fuera: la cuerda queda atrapada entre el cuello y el hombro.','Estira hacia abajo el brazo de ese lado hasta agarrar la barra, y suelta la otra mano.'],
    requisitos:['Sentada estable.','Hombros estables.'],
    errores:['Dejar que la cuerda suba hacia la garganta en vez de quedar entre el cuello y el hombro.'] },

  { id:'tra-molinillo', nombre:'Molinillo', alias:'Mill circle', italiano:'Mulinello', otros:['Molino','Stride circle'], aparato:'trapecio', nivel:2, desde:['tra-sentada'], dinamico:true,
    pasos:['Desde sentada, pasa una pierna por delante de la barra y otra por detrás.','Agarra las cuerdas y deja caer el peso hacia atrás.','Gira alrededor de la barra manteniendo las piernas en tijera.'],
    requisitos:['Sentada y colgada de rodillas.'],
    errores:['Cerrar la tijera durante el giro.'] },

  { id:'tra-plancha', nombre:'Plancha en cuerdas', alias:'Planche', italiano:'Planche', otros:['Plancha'], aparato:'trapecio', nivel:3, desde:['tra-sentada'],
    pasos:['Agarra las dos cuerdas por encima de la barra.','Bloquea escápulas y lleva el cuerpo a la horizontal.','Mantén la línea con abdomen y glúteo activos.'],
    requisitos:['Mucha fuerza de core y hombros.'],
    errores:['Cadera caída.','Hombros por delante de las manos.'] },

  { id:'tra-colgada-tobillos', nombre:'Colgada de tobillos', alias:'Ankle hang', italiano:'Tenuta talloni', aparato:'trapecio', nivel:3, desde:['tra-nido'],
    pasos:['Desde el nido, baja los pies por las cuerdas hasta la barra.','Con la barra detrás de los tobillos y un pie en cada cuerda, por el empeine, pon los pies en flexión y estira las piernas.','Suelta las manos poco a poco y baja el tronco con control hasta colgar de los tobillos.'],
    requisitos:['Bloqueo de tobillos verificado.','Supervisión.'],
    errores:['Bloqueo flojo.','Soltar las manos sin comprobar.'],
    seguridad:'De las figuras con más riesgo del trapecio. Nunca sin colchoneta y sin alguien mirando el bloqueo.' },

  { id:'tra-caida-espalda', nombre:'Caída de espalda', alias:'Drop to hocks', italiano:'Caduta indietro in poplitea', aparato:'trapecio', nivel:3, desde:['tra-sentada'], dinamico:true,
    pasos:['Desde sentada, con las manos en las cuerdas, echa el tronco un poco atrás.','Suelta y déjate caer hacia atrás con control: la barra resbala hasta las corvas.','Frena el movimiento con las piernas y el abdomen.'],
    requisitos:['Colgada de rodillas sólida.','Fuerza de isquios.'],
    errores:['Soltar el control y caer de golpe.'],
    seguridad:'Colchoneta y progresión: primero el movimiento a medio recorrido, con las manos siempre disponibles.' },

  { id:'tra-batidos', nombre:'Batidos', alias:'Beats', italiano:'Slanci', otros:['Balanceos','Swings'], aparato:'trapecio', nivel:1, dinamico:true,
    pasos:['Cuelga de la barra con agarre activo y los hombros encajados.','Arquea ligeramente llevando las piernas hacia atrás.','Pasa a posición hueca llevando las piernas hacia delante.','Encadena el movimiento desde el abdomen, sin doblar los codos, y frena antes de soltar.'],
    requisitos:['Colgada activa 30 segundos.'],
    errores:['Generar el impulso con los brazos en vez de con el cuerpo.','Soltar la barra en pleno balanceo.'],
    seguridad:'Suelta siempre con el cuerpo quieto, nunca en el punto alto del balanceo.' },

  { id:'tra-vuelta-cadera', nombre:'Vuelta de cadera atrás', alias:'Back hip circle', italiano:'Giro addominale indietro', otros:['Vuelta de cadera','Hip circle'], aparato:'trapecio', nivel:2, desde:['tra-subida'], dinamico:true,
    pasos:['Desde la subida, quédate en apoyo con la barra en la cadera y los brazos estirados.','Lleva las piernas un poco atrás y déjalas volver hacia la barra.','Gira hacia atrás alrededor de la barra manteniéndola pegada a la cadera.','Termina otra vez en apoyo con los brazos estirados.'],
    requisitos:['Subida a la barra limpia.','Buena fuerza de agarre.'],
    errores:['Separar la cadera de la barra durante el giro.','Doblar los codos.'] },

  { id:'tra-corvas-talones', nombre:'Caída de corvas a talones', alias:'Hocks to heels', italiano:'Caduta da poplitea ai talloni', otros:['Corvas a talones','Caída a talones','Knee hang to heel hang'], aparato:'trapecio', nivel:3, desde:['tra-colgada-rodillas'], final:true, dinamico:true,
    pasos:['Desde colgada de rodillas, genera un balanceo controlado.','En el punto que te marque tu profe, suelta las corvas.','Deja que la barra resbale hasta el bloqueo de talones con los pies en flexión.','Recibe con los tobillos firmes y el cuerpo tenso.'],
    requisitos:['Colgada de tobillos sólida y verificada.','Supervisión de tu profe.'],
    errores:['Pies relajados que no bloquean.','Soltar las corvas fuera de tiempo.'],
    seguridad:'De los dinámicos con más riesgo del trapecio. Nunca sin colchoneta gruesa, supervisión directa y progresiones previas.' },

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

  // Acroportes: figuras por parejas. El portor (la base) sostiene y el ágil
  // (quien vuela) va encima. Los pasos dicen qué hace cada uno.

  { id:'acr-avion', nombre:'Avión', alias:'Front bird', italiano:'Front bird', otros:['Pájaro','Pájaro frontal','Bird','Airplane'], aparato:'acroportes', nivel:1,
    pasos:['Portor: túmbate boca arriba y apoya las plantas en los huesos de la cadera del ágil, que está de pie frente a ti, con las puntas un poco hacia fuera.','Agarraos de las manos. Ágil: inclínate hacia delante y deja caer el peso en sus pies.','Portor: estira las piernas hasta tener los tobillos encima de la cadera. Ágil: despega los pies del suelo con el cuerpo recto y tenso.','Cuando estéis estables, soltad las manos. Ágil: abre los brazos y mira al frente.'],
    requisitos:['Ágil: cuerpo tenso en plancha 30 segundos.','Portor: piernas estiradas en vertical, tumbado, sin que se doblen las rodillas.','Alguien que haga de seguridad las primeras veces.'],
    errores:['Portor: pies en la tripa o en los muslos en vez de en los huesos de la cadera: el ágil se cae hacia un lado.','Portor: tobillos por delante o por detrás de la cadera: las piernas se cansan y el ágil se escurre.','Ágil: cuerpo blando, doblado por la cadera.'],
    seguridad:'Las primeras veces, con alguien de seguridad al lado y las manos cerca de los hombros del ágil. Si algo se tuerce, el portor dobla las rodillas y deja al ágil de pie en el suelo: nada de aguantar a la fuerza.' },

  { id:'acr-hoja-plegada', nombre:'Hoja plegada', alias:'Folded leaf', italiano:'Folded leaf', otros:['Hoja doblada'], aparato:'acroportes', nivel:1, desde:['acr-avion'],
    pasos:['Desde el avión, portor: lleva los pies un poco hacia el pliegue de la cadera del ágil, sin sacar los tobillos de encima de tu cadera.','Ágil: dobla el tronco hacia abajo y deja colgar la cabeza y los brazos.','Ágil: suelta también las piernas y deja que el cuerpo cuelgue doblado por la cadera. Para salir, vuelve a estirarte hasta el avión.'],
    requisitos:['Avión estable.'],
    errores:['Portor: pies tan arriba que se clavan en la tripa: el ágil no se puede doblar.','Ágil: aguantar las piernas o el cuello en vez de soltarlos.'] },

  { id:'acr-trono', nombre:'Trono', alias:'Throne', italiano:'Throne', aparato:'acroportes', nivel:1, desde:['acr-avion'],
    pasos:['Desde el avión, agarraos de las manos. Ágil: lleva el peso a una cadera y recoge la otra rodilla hacia el pecho. Portor: pasa ese pie bajo su glúteo.','Repetid con el otro lado: los dos pies del portor quedan bajo los glúteos del ágil.','Ágil: incorpora el tronco y siéntate en sus pies, con las rodillas dobladas por encima de sus hombros. Portor: suelta las manos y agárrale los tobillos.','Portor: piernas estiradas, con los tobillos encima de la cadera. Ágil: espalda larga y brazos abiertos.'],
    requisitos:['Avión estable.','Ágil: abdomen para recoger las rodillas sin dejar caer la cadera.'],
    errores:['Portor: pies bajo los muslos en vez de bajo los glúteos: el ágil se va hacia atrás.','Ágil: sentarse por detrás de los pies, con la cadera fuera de su vertical.'],
    seguridad:'Si el ágil se va hacia atrás, el portor dobla las rodillas para bajarlo. Las primeras veces, con alguien de seguridad detrás del ágil.' },

  { id:'acr-pajaro-espalda', nombre:'Pájaro de espalda', alias:'Back bird', italiano:'Back bird', aparato:'acroportes', nivel:2,
    pasos:['Portor: túmbate boca arriba y apoya las plantas en la parte baja de la espalda del ágil, que está de pie de espaldas a ti: justo encima de los glúteos y con las puntas hacia fuera.','Ágil: echa el peso atrás sobre sus pies y lleva los brazos atrás. Portor: agárrale las manos.','Portor: estira las piernas hasta tener los tobillos encima de la cadera. Ágil: despega los pies del suelo y túmbate de espaldas sobre sus pies.','Ágil: abre el pecho y alarga el cuerpo, con las piernas estiradas. Si estáis estables, soltad las manos y abre los brazos.'],
    requisitos:['Avión estable.','Ágil: algo de movilidad de espalda y de hombros.'],
    errores:['Portor: pies en mitad de la espalda, en las lumbares: duele y no sujeta.','Ágil: cuerpo blando, que se dobla por la cadera hacia el suelo.'],
    seguridad:'Los pies, siempre en el sacro, nunca en las lumbares. Si el ágil se desequilibra, el portor dobla las rodillas y lo deja de pie en el suelo.' },

  { id:'acr-muslos', nombre:'De pie en muslos', alias:'Thigh stand', italiano:'Thigh stand', aparato:'acroportes', nivel:2,
    pasos:['Portor: pies algo más abiertos que la cadera y en sentadilla, con las rodillas encima de los pies y la espalda recta. Ágil: de pie delante, de espaldas al portor.','Agarraos de las manos. Ágil: sube un pie al muslo del portor, junto al pliegue de la cadera, nunca encima de la rodilla.','Ágil: sube el otro pie al otro muslo y estira las piernas. Portor: suelta las manos y abrázale los muslos por encima de las rodillas.','Portor: estira los brazos y lleva el peso atrás para hacer de contrapeso. Ágil: cuerpo recto, pecho abierto y brazos arriba.'],
    requisitos:['Portor: sentadilla con la espalda recta 30 segundos.','Ágil: equilibrio de pie con el cuerpo tenso.'],
    errores:['Ágil: pisar en mitad del muslo o en la rodilla: es lo que más duele y lo que antes cede.','Portor: rodillas que se meten hacia dentro.','Portor: brazos doblados, que tiran del ágil hacia atrás.'],
    seguridad:'Para bajar, el ágil salta hacia delante con las rodillas dobladas mientras el portor le suelta los muslos. Las primeras veces, con alguien de seguridad delante del ágil.' },

  { id:'acr-sentada-hombros', nombre:'Sentada en hombros', alias:'Shoulder sit', italiano:'Seduta sulle spalle', otros:['A hombros'], aparato:'acroportes', nivel:1,
    pasos:['Portor: agáchate en sentadilla con la espalda recta. Ágil: colócate detrás y pasa una pierna por encima de su hombro.','Ágil: pasa la otra pierna, siéntate en sus hombros pegando la cadera a su nuca y mete los pies por detrás de su espalda, bajo las axilas. Portor: agárrale las rodillas.','Portor: levántate empujando con las piernas, con la espalda recta y la mirada al frente.','Ágil: tronco recto encima de su cabeza y brazos abiertos. Para bajar, el portor vuelve a la sentadilla.'],
    requisitos:['Portor: sentadilla con la espalda recta y sin dolor de rodillas.','Ágil: sentarse con el abdomen activo, sin echarse atrás.'],
    errores:['Portor: levantarse doblando la espalda en vez de empujar con las piernas.','Ágil: echarse hacia atrás: el portor no lo puede compensar.'],
    seguridad:'Las primeras veces, con alguien de seguridad detrás. Si el ágil se va hacia atrás, el portor le sujeta las rodillas y se agacha.' },

  { id:'acr-hombros', nombre:'De pie en hombros', alias:'Two-high', italiano:'In piedi sulle spalle', otros:['Columna','Standing on shoulders','Shoulder stand'], aparato:'acroportes', nivel:3, desde:['acr-sentada-hombros'],
    pasos:['Desde la sentada en hombros, agarraos de las manos: el portor con las palmas hacia arriba, por encima de sus hombros, y el ágil apoyando el peso en ellas.','Ágil: empujando en sus manos, sube los pies a sus hombros, primero uno y luego el otro, y quédate en cuclillas.','Ágil: ponte de pie estirando las piernas. Portor: suelta las manos de una en una y agárrale las pantorrillas, apretándolas contra tu cabeza.','Ágil: cuerpo recto, con glúteo y abdomen apretados, y brazos abiertos. Portor: rodillas un poco dobladas y mirada al frente.'],
    requisitos:['Sentada en hombros cómoda.','Ágil: ponerse de pie desde cuclillas sin manos, encima de algo bajo y estable.','Alguien que haga de seguridad.'],
    errores:['Ágil: pies en el borde de los hombros, donde resbalan: van cerca del cuello.','Ágil: cadera doblada o por detrás de los pies.','Portor: mirar hacia arriba: se pierde el equilibrio.'],
    seguridad:'Siempre con colchoneta y con alguien de seguridad detrás. Si algo falla, el ágil baja hacia delante, de pie y sin soltar las manos; nunca hacia atrás.' },

  { id:'acr-bajada-hombros', nombre:'Bajada por delante', alias:'Front dismount', italiano:'Uscita in avanti', otros:['Bajada de hombros','Salida por delante'], aparato:'acroportes', nivel:3, desde:['acr-hombros'], final:true, dinamico:true,
    pasos:['Con el ágil de pie en los hombros del portor, agarraos de las manos: el portor con los brazos arriba y el ágil con las rodillas un poco dobladas.','Ágil: da un paso al frente desde sus hombros, con el cuerpo recto y sin saltar hacia arriba.','Portor: aguanta sus manos y baja los brazos poco a poco para frenar la caída.','Ágil: aterriza de pie delante del portor, con las rodillas dobladas, y soltad las manos.'],
    requisitos:['De pie en hombros estable.','Ágil: aterrizar con las rodillas dobladas al saltar desde una altura parecida.'],
    errores:['Ágil: saltar hacia arriba o hacia atrás en vez de dar un paso al frente.','Portor: soltar las manos antes de que el ágil toque el suelo.','Ágil: aterrizar con las piernas estiradas.'],
    seguridad:'Colchoneta y alguien de seguridad delante, a un lado. Practícala antes desde la sentada en hombros o desde un plinto, cogidos de las manos.' }
];

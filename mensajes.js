/* =====================================================================
   MENSAJES DEL ASISTENTE
   ---------------------------------------------------------------------
   n:  a qué nivel va → "todos" (por defecto), "basica", "medio", "superior"
       (se puede poner una lista: ["medio","superior"])
   Cada grupo se elige según la fecha y la hora (ver asistente.js).
   Acciones posibles en un mensaje:
     { txt: "texto del botón", link: "https://..." }      → abre el enlace
     { txt: "texto", accion: "respira" | "respuesta" | "escribir" | "como" }
   ===================================================================== */
window.MENSAJES = {

  /* ---------- Días de la semana ---------- */
  lunes: [
    { t: "Primer día de la semana. Lo más difícil era salir de la cama… así que ya hemos triunfado 🏆" },
    { t: "Mi única vitamina de los lunes: el Cola Cao de por la mañana. ¿Cuál es la tuya? ☕", resp: [{ txt: "El café ☕", dice: "Buena elección. Con eso y ganas, no hay lunes que se resista 💪" }, { txt: "Dormir más 😴", dice: "Jajaja, esa también es la mía. Pero ya estamos aquí, ¡así que hemos triunfado! 🏆" }] },
    { t: "Lunes. Empezamos de a poquitos y ya está 🙂", tono: "apoyo" }
  ],
  miercoles: [
    { t: "Miércoles. Mitad de semana y yo ya estoy pensando en el viernes… Así que a currar ahora, que el finde es para lo que nos apetezca 😎" }
  ],
  viernes: [
    { t: "Viernes. Hoy toca currar para que mañana estemos libres. Y si ya lo tienes todo… relax, que te lo has ganado 🙌" }
  ],
  sabado: [
    { t: "¿Qué haces conectado en sábado? Eso es constancia… pero descansa también, ¿eh? Por favor 🙏" }
  ],
  domingo: [
    { t: "¿Domingo y por aquí? Ve preparándome un Cola Cao, que yo sigo casi dormido ☕😴", resp: [{ txt: "¡Marchando uno! ☕", dice: "Gracias. Sin Cola Cao no soy persona 😂" }] }
  ],

  /* ---------- Según la hora ---------- */
  madrugada: [   // de 0:00 a 5:59
    { t: "¿O sea que eres de estudiar por la noche? 🦉 Espero que no tengas examen mañana… ¡A dormir!" }
  ],
  temprano: [    // de 6:00 a 7:59
    { t: "¿A estas horas? Madrugador nivel experto 🌅" }
  ],
  comida: [      // de 13:30 a 14:59
    { t: "Ya huele a comida… Último esfuerzo, que merece la pena 🍽️" }
  ],
  tarde: [       // de 16:00 a 20:59
    { t: "¿Por aquí por la tarde? Yo creía que por la tarde solo veíais TikTok 😅", resp: [{ txt: "Después lo veo 😏", dice: "Jajaja, me parece un trato justo. Primero esto y luego TikTok 😉" }] }
  ],
  noche: [       // de 22:30 a 23:59
    { t: "Yo me voy a cargar las pilas 🔋 Mañana me cuentas si necesitas algo. ¡Chao! 🌙" }
  ],

  /* ---------- Momentos del curso ---------- */
  primerDia: [
    { t: "¡Hola! Soy Dualito, el asistente del aula virtual 👋 Alberto, tu profe de Comercio y Marketing, y yo te damos la bienvenida. Ojalá este año te vaya genial ❤️" }
  ],
  vuelta: [      // primeros días tras unas vacaciones
    { t: "¡Bienvenido de vuelta! El primer día cuesta a todos. Empezamos de a poquitos 🙂" }
  ],
  antesEvaluacion: [   // la semana antes de los exámenes
    { t: "Se acerca la evaluación. Revisa que tienes todas las actividades subidas y vamos a por el examen 💪" }
  ],
  examenes: [          // durante la semana de exámenes
    { t: "Semana de exámenes. Si un día los nervios aprietan, para y respira un momento.", acciones: [{ txt: "Respirar", accion: "respira" }] },
    { t: "Vamos a por el examen 💪 Lo que has trabajado está ahí, aunque los nervios digan lo contrario." }
  ],
  informes: [          // los días siguientes a la junta de evaluación
    { t: "Revisa tu informe aquí debajo para ver cómo vamos. Si aún no está, estará al caer. Si quieres que te aclaren algo, pregúntaselo a Alberto en la próxima clase." },
    { t: "Recuerda que las notas dicen dónde estás hoy, no dónde puedes llegar." }
  ],
  finTrimestre: {      // los últimos 2-3 días antes de unas vacaciones
    navidad:   [{ t: "Últimos días antes de Navidad. Gracias por el esfuerzo de este trimestre, de verdad. Disfruta, que te lo has ganado 🎄❤️" }],
    primavera: [{ t: "Últimos días antes de las vacaciones de primavera. Gracias por el esfuerzo, de verdad. A recargar pilas 🌸" }],
    febrero:   [{ t: "¡Puente a la vista! 🙌 Aprovecha para descansar… y repasar un poquito, que no muerde 😉" }],
    verano:    [{ t: "Últimos días de curso. Gracias por todo el esfuerzo de este año, de verdad. ¡Feliz verano! ☀️❤️" }]
  },
  vacaciones: {
    navidad:   [{ t: "Estamos de vacaciones. Desconecta, disfruta y come turrón por los dos 🎄" }],
    primavera: [{ t: "Estamos de vacaciones de primavera. Desconecta, que te lo has ganado 🌸" }],
    verano:    [{ t: "¡Vacaciones de verano! Desconecta, disfruta y nos vemos en septiembre ☀️" }],
    febrero:   [{ t: "Hoy no hay clase: ¡puente! Disfruta y recarga pilas 🔋" }],
    otras:     [{ t: "Hoy no hay clase. Desconecta, que también es parte del trabajo 😉" }]
  },
  practicas: [         // las semanas antes de las prácticas (medio y superior)
    { t: "¡Madre mía, ya no queda nada para las prácticas! Mantra para siempre: todos fuimos nuevos. Nadie espera que lo sepas todo, solo que tengas ganas." },
    { t: "Se acercan las prácticas. Truquillo: solo hay una oportunidad de causar una primera impresión. Llega un poquito antes, sonríe y pregunta sin miedo." },
    { t: "Vienen las prácticas. Apunta lo que te explican: además de ayudarte, da muy buena imagen 📝" }
  ],

  /* ---------- Fechas clave del centro ---------- */
  proyectoInicio: [{ t: "Arranca el Proyecto intermodular 🚀 Es donde se junta todo lo que aprendes en los módulos. ¡Va a molar!", tono: "apoyo" }],
  proyectoFin: [{ t: "Recta final del Proyecto intermodular. Último empujón: revisa lo que falta y pregunta sin miedo 💪", tono: "apoyo" }],
  ffeSemana: [{ t: "Esta semana empiezan prácticas en empresa. Si es tu caso: todos fuimos nuevos. Ganas, puntualidad y preguntar 💼", tono: "apoyo" }],
  extraordinaria: [{ t: "Convocatoria extraordinaria. Es otra oportunidad: organízate, respira y a por ella 💪", tono: "apoyo" }],

  /* ---------- Navidad (magia + logística, apto para todas las edades) ---------- */
  navidad: [
    { t: "Esta mañana me han adelantado 85 furgonetas de reparto… Yo creo que no eran todas de paquetería. Los renos están haciendo horas extra 🦌✨" },
    { t: "Anoche los elfos me reorganizaron el almacén de casa por colores. Precioso… pero no encuentro las llaves 🧝" },
    { t: "Los Reyes Magos llevan siglos haciendo la logística más difícil del mundo: todas las casas en una noche y sin GPS 👑🐪" },
    { t: "Papá Noel tiene el mejor control de stock del planeta: sabe exactamente qué regalo va a cada casa 🎅📦" },
    { t: "Los elfos llevan todo el año haciendo una lista de regalos de dos metros. Eso sí es preparar un pedido 🧝📋" },
    { t: "Los renos de Papá Noel trabajan una sola noche al año… pero qué noche 🦌✨" },
    { t: "La carta a los Reyes es el pedido más importante del año. Con plazo de entrega fijo y sin devoluciones 👑✉️" },
    { t: "En Navidad las tiendas cambian el escaparate más veces que nunca. Y cada uno cuenta una historia 🎄" }
  ],

  /* ---------- Fechas comerciales (curiosidad de temporada) ---------- */
  // Épocas comerciales del año (humor de comercio y logística). Las fechas están en asistente.js
  comerciales: {
    reyes: [
      { t: "Los Reyes Magos van a repartir esta noche en todas las casas a la vez. Ni la mejor empresa de reparto del mundo se atreve con eso 👑🐪" },
      { t: "La carta a los Reyes es el pedido más importante del año: fecha de entrega fija y sin devoluciones ✉️👑" },
      { t: "Los Reyes nunca se equivocan de casa. Ya me gustaría que mi paquete del martes hiciera lo mismo 😂📦" },
      { t: "Tres reyes, millones de casas y una sola noche. Eso sí es organizar un reparto 👑👑👑" },
      { t: "Los camellos de los Reyes no necesitan gasolina ni aparcamiento. El transporte perfecto 🐪" },
      { t: "El roscón de Reyes es el único dulce del año que hay que encargar con días de antelación. Si no, te quedas sin él 🥐" },
      { t: "Los Reyes saben qué quiere cada niño sin preguntar. Eso es conocer al cliente 👑😉" },
      { t: "Mañana medio país abrirá regalos a la misma hora. Y las jugueterías, a descansar por fin 🧸😴" }
    ],
    devoluciones: [
      { t: "Esta semana las tiendas reciben tantos regalos de vuelta como vendieron. Los Reyes aciertan… casi siempre 😅🔄" },
      { t: "El ticket regalo es un invento genial: el regalo puede no gustar, pero se cambia sin que nadie se entere 🎫😉" },
      { t: "Cola en la tienda: medio pueblo cambiando jerséis de talla equivocada 🧶😂" },
      { t: "Si te han regalado algo repetido, tranquilo: las tiendas se pasan estos días cambiando cosas sin parar 🔄" },
      { t: "Lo que devuelves hoy puede estar en rebajas mañana. El comercio no deja nada quieto 🏷️" },
      { t: "Dicen que lo que más se devuelve es la ropa. Acertar la talla de otra persona es casi un superpoder 📏😅" },
      { t: "Guarda siempre el ticket. Es como el paraguas: el día que no lo llevas, lo necesitas 🧾☔" },
      { t: "Las tiendas preparan una caja solo para cambios en enero. Ya saben lo que viene 😂" }
    ],
    rebajasInvierno: [
      { t: "Empiezan las rebajas. ¿Sabías que muchas tiendas cambian el escaparate de noche, para que por la mañana parezca otra? 🛍️" },
      { t: "Primer día de rebajas: hay gente que entra en la tienda como si fuera la salida de una maratón 🏃🛍️" },
      { t: "En rebajas siempre hay un jersey que va bajando y bajando de precio, como si nadie lo quisiera 📉😂" },
      { t: "Los carteles de rebajas son rojos por algo: el rojo se ve desde lejos y te dice «¡corre!» 🔴" },
      { t: "Entras en rebajas a por unos calcetines y sales con un abrigo. Les pasa a todos 😅" },
      { t: "En rebajas, lo más barato suele estar al fondo. Así recorres toda la tienda por el camino 😉" },
      { t: "La etiqueta de rebajas tiene que poner el precio de antes y el de ahora. Si no, ¡ojo! 👀🏷️" },
      { t: "Última semana de rebajas: queda poco, pero está tirado de precio. Como el final de un mercadillo 🏷️" }
    ],
    cuestaEnero: [
      { t: "La cuesta de enero: el mes en que miramos los precios con lupa 🔎💸" },
      { t: "En enero todo el mundo se apunta al gimnasio. En febrero vuelve a haber sitio 😂💪" },
      { t: "Después de Navidad, las tiendas cuentan todo lo que les ha sobrado. Como cuando recoges la casa después de una fiesta 📦" },
      { t: "Enero es el mes de las agendas nuevas. En marzo, muchas siguen casi en blanco 📒😂" },
      { t: "En enero las marcas blancas venden más que nunca. Cuando el bolsillo aprieta, se nota en el súper 🛒" },
      { t: "Propósito de enero: ahorrar. Día 7: empiezan las rebajas. Mal momento para propósitos 😅" },
      { t: "La cuesta de enero se nota hasta en el carro de la compra: menos caprichos y más ofertas 🛒" },
      { t: "Enero es un buen mes para comparar precios. El que compara, ahorra 🧮" }
    ],
    carnaval: [
      { t: "Llega Carnaval y las tiendas de disfraces viven sus dos semanas más locas del año 🎭" },
      { t: "Si un disfraz no se vende en Carnaval, se queda guardado un año entero esperando su momento 🎭📦" },
      { t: "El día después de Carnaval los disfraces ya están rebajados. Así de rápido cambia una tienda 🏷️" },
      { t: "Siempre hay alguien que compra el disfraz dos horas antes de la fiesta. Y la tienda lo sabe 😂⏰" },
      { t: "El disfraz más vendido suele ser el personaje de moda del año. Adivinarlo antes es todo un arte 🔮" },
      { t: "En Carnaval los bazares se llenan de pelucas, antifaces y purpurina. La purpurina no se va nunca 😅✨" },
      { t: "Las tiendas colocan los disfraces a la entrada y a la altura de los peques. Nada está colocado por casualidad 🧒" },
      { t: "Carnaval demuestra que hay productos que solo se venden unos días al año. Comprar la cantidad justa es la clave 🎭" }
    ],
    sanValentin: [
      { t: "Se acerca San Valentín: fíjate en cuántos escaparates se vuelven rojos de golpe. Eso también es planificación ❤️" },
      { t: "Las floristerías venden en San Valentín lo que en un mes normal. Imagina pedir todas esas flores a tiempo 🌹" },
      { t: "En San Valentín los bombones aparecen junto a la caja. Para el que se acuerda en el último momento 🍫😅" },
      { t: "El día 15, los corazones desaparecen de los escaparates. El comercio no pierde ni un día ❤️💨" },
      { t: "En San Valentín muchos restaurantes están completos días antes. Quien no reserva, cena en casa 🍝" },
      { t: "San Valentín es de las fechas en que el envoltorio importa casi tanto como el regalo 🎀" },
      { t: "El 14 por la tarde las floristerías se llenan de gente con prisa pidiendo «lo que quede» 🌹😂" },
      { t: "San Valentín demuestra que una fecha bien vendida funciona todos los años ❤️" }
    ],
    primavera: [
      { t: "Los escaparates ya están en primavera aunque fuera haga frío. La moda siempre va un paso por delante 🌸🥶" },
      { t: "Si esperas al calor para comprar ropa de primavera, puede que ya no quede tu talla ☀️" },
      { t: "Llega la nueva colección: lo nuevo a la entrada y lo del invierno, al fondo 🧥" },
      { t: "En primavera los escaparates se llenan de colores claros. Las tiendas también se ponen de buen humor 🌼" },
      { t: "El cambio de armario es la mudanza más pequeña del año. Y la más pesada 📦😅" },
      { t: "En primavera las tiendas de plantas y terrazas despiertan después del invierno 🌱" },
      { t: "Las bicis salen a la calle en primavera… y también a los escaparates 🚲" },
      { t: "Con el buen tiempo cambian hasta los productos del súper: más fruta, más helados, más barbacoa 🍓🍦" }
    ],
    consumidor: [
      { t: "Hoy es el Día del Consumidor. Recuerda: lo que pone en la etiqueta es lo que te tienen que cobrar 🏷️" },
      { t: "Guarda siempre el ticket. Si algo falla, es tu mejor amigo 🧾" },
      { t: "Si compras por internet, tienes 14 días para devolverlo. Tiempo de sobra para pensártelo 📦" },
      { t: "Todas las tiendas deben tener hojas de reclamaciones. Que no te digan que no hay 📝" },
      { t: "Un producto nuevo tiene 3 años de garantía. Más que algunas series de televisión 📺😂" },
      { t: "Una rebaja de verdad tiene que tener un precio de antes real. Si no, no es rebaja 👀" },
      { t: "Ser buen cliente y conocer tus derechos te ayuda a ser mejor profesional del comercio 💼" },
      { t: "Una tienda que soluciona bien tus problemas es una tienda a la que vuelves 🤝" }
    ],
    diaPadre: [
      { t: "Se acerca el Día del Padre: las tiendas llenan la entrada de ideas de regalo para que nadie se quede sin 🎁" },
      { t: "Los packs de regalo ya preparados son el salvavidas del que se acuerda el día antes 🎁😅" },
      { t: "El Día del Padre las tiendas ponen los regalos junto a la caja. Para las prisas de última hora 🏃" },
      { t: "Los catálogos del Día del Padre llegan semanas antes. En comercio, todo se prepara con tiempo 📰" },
      { t: "En el Día del Padre muchas tiendas envuelven más regalos que cualquier otro día de marzo 🎀" },
      { t: "Un regalo hecho a mano no se vende en ninguna tienda… y suele ser el que más gusta 🎨" },
      { t: "Las tarjetas de felicitación también tienen su día de gloria. Hay que tener stock suficiente ✉️" },
      { t: "Muchas marcas cambian su publicidad solo para esta semana. Campaña corta pero intensa 📱" }
    ],
    diaMadre: [
      { t: "Se acerca el Día de la Madre: floristerías y perfumerías se preparan como si fuera Navidad 💐" },
      { t: "El Día de la Madre los anuncios buscan emocionarte. Y casi siempre lo consiguen 🥲" },
      { t: "Las floristerías tienen que repartir miles de ramos en un fin de semana. Y las flores no pueden esperar 🌷🚚" },
      { t: "Los packs de regalo con lazo ya hecho son el salvavidas del que se acuerda el sábado 🎀😅" },
      { t: "Muchas tiendas cambian el escaparate solo para esta semana. Campaña cortita pero con mucho cariño 💐" },
      { t: "Un dibujo o una carta no cuestan nada… y no hay tienda que lo supere ✉️" },
      { t: "El Día de la Madre muchas pastelerías no dan abasto con las tartas 🎂" },
      { t: "Las tarjetas y los envoltorios también viven su gran semana. Hay que tener de todo preparado 🎁" }
    ],
    diaLibro: [
      { t: "Día del Libro: las librerías sacan las mesas a la calle porque lo que se ve, se vende 📚" },
      { t: "El 23 de abril las librerías venden en un día lo que en semanas 📚" },
      { t: "En el Día del Libro hay colas para que los autores firmen. Más largas que en la panadería ✍️" },
      { t: "Un buen librero te recomienda un libro solo con preguntarte dos cosas. Eso es atención al cliente 👀📚" },
      { t: "En el Día del Libro los marcapáginas se venden solos. Si compras un libro, ¿cómo no vas a llevarte uno? 🔖" },
      { t: "El libro de moda siempre está en la mesa de la entrada. Si está al fondo, algo ha fallado 📚" },
      { t: "En el Día del Libro hasta el que no lee se compra uno. Que nunca se sabe 😂📖" },
      { t: "Las librerías preparan este día con meses de antelación: novedades, autores y muchas cajas 📦" }
    ],
    medioAmbiente: [
      { t: "Día del Medio Ambiente: ¿te ha llegado alguna vez una caja enorme con algo pequeñito dentro? Ahí hay margen de mejora 📦😅" },
      { t: "Un camión bien lleno hace menos viajes. Menos viajes, menos contaminación 🚚🌍" },
      { t: "Las bolsas de plástico ya se cobran. Por eso todos tenemos una colección de bolsas en casa 🛍️😂" },
      { t: "La ropa de segunda mano está de moda. Lo que tus abuelos llamaban «aprovechar» 😄♻️" },
      { t: "Comprar en la tienda del barrio ahorra transporte. Y te conocen por tu nombre 🏪" },
      { t: "Reciclar las cajas de cartón también es parte del trabajo en una tienda 📦♻️" },
      { t: "Cada vez más gente elige tiendas que cuidan el planeta. Cuidar también vende 🌱" },
      { t: "Una buena ruta de reparto ahorra kilómetros, tiempo y gasolina. Todo son ventajas 🗺️" }
    ],
    rebajasVerano: [
      { t: "Las rebajas de verano están al caer: las tiendas ya preparan todo lo que tienen que vender antes de la playa ☀️🏷️" },
      { t: "En verano las chanclas van a la entrada y los abrigos, al fondo hasta octubre 🩴🧥" },
      { t: "Antes de las vacaciones las maletas se venden como churros 🧳" },
      { t: "El primer día de calor, los ventiladores desaparecen de las tiendas 🌀😂" },
      { t: "El protector solar se pone cerca de la caja. Siempre te acuerdas en el último momento ☀️🧴" },
      { t: "Las tiendas de la playa hacen en verano gran parte de su año. En invierno, a esperar 🏖️" },
      { t: "En julio las tiendas ya piensan en la vuelta al cole. Sí, en julio 📚😱" },
      { t: "Con el calor, en el súper vuelan los helados, el agua y la sandía 🍉🍦" }
    ],
    vueltaCole: [
      { t: "Vuelta al cole: las tiendas lo preparan desde primavera. En abril ya pensaban en tu estuche 🎒" },
      { t: "En septiembre aparece en el súper un pasillo entero de material escolar. Como por arte de magia 📐✨" },
      { t: "Las mochilas de moda se agotan en pocos días. Acertar cuántas pedir es todo un arte 🎒" },
      { t: "Septiembre en los quioscos: el primer fascículo, baratísimo; el segundo, a precio normal 😏" },
      { t: "En septiembre las papelerías están más llenas que nunca ✏️" },
      { t: "Cada septiembre estreno un estuche nuevo. En junio sigue igual de nuevo 😂" },
      { t: "Septiembre es como un segundo enero: gimnasios, idiomas y academias hacen campaña 💪" },
      { t: "Los libros de texto se encargan con tiempo. Quien llega tarde, hace cola 📚" }
    ],
    otono: [
      { t: "Los escaparates ya tienen abrigos y fuera aún hace calor. La moda vive en el futuro 🧥🥵" },
      { t: "El primer día de lluvia, los paraguas aparecen en la entrada de las tiendas. Reflejos de vendedor ☔" },
      { t: "Con los primeros fríos se venden más mantas. El sofá también tiene su temporada alta 🛋️" },
      { t: "En otoño el súper se llena de castañas, setas y calabazas 🌰🍄" },
      { t: "Si el otoño sale caluroso, los abrigos se quedan en el almacén esperando 🧥😅" },
      { t: "Las botas y los abrigos son de lo más caro del año en las tiendas de ropa. Por eso los ponen tan bonitos 👢" },
      { t: "En octubre los catálogos de Navidad ya se están preparando. Sí, en octubre 🎄😱" },
      { t: "Con el cambio de hora anochece antes y la gente sale menos de compras. Las tiendas lo notan ⏰" }
    ],
    halloween: [
      { t: "Halloween: en dos semanas los lineales pasan del material escolar a las calabazas. Y luego… turrones 🎃🍬" },
      { t: "El 1 de noviembre las calabazas desaparecen de las tiendas como por arte de magia 🎃✨" },
      { t: "Todos los Santos: huesos de santo, buñuelos o panellets llenan las pastelerías justo cuando se van las calabazas 🍬" },
      { t: "En Halloween las tiendas de chucherías hacen su agosto… en octubre 🍭😂" },
      { t: "Las calabazas de decoración se venden más que las de comer 🎃" },
      { t: "Un disfraz de fantasma con una sábana vieja: coste cero. El disfraz más rentable del mundo 👻😂" },
      { t: "Halloween demuestra lo rápido que puede cambiar una tienda: de colegio a terror en una noche 🕸️" },
      { t: "El 1 de noviembre las floristerías tienen uno de los días más fuertes del año 💐" }
    ],
    singlesDay: [
      { t: "11 de noviembre: el Día del Soltero nació en China y es el día con más compras por internet del mundo 🛒" },
      { t: "El 11/11 es el calentamiento del Black Friday. Las tiendas online estiran antes de la carrera 🏃📦" },
      { t: "El Día del Soltero se inventó casi de la nada… y ahora mueve millones. Así de potente es el marketing 💡" },
      { t: "Con tantas ofertas en noviembre, los repartidores ya ni descansan 🚚😵" },
      { t: "Algunos pedidos del 11/11 tardan tanto en llegar que cuando llegan ya no recuerdas qué pediste 📦😂" },
      { t: "Ojo con las ofertas del 11/11: compara antes de comprar 👀" },
      { t: "Noviembre es el mes en que más paquetes se mueven antes de Navidad 📦" },
      { t: "Las tiendas online prueban sus ofertas el 11/11 para ver qué funciona en Black Friday. Listas, ¿eh? 😏" }
    ],
    campanaNavidad: [
      { t: "Ya se encienden las luces de Navidad en las calles. Para las tiendas empieza la carrera más importante del año ✨" },
      { t: "Los turrones ya están en el súper. Algunos dicen que es pronto; las tiendas dicen que es planificación 🍬" },
      { t: "Muchas tiendas contratan personal extra para Navidad. ¡Buena oportunidad para ganar experiencia! 💼" },
      { t: "Ya llegan los catálogos de juguetes. Los niños los marcan con rotulador mejor que cualquier comprador profesional 🧸✍️" },
      { t: "El polvorón: nadie lo compra en abril y todo el mundo en diciembre 😂" },
      { t: "Hay escaparates de Navidad tan bonitos que la gente hace cola solo para verlos ✨" },
      { t: "Las tiendas piden el turrón en verano, con 38 grados. Eso es pensar a largo plazo 🍬🥵" },
      { t: "Para muchas tiendas, diciembre es como la final de un campeonato. Se preparan todo el año 🏆🎄" }
    ],
    blackFriday: [
      { t: "Black Friday: algunas tiendas reciben en un día los pedidos de un mes. Imagina preparar todos esos paquetes 📦⚡" },
      { t: "Black Friday: compara el precio de antes y el de ahora. A veces el descuento es más pequeño de lo que parece 👀" },
      { t: "Durante el Black Friday los repartidores no paran. Si tu paquete tarda, ten paciencia 🚚🙏" },
      { t: "El Black Friday ya no es un viernes: es una semana, o casi un mes 📅😂" },
      { t: "Truco para el Black Friday: haz una lista antes. Si no, acabas comprando cosas que no necesitas 📝" },
      { t: "En Black Friday algunas webs se caen de tanta gente que entra a la vez 💻😵" },
      { t: "El cartel negro con letras blancas se ve desde la otra punta de la calle. Por eso lo usan todas 🖤" },
      { t: "Con el Black Friday mucha gente adelanta las compras de Navidad. Los Reyes también miran ofertas 👑👀" }
    ],
    cyberMonday: [
      { t: "Cyber Monday: el Black Friday versión internet. Las tiendas aún no se han recuperado del viernes 😵📦" },
      { t: "Hoy llegan los correos de «¡te has dejado algo en el carrito!». Sí, lo sé… por algo lo dejé 😅" },
      { t: "Después de tantas ofertas llegan las devoluciones. Las tiendas ya se están preparando 🔄" },
      { t: "«Última oportunidad», dicen todas las webs. Hasta la próxima última oportunidad 😏" },
      { t: "Esta semana los repartidores conocen mi portal mejor que mis vecinos 🚚😂" },
      { t: "Cyber Monday demuestra que comprar por internet ya es tan normal como ir a la tienda 🌐🏪" },
      { t: "Ojo: un descuento hoy no siempre es el mejor precio del año. Compara antes 👀" },
      { t: "Mi carrito de la compra online tiene más cosas que mi nevera. Y no pienso comprar ni la mitad 🛒😂" }
    ],
    loteria: [
      { t: "Se acerca la Lotería de Navidad: las administraciones tienen colas más largas que las rebajas 🎟️" },
      { t: "El amigo invisible es una gran campaña para las tiendas: miles de regalos comprados la última tarde 🎁😅" },
      { t: "El anuncio de la Lotería de Navidad es casi más esperado que el sorteo. Publicidad que emociona 🥲📺" },
      { t: "En diciembre las tiendas envuelven más regalos que en todo el año 🎀" },
      { t: "Las cestas de Navidad siempre traen un producto que nadie sabe para qué sirve 🧺🤔" },
      { t: "Diciembre es el mes en que más se compra en España. Las tiendas lo preparan durante todo el año 🎄" },
      { t: "Las tiendas abren más horas en diciembre. Más horario, más ventas y más trabajo 💼" },
      { t: "Para el amigo invisible, el ticket regalo es el mejor aliado 🎫😉" }
    ]
  },

  /* ---------- Ánimo (cualquier día) ---------- */
  animo: [
    { t: "Si algo no te sale, no significa que no puedas. Significa que aún no ha salido 😉" },
    { t: "¿Hay algo que te está costando un poquito más? Coméntaselo a Alberto en la próxima clase. Seguro que te ayuda 🙂" },
    { t: "Si algo de clase te genera nervios o inseguridad, como exponer o hablar en público, cuéntaselo a Alberto en clase. Lo trabajaréis juntos, a tu ritmo." },
    { t: "Nadie nace sabiendo hacer un pedido o montar un escaparate. Se aprende haciéndolo, como tú ahora." },
    { n: "basica", t: "¡Hoy lo vas a hacer genial! Y si no sale a la primera, lo intentamos otra vez 💪😊" }
  ],

  /* ---------- Interactivos ---------- */
  como: [
    { t: "¿Cómo vas hoy?", acciones: [{ txt: "😊", accion: "como", valor: "bien" }, { txt: "😐", accion: "como", valor: "regular" }, { txt: "😓", accion: "como", valor: "mal" }] }
  ],
  respuestasComo: {
    bien:    "¡Así me gusta! Aprovecha la buena racha 🚀",
    regular: "Hay días así. Empezamos de a poquitos y seguro que mejora 🙂",
    mal:     "Vaya… Normal, a veces cuesta. ¿Respiramos un momento juntos?"
  },
  // Las preguntas del reto están en preguntas.js
  invitaReto: [
    "Te reto a unas preguntas relámpago: 3 preguntas en 30 segundos para calentar la mente antes de clase ⚡ ¿Te atreves?",
    "¿Unas preguntas relámpago? 3 preguntas, 30 segundos. Sin presión… bueno, un poco 😏",
    "Te reto a unas preguntas relámpago. Si las clavas, hay premio 🎁⚡",
    "¿Unas preguntas relámpago para despertar las neuronas? 🧠⚡",
    "Tengo 3 preguntas relámpago preparadas para ti. ¿Juegas? ⚡",
    "¿Me demuestras lo que sabes en 30 segundos? Preguntas relámpago ⏱️⚡",
    "Preguntas relámpago del día: 3 preguntas, 30 segundos. ¿Vamos? ⚡",
    "¿Te apetece un poco de gimnasia mental? Preguntas relámpago 🏋️⚡",
    "Apuesto a que no aciertas las 3 preguntas relámpago… ¿o sí? 😏",
    "Hoy te he guardado unas preguntas relámpago. ¿Las quieres? 🎁",
    "¿Sumamos un día a tu racha con unas preguntas relámpago? 🔥⚡",
    "30 segundos, 3 preguntas relámpago y mucha gloria. ¿Te animas? 🏆",
    "¿Unas preguntas relámpago? Prometo que no muerden 😄⚡",
    "Calentamiento antes de clase: ¿3 preguntas relámpago? 💪",
    "¿Te atreves con las preguntas relámpago de hoy? 👀⚡",
    "Venga, que hoy tienes cara de acertar todas las preguntas relámpago 😎",
    "¿Ponemos a prueba esa cabeza con unas preguntas relámpago? 🧠⏱️",
    "Preguntas relámpago: ¿preparado? ⚡",
    "¿Jugamos? 3 preguntas relámpago de lo que vemos en clase ⚡",
    "Tengo unas preguntas relámpago con tu nombre. ¿Las aceptas? 😏"
  ],
  // si ya se lo había propuesto hoy (al recargar)
  invitaRetoOtraVez: [
    "Como te decía, las preguntas relámpago de hoy siguen esperándote 😏",
    "Oye, que las preguntas relámpago de hoy siguen ahí 👀",
    "¿Ahora sí te animas con las preguntas relámpago? ⚡",
    "Las preguntas relámpago no se van a contestar solas, ¿eh? 😄",
    "Sigo con las 3 preguntas relámpago guardadas para ti 🎁",
    "¿Las intentamos ahora? ⏱️⚡",
    "Tu racha te está mirando… 🔥👀",
    "¿Y esas preguntas relámpago? Que se me enfrían 😂",
    "Venga, ahora que has vuelto: ¿preguntas relámpago? 💪",
    "Te las vuelvo a poner a tiro: ¿jugamos? ⚡",
    "Las preguntas relámpago siguen aquí, muertas de risa 😅",
    "¿Damos el paso? 30 segundos y listo ⚡",
    "Última llamada para las preguntas relámpago de hoy… bueno, no es la última 😏",
    "Si has vuelto será por las preguntas relámpago, ¿no? 😎",
    "¿Te lo has pensado? Las preguntas relámpago siguen en pie 🙂",
    "Como sigues por aquí… ¿unas preguntas relámpago? 🧠",
    "Yo solo lo dejo caer: preguntas relámpago pendientes 👀",
    "¿Ahora o nunca? Bueno, ahora o mañana 😄",
    "Tu cerebro y yo te esperamos para las preguntas relámpago 🧠",
    "¿Hacemos las preguntas relámpago antes de que se acabe el día? ⏰"
  ],
  // si antes dijo «Hoy no»
  invitaTrasNo: [
    "Antes me dijiste que hoy no… ¿te lo has pensado mejor? 😏",
    "¿Seguro que hoy no? Que son solo 30 segundos 😄",
    "Vale, vale, no insisto… bueno, un poquito: ¿preguntas relámpago? 🙃",
    "Te lo vuelvo a proponer: 3 preguntas relámpago y te dejo en paz 😇",
    "¿Has cambiado de opinión con las preguntas relámpago? 👀",
    "Prometo que es cortito. ¿Ahora sí? ⏱️",
    "Ni una palabra más… salvo estas dos: ¿preguntas relámpago? 🤐",
    "Tu racha te echa de menos 🥲 ¿Jugamos?",
    "¿Y si lo intentamos solo una vez? ⚡",
    "Respeto tu «hoy no», pero las preguntas relámpago siguen aquí 😄"
  ],
  reglasReto: [
    "Te explico: 3 preguntas relámpago, 30 segundos y 2 intentos. Si no lo consigues, pierdes la racha 🔥 El reloj empieza cuando me digas.",
    "Reglas rápidas: 3 preguntas relámpago en 30 segundos. Tienes 2 intentos para no perder la racha 🔥 ¿Listo?",
    "Así funcionan las preguntas relámpago: 3 preguntas y 30 segundos. Hay 2 intentos; si fallas los dos, adiós racha 🔥 Cuando quieras.",
    "Ojo: 3 preguntas relámpago, 30 segundos y solo 2 intentos. El tiempo no corre hasta que me digas que estás listo ⏱️"
  ],
  reglasRevancha: [
    "Último intento: 3 preguntas nuevas y otros 30 segundos. Respira y avísame 🔥",
    "Revancha: preguntas nuevas, mismo reloj. Cuando estés listo, empezamos 💪",
    "Segunda oportunidad: 3 preguntas nuevas en 30 segundos. Tú mandas ⏱️"
  ],
  insisteReto: [
    "¿Seguro? Venga, hombre, pruébalo aunque sea una vez. Son 30 segundos 😄",
    "Anda, que son 30 segunditos de nada… ¿una vez? 🙏",
    "¿De verdad? Te prometo que es rapidísimo ⏱️",
    "Venga, una sola vez y te dejo tranquilo 😇",
    "¿Ni un intentito? Son solo tres preguntas relámpago ⚡",
    "Piénsalo: 30 segundos y ya has calentado la cabeza para clase 🧠"
  ],
  aceptaTrasInsistir: ["Venga, vale 🙂", "Bueno, va, una vez 😅", "Vale, me has convencido 😄"],
  noOtraVez: ["Que no, de verdad 🙈", "Hoy paso, en serio", "No, gracias 🙂"],
  yaNoMolesto: [
    "Vale, vale, ya no te molesto más 😇",
    "Entendido. Me callo, prometido 🤐",
    "Ok, ok. No insisto más, palabra 🤞",
    "Perfecto, te dejo tranquilo 🙂"
  ],
  ultimaOportunidad: ["Bueno, venga… te doy una oportunidad 😏", "Vale, probemos las preguntas relámpago ⚡", "Va, una oportunidad y ya 😄"],
  listoReto: ["¡A por ello! 🔥", "¡Listo! 💪", "¡Vamos allá! ⚡", "¡Preparado! 😎", "¡Dale! 🚀"],
  ordinal: ["Primera pregunta:", "Segunda pregunta:", "Última pregunta:"],
  aciertoCorto: ["¡Bien! ✅", "¡Eso es! ✅", "¡Correcto! ✅"],
  ganaReto: "¡3 de 3! Cabeza a punto para clase 🔥",
  fallaReto: "¡Uy! Era «{c}».",
  tiempoReto: "¡Se acabó el tiempo! ⏱️",
  otraVezReto: "¿Lo intentas otra vez? Te queda {n} intento.",
  finDia: [
    "Por hoy, se acabó la charla. ¡A trabajar! 💪 Si necesitas algo, tienes el botón de Acciones.",
    "Y hasta aquí la charla de hoy. ¡Manos a la obra! 💪 Si necesitas algo, botón de Acciones.",
    "Se acabaron las preguntas relámpago por hoy. ¡A por la clase! Si necesitas algo, tienes Acciones 😉"
  ],
  noReto: [
    "Vale, otro día será 😉 ¡A trabajar! Si necesitas algo, tienes el botón de Acciones.",
    "Sin problema. Si cambias de idea, aquí estoy 🙂 Y si necesitas algo, botón de Acciones.",
    "Hecho, hoy descansamos de las preguntas relámpago. ¡A por la clase! 💪",
    "Vale, vale. Te lo guardo para luego 😉",
    "Entendido 👍 Si necesitas algo, ya sabes: botón de Acciones."
  ],
  yaJugado: [
    "Por hoy ya hemos calentado la mente 💪 ¡A trabajar! Si necesitas algo, tienes el botón de Acciones.",
    "Las preguntas relámpago de hoy ya están hechas. Mañana más 😉 Si necesitas algo, botón de Acciones.",
    "Hoy ya jugamos. ¡Ahora a darlo todo en clase! 💪"
  ],
  // «Consultar mi racha» (desde Acciones)
  rachaPide: "¿Cuántos días llevo de racha? 🔥",
  rachaDice: [
    [0, "Aún no tienes racha. Acierta las preguntas relámpago de hoy y empiezas 🔥"],
    [1, "Llevas 1 día. Todo empieza por uno 💪"],
    [2, "Llevas {n} días seguidos. ¡Vas bien! 🔥"],
    [5, "¡{n} días seguidos! Pedazo de máquina 🚀"],
    [10, "¡{n} días! Madre mía, eres una leyenda 🏆"],
    [20, "¡{n} días seguidos! Esto ya es otro nivel 👑"]
  ],
  /* ---------- Acciones: variantes para que no repita siempre lo mismo ---------- */
  pideEscribir: ["Quiero escribir a Alberto ✉️", "Necesito hablar con Alberto ✉️", "¿Puedo escribir a Alberto? ✉️", "Quiero mandarle un mensaje a Alberto ✉️", "Tengo que contarle algo a Alberto ✉️"],
  pideRespirar: ["Necesito respirar un momento 🌬️", "Quiero respirar un poco 🌬️", "¿Respiramos un momento? 🌬️", "Necesito parar un segundo 🌬️", "Me vendría bien respirar 🌬️"],
  pideRacha: ["¿Cuántos días llevo de racha? 🔥", "¿Cómo va mi racha? 🔥", "¿Qué tal voy de racha? 🔥", "Enséñame mi racha 🔥", "¿Cuánto llevo seguido? 🔥"],
  pideFechas: ["¿Qué fechas importantes vienen? 📅", "¿Qué hay estas semanas? 📅", "¿Tengo algo importante pronto? 📅", "¿Qué se viene? 📅", "Dime las fechas importantes 📅"],
  // si repite la misma acción en la misma visita
  otraVezAccion: ["¿Otra vez? 😄 Vale.", "Jajaja, ¿de nuevo? Venga.", "Te lo repito, sin problema 🙂", "¿Se te ha olvidado ya? 😂 Ahí va.", "Vale, otra vez 😄", "Claro, te lo vuelvo a decir 🙂"],
  vamosRespirarVarias: [
    "Vamos a ello. Sigue el círculo 🌬️", "Vamos a ello, despacito 🌬️", "Perfecto. Mira el círculo y sigue el ritmo 🌬️",
    "Claro. Un minuto y verás qué bien 🌬️", "Muy buena idea. Vamos a ello 🌬️", "Venga. Suelta los hombros y sigue el círculo 🌬️",
    "Hecho. Despacito y sin prisa 🌬️", "Vamos allá. Solo tienes que seguir el círculo 🌬️", "Bien pensado. Un momento para ti 🌬️",
    "Venga, paramos un minuto 🌬️", "Vale. Ponte cómodo y sigue el círculo 🌬️", "Perfecto. Sin prisa, a tu ritmo 🌬️",
    "Claro que sí. Vamos a ello 🌬️", "Buena decisión. Respira con el círculo 🌬️", "Vamos a ello. Un minuto y seguimos 🌬️",
    "Venga. Deja todo un momento y respira 🌬️", "Perfecto. Mira el círculo y nada más 🌬️", "Vale. Tranquilidad, que hay tiempo 🌬️",
    "Venga, que esto ayuda mucho 🌬️", "Claro. A tu ritmo 🌬️"
  ],
  trasRespirarVarias: {
    pregunta: ["¿Te ha venido bien?", "¿Qué tal ahora?", "¿Cómo te sientes?", "¿Mejor?", "¿Te ha ayudado?", "¿Cómo estás ahora?"],
    si: ["Sí, mucho mejor 😌", "Mejor, gracias 😌", "Sí, bastante 😌", "Mucho mejor 😌"],
    poco: ["Un poquito 🙂", "Algo mejor 🙂", "Un poco, sí 🙂"],
    dice: [
      "Me alegro mucho 🫂 Si necesitas hablar, busca a Alberto en la próxima clase. Y si te da cosa decírselo en persona, mándale un mensaje y él te buscará al terminar la clase 😊",
      "Me alegro 🫂 Si quieres hablarlo, Alberto está en clase para ti. Y si te cuesta decírselo en persona, escríbele y te buscará al final de la próxima clase 😊",
      "Genial 🫂 Recuerda que puedes contárselo a Alberto en clase. Y si prefieres, mándale un mensaje y te buscará cuando acabe la siguiente clase 😊",
      "Poco a poco 🫂 Si necesitas hablar, Alberto te escucha en clase. Y si te da apuro, mándale un mensaje y te buscará al final de la próxima 😊",
      "Me alegra leerlo 🫂 Si algo te preocupa, cuéntaselo a Alberto en clase. O escríbele y te buscará al terminar la próxima clase 😊"
    ],
    teBusco: ["Vale, se lo digo en clase 👍", "Vale, lo buscaré en clase 👍", "Se lo cuento en clase 👍"],
    teEscribo: ["Mejor le escribo ✉️", "Prefiero escribirle ✉️", "Le escribo ✉️"],
    vale: ["¡Perfecto! Aquí estoy si me necesitas 😊", "Genial 😊", "Hecho. Aquí me tienes 😊", "Perfecto, cuando quieras 😊"]
  },
  rachaDiceVarias: [
    [0, ["Aún no tienes racha. Acierta las preguntas relámpago de hoy y empiezas 🔥", "Todavía no hay racha… pero hoy puedes empezarla 🔥", "Racha a cero. ¡Hoy es buen día para empezar! 💪", "Aún nada, pero en cuanto aciertes unas preguntas relámpago arrancas 🔥"]],
    [1, ["Llevas 1 día. Todo empieza por uno 💪", "1 día de racha. ¡Buen comienzo! 🔥", "Primer día conseguido. A por el segundo 💪", "Llevas 1. ¡Mañana a por el 2! 🔥"]],
    [2, ["Llevas {n} días seguidos. ¡Vas bien! 🔥", "{n} días seguidos. ¡Así se hace! 💪", "Racha de {n} días. ¡Sigue así! 🔥", "{n} días. Esto empieza a tener buena pinta 😎"]],
    [5, ["¡{n} días seguidos! Pedazo de máquina 🚀", "¡{n} días! Esto ya es constancia de la buena 🔥", "¡{n} días seguidos! Qué nivel 🙌", "{n} días sin fallar. Respeto 🫡"]],
    [10, ["¡{n} días! Madre mía, eres una leyenda 🏆", "¡{n} días seguidos! Esto no lo hace cualquiera 🏆", "¡{n}! Ya puedes presumir en clase 😎", "¡{n} días! Me quito el sombrero 🎩"]],
    [20, ["¡{n} días seguidos! Esto ya es otro nivel 👑", "¡{n} días! Leyenda total del aula 👑", "¡{n}! No sé ni qué decirte, crack 👑"]]
  ],
  rachaAvisoVarias: [
    "Ojo: tu racha solo se guarda en este ordenador. Si entras desde otro, no cuenta.",
    "Recuerda: la racha se guarda en este ordenador. Desde otro no cuenta 💻",
    "Un detalle: si entras desde otro ordenador o móvil, la racha empieza de cero 💻",
    "Tu racha vive en este ordenador. Cuídala 😉"
  ],
  // si sigue charlando después de terminar (2.ª y 3.ª vez)
  charlaSigue: [
    "Cómo te gusta la charla, ¿eh? 😄 Venga, a currar.",
    "Jajaja, ¿otra vez por aquí? ¡A seguir con lo tuyo! 💪",
    "Tú lo que quieres es no trabajar, ¿eh? 😏 Venga, a lo tuyo.",
    "Me encanta la charla, pero toca currar 💪",
    "Vaya, hoy estás hablador 😄 ¡Venga, a seguir!",
    "Esto ya parece un chat de WhatsApp 😂 ¡A currar!",
    "¿Más? Jajaja, venga, que hay que trabajar 💪",
    "Te veo con ganas de charla 😄 Luego seguimos, ¿vale?",
    "Bueno, bueno… ¡a lo tuyo, que te veo! 👀",
    "Jajaja, qué peligro tienes. ¡A currar! 💪"
  ],
  // si insiste mucho (4.ª vez o más)
  charlaMucho: [
    "Oye, que al final me van a pagar por charlar contigo 😂 ¡A currar!",
    "Vale, ya está bien, ¿eh? 😄 ¡A trabajar!",
    "Esto es una trampa para no trabajar y lo sé 😏",
    "Si sigues así, mañana te pongo yo preguntas relámpago dobles 😂",
    "Venga, que te estoy viendo… ¡a lo tuyo! 👀",
    "Último aviso: ¡a currar! 😄",
    "Me lo paso genial, pero de verdad: ¡a trabajar! 💪",
    "¿Sabes lo que tiene que pasar ahora? Que te pongas a currar 😂",
    "Jajaja, me rindo. Pero tú, ¡a lo tuyo! 🙌",
    "Vale, eres el campeón de la charla. Ahora, a por la tarea 🏆"
  ],
  // Easter egg: tocar la cara de Alberto 10 y 30 veces en un día
  cabeza10: [
    "Acho, que me vas a aplastar la cabeza, jajaja 😂",
    "¡Eh, eh! Que me vas a aplastar la cabeza 😵",
    "Acho, ¿tú sabes lo que duele eso? Jajaja 🤕",
    "Que es mi cabeza, no un botón, jajaja 😂",
    "¡Ay! Que me dejas la cabeza como una tortilla 🥚",
    "Acho, para un poquito, que me mareo 😵‍💫",
    "Jajaja, ¿estás probando si funciona el ratón? 😂",
    "Oye, que yo soy todo cabeza, ¡no me la gastes! 😅",
    "Acho, que me vas a dejar sin ideas, jajaja 💡",
    "¡Cuidado, que es frágil! Jajaja 😂",
    "¿Estás comprobando si estoy despierto? Lo estoy 👀",
    "Acho, que me estás mareando, jajaja 😵‍💫",
    "Jajaja, ¿esto es un juego nuevo que no conozco? 😂",
    "Que me vas a rayar el vinilo, jajaja 😅",
    "Acho, que esto no es un botón de ascensor 😂",
    "¡Toc, toc! ¿Quién es? Jajaja 🚪",
    "Para, para, que me vas a hundir del todo 😵",
    "Acho, ¿te aburres o qué? Jajaja 😅",
    "Que me vas a aplastar la cabeza, acho, jajaja 🙃",
    "Jajaja, ¿buscas algún botón secreto? 🔍",
    "Si estudiaras con la insistencia con la que me aplastas la cabeza, sacabas un 10 😮‍💨",
    "Si hicieras las tareas con tanta insistencia como haces clic, ibas sobrado de nota 😂",
    "Esa constancia en el temario y te veo con matrícula de honor 🏅",
    "Acho, si clicaras así en el aula virtual para entregar las tareas… 😮‍💨",
    "Con esta energía, ¿cuántas actividades habrías entregado ya? 🤔",
    "Si repasaras los apuntes tantas veces como me clicas la cabeza, aprobado seguro 📚",
    "Vaya insistencia… pa hacer los ejercicios no, ¿eh? 😂",
    "Si pusieras este empeño en clase, Alberto tendría que inventar notas nuevas 😮‍💨",
    "Esa velocidad de clic la quiero ver en las próximas preguntas relámpago, ¿eh? ⚡",
    "Si te leyeras el tema con este empeño, ¡madre mía qué examen! 😂",
    "Acho, que yo no soy la tarea… la tarea está en el aula, ¿eh? 😮‍💨",
    "Con esta dedicación, el Proyecto intermodular lo terminabas mañana 😂",
    "Si estudiaras así, Alberto me preguntaría cuál es mi secreto 😎",
    "Diez clics en un minuto. Diez ejercicios en una hora y te invito a un Cola Cao ☕",
    "Esa insistencia, en los apuntes. Te lo digo con cariño 😂",
    "Soy de vinilo, no de goma, ¿eh? Jajaja 😅",
    "Acho, que se me van a mover los coloretes 😳",
    "Colega, que me vas a dejar los ojos bizcos 😵",
    "¡Eh! Que yo solo vengo a ayudar, no a hacer de cojín 😂"
  ],
  cabeza30: [
    "¿Y dale con la cabeza, eh? Déjala quieta, chiquillo 😂",
    "Treinta clics ya… ¿no tienes nada mejor que hacer? 😮‍💨",
    "Acho, la cabeza ya la tengo plana del todo 🥞",
    "Vale, has ganado: me rindo 🏳️ Jajaja",
    "¿Sigues? Esto ya es nivel récord mundial 🏆",
    "Acho, déjame la cabeza en paz, que me va a salir un chichón 🤕",
    "Mira que te veo, ¿eh? ¡A currar! 👀",
    "Si clicaras así en las tareas, tendrías un 10 😂",
    "Acho, voy a pedir una cabeza de repuesto 😅",
    "Si esto puntuara, ya tendrías la evaluación aprobada 😂",
    "Te doy el premio a la constancia… pero en lo que no es 😂",
    "Mi cabeza ha presentado una reclamación oficial 📄",
    "¿Y dale? Que me vas a gastar la cabeza, jajaja 😵",
    "Acho, ¿qué tengo que hacer para que pares? 😂",
    "Treinta veces… Esto se lo cuento a Alberto 😂",
    "Mi cabeza ya ha pedido la baja, jajaja 🤒",
    "Ya está bien, chiquillo 😂",
    "Récord desbloqueado: aplastacabezas oficial 🏅",
    "Acho, que me vas a dejar la cabeza como un palé 📦",
    "Vale, me has encontrado el secreto. Ahora, ¡a trabajar! 😄",
    "Colega, me rindo: has ganado el récord de toques a Dualito 🏆",
    "Treinta toques… si me descolorizo, se lo explicas tú a Alberto 😂",
    "Voy a pedirle a Alberto que me ponga un casco 🪖😂"
  ],
  // la primera vez que alguien entra (en ese navegador), Dualito se presenta
  presentacion: [
    "Por cierto, soy Dualito, el asistente del aula virtual 👋 Te traigo avisos, fechas importantes y preguntas relámpago. Para hablar con Alberto, botón de Acciones.",
    "Encantado, soy Dualito, el asistente del aula virtual 🙂 Si algo es de clase, Alberto te lo resuelve en persona; si es urgente, le escribes desde Acciones."
  ],
  // tocar el nombre «Dualito» (una vez por visita): mini presentación
  quienSoy: [
    "¡Ese soy yo! Dualito, el asistente del aula virtual 😄 Ayudo a Alberto con avisos, fechas y preguntas relámpago. Lo de clase, siempre con él en persona.",
    "Dualito, para servirte 🙌 Soy de vinilo, no duermo (bueno, cargo pilas 🔋) y vigilo el aula virtual mientras Alberto da clase.",
    "Soy Dualito, el colega de Alberto en el aula virtual 😎 Te aviso de lo importante y te reto con preguntas relámpago. Las dudas de clase, a él en persona."
  ],
  // «Fechas importantes» (solo lo de los próximos 15 días)
  fechasPide: "¿Qué fechas importantes vienen? 📅",
  fechasMira: ["Pues… déjame mirarlo un momento 🤔", "Pues… espera, que lo miro 👀", "Pues… un segundito, que miro el calendario 📅", "Pues… déjame que lo mire 🤔"],
  fechasIntro: ["En las próximas dos semanas tienes:", "En los próximos 15 días:", "Esto es lo que viene en las próximas dos semanas:", "Para los próximos 15 días, apunta:"],
  fechasApunta: ["Apúntatelo para que no se te olvide 📝", "Apúntatelo en la agenda, ¿eh? 📝", "Que no se te olvide 😉", "Anótalo en algún sitio, que luego vienen las prisas 📝"],
  fechasNada: ["En las próximas dos semanas no hay nada importante en el calendario. ¡Aprovecha para ir al día! 😉", "Pues en los próximos 15 días, nada destacado. Buen momento para ponerte al día 😉", "Nada importante en las próximas dos semanas. ¡A aprovecharlas! 💪"],
  rachaAviso: "Ojo: tu racha solo se guarda en este ordenador. Si entras desde otro, no cuenta.",
  // reacción del alumno a un mensaje que no pide respuesta (según el tono)
  reaccionInfo: ["¡Apuntado! 📝", "Vale, gracias 👍", "¡Gracias por avisar! 🙌", "Me lo apunto 📝"],
  contestaInfo: ["Perfecto 👍", "Genial 😉", "Así no se te pasa 📝", "Bien hecho 🙂"],
  reaccionApoyo: ["Gracias 🙂", "¡Gracias, Dualito!", "Lo intentaré 💪", "Vale 👍"],
  reaccionRisa: ["Jajaja 😂", "Jaja, tal cual 😄", "Jajaja, muy bueno 😂", "Jajajaja 🤣"],
  contestaApoyo: ["Así me gusta 💪", "Venga, que tú puedes", "💪", "Ánimo 🙂"],
  contestaRisa: ["😄", "Jeje", "A que sí 😄", "Pues eso 😂"],
  vamosRespirar: ["Vamos a ello. Sigue el círculo 🌬️", "Vamos a ello, despacito 🌬️"],
  trasRespirar: {
    pregunta: "¿Te ha venido bien?",
    si: "Sí, mucho mejor 😌", poco: "Un poquito 🙂",
    dice: "Me alegro mucho 🫂 Si necesitas hablar, busca a Alberto en la próxima clase. Y si te da cosa decírselo en persona, mándale un mensaje y él te buscará al terminar la clase 😊",
    teBusco: "Vale, se lo digo en clase 👍", teEscribo: "Mejor le escribo ✉️",
    vale: "¡Perfecto! Aquí estoy 😊"
  },
  // al recargar la página el mismo día (la conversación se mantiene)
  recarga: {
    // días lectivos
    manana: [
      "¿Tú no deberías estar en clase ahora mismo? 👀",
      "¿Qué haces aquí? ¿No estás dando otra asignatura? 😏",
      "Te he pillado recargando en horas de clase 🕵️",
      "¿Estás en el recreo o te has escapado? 😅",
      "¿El profe de la otra asignatura sabe que estás aquí? 🤫",
      "¿Ya has terminado la tarea que tocaba? 🤔",
      "¿Otra vez por aquí? Que se te enfría el bocata del recreo 🥪",
      "Recargar no cuenta como participar en clase, ¿eh? 😏",
      "¿Te aburres en la otra clase? No se lo diré a nadie 🤐",
      "¿Has vuelto? Atiende un poquito, que luego me preguntas a mí 😄",
      "Mira quién ha vuelto en plena mañana 😎",
      "Shhh, que Alberto está dando clase y yo vigilo el aula virtual 🤫",
      "Mucho aula virtual y poco apuntar en la libreta, ¿no? 📝",
      "¿Estás buscando los apuntes? Están en el curso 😄",
      "Si suena el timbre, corre, ¿eh? 🔔",
      "¿Otra vez? Esto ya es amistad 🤝",
      "Has recargado, ¿eh? Me has despertado del modo ahorro 🔋",
      "¿No tenías que estar haciendo un ejercicio? 📚",
      "Me alegra verte, colega… pero mira también la pizarra 😅",
      "¿Te has perdido por el aula virtual? Tranquilo, pasa mucho 😅"
    ],
    tarde: [
      "¿Sigues por aquí? Yo pensaba que por la tarde solo veíais TikTok 😅",
      "¿Tú no estabas pegado a Spotify? 🎧",
      "¿Has vuelto? ¿No estabas viendo una serie? 📺",
      "¿Ya has terminado de jugar a la consola? 🎮",
      "Pensaba que estabas en el gimnasio 💪",
      "¿No ibas a merendar? 🥪",
      "¿Has dejado WhatsApp a medias para venir aquí? Me siento importante 😌",
      "¿Ya has visto todos los vídeos de YouTube de hoy? 📱",
      "Vuelves justo cuando me iba a por un Cola Cao ☕",
      "¿No estabas con los amigos? 🛹",
      "Recargar no hace que el temario se estudie solo, ¿eh? 😏",
      "¿Has vuelto por las preguntas relámpago? 😎",
      "¿No estabas durmiendo la siesta? 😴",
      "¿Ya has terminado los deberes o me estás usando de excusa? 😏",
      "¡Eh, colega! ¿Otra vez por aquí? 😄",
      "¿Estudiando por la tarde? Eso me gusta 👏",
      "¿Te has escapado del sofá? 🛋️",
      "¿Y el entrenamiento? ¿Hoy no tocaba? ⚽",
      "Mira quién ha vuelto. Yo aquí, de guardia como siempre 😎",
      "¿Instagram se ha caído o qué? 😂"
    ],
    noche: [
      "¿Tú no deberías estar durmiendo? 🌙",
      "¿A estas horas por aquí? Mañana vas a tener sueño 😴",
      "¿Otra vez? ¡Que mañana hay que madrugar! ⏰",
      "¿O sea que eres de estudiar por la noche? 🦉",
      "Yo ya estoy desconectando, ¿eh? 😴",
      "¿Insomnio o ganas de estudiar? 🤔",
      "Mucha pantalla a estas horas… luego no hay quien duerma 📱",
      "¿Has vuelto? Venga, un ratito y a dormir 🛏️",
      "Búho nocturno detectado 🦉",
      "¿No estabas viendo una serie? 📺",
      "A estas horas el aula virtual está más vacía que un almacén en domingo 😄",
      "¿Cenaste ya? Primero la cena, luego el aula virtual 🍝",
      "Recargar a medianoche no da puntos extra, ¿eh? 😏",
      "Mañana te veo con ojeras, ya verás 👀",
      "¿Te has desvelado? Yo estaba en modo ahorro… Respira y a la cama 🌙",
      "¿Ultimando cosas para mañana? Muy bien, pero no te acuestes tarde 😉",
      "¿Otra vez? Ni de noche me dejas cargar las pilas 😂🔋",
      "La noche es para dormir… y tú lo sabes 😴",
      "¿Último vistazo antes de dormir? 🌙",
      "Venga, último vistazo y a descansar 💤"
    ],
    // fines de semana, festivos y vacaciones
    findeManana: [
      "¿Por aquí un día sin clase? Eso es constancia 👏",
      "¿Ya te has levantado? Pensaba que dormirías hasta las doce 😴",
      "¿Desayunando con el aula virtual? Ponme un Cola Cao ☕",
      "¿Hoy no tocaba descansar? 😏",
      "Mira quién madruga sin tener clase 😮",
      "¿Has vuelto? ¿No ibas a salir con los amigos? 🛹",
      "¿Hoy no hay partido? ⚽",
      "¿Estudiando sin clase? Me vas a hacer llorar de la emoción 🥲",
      "¿Te has perdido de camino al sofá? 🛋️",
      "Un día libre y tú aquí. Respeto, colega 🫡",
      "¿Ya has desayunado? 🥐",
      "¿No ibas de compras? Fíjate en los lineales 😉",
      "¿Otra vez tú? Hoy no hay clase, ¡disfruta! ☀️",
      "¿Te has escapado de la siesta antes de tiempo? 😴",
      "Recargar en día libre es de cracks 😎",
      "¿Ya has visto el escaparate de alguna tienda hoy? 👀",
      "¿Tú no estabas durmiendo todavía? 😴",
      "¿Desayuno de campeones y luego aula virtual? 🥐",
      "¿Ya has salido a que te dé un poco el sol? ☀️",
      "Hoy toca descansar, pero me alegra verte 😄"
    ],
    findeTarde: [
      "¿Por aquí en tu tarde libre? 😮",
      "¿No ibas al cine? 🍿",
      "¿Ya has terminado la serie del fin de semana? 📺",
      "¿Tú no estabas jugando a la consola? 🎮",
      "¿Te has aburrido de TikTok? Eso sí que es noticia 😂",
      "¿No ibas a quedar con los amigos? 🛹",
      "¿Siesta terminada? 😴",
      "Una tarde libre y te pasas por el aula. Me siento importante 😌",
      "¿Has vuelto? Sal a dar una vuelta, que hace bueno 🌳",
      "¿Ya has hecho los deberes del finde o lo dejas para el domingo por la noche? 😏",
      "¿No estabas de compras? Cuéntame qué ofertas has visto 🛍️",
      "Mira quién ha vuelto un día sin clase 😎",
      "¡Colega! Disfruta de la tarde, que yo me quedo vigilando ☀️",
      "¿Merendando con el aula virtual? 🥪",
      "¿Ya has visto todos los vídeos de YouTube de hoy? 📱",
      "Recargar en día libre no suma nota… pero mola 😄",
      "¿Spotify en pausa para venir aquí? 🎧",
      "¿Te has escapado del sofá? 🛋️",
      "¿No estabas en el gimnasio? 💪",
      "¿Instagram aburrido hoy o qué? 😂"
    ],
    findeNoche: [
      "¿Por aquí un día sin clase y a estas horas? 🦉",
      "¿No has salido hoy? 🌙",
      "¿Ya has vuelto de la calle? 😏",
      "¿Maratón de series y una pausa para verme? 📺",
      "¿Ultimando cosas para mañana? Muy bien 👏",
      "¿Otra vez tú? Ni en día libre me dejas descansar 😂",
      "¿Te has desvelado? Yo estaba en modo ahorro… Respira y a la cama 🌙",
      "¿Ya cenaste? 🍕",
      "Búho nocturno de fin de semana detectado 🦉",
      "Mucha pantalla a estas horas… 📱",
      "¿Estás preparando la semana? Eso es organización 📅",
      "¿Último vistazo antes de dormir? 🌙",
      "A estas horas el aula virtual está más vacía que un almacén en domingo 😄",
      "¿El domingo por la noche y acordándote del aula virtual? Clásico 😂",
      "Venga, un vistazo y a descansar 💤",
      "¿No estabas jugando online? 🎮",
      "¿Pizza y aula virtual? Plan curioso 🍕",
      "La noche es para dormir… y tú lo sabes 😴",
      "¿Ya has dejado la mochila preparada? 🎒",
      "Me caes genial, colega, pero ve a dormir 😄"
    ]
  },
  dichoEsto: "Dicho esto… ¿seguimos? 😉",
  listoAccion: [
    "Listo. ¡A seguir con lo tuyo! 💪",
    "Hecho. ¡A seguir con lo tuyo! 👍",
    "Listo. ¡Sigue con lo tuyo! 💪",
    "Pues listo. ¡A seguir! 💪",
    "Hecho. ¡Sigue a lo tuyo! 🙂",
    "Listo. ¡A seguir currando! 💪",
    "Venga, listo. ¡A lo tuyo! 👍",
    "Ya está. ¡A seguir con lo tuyo! 💪",
    "Listo. ¡Vuelve a lo tuyo! 🙂",
    "Hecho. ¡Venga, a seguir! 💪",
    "Listo. ¡Sigue, que vas bien! 👍",
    "Ya está. ¡Sigue con lo tuyo! 🙂",
    "Listo. ¡A darle! 💪",
    "Hecho. ¡A lo tuyo! 👍",
    "Pues ya está. ¡Sigue con lo tuyo! 💪",
    "Listo. ¡A seguir con eso! 🙂",
    "Venga, hecho. ¡A seguir! 💪",
    "Listo. ¡Sigue a tope! 👍",
    "Ya está. ¡A lo tuyo, crack! 💪",
    "Hecho. ¡Venga, sigue con lo tuyo! 🙂"
  ],
  aitana: [
    { t: "En una de las clases de Alberto están ayudando a Aitana, una clienta, a abrir su tienda. 🛍️ En su Insta cuenta todo lo que aprenden, para que no caigas en las trampas del comercio 😉",
      resp: [
        { txt: "¿Cuál es su cuenta?", dice: "Es @aitanadesdecero. Échale un ojo antes de las próximas rebajas 😉", link: "https://www.instagram.com/aitanadesdecero/", linkTxt: "Ver su Instagram" },
        { txt: "Ya la sigo 😎", dice: "¡Crack! Por si acaso, te la dejo aquí: @aitanadesdecero 😉", link: "https://www.instagram.com/aitanadesdecero/", linkTxt: "Ver su Instagram" }] }
  ],
  /* respuestas del alumno a «¿Cómo vas hoy?» */
  comoTxt: { bien: "Bien 😊", regular: "Regular 😐", mal: "Uf, mal 😓" },
  // a los 3 intercambios Alberto cierra la charla (el alumno puede seguir usando «Acciones»)
  cierre: [
    "Bueno, hasta aquí la charla de hoy. ¡A trabajar! 💪",
    "Venga, que ya está bien de charla 😄 ¡Manos a la obra!",
    "Me encanta la charla, pero toca currar. ¡Ánimo! 🚀"
  ],
  racha: "Llevas {n} días seguidos entrando. Eso es constancia de la buena 🔥",

  /* ---------- Respuestas por defecto (debajo de cualquier mensaje) ---------- */
  respuestasBase: { otra: "¿Qué más? 👀", duda: "Tengo una duda" },
  // lo que puede contestar el alumno (se elige al azar para que no sea siempre igual)
  reacciones: ["Jajaja, ¡vale! 😂", "¡Me apunto! 💪", "Tomo nota 📝", "¡Gracias! 🙌", "Qué fuerte 😮"],
  pideMas: ["¿Qué más? 👀", "Cuéntame algo curioso", "Sorpréndeme 😄", "¿Algo más?"],
  contestaReaccion: ["😊", "¡Así me gusta!", "Jajaja 😄", "¡Eso es! 🙌", "Me alegra leerte 🙂"],
  otraIntro: ["¡Vale! A ver…", "Ahí va otra 👇", "Mmm, déjame pensar…"],

  /* ---------- Antes de escribir (se elige uno al azar) ---------- */
  antesDeEscribir: [
    "¿Quieres hablar con Alberto? Si es algo de clase, díselo en persona en la próxima clase: es mucho más rápido 😊 Solo si es urgente, escríbele por aquí.",
    "Antes de escribirle: las dudas de clase, mejor en persona con Alberto en la próxima clase. Si es urgente, adelante ✉️",
    "Ojo: Alberto resuelve lo de clase mucho más rápido en persona, en la próxima clase. Si no puede esperar, escríbele 🙂",
    "¿Es una duda de clase? Apúntala y pregúntasela a Alberto en la próxima clase, en un minuto la tienes. Si es urgente, escríbele.",
    "Claro. Si es del temario, en la próxima clase Alberto te lo explica en persona con ejemplos. Solo lo urgente, por mensaje 💬",
    "Vale. Lo de clase, en persona con Alberto en la próxima clase; lo urgente, por mensaje ✉️",
    "Te ayudo. Si es algo de clase, guárdalo para la próxima clase y se lo dices a Alberto en persona. Si es urgente, escríbele 🙂",
    "Por supuesto. Recuerda: en clase, en persona, Alberto te lo resuelve rapidísimo. Si de verdad no puede esperar, escríbele 💬"
  ],
  antesDeEscribirNoche: "Ten en cuenta que Alberto contesta en horario de clase 🌙",
  mejorEnClase: "¡Genial! Se lo comentas a Alberto en la próxima clase 😊",
  mejorEnClaseVarias: [
    "¡Genial! Se lo comentas a Alberto en la próxima clase y lo veis en un momento 😊",
    "Perfecto. En la próxima clase, en persona, Alberto te lo resuelve rapidísimo 🙌",
    "Hecho. Apúntatelo para que no se te olvide y se lo preguntas a Alberto en clase 📝",
    "¡Bien! En clase lo veis en dos minutos 😊",
    "Perfecto. Llévalo apuntado y se lo dices a Alberto en la próxima clase 📝",
    "Genial. En persona te lo puede explicar con ejemplos 🙌",
    "Muy bien. En la próxima clase se lo recuerdas a Alberto, ¿vale? 😉",
    "Perfecto 👍 En persona es mucho más fácil."
  ],
  quieroOtraVez: ["Oye, al final sí quiero escribirte", "Quiero escribirte", "Mejor te escribo 😅"],
  cambioOpinion: [
    "¿Has cambiado de opinión? Sin problema 😄 Si es urgente, escríbele y Alberto te contestará en cuanto pueda.",
    "Vale, vale 😉 Si no puede esperar a la próxima clase, escríbele.",
    "¿Al final sí? Tranquilo. Escríbele y Alberto te leerá en cuanto pueda 💬"
  ],
  otraVezEscribir: [
    "¿Otra vez? Recuerda: lo de clase, en persona con Alberto en la próxima clase, es mucho más rápido 🙂 Si es urgente, escríbele.",
    "Claro. Si es algo de clase, se lo dices a Alberto en la próxima. Si es urgente, adelante 💬",
    "¿Otra cosa? Lo de clase, en persona; lo urgente, por mensaje 😉",
    "Sin problema 🙂 Ya sabes: si es de clase, mejor en la próxima clase con Alberto. Si es urgente, escríbele.",
    "Vale, otra vez 😄 Si puede esperar a clase, mejor en persona. Si no, escríbele.",
    "Claro. Te recuerdo: en clase Alberto te lo resuelve más rápido. Si es urgente, adelante ✉️"
  ],
  respuestasDuda: { clase: "Vale, en la próxima clase 👍", escribir: "Es urgente, le escribo" },
  abroMensajes: [
    "Vale. Abre los mensajes y busca «Alberto Sánchez Cabanillas» 👇 Te contestará en cuanto pueda (yo no puedo leer los mensajes 😉).",
    "Perfecto. Busca «Alberto Sánchez Cabanillas» en los mensajes 👇 Te leerá en cuanto pueda (yo no veo lo que le escribes 😉).",
    "Venga. En los mensajes, busca «Alberto Sánchez Cabanillas» 👇 Él te contestará en cuanto pueda.",
    "Claro. Pulsa abajo y busca «Alberto Sánchez Cabanillas» 👇 Te contestará en cuanto pueda (a mí no me llegan los mensajes 😉)."
  ],

  /* ---------- Respiración ---------- */
  respira: {
    pasos: [
      { txt: "Coge aire por la nariz despacio… 1, 2, 3, 4", s: 4, fase: "in" },
      { txt: "Un poquito más, hasta llenarte del todo", s: 2, fase: "in2" },
      { txt: "Aguanta… 1, 2, 3, 4", s: 4, fase: "hold" },
      { txt: "Suelta el aire por la boca, con los labios casi cerrados, como si soplaras por una pajita", s: 6, fase: "out" }
    ],
    vueltas: 3,
    final: "Mejor, ¿verdad? Paso a paso. Y si quieres, lo hablas con Alberto en clase 🙂"
  }
};

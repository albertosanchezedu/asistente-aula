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
    { t: "Yo ya desconecto, mañana me cuentas si necesitas algo. ¡Chao! 🌙" }
  ],

  /* ---------- Momentos del curso ---------- */
  primerDia: [
    { t: "Soy Alberto, tu profe de Comercio y Marketing. Ojalá este año te vaya genial. Aquí me tienes para lo que necesites ❤️" }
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
    { t: "Revisa tu informe aquí debajo para ver cómo vamos. Si aún no está, estará al caer. Si quieres que te aclare algo, pregúntamelo en clase y lo vemos juntos." },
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
    { t: "He visto a un elfo haciendo inventario con una lista de dos metros. FIFO navideño 🧝📋" },
    { t: "Los renos no tienen tacógrafo, pero seguro que alguien les controla las horas de conducción 🦌⏱️" },
    { t: "La carta a los Reyes es el pedido más importante del año. Con plazo de entrega fijo y sin devoluciones 👑✉️" },
    { t: "En Navidad las tiendas cambian el escaparate más veces que nunca. Y cada uno cuenta una historia 🎄" }
  ],

  /* ---------- Fechas comerciales (curiosidad de temporada) ---------- */
  // Épocas comerciales del año (humor de comercio y logística). Las fechas están en asistente.js
  comerciales: {
    reyes: [
      { t: "Los Reyes Magos han hecho el reparto más grande del año sin un solo albarán. Yo con un pedido de clase ya me lío 👑📦" },
      { t: "Dicen que los camellos de los Reyes van más rápido que algunas mensajerías. Y sin seguimiento online 🐪" },
      { t: "Los Reyes no fallan ni una dirección. Ya quisiera más de un repartidor 👑" }
    ],
    devoluciones: [
      { t: "Semana de cambios y devoluciones: las tiendas reciben de vuelta casi tanto como vendieron. Logística inversa a tope 🔄" },
      { t: "¿Te regalaron algo que no era tu talla? Ese ticket regalo vale oro estos días 🎁" },
      { t: "Estos días los probadores están llenos… de gente cambiando los regalos de Reyes 😅" }
    ],
    rebajasInvierno: [
      { t: "Empiezan las rebajas. ¿Sabías que muchas tiendas cambian el escaparate de noche, para que por la mañana parezca otra? 🛍️" },
      { t: "Rebajas: fíjate en que la etiqueta debe mostrar el precio anterior y el nuevo. Si no, ojo 👀🏷️" },
      { t: "En rebajas, los artículos más rebajados suelen estar al fondo. Así recorres toda la tienda 😉" },
      { t: "Los carteles rojos de rebajas no son casualidad: el rojo llama la atención y da sensación de urgencia 🔴" }
    ],
    cuestaEnero: [
      { t: "La cuesta de enero: el mes más largo del año para los bolsillos. Las tiendas lo saben y por eso alargan las rebajas 📉" },
      { t: "En enero muchas tiendas hacen inventario. Contar todo lo que queda después de Navidad… ¡qué fiesta! 📋" }
    ],
    carnaval: [
      { t: "Se acerca Carnaval: los disfraces aparecen en los lineales de golpe y desaparecen igual de rápido. Campaña relámpago 🎭" },
      { t: "Carnaval es la pesadilla del stock: si no vendes el disfraz esta semana, se queda un año en el almacén 🎭📦" }
    ],
    sanValentin: [
      { t: "Se acerca San Valentín: fíjate en cuántos escaparates se vuelven rojos de golpe. Eso también es planificación ❤️" },
      { t: "Las floristerías venden en San Valentín lo que en semanas normales. Imagina la previsión de compras 🌹" },
      { t: "San Valentín: los bombones aparecen junto a la caja. Compra por impulso de manual 🍫" }
    ],
    primavera: [
      { t: "Cambio de temporada: los escaparates pasan de abrigos a colores claros aunque aún haga frío. La moda siempre va por delante 🌼" },
      { t: "En primavera las tiendas de moda cambian el escaparate antes que el tiempo. Si esperas al calor, llegas tarde ☀️" }
    ],
    consumidor: [
      { t: "15 de marzo: Día de los Derechos del Consumidor. Recuerda: garantía de 3 años y 14 días para devolver lo que compras online 🛡️" },
      { t: "Hoy toca acordarse de los derechos del consumidor: si una tienda no te da la hoja de reclamaciones, está fallando ⚖️" }
    ],
    diaPadre: [
      { t: "Se acerca el Día del Padre: corbatas, colonias y gadgets aparecen en la entrada de todas las tiendas. Campaña clásica 🎁" },
      { t: "Día del Padre: los comercios preparan packs regalo para que no tengas que pensar. Eso también es marketing 😉" }
    ],
    diaMadre: [
      { t: "Se acerca el Día de la Madre: floristerías, perfumerías y joyerías se preparan como si fuera Navidad 💐" },
      { t: "Día de la Madre: fíjate en cuántos escaparates hablan de emociones y no de precio. Marketing emocional en estado puro 💐" }
    ],
    diaLibro: [
      { t: "Día del Libro: las librerías sacan las mesas a la calle porque lo que se ve, se vende 📚" },
      { t: "23 de abril: las librerías venden en un día lo que en semanas. Y muchas con un 10 % de descuento 📚" }
    ],
    medioAmbiente: [
      { t: "Día del Medio Ambiente: cada vez más tiendas usan embalaje reciclado y menos plástico. La logística también puede ser verde 🌱" },
      { t: "¿Sabías que una buena ruta de reparto ahorra kilómetros y CO₂? La logística verde también vende 🌍" }
    ],
    rebajasVerano: [
      { t: "Las rebajas de verano están al caer. Truco de profesional: los carteles de descuento se colocan para que los veas antes que la prenda 😉" },
      { t: "Se acercan las rebajas de verano: los almacenes ya están preparando el stock que hay que liquidar ☀️🏷️" }
    ],
    vueltaCole: [
      { t: "Vuelta al cole: las tiendas preparan esta campaña desde primavera. La logística siempre va meses por delante 🎒" },
      { t: "Septiembre: mochilas, estuches y coleccionables de quiosco. Las campañas de vuelta al cole son una máquina 🎒" },
      { t: "La vuelta al cole es la segunda campaña más fuerte para muchas papelerías, después de Navidad ✏️" }
    ],
    otono: [
      { t: "Cambio a otoño-invierno: los escaparates se llenan de marrones y abrigos aunque haga 25 grados. La moda va por delante 🍂" },
      { t: "Octubre: castañas, abrigos y ofertas de calefacción. El comercio cambia de temporada antes que el tiempo 🌰" }
    ],
    halloween: [
      { t: "Halloween: en pocas semanas, los lineales pasan de la vuelta al cole a las calabazas. Y luego… turrones 🎃" },
      { t: "Halloween es de las campañas más rápidas: dos semanas de disfraces y caramelos, y al día siguiente, todo fuera 🎃" },
      { t: "1 de noviembre: los huesos de santo aparecen en las pastelerías justo cuando desaparecen las calabazas 🍬" }
    ],
    singlesDay: [
      { t: "11 de noviembre, Singles' Day: en China es el día de más ventas online del mundo. Y aquí cada vez se nota más 🛒" }
    ],
    campanaNavidad: [
      { t: "Se encienden las luces de Navidad en las calles: para el comercio es el pistoletazo de salida de la campaña más fuerte del año ✨" },
      { t: "Los turrones ya están en el súper. Algunos dicen que es pronto… las tiendas dicen que es planificación 🍬" },
      { t: "Muchas tiendas contratan personal extra en noviembre para la campaña de Navidad. ¡Ojo, que es una buena oportunidad de trabajo! 💼" }
    ],
    blackFriday: [
      { t: "Black Friday: algunos almacenes multiplican sus pedidos varias veces en un solo día. Imagínate el picking 📦⚡" },
      { t: "Black Friday: compara el precio de antes y el de ahora. A veces el «descuento» es más pequeño de lo que parece 👀" },
      { t: "Durante el Black Friday las mensajerías trabajan a turnos dobles. Si tu paquete tarda, ya sabes por qué 🚚" }
    ],
    cyberMonday: [
      { t: "Cyber Monday: el Black Friday versión online. Los almacenes aún no se han recuperado del viernes 😅📦" }
    ],
    loteria: [
      { t: "Se acerca la Lotería de Navidad: las administraciones tienen colas más largas que las rebajas 🎟️" },
      { t: "El amigo invisible es la mejor campaña de las tiendas: miles de regalos de 10 € comprados el último día 🎁" }
    ]
  },

  /* ---------- Ánimo (cualquier día) ---------- */
  animo: [
    { t: "Si algo no te sale, no significa que no puedas. Significa que aún no ha salido 😉" },
    { t: "¿Hay algo que te está costando un poquito más? Acércate y me lo comentas. Siempre voy a intentar ayudarte en lo que pueda." },
    { t: "Si algo de clase te genera nervios o inseguridad, como exponer, hablar en público o lo que sea, puedes contármelo cuando quieras. Lo trabajamos juntos, a tu ritmo." },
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
    "Reto exprés: 3 preguntas en 30 segundos para calentar la mente antes de clase 🔥 ¿Te atreves?",
    "¿Calentamos la cabeza? 3 preguntas, 30 segundos. Sin presión… bueno, un poco 😏",
    "Te reto: 3 preguntas en 30 segundos. Si las clavas, hay premio 🎁",
    "¿Un reto rápido para despertar las neuronas? 🧠",
    "Tengo 3 preguntas preparadas para ti. ¿Juegas? 🎯",
    "¿Me demuestras lo que sabes en 30 segundos? ⏱️",
    "Mini reto del día: 3 preguntas, 30 segundos. ¿Vamos?",
    "¿Te apetece un poco de gimnasia mental? 🏋️",
    "Apuesto a que no aciertas las 3… ¿o sí? 😏",
    "Hoy te he guardado un reto. ¿Lo quieres? 🎁",
    "¿Sumamos un día a tu racha? 🔥",
    "30 segundos, 3 preguntas y mucha gloria. ¿Te animas? 🏆",
    "¿Un reto exprés? Prometo que no muerde 😄",
    "Calentamiento antes de clase: ¿3 preguntas? 💪",
    "¿Te atreves con el reto de hoy? 👀",
    "Venga, que hoy tienes cara de acertarlas todas 😎",
    "¿Ponemos a prueba esa cabeza? 🧠⏱️",
    "Reto relámpago: ¿preparado? ⚡",
    "¿Jugamos? 3 preguntas de lo que vemos en clase 🎯",
    "Tengo un reto con tu nombre. ¿Lo aceptas? 😏"
  ],
  // si ya se lo había propuesto hoy (al recargar)
  invitaRetoOtraVez: [
    "Como te decía, el reto de hoy sigue esperándote 😏",
    "Oye, que el reto de hoy sigue ahí 👀",
    "¿Ahora sí te animas con el reto? 🎯",
    "El reto no se va a hacer solo, ¿eh? 😄",
    "Sigo con las 3 preguntas guardadas para ti 🎁",
    "¿Lo intentamos ahora? ⏱️",
    "Tu racha te está mirando… 🔥👀",
    "¿Y ese reto? Que se me enfría 😂",
    "Venga, ahora que has vuelto: ¿reto? 💪",
    "Te lo vuelvo a poner a tiro: ¿jugamos? 🎯",
    "Las preguntas siguen aquí, muertas de risa 😅",
    "¿Damos el paso? 30 segundos y listo ⚡",
    "Última llamada para el reto de hoy… bueno, no es la última 😏",
    "Si has vuelto será por el reto, ¿no? 😎",
    "¿Te lo has pensado? El reto sigue en pie 🙂",
    "Como sigues por aquí… ¿un reto exprés? 🧠",
    "Yo solo lo dejo caer: reto pendiente 👀",
    "¿Ahora o nunca? Bueno, ahora o mañana 😄",
    "Tu cerebro y yo te esperamos para el reto 🧠",
    "¿Hacemos el reto antes de que se acabe el día? ⏰"
  ],
  // si antes dijo «Hoy no»
  invitaTrasNo: [
    "Antes me dijiste que hoy no… ¿te lo has pensado mejor? 😏",
    "¿Seguro que hoy no? Que son solo 30 segundos 😄",
    "Vale, vale, no insisto… bueno, un poquito: ¿reto? 🙃",
    "Te lo vuelvo a proponer: 3 preguntas y te dejo en paz 😇",
    "¿Has cambiado de opinión con el reto? 👀",
    "Prometo que es cortito. ¿Ahora sí? ⏱️",
    "Ni una palabra más… salvo esta: ¿reto? 🤐",
    "Tu racha te echa de menos 🥲 ¿Jugamos?",
    "¿Y si lo intentamos solo una vez? 🎯",
    "Respeto tu «hoy no», pero el reto sigue aquí 😄"
  ],
  reglasReto: [
    "Te explico: 3 preguntas, 30 segundos y 2 intentos. Si no lo consigues, pierdes la racha 🔥 El reloj empieza cuando me digas.",
    "Reglas rápidas: 3 preguntas en 30 segundos. Tienes 2 intentos para no perder la racha 🔥 ¿Listo?",
    "Así funciona: te hago 3 preguntas y tienes 30 segundos. Hay 2 intentos; si fallas los dos, adiós racha 🔥 Cuando quieras.",
    "Ojo: 3 preguntas, 30 segundos y solo 2 intentos. El tiempo no corre hasta que me digas que estás listo ⏱️"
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
    "¿Ni un intentito? Tu racha te lo agradecería 🔥",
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
  ultimaOportunidad: ["Bueno, venga… te doy una oportunidad 😏", "Vale, probemos lo de la racha 🔥", "Va, una oportunidad y ya 😄"],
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
    "Fin del reto por hoy. ¡A por la clase! Si necesitas algo, tienes Acciones 😉"
  ],
  noReto: [
    "Vale, otro día será 😉 ¡A trabajar! Si necesitas algo, tienes el botón de Acciones.",
    "Sin problema. Si cambias de idea, aquí estoy 🙂 Y si necesitas algo, botón de Acciones.",
    "Hecho, hoy descansamos del reto. ¡A por la clase! 💪",
    "Vale, vale. Te lo guardo para luego 😉",
    "Entendido 👍 Si necesitas algo, ya sabes: botón de Acciones."
  ],
  yaJugado: [
    "Por hoy ya hemos calentado la mente 💪 ¡A trabajar! Si necesitas algo, tienes el botón de Acciones.",
    "El reto de hoy ya está hecho. Mañana más 😉 Si necesitas algo, botón de Acciones.",
    "Hoy ya jugamos. ¡Ahora a darlo todo en clase! 💪"
  ],
  // «Consultar mi racha» (desde Acciones)
  rachaPide: "¿Cuántos días llevo de racha? 🔥",
  rachaDice: [
    [0, "Aún no tienes racha. Supera el reto de hoy y empiezas 🔥"],
    [1, "Llevas 1 día. Todo empieza por uno 💪"],
    [2, "Llevas {n} días seguidos. ¡Vas bien! 🔥"],
    [5, "¡{n} días seguidos! Pedazo de máquina 🚀"],
    [10, "¡{n} días! Madre mía, eres una leyenda 🏆"],
    [20, "¡{n} días seguidos! Esto ya es otro nivel 👑"]
  ],
  /* ---------- Acciones: variantes para que no repita siempre lo mismo ---------- */
  pideEscribir: ["Quiero escribirte por el aula virtual ✉️", "Quería escribirte ✉️", "¿Te puedo escribir? ✉️", "Necesito escribirte ✉️", "Te quiero mandar un mensaje ✉️"],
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
      "Me alegro mucho 🫂 Si necesitas hablar, búscame en clase. Y si te da cosa decirlo, mándame un mensaje y te busco al final de la siguiente clase que tengamos 😊",
      "Me alegro 🫂 Si quieres hablarlo, búscame en clase. Y si te cuesta decirlo en persona, escríbeme y te busco al final de la próxima clase 😊",
      "Genial 🫂 Recuerda que puedes contármelo en clase. Y si prefieres, mándame un mensaje y te busco cuando acabe la siguiente clase 😊",
      "Poco a poco 🫂 Si necesitas hablar, aquí estoy en clase. Y si te da apuro, mándame un mensaje y te busco al final de la próxima 😊",
      "Me alegra leerlo 🫂 Si algo te preocupa, búscame en clase. O escríbeme y te busco yo al terminar la próxima clase 😊"
    ],
    teBusco: ["Vale, te busco yo 👍", "Vale, ya te busco 👍", "Te busco en clase 👍"],
    teEscribo: ["Mejor te escribo ✉️", "Prefiero escribirte ✉️", "Te escribo ✉️"],
    vale: ["¡Perfecto! Aquí estoy 😊", "Genial, te espero 😊", "Hecho. Aquí me tienes 😊", "Perfecto, cuando quieras 😊"]
  },
  rachaDiceVarias: [
    [0, ["Aún no tienes racha. Supera el reto de hoy y empiezas 🔥", "Todavía no hay racha… pero hoy puedes empezarla 🔥", "Racha a cero. ¡Hoy es buen día para empezar! 💪", "Aún nada, pero con un reto superado arrancas 🔥"]],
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
    "Si sigues así, mañana te pongo yo el reto doble 😂",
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
    "Oye, que la cabeza la necesito para dar clase 😅",
    "Acho, que me vas a dejar sin ideas, jajaja 💡",
    "¡Cuidado, que es frágil! Jajaja 😂",
    "¿Estás comprobando si estoy despierto? Lo estoy 👀",
    "Acho, que me estás mareando, jajaja 😵‍💫",
    "Jajaja, ¿esto es un reto nuevo que no conozco? 😂",
    "Que me vas a despeinar, y me ha costado lo suyo 💇",
    "Acho, que esto no es un botón de ascensor 😂",
    "¡Toc, toc! ¿Quién es? Jajaja 🚪",
    "Para, para, que me vas a hundir del todo 😵",
    "Acho, ¿te aburres o qué? Jajaja 😅",
    "Que me vas a aplastar la cabeza, acho, jajaja 🙃",
    "Jajaja, ¿buscas algún botón secreto? 🔍",
    "Si estudiaras con la insistencia con la que me aplastas la cabeza, sacabas un 10 😮‍💨",
    "Si hicieras las tareas con tanta insistencia como haces clic, ibas sobrado de nota 😂",
    "Esa constancia en el temario y te veo con matrícula de honor 🏅",
    "Acho, si clicaras así en Moodle para entregar las tareas… 😮‍💨",
    "Con esta energía, ¿cuántas actividades habrías entregado ya? 🤔",
    "Si repasaras los apuntes tantas veces como me clicas la cabeza, aprobado seguro 📚",
    "Vaya insistencia… pa hacer los ejercicios no, ¿eh? 😂",
    "Si pusieras este empeño en clase, me tendría que inventar notas nuevas 😮‍💨",
    "Esa velocidad de clic la quiero ver en el próximo reto, ¿eh? ⏱️",
    "Si te leyeras el tema con este empeño, ¡madre mía qué examen! 😂",
    "Acho, que yo no soy la tarea… la tarea está en el aula, ¿eh? 😮‍💨",
    "Con esta dedicación, el Proyecto intermodular lo terminabas mañana 😂",
    "Si estudiaras así, el profe de al lado me preguntaría cuál es mi secreto 😎",
    "Diez clics en un minuto. Diez ejercicios en una hora y te invito a un Cola Cao ☕",
    "Esa insistencia, en los apuntes. Te lo digo con cariño 😂"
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
    "Treinta veces… Esto lo cuento mañana en clase 😂",
    "Mi cabeza ya ha pedido la baja, jajaja 🤒",
    "Ya está bien, chiquillo 😂",
    "Récord desbloqueado: aplastacabezas oficial 🏅",
    "Acho, que me vas a dejar la cabeza como un palé 📦",
    "Vale, me has encontrado el secreto. Ahora, ¡a trabajar! 😄"
  ],
  // «Fechas importantes» (solo lo de los próximos 15 días)
  fechasPide: "¿Qué fechas importantes vienen? 📅",
  fechasMira: ["Pues… déjame mirarlo un momento 🤔", "Pues… espera, que lo miro 👀", "Pues… un segundito, que miro el calendario 📅", "Pues… déjame que lo mire 🤔"],
  fechasIntro: ["En las próximas dos semanas tienes:", "En los próximos 15 días:", "Esto es lo que viene en las próximas dos semanas:", "Para los próximos 15 días, apunta:"],
  fechasApunta: ["Apúntatelo para que no se te olvide 📝", "Apúntatelo en la agenda, ¿eh? 📝", "Que no se te olvide 😉", "Anótalo en algún sitio, que luego vienen las prisas 📝"],
  fechasNada: ["En las próximas dos semanas no hay nada importante en el calendario. ¡Aprovecha para ir al día! 😉", "Pues en los próximos 15 días, nada destacado. Buen momento para ponerte al día 😉", "Nada importante en las próximas dos semanas. ¡A aprovecharlas! 💪"],
  rachaAviso: "Ojo: tu racha solo se guarda en este ordenador. Si entras desde otro, no cuenta.",
  // reacción del alumno a un mensaje que no pide respuesta (según el tono)
  reaccionApoyo: ["Gracias 🙂", "¡Gracias, Alberto!", "Lo intentaré 💪", "Vale 👍"],
  reaccionRisa: ["Jajaja 😂", "Jaja, tal cual 😄", "Jajaja, muy bueno 😂", "Jajajaja 🤣"],
  contestaApoyo: ["Así me gusta 💪", "Venga, que tú puedes", "💪", "Ánimo 🙂"],
  contestaRisa: ["😄", "Jeje", "A que sí 😄", "Pues eso 😂"],
  vamosRespirar: ["Vamos a ello. Sigue el círculo 🌬️", "Vamos a ello, despacito 🌬️"],
  trasRespirar: {
    pregunta: "¿Te ha venido bien?",
    si: "Sí, mucho mejor 😌", poco: "Un poquito 🙂",
    dice: "Me alegro mucho 🫂 Si necesitas hablar, búscame en clase. Y si te da cosa decirlo, mándame un mensaje y te busco al final de la siguiente clase que tengamos 😊",
    teBusco: "Vale, te busco yo 👍", teEscribo: "Mejor te escribo ✉️",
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
      "¿Ya es la hora de mi clase o te has adelantado? ⏰",
      "Mucho aula virtual y poco apuntar en la libreta, ¿no? 📝",
      "¿Estás buscando los apuntes? Están en el curso 😄",
      "Si suena el timbre, corre, ¿eh? 🔔",
      "¿Otra vez? Esto ya es amistad 🤝",
      "Has recargado la página, ¿eh? Te he pillado 👀",
      "¿No tenías que estar haciendo un ejercicio? 📚",
      "Me alegra verte… pero mira también la pizarra 😅",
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
      "¿Has vuelto por los retos? 😎",
      "¿No estabas durmiendo la siesta? 😴",
      "¿Ya has terminado los deberes o me estás usando de excusa? 😏",
      "¿Otra vez tú? Me alegra verte 😄",
      "¿Estudiando por la tarde? Eso me gusta 👏",
      "¿Te has escapado del sofá? 🛋️",
      "¿Y el entrenamiento? ¿Hoy no tocaba? ⚽",
      "Mira quién ha vuelto 😎",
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
      "¿Te has desvelado? Respira y a la cama 🌙",
      "¿Ultimando cosas para mañana? Muy bien, pero no te acuestes tarde 😉",
      "¿Otra vez tú? Ni de noche me dejas descansar 😂",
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
      "Un día libre y tú aquí. Respeto 🫡",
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
      "¿Otra vez tú? Disfruta de la tarde, ¿eh? ☀️",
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
      "¿Te has desvelado? Respira y a la cama 🌙",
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
      "¿Otra vez? Me caes bien, pero ve a dormir 😄"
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
    { t: "En una de mis clases estamos ayudando a Aitana, una clienta, a abrir su tienda. 🛍️ En su Insta cuenta todo lo que aprendemos, para que no caigas en las trampas del comercio 😉",
      resp: [
        { txt: "¿Cuál es su cuenta?", dice: "Es @aitanadesdecero. Échale un ojo antes de las próximas rebajas 😉", link: "https://www.instagram.com/aitanadesdecero/", linkTxt: "Ver su Instagram" },
        { txt: "Ya la sigo 😎", dice: "¡Crack! Así no te engañan en las rebajas 😎" }] }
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
    "Si es algo de clase, mejor lo vemos en persona en la próxima clase: es mucho más rápido y fácil 😊 Si es urgente, escríbeme y te contesto en cuanto pueda.",
    "¿Es una duda de clase? Guárdala para la próxima clase y la vemos juntos en persona, en un minuto 🙂 Si es algo urgente, adelante.",
    "Antes de escribir: lo de clase se resuelve mucho mejor en persona, en la próxima clase. Si no puede esperar, escríbeme y te leo cuando pueda 💬",
    "Si es de clase, te lo explico en persona la próxima vez que nos veamos, que es mucho más rápido 😉 Si es urgente, escríbeme.",
    "Claro. Si es una duda de clase, en persona te la resuelvo en un momento en la próxima clase. Si es urgente, escríbeme 🙂",
    "Vale. Una cosa: lo de clase se explica mucho mejor en persona. Si no puede esperar, escríbeme y te contesto en cuanto pueda 💬",
    "Por supuesto. Si es de clase, apúntatelo y me lo preguntas en la próxima: es más rápido. Si es urgente, adelante ✉️",
    "Sin problema. Si es algo del temario, en clase lo vemos con ejemplos y mucho más rápido. Si es urgente, escríbeme 🙂",
    "Claro que sí. Lo de clase, mejor en persona en la próxima clase. Lo urgente, por mensaje 💬",
    "Vale 🙂 Si es de clase, en la próxima te lo explico en dos minutos. Si es otra cosa urgente, escríbeme."
  ],
  antesDeEscribirNoche: "Ten en cuenta que te contestaré en horario de clase 🌙",
  mejorEnClase: "¡Genial! Me lo comentas en la próxima clase y lo vemos juntos 😊",
  mejorEnClaseVarias: [
    "¡Genial! Me lo comentas en la próxima clase y lo vemos juntos en un momento 😊",
    "Perfecto. En la próxima clase, en persona, lo resolvemos rapidísimo 🙌",
    "Hecho. Apúntatelo para que no se te olvide y me lo preguntas en clase 📝",
    "¡Bien! En clase lo vemos en dos minutos 😊",
    "Perfecto. Tráelo apuntado y lo vemos en la próxima clase 📝",
    "Genial. Así te lo explico con ejemplos 🙌",
    "Muy bien. En la próxima clase me lo recuerdas, ¿vale? 😉",
    "Perfecto 👍 En persona es mucho más fácil."
  ],
  quieroOtraVez: ["Oye, al final sí quiero escribirte", "Quiero escribirte", "Mejor te escribo 😅"],
  cambioOpinion: [
    "¿Has cambiado de opinión? Sin problema 😄 Si es urgente, escríbeme y te contesto en cuanto pueda.",
    "Vale, vale 😉 Si no puede esperar a la próxima clase, escríbeme.",
    "¿Al final sí? Tranquilo. Escríbeme y te leo en cuanto pueda 💬"
  ],
  otraVezEscribir: [
    "¿Otra vez? Recuerda: si es de clase, en persona en la próxima clase es mucho más rápido 🙂 Si es urgente, escríbeme.",
    "Claro. Si es algo de clase, lo vemos juntos en la próxima. Si es urgente, adelante 💬",
    "¿Otra cosa? Lo de clase, en persona; lo urgente, por mensaje 😉",
    "Sin problema 🙂 Ya sabes: si es de clase, mejor en la próxima clase. Si es urgente, escríbeme.",
    "Vale, otra vez 😄 Si puede esperar a clase, mejor en persona. Si no, escríbeme.",
    "Claro. Te recuerdo: en clase te lo resuelvo más rápido. Si es urgente, adelante ✉️"
  ],
  respuestasDuda: { clase: "Vale, en la próxima clase 👍", escribir: "Es urgente, te escribo" },
  abroMensajes: [
    "Vale. Abre mis mensajes y busca «Alberto Sánchez Cabanillas» 👇 Te contestaré en cuanto pueda (este Alberto de aquí no lee los mensajes 😉).",
    "Perfecto. Busca «Alberto Sánchez Cabanillas» en los mensajes 👇 Te contestaré en cuanto pueda (este Alberto no lee mensajes 😉).",
    "Venga. En mensajes, busca «Alberto Sánchez Cabanillas» 👇 Te leo en cuanto pueda (por aquí no me llegan 😉).",
    "Claro. Pulsa abajo y busca «Alberto Sánchez Cabanillas» 👇 Te contesto en cuanto pueda (este Alberto virtual no lee mensajes 😉)."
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
    final: "Mejor, ¿verdad? Paso a paso. Y si quieres, lo hablamos en clase 🙂"
  }
};

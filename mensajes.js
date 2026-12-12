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
    { t: "Lunes. Empezamos de a poquitos y ya está 🙂" }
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
    { t: "Semana de exámenes. Si un día los nervios aprietan, respira conmigo un momento.", acciones: [{ txt: "Respirar", accion: "respira" }] },
    { t: "Vamos a por el examen 💪 Lo que has trabajado está ahí, aunque los nervios digan lo contrario." }
  ],
  informes: [          // los días siguientes a la junta de evaluación
    { t: "Revisa tu informe aquí debajo para ver cómo vamos. Si aún no está, estará al caer. Si quieres que te aclare algo, pregúntamelo en clase y lo vemos juntos." },
    { t: "Recuerda que las notas dicen dónde estás hoy, no dónde puedes llegar." }
  ],
  finTrimestre: {      // los últimos 2-3 días antes de unas vacaciones
    navidad:   [{ t: "Últimos días antes de Navidad. Gracias por el esfuerzo de este trimestre, de verdad. Disfruta, que te lo has ganado 🎄❤️" }],
    primavera: [{ t: "Últimos días antes de las vacaciones de primavera. Gracias por el esfuerzo, de verdad. A recargar pilas 🌸" }],
    verano:    [{ t: "Últimos días de curso. Gracias por todo el esfuerzo de este año, de verdad. ¡Feliz verano! ☀️❤️" }]
  },
  vacaciones: {
    navidad:   [{ t: "Estamos de vacaciones. Desconecta, disfruta y come turrón por los dos 🎄" }],
    primavera: [{ t: "Estamos de vacaciones de primavera. Desconecta, que te lo has ganado 🌸" }],
    verano:    [{ t: "¡Vacaciones de verano! Desconecta, disfruta y nos vemos en septiembre ☀️" }],
    otras:     [{ t: "Hoy no hay clase. Desconecta, que también es parte del trabajo 😉" }]
  },
  practicas: [         // las semanas antes de las prácticas (medio y superior)
    { n: ["medio", "superior"], t: "¡Madre mía, ya no queda nada para las prácticas! Mantra para siempre: todos fuimos nuevos. Nadie espera que lo sepas todo, solo que tengas ganas." },
    { n: ["medio", "superior"], t: "Se acercan las prácticas. Truquillo: solo hay una oportunidad de causar una primera impresión. Llega un poquito antes, sonríe y pregunta sin miedo." },
    { n: ["medio", "superior"], t: "Vienen las prácticas. Apunta lo que te explican: además de ayudarte, da muy buena imagen 📝" }
  ],

  /* ---------- Navidad (magia + logística, apto para todas las edades) ---------- */
  navidad: [
    { t: "Esta mañana me han adelantado 85 furgonetas de reparto… Yo creo que no eran todas de paquetería. Los renos están haciendo horas extra 🦌✨" },
    { t: "Anoche los elfos me reorganizaron el almacén de casa por colores. Precioso… pero no encuentro las llaves 🧝" },
    { t: "Los Reyes Magos llevan siglos haciendo la logística más difícil del mundo: todas las casas en una noche y sin GPS 👑🐪" },
    { t: "Papá Noel tiene el mejor control de stock del planeta: sabe exactamente qué regalo va a cada casa 🎅📦" }
  ],

  /* ---------- Fechas comerciales (curiosidad de temporada) ---------- */
  comerciales: {
    rebajasInvierno: [{ t: "Empiezan las rebajas. ¿Sabías que muchas tiendas cambian el escaparate de noche, para que por la mañana parezca otra? 🛍️" }],
    sanValentin:     [{ t: "Se acerca San Valentín: fíjate en cuántos escaparates se vuelven rojos de golpe. Eso también es planificación ❤️" }],
    diaLibro:        [{ t: "Día del Libro: las librerías sacan las mesas a la calle porque lo que se ve, se vende 📚" }],
    rebajasVerano:   [{ t: "Rebajas de verano. Truco de profesional: los carteles de descuento se colocan para que los veas antes que la prenda 😉" }],
    vueltaCole:      [{ t: "Vuelta al cole: las tiendas preparan esta campaña desde primavera. La logística siempre va meses por delante 🎒" }],
    halloween:       [{ t: "Halloween: en pocas semanas, los lineales pasan de la vuelta al cole a las calabazas. Y luego… turrones 🎃" }],
    blackFriday:     [{ t: "Black Friday: algunos almacenes multiplican sus pedidos varias veces en un solo día. Imagínate el picking 📦⚡" }]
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
  // retos tipo test: o = opciones, c = la correcta (empieza en 0), r = explicación corta
  retos: [
    { t: "Reto 🎯 ¿Qué significa FIFO en un almacén?", o: ["Lo primero que entra, primero sale", "Lo último que entra, primero sale", "Lo más caro sale antes"], c: 0, r: "First In, First Out: así no se queda nada caducado 📦" },
    { t: "Reto 🎯 En el súper, ¿por qué lo más caro suele estar a la altura de los ojos?", o: ["Porque es donde más se mira", "Porque pesa menos", "Por orden alfabético"], c: 0, r: "Es la zona del lineal que más vende 👀" },
    { t: "Reto 🎯 ¿Qué es el picking?", o: ["Preparar pedidos cogiendo cada producto", "Hacer inventario", "Colocar el escaparate"], c: 0, r: "Recoger de su ubicación lo que lleva cada pedido 🛒" },
    { t: "Reto 🎯 ¿Qué es el PVP?", o: ["El precio que pagas en caja", "El precio al que compra la tienda", "Un tipo de descuento"], c: 0, r: "Precio de Venta al Público 🏷️" },
    { t: "Reto 🎯 Si algo costaba 50 € y ahora 40 €, ¿qué descuento tiene?", o: ["10 %", "20 %", "25 %"], c: 1, r: "Bajan 10 € de 50 €: 10 ÷ 50 = 20 % 🧮" },
    { t: "Reto 🎯 ¿Para qué sirve el stock de seguridad?", o: ["Para no quedarte sin producto si algo se retrasa", "Para guardar lo que no se vende", "Para las devoluciones"], c: 0, r: "Es el colchón por si la demanda sube o el proveedor se retrasa 🛟" }
  ],
  invitaReto: ["¿Jugamos a un reto rápido? 🎯", "Oye, ¿te atreves con un reto de comercio? 😏", "Te propongo algo: un reto de 10 segundos. ¿Vamos? ⏱️"],
  quieroReto: ["¿Jugamos a un reto? 🎯", "Ponme un reto 😏", "¿Me retas a algo? 🎯"],
  acierto: ["¡Correcto! 🎉", "¡Toma ya! 🙌", "¡Eso es! Crack 😎"],
  gracias: ["¡Gracias, Alberto! 🙌", "¡Vale, gracias! 😊"],
  deNada: ["¡A ti! Que tengas un buen día 😊", "Para eso estoy. ¡Nos vemos en clase! 👋"],
  vamosRespirar: ["Claro. Vamos a hacerlo juntos, sigue el círculo 🌬️", "Muy buena idea. Despacito, conmigo 🌬️"],
  aitana: [
    { t: "En una de mis clases estamos ayudando a Aitana, una clienta, a abrir su tienda. 🛍️ En su Insta cuenta todo lo que aprendemos, para que no caigas en las trampas del comercio 😉",
      resp: [
        { txt: "¿Cuál es su cuenta?", dice: "Es @aitanadesdecero. Échale un ojo antes de las próximas rebajas 😉", link: "https://www.instagram.com/aitanadesdecero/", linkTxt: "Ver su Instagram" },
        { txt: "Ya la sigo 😎", dice: "¡Crack! Así no te la cuelan en las rebajas 😎" }] }
  ],
  /* respuestas del alumno a «¿Cómo vas hoy?» */
  comoTxt: { bien: "Bien 😊", regular: "Regular 😐", mal: "Uf, mal 😓" },
  // a los 3 intercambios Alberto cierra la charla (el alumno puede seguir usando «Acciones»)
  cierre: [
    "Bueno, hasta aquí la charla de hoy. ¡A trabajar! 💪",
    "Venga, que ya está bien de charla 😄 ¡Manos a la obra!",
    "Me encanta hablar contigo, pero toca currar. ¡Ánimo! 🚀"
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
    "¿Es algo que me puedes preguntar mañana en clase? Seguro que en persona es más fácil y rápido 😊",
    "Antes de escribirme: si es una duda de clase, mañana la vemos juntos en un minuto. Si no puede esperar, adelante 🙂",
    "¡Claro que sí! Solo una cosa: si es algo cortito, en clase lo resolvemos al momento. Si es importante, escríbeme sin problema 💬",
    "Te leo encantado. Y si puede esperar a mañana, en clase te lo explico mejor y con ejemplos 😉"
  ],
  antesDeEscribirNoche: "Te contestaré mañana en horario de clase 🌙",
  mejorEnClase: "¡Genial! Te espero en clase y lo vemos juntos 😊",
  mejorEnClaseVarias: ["¡Genial! Te espero en clase y lo vemos juntos 😊", "¡Perfecto! Mañana lo vemos en un momento 🙌", "Hecho. Apúntatelo para no olvidarlo y lo vemos en clase 📝"],
  quieroOtraVez: ["Oye, al final sí quiero escribirte", "Quiero escribirte", "Mejor te escribo 😅"],
  cambioOpinion: ["¡Anda! ¿Has cambiado de opinión? 😄 Sin problema, escríbeme y te leo.", "Jajaja, vale, vale. Si no puede esperar a clase, adelante 😉", "¿Al final sí? Tranquilo, para eso estoy. Escríbeme 💬"],
  otraVezEscribir: ["¿Otra vez por aquí? Dime, que te leo 🙂", "Claro. Si es algo cortito, recuerda que en clase lo vemos al momento. Si no, adelante 💬"],
  respuestasDuda: { clase: "Mejor en clase 👍", escribir: "Es importante, escribo ya" },
  abroMensajes: "¡Vale! Aquí tienes mis mensajes. Te leo 👇",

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

/* Dualito · frases. Tono: adulto, literal, 3-8 palabras, sin exclamaciones ni diminutivos.
   La ironía, si la hay, es solo sobre sí mismo. Dualito es un programa con guion. */
(function () {
  function sd(a) { return a.replace(/\s+/g, " ").trim(); }
  function dia(d) { return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); }
  function pick(l, seed) { return l[Math.abs(seed) % l.length]; }
  function D(s) { var p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function cuartoViernesNov(y) { var d = new Date(y, 10, 1), v = 0; while (true) { if (d.getDay() === 5 && ++v === 4) return d; d.setDate(d.getDate() + 1); } }

  // {n} = nombre. Si no hay nombre se quita «, {n}».
  var FRANJA = {
    manana: ["Buenos días, {n}. Turno abierto.", "Buenos días. Turno abierto.", "Buenos días, {n}. Arranco lento.", "Buenos días. Hoy toca repasar."],
    tarde: ["Buenas tardes, {n}. Turno en marcha.", "Buenas tardes. Sigo en el turno.", "Buenas tardes, {n}. Retomamos.", "Buenas tardes. Caja abierta, stock contado."],
    noche: ["Buenas noches, {n}. Turno de noche.", "Buenas noches. Turno largo, el mío.", "Buenas noches, {n}. Sigo despierto.", "Buenas noches. Aquí sigo, de guardia."]
  };
  var DOW = {
    1: ["Lunes. Arranco más lento que tú.", "Lunes, {n}. Turno nuevo.", "Lunes. Stock recontado, ganas pendientes."],
    2: ["Martes, {n}. Turno en marcha.", "Martes. Todo en su sitio."],
    3: ["Miércoles, {n}. Mitad de semana.", "Miércoles. Ni arriba ni abajo."],
    4: ["Jueves, {n}. Casi llegamos.", "Jueves. El viernes se acerca."],
    5: ["Viernes, {n}. Último turno semanal.", "Viernes. Reviso el stock antes."],
    6: ["Sábado. Yo sigo de turno.", "Sábado, {n}. Poco movimiento."],
    0: ["Domingo. Tienda cerrada, yo no.", "Domingo, {n}. Turno tranquilo."]
  };
  var TEMP = {
    navidad: ["Navidad, {n}. Mucho pedido, poco hueco.", "Campaña de Navidad. Stock bajo vigilancia.", "Navidad. Cuento cajas, no regalos."],
    reyes: ["Reyes, {n}. Mañana, devoluciones.", "Víspera de Reyes. Turno largo.", "Reyes. Después vienen las rebajas."],
    rebajas: ["Rebajas, {n}. Las etiquetas cambian.", "Temporada de rebajas. Reetiquetando pasillo.", "Rebajas. Más rotación, menos huecos."],
    blackFriday: ["Black Friday, {n}. Stock en tensión.", "Black Friday. Pedidos subiendo, cajas también.", "Semana de Black Friday. Turno intenso."],
    vuelta: ["Vuelta de vacaciones, {n}. Retomo el guion.", "Se vuelve al turno. Yo también.", "Vuelta al trabajo. Reviso mi guion."]
  };
  var ESPECIAL = ["Soy un programa, no una IA.", "Sigo un guion, no improviso.", "Programa con guion. Eso soy."];

  function franja(h) { return h < 6 ? "noche" : h < 14 ? "manana" : h < 21 ? "tarde" : "noche"; }

  function temporada(hoy) {
    var y = hoy.getFullYear(), m = hoy.getMonth() + 1, d = hoy.getDate(), C = window.CALENDARIO;
    var bf = cuartoViernesNov(y), t = dia(hoy), tb = dia(bf);
    if (t >= tb - 3 && t <= tb + 3) return "blackFriday";
    if ((m === 1 && d >= 5 && d <= 6)) return "reyes";
    if (m === 1 && d >= 7) return "rebajas";
    if ((m === 7 && d <= 31) || (m === 6 && d >= 20)) return "rebajas";
    if ((m === 12 && d >= 15) || (m === 1 && d <= 4)) return "navidad";
    if (C && C.vacaciones) {
      var v = C.vacaciones.filter(function (x) { var n = t - dia(D(x.hasta)); return x.nombre !== "verano" && n >= 1 && n <= 3; })[0];
      if (v) return "vuelta";
      if (C.inicioCurso) { var n2 = t - dia(D(C.inicioCurso)); if (n2 >= 0 && n2 <= 2) return "vuelta"; }
    }
    return null;
  }

  function rellena(t, nombre) {
    var f = nombre ? t.replace("{n}", nombre) : t.replace(/,?\s*\{n\}/, "");
    f = sd(f);
    if (f.split(" ").length > 8) f = sd(t.replace(/,?\s*\{n\}/, ""));
    return f;
  }

  var F = {
    /* saludo(nivel, hoy, hora, nombre): hoy = Date, hora = 0-24 (puede ser decimal) */
    saludo: function (nivel, hoy, hora, nombre) {
      hoy = hoy || new Date();
      if (hora == null) hora = hoy.getHours();
      nombre = (nombre || "").trim().split(" ")[0];
      var seed = dia(hoy) * 7 + Math.floor(hora) + (nivel ? nivel.length : 0);
      var temp = temporada(hoy), pool;
      var r = seed % 6;
      if (temp && r < 4) pool = TEMP[temp];
      else if (r === 4) pool = DOW[hoy.getDay()];
      else if (r === 5) pool = temp ? TEMP[temp] : ESPECIAL;
      else pool = FRANJA[franja(hora)];
      return rellena(pick(pool, seed), nombre);
    },
    _temporada: temporada,
    _saludos: function () {
      var out = [], k;
      for (k in FRANJA) out = out.concat(FRANJA[k]);
      for (k in DOW) out = out.concat(DOW[k]);
      for (k in TEMP) out = out.concat(TEMP[k]);
      return out.concat(ESPECIAL);
    },
    bienvenida: ["Soy un programa. Sigo un guion.", "Soy Dualito. No soy IA, sigo un guion.", "Programa con guion. Sin IA, sin trucos.", "Empiezo el turno. Tú me enseñas.", "Hoy trabajamos juntos. Yo, con guion.", "Soy Dualito. Tú sabes más que yo."],
    dormir: ["Sin tu ficha, nadie me enciende.", "Cierro turno. Guarda tu ficha.", "Apago el turno. Copia la ficha.", "Fin de turno. La ficha me despierta.", "Me apago. La ficha es la llave.", "Turno cerrado. Ficha a mano, por favor."],
    despertar: ["Turno nuevo. Arranco con calma.", "Enciendo sistemas. Un momento.", "Ficha recibida. Retomo el turno.", "Despierto con la memoria justa.", "Vuelvo al turno. Cuéntame qué hicimos.", "Sistema encendido. Falta cargar recuerdos."],
    olvido: ["Se me ha ido un concepto.", "Perdí un dato. Ayúdame a recuperarlo.", "Mi memoria falla. Necesito tu ayuda.", "Se me ha borrado un apartado.", "Hay un hueco en mi guion.", "Ese concepto no lo encuentro."],
    ayuda: ["Con tu ayuda, lo recupero.", "Tú lo sabes mejor que yo.", "Dime cómo iba. Yo lo anoto.", "Necesito que me lo expliques.", "Adelante. Yo sigo tus pasos.", "Recuerdo recuperado. Gracias por el turno."],
    fallo: ["Casi, mira la respuesta marcada.", "Casi, mira esta opción.", "Casi. Mira con calma la correcta.", "Casi, mira dónde cambia.", "Casi, mira la pista otra vez.", "Casi, mira. Puedes intentarlo de nuevo."],
    acierto: ["Eso encaja. Queda anotado.", "Correcto. Lo apunto en la libreta.", "Así es. Sigo con el turno.", "Confirmado. Tú lo tenías claro.", "Respuesta válida. Registrada.", "Eso es. Yo no lo sabía."],
    tope: ["Llego al tope de energía.", "Hoy no doy para más.", "Energía mínima. Mejor cerrar turno.", "Mi batería pide parar.", "Voy justo de energía.", "Un turno más y me apago."],
    sinRespuesta: ["Eso lo sabe tu profe.", "Eso no está en mi guion.", "No tengo esa respuesta. Pregunta al profe.", "Fuera de mi guion. Escribe al profe.", "Ahí no llego. Tu profe sí.", "Sin dato. Mejor preguntarle al profe."]
  };
  window.DualitoFrases = F;
})();

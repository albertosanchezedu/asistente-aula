/* Asistente del aula · lógica
   Elige qué dice Alberto según el nivel, la fecha, la hora y algo de azar. */
(function () {
  var q = new URLSearchParams(location.search);
  var ruta = (location.pathname.match(/\/(basica|medio|superior)\/?$/) || [])[1];
  var NIVEL = (q.get("nivel") || ruta || "todos").toLowerCase();
  var M = window.MENSAJES, C = window.CALENDARIO;
  var URL_MENSAJES = "https://aulavirtual33.educa.madrid.org/ies.luisbraille.coslada/message/index.php";
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- fecha y hora (se pueden forzar para probar) ---------- */
  var ahora = new Date();
  if (q.get("fecha")) { var p = q.get("fecha").split("-"); ahora = new Date(+p[0], +p[1] - 1, +p[2], ahora.getHours(), ahora.getMinutes()); }
  if (q.get("hora") !== null) ahora.setHours(+q.get("hora"), q.get("min") ? +q.get("min") : 0);
  var hoy = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate());
  var H = ahora.getHours() + ahora.getMinutes() / 60, dow = hoy.getDay(); // 0 domingo

  function D(s) { var p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function dias(a, b) { return Math.round((b - a) / 864e5); }           // b - a en días
  function entre(d, a, b) { return d >= D(a) && d <= D(b); }
  function paraMi(m) { var n = m.n || "todos"; if (n === "todos" || NIVEL === "todos") return true; return [].concat(n).indexOf(NIVEL) >= 0; }
  function filtra(l) { return (l || []).filter(paraMi); }
  var _usadas = {}, postFin = 0, vecesAccion = {};
  function azarSinRepetir(l) {    // no repite hasta haber usado todas
    var k = l[0], u = _usadas[k] = _usadas[k] || [], libres = l.filter(function (x) { return u.indexOf(x) < 0; });
    if (!libres.length) { u.length = 0; libres = l.slice(); }
    var x = libres[Math.floor(Math.random() * libres.length)]; u.push(x); return x;
  }
  function azar(l) { return l[Math.floor(Math.random() * l.length)]; }

  /* ---------- nombre y saludo según la hora ---------- */
  var nombre = (q.get("n") || "").trim();
  if (!nombre || nombre.indexOf("{") >= 0 || nombre.length > 40) nombre = ""; else nombre = nombre.split(" ")[0];
  var saludo = H < 6 ? "Buenas noches" : H < 14 ? "Buenos días" : H < 21 ? "Buenas tardes" : "Buenas noches";
  saludo = nombre ? saludo + ", " + nombre + " 👋" : "¡" + saludo + "! 👋";

  /* ---------- qué momento del curso es ---------- */
  var NV = C.porNivel[NIVEL === "basica" ? "gb" : "gmgs"];
  var vac = (C.vacaciones || []).filter(function (v) { return entre(hoy, v.desde, v.hasta); })[0];
  var festivo = (C.festivos || []).some(function (f) { return dias(D(f), hoy) === 0; });
  // día lectivo: de lunes a viernes, dentro del curso, sin festivos ni vacaciones
  function lectivo(d) {
    var w = d.getDay(); if (w === 0 || w === 6) return false;
    if (d < D(C.inicioCurso) || d > D(C.finClases)) return false;
    if ((C.festivos || []).some(function (f) { return dias(D(f), d) === 0; })) return false;
    return !(C.vacaciones || []).some(function (v) { return entre(d, v.desde, v.hasta); });
  }
  function lectivoAnterior(d) { var x = new Date(d); for (var k = 0; k < 40; k++) { x.setDate(x.getDate() - 1); if (lectivo(x)) return x; } return null; }
  var candidatos = [];   // [lista de mensajes, peso]
  function add(l, peso) { l = filtra(l); if (l.length) candidatos.push([l, peso]); }
  function cerca(fecha, antes, despues) { var x = dias(hoy, D(fecha)); return x <= antes && x >= -despues; }  // x días antes / después

  if (vac) add(M.vacaciones[vac.nombre] || M.vacaciones.otras, 6);
  else if (festivo) add(M.vacaciones.otras, 6);
  else {
    var dInicio = dias(D(C.inicioCurso), hoy);
    if (dInicio >= 0 && dInicio <= 3) add(M.primerDia, 8);
    // vuelta de vacaciones (los primeros días)
    (C.vacaciones || []).forEach(function (v) { var x = dias(D(v.hasta), hoy); if (x >= 1 && x <= 3 && v.nombre !== "verano") add(M.vuelta, 9); });
    // últimos días antes de vacaciones
    (C.vacaciones || []).forEach(function (v) { var x = dias(hoy, D(v.desde)); if (x >= 1 && x <= (v.nombre === "febrero" ? 2 : 3)) add((M.finTrimestre[v.nombre] || []), 10); });
    // evaluaciones: la semana antes de la primera junta y los días después de la última (notas al caer)
    (NV.evaluaciones || []).forEach(function (e) {
      var a1 = dias(hoy, D(e.juntas[0])); if (!e.final && a1 >= 1 && a1 <= 7) add(M.antesEvaluacion, 9);
      var tJ = dias(D(e.juntas[e.juntas.length - 1]), hoy); if (tJ >= 1 && tJ <= 6) add(M.informes, 10);
    });
    // exámenes de junio (ordinaria y extraordinaria)
    (NV.examenes || []).forEach(function (x) {
      var aEx = dias(hoy, D(x.desde));
      if (!x.extra && aEx >= 1 && aEx <= 7) add(M.antesEvaluacion, 9);
      if (entre(hoy, x.desde, x.hasta)) add(x.extra ? M.extraordinaria : M.examenes, 10);
    });
    // prácticas (FFE): las 3 semanas antes y la semana en que empiezan
    (NV.ffe || []).forEach(function (f) { var x = dias(hoy, D(f)); if (x >= 1 && x <= 21) add(M.practicas, 6); if (x <= 0 && x >= -4) add(M.ffeSemana, 8); });
    // proyecto intermodular
    if (NV.proyecto) {
      if (cerca(NV.proyecto.inicio, 3, 3)) add(M.proyectoInicio, 8);
      (NV.proyecto.fin || []).forEach(function (f) { var x = dias(hoy, D(f)); if (x >= 1 && x <= 7) add(M.proyectoFin, 6); });
    }
  }

  // Navidad (1 dic – 6 ene)
  var mes = hoy.getMonth() + 1, dia = hoy.getDate();
  if ((mes === 12) || (mes === 1 && dia <= 6)) add(M.navidad, 4);
  // avisos de clase y exámenes de grupo: la víspera y el mismo día (tienen prioridad)
  var avisosHoy = [];
  (function () {
    var DSEM = ["el domingo", "el lunes", "el martes", "el miércoles", "el jueves", "el viernes", "el sábado"];
    var man = (function () { var x = new Date(hoy); for (var k = 0; k < 10; k++) { x.setDate(x.getDate() + 1); if (lectivo(x)) return x; } return null; })();
    function esHoy(s) { return dias(hoy, D(s)) === 0; }
    function esManana(s) { return man && dias(man, D(s)) === 0; }
    var cuando = man ? (dias(hoy, man) === 1 ? "mañana" : DSEM[man.getDay()]) : "mañana";
    function limpio(t) { return t.replace(/^\S+\s/, ""); }
    (C.examenesGrupo || []).forEach(function (e) {
      if (e.nivel !== NIVEL && NIVEL !== "todos") return;
      if (esHoy(e.fecha)) avisosHoy.push({ t: "Si eres de " + e.grupo + ", hoy tienes el examen de " + e.modulo + ". ¡Mucho ánimo, que lo has trabajado! 💪", tono: "apoyo" });
      else if (esManana(e.fecha)) avisosHoy.push({ t: "Si eres de " + e.grupo + ", recuerda que " + cuando + " tienes el examen de " + e.modulo + ". Un repasito y a descansar 💪", tono: "apoyo" });
    });
    (C.eventos || []).forEach(function (e) {
      if (e.nivel !== "todos" && e.nivel !== NIVEL && NIVEL !== "todos") return;
      var x = limpio(e.txt);
      if (esHoy(e.desde)) avisosHoy.push({ t: (e.hasta ? "Hoy empieza: " : "Recuerda, hoy: ") + x.charAt(0).toLowerCase() + x.slice(1) + " " + e.txt.split(" ")[0], tono: "info" });
      else if (esManana(e.desde)) avisosHoy.push({ t: "Que no se te olvide: " + cuando + ", " + x.charAt(0).toLowerCase() + x.slice(1) + " " + e.txt.split(" ")[0], tono: "info" });
    });
  })();

  // épocas comerciales del año (fechas aproximadas; las móviles se calculan)
  var com = M.comerciales, Y = hoy.getFullYear();
  function f(mm, dd) { return new Date(Y, mm - 1, dd); }
  function rango(a, b) { return hoy >= a && hoy <= b; }
  function mas(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function domingoPascua(y) { var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, g = Math.floor((8 * b + 13) / 25), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, mm = Math.floor((h + l - 7 * ((a + 11 * h + 19 * l) / 433 | 0) + 90) / 25), dd = (h + l - 7 * ((a + 11 * h + 19 * l) / 433 | 0) + 33 * mm + 19) % 32; return new Date(y, mm - 1, dd); }
  var bf = (function () { var d = f(11, 1), v = 0; while (true) { if (d.getDay() === 5 && ++v === 4) return d; d.setDate(d.getDate() + 1); } })();
  var martesCarnaval = mas(domingoPascua(Y), -47);
  var diaMadre = (function () { var d = f(5, 1); while (d.getDay() !== 0) d.setDate(d.getDate() + 1); return d; })();
  [
    [com.reyes, f(1, 1), f(1, 6), 4], [com.devoluciones, f(1, 7), f(1, 16), 3], [com.rebajasInvierno, f(1, 7), f(1, 31), 3], [com.cuestaEnero, f(1, 17), f(1, 31), 2],
    [com.carnaval, mas(martesCarnaval, -10), martesCarnaval, 3], [com.sanValentin, f(2, 7), f(2, 14), 3], [com.primavera, f(2, 20), f(3, 8), 2],
    [com.consumidor, f(3, 12), f(3, 15), 3], [com.diaPadre, f(3, 9), f(3, 19), 3], [com.diaMadre, mas(diaMadre, -8), diaMadre, 3], [com.diaLibro, f(4, 18), f(4, 23), 3],
    [com.medioAmbiente, f(6, 1), f(6, 5), 2], [com.rebajasVerano, f(6, 10), f(7, 31), 2], [com.vueltaCole, f(9, 1), f(9, 30), 2], [com.otono, f(10, 1), f(10, 15), 2],
    [com.halloween, f(10, 20), f(11, 1), 3], [com.singlesDay, f(11, 8), f(11, 11), 3], [com.campanaNavidad, f(11, 12), mas(bf, -4), 2],
    [com.blackFriday, mas(bf, -3), bf, 4], [com.cyberMonday, mas(bf, 1), mas(bf, 3), 4], [com.loteria, f(12, 14), f(12, 22), 3]
  ].forEach(function (x) { if (rango(x[1], x[2])) add(x[0], x[3]); });

  // día de la semana y hora
  var dl = { 1: M.lunes, 3: M.miercoles, 5: M.viernes, 6: M.sabado, 0: M.domingo }[dow];
  if (dl) add(dl, 3);
  if (H < 6) add(M.madrugada, 6);
  else if (H < 8) add(M.temprano, 3);
  else if (H >= 13.5 && H < 15) add(M.comida, 3);
  else if (H >= 16 && H < 21) add(M.tarde, 2);
  else if (H >= 22.5) add(M.noche, 5);

  // siempre disponibles (peso bajo)
  add(M.animo, 2); add(M.como, 1.5); add(M.aitana, 1);

  // racha de días seguidos (solo en este dispositivo)
  try {
    var hk = hoy.toISOString().slice(0, 10), r = JSON.parse(localStorage.getItem("asistenteRacha") || "{}");
    if (r.ult !== hk) { var ay = new Date(hoy); ay.setDate(ay.getDate() - 1); r.n = (r.ult === ay.toISOString().slice(0, 10)) ? (r.n || 1) + 1 : 1; r.ult = hk; localStorage.setItem("asistenteRacha", JSON.stringify(r)); }
    if (r.n >= 3) add([{ t: M.racha.replace("{n}", r.n) }], 2);
  } catch (e) {}

  /* ---------- elegir mensaje (al azar, según pesos, sin repetir seguido) ---------- */
  var ultimo = null;
  function elige() {
    var tot = candidatos.reduce(function (s, c) { return s + c[1]; }, 0), m;
    for (var k = 0; k < 6; k++) {
      var x = Math.random() * tot, i = 0;
      while (x > candidatos[i][1]) { x -= candidatos[i][1]; i++; }
      m = azar(candidatos[i][0]); if (m !== ultimo) break;
    }
    return (ultimo = m);
  }

  /* ---------- mensajes ---------- */
  var vp = document.getElementById("vp"), lista = document.getElementById("msgs");
  var repasando = false, rapido = false, cola = Promise.resolve(), anillo = document.getElementById("anillo");
  var FLECHA = '<svg viewBox="0 0 24 24"><path d="M7 17 17 7M8 7h9v9"/></svg>';
  lista.addEventListener("animationend", function (e) { if (e.animationName === "crece") abajo(); });
  function abajo() { if (repasando) return; vp.scrollTo({ top: vp.scrollHeight, behavior: reduce ? "auto" : "smooth" }); }
  function espera(ms) { return new Promise(function (r) { setTimeout(r, reduce ? 0 : ms); }); }
  function burbuja(texto, yo, enlace, enSitio) {
    var li = enSitio || document.createElement("li"); li.className = "msg" + (yo ? " yo" : "") + (enSitio ? " lleno" : ""); li.innerHTML = "";
    if (!yo && rapido && M.ordinal.some(function (o) { return texto.indexOf(o) === 0; })) {
      lista.querySelectorAll(".q-actual").forEach(function (x) { x.classList.remove("q-actual"); }); li.classList.add("q-actual");
    }
    var b = document.createElement("div"); b.className = "bubble" + (/@\w/.test(texto) ? " sel" : ""); b.textContent = texto; li.appendChild(b);
    var ordQ = !yo && M.ordinal.filter(function (o) { return texto.indexOf(o) === 0; })[0];
    if (ordQ) {   // pregunta del juego: «Primera pregunta» como etiqueta + la pregunta
      b.textContent = ""; var ojo = document.createElement("small"); ojo.className = "ojo"; ojo.textContent = ordQ.replace(/:$/, "");
      var dp = document.createElement("span"); dp.className = "dp"; dp.textContent = ": ";
      var qt = document.createElement("span"); qt.className = "qt"; qt.textContent = texto.slice(ordQ.length).trim();
      b.appendChild(ojo); b.appendChild(dp); b.appendChild(qt); b.classList.add("preg");
    }
    if (enlace) {
      var a = document.createElement("a"); a.className = "blink"; a.href = enlace.link;
      a.target = enlace.top ? "_top" : "_blank"; if (!enlace.top) a.rel = "noopener";
      a.innerHTML = "<span></span>" + FLECHA; a.firstChild.textContent = enlace.txt; li.appendChild(a);
    }
    if (!enSitio) lista.appendChild(li);
    while (lista.children.length > 30) lista.removeChild(lista.firstChild);
    if (!repasando) { reg.chat = (reg.chat || []).concat([[texto, yo ? 1 : 0, enlace || 0]]).slice(-30); guarda(); }
    abajo();
  }
  // Trocea un texto largo en mensajes cortos (por frases)
  function trozos(t) {
    t = t.replace(/(\d)\.(º|ª)/g, "$1\u2024$2");   // «2.º» no es final de frase
    var fr = t.match(/[^.!?…]+(?:[.!?…]+|$)(?:\s*[\u{1F300}-\u{1FAFF}☀-➿️‍]+)*/gu) || [t], out = [], cur = "";
    fr.forEach(function (f) { f = f.trim(); if (!f) return; if (cur && (cur + " " + f).length > 80) { out.push(cur); cur = f; } else cur = cur ? cur + " " + f : f; });
    if (cur) { if (out.length && cur.length < 22) out[out.length - 1] += " " + cur; else out.push(cur); }
    return out;
  }
  function alberto(texto, enlace) {
    var tr = trozos(texto);
    tr.forEach(function (t, i) {
      cola = cola.then(function () {
        var li = document.createElement("li"); li.className = "msg"; anillo.classList.add("habla");
        li.innerHTML = '<span class="typing" aria-hidden="true"><i></i><i></i><i></i></span>'; lista.appendChild(li); abajo();
        return espera(rapido ? 520 : Math.min(1500, 600 + t.length * 10)).then(function () {
          burbuja(t, false, i === tr.length - 1 ? enlace : null, li); return espera(rapido ? 180 : Math.min(2200, 650 + t.length * 18));   // tiempo para leer
        }).then(function () { anillo.classList.remove("habla"); });
      });
    });
    return cola;
  }

  /* ---------- conversación guiada: tocas una respuesta y se envía sola ---------- */
  var sug = document.getElementById("sug"), ph = document.getElementById("ph"), pie = document.getElementById("pie"), der = document.querySelector(".der");
  var pend = null, fin = false, ultimo = null;
  // el pie cambia con un fundido: lo que hay se va, entra lo nuevo
  var tP, tGlow;
  function cambiaPie(pinta, inmediato) {
    clearTimeout(tP); clearTimeout(tGlow);
    function hazlo() { sug.innerHTML = ""; ph.textContent = ""; pinta(); pie.classList.remove("cambia"); }
    if (inmediato || reduce) { hazlo(); return; }
    pie.classList.add("cambia"); tP = setTimeout(hazlo, 220);
  }
  function estado(txt, inmediato) { cambiaPie(function () { ph.textContent = txt || ""; pie.classList.toggle("vacio", !!txt); }, inmediato); }
  function ofrece(ops, alAparecer) {
    pend = ops; estado(rapido ? "" : "Dualito está escribiendo…");
    cola.then(function () {
      if (pend !== ops) return;
      cambiaPie(function () {
        pie.classList.remove("vacio");
        ops.forEach(function (o, i) {
          var b = document.createElement("button"); b.type = "button"; b.className = "op" + (o.letra ? " test" : "");
          b.style.animationDelay = (i * 0.07) + "s";
          if (o.letra) { b.innerHTML = '<b class="le"></b><span></span>'; b.firstChild.textContent = o.letra; b.lastChild.textContent = o.txt; }
          else b.textContent = o.txt;
          b.addEventListener("click", function () { if (pend === ops) { b.classList.add("pulsado"); envia(o); } }); sug.appendChild(b);
        });
        // si en 3 segundos no se ha pulsado nada, los botones brillan un poco (no durante el reto)
        if (!rapido) tGlow = setTimeout(function () { if (pend === ops) sug.querySelectorAll(".op").forEach(function (b, i) { b.style.animationDelay = (i * 0.25) + "s"; b.classList.add("llama"); }); }, 3000);
        if (rapido) requestAnimationFrame(ajustaJuego);
        if (alAparecer) alAparecer();
      });
    });
  }
  function envia(o) { pend = null; estado(rapido ? "" : "Dualito está escribiendo…"); burbuja(o.txt, true); cola = cola.then(function () { return espera(rapido ? 350 : 500); }); o.fn(); }
  function dice(txtYo, fn) { pend = null; burbuja(txtYo, true); cola = cola.then(function () { return espera(400); }); fn(); }  // mensaje del alumno desde «Acciones»
  function pregunta(t, ops) { ultimo = { t: t, ops: ops }; alberto(t); ofrece(ops); }        // Alberto pregunta y espera respuesta
  function termina(txt) { fin = true; pend = null; ultimo = null; if (txt) alberto(txt); cola.then(function () { estado("Hasta aquí la charla de hoy 👋"); }); }

  /* ---------- registro del día (reto: 2 intentos o 1 ganado) ---------- */
  // Para reiniciar a todos la charla y el reto del día: sube este número (no toca la racha).
  var REINICIO = 8;
  var clave = "asistenteReto-v" + REINICIO + "-" + NIVEL, hk = hoy.getFullYear() + "-" + (hoy.getMonth() + 1) + "-" + hoy.getDate(), reg = { d: hk, intentos: 0, ganado: false, vistas: [] };
  try { var g = JSON.parse(localStorage.getItem(clave) || "null"); if (g && g.d === hk && !q.get("reset")) reg = g; } catch (e) {}
  function guarda() { try { localStorage.setItem(clave, JSON.stringify(reg)); } catch (e) {} }
  /* racha de retos superados (días de clase seguidos; el fin de semana no la rompe) */
  var sub = document.getElementById("sub"), DIAS = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"], MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  function leeRacha() { try { return JSON.parse(localStorage.getItem("asistenteRacha3-" + NIVEL) || "null") || { n: 0 }; } catch (e) { return { n: 0 }; } }
  function sigueViva(r) {
    if (!r.ult) return false; if (dias(D(r.ult), hoy) === 0) return true;
    var p = lectivoAnterior(hoy); return !!p && dias(D(r.ult), p) === 0;   // superado el último día lectivo
  }
  function nRacha() { var r = leeRacha(); return sigueViva(r) ? r.n : 0; }
  function pintaSub(anima) {
    sub.textContent = DIAS[hoy.getDay()] + ", " + hoy.getDate() + " " + MESES[hoy.getMonth()];
  }
  function sumaRacha() {
    var r = leeRacha(), hoyS = hoy.getFullYear() + "-" + String(hoy.getMonth() + 1).padStart(2, "0") + "-" + String(hoy.getDate()).padStart(2, "0");
    if (r.ult === hoyS) return;
    r.n = sigueViva(r) ? r.n + 1 : 1; r.ult = hoyS;
    try { localStorage.setItem("asistenteRacha3-" + NIVEL, JSON.stringify(r)); } catch (e) {}
    pintaSub(true);
  }
  pintaSub(false);
  function hecho() { return reg.ganado || reg.intentos >= 2; }

  /* ---------- tras la respuesta del alumno: invitar al reto o cerrar ---------- */
  function despues() {
    if (fin) return;
    if (hecho()) { termina(azar(M.yaJugado)); return; }
    cola = cola.then(function () { return espera(700); });
    var lst = reg.dijoNo ? M.invitaTrasNo : reg.invitado ? M.invitaRetoOtraVez : M.invitaReto;
    reg.invitado = (reg.invitado || 0) + 1; guarda();
    pregunta(azar(lst), [{ txt: azar(["¡Vamos! 🔥", "¡Venga! 💪", "¡Acepto! 😎", "¡Dale! ⚡"]), fn: explica },
      { txt: azar(["Hoy no", "Ahora no", "Mejor luego"]), fn: rechaza }]);
  }
  function responde(texto, enlace) { alberto(texto, enlace); despues(); }

  /* ---------- Reto exprés: 3 preguntas en 30 segundos ---------- */
  var chatEl = document.querySelector(".chat"), seg2 = document.getElementById("seg2"), menu = document.getElementById("menu"), seg = document.getElementById("seg"), prog = document.getElementById("prog"), tbar = document.getElementById("tbar"), aviso = document.getElementById("aviso");
  var enJuego = false, tJ, fJ, n = 0, tanda = [];
  function azarSemilla(s) { return function () { s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function poolPreguntas() {
    var B = window.PREGUNTAS || {};
    var l = NIVEL === "basica" ? [B.general, B.basica] : NIVEL === "superior" ? [B.medio, B.superior] : [B.general, B.medio];
    return [].concat.apply([], l.map(function (x) { return x || []; }));
  }
  var POOL = null;
  function preguntasDelDia() {
    var P = poolPreguntas(), N = P.length, k = 0, x = new Date(D(C.inicioCurso));
    while (x < hoy) { if (lectivo(x)) k++; x.setDate(x.getDate() + 1); }      // nº de día lectivo del curso
    if (!lectivo(hoy)) k += 500 + hoy.getDate();                              // fines de semana y festivos: otra tanda
    var ini = k * 6, ciclo = Math.floor(ini / N), r = azarSemilla(ciclo * 7919 + (NIVEL === "basica" ? 1 : NIVEL === "medio" ? 2 : 3));
    var orden = P.map(function (p, i) { return i; });
    for (var i = N - 1; i > 0; i--) { var jx = Math.floor(r() * (i + 1)), t = orden[i]; orden[i] = orden[jx]; orden[jx] = t; }
    var out = []; for (var m = 0; m < 6; m++) out.push(orden[(ini + m) % N]);
    return out;
  }
  // si dice que no: Alberto insiste una vez; si vuelve a decir que no, lo deja… pero deja la puerta abierta
  function rechaza() {
    reg.dijoNo = true; guarda();
    pregunta(azar(M.insisteReto), [
      { txt: azar(M.aceptaTrasInsistir), fn: explica },
      { txt: azar(M.noOtraVez), fn: function () {
        alberto(azar(M.yaNoMolesto));
        ofrece([{ txt: azar(M.ultimaOportunidad), fn: explica }]);
      } }]);
  }
  // antes de empezar, Alberto explica las reglas y espera a que el alumno diga que está listo (sin reloj)
  function explica() {
    pregunta(azar(reg.intentos === 0 ? M.reglasReto : M.reglasRevancha), [
      { txt: azar(M.listoReto), fn: juego },
      { txt: azar(["Mejor luego", "Ahora no"]), fn: rechaza }]);
  }
  function juego() {
    reg.intentos++; guarda();
    var hoyP = preguntasDelDia(), r2 = Math.random;
    tanda = (reg.intentos === 1 ? hoyP.slice(0, 3) : hoyP.slice(3, 6)).map(function (i) {
      var p = (POOL = POOL || poolPreguntas())[i], ops = [p[1], p[2], p[3]].sort(function () { return r2() - .5; });
      return { t: p[0], o: ops, c: ops.indexOf(p[1]) };
    });
    n = 0; enJuego = true; rapido = true; ultimo = null;
    der.classList.add("juego"); chatEl.classList.add("juego"); menu.classList.remove("on"); menu.classList.add("jugando");
    seg.textContent = "30"; der.classList.remove("urge"); chatEl.style.setProperty("--tc", "#2fa36b");
    tbar.style.transition = "none"; tbar.style.transform = "scaleX(0)"; prog.style.transition = "none"; prog.style.strokeDashoffset = 163.4;
    void tbar.offsetWidth;
    tbar.style.transition = "transform .8s cubic-bezier(.22,.61,.36,1) .2s"; tbar.style.transform = "scaleX(1)";
    prog.style.transition = "stroke-dashoffset .8s cubic-bezier(.22,.61,.36,1) .45s, stroke .8s ease"; prog.style.strokeDashoffset = 0;
    siguientePregunta(true);
  }
  function siguientePregunta(primera) {
    var qq = tanda[n], letras = ["A", "B", "C", "D"];
    alberto(M.ordinal[n] + " " + qq.t);
    ofrece(qq.o.map(function (txt, i) { return { txt: txt, letra: letras[i], fn: function () { contesta(i === qq.c, qq); } }; }),
      primera ? arrancaReloj : null);
  }
  function movil() { return window.matchMedia("(max-width:620px)").matches; }
  function ajustaJuego() {     // en móvil la pregunta y las respuestas tienen que caber sin scroll
    if (!movil() || !enJuego) return;
    var pie = document.getElementById("pie"), fq = 17, fo = 14.5, h = 38;
    function pon() { der.style.setProperty("--fq", fq + "px"); der.style.setProperty("--fo", fo + "px"); der.style.setProperty("--ho", h + "px"); }
    function sobra() {
      var d = der.getBoundingClientRect(), p = pie.getBoundingClientRect();
      return vp.scrollHeight > vp.clientHeight + 1 || p.bottom > d.bottom + 1 || vp.clientHeight < 70;
    }
    pon();
    for (var k = 0; k < 24 && sobra(); k++) { fq = Math.max(12, fq - .5); fo = Math.max(11.5, fo - .25); h = Math.max(28, h - 1); pon(); }
  }
  window.addEventListener("resize", function () { requestAnimationFrame(ajustaJuego); });
  function arrancaReloj() {
    if (!enJuego) return;
    fJ = Date.now() + 30000;
    prog.style.transition = "";
    requestAnimationFrame(function () { tbar.style.transition = "transform 30s linear, background-color .8s ease"; tbar.style.transform = "scaleX(0)"; });
    (function tic() {
      var ms = Math.max(0, fJ - Date.now()), r = Math.ceil(ms / 1000), fr = ms / 30000;
      seg.textContent = r; seg2.textContent = r; der.classList.toggle("urge", r <= 5); chatEl.classList.toggle("urge", r <= 5);
      prog.style.strokeDashoffset = (163.4 * (1 - fr)).toFixed(1);
      chatEl.style.setProperty("--tc", fr > .6 ? "#2fa36b" : fr > .35 ? "#e9b72e" : fr > .17 ? "#ef8a3c" : "#d93a2b");
      if (r <= 0) { pierde("tiempo"); return; }
      tJ = setTimeout(tic, 100);
    })();
  }
  function para() { enJuego = false; clearTimeout(tJ); var w = getComputedStyle(tbar).transform; tbar.style.transition = "none"; tbar.style.transform = w; }
  function anilloHace(c) { anillo.classList.remove("bien", "mal", "gana"); void anillo.offsetWidth; anillo.classList.add(c); }
  function contesta(ok, qq) {
    if (!enJuego) return;
    if (!ok) { pierde("fallo", qq); return; }
    anilloHace("bien"); n++;
    der.classList.remove("ok"); void der.offsetWidth; der.classList.add("ok"); setTimeout(function () { der.classList.remove("ok"); }, 600);
    if (n >= 3) { gana(); return; }
    if (!movil()) alberto(azar(M.aciertoCorto));
    siguientePregunta(false);
  }
  function salJuego() {
    rapido = false; der.classList.remove("urge");
    setTimeout(function () {
      menu.classList.add("saliendo"); menu.classList.remove("jugando"); der.classList.remove("juego"); chatEl.classList.remove("juego");
      setTimeout(function () { menu.classList.remove("saliendo"); }, 1000);
    }, 900);
  }
  function destello(tipo, txt) {
    aviso.textContent = txt; der.classList.remove("rojo", "oro"); void der.offsetWidth; der.classList.add(tipo);
    setTimeout(function () { der.classList.remove(tipo); }, 1800);
  }
  function pierde(motivo, qq) {
    para(); pend = null; estado(""); anilloHace("mal");
    destello("rojo", motivo === "tiempo" ? "⏱️ ¡Tiempo!" : "✖ ¡Fallaste!");
    cola = cola.then(function () { return espera(1500); });
    salJuego();
    alberto(motivo === "tiempo" ? M.tiempoReto : M.fallaReto.replace("{c}", qq.o[qq.c]));
    if (reg.intentos < 2) pregunta(M.otraVezReto.replace("{n}", 2 - reg.intentos), [{ txt: azar(["¡Revancha! 🔥", "¡Otra vez! 💪", "¡Va, la última! ⚡"]), fn: explica }, { txt: "Mejor lo dejo", fn: function () { termina(azar(M.finDia)); } }]);
    else termina(azar(M.finDia));
  }
  function gana() {
    para(); pend = null; estado(""); reg.ganado = true; guarda(); setTimeout(sumaRacha, 1200);
    anilloHace("gana"); destello("oro", "🏆 ¡3 de 3!"); premio();
    cola = cola.then(function () { return espera(1600); });
    salJuego();
    alberto(M.ganaReto); termina(azar(M.finDia));
  }
  var PREMIOS = (function () {
    var m = hoy.getMonth() + 1, d = hoy.getDate();
    if (m === 12 || (m === 1 && d <= 6)) return ["🎁", "🦌", "🎄", "⭐", "❄️"];
    if (m === 1 || m === 7) return ["🏷️", "🛍️", "💸", "🏷️"];
    if (m === 10 && d >= 20) return ["🎃", "🍬", "👻", "🍂"];
    if (m === 11) return ["🏷️", "🛒", "📦", "⚡"];
    if (m >= 6 && m <= 8) return ["🏖️", "✈️", "🕶️", "☀️"];
    if (m === 2 && d <= 14) return ["💝", "🌹", "🎁"];
    if (m >= 3 && m <= 5) return ["🌸", "🌼", "🛍️"];
    return ["🎉", "⭐", "✨", "🛍️"];
  })();
  function premio() {
    if (reduce) return;
    var capa = document.createElement("div"); capa.className = "lluvia"; document.querySelector(".chat").appendChild(capa);
    for (var k = 0; k < 40; k++) {
      var s = document.createElement("span"); s.textContent = azar(PREMIOS);
      s.style.left = (Math.random() * 100) + "%"; s.style.fontSize = (16 + Math.random() * 20) + "px";
      s.style.animationDuration = (1.6 + Math.random() * 1.4) + "s"; s.style.animationDelay = (Math.random() * .9) + "s";
      s.style.setProperty("--g", (Math.random() * 360 - 180) + "deg"); s.style.setProperty("--x", (Math.random() * 60 - 30) + "px");
      capa.appendChild(s);
    }
    setTimeout(function () { capa.remove(); }, 4200);
  }

  /* ---------- qué se puede contestar a cada mensaje ---------- */
  var APOYO = [].concat(M.primerDia, M.vuelta, M.antesEvaluacion, M.examenes, M.informes, M.practicas, M.animo,
    Object.keys(M.finTrimestre).reduce(function (a, k) { return a.concat(M.finTrimestre[k]); }, []),
    Object.keys(M.vacaciones).reduce(function (a, k) { return a.concat(M.vacaciones[k]); }, []));
  function opsDe(m) {
    if (m.acciones && m.acciones.some(function (a) { return a.accion === "como"; }))
      return m.acciones.map(function (a) { return { txt: M.comoTxt[a.valor] || a.txt, fn: function () { comoVas(a.valor); } }; });
    var ops = [];
    (m.resp || []).forEach(function (r) {
      ops.push({ txt: r.txt, fn: function () { responde(r.dice, r.link ? { link: r.link, txt: r.linkTxt || "Abrir" } : null); } });
    });
    (m.acciones || []).forEach(function (a) {
      if (a.accion === "respira") {
        ops.push({ txt: "Vale, respiramos 🌬️", fn: function () { respira(despues); } });
        ops.push({ txt: "Estoy bien, gracias", fn: function () { responde("¡Genial! Mucho ánimo 💪"); } });
      } else if (a.link) ops.push({ txt: a.txt, fn: function () { responde("Aquí lo tienes 👇", { link: a.link, txt: a.txt }); } });
    });
    if (!ops.length) {   // no pide respuesta: una reacción que encaje con el tono
      if (m.tono === "info") { ops.push({ txt: azar(M.reaccionInfo), fn: function () { responde(azar(M.contestaInfo)); } }); return ops; }
      var ap = APOYO.indexOf(m) >= 0 || m.tono === "apoyo";
      ops.push({ txt: azar(ap ? M.reaccionApoyo : M.reaccionRisa), fn: function () { responde(azar(ap ? M.contestaApoyo : M.contestaRisa)); } });
    }
    return ops;
  }
  function comoVas(v) {
    if (v !== "mal") { responde(M.respuestasComo[v]); return; }
    pregunta(M.respuestasComo.mal, [{ txt: "Vale, respiramos 🌬️", fn: function () { respira(despues); } },
      { txt: "Ahora no", fn: function () { responde("Vale. Aquí estoy si me necesitas 🙂"); } }]);
  }
  function cuenta(m) { pregunta(m.t, opsDe(m)); }

  /* ---------- menú «Acciones»: lo que eliges se envía como mensaje tuyo ---------- */
  var mbtn = document.getElementById("mbtn");
  function abre(on) { menu.classList.toggle("on", on); der.classList.toggle("menu-abierto", !!on); mbtn.setAttribute("aria-expanded", on); }
  mbtn.onclick = function (e) { e.stopPropagation(); if (!enJuego) abre(!menu.classList.contains("on")); };
  document.addEventListener("click", function (e) { if (!menu.contains(e.target)) abre(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") abre(false); });
  window.addEventListener("blur", function () { abre(false); });
  menu.querySelectorAll(".mi").forEach(function (b) {
    b.onclick = function () {
      abre(false); if (enJuego) return;
      var antes = ultimo;
      vecesAccion[b.dataset.a] = (vecesAccion[b.dataset.a] || 0) + 1;
      var repite = vecesAccion[b.dataset.a] > 1;
      function quizas() { if (repite) alberto(azarSinRepetir(M.otraVezAccion)); }
      if (b.dataset.a === "fechas") dice(azarSinRepetir(M.pideFechas), function () {
        quizas();
        var l = fechasImportantes();
        alberto(azar(M.fechasMira)); cola = cola.then(function () { return espera(700); });
        if (!l.length) alberto(azar(M.fechasNada));
        else { alberto(azar(M.fechasIntro)); l.forEach(function (x) { alberto(x); }); alberto(azar(M.fechasApunta)); }
        retoma(antes);
      });
      else if (b.dataset.a === "racha") dice(azarSinRepetir(M.pideRacha), function () {
        quizas();
        var nn = nRacha(), txt = M.rachaDiceVarias[0][1];
        M.rachaDiceVarias.forEach(function (x) { if (nn >= x[0]) txt = x[1]; });
        alberto(azarSinRepetir(txt).replace("{n}", nn)); if (!repite) alberto(azarSinRepetir(M.rachaAvisoVarias)); retoma(antes);
      });
      else if (b.dataset.a === "escribir") dice(azarSinRepetir(M.pideEscribir), function () { escribir(function () { retoma(antes); }); });
      else dice(azarSinRepetir(M.pideRespirar), function () { quizas(); alberto(azarSinRepetir(M.vamosRespirarVarias)); respira(function () { retoma(antes); }); });
    };
  });
  /* «Fechas importantes»: solo lo que pasa en los próximos 15 días */
  function fd(s) { var d = D(s); return DIAS[d.getDay()] + " " + d.getDate() + " " + MESES[d.getMonth()]; }
  function falta(s) { var x = dias(hoy, D(s)); return x === 0 ? " (hoy)" : x === 1 ? " (mañana)" : " (en " + x + " días)"; }
  function fechasImportantes() {
    var out = [], lim = 15;
    function pronto(s) { var x = dias(hoy, D(s)); return x >= 0 && x <= lim; }
    function solapa(a, b) { return dias(hoy, D(b)) >= 0 && dias(hoy, D(a)) <= lim; }
    var NOMV = { navidad: "🎄 Vacaciones de Navidad", febrero: "🙌 Puente de febrero", primavera: "🌸 Vacaciones de Semana Santa", verano: "☀️ Vacaciones de verano" };
    (C.examenesGrupo || []).filter(function (e) { return (e.nivel === NIVEL || NIVEL === "todos") && pronto(e.fecha); })
      .sort(function (a, b) { return D(a.fecha) - D(b.fecha); })
      .forEach(function (e) { out.push("📝 Si eres de " + e.grupo + ": examen de " + e.modulo + " el " + fd(e.fecha) + falta(e.fecha)); });
    (C.eventos || []).filter(function (e) { return e.nivel === "todos" || e.nivel === NIVEL || NIVEL === "todos"; }).forEach(function (e) {
      var h = e.hasta || e.desde;
      if (!solapa(e.desde, h)) return;
      if (!e.hasta) out.push(e.txt + ": " + fd(e.desde) + falta(e.desde));
      else if (dias(hoy, D(e.desde)) <= 0) out.push(e.txt + ": hasta el " + fd(h));
      else out.push(e.txt + ": del " + fd(e.desde) + " al " + fd(h) + falta(e.desde));
    });
    (NV.examenes || []).forEach(function (e) { if (solapa(e.desde, e.hasta)) out.push("📝 Exámenes de la convocatoria " + (e.extra ? "extraordinaria" : "ordinaria") + ": del " + fd(e.desde) + " al " + fd(e.hasta)); });
    (NV.evaluaciones || []).forEach(function (e) { var js = e.juntas.filter(pronto); if (js.length) out.push("📋 Sesiones de evaluación: " + js.map(fd).join(" y ") + ". Las notas, poco después"); });
    (NV.ffe || []).forEach(function (f) { if (pronto(f)) out.push("💼 Empiezan prácticas en empresa (FFE): " + fd(f) + falta(f)); });
    ((NV.proyecto || {}).fin || []).forEach(function (f) { if (pronto(f)) out.push("🧩 Fin del Proyecto intermodular: " + fd(f) + falta(f)); });
    (C.festivos || []).forEach(function (f) { if (pronto(f)) out.push("📌 Festivo, no hay clase: " + fd(f) + falta(f)); });
    (C.vacaciones || []).forEach(function (v) {
      if (entre(hoy, v.desde, v.hasta)) out.push((NOMV[v.nombre] || "Vacaciones") + ": estás de vacaciones hasta el " + fd(v.hasta));
      else if (pronto(v.desde)) out.push((NOMV[v.nombre] || "Vacaciones") + ": del " + fd(v.desde) + " al " + fd(v.hasta) + falta(v.desde));
    });
    if (pronto(C.finClases)) out.push("🏁 Último día de clase: " + fd(C.finClases) + falta(C.finClases));
    return out;
  }
  // al terminar una acción: si había una pregunta a medias, la repite; si la charla acabó, cierra
  function retoma(antes) {
    if (fin || !antes) {      // cuanto más sigue charlando después de terminar, más le «echa» Alberto (con cariño)
      postFin++;
      termina(azarSinRepetir(postFin <= 1 ? M.listoAccion : postFin <= 3 ? M.charlaSigue : M.charlaMucho)); return;
    }
    alberto(M.dichoEsto); pregunta(antes.t, antes.ops);
  }

  /* «Escribir a Alberto»: el paso amable antes de abrir la mensajería (y reacciona si cambias de opinión) */
  var veces = 0, eligioClase = false;
  function escribir(luego) {
    veces++; fin = false;
    var noche = (H >= 21 || H < 7) ? " " + M.antesDeEscribirNoche : "";
    alberto((eligioClase ? azarSinRepetir(M.cambioOpinion) : veces > 1 ? azarSinRepetir(M.otraVezEscribir) : azarSinRepetir(M.antesDeEscribir)) + noche);
    ofrece([
      { txt: M.respuestasDuda.clase, fn: function () { eligioClase = true; alberto(azarSinRepetir(M.mejorEnClaseVarias)); luego(); } },
      { txt: M.respuestasDuda.escribir, fn: function () { alberto(azarSinRepetir(M.abroMensajes), { link: URL_MENSAJES, txt: "Abrir los mensajes", top: true }); luego(); } }]);
  }

  /* ---------- respiración: ocupa toda la tarjeta; el círculo no se mueve, el texto cambia suave ---------- */
  var capaR = document.getElementById("resp"), circ = document.getElementById("circ"), rt = document.getElementById("rt"), vu = document.getElementById("vu"), tR;
  function texto(t) { rt.classList.add("cambia"); setTimeout(function () { rt.textContent = t; rt.classList.remove("cambia"); }, 280); }
  function respira(luego) {
    pend = null; estado("Respirando…"); var estabaFin = fin; fin = false;
    cola = cola.then(function () {
      return espera(400).then(function () {
        return new Promise(function (fin_) {
          var R = M.respira, i = 0, v = 0;
          rt.textContent = ""; circ.style.transition = "none"; circ.className = "circ out"; capaR.classList.add("on");
          void circ.offsetWidth; circ.style.transition = "";
          function cerrar() { clearTimeout(tR); capaR.classList.remove("on"); fin_(); }
          document.getElementById("salir").onclick = cerrar;
          setTimeout(function paso() {
            if (v >= R.vueltas) { cerrar(); return; }
            var s = R.pasos[i]; circ.className = "circ " + s.fase; texto(s.txt); vu.textContent = (v + 1) + " de " + R.vueltas;
            tR = setTimeout(function () { i++; if (i >= R.pasos.length) { i = 0; v++; } paso(); }, reduce ? 1500 : s.s * 1000);
          }, 450);
        });
      });
    });
    var T = M.trasRespirarVarias;
    function sigue() {
      alberto(azarSinRepetir(T.dice));
      function cont() { if (estabaFin && luego === despues) termina(); else luego(); }
      ofrece([{ txt: azar(T.teBusco), fn: function () { alberto(azarSinRepetir(T.vale)); cont(); } },
              { txt: azar(T.teEscribo), fn: function () { alberto(azarSinRepetir(M.abroMensajes), { link: URL_MENSAJES, txt: "Abrir los mensajes", top: true }); cont(); } }]);
    }
    alberto(azarSinRepetir(T.pregunta));
    ofrece([{ txt: azar(T.si), fn: sigue }, { txt: azar(T.poco), fn: sigue }]);
  }
  window.asistenteRespira = function () { var a = ultimo; respira(function () { retoma(a); }); };   // para probar

  /* ---------- avatar: tocar para otra cosa; quieto si se pide menos movimiento ---------- */
  var av = document.getElementById("av");
  if (reduce) { av.removeAttribute("autoplay"); av.pause(); }

  /* la cara solo reacciona por CSS (hover y pulsar); al acabar las animaciones del reto se limpian */
  // Easter egg: a los 10 y 30 toques del día, Alberto protesta (se reinicia cada día)
  var toques = 0, claveT = "asistenteToques-" + NIVEL;
  try { var t0 = JSON.parse(localStorage.getItem(claveT) || "null"); if (t0 && t0.d === hk) toques = t0.n; } catch (e) {}
  anillo.addEventListener("click", function () {
    toques++; try { localStorage.setItem(claveT, JSON.stringify({ d: hk, n: toques })); } catch (e) {}
    if (enJuego) return;
    if (toques === 10) alberto(azarSinRepetir(M.cabeza10));
    else if (toques === 30) alberto(azarSinRepetir(M.cabeza30));
  });
  anillo.addEventListener("animationend", function (e) { if (/^(bien|mal|gana)$/.test(e.animationName)) anillo.classList.remove("bien", "mal", "gana"); });

  /* tocar el nombre «Dualito»: se presenta (una vez por visita) */
  var nomEl = document.querySelector(".nom"), yaPresento = false;
  if (nomEl) nomEl.addEventListener("click", function () {
    if (yaPresento || enJuego) return; yaPresento = true; alberto(azar(M.quienSoy));
  });

  /* ---------- que no se copien las preguntas ---------- */
  ["copy", "cut", "contextmenu", "dragstart", "selectstart"].forEach(function (ev) {
    document.addEventListener(ev, function (e) { var t = e.target && e.target.closest && e.target.closest(".sel, .b-form"); if (!t) e.preventDefault(); });
  });

  /* ---------- arranque ---------- */
  if (q.get("alb") === "blanco") document.documentElement.classList.add("blanco");
  ["basica", "medio", "superior"].indexOf(NIVEL) >= 0 && document.documentElement.classList.add("nv-" + NIVEL);

  /* ---------- BLOQUEO mientras está en desarrollo (contraseña: dualito) ---------- */
  var BLOQUEADO = true, CLAVE = "dualito";
  function iniciar() {
  estado("Dualito está escribiendo…", true);
  if (reg.chat && reg.chat.length) {
    repasando = true;
    reg.chat.forEach(function (c) { var li = burbuja(c[0], !!c[1], c[2] || null); });
    repasando = false;
    lista.querySelectorAll(".msg,.bubble,.blink").forEach(function (b) { b.style.animation = "none"; });
    vp.style.scrollBehavior = "auto"; vp.scrollTop = vp.scrollHeight;            // sin animar: aparece ya abajo
    requestAnimationFrame(function () { vp.scrollTop = vp.scrollHeight; vp.style.scrollBehavior = ""; });
    cola = cola.then(function () { return espera(500); });
    var libre = !lectivo(hoy), fr = H < 6.5 || H >= 21 ? "noche" : H < 14.5 ? "manana" : "tarde";
    alberto(azar(M.recarga[libre ? "finde" + fr.charAt(0).toUpperCase() + fr.slice(1) : fr]));
    if (hecho()) termina(); else despues();
  } else {
    alberto(saludo);
    // si hay examen o aviso, va primero (todos juntos)
    if (avisosHoy.length) {
      var hayHoy = false;
      var txts = avisosHoy.map(function (a) { var t = a.t; if (/^Recuerda, hoy:/.test(t)) { if (hayHoy) t = t.replace("Recuerda, hoy:", "Y hoy también:"); hayHoy = true; } return t; });
      txts.slice(0, -1).forEach(function (t) { alberto(t); });
      cuenta({ t: txts[txts.length - 1], tono: avisosHoy.some(function (a) { return a.tono === "apoyo"; }) ? "apoyo" : "info" });
    } else cuenta(elige());
  }
  }
  var abierto = false;
  try { abierto = localStorage.getItem("asistenteDesbloqueado2") === "1"; } catch (e) {}
  var capaB = document.getElementById("bloqueo");
  if (!BLOQUEADO || abierto) { if (capaB) capaB.remove(); iniciar(); }
  else {
    document.documentElement.classList.add("bloqueado");
    var DL = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"], ML = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
    document.getElementById("bFecha").textContent = DL[hoy.getDay()] + ", " + hoy.getDate() + " de " + ML[hoy.getMonth()];
    document.getElementById("bHola").textContent = nombre ? "Hola, " + nombre + "." : "¡Hola!";
    var tuerca = document.getElementById("bTuerca"), form = document.getElementById("bForm"), pass = document.getElementById("bPass");
    tuerca.onclick = function () { form.classList.toggle("on"); if (form.classList.contains("on")) setTimeout(function () { pass.focus(); }, 50); };
    form.onsubmit = function (e) {
      e.preventDefault();
      if (pass.value.trim().toLowerCase() === CLAVE) {
        try { localStorage.setItem("asistenteDesbloqueado2", "1"); } catch (er) {}
        capaB.classList.add("fuera"); document.documentElement.classList.remove("bloqueado");
        setTimeout(function () { capaB.remove(); }, 500); iniciar();
      } else { pass.value = ""; form.classList.remove("mal"); void form.offsetWidth; form.classList.add("mal"); }
    };
  }
})();

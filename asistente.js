/* Asistente del aula · lógica
   Elige qué dice Alberto según el nivel, la fecha, la hora y algo de azar. */
(function () {
  var q = new URLSearchParams(location.search);
  var NIVEL = (q.get("nivel") || "todos").toLowerCase();
  var M = window.MENSAJES, C = window.CALENDARIO;
  var URL_MENSAJES = document.getElementById("esc").href;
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
  function azar(l) { return l[Math.floor(Math.random() * l.length)]; }

  /* ---------- nombre y saludo según la hora ---------- */
  var nombre = (q.get("n") || "").trim();
  if (!nombre || nombre.indexOf("{") >= 0 || nombre.length > 40) nombre = ""; else nombre = nombre.split(" ")[0];
  var saludo = H < 6 ? "Buenas noches" : H < 14 ? "Buenos días" : H < 21 ? "Buenas tardes" : "Buenas noches";
  document.getElementById("hi").textContent = nombre ? saludo + ", " + nombre + "." : saludo + ".";

  /* ---------- qué momento del curso es ---------- */
  var vac = (C.vacaciones || []).filter(function (v) { return entre(hoy, v.desde, v.hasta); })[0];
  var festivo = (C.festivos || []).some(function (f) { return dias(D(f), hoy) === 0; });
  var candidatos = [];   // [lista de mensajes, peso]
  function add(l, peso) { l = filtra(l); if (l.length) candidatos.push([l, peso]); }

  if (vac) add(M.vacaciones[vac.nombre] || M.vacaciones.otras, 6);
  else if (festivo) add(M.vacaciones.otras, 6);
  else {
    // primeros días de curso
    var dInicio = dias(D(C.inicioCurso), hoy);
    if (dInicio >= 0 && dInicio <= 3) add(M.primerDia, 8);
    // vuelta de vacaciones (los 2 primeros días)
    (C.vacaciones || []).forEach(function (v) { var x = dias(D(v.hasta), hoy); if (x >= 1 && x <= 3 && v.nombre !== "verano") add(M.vuelta, 5); });
    // últimos 2-3 días antes de vacaciones
    (C.vacaciones || []).forEach(function (v) { var x = dias(hoy, D(v.desde)); if (x >= 1 && x <= 3) add((M.finTrimestre[v.nombre] || []), 6); });
    // evaluaciones
    (C.evaluaciones || []).forEach(function (e) {
      var aEx = dias(hoy, D(e.examenes.desde));
      if (aEx >= 1 && aEx <= 7) add(M.antesEvaluacion, 5);
      if (entre(hoy, e.examenes.desde, e.examenes.hasta)) add(M.examenes, 5);
      var tJ = dias(D(e.junta), hoy);
      if (tJ >= 1 && tJ <= 7) add(M.informes, 7);
    });
    // prácticas (las 4 semanas antes)
    var pr = C.practicas && C.practicas.porNivel && C.practicas.porNivel[NIVEL];
    if (pr) { var aP = dias(hoy, D(pr.desde)); if (aP >= 1 && aP <= 28) add(M.practicas, 4); }
  }

  // Navidad (1 dic – 6 ene)
  var mes = hoy.getMonth() + 1, dia = hoy.getDate();
  if ((mes === 12) || (mes === 1 && dia <= 6)) add(M.navidad, 4);
  // fechas comerciales
  var bf = (function () { var d = new Date(hoy.getFullYear(), 10, 1), v = 0; while (true) { if (d.getDay() === 5 && ++v === 4) return d; d.setDate(d.getDate() + 1); } })();
  var com = M.comerciales;
  if (mes === 1 && dia >= 7) add(com.rebajasInvierno, 3);
  if (mes === 2 && dia >= 7 && dia <= 14) add(com.sanValentin, 3);
  if (mes === 4 && dia >= 18 && dia <= 23) add(com.diaLibro, 3);
  if (mes === 7) add(com.rebajasVerano, 3);
  if (mes === 9) add(com.vueltaCole, 2);
  if (mes === 10 && dia >= 20) add(com.halloween, 3);
  var aBF = dias(hoy, bf); if (aBF >= -3 && aBF <= 6) add(com.blackFriday, 3);

  // día de la semana y hora
  var dl = { 1: M.lunes, 3: M.miercoles, 5: M.viernes, 6: M.sabado, 0: M.domingo }[dow];
  if (dl) add(dl, 3);
  if (H < 6) add(M.madrugada, 6);
  else if (H < 8) add(M.temprano, 3);
  else if (H >= 13.5 && H < 15) add(M.comida, 3);
  else if (H >= 16 && H < 21) add(M.tarde, 2);
  else if (H >= 22.5) add(M.noche, 5);

  // siempre disponibles (peso bajo)
  add(M.animo, 2); add(M.como, 1.5); add(M.retos, 1.5); add(M.aitana, 1);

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

  /* ---------- pintar en el bocadillo ---------- */
  var msg = document.getElementById("msg"), acc = document.getElementById("acc");
  var tEscribe;
  function chip(txt, fn, cls) { var b = document.createElement(fn ? "button" : "a"); b.className = "chip" + (cls ? " " + cls : ""); b.textContent = txt; if (fn) { b.type = "button"; b.onclick = fn; } return b; }
  function dice(texto, acciones) {
    clearTimeout(tEscribe); acc.innerHTML = "";
    msg.innerHTML = '<span class="dots" aria-hidden="true"><i></i><i></i><i></i></span>';
    tEscribe = setTimeout(function () {
      msg.textContent = texto;
      (acciones || []).forEach(function (a) { acc.appendChild(a); });
    }, reduce ? 0 : 900);
  }
  function muestra(m) {
    var as = [];
    if (m.r) as.push(chip("Ver respuesta", function () { dice(m.r); }));
    (m.acciones || []).forEach(function (a) {
      if (a.link) { var c = chip(a.txt); c.href = a.link; c.target = "_blank"; c.rel = "noopener"; as.push(c); }
      else if (a.accion === "respira") as.push(chip(a.txt, respira));
      else if (a.accion === "como") as.push(chip(a.txt, function () { comoVas(a.valor); }, "emo"));
    });
    dice(m.t, as);
  }
  function comoVas(v) {
    var t = M.respuestasComo[v];
    dice(t, v === "mal" ? [chip("Respirar 🍃", respira), chip("Ahora no", function () { dice("Vale. Aquí estoy si me necesitas 🙂"); })] : []);
  }

  /* ---------- antes de escribir ---------- */
  document.getElementById("esc").addEventListener("click", function (e) {
    if (this.dataset.ok) return;            // segunda vez: deja pasar
    e.preventDefault();
    var t = azar(M.antesDeEscribir) + ((H >= 21 || H < 7) ? " " + M.antesDeEscribirNoche : "");
    var ir = chip("Escribir ahora", null, "osc"); ir.href = URL_MENSAJES; ir.target = "_top";
    dice(t, [chip("Mejor en clase", function () { dice(M.mejorEnClase); }), ir]);
  });

  /* ---------- respiración ---------- */
  var tR;
  function respira() {
    clearTimeout(tEscribe); clearTimeout(tR); acc.innerHTML = "";
    var R = M.respira, i = 0, v = 0;
    msg.innerHTML = '<span class="resp"><span class="circ" id="circ"></span><span id="rt"></span><button class="cerrar" id="rc" type="button" aria-label="Cerrar">✕</button></span>';
    var circ = document.getElementById("circ"), rt = document.getElementById("rt");
    document.getElementById("rc").onclick = function () { clearTimeout(tR); muestra(elige()); };
    (function paso() {
      if (v >= R.vueltas) { dice(R.final); return; }
      var s = R.pasos[i]; circ.className = "circ " + s.fase; rt.textContent = s.txt;
      tR = setTimeout(function () { i++; if (i >= R.pasos.length) { i = 0; v++; } paso(); }, s.s * 1000);
    })();
  }
  document.getElementById("hoja").onclick = respira;

  /* ---------- avatar: tocar para otro mensaje; quieto si se pide menos movimiento ---------- */
  var av = document.getElementById("av");
  av.addEventListener("click", function () { muestra(elige()); });
  if (reduce) { av.removeAttribute("autoplay"); av.pause(); }

  muestra(elige());
})();

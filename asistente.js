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
  function azar(l) { return l[Math.floor(Math.random() * l.length)]; }

  /* ---------- nombre y saludo según la hora ---------- */
  var nombre = (q.get("n") || "").trim();
  if (!nombre || nombre.indexOf("{") >= 0 || nombre.length > 40) nombre = ""; else nombre = nombre.split(" ")[0];
  var saludo = H < 6 ? "Buenas noches" : H < 14 ? "Buenos días" : H < 21 ? "Buenas tardes" : "Buenas noches";
  saludo = nombre ? saludo + ", " + nombre + " 👋" : "¡" + saludo + "! 👋";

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

  /* ---------- conversación ---------- */
  var vp = document.getElementById("vp"), lista = document.getElementById("msgs"), zona = document.getElementById("resps");
  var cola = Promise.resolve(), anillo = document.getElementById("anillo");
  function abajo() { vp.scrollTo({ top: vp.scrollHeight, behavior: reduce ? "auto" : "smooth" }); }
  function burbuja(de, texto) {
    var li = document.createElement("li"); li.className = "msg msg--" + (de === "yo" ? "out" : "in");
    var b = document.createElement("div"); b.className = "bubble"; b.textContent = texto;
    li.appendChild(b); lista.appendChild(li);
    while (lista.children.length > 24) lista.removeChild(lista.firstChild);
    abajo();
  }
  function espera(ms) { return new Promise(function (r) { setTimeout(r, reduce ? 0 : ms); }); }
  // Trocea un texto largo en mensajes cortos (por frases), como se escribe en un chat
  function trozos(t) {
    var fr = t.match(/[^.!?…]+(?:[.!?…]+|$)(?:\s*[\u{1F300}-\u{1FAFF}☀-➿️‍]+)*/gu) || [t], out = [], cur = "";
    fr.forEach(function (f) { f = f.trim(); if (!f) return; if (cur && (cur + " " + f).length > 80) { out.push(cur); cur = f; } else cur = cur ? cur + " " + f : f; });
    if (cur) out.push(cur);
    return out;
  }
  // Alberto escribe (puntitos) y van saliendo sus mensajes, uno detrás de otro
  function alberto(texto) {
    trozos(texto).forEach(function (tr) {
      cola = cola.then(function () {
        var li = document.createElement("li"); li.className = "msg msg--in"; anillo.classList.add("habla");
        li.innerHTML = '<span class="typing" aria-hidden="true"><i></i><i></i><i></i></span>'; lista.appendChild(li); abajo();
        return espera(Math.min(1400, 450 + tr.length * 12)).then(function () { lista.removeChild(li); burbuja("al", tr); return espera(220); })
          .then(function () { anillo.classList.remove("habla"); });
      });
    });
    return cola;
  }
  function yo(texto) { zona.innerHTML = ""; burbuja("yo", texto); }
  function respuestas(rs) {
    zona.innerHTML = "";
    cola.then(function () {
      zona.innerHTML = '<span class="eti">Tu respuesta</span>';
      rs.forEach(function (r, i) {
        var el = document.createElement(r.link ? "a" : "button");
        el.className = "r" + (r.cls ? " " + r.cls : ""); el.style.animationDelay = (i * 0.07) + "s";
        el.textContent = r.txt;
        if (r.link) { el.href = r.link; el.target = r.top ? "_top" : "_blank"; if (!r.top) el.rel = "noopener"; var f = document.createElement("span"); f.className = "fl"; f.textContent = r.top ? "→" : "↗"; el.appendChild(f); }
        else { el.type = "button"; el.onclick = function () { r.fn(); }; if (r.flecha) { var a = document.createElement("span"); a.className = "fl"; a.textContent = "→"; el.appendChild(a); } }
        zona.appendChild(el);
      });
    });
  }
  function reaccion(txt) { yo(txt); alberto(azar(M.contestaReaccion)); respuestas([masR()]); }
  function masR() { var t = azar(M.pideMas); return { txt: t, cls: "prim", flecha: true, fn: function () { otra(t); } }; }
  function base() { var t = azar(M.reacciones); return [{ txt: t, fn: function () { reaccion(t); } }, masR()]; }

  /* qué se puede contestar a cada tipo de mensaje */
  function cuenta(m) {
    alberto(m.t);
    if (m.r) return respuestas([
      { txt: "Ni idea 🤔", fn: function () { yo("Ni idea 🤔"); alberto(m.r); respuestas(base()); } },
      { txt: "¡Lo sé! 💡", fn: function () { yo("¡Lo sé! 💡"); alberto("A ver si coincide… " + m.r); respuestas(base()); } }]);
    if (m.acciones && m.acciones.some(function (a) { return a.accion === "como"; })) return respuestas(m.acciones.map(function (a) {
      return { txt: a.txt, cls: "emo", fn: function () { comoVas(a.txt, a.valor); } }; }));
    var rs = [];
    (m.resp || []).forEach(function (r) { rs.push({ txt: r.txt, fn: function () { yo(r.txt); alberto(r.dice); respuestas(base()); } }); });
    (m.acciones || []).forEach(function (a) {
      if (a.link) rs.push({ txt: a.txt, link: a.link });
      else if (a.accion === "respira") rs.push({ txt: "Vale, respiramos", fn: function () { yo("Vale, respiramos"); respira(); } });
    });
    respuestas(rs.length ? rs.concat([masR()]) : base());
  }
  function otra(t) { yo(typeof t === "string" ? t : azar(M.pideMas)); if (Math.random() < .35) alberto(azar(M.otraIntro)); cuenta(elige()); }
  function comoVas(emo, v) {
    yo(emo); alberto(M.respuestasComo[v]);
    respuestas(v === "mal"
      ? [{ txt: "Ahora no", fn: function () { yo("Ahora no"); alberto("Vale. Aquí estoy si me necesitas 🙂"); respuestas(base()); } }, { txt: "Vale, respiramos", cls: "prim", fn: function () { yo("Vale, respiramos"); respira(); } }]
      : base());
  }
  // Botón «Escríbeme»: antes de abrir la mensajería, el paso amable (y reacciona si cambias de opinión)
  var veces = 0, eligioClase = false;
  document.getElementById("esc").onclick = function () {
    veces++;
    var noche = (H >= 21 || H < 7) ? " " + M.antesDeEscribirNoche : "";
    if (eligioClase) { yo(azar(M.quieroOtraVez)); alberto(azar(M.cambioOpinion) + noche); }
    else if (veces > 1) { yo(azar(M.quieroOtraVez)); alberto(azar(M.otraVezEscribir) + noche); }
    else { yo("Quiero escribirte"); alberto(azar(M.antesDeEscribir) + noche); }
    respuestas([
      { txt: M.respuestasDuda.clase, fn: function () { eligioClase = true; yo(M.respuestasDuda.clase); alberto(azar(M.mejorEnClaseVarias)); respuestas(base()); } },
      { txt: M.respuestasDuda.escribir, link: URL_MENSAJES, top: true, cls: "prim" }]);
  };

  /* ---------- respiración: ocupa toda la tarjeta ---------- */
  var capa = document.getElementById("resp"), circ = document.getElementById("circ"), rt = document.getElementById("rt"), vu = document.getElementById("vu"), tR;
  function respira() {
    zona.innerHTML = "";
    cola = cola.then(function () {
      return espera(500).then(function () {
        return new Promise(function (fin) {
          var R = M.respira, i = 0, v = 0;
          capa.classList.add("on"); circ.className = "circ";
          function cerrar() { clearTimeout(tR); capa.classList.remove("on"); fin(); }
          document.getElementById("salir").onclick = cerrar;
          (function paso() {
            if (v >= R.vueltas) { cerrar(); return; }
            var s = R.pasos[i]; circ.className = "circ " + s.fase; rt.textContent = s.txt; vu.textContent = (v + 1) + " de " + R.vueltas;
            tR = setTimeout(function () { i++; if (i >= R.pasos.length) { i = 0; v++; } paso(); }, reduce ? 1500 : s.s * 1000);
          })();
        });
      });
    });
    alberto(M.respira.final); respuestas(base());
  }

  window.asistenteRespira = respira;   // para probar

  /* ---------- avatar: tocar para otra cosa; quieto si se pide menos movimiento ---------- */
  var av = document.getElementById("av");
  if (reduce) { av.removeAttribute("autoplay"); av.pause(); }

  /* ---------- arranque ---------- */
  alberto(saludo);
  cuenta(elige());
})();

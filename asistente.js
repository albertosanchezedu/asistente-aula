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

  /* ---------- mensajes ---------- */
  var vp = document.getElementById("vp"), lista = document.getElementById("msgs");
  var cola = Promise.resolve(), anillo = document.getElementById("anillo");
  var FLECHA = '<svg viewBox="0 0 24 24"><path d="M7 17 17 7M8 7h9v9"/></svg>';
  function abajo() { vp.scrollTo({ top: vp.scrollHeight, behavior: reduce ? "auto" : "smooth" }); }
  function espera(ms) { return new Promise(function (r) { setTimeout(r, reduce ? 0 : ms); }); }
  function burbuja(texto, yo, enlace) {
    var li = document.createElement("li"); li.className = "msg" + (yo ? " yo" : "");
    var b = document.createElement("div"); b.className = "bubble"; b.textContent = texto; li.appendChild(b);
    if (enlace) {
      var a = document.createElement("a"); a.className = "blink"; a.href = enlace.link;
      a.target = enlace.top ? "_top" : "_blank"; if (!enlace.top) a.rel = "noopener";
      a.innerHTML = "<span></span>" + FLECHA; a.firstChild.textContent = enlace.txt; li.appendChild(a);
    }
    lista.appendChild(li);
    while (lista.children.length > 30) lista.removeChild(lista.firstChild);
    abajo();
  }
  // Trocea un texto largo en mensajes cortos (por frases)
  function trozos(t) {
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
        return espera(Math.min(1400, 450 + t.length * 12)).then(function () {
          lista.removeChild(li); burbuja(t, false, i === tr.length - 1 ? enlace : null); return espera(220);
        }).then(function () { anillo.classList.remove("habla"); });
      });
    });
    return cola;
  }

  /* ---------- conversación guiada: tocas una respuesta y se envía sola ---------- */
  var sug = document.getElementById("sug"), ph = document.getElementById("ph"), pie = document.getElementById("pie");
  var pend = null, MAX = 3, charlas = 0, fin = false, usados = [];
  function estado(txt) { sug.innerHTML = ""; ph.textContent = txt || ""; pie.classList.toggle("vacio", !!txt); }
  function ofrece(ops) {
    pend = ops; estado("Alberto está escribiendo…");
    cola.then(function () {
      if (pend !== ops) return;
      estado("");
      ops.forEach(function (o, i) {
        var b = document.createElement("button"); b.type = "button"; b.className = "op" + (o.cls ? " " + o.cls : ""); b.textContent = o.txt;
        b.style.animationDelay = (i * 0.07) + "s"; b.onclick = function () { envia(o); }; sug.appendChild(b);
      });
    });
  }
  function envia(o) { pend = null; estado("Alberto está escribiendo…"); burbuja(o.txt, true); cola = cola.then(function () { return espera(400); }); o.fn(); }
  function dice(txtYo, fn) { pend = null; burbuja(txtYo, true); cola = cola.then(function () { return espera(400); }); fn(); }  // mensaje del alumno desde «Acciones»
  function termina() { fin = true; pend = null; cola.then(function () { estado("Hasta aquí la charla de hoy 👋"); }); }
  function turno() {
    charlas++;
    if (charlas >= MAX) { alberto(azar(M.cierre)); termina(); }
    else cola = cola.then(function () { return espera(900); }).then(siguiente);
  }
  function responde(texto, enlace) { alberto(texto, enlace); turno(); }

  /* ---------- reto con opciones (y lluvia de premio si aciertas) ---------- */
  function reto(q) {
    var libres = filtra(M.retos).filter(function (x) { return usados.indexOf(x) < 0; });
    q = (q && q.o) ? q : azar(libres.length ? libres : filtra(M.retos));
    usados.push(q); alberto(q.t);
    var orden = q.o.map(function (t, i) { return i; }).sort(function () { return Math.random() - .5; });
    ofrece(orden.map(function (i) { return { txt: q.o[i], fn: function () {
      if (i === q.c) { premio(); responde(azar(M.acierto) + " " + q.r); }
      else responde("Casi… era «" + q.o[q.c] + "». " + q.r);
    } }; }));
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
    for (var k = 0; k < 34; k++) {
      var s = document.createElement("span"); s.textContent = azar(PREMIOS);
      s.style.left = (Math.random() * 100) + "%"; s.style.fontSize = (16 + Math.random() * 18) + "px";
      s.style.animationDuration = (1.6 + Math.random() * 1.4) + "s"; s.style.animationDelay = (Math.random() * .8) + "s";
      s.style.setProperty("--g", (Math.random() * 360 - 180) + "deg"); s.style.setProperty("--x", (Math.random() * 60 - 30) + "px");
      capa.appendChild(s);
    }
    setTimeout(function () { capa.remove(); }, 4000);
  }

  /* qué se puede contestar a cada mensaje */
  function opsDe(m) {
    if (m.o) return [];
    if (m.acciones && m.acciones.some(function (a) { return a.accion === "como"; }))
      return m.acciones.map(function (a) { return { txt: M.comoTxt[a.valor] || a.txt, fn: function () { comoVas(a.valor); } }; });
    var ops = [];
    (m.resp || []).forEach(function (r) {
      ops.push({ txt: r.txt, fn: function () { responde(r.dice, r.link ? { link: r.link, txt: r.linkTxt || "Abrir" } : null); } });
    });
    (m.acciones || []).forEach(function (a) {
      if (a.accion === "respira") {
        ops.push({ txt: "Vale, respiramos 🌬️", fn: function () { respira(true); } });
        ops.push({ txt: "Estoy bien, gracias", fn: function () { responde("¡Genial! Mucho ánimo 💪"); } });
      } else if (a.link) ops.push({ txt: a.txt, fn: function () { responde("Aquí lo tienes 👇", { link: a.link, txt: a.txt }); } });
    });
    return ops;
  }
  // cuando el mensaje no admite respuesta: proponer un reto o despedirse con cariño
  function seguir() {
    return [{ txt: azar(M.quieroReto), fn: function () { reto(); } },
            { txt: azar(M.gracias), fn: function () { alberto(azar(M.deNada)); termina(); } }];
  }
  function comoVas(v) {
    if (v !== "mal") { responde(M.respuestasComo[v]); return; }
    alberto(M.respuestasComo.mal); charlas++;
    ofrece([{ txt: "Vale, respiramos 🌬️", fn: function () { respira(true); } },
            { txt: "Ahora no", fn: function () { responde("Vale. Aquí estoy si me necesitas 🙂"); } }]);
  }
  function cuenta(m) {
    if (m.o) { reto(m); return; }
    usados.push(m); alberto(m.t);
    var ops = opsDe(m);
    ofrece(ops.length ? ops : seguir());
  }
  // siguiente tema con respuesta (no repite lista)
  function siguiente() {
    if (fin) return;
    if (Math.random() < .35 && filtra(M.retos).some(function (x) { return usados.indexOf(x) < 0; })) {
      alberto(azar(M.invitaReto)); ofrece([{ txt: "¡Venga! 💪", fn: function () { reto(); } }, { txt: "Mejor otro día", fn: function () { responde("Sin problema. Otro día te pillo 😏"); } }]); return;
    }
    var pool = [].concat(filtra(M.como), filtra(M.aitana));
    candidatos.forEach(function (c) {
      if (c[0] === M.retos || c[0].some(function (m) { return usados.indexOf(m) >= 0; })) return;
      c[0].forEach(function (m) { if (opsDe(m).length) pool.push(m); });
    });
    pool = pool.filter(function (m) { return usados.indexOf(m) < 0; });
    if (!pool.length) { alberto(azar(M.invitaReto)); ofrece([{ txt: "¡Venga! 💪", fn: function () { reto(); } }, { txt: "Mejor otro día", fn: function () { alberto(azar(M.cierre)); termina(); } }]); return; }
    cuenta(azar(pool));
  }

  /* ---------- menú «Acciones»: lo que eliges se envía como mensaje tuyo ---------- */
  var menu = document.getElementById("menu"), mbtn = document.getElementById("mbtn");
  function abre(on) { menu.classList.toggle("on", on); mbtn.setAttribute("aria-expanded", on); }
  mbtn.onclick = function (e) { e.stopPropagation(); abre(!menu.classList.contains("on")); };
  document.addEventListener("click", function (e) { if (!menu.contains(e.target)) abre(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") abre(false); });
  window.addEventListener("blur", function () { abre(false); });
  menu.querySelectorAll(".mi").forEach(function (b) {
    b.onclick = function () {
      abre(false); var antes = pend;
      if (b.dataset.a === "escribir") dice("Quiero escribirte por el aula virtual ✉️", function () { escribir(antes); });
      else dice("Necesito respirar un momento 🌬️", function () { alberto(azar(M.vamosRespirar)); respira(false, antes); });
    };
  });
  // al terminar una acción, vuelve a lo que estaba pendiente
  function retoma(antes) {
    if (fin) termina();
    else if (antes) ofrece(antes);
    else cola = cola.then(siguiente);
  }

  /* «Escribir a Alberto»: el paso amable antes de abrir la mensajería (y reacciona si cambias de opinión) */
  var veces = 0, eligioClase = false;
  function escribir(antes) {
    veces++;
    var noche = (H >= 21 || H < 7) ? " " + M.antesDeEscribirNoche : "";
    alberto((eligioClase ? azar(M.cambioOpinion) : veces > 1 ? azar(M.otraVezEscribir) : azar(M.antesDeEscribir)) + noche);
    ofrece([
      { txt: M.respuestasDuda.clase, fn: function () { eligioClase = true; alberto(azar(M.mejorEnClaseVarias)); retoma(antes); } },
      { txt: M.respuestasDuda.escribir, fn: function () { alberto(M.abroMensajes, { link: URL_MENSAJES, txt: "Abrir mis mensajes", top: true }); retoma(antes); } }]);
  }

  /* ---------- respiración: ocupa toda la tarjeta ---------- */
  var capaR = document.getElementById("resp"), circ = document.getElementById("circ"), rt = document.getElementById("rt"), vu = document.getElementById("vu"), tR;
  function respira(enCharla, antes) {
    pend = null; estado("Respirando…");
    cola = cola.then(function () {
      return espera(400).then(function () {
        return new Promise(function (fin_) {
          var R = M.respira, i = 0, v = 0;
          capaR.classList.add("on"); circ.className = "circ";
          function cerrar() { clearTimeout(tR); capaR.classList.remove("on"); fin_(); }
          document.getElementById("salir").onclick = cerrar;
          (function paso() {
            if (v >= R.vueltas) { cerrar(); return; }
            var s = R.pasos[i]; circ.className = "circ " + s.fase; rt.textContent = s.txt; vu.textContent = (v + 1) + " de " + R.vueltas;
            tR = setTimeout(function () { i++; if (i >= R.pasos.length) { i = 0; v++; } paso(); }, reduce ? 1500 : s.s * 1000);
          })();
        });
      });
    });
    alberto(M.respira.final);
    if (enCharla) turno(); else retoma(antes);
  }
  window.asistenteRespira = function () { respira(false, pend); };   // para probar

  /* ---------- avatar: tocar para otra cosa; quieto si se pide menos movimiento ---------- */
  var av = document.getElementById("av");
  if (reduce) { av.removeAttribute("autoplay"); av.pause(); }

  /* ---------- arranque ---------- */
  if (q.get("alb") === "blanco") document.documentElement.classList.add("blanco");
  estado("Alberto está escribiendo…");
  alberto(saludo);
  cuenta(elige());
})();

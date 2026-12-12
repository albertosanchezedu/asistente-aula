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

  /* ---------- lo que dice Alberto (arriba) ---------- */
  var vp = document.getElementById("vp"), lista = document.getElementById("msgs"), barra = document.getElementById("barra");
  var cola = Promise.resolve(), anillo = document.getElementById("anillo");
  function abajo() { vp.scrollTo({ top: vp.scrollHeight, behavior: reduce ? "auto" : "smooth" }); }
  function burbuja(texto) {
    var li = document.createElement("li"); li.className = "msg";
    var b = document.createElement("div"); b.className = "bubble"; b.textContent = texto;
    li.appendChild(b); lista.appendChild(li);
    while (lista.children.length > 24) lista.removeChild(lista.firstChild);
    abajo();
  }
  function espera(ms) { return new Promise(function (r) { setTimeout(r, reduce ? 0 : ms); }); }
  // Trocea un texto largo en mensajes cortos (por frases)
  function trozos(t) {
    var fr = t.match(/[^.!?…]+(?:[.!?…]+|$)(?:\s*[\u{1F300}-\u{1FAFF}☀-➿️‍]+)*/gu) || [t], out = [], cur = "";
    fr.forEach(function (f) { f = f.trim(); if (!f) return; if (cur && (cur + " " + f).length > 80) { out.push(cur); cur = f; } else cur = cur ? cur + " " + f : f; });
    if (cur) out.push(cur);
    return out;
  }
  function alberto(texto) {
    trozos(texto).forEach(function (tr) {
      cola = cola.then(function () {
        var li = document.createElement("li"); li.className = "msg"; anillo.classList.add("habla");
        li.innerHTML = '<span class="typing" aria-hidden="true"><i></i><i></i><i></i></span>'; lista.appendChild(li); abajo();
        return espera(Math.min(1400, 450 + tr.length * 12)).then(function () { lista.removeChild(li); burbuja(tr); return espera(220); })
          .then(function () { anillo.classList.remove("habla"); });
      });
    });
    return cola;
  }

  /* ---------- barra de acciones (abajo) ---------- */
  var IC = {
    msg: '<svg viewBox="0 0 24 24"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.2 3.6c-.5.4-1.3.1-1.3-.6V16A2.5 2.5 0 0 1 4 13.5z"/><path d="M8.5 9.5h7M8.5 12.5h4"/></svg>',
    viento: '<svg viewBox="0 0 24 24"><path d="M3 8h11a3 3 0 1 0-3-3"/><path d="M3 12h16a3 3 0 1 1-3 3"/><path d="M3 16h8"/></svg>',
    resp: '<svg viewBox="0 0 24 24"><path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>',
    volver: '<svg viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>',
    ext: '<svg viewBox="0 0 24 24"><path d="M7 17 17 7M8 7h9v9"/></svg>'
  };
  function chip(o, i) {
    var el = document.createElement(o.link ? "a" : "button");
    el.className = "chip" + (o.cls ? " " + o.cls : ""); el.style.animationDelay = (i * 0.06) + "s";
    el.innerHTML = (o.ic ? IC[o.ic] : "") + "<span></span>" + (o.link ? IC.ext : "");
    el.querySelector("span").textContent = o.txt;
    if (o.link) { el.href = o.link; el.target = o.top ? "_top" : "_blank"; if (!o.top) el.rel = "noopener"; }
    else { el.type = "button"; el.onclick = o.fn; }
    return el;
  }
  var ctx = null;   // respuestas posibles al último mensaje de Alberto
  function pinta(lista) { barra.innerHTML = ""; lista.forEach(function (o, i) { if (o === "|") { var s = document.createElement("span"); s.className = "sep"; barra.appendChild(s); } else barra.appendChild(chip(o, i)); }); }
  function acciones() {
    cola.then(function () {
      var l = [{ txt: "Escríbeme", ic: "msg", fn: escribir }, { txt: "Respirar", ic: "viento", fn: respira }];
      if (ctx) l.push("|", { txt: "Responder", ic: "resp", cls: "resp-ctx", fn: function () { opciones(ctx); } });
      pinta(l);
    });
  }
  function opciones(ops) { cola.then(function () { pinta([{ txt: "", ic: "volver", cls: "volver", fn: acciones }].concat(ops)); barra.firstChild.setAttribute("aria-label", "Volver"); }); }
  function despues(texto) { ctx = null; alberto(texto); acciones(); }

  /* qué se puede responder a cada mensaje (solo si tiene sentido) */
  function cuenta(m) {
    alberto(m.t); ctx = null;
    if (m.r) ctx = [
      { txt: "Ni idea 🤔", fn: function () { despues(m.r); } },
      { txt: "¡Lo sé! 💡", fn: function () { despues("A ver si coincide… " + m.r); } }];
    else if (m.acciones && m.acciones.some(function (a) { return a.accion === "como"; }))
      ctx = m.acciones.map(function (a) { return { txt: a.txt, cls: "emo", fn: function () { comoVas(a.valor); } }; });
    else {
      var rs = [];
      (m.resp || []).forEach(function (r) { rs.push({ txt: r.txt, fn: function () { despues(r.dice); } }); });
      (m.acciones || []).forEach(function (a) {
        if (a.link) rs.push({ txt: a.txt, link: a.link });
        else if (a.accion === "respira") rs.push({ txt: "Vale, respiramos", fn: respira });
      });
      if (rs.length) ctx = rs;
    }
    acciones();
  }
  function comoVas(v) {
    ctx = null; alberto(M.respuestasComo[v]);
    if (v === "mal") ctx = [{ txt: "Vale, respiramos", fn: respira }, { txt: "Ahora no", fn: function () { despues("Vale. Aquí estoy si me necesitas 🙂"); } }];
    if (ctx) opciones(ctx); else acciones();
  }

  /* «Escríbeme»: antes de abrir la mensajería, el paso amable (y reacciona si cambias de opinión) */
  var veces = 0, eligioClase = false;
  function escribir() {
    veces++;
    var noche = (H >= 21 || H < 7) ? " " + M.antesDeEscribirNoche : "";
    alberto((eligioClase ? azar(M.cambioOpinion) : veces > 1 ? azar(M.otraVezEscribir) : azar(M.antesDeEscribir)) + noche);
    ctx = [
      { txt: M.respuestasDuda.clase, fn: function () { eligioClase = true; despues(azar(M.mejorEnClaseVarias)); } },
      { txt: M.respuestasDuda.escribir, link: URL_MENSAJES, top: true, cls: "prim" }];
    opciones(ctx);
  }

  /* ---------- respiración: ocupa toda la tarjeta ---------- */
  var capa = document.getElementById("resp"), circ = document.getElementById("circ"), rt = document.getElementById("rt"), vu = document.getElementById("vu"), tR;
  function respira() {
    barra.innerHTML = ""; ctx = null;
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
    alberto(M.respira.final); acciones();
  }

  window.asistenteRespira = respira;   // para probar

  /* ---------- avatar: tocar para otra cosa; quieto si se pide menos movimiento ---------- */
  var av = document.getElementById("av");
  if (reduce) { av.removeAttribute("autoplay"); av.pause(); }

  /* ---------- arranque ---------- */
  alberto(saludo);
  cuenta(elige());
})();

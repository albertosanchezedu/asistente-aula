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

  /* ---------- caja de respuesta (tipo WhatsApp): eliges, se escribe sola y envías ---------- */
  var campo = document.getElementById("campo"), sug = document.getElementById("sug"), esc = document.getElementById("esc"),
      ph = document.getElementById("ph"), env = document.getElementById("env"), borra = document.getElementById("borra");
  var pend = null, sel = null, tE, MAX = 3, charlas = 0, fin = false;
  var der = document.querySelector(".der");
  function estado(cls, texto) {
    campo.className = "campo" + (cls ? " " + cls : ""); ph.textContent = texto || (cls === "elige" ? "Elige una respuesta ↑" : "");
    if (cls === "elige") { sug.classList.remove("fuera"); der.classList.add("consug"); }
    else if (cls === "lista") sug.classList.add("fuera");
    else { sug.innerHTML = ""; der.classList.remove("consug"); }
    env.disabled = cls !== "lista"; env.classList.toggle("lista", cls === "lista");
  }
  function ofrece(ops) {
    pend = ops; sel = null;
    cola.then(function () {
      if (pend !== ops) return;
      sug.innerHTML = "";
      ops.forEach(function (o, i) {
        var b = document.createElement("button"); b.type = "button"; b.className = "op"; b.textContent = o.txt;
        b.style.animationDelay = (i * 0.07) + "s"; b.onclick = function () { elegir(o); }; sug.appendChild(b);
      });
      sug.scrollLeft = 0; estado("elige");
    });
  }
  function elegir(o) {
    sel = o; clearInterval(tE); esc.textContent = ""; estado("lista");
    var k = 0, t = Array.from(o.txt);
    if (reduce) { esc.textContent = o.txt; return; }
    tE = setInterval(function () { esc.textContent += t[k++] || ""; if (k >= t.length) clearInterval(tE); }, 28);
  }
  borra.onclick = function () { clearInterval(tE); sel = null; esc.textContent = ""; estado("elige"); };
  env.onclick = function () {
    if (!sel) return;
    var o = sel; clearInterval(tE); pend = null; sel = null;
    env.classList.add("vuela"); setTimeout(function () { env.classList.remove("vuela"); }, 500);
    burbuja(o.txt, true); estado("", "Alberto está escribiendo…"); esc.textContent = "";
    cola = cola.then(function () { return espera(350); });
    o.fn();
  };
  function termina() { fin = true; pend = null; cola.then(function () { estado("fin", "Hasta aquí la charla de hoy 👋"); }); }

  /* respuesta de Alberto a algo que has enviado; a las 3 cierra la charla */
  function responde(texto, enlace) {
    alberto(texto, enlace); charlas++;
    if (charlas >= MAX) { alberto(azar(M.cierre)); termina(); }
    else cola = cola.then(function () { return espera(900); }).then(siguiente);
  }

  /* qué se puede contestar a cada mensaje */
  function opsDe(m) {
    if (m.r) return [
      { txt: "Ni idea 🤔", fn: function () { responde(m.r); } },
      { txt: "¡Lo sé! 💡", fn: function () { responde("¡A ver si coincide! " + m.r); } }];
    if (m.acciones && m.acciones.some(function (a) { return a.accion === "como"; }))
      return m.acciones.map(function (a) { return { txt: M.comoTxt[a.valor] || a.txt, fn: function () { comoVas(a.valor); } }; });
    var ops = [];
    (m.resp || []).forEach(function (r) {
      ops.push({ txt: r.txt, fn: function () { responde(r.dice, r.link ? { link: r.link, txt: r.linkTxt || "Abrir" } : null); } });
    });
    (m.acciones || []).forEach(function (a) {
      if (a.accion === "respira") {
        ops.push({ txt: "Vale, respiramos 🌬️", fn: function () { charlas++; respira(true); } });
        ops.push({ txt: "Estoy bien, gracias", fn: function () { responde("¡Genial! Mucho ánimo 💪"); } });
      } else if (a.link) ops.push({ txt: a.txt, fn: function () { responde("Aquí lo tienes 👇", { link: a.link, txt: a.txt }); } });
    });
    return ops;
  }
  function comoVas(v) {
    if (v !== "mal") { responde(M.respuestasComo[v]); return; }
    alberto(M.respuestasComo.mal); charlas++;
    ofrece([{ txt: "Vale, respiramos 🌬️", fn: function () { respira(true); } },
            { txt: "Ahora no", fn: function () { responde("Vale. Aquí estoy si me necesitas 🙂"); } }]);
  }
  function cuenta(m) {
    usados.push(m); alberto(m.t);
    var ops = opsDe(m);
    if (ops.length) ofrece(ops);
    else ofrece([{ txt: "Cuéntame algo más 💬", fn: siguiente }]);   // sin respuesta posible: tú decides si seguir
  }
  // siguiente tema con respuesta (no repite)
  var usados = [];
  function siguiente() {
    if (fin) return;
    var pool = [].concat(filtra(M.como), filtra(M.retos), filtra(M.aitana));
    // de los temas del día, solo los de una lista que aún no ha salido (para no repetir «exámenes» dos veces)
    candidatos.forEach(function (c) {
      if (c[0].some(function (m) { return usados.indexOf(m) >= 0; })) return;
      c[0].forEach(function (m) { if (opsDe(m).length) pool.push(m); });
    });
    pool = pool.filter(function (m) { return usados.indexOf(m) < 0; });
    if (!pool.length) { alberto(azar(M.cierre)); termina(); return; }
    cuenta(azar(pool));
  }

  /* ---------- menú «Acciones» ---------- */
  var menu = document.getElementById("menu"), mbtn = document.getElementById("mbtn");
  function abre(on) { menu.classList.toggle("on", on); mbtn.setAttribute("aria-expanded", on); }
  mbtn.onclick = function (e) { e.stopPropagation(); abre(!menu.classList.contains("on")); };
  document.addEventListener("click", function (e) { if (!menu.contains(e.target)) abre(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") abre(false); });
  window.addEventListener("blur", function () { abre(false); });
  menu.querySelectorAll(".mi").forEach(function (b) {
    b.onclick = function () { abre(false); if (b.dataset.a === "escribir") escribir(); else respira(false); };
  });
  // al terminar una acción, vuelve a lo que estaba pendiente
  function retoma(antes) {
    if (fin) termina();
    else if (antes) ofrece(antes);
    else cola = cola.then(siguiente);
  }

  /* «Escribir a Alberto»: el paso amable antes de abrir la mensajería (y reacciona si cambias de opinión) */
  var veces = 0, eligioClase = false;
  function escribir() {
    var antes = pend; veces++;
    var noche = (H >= 21 || H < 7) ? " " + M.antesDeEscribirNoche : "";
    alberto((eligioClase ? azar(M.cambioOpinion) : veces > 1 ? azar(M.otraVezEscribir) : azar(M.antesDeEscribir)) + noche);
    ofrece([
      { txt: M.respuestasDuda.clase, fn: function () { eligioClase = true; alberto(azar(M.mejorEnClaseVarias)); retoma(antes); } },
      { txt: M.respuestasDuda.escribir, fn: function () { alberto(M.abroMensajes, { link: URL_MENSAJES, txt: "Abrir mis mensajes", top: true }); retoma(antes); } }]);
  }

  /* ---------- avatar: tocar para otra cosa; quieto si se pide menos movimiento ---------- */
  var av = document.getElementById("av");
  if (reduce) { av.removeAttribute("autoplay"); av.pause(); }

  /* ---------- arranque ---------- */
  if (q.get("alb") === "blanco") document.documentElement.classList.add("blanco");
  estado("", "Alberto está escribiendo…");
  alberto(saludo);
  cuenta(elige());
})();

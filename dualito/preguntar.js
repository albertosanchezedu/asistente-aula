/* Dualito · Preguntar. Buscador por palabras clave + fechas importantes + temas.
   API: DualitoPreguntar.temas() / buscar(texto, {nivel, hoy, datos}) / fechas(nivel, hoy) / sinRespuesta(texto)
        lista(tema, nivel, hoy) / respirar() / escribir()
   Sin dependencias; ES5. */
(function () {
  var URL_MENSAJES = "https://aulavirtual33.educa.madrid.org/ies.luisbraille.coslada/message/index.php";
  var DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  var MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  var VACIAS = ("el la los las un una unos unas de del al y o u a en que qué como cómo para por con se me mi mis tu tus su sus es son " +
    "lo le les te nos ya si sí no hay ser hace hacer puedo quiero necesito sobre esto eso esta este muy mas más pero").split(" ")
    .map(function (w) { return norm1(w); });
  // «que», «como» y «no» se descartan; «cuando» y «donde» se conservan porque distinguen entradas.

  function norm1(s) {
    return String(s == null ? "" : s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
  }
  function tokens(s) {
    return norm1(s).split(" ").filter(function (w) { return w && VACIAS.indexOf(w) < 0; });
  }
  function dist(a, b) {   // Damerau-Levenshtein (transposición = 1)
    var m = a.length, n = b.length, d = [], i, j, c;
    for (i = 0; i <= m; i++) { d[i] = [i]; }
    for (j = 0; j <= n; j++) d[0][j] = j;
    for (i = 1; i <= m; i++) for (j = 1; j <= n; j++) {
      c = a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c);
      if (i > 1 && j > 1 && a.charAt(i - 1) === b.charAt(j - 2) && a.charAt(i - 2) === b.charAt(j - 1)) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
    return d[m][n];
  }
  function limite(len) { return len >= 8 ? 2 : len >= 5 ? 1 : 0; }
  // 3 = igual, 2 = con falta o misma raíz, 0 = no
  function casa(q, w) {
    if (q === w) return 3;
    var l = limite(q.length);
    if (l && Math.abs(q.length - w.length) <= l && dist(q, w) <= l) return 2;
    if (q.length >= 7 && w.length >= 7 && q.slice(0, 6) === w.slice(0, 6)) return 2;   // entrego ~ entregar
    return 0;
  }

  function fechaISO(h) {
    if (!h) h = new Date();
    if (typeof h === "string") { var p = h.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
    return new Date(h.getFullYear(), h.getMonth(), h.getDate());
  }
  function D(s) { var p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function dias(a, b) { return Math.round((b - a) / 864e5); }
  function iso(d) { var m = d.getMonth() + 1, x = d.getDate(); return d.getFullYear() + "-" + (m < 10 ? "0" : "") + m + "-" + (x < 10 ? "0" : "") + x; }

  /* ---------- fechas importantes: próximos 15 días (misma lógica que ../asistente.js) ---------- */
  function fechas(nivel, hoyIn) {
    var C = window.CALENDARIO, out = [], lim = 15;
    if (!C) return out;
    var hoy = fechaISO(hoyIn), NIVEL = nivel || "todos";
    var NV = (C.porNivel || {})[NIVEL === "basica" ? "gb" : "gmgs"] || {};
    function fd(s) { var d = D(s); return DIAS[d.getDay()] + " " + d.getDate() + " " + MESES[d.getMonth()]; }
    function falta(s) { var x = dias(hoy, D(s)); return x === 0 ? " (hoy)" : x === 1 ? " (mañana)" : " (en " + x + " días)"; }
    function entre(d, a, b) { return d >= D(a) && d <= D(b); }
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

  /* ---------- búsqueda ---------- */
  var cache = null, cacheSrc = null;
  function indice(datos) {
    if (cache && cacheSrc === datos && cache.n === datos.length) return cache.l;
    var l = datos.map(function (e) {
      var frases = (e.claves || []).map(tokens).filter(function (t) { return t.length; });
      var pal = [];
      frases.forEach(function (f) { f.forEach(function (w) { if (pal.indexOf(w) < 0) pal.push(w); }); });
      return { e: e, frases: frases, pal: pal, tit: tokens(e.titulo || "") };
    });
    cache = { n: datos.length, l: l }; cacheSrc = datos;
    return l;
  }
  function vigente(e, hoy) { return !e.caduca || iso(hoy) <= e.caduca; }
  function mejor(q, lista) { var m = 0, i, s; for (i = 0; i < lista.length; i++) { s = casa(q, lista[i]); if (s > m) m = s; if (m === 3) break; } return m; }

  function puntua(it, qs) {
    var s = 0, hit = [];
    qs.forEach(function (q) {
      var a = mejor(q, it.pal), b = mejor(q, it.tit);
      var v = a ? a : b ? b - 1.5 : 0;   // título: apoyo débil
      if (v > 0) { s += v; hit.push(q); }
    });
    var bono = 0;
    it.frases.forEach(function (f) {
      if (f.length < 2) return;
      var ok = f.every(function (w) { return qs.some(function (q) { return casa(q, w) > 0; }); });
      if (ok && f.length * 2 > bono) bono = f.length * 2;
    });
    return s + bono;
  }

  function buscar(texto, opts) {
    opts = opts || {};
    var nivel = opts.nivel, hoy = fechaISO(opts.hoy), datos = opts.datos || window.DUALITO_CONOCIMIENTO || [];
    var qs = tokens(texto), res = [];
    res.ambiguo = false; res.pregunta = "";
    if (!qs.length) return res;
    var cand = indice(datos).filter(function (it) {
      var e = it.e;
      if (!vigente(e, hoy)) return false;
      return !nivel || e.nivel === "todos" || e.nivel === nivel;
    }).map(function (it) { return { it: it, s: puntua(it, qs) }; })
      .filter(function (x) { return x.s >= 2; });
    cand.sort(function (a, b) {
      if (b.s !== a.s) return b.s - a.s;
      var ea = a.it.e.nivel === "todos" ? 1 : 0, eb = b.it.e.nivel === "todos" ? 1 : 0;
      if (ea !== eb) return ea - eb;
      return a.it.e.id < b.it.e.id ? -1 : 1;
    });
    if (!cand.length) return res;
    var top = cand[0].s;
    cand.filter(function (x) { return x.s >= top * 0.4; }).slice(0, 3).forEach(function (x) {
      var e = x.it.e, reto = e.tipo === "reto";
      res.push({ id: e.id, titulo: e.titulo, tipo: e.tipo, tema: e.tema,
        corta: reto ? e.pista : e.corta, mas: reto ? "" : e.mas, pista: reto ? e.pista : "", score: x.s });
    });
    if (res.length > 1 && res[1].score >= res[0].score * 0.85) {
      res.ambiguo = true;
      res.pregunta = "¿Te refieres a «" + res[0].titulo + "» o a «" + res[1].titulo + "»?";
    }
    return res;
  }

  /* ---------- temas, listas y acciones ---------- */
  function temas() {
    return [
      { id: "fechas", titulo: "Fechas importantes" },
      { id: "examen", titulo: "Examen" },
      { id: "como", titulo: "Cómo se hace algo" },
      { id: "respirar", titulo: "Respirar" },
      { id: "escribir", titulo: "Escribir a Alberto" }
    ];
  }
  function lista(tema, nivel, hoyIn) {
    var hoy = fechaISO(hoyIn);
    return (window.DUALITO_CONOCIMIENTO || []).filter(function (e) {
      return e.tema === tema && vigente(e, hoy) && (!nivel || e.nivel === "todos" || e.nivel === nivel);
    }).map(function (e) { return { id: e.id, titulo: e.titulo, tipo: e.tipo, corta: e.tipo === "reto" ? e.pista : e.corta, mas: e.tipo === "reto" ? "" : e.mas }; });
  }
  function respirar() {   // misma secuencia que ../mensajes.js (respira), en tono de Dualito
    return {
      pasos: [
        { txt: "Coge aire por la nariz. 1, 2, 3, 4", s: 4, fase: "in" },
        { txt: "Un poco más, hasta llenar", s: 2, fase: "in2" },
        { txt: "Aguanta. 1, 2, 3, 4", s: 4, fase: "hold" },
        { txt: "Suelta el aire despacio por la boca", s: 6, fase: "out" }
      ],
      vueltas: 3,
      final: "Listo. Si quieres, lo hablamos en clase."
    };
  }
  function escribir() { return { txt: "Abrir mis mensajes", link: URL_MENSAJES, top: true }; }
  function sinRespuesta(texto) {
    return { texto: "Eso lo sabe tu profe.", boton: "Escribir a Alberto", link: URL_MENSAJES, top: true };
  }

  window.DualitoPreguntar = { temas: temas, buscar: buscar, fechas: fechas, sinRespuesta: sinRespuesta, lista: lista, respirar: respirar, escribir: escribir, _norm: norm1, _tokens: tokens, _dist: dist };
})();

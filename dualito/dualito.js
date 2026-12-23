/* Dualito · interfaz y flujos (Aprender, Ayudar, Preguntar, Dormir, Despertar).
   Usa: DualitoRobot, DualitoEstado, DualitoFrases, DualitoPreguntar, DUALITO_DATA.
   Todo el texto de usuario entra con textContent. Sin sonido, sin dependencias. */
(function () {
  "use strict";
  var W = window, doc = document;
  function $(id) { return doc.getElementById(id); }
  function el(tag, cls, txt) { var e = doc.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }

  /* ---------- parámetros ---------- */
  var q = new URLSearchParams(location.search);
  var nivel = (q.get("nivel") || (location.pathname.match(/\/(basica|medio|superior)\/?$/) || [])[1] || "medio").toLowerCase();
  if (!/^(basica|medio|superior)$/.test(nivel)) nivel = "medio";
  var nombreURL = (q.get("n") || "").replace(/[^A-Za-zÀ-ÿñÑ'’\- ]/g, "").trim().split(/\s+/)[0] || "";
  nombreURL = nombreURL.slice(0, 24);
  var hoy = new Date(), mf = /^(\d{4})-(\d{2})-(\d{2})$/.exec(q.get("fecha") || "");
  if (mf) hoy = new Date(+mf[1], +mf[2] - 1, +mf[3], 10, 0, 0);
  var hora = q.get("hora") != null && !isNaN(+q.get("hora")) ? +q.get("hora") : hoy.getHours();
  var reduce = !!(W.matchMedia && W.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var rapido = q.get("rapido") === "1";
  var TOPE_DIA = 12;
  var URL_MENSAJES = "https://aulavirtual33.educa.madrid.org/ies.luisbraille.coslada/message/index.php";
  var E = W.DualitoEstado, F = W.DualitoFrases || {}, P = W.DualitoPreguntar;
  if (mf && E) E.ahora = function () { return hoy; };

  /* ---------- elementos ---------- */
  var vp = $("vp"), lista = $("msgs"), pie = $("pie"), der = $("der"), alb = $("alb"), robEl = $("rob"), bat = $("bat");
  var hoja = $("hoja"), hojaT = $("hojaT"), hojaC = $("hojaC"), hojaB = $("hojaB");
  var pbs = {}; [].forEach.call(pie.querySelectorAll(".pb"), function (b) { pbs[b.getAttribute("data-a")] = b; });

  /* ---------- estado ---------- */
  var S = null, R = null, DATA = (W.DUALITO_DATA || {})[nivel] || { conceptos: [], encargos: [] };
  var alias = nombreURL;           // nombre de pila con el que se habla
  var avisoCansado = false;
  var gen = 0, cola = Promise.resolve(), CANCEL = { cancelado: true }, memTope = 0;

  function robot(e) { try { if (R) R.estado(e); } catch (x) {} }
  var fijo = null;
  function base() { robot(fijo || (S && S.energia < 40 ? "cansado" : "neutro")); }
  function breve(e) { robot(e); setTimeout(function () { base(); }, 1600); }
  function tituloDe(id) { var t = id; (DATA.conceptos || []).forEach(function (c) { if (c.id === id) t = c.titulo; }); return t; }
  function azar(l) { return l && l.length ? l[Math.floor(Math.random() * l.length)] : ""; }
  function espera(ms) { return new Promise(function (r) { setTimeout(r, reduce || rapido ? 0 : ms); }); }

  function pintaEnergia() {
    var s = S ? S.energiaSeg() : 4;
    [].forEach.call(bat.children, function (i, k) { i.className = k < s ? "on" : ""; });
    bat.setAttribute("aria-label", "Energía de Dualito: " + s + " de 4");
    bat.className = "bat" + (s <= 1 ? " baja" : "");
    try { if (R) R.energia(s); } catch (x) {}
    pbs.ayudar.classList.toggle("pide", !!(S && S.olvidados().length));
  }

  /* ---------- cola de mensajes (con «escribiendo…») y cancelación ---------- */
  function enq(g, fn) {
    var p = cola.then(function () { if (g !== gen) throw CANCEL; return fn(); });
    cola = p.catch(function () {});
    return p;
  }
  function abajo() { vp.scrollTo({ top: vp.scrollHeight, behavior: reduce ? "auto" : "smooth" }); }
  function pon(li) {
    lista.appendChild(li);
    while (lista.children.length > 40) lista.removeChild(lista.firstChild);
    abajo();
  }
  function fin(p) { return p.catch(function (e) { if (e !== CANCEL && W.console) console.error(e); }); }
  function nuevaGen() {
    gen++; fijo = null;
    [].forEach.call(lista.querySelectorAll(".typing-li,.opc-li"), function (n) { n.parentNode.removeChild(n); });
    cierraHoja(true);
    return gen;
  }

  /* di(g, texto|nodo|fn(bubble), cls) -> promesa con el li */
  function di(g, contenido, cls, enlace) {
    return enq(g, function () {
      var li = el("li", "msg typing-li"), t = el("span", "typing");
      t.setAttribute("aria-hidden", "true"); t.innerHTML = "<i></i><i></i><i></i>";   // plantilla fija, sin datos
      li.appendChild(t); pon(li); robot("habla");
      var n = typeof contenido === "string" ? contenido.length : 40;
      return espera(Math.min(1100, 450 + n * 8)).then(function () {
        if (g !== gen) { if (li.parentNode) li.parentNode.removeChild(li); throw CANCEL; }
        li.className = "msg"; li.textContent = "";
        var b = el("div", "bubble" + (cls ? " " + cls : ""));
        if (typeof contenido === "string") b.textContent = contenido; else if (typeof contenido === "function") contenido(b);
        li.appendChild(b);
        if (enlace) li.appendChild(enlaceEl(enlace));
        base(); abajo();
        return li;
      });
    });
  }
  function enlaceEl(en) {
    var a = el("a", "blink"); a.href = en.link; a.target = en.top ? "_top" : "_blank"; if (!en.top) a.rel = "noopener";
    a.appendChild(el("span", "", en.txt));
    a.insertAdjacentHTML("beforeend", '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>');
    return a;
  }
  function yo(texto) {
    var li = el("li", "msg yo"); li.appendChild(el("div", "bubble", texto)); pon(li); return li;
  }
  function quita(n) { if (n && n.parentNode) n.parentNode.removeChild(n); }

  /* elige(g, items, o) -> promesa {i, item}. item: {txt, cls, accion(), toggle, lista}
     o: {mantener, eco, titulo, extra(li)} */
  function elige(g, items, o) {
    o = o || {};
    var res, prom = new Promise(function (r) { res = r; }), li;
    return enq(g, function () {
      li = el("li", "msg opc-li" + (o.clase ? " " + o.clase : "")); var box = el("div", "opc");
      if (o.titulo) box.appendChild(el("p", "tit", o.titulo));
      var foco = null;
      items.forEach(function (it, i) {
        var b = el("button", "op" + (it.cls ? " " + it.cls : "") + (it.lista ? " lista" : ""), it.txt); b.type = "button";
        if (it.toggle) { b.classList.add("chip"); b.setAttribute("aria-pressed", "false"); }
        b.style.animationDelay = (reduce ? 0 : i * 50) + "ms";
        b.onclick = function () {
          if (g !== gen) return;
          if (it.toggle) { b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") === "true" ? "false" : "true"); return; }
          if (it.accion) { it.accion(b); return; }
          if (it.apagado) return;
          if (!o.mantener) { quita(li); if (o.eco !== false) yo(it.txt); }
          res({ i: i, item: it, btn: b, li: li });
        };
        it._b = b; box.appendChild(b); if (!foco && !it.toggle) foco = b;
      });
      if (o.extra) o.extra(box);
      li.appendChild(box); pon(li); li._box = box; li._items = items; o.li = li;
      if (o.alRender) o.alRender(li);
    }).then(function () { return prom; });
  }

  /* burbuja inmediata colocada justo antes de las opciones (feedback al fallar) */
  function avisoAntes(o, texto, cls) {
    var li = el("li", "msg"); li.appendChild(el("div", "bubble" + (cls ? " " + cls : ""), texto));
    if (o.li && o.li.parentNode) lista.insertBefore(li, o.li); else pon(li);
    abajo(); return li;
  }

  /* ---------- hoja (libreta / ficha) ---------- */
  var focoPrevio = null;
  function abreHoja(titulo, cuerpoFn, botones) {
    focoPrevio = doc.activeElement;
    hojaT.textContent = titulo; hojaC.textContent = ""; hojaB.textContent = "";
    cuerpoFn(hojaC);
    botones.forEach(function (bt) {
      var b = el("button", "op" + (bt.cls ? " " + bt.cls : ""), bt.txt); b.type = "button"; b.onclick = function () { bt.fn(b); }; hojaB.appendChild(b);
    });
    hoja._noEsc = false; hoja.hidden = false; try { pie.inert = true; lista.inert = true; } catch (e) {}
    var f = hojaB.querySelector("button"); if (f) f.focus();
  }
  function cierraHoja(sinFoco) {
    if (hoja.hidden) return;
    hoja.hidden = true; try { pie.inert = false; lista.inert = false; } catch (e) {}
    if (!sinFoco && focoPrevio && focoPrevio.focus) focoPrevio.focus();
  }
  doc.addEventListener("keydown", function (e) { if (e.key === "Escape") { if (!hoja.hidden) { if (!hoja._noEsc) cierraHoja(); } else if (resp.classList.contains("on")) cerrarResp(); } });

  function copia(texto, boton, nodoSel) {
    var ok = false, etiqueta = boton.getAttribute("data-et") || boton.textContent;
    boton.setAttribute("data-et", etiqueta);
    function hecho(bien) {
      boton.textContent = bien ? "Copiada" : "Selecciónala y copia";
      if (!bien && nodoSel) seleccion(nodoSel);
      setTimeout(function () { boton.textContent = etiqueta; }, 2500);
    }
    function respaldo() {
      var ta = el("textarea"); ta.value = texto; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;top:0;left:0;opacity:0;";
      doc.body.appendChild(ta); ta.select(); try { ta.setSelectionRange(0, texto.length); } catch (e) {}
      try { ok = doc.execCommand("copy"); } catch (e) { ok = false; }
      doc.body.removeChild(ta); hecho(ok);
    }
    if (W.navigator.clipboard && W.navigator.clipboard.writeText) { W.navigator.clipboard.writeText(texto).then(function () { hecho(true); }, respaldo); }
    else respaldo();
  }
  function seleccion(n) { try { var r = doc.createRange(); r.selectNodeContents(n); var s = W.getSelection(); s.removeAllRanges(); s.addRange(r); } catch (e) {} }

  /* ---------- libreta ---------- */
  function textoLibreta() {
    if (!S || !S.libreta.length) return "";
    return "Mi libreta · Dualito\n" + S.libreta.map(function (l) { return "• " + tituloDe(l.c) + ": " + l.txt; }).join("\n");
  }
  function miLibreta() {
    var t = textoLibreta();
    abreHoja("Mi libreta", function (c) {
      if (!t) { c.appendChild(el("p", "", "Todavía está vacía. Se llena cuando explicas bien un concepto.")); return; }
      var ta = el("textarea", "lib", t); ta.readOnly = true; ta.rows = 5; ta.setAttribute("aria-label", "Texto de tu libreta"); c.appendChild(ta);
    }, (t ? [{ txt: "Copiar", cls: "prim", fn: function (b) { copia(t, b, hojaC.querySelector("textarea")); var ta = hojaC.querySelector("textarea"); if (ta) { ta.focus(); ta.select(); } } }] : []).concat([{ txt: "Cerrar", cls: "sec", fn: function () { cierraHoja(); } }]));
  }

  /* ---------- almacenamiento ---------- */
  function topeLeer() {
    var k = "dualito-v1-tope-" + nivel, d = hoy.toDateString();
    try { var o = JSON.parse(localStorage.getItem(k)); if (o && o.d === d) return Math.max(memTope, o.n | 0); } catch (e) {}
    return memTope;
  }
  function topeSuma() {
    memTope = topeLeer() + 1;
    try { localStorage.setItem("dualito-v1-tope-" + nivel, JSON.stringify({ d: hoy.toDateString(), n: memTope })); } catch (e) {}
  }

  /* ---------- pie: 4 botones ---------- */
  function marca(a) { Object.keys(pbs).forEach(function (k) { pbs[k].setAttribute("aria-pressed", k === a ? "true" : "false"); }); }
  [].forEach.call(pie.querySelectorAll(".pb"), function (b) {
    b.addEventListener("click", function () { ir(b.getAttribute("data-a")); });
  });
  function ir(a) {
    var g = nuevaGen(); marca(a);
    var p = a === "aprender" ? aprender(g) : a === "ayudar" ? ayudar(g) : a === "preguntar" ? preguntar(g) : dormir(g);
    fin(p);
  }

  /* ============================ APRENDER ============================ */
  function aprender(g) {
    if (topeLeer() >= TOPE_DIA) return tope(g);
    var olv = S.olvidados().length;
    var p = di(g, S.energia < 40 && olv ? "Voy justo de memoria." : "Encargos del jefe. Vamos con ellos.");
    return p.then(function () { return paso(g); });
  }
  function tope(g) {
    return di(g, "Hoy ya hemos hecho mucho. Descanso.").then(function () {
      return di(g, "Preguntar sigue abierto cuando quieras.");
    }).then(function () { robot("cansado"); return elige(g, [{ txt: "Preguntar" }, { txt: "Dormir", cls: "sec" }, { txt: "Mi libreta", cls: "sec", accion: miLibreta }], { eco: false, mantener: false }); })
      .then(function (r) { ir(r.item.txt === "Preguntar" ? "preguntar" : "dormir"); });
  }
  function seguirOpciones(g, extra) {
    var items = [];
    if (extra && extra.chips) extra.chips.forEach(function (c) { items.push({ txt: c, toggle: true }); });
    items.push({ txt: "Seguir" }); items.push({ txt: "Mi libreta", cls: "sec", accion: miLibreta });
    return elige(g, items, { eco: false, titulo: extra && extra.chips ? "Criterio (opcional)" : null });
  }
  function paso(g) {
    if (topeLeer() >= TOPE_DIA) return tope(g);
    var n = S.siguienteAprender();
    if (!n) {
      return di(g, "Hoy no me quedan encargos.").then(function () {
        return elige(g, [{ txt: "Preguntar" }, { txt: "Mi libreta", cls: "sec", accion: miLibreta }, { txt: "Dormir", cls: "sec" }], { eco: false });
      }).then(function (r) { ir(r.item.txt === "Preguntar" ? "preguntar" : "dormir"); });
    }
    var p = n.fase === "visto" ? visto(g, n) : encargo(g, n);
    return p.then(function (chips) {
      topeSuma(); pintaEnergia();
      if (S.energia < 40 && !avisoCansado) {
        avisoCansado = true; robot("cansado");
        return di(g, "Me quedo sin memoria. ¿Me ayudas?").then(function () {
          return elige(g, [{ txt: "Ayudar" }, { txt: "Sigo con esto", cls: "sec" }], { eco: false });
        }).then(function (r) { if (r.i === 0) { ir("ayudar"); throw CANCEL; } return paso2(g, chips); });
      }
      return paso2(g, chips);
    });
  }
  function paso2(g, chips) {
    if (topeLeer() >= TOPE_DIA) return tope(g);
    return seguirOpciones(g, chips ? { chips: chips } : null).then(function () { return paso(g); });
  }

  function visto(g, n) {
    var c = n.concepto;
    return di(g, function (b) {
      b.classList.add("tarjeta");
      b.appendChild(el("span", "et", "Concepto nuevo"));
      var t = el("span", "tt"); if (c.icono) t.appendChild(el("span", "ic", c.icono)); t.appendChild(doc.createTextNode(c.titulo)); b.appendChild(t);
      b.appendChild(el("span", "", c.visto));
    }).then(function () {
      return elige(g, [{ txt: "Entendido" }], { eco: false });
    }).then(function () { S.marcaVisto(c.id); robot("curioso"); setTimeout(base, 1200); return null; });
  }

  function encargo(g, n) {
    var e = n.encargo, fase = n.fase, opts = S.opciones(e, fase), errSpan, intentos = 0, libAntes = S.libreta.length, rr = null;
    var bEnc = null, oo = { eco: false, mantener: true };
    return di(g, function (b) {
      bEnc = b; b.classList.add("enc");
      b.appendChild(el("span", "", S.situacion(e)));
      errSpan = el("span", "errl"); errSpan.style.display = "block"; errSpan.style.marginTop = "5px";
      var lb = el("span", "lb", "Yo haría: "); lb.style.color = "#55555e";
      errSpan.appendChild(lb); errSpan.appendChild(el("s", "tach", S.error(e)));
      b.appendChild(errSpan);
      if (fase === "probado" && e.pista) { var pi = el("span", "", "Pista: " + S.pista(e)); pi.style.cssText = "display:block;margin-top:5px;font-size:13.5px;color:#55555e"; b.appendChild(pi); }
    }).then(function () {
      var corr = -1; opts.forEach(function (o, i) { if (o.ok) corr = i; });
      var items = opts.map(function (o) { return { txt: o.txt, lista: true }; });
      var fin_, prom = new Promise(function (r) { fin_ = r; });
      items.forEach(function (it, i) {
        it.accion = function (b) {
          if (g !== gen || it.apagado) return;
          if (i === corr) {
            if (intentos === 0) rr = S.responde(e.id, i, fase);
            fin_(i); return;
          }
          if (intentos === 0) rr = S.responde(e.id, i, fase);
          intentos++;
          it.apagado = true; b.classList.add("apaga"); b.setAttribute("aria-disabled", "true");
          items[corr]._b.classList.add("sugiere");
          if (intentos === 1) { avisoAntes(oo, azar(F.fallo) || "Casi, mira la respuesta marcada."); breve("curioso"); }
          pintaEnergia();
        };
      });
      fin(elige(g, items, oo));
      return prom;
    }).then(function () {
      // acierto: se oculta el error tachado, desaparecen las opciones y queda la correcta + porque
      quita(errSpan); [].forEach.call(lista.querySelectorAll(".opc-li"), quita);
      var corr = ""; opts.forEach(function (o) { if (o.ok) corr = o.txt; });
      return di(g, function (b) {
        b.classList.add("res");
        b.appendChild(el("span", "lb", "Correcta"));
        b.appendChild(el("span", "", corr));
        if (e.porque) b.appendChild(el("span", "pq", "Porque " + lcFirst(S.porque(e))));
      });
    }).then(function () {
      pintaEnergia();
      var frases = (F.acierto || []).filter(function (f) { return !/anot|apunt|libreta|Registrada/i.test(f); });
      var anotado = S.libreta.length > libAntes;
      return di(g, (intentos ? "Bien. Ya lo tienes." : (azar(frases) || "Eso encaja."))).then(function () {
        breve("feliz");
        if (anotado) return di(g, "Anotado en tu libreta.");
      });
    }).then(function () {
      return nivel === "superior" && e.chips && e.chips.length ? e.chips : null;
    });
  }
  function lcFirst(s) { s = String(s || ""); return s.charAt(0).toLowerCase() + s.slice(1); }

  /* ============================ AYUDAR ============================ */
  function ayudar(g) {
    var n = S.siguienteAyudar();
    if (!n) {
      return di(g, "No se me ha ido nada.").then(function () {
        return di(g, "Mi memoria está completa.");
      }).then(function () { return elige(g, [{ txt: "Aprender" }, { txt: "Mi libreta", cls: "sec", accion: miLibreta }], { eco: false }); })
        .then(function () { ir("aprender"); });
    }
    return ayudaUno(g, n, true);
  }
  function ayudaUno(g, n, primera) {
    var e = n.encargo, c = n.concepto, opts = S.opciones(e, "ayudar"), fallos = 0, ok_ = null, oo = { eco: false, mantener: true };
    fijo = "olvido"; robot("olvido");
    var p = di(g, primera ? (azar(F.olvido) || "Se me ha ido un concepto.") : "Se me ha ido otro.");
    return p.then(function () { return di(g, "Se me ha ido «" + c.titulo + "»."); })
      .then(function () { return di(g, (azar((F.ayuda || []).slice(0, 5)) || "Dime cómo iba.")); })
      .then(function () { return di(g, S.situacion(e), "enc"); })
      .then(function () {
        var corr = -1; opts.forEach(function (o, i) { if (o.ok) corr = i; });
        var items = opts.map(function (o) { return { txt: o.txt, lista: true }; });
        var fin_, prom = new Promise(function (r) { fin_ = r; });
        items.forEach(function (it, i) {
          it.accion = function (b) {
            if (g !== gen || it.apagado) return;
            if (i === corr) { ok_ = S.responde(e.id, i, "ayudar"); fin_(); return; }
            fallos++; it.apagado = true; b.classList.add("apaga"); b.setAttribute("aria-disabled", "true");
            items[corr]._b.classList.add("sugiere");
            if (fallos === 1) { avisoAntes(oo, (azar(F.fallo) || "Casi, mira la respuesta marcada.") + (e.pista ? " Pista: " + S.pista(e) : "")); breve("curioso"); }
          };
        });
        fin(elige(g, items, oo));
        return prom;
      }).then(function () {
        [].forEach.call(lista.querySelectorAll(".opc-li"), quita);
        var corr = ""; opts.forEach(function (o) { if (o.ok) corr = o.txt; });
        pintaEnergia();
        return di(g, function (b) {
          b.classList.add("res"); b.appendChild(el("span", "lb", "Recordado"));
          b.appendChild(el("span", "", corr));
          if (e.porque) b.appendChild(el("span", "pq", "Porque " + lcFirst(S.porque(e))));
        });
      }).then(function () {
        fijo = null; breve("feliz"); var sig = S.siguienteAyudar();
        if (sig) {
          return elige(g, [{ txt: "Otro concepto" }, { txt: "Mi libreta", cls: "sec", accion: miLibreta }, { txt: "Basta por ahora", cls: "sec" }], { eco: false }).then(function (r) {
            if (r.i === 0) return ayudaUno(g, sig, false);
            return di(g, "Vale. Guardo lo recuperado.").then(function () { base(); });
          });
        }
        return iluminar(g);
      });
  }
  function iluminar(g) {
    alb.classList.remove("ilumina"); void alb.offsetWidth; alb.classList.add("ilumina");
    robEl.classList.remove("late"); void robEl.offsetWidth; robEl.classList.add("late");
    fijo = null; breve("feliz"); pintaEnergia();
    return di(g, "Ya me acuerdo de todo. Gracias por el turno.").then(function () {
      return elige(g, [{ txt: "Aprender" }, { txt: "Mi libreta", cls: "sec", accion: miLibreta }], { eco: false });
    }).then(function () { ir("aprender"); });
  }

  /* ============================ PREGUNTAR ============================ */
  function preguntar(g) {
    return di(g, "¿Qué necesitas?").then(function () { return tarjetaPreguntar(g, false); });
  }
  var anclaP = null;
  function aAncla() {
    if (!anclaP || !anclaP.parentNode) return;
    var t = anclaP.getBoundingClientRect().top - vp.getBoundingClientRect().top + vp.scrollTop - 6;
    vp.scrollTo({ top: Math.max(0, t), behavior: reduce ? "auto" : "smooth" }); anclaP = null;
  }
  function tarjetaPreguntar(g, compacta) {
    [].forEach.call(lista.querySelectorAll(".tarj"), quita);
    if (compacta) {
      var otra = { txt: "Otra consulta", cls: "sec", accion: function () { if (g !== gen) return; quita(otra._b.closest(".opc-li")); anclaP = null; tarjetaPreguntar(g, false); } };
      return fin(elige(g, [otra], { eco: false, mantener: true, clase: "tarj", alRender: function () { setTimeout(aAncla, 60); } }));
    }
    var items = (P ? P.temas() : []).map(function (t) { return { txt: t.titulo, cls: "sec", tema: t.id }; });
    var inp = null;
    var pr = elige(g, items, {
      eco: false, mantener: true, clase: "tarj", titulo: "Elige un tema o escribe una palabra",
      extra: function (box) {
        var f = el("form", "busca"); f.setAttribute("role", "search"); f.noValidate = true;
        inp = el("input"); inp.type = "text"; inp.maxLength = 80; inp.setAttribute("aria-label", "Buscar"); inp.placeholder = "Buscar: examen, albarán, caja…"; inp.autocomplete = "off";
        var b = el("button", "op prim", "Buscar"); b.type = "submit";
        f.appendChild(inp); f.appendChild(b);
        f.onsubmit = function (ev) { ev.preventDefault(); var t = inp.value.trim(); if (!t || g !== gen) return; respuestaBusqueda(g, t); };
        box.appendChild(f);
      }
    });
    items.forEach(function (it) {
      it.accion = function () { if (g !== gen) return; tema(g, it.tema, it.txt); };
    });
    return fin(pr);
  }
  function tema(g, id, txt) {
    [].forEach.call(lista.querySelectorAll(".opc-li"), quita); anclaP = yo(txt);
    var h;
    if (id === "fechas") {
      var fs = P.fechas(nivel, hoy);
      h = fs.length ? fs.slice(0, 5).reduce(function (p, f) { return p.then(function () { return di(g, f); }); }, Promise.resolve())
        : di(g, "No veo fechas en los próximos 15 días.");
    } else if (id === "examen" || id === "como") {
      var ls = P.lista(id === "examen" ? "examen" : "como", nivel, hoy);
      if (id === "como") h = di(g, "Elige uno o escribe qué hay que hacer.");
      else h = di(g, ls.length ? "Esto tengo sobre exámenes." : "No tengo datos de examen. Pregunta al profe.");
      h = h.then(function () { return muestraLista(g, ls, id); });
    } else if (id === "respirar") {
      h = di(g, "Respiramos un momento.").then(function () { return respira(g); });
    } else if (id === "escribir") {
      var en = P.escribir();
      h = di(g, "Te dejo el enlace a Mensajes.", null, en);
    } else h = Promise.resolve();
    return fin(h.then(function () { return tarjetaPreguntar(g, id !== "como"); }));
  }
  function muestraLista(g, ls, id) {
    if (!ls.length) return Promise.resolve();
    var items = ls.slice(0, 6).map(function (r) { return { txt: r.titulo, lista: true, r: r }; });
    items.forEach(function (it) { it.accion = function () { if (g !== gen) return; [].forEach.call(lista.querySelectorAll(".opc-li"), quita); anclaP = yo(it.r.titulo); fin(muestra(g, [it.r], true).then(function () { return tarjetaPreguntar(g, true); })); }; });
    fin(elige(g, items, { eco: false, mantener: true }));
    return Promise.resolve();
  }
  function respuestaBusqueda(g, texto) {
    [].forEach.call(lista.querySelectorAll(".opc-li"), quita); anclaP = yo(texto);
    var res = P.buscar(texto, { nivel: nivel, hoy: hoy });
    var h;
    if (!res.length) {
      var s = P.sinRespuesta(texto);
      h = di(g, (s && s.texto) || "Eso lo sabe tu profe.", null, { link: (s && s.link) || URL_MENSAJES, txt: (s && s.boton) || "Escribir a Alberto", top: true });
    } else if (res.ambiguo && res.pregunta) {
      h = di(g, res.pregunta).then(function () {
        var items = res.slice(0, 2).map(function (r) { return { txt: r.titulo, lista: true, r: r }; });
        items.forEach(function (it) { it.accion = function () { [].forEach.call(lista.querySelectorAll(".opc-li"), quita); anclaP = yo(it.r.titulo); fin(muestra(g, [it.r], true).then(function () { return tarjetaPreguntar(g, true); })); }; });
        fin(elige(g, items, { eco: false, mantener: true }));
        return tarjetaPreguntar(g, true);
      });
      return fin(h);
    } else h = muestra(g, [res[0]], true);
    return fin(h.then(function () { return tarjetaPreguntar(g, true); }));
  }
  function muestra(g, rs, conMas) {
    var r = rs[0];
    return di(g, function (b) { b.appendChild(el("b", "", r.titulo)); b.appendChild(el("br")); b.appendChild(doc.createTextNode(r.corta || "")); }).then(function () {
      if (conMas && r.mas) {
        var it = { txt: "Ver más", cls: "sec", accion: function () { if (g !== gen) return; var l = it._b.closest(".opc-li"); quita(l); fin(di(g, r.mas)); } };
        fin(elige(g, [it], { eco: false, mantener: true }));
      }
    });
  }

  /* ---------- respirar ---------- */
  var resp = $("resp"), circ = $("circ"), rt = $("rt"), vu = $("vu"), tResp = null, finResp = null, focoResp = null;
  function cerrarResp() {
    clearTimeout(tResp); resp.classList.remove("on"); resp.setAttribute("aria-hidden", "true"); try { der.inert = false; } catch (e) {}
    if (focoResp && focoResp.focus) focoResp.focus();
    var f = finResp; finResp = null; if (f) f();
  }
  $("salir").onclick = cerrarResp;
  function respira(g) {
    var cfg = P.respirar();
    return enq(g, function () {
      return new Promise(function (done) {
        finResp = done; focoResp = doc.activeElement;
        var i = 0, v = 0;
        circ.style.transition = "none"; circ.className = "circ out"; void circ.offsetWidth; circ.style.transition = "";
        rt.textContent = ""; resp.classList.add("on"); resp.setAttribute("aria-hidden", "false"); try { der.inert = true; } catch (e) {}
        $("salir").focus();
        (function step() {
          if (v >= cfg.vueltas) { cerrarResp(); return; }
          var s = cfg.pasos[i]; circ.className = "circ " + s.fase; rt.textContent = s.txt; vu.textContent = (v + 1) + " de " + cfg.vueltas;
          tResp = setTimeout(function () { i++; if (i >= cfg.pasos.length) { i = 0; v++; } step(); }, rapido ? 300 : s.s * 1000);
        })();
      });
    }).then(function () { return di(g, cfg.final || "Listo."); });
  }

  /* ============================ DORMIR ============================ */
  function nombreCompleto() { var n = (S.nombre || "").trim(); return /\S+\s+\S+/.test(n) ? n : ""; }
  function formCampos(g, campos, botones) {
    /* campos: [{id, etiqueta, ph, valor}] ; botones: [{txt, cls, fn(valores)}] */
    return enq(g, function () {
      var li = el("li", "msg opc-li"), box = el("div", "campos"), inputs = {};
      campos.forEach(function (c) {
        var l = el("label", "", c.etiqueta); var i = el("input", "campo"); i.type = "text"; i.id = "c-" + c.id; l.htmlFor = i.id; i.placeholder = c.ph || ""; i.autocomplete = "off"; i.maxLength = 80;
        if (c.valor) i.value = c.valor; if (c.mayus) i.setAttribute("autocapitalize", "characters"); i.spellcheck = false;
        inputs[c.id] = i; box.appendChild(l); box.appendChild(i);
      });
      var fila = el("div", "opc");
      botones.forEach(function (b) {
        var x = el("button", "op" + (b.cls ? " " + b.cls : ""), b.txt); x.type = "button";
        x.onclick = function () { if (g !== gen) return; var v = {}; Object.keys(inputs).forEach(function (k) { v[k] = inputs[k].value; }); b.fn(v, li); };
        fila.appendChild(x);
      });
      box.appendChild(fila);
      var f = el("form"); f.onsubmit = function (ev) { ev.preventDefault(); fila.firstChild.click(); }; f.appendChild(box);
      li.appendChild(f); pon(li);
      var primero = campos[0] && inputs[campos[0].id]; if (primero && !rapido) primero.focus({ preventScroll: true });
    });
  }
  function dormir(g) {
    robot("pensando");
    if (!nombreCompleto()) {
      return di(g, "Cierro turno. Para tu ficha: nombre y apellidos.").then(function () {
        return formCampos(g, [{ id: "nom", etiqueta: "Nombre y apellidos", ph: "Marta López Ruiz", valor: S.nombre && S.nombre !== S.alias ? S.nombre : (S.alias || "") }],
          [{ txt: "Crear mi ficha", cls: "prim", fn: function (v, li) {
            var t = (v.nom || "").trim().replace(/\s+/g, " ");
            if (!/\S+\s+\S+/.test(t)) { di(g, "Faltan los apellidos. Nombre y apellidos, por favor."); return; }
            quita(li); S.ponNombre(t); fin(muestraFicha(g));
          } }]);
      });
    }
    return muestraFicha(g);
  }
  function muestraFicha(g) {
    var ficha = S.dormir(); robot("dormido");
    return di(g, azar(F.dormir) || "Sin tu ficha, nadie me enciende.").then(function () {
      return enq(g, function () {
        abreHoja("Tu ficha de turno", function (c) {
          var f = el("p", "ficha-g", ficha); f.id = "fichaG"; f.setAttribute("aria-label", "Tu ficha: " + ficha.split("").join(" ")); c.appendChild(f);
          c.appendChild(el("p", "nota", "Sin tu ficha, nadie me enciende. Guárdala como guardas lo que te importa."));
          if (S.sinGuardado) c.appendChild(el("p", "nota", S.aviso + "."));
        }, [
          { txt: "Copiar ficha", cls: "prim", fn: function (b) { copia(ficha, b, $("fichaG")); } },
          { txt: "Despertar", cls: "sec", fn: function () { cierraHoja(true); despierta(g); } }
        ]);
        hoja._noEsc = true; pbs.dormir.setAttribute("aria-pressed", "true");
      });
    });
  }
  function despierta(g0) {
    var g = nuevaGen(); marca("");
    robot("despierta"); pintaEnergia();
    fin(di(g, azar((F.despertar || []).filter(function (f) { return !/cu[eé]ntame|hicimos/i.test(f); })) || "Turno nuevo. Arranco con calma.").then(function () { base(); return elige(g, [{ txt: "Aprender" }, { txt: "Preguntar", cls: "sec" }], { eco: false }); })
      .then(function (r) { ir(r.i === 0 ? "aprender" : "preguntar"); }));
  }

  /* ============================ DESPERTAR con ficha ============================ */
  function normFicha(t) {
    return String(t || "").replace(/[\u2010-\u2015\u2212]/g, "-").replace(/\s+/g, "").toUpperCase();
  }
  function pideFicha(g) {
    robot("curioso");
    return di(g, "Pega tu ficha y escribe tu nombre.").then(function () {
      return formCampos(g, [
        { id: "nom", etiqueta: "Nombre y apellidos", ph: "Marta López Ruiz" },
        { id: "fic", etiqueta: "Ficha", ph: "XXXX-XXXXX-xxxx-XX", mayus: true }
      ], [
        { txt: "Despertar", cls: "prim", fn: function (v, li) {
          var nom = (v.nom || "").trim().replace(/\s+/g, " "), r = E.despertarFicha(normFicha(v.fic), nom, nivel);
          if (r && r.ok) {
            quita(li); S = r.S; if (!S.alias) S.ponNombre(nom); alias = S.alias || alias;
            pintaEnergia(); robot("despierta");
            fin(di(g, azar(F.despertar) || "Ficha recibida. Retomo el turno.").then(function () { return queHicimos(g); }));
          } else { robot("curioso"); di(g, "Casi. Mírala otra vez."); }
        } },
        { txt: "No la tengo", cls: "sec", fn: function (v, li) {
          quita(li); var nom = (v.nom || "").trim().replace(/\s+/g, " ");
          try { E.olvidar(); } catch (e) {}
          S = E.init({ nivel: nivel, nombre: nom || alias, data: DATA }); S.gasta(100); alias = S.alias || alias;
          pintaEnergia(); robot("cansado");
          fin(di(g, "Despierto con poca memoria. Vamos con calma.").then(function () {
            return elige(g, [{ txt: "Aprender" }, { txt: "Preguntar", cls: "sec" }], { eco: false });
          }).then(function (r) { ir(r.i === 0 ? "aprender" : "preguntar"); }));
        } }
      ]);
    });
  }
  function queHicimos(g) {
    base();
    var cs = (DATA.conceptos || []).filter(function (c) { return S.conceptos[c.id] && S.conceptos[c.id].e >= 1; });
    cs.sort(function (a, b) { return S.conceptos[b.id].e - S.conceptos[a.id].e || b.orden - a.orden; });
    var ops = cs.slice(0, 3).map(function (c) { return { txt: c.titulo, lista: true }; });
    if (ops.length < 2) {
      return di(g, "Empezamos desde el principio.").then(function () { return elige(g, [{ txt: "Aprender" }, { txt: "Preguntar", cls: "sec" }], { eco: false }); })
        .then(function (r) { ir(r.i === 0 ? "aprender" : "preguntar"); });
    }
    return di(g, "¿Qué hicimos la última vez?").then(function () { return elige(g, ops, {}); })
      .then(function () { return di(g, "Eso. Seguimos."); })
      .then(function () { return elige(g, [{ txt: "Aprender" }, { txt: "Preguntar", cls: "sec" }], { eco: false }); })
      .then(function (r) { ir(r.i === 0 ? "aprender" : "preguntar"); });
  }

  /* ============================ INICIO ============================ */
  function troceaSaludo(t) { return String(t || "").match(/[^.]+\.?/g) || []; }
  function inicio() {
    var g = gen;
    if (!E || !W.DualitoRobot) { robEl.textContent = ""; }
    try { R = W.DualitoRobot.mount(robEl, { nivel: nivel, tam: 110 }); } catch (e) { R = null; }
    if (E) {
      S = E.init({ nivel: nivel, nombre: nombreURL, data: DATA });
      var rec = S.recuerda();
      if (nombreURL && rec && E.normaliza(rec) !== E.normaliza(nombreURL)) {
        E.olvidar(); S = E.init({ nivel: nivel, nombre: nombreURL, data: DATA });
      }
    }
    // frase del día
    var bv = F.bienvenida || [], dia = Math.floor(Date.UTC(hoy.getFullYear(), hoy.getMonth(), hoy.getDate()) / 864e5);
    $("frase").textContent = bv.length ? bv[dia % bv.length] : "";
    pintaEnergia(); base();

    var rec2 = S.recuerda(), pregunta = !nombreURL && rec2;
    if (nombreURL) alias = nombreURL;
    var saludo = (F.saludo ? F.saludo(nivel, hoy, hora, pregunta ? "" : alias) : "Hola.");
    var p = di(g, saludo);
    if (S.sinGuardado) p = p.then(function () { return di(g, S.aviso + "."); });
    if (pregunta) {
      p = p.then(function () { return di(g, "¿Eres " + rec2 + "?"); }).then(function () {
        return elige(g, [{ txt: "Sí" }, { txt: "No soy yo", cls: "sec" }], {});
      }).then(function (r) {
        if (r.i === 0) { alias = rec2; return di(g, "Bien, " + rec2 + ". Seguimos."); }
        E.olvidar(); S = E.init({ nivel: nivel, nombre: "", data: DATA }); pintaEnergia(); base(); alias = "";
        return di(g, "Vale. Empezamos de cero.").then(function () { return ofreceFicha(g); });
      });
    } else if (!rec2 && !(S.vistas && Object.keys(S.vistas).length)) {
      p = p.then(function () { return ofreceFicha(g); });
    }
    fin(p);
  }
  function ofreceFicha(g) {
    return elige(g, [{ txt: "Tengo mi ficha", cls: "sec" }], { eco: false, mantener: false }).then(function () { var g2 = nuevaGen(); marca(""); return pideFicha(g2); });
  }

  W.__dualito = { estado: function () { return S; }, gen: function () { return gen; } };
  inicio();
})();

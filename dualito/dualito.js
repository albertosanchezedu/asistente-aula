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
  var nombreURL = (q.get("n") || "").replace(/[<>"&=\/\\{}%;()\d]/g, "").trim().split(/\s+/)[0] || "";
  if (/^(firstname|null|undefined)$/i.test(nombreURL)) nombreURL = "";
  nombreURL = nombreURL.slice(0, 24);
  var dbg = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var hoy = new Date(), mf = dbg ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(q.get("fecha") || "") : null;
  if (mf) hoy = new Date(+mf[1], +mf[2] - 1, +mf[3], 10, 0, 0);
  var hora = dbg && q.get("hora") != null && !isNaN(+q.get("hora")) ? +q.get("hora") : hoy.getHours();
  var reduce = !!(W.matchMedia && W.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var rapido = dbg && q.get("rapido") === "1";
  var TOPE_DIA = 12;
  var URL_MENSAJES = "https://aulavirtual33.educa.madrid.org/ies.luisbraille.coslada/message/index.php";
  var E = W.DualitoEstado, F = W.DualitoFrases || {}, P = W.DualitoPreguntar;
  if (mf && E) E.ahora = function () { return hoy; };


  /* ---------- elementos ---------- */
  var burb = $("burb"), zona = $("zona"), pie = $("pie"), der = $("der"), escena = $("escena"), robEl = $("rob"), bat = $("bat"), chat = $("chat"), tocar = $("tocar"), tip = $("tip");
  doc.documentElement.setAttribute("data-fr", hora < 6 ? "noche" : hora < 14 ? "manana" : hora < 20 ? "tarde" : "noche");
  var hoja = $("hoja"), hojaT = $("hojaT"), hojaC = $("hojaC"), hojaB = $("hojaB");
  var pbs = {}; [].forEach.call(pie.querySelectorAll(".pb"), function (b) { pbs[b.getAttribute("data-a")] = b; });
  function sync() { der.classList.toggle("sola", !zona.firstChild); }
  try { new MutationObserver(sync).observe(zona, { childList: true }); } catch (e) {}
  sync();

  /* ---------- estado ---------- */
  var S = null, R = null, DATA = (W.DUALITO_DATA || {})[nivel] || { conceptos: [], encargos: [] };
  var alias = nombreURL;           // nombre de pila con el que se habla
  var avisoCansado = false;
  var gen = 0, cola = Promise.resolve(), CANCEL = { cancelado: true }, memTope = 0;

  // lo que cuenta la etiqueta del nombre en cada momento
var HACE = { pensando: "Pensando", feliz: "Lo apunta", cansado: "Batería baja", olvido: "Intenta acordarse", dormido: "Fuera de turno", caja: "Coloca un pedido", trabaja: "Prepara un pedido", lee: "Lee el catálogo", decidido: "Gracias por la ayuda" };
  function cuenta(t) { var c = $("tarj"); if (t) tip.textContent = t; c.classList.toggle("on", !!t); }
  function robot(e) { try { if (R) R.estado(e); } catch (x) {} if (e !== "habla") cuenta(HACE[e]); }
  var fijo = null;
  // en reposo hace sus cosas: mueve cajas, prepara pedidos o lee, según el grado
  var OCIO = { basica: ["caja", "lee", "caja"], medio: ["lee", "caja", "trabaja"], superior: ["trabaja", "lee", "caja"] }[nivel] || ["lee"], nOcio = 0, tOcio = 0;
  function base() {
    clearTimeout(tOcio); var b = fijo || (S && S.energia < 40 ? "cansado" : "neutro"); robot(b);
    if (b === "neutro" && !reduce) tOcio = setTimeout(function () { if (fijo) return; robot(OCIO[nOcio++ % OCIO.length]); tOcio = setTimeout(base, 9000); }, 5200);
  }
  function breve(e) { clearTimeout(tOcio); clearTimeout(tHab); robot(e); setTimeout(function () { base(); }, 2000); }
  function tituloDe(id) { var t = id; (DATA.conceptos || []).forEach(function (c) { if (c.id === id) t = c.titulo; }); return t; }
  function azar(l) { return l && l.length ? l[Math.floor(Math.random() * l.length)] : ""; }
  function espera(ms) { return new Promise(function (r) { setTimeout(r, reduce || rapido ? 0 : ms); }); }
  function quita(n) { if (n && n.parentNode) n.parentNode.removeChild(n); }
  function limpia() { zona.textContent = ""; zona.scrollTop = 0; chat.classList.remove("resp-on"); }

  function pintaEnergia() {
    var n = S ? Math.round(S.energia) : 100, r0 = $("batR"), antes = bat._n == null ? n : bat._n; bat._n = n;
    r0.style.width = Math.max(6, n) + "%"; $("batN").textContent = n + " %";
    bat.classList.toggle("baja", n < 40); bat.classList.toggle("media", n >= 40 && n < 65);
    bat.setAttribute("aria-label", "Batería de Dualito: " + n + " por ciento" + (n < 40 ? ". Baja. Pulsa Recargar" : ""));
    var cl = n > antes ? "carga" : n < antes ? "gasta" : "";
    if (cl) { bat.classList.remove("carga", "gasta"); void bat.offsetWidth; bat.classList.add(cl); setTimeout(function () { bat.classList.remove(cl); }, 1900); }
    try { if (R) R.energia(n); } catch (x) {}
    var pd = !!(S && (S.olvidados().length || n < 40)); pbs.ayudar.classList.toggle("pide", pd); pie.classList.toggle("pide", pd);
  }

  /* ---------- cola de mensajes y cancelación ---------- */
  function enq(g, fn) {
    var p = cola.then(function () { if (g !== gen) throw CANCEL; return fn(); });
    cola = p.catch(function () {});
    return p;
  }
  function fin(p) { return p.catch(function (e) { if (e !== CANCEL && W.console) console.error(e); }); }
  function nuevaGen() {
    gen++; fijo = null; limpia(); cierraHoja(true);
    return gen;
  }

  var tHab = 0;
  /* burbuja ACTUAL de Dualito: la anterior se desvanece; no hay historial */
  function burbuja(contenido, cls) {
    [].forEach.call(burb.querySelectorAll(".bubble:not(.sale)"), function (o) {
      if (reduce) { quita(o); return; }
      o.classList.add("sale"); setTimeout(function () { quita(o); }, 320);
    });
    var b = el("div", "bubble" + (cls ? " " + cls : ""));
    if (typeof contenido === "string") b.textContent = contenido; else if (typeof contenido === "function") contenido(b);
    burb.appendChild(b);
    return b;
  }
  /* di(g, texto|fn(bubble), cls, enlace) -> promesa con la burbuja. El enlace va en la zona. */
  function di(g, contenido, cls, enlace) {
    return enq(g, function () {
      clearTimeout(tOcio); robot("habla"); mira(0.7, 0);
      return espera(220).then(function () {
        if (g !== gen) throw CANCEL;
        var b = burbuja(contenido, cls);
        if (enlace) zona.appendChild(enlaceEl(enlace));
        clearTimeout(tHab); tHab = setTimeout(function () { if (g !== gen) return; if (cls === "enc" && !fijo) { robot("pensando"); tHab = setTimeout(function () { if (g === gen) base(); }, 4200); } else base(); }, rapido ? 0 : 1300); setTimeout(function () { mira(ultX, ultY); }, 900);
        return b;
      });
    });
  }
  function enlaceEl(en) {
    var a = el("a", "blink"); a.href = en.link; a.target = en.top ? "_top" : "_blank"; if (!en.top) a.rel = "noopener";
    a.appendChild(el("span", "", en.txt));
    a.insertAdjacentHTML("beforeend", '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>');
    return a;
  }
  function nota(html, cls) { var n = el("p", "nota" + (cls ? " " + cls : "")); zona.appendChild(n); return n; }

  /* elige(g, items, o) -> promesa {i, item}. item: {txt, cls, accion(), toggle, lista, apagado}
     o: {mantener, rejilla, extra(box)}; solo hay un bloque de opciones a la vez */
  function elige(g, items, o) {
    o = o || {};
    var res, prom = new Promise(function (r) { res = r; }), li;
    return enq(g, function () {
      [].forEach.call(zona.querySelectorAll(".opc-li"), quita);
      li = el("div", "opc-li"); var box = el("div", "opc" + (o.rejilla ? " rejilla" : "")), chips = null, sut = null;
      items.forEach(function (it, i) {
        var cls = it.toggle ? "op chip" : /\bsut\b/.test(it.cls || "") ? "sut" : "op" + (it.cls ? " " + it.cls : "") + (it.lista || o.rejilla ? "" : " cen");
        var b = el("button", cls, it.txt); b.type = "button";
        if (it.toggle) b.setAttribute("aria-pressed", "false");
        if (!reduce) b.style.animationDelay = (i * 40) + "ms";
        b.onclick = function () {
          if (g !== gen) return;
          if (it.toggle) { b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") === "true" ? "false" : "true"); return; }
          if (it.accion) { it.accion(b); return; }
          if (it.apagado) return;
          if (!o.mantener) quita(li);
          res({ i: i, item: it, btn: b, li: li });
        };
        it._b = b;
        if (it.toggle) { if (!chips) { chips = el("div", "fila"); box.appendChild(chips); } chips.appendChild(b); }
        else if (/\bsut\b/.test(it.cls || "")) { if (!sut) { sut = el("div", "fila"); } sut.appendChild(b); }
        else box.appendChild(b);
      });
      if (o.extra) o.extra(box);
      if (sut) box.appendChild(sut);
      li.appendChild(box); zona.appendChild(li); li._box = box; o.li = li;
      var f1 = box.querySelector("button.op:not(.chip),button.sut"); if (f1 && !o.sinFoco) { try { f1.focus({ preventScroll: true }); } catch (x) {} }
    }).then(function () { return prom; });
  }

  /* aviso dentro de la zona, justo antes de las opciones (feedback al fallar) */
  function avisoAntes(o, texto) {
    [].forEach.call(zona.querySelectorAll(".nota.pista"), quita);
    var n = el("p", "nota aviso", texto);
    if (o.li && o.li.parentNode) zona.insertBefore(n, o.li); else zona.appendChild(n);
    return n;
  }

  /* ---------- hoja (libreta, ficha) ---------- */
  var focoPrevio = null;
  function abreHoja(titulo, cuerpoFn, botones) {
    focoPrevio = doc.activeElement;
    hojaT.textContent = titulo; hojaC.textContent = ""; hojaB.textContent = "";
    cuerpoFn(hojaC);
    botones.forEach(function (bt) {
      var b = el("button", "op" + (bt.cls ? " " + bt.cls : ""), bt.txt); b.type = "button"; b.onclick = function () { bt.fn(b); }; hojaB.appendChild(b);
    });
    hoja._noEsc = false; hoja.hidden = false; chat.classList.add("hoja-on"); try { pie.inert = true; zona.inert = true; burb.inert = true; } catch (e) {}
    var f = hojaB.querySelector("button"); if (f) f.focus();
  }
  function cierraHoja(sinFoco) {
    if (hoja.hidden) return;
    hoja.hidden = true; chat.classList.remove("hoja-on"); try { pie.inert = false; zona.inert = false; burb.inert = false; } catch (e) {}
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
  /* ---------- almacenamiento ---------- */
  function kTope() { return "dualito-v1-tope-" + nivel + "-" + String(alias || "").toLowerCase().replace(/[^a-z0-9]/g, ""); }
  function topeLeer() {
    var k = kTope(), d = hoy.toDateString();
    try { var o = JSON.parse(localStorage.getItem(k)); if (o && o.d === d) return Math.max(memTope, o.n | 0); } catch (e) {}
    return memTope;
  }
  function topeSuma() {
    memTope = topeLeer() + 1;
    try { localStorage.setItem(kTope(), JSON.stringify({ d: hoy.toDateString(), n: memTope })); } catch (e) {}
  }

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
    }, (t ? [{ txt: "Copiar", cls: "prim", fn: function (b) { copia(t, b, hojaC.querySelector("textarea")); var ta = hojaC.querySelector("textarea"); if (ta) { ta.focus(); ta.select(); } } }] : []).concat([{ txt: "Cerrar", cls: "sec cen", fn: function () { cierraHoja(); } }]));
  }
  var LIB = { txt: "Mi libreta", cls: "sut", accion: miLibreta };

  /* ---------- pestañas ---------- */
  function marca(a) { Object.keys(pbs).forEach(function (k) { pbs[k].setAttribute("aria-pressed", k === a ? "true" : "false"); pbs[k].classList.remove("sug"); }); }
  [].forEach.call(pie.querySelectorAll(".pb"), function (b) {
    b.addEventListener("click", function () { ir(b.getAttribute("data-a")); });
  });
  function ir(a) {
    var g = nuevaGen(); marca(a);
    var p = a === "aprender" ? aprender(g) : a === "ayudar" ? ayudar(g) : a === "preguntar" ? preguntar(g) : dormir(g);
    fin(p);
  }
  function irA(txt) { ir(txt === "Preguntar" ? "preguntar" : txt === "Dormir" ? "dormir" : "aprender"); }

  /* ============================ APRENDER ============================ */
  function aprender(g) {
    if (topeLeer() >= TOPE_DIA) return tope(g);
    return paso(g);
  }
  function tope(g) {
    limpia(); robot("cansado");
    return di(g, "Hoy ya hemos hecho mucho. Descanso. Preguntar sigue abierto.").then(function () {
      return elige(g, [{ txt: "Preguntar" }, { txt: "Dormir", cls: "sec" }, LIB], { mantener: false });
    }).then(function (r) { irA(r.item.txt); });
  }
  function seguirOpciones(g, extra) {
    var items = [];
    if (extra && extra.chips) extra.chips.forEach(function (c) { items.push({ txt: c, toggle: true }); });
    items.push({ txt: "Seguir", cls: "prim" }); items.push(LIB);
    return elige(g, items, {});
  }
  function paso(g) {
    if (topeLeer() >= TOPE_DIA) return tope(g);
    limpia();
    var n = S.siguienteAprender();
    if (!n) {
      if (S.energia < 40) { S.recarga(20); pintaEnergia(); }
      return di(g, "No me quedan encargos nuevos.").then(function () {
        return elige(g, [{ txt: "Preguntar" }, { txt: "Dormir", cls: "sec" }, LIB], {});
      }).then(function (r) { irA(r.item.txt); });
    }
    var p = n.fase === "visto" ? visto(g, n) : encargo(g, n);
    return p.then(function (chips) {
      topeSuma(); pintaEnergia();
      if (S.energia < 40 && !avisoCansado) {
        avisoCansado = true; robot("cansado"); limpia();
        return di(g, "Me quedo sin memoria. ¿Me ayudas?").then(function () {
          return elige(g, [{ txt: "Recargar", cls: "prim" }, { txt: "Sigo con esto", cls: "sec" }], {});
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
      b.appendChild(el("span", "hl", c.titulo)); b.appendChild(el("br"));
      b.appendChild(doc.createTextNode(c.visto));
    }).then(function () {
      return elige(g, [{ txt: "Entendido", cls: "prim" }], {});
    }).then(function () { S.marcaVisto(c.id); robot("curioso"); setTimeout(base, 1200); return null; });
  }

  var CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  function bloqueRes(etiqueta, corr, porque) {
    var r = el("div", "res"), lb = el("span", "lb");
    lb.insertAdjacentHTML("beforeend", CHECK); lb.appendChild(el("span", "", etiqueta)); r.appendChild(lb);
    r.appendChild(el("span", "ct", corr));
    if (porque) r.appendChild(el("span", "pq", "Porque " + lcFirst(porque)));
    return r;
  }
  function itemsEncargo(opts, e, fase, cb) {
    var corr = -1; opts.forEach(function (o, i) { if (o.ok) corr = i; });
    chat.classList.add("resp-on");
    var items = opts.map(function (o) { return { txt: o.txt, lista: true }; }), intentos = 0, rr = null;
    var fin_, prom = new Promise(function (r) { fin_ = r; }), oo = { mantener: true };
    items.forEach(function (it, i) {
      it.accion = function (b) {
        if (it.apagado) return;
        if (i === corr) { cb.ok(i, intentos); fin_(); return; }
        intentos++; cb.mal(i, intentos);
        it.apagado = true; b.classList.add("apaga"); b.setAttribute("aria-disabled", "true");
        items[corr]._b.classList.add("sugiere");
        setTimeout(function () { try { items[corr]._b.scrollIntoView({ block: "nearest" }); } catch (x) {} }, 60);
        var nn = oo.li && oo.li.parentNode && zona.querySelector(".aviso");
        if (intentos === 1) cb.aviso(oo);
      };
    });
    return { items: items, oo: oo, prom: prom, intentos: function () { return intentos; } };
  }

  function encargo(g, n) {
    var e = n.encargo, fase = n.fase, opts = S.opciones(e, fase), libAntes = S.libreta.length;
    var corr = ""; opts.forEach(function (o) { if (o.ok) corr = o.txt; });
    var ctl, vale = fase === "explicado" && hashStr(e.id + "|" + hoy.getDate()) % 4 === 0;
    if (vale) return encargoVale(g, n, e, fase, opts, corr, libAntes);
    return di(g, S.situacion(e), "enc").then(function () {
      var np = el("p", "nota"); np.appendChild(el("span", "lb", "Dualito propone:")); np.appendChild(el("s", "tach", S.error(e))); zona.appendChild(np);
      if (fase === "probado" && e.pista) zona.appendChild(el("p", "nota pista", "Pista: " + S.pista(e)));
      ctl = itemsEncargo(opts, e, fase, {
        ok: function (i, intentos) { if (intentos === 0) S.responde(e.id, i, fase); else S.gasta(6); },
        mal: function (i, intentos) { if (intentos === 1) S.responde(e.id, i, fase); pintaEnergia(); },
        aviso: function (oo) { avisoAntes(oo, "Casi. Mira esta opción."); breve("sorpresa"); }
      });
      fin(elige(g, ctl.items, ctl.oo));
      return ctl.prom;
    }).then(function () {
      limpia();   // se oculta el error y las opciones: queda la correcta
      pintaEnergia();
      var anotado = S.libreta.length > libAntes;
      var frases = (F.acierto || []).filter(function (f) { return !/anot|apunt|libreta|Registrada/i.test(f); });
      var txt = ctl.intentos() ? "Bien. Ya lo tienes." : (azar(frases) || "Eso encaja.");
      if (anotado) txt += " Anotado en tu libreta.";
      zona.appendChild(bloqueRes("Así", corr, e.porque ? S.porque(e) : ""));
      breve("feliz");
      return di(g, txt);
    }).then(function () {
      return nivel === "superior" && e.chips && e.chips.length ? e.chips : null;
    });
  }
  function hashStr(t) { var h = 7; for (var i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) >>> 0; return h; }
  /* a veces la propuesta de Dualito es válida: el alumno decide «Me vale» o «Yo haría otra cosa» */
  function encargoVale(g, n, e, fase, opts, corr, libAntes) {
    var idxOk = 0; opts.forEach(function (o, i) { if (o.ok) idxOk = i; });
    var idxMal = idxOk === 0 ? 1 : 0, dijoOtra = false;
    return di(g, S.situacion(e), "enc").then(function () {
      var np = el("p", "nota"); np.appendChild(el("span", "lb", "Dualito propone:")); np.appendChild(el("span", "", corr)); zona.appendChild(np);
      chat.classList.add("resp-on");
      return elige(g, [{ txt: "Me vale", lista: true }, { txt: "Yo haría otra cosa", lista: true }], {});
    }).then(function (r) {
      dijoOtra = r.i === 1;
      S.responde(e.id, dijoOtra ? idxMal : idxOk, fase);
      limpia(); pintaEnergia();
      var anotado = S.libreta.length > libAntes;
      var txt = dijoOtra ? "Casi. Mi propuesta valía." : "Eso encaja. Confirmado.";
      if (anotado) txt += " Anotado en tu libreta.";
      zona.appendChild(bloqueRes("Así", corr, e.porque ? S.porque(e) : ""));
      breve("feliz");
      return di(g, txt);
    }).then(function () { return nivel === "superior" && e.chips && e.chips.length ? e.chips : null; });
  }
  function lcFirst(s) { s = String(s || ""); return s.charAt(0).toLowerCase() + s.slice(1); }

  /* ============================ AYUDAR ============================ */
  function ayudar(g) {
    var n = S.siguienteAyudar();
    if (!n) {
      var poca = S.energia < 65; if (poca) { S.recarga(25); pintaEnergia(); }
      return di(g, poca ? "No he olvidado nada. Me recargo solo." : "Tengo batería de sobra. Sigue con Aprender.").then(function () {
        return elige(g, [{ txt: "Aprender", cls: "prim" }, LIB], {});
      }).then(function () { ir("aprender"); });
    }
    return ayudaUno(g, n);
  }
  function ayudaUno(g, n) {
    var e = n.encargo, c = n.concepto, opts = S.opciones(e, "ayudar"), ok_ = null, ctl;
    var corr = ""; opts.forEach(function (o) { if (o.ok) corr = o.txt; });
    fijo = "olvido"; robot("olvido"); limpia();
    return di(g, S.situacion(e), "enc").then(function () {
      zona.appendChild(el("p", "nota", "Se me ha ido «" + c.titulo + "». Si me lo recuerdas, recargo 20 %."));
      ctl = itemsEncargo(opts, e, "ayudar", {
        ok: function (i) { ok_ = S.responde(e.id, i, "ayudar"); },
        mal: function () {},
        aviso: function (oo) { avisoAntes(oo, "Casi. Mira esta opción." + (e.pista ? " Pista: " + S.pista(e) : "")); breve("curioso"); }
      });
      fin(elige(g, ctl.items, ctl.oo));
      return ctl.prom;
    }).then(function () {
      limpia(); pintaEnergia(); fijo = null;
      zona.appendChild(bloqueRes("Así era", corr, e.porque ? S.porque(e) : ""));
      breve("feliz");
      return di(g, "Recordado. Gracias.");
    }).then(function () {
      var sig = S.siguienteAyudar();
      if (sig) {
        return elige(g, [{ txt: "Otro concepto", cls: "prim" }, { txt: "Basta por ahora", cls: "sec" }, LIB], {}).then(function (r) {
          if (r.i === 0) return ayudaUno(g, sig);
          limpia(); return di(g, "Vale. Guardo lo recuperado.").then(function () { base(); });
        });
      }
      return iluminar(g);
    });
  }
  function iluminar(g) {
    escena.classList.remove("ilumina"); void escena.offsetWidth; escena.classList.add("ilumina");
    fijo = null; robot("decidido"); clearTimeout(tHab); clearTimeout(tOcio); setTimeout(base, 4500); pintaEnergia(); limpia();
    return di(g, "Ya me acuerdo de todo. Gracias por el turno.").then(function () {
      return elige(g, [{ txt: "Aprender", cls: "prim" }, LIB], {});
    }).then(function () { ir("aprender"); });
  }

  /* ============================ PREGUNTAR ============================ */
  function preguntar(g) {
    return di(g, "¿Qué necesitas?").then(function () { return menuPreguntar(g); });
  }
  function otraConsulta(g) {
    return { txt: "Otra consulta", cls: "sec cen", accion: function () { if (g !== gen) return; limpia(); fin(di(g, "¿Qué necesitas?").then(function () { return menuPreguntar(g); })); } };
  }
  function menuPreguntar(g) {
    limpia();
    var items = (P ? P.temas() : []).map(function (t) { return { txt: t.titulo, cls: "sec", tema: t.id }; });
    var inp = null;
    var pr = elige(g, items, {
      mantener: true, rejilla: true,
      extra: function (box) {
        var f = el("form", "busca"); f.setAttribute("role", "search"); f.noValidate = true; f.style.gridColumn = "1/-1";
        inp = el("input"); inp.type = "text"; inp.maxLength = 80; inp.setAttribute("aria-label", "Buscar"); inp.placeholder = "O escribe: examen, albarán…"; inp.autocomplete = "off";
        var b = el("button", "op prim", "Buscar"); b.type = "submit";
        f.appendChild(inp); f.appendChild(b);
        f.onsubmit = function (ev) { ev.preventDefault(); var t = inp.value.trim(); if (!t || g !== gen) return; respuestaBusqueda(g, t); };
        box.appendChild(f);
      }
    });
    items.forEach(function (it) { it.accion = function () { if (g !== gen) return; tema(g, it.tema, it.txt); }; });
    return fin(pr);
  }
  function lectura(titulo, textos) {
    var d = el("div", "lectura"); if (titulo) d.appendChild(el("h3", "", titulo));
    textos.forEach(function (t) { d.appendChild(el("p", "", t)); });
    return d;
  }
  function tema(g, id, txt) {
    limpia();
    var h;
    if (id === "fechas") {
      var fs = P.fechas(nivel, hoy);
      h = di(g, fs.length ? "Fechas de los próximos días." : "No veo fechas en los próximos 15 días.").then(function () { if (fs.length) zona.appendChild(lectura("", fs.slice(0, 6))); });
    } else if (id === "examen" || id === "como") {
      var ls = P.lista(id === "examen" ? "examen" : "como", nivel, hoy);
      if (id === "examen" && !ls.length) { h = di(g, "No veo exámenes en 15 días.", null, P.escribir()).then(function () { return elige(g, [otraConsulta(g)], { mantener: true }); }); return fin(h); }
      h = di(g, id === "como" ? "Elige uno o escribe qué hay que hacer." : "Esto tengo sobre exámenes.").then(function () { return muestraLista(g, ls); });
      return fin(h);
    } else if (id === "respirar") {
      h = di(g, "Respiramos un momento.").then(function () { return respira(g); }).then(function () { limpia(); return menuPreguntar(g); });
      return fin(h);
    } else if (id === "escribir") {
      h = di(g, "Te dejo el enlace a Mensajes.", null, P.escribir());
    } else h = Promise.resolve();
    return fin(h.then(function () { return elige(g, [otraConsulta(g)], { mantener: true }); }));
  }
  function muestraLista(g, ls) {
    var items = ls.slice(0, 6).map(function (r) { return { txt: r.titulo, lista: true, r: r }; });
    items.forEach(function (it) { it.accion = function () { if (g !== gen) return; limpia(); fin(muestra(g, it.r)); }; });
    items.push(otraConsulta(g));
    return fin(elige(g, items, { mantener: true }));
  }
  function respuestaBusqueda(g, texto) {
    limpia();
    var res = P.buscar(texto, { nivel: nivel, hoy: hoy });
    var h;
    if (!res.length) {
      var s = P.sinRespuesta(texto);
      h = di(g, (s && s.texto) || "Eso lo sabe tu profe.", null, { link: (s && s.link) || URL_MENSAJES, txt: (s && s.boton) || "Escribir a Alberto", top: true })
        .then(function () { return elige(g, [otraConsulta(g)], { mantener: true }); });
    } else if (res.ambiguo && res.pregunta) {
      h = di(g, res.pregunta).then(function () { return muestraLista(g, res.slice(0, 2)); });
    } else h = muestra(g, res[0]);
    return fin(h);
  }
  function muestra(g, r) {
    return di(g, r.titulo).then(function () {
      var d = lectura("", [r.corta || ""]); zona.appendChild(d);
      var items = [];
      if (r.mas) items.push({ txt: "Ver más", cls: "sec cen", accion: function (b) { if (g !== gen) return; d.appendChild(el("p", "", r.mas)); quita(b); } });
      items.push(otraConsulta(g));
      return elige(g, items, { mantener: true });
    });
  }


  /* ---------- respirar ---------- */
  var resp = $("resp"), circ = $("circ"), rt = $("rt"), vu = $("vu"), tResp = null, finResp = null, focoResp = null;
  function cerrarResp() {
    clearTimeout(tResp); resp.classList.remove("on"); resp.setAttribute("aria-hidden", "true"); try { der.inert = false; pie.inert = false; } catch (e) {}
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
        rt.textContent = ""; resp.classList.add("on"); resp.setAttribute("aria-hidden", "false"); try { der.inert = true; pie.inert = true; } catch (e) {}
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
  function formCampos(g, campos, botones, enlaces) {
    /* campos: [{id, etiqueta, ph, valor}] ; botones: [{txt, cls, fn(valores, bloque)}] ; enlaces: [{txt, fn}] */
    return enq(g, function () {
      limpia();
      var li = el("div", "opc-li"), box = el("div", "campos"), inputs = {};
      campos.forEach(function (c) {
        var l = el("label", "", c.etiqueta); var i = el("input", "campo"); i.type = "text"; i.id = "c-" + c.id; l.htmlFor = i.id; i.placeholder = c.ph || ""; i.autocomplete = "off"; i.maxLength = 80;
        if (c.valor) i.value = c.valor; if (c.mayus) i.setAttribute("autocapitalize", "characters"); i.spellcheck = false;
        inputs[c.id] = i; box.appendChild(l); box.appendChild(i);
      });
      var fila = el("div", "opc");
      botones.forEach(function (b) {
        var x = el("button", "op cen" + (b.cls ? " " + b.cls : ""), b.txt); x.type = "button";
        x.onclick = function () { if (g !== gen) return; var v = {}; Object.keys(inputs).forEach(function (k) { v[k] = inputs[k].value; }); b.fn(v, li); };
        fila.appendChild(x);
      });
      box.appendChild(fila);
      (enlaces || []).forEach(function (en) { var x = el("button", "sut", en.txt); x.type = "button"; x.onclick = function () { if (g !== gen) return; en.fn(); }; box.appendChild(x); });
      var f = el("form"); f.onsubmit = function (ev) { ev.preventDefault(); fila.firstChild.click(); }; f.appendChild(box);
      li.appendChild(f); zona.appendChild(li);
      var primero = campos[0] && inputs[campos[0].id]; if (primero && !rapido) primero.focus({ preventScroll: true });
    });
  }
  function iraFicha() { var g2 = nuevaGen(); marca(""); fin(pideFicha(g2)); }
  function dormir(g) {
    robot("pensando");
    if (!nombreCompleto()) {
      var tengo = !!(S.alias || alias), pre = S.alias || alias;
      return di(g, tengo ? "Cierro turno. Tu primer apellido, para tu ficha." : "Cierro turno. Tu nombre y primer apellido.").then(function () {
        return formCampos(g, [{ id: "nom", etiqueta: tengo ? "Tu primer apellido" : "Nombre y primer apellido", ph: tengo ? "López" : "Marta López" }],
          [{ txt: "Crear mi ficha", cls: "prim", fn: function (v, li) {
            var t = (v.nom || "").trim().replace(/\s+/g, " ");
            if (tengo) { t = t.split(" ")[0] || ""; if (!t) { burbuja("Falta el apellido. Escríbelo, por favor."); return; } t = pre + " " + t; }
            else if (!/\S+\s+\S+/.test(t)) { burbuja("Falta el apellido. Nombre y primer apellido, por favor."); return; }
            quita(li); S.ponNombre(t); fin(muestraFicha(g));
          } }], [{ txt: "Ya tengo ficha", fn: iraFicha }]);
      });
    }
    return muestraFicha(g);
  }
  function muestraFicha(g) {
    var ficha = S.dormir(); fijo = "dormido"; robot("dormido"); limpia();
    return di(g, azar(F.dormir) || "Guarda tu ficha. Con ella me enciendes otro día.").then(function () {
      return enq(g, function () {
        abreHoja("Tu ficha de turno", function (c) {
          var f = el("p", "ficha-g", ficha); f.id = "fichaG"; f.setAttribute("aria-label", "Tu ficha: " + ficha.split("").join(" ")); c.appendChild(f);
          c.appendChild(el("p", "nota-h", "Cópiala o haz una foto. Guárdala donde no la pierdas."));
          if (S.sinGuardado) c.appendChild(el("p", "nota-h", S.aviso + "."));
        }, [
          { txt: "Copiar ficha", cls: "prim", fn: function (b) { copia(ficha, b, $("fichaG")); } },
          { txt: "Despertar", cls: "sec cen", fn: function () { cierraHoja(true); despierta(g); } }
        ]);
        hoja._noEsc = true; pbs.dormir.setAttribute("aria-pressed", "true");
      });
    });
  }
  function despierta() {
    var g = nuevaGen(); marca("");
    robot("despierta"); pintaEnergia();
    fin(di(g, azar((F.despertar || []).filter(function (f) { return !/cu[eé]ntame|hicimos/i.test(f); })) || "Turno nuevo. Arranco con calma.").then(function () {
      base(); return elige(g, [{ txt: "Aprender", cls: "prim" }, { txt: "Preguntar", cls: "sec" }, { txt: "Ya tengo ficha", cls: "sut", accion: iraFicha }], {});
    }).then(function (r) { irA(r.item.txt); }));
  }

  /* ============================ DESPERTAR con ficha ============================ */
  function normFicha(t) {
    return String(t || "").replace(/[\u2010-\u2015\u2212]/g, "-").replace(/\s+/g, "").toUpperCase();
  }
  function variantesNombre(n) {
    var t = n.split(" "), v = [n];
    if (t.length > 2) { v.push(t[0] + " " + t[1]); v.push(t[0] + " " + t[t.length - 2]); v.push(t[0] + " " + t[t.length - 1]); }
    return v;
  }
  function pideFicha(g) {
    robot("curioso");
    return di(g, "Pega tu ficha y escribe tu nombre.").then(function () {
      return formCampos(g, [
        { id: "nom", etiqueta: "Nombre y primer apellido", ph: "Marta López", valor: alias },
        { id: "fic", etiqueta: "Ficha", ph: "XXXX-XXXXX-xxxx-XX", mayus: true }
      ], [
        { txt: "Despertar", cls: "prim", fn: function (v, li) {
          var nom = (v.nom || "").trim().replace(/\s+/g, " "), r = null, fi = normFicha(v.fic);
          variantesNombre(nom).some(function (n) { r = E.despertarFicha(fi, n, nivel); if (r && r.ok) { nom = n; return true; } return false; });
          if (r && r.ok) {
            quita(li); S = r.S; if (!S.alias) S.ponNombre(nom); alias = S.alias || alias;
            pintaEnergia(); robot("despierta");
            fin(di(g, azar(F.despertar) || "Ficha recibida. Retomo el turno.").then(function () { return queHicimos(g); }));
          } else { robot("curioso"); burbuja((r && r.motivo) || "Casi. Mira la ficha otra vez."); }
        } },
        { txt: "No la tengo", cls: "sec cen", fn: function (v, li) {
          quita(li); var nom = (v.nom || "").trim().replace(/\s+/g, " ");
          try { E.olvidar(); } catch (e) {}
          S = E.init({ nivel: nivel, nombre: nom || alias, data: DATA }); S.gasta(100); alias = S.alias || alias;
          pintaEnergia(); robot("cansado");
          fin(di(g, "Despierto con poca memoria. Vamos con calma.").then(function () {
            return elige(g, [{ txt: "Aprender", cls: "prim" }, { txt: "Preguntar", cls: "sec" }], {});
          }).then(function (r) { irA(r.item.txt); }));
        } }
      ]);
    });
  }
  function queHicimos(g) {
    base();
    var cs = (DATA.conceptos || []).filter(function (c) { return S.conceptos[c.id] && S.conceptos[c.id].e >= 1; });
    cs.sort(function (a, b) { return S.conceptos[b.id].e - S.conceptos[a.id].e || b.orden - a.orden; });
    var ops = cs.slice(0, 3).map(function (c) { return { txt: c.titulo, lista: true }; });
    var sig = function () { return elige(g, [{ txt: "Aprender", cls: "prim" }, { txt: "Preguntar", cls: "sec" }], {}).then(function (r) { irA(r.item.txt); }); };
    if (ops.length < 2) { limpia(); return di(g, "Empezamos desde el principio.").then(sig); }
    limpia();
    return di(g, "¿Qué hicimos la última vez?").then(function () { return elige(g, ops, {}); })
      .then(function () { limpia(); return di(g, "Eso. Seguimos."); }).then(sig);
  }

  /* ============================ INICIO ============================ */
  function inicio() {
    var g = gen;
    try { R = W.DualitoRobot.mount(robEl, { nivel: nivel, tam: "100%" }); } catch (e) { R = null; }
    if (E) {
      S = E.init({ nivel: nivel, nombre: nombreURL, data: DATA });
      var rec = S.recuerda();
      if (nombreURL && rec && E.normaliza(rec) !== E.normaliza(nombreURL)) {
        try { localStorage.removeItem("dualito-v1-" + nivel); } catch (x) {}
        S = E.init({ nivel: nivel, nombre: nombreURL, data: DATA });
      }
    }
    pintaEnergia(); base();
    try { if (R && R.saluda && !reduce && S.energia >= 40) R.saluda(); } catch (e) {}

    var rec2 = S.recuerda(), pregunta = !nombreURL && rec2;
    if (nombreURL) alias = nombreURL;
    var nuevo = !rec2 && !(S.vistas && Object.keys(S.vistas).length);
    var saludo = nuevo ? (alias ? "Hola, " + alias + ". Pulsa Aprender para empezar." : "Hola. Pulsa Aprender para empezar.")
      : (F.saludo ? F.saludo(nivel, hoy, hora, pregunta ? "" : alias) : "Hola.") + " Seguimos con el turno.";
    var p;
    if (pregunta) {
      p = di(g, "¿Eres " + rec2 + "?").then(function () {
        return elige(g, [{ txt: "Sí", cls: "prim" }, { txt: "No soy yo", cls: "sec" }], {});
      }).then(function (r) {
        if (r.i === 0) { alias = rec2; pbs.aprender.classList.add("sug"); return di(g, "Bien, " + rec2 + ". Seguimos.").then(function () { return elige(g, [{ txt: "Aprender", cls: "prim" }], { sinFoco: true }); }).then(function () { ir("aprender"); }); }
        E.olvidar(); S = E.init({ nivel: nivel, nombre: "", data: DATA }); pintaEnergia(); base(); alias = "";
        pbs.aprender.classList.add("sug");
        return di(g, "Vale. Empezamos de cero. Pulsa Aprender.").then(function () {
          return elige(g, [{ txt: "Ya tengo ficha", cls: "sut" }], {});
        }).then(function () { iraFicha(); });
      });
    } else {
      pbs.aprender.classList.add("sug");
      var baja = S.energia < 40; if (baja) saludo = (alias ? "Hola, " + alias + ". " : "Hola. ") + "Voy al " + Math.round(S.energia) + " %. Recuérdame algo y me recargo.";
      p = di(g, saludo).then(function () {
        if (S.sinGuardado) zona.appendChild(el("p", "nota", S.aviso + "."));
        return elige(g, baja ? [{ txt: "Aprender", cls: "sec" }, { txt: "Recargar", cls: "prim" }] : [{ txt: "Preguntar", cls: "sec" }, { txt: "Aprender", cls: "prim" }], { sinFoco: true });
      }).then(function (r) { ir({ Aprender: "aprender", Recargar: "ayudar", Preguntar: "preguntar" }[r.item.txt]); });
    }
    fin(p);
  }

  /* ---------- vida: mirada, toque ---------- */
  var ultX = 0, ultY = 0, tM = 0;
  function mira(dx, dy) { try { if (R && R.mira) R.mira(dx, dy); } catch (e) {} }
  if (!reduce) {
    var mueve = function (ev) {
      var t = ev.touches && ev.touches[0] ? ev.touches[0] : ev; if (!t || t.clientX == null) return;
      var now = Date.now(); if (now - tM < 60) return; tM = now;
      var r = tocar.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * 0.4;
      ultX = Math.max(-1, Math.min(1, (t.clientX - cx) / (W.innerWidth * 0.5))); ultY = Math.max(-1, Math.min(1, (t.clientY - cy) / (W.innerHeight * 0.5)));
      mira(ultX, ultY);
    };
    doc.addEventListener("pointermove", mueve); doc.addEventListener("touchmove", mueve, { passive: true });
  }
  var TOQUES = ["Aquí estoy.", "Dime.", "Sigo de turno.", "Te escucho."], nT = 0, tTip = 0;
  tocar.addEventListener("click", function () {
    robot("guino"); setTimeout(function () { try { base(); } catch (e) {} }, 1700);
    var tq = TOQUES[nT++ % TOQUES.length]; cuenta(tq);
    clearTimeout(tTip); tTip = setTimeout(function () { if (tip.textContent === tq) cuenta(""); }, 2200);
  });

  W.__dualito = { estado: function () { return S; }, gen: function () { return gen; } };
  inicio();
})();

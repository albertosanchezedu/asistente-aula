/* Dualito · estado.js
 * Estado, energia, estados de concepto, ficha de turno y guardado.
 * Sin dependencias. Navegador: window.DualitoEstado. Node: module.exports.
 */
(function () {
  'use strict';

  var ALFA = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'; // 31 simbolos, sin 0/O/1/I/L
  var MIN_ENERGIA = 15, UMBRAL_OLVIDO = 40, MAX_OLVIDADOS = 3;
  var GASTO_VISTO = 4, GASTO_ENCARGO = 8, RECARGA_AYUDA = 20;
  var PREFIJO = 'dualito-v1-';
  var NIVELES = ['basica', 'medio', 'superior'];
  var N_FICHA = 12;            // conceptos codificados en EST5
  var MAX_EST = 16777216;      // 4^12

  var memoria = {};            // fallback si no hay localStorage
  var activa = null;           // ultimo S creado (para olvidar())

  function raiz() {
    return typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : {});
  }

  /* ---------- fecha ---------- */
  function ahora() { return api.ahora(); }
  function diaEpoch(d) { return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000); }
  function dos(n) { return (n < 10 ? '0' : '') + n; }
  function fechaStr(d) { return d.getFullYear() + '-' + dos(d.getMonth() + 1) + '-' + dos(d.getDate()); }
  function semanaISO(d) {
    var t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    var dia = t.getUTCDay() || 7;
    t.setUTCDate(t.getUTCDate() + 4 - dia);
    var ini = Date.UTC(t.getUTCFullYear(), 0, 1);
    var sem = Math.ceil(((t - ini) / 86400000 + 1) / 7);
    return t.getUTCFullYear() + 'W' + dos(sem);
  }

  /* ---------- texto / hash / azar ---------- */
  var SIN_TILDE = { 'á': 'a', 'à': 'a', 'ä': 'a', 'â': 'a', 'é': 'e', 'è': 'e', 'ë': 'e', 'ê': 'e', 'í': 'i', 'ì': 'i', 'ï': 'i', 'î': 'i', 'ó': 'o', 'ò': 'o', 'ö': 'o', 'ô': 'o', 'ú': 'u', 'ù': 'u', 'ü': 'u', 'û': 'u', 'ñ': 'n', 'ç': 'c' };
  function norm(s) {
    s = String(s == null ? '' : s).toLowerCase();
    if (s.normalize) { s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
    s = s.replace(/[áàäâéèëêíìïîóòöôúùüûñç]/g, function (c) { return SIN_TILDE[c]; });
    return s.replace(/\s+/g, ' ').replace(/^ | $/g, '');
  }
  function hash(str) { // FNV-1a + mezcla final (32 bits sin signo)
    var h = 2166136261, i;
    str = String(str);
    for (i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    h ^= h >>> 16; h = Math.imul(h, 2246822507) >>> 0;
    h ^= h >>> 13; h = Math.imul(h, 3266489909) >>> 0;
    h ^= h >>> 16;
    return h >>> 0;
  }
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- almacenamiento (siempre en try/catch) ---------- */
  function ls() { try { return raiz().localStorage || null; } catch (e) { return null; } }
  function leer(k) {
    var a = ls();
    if (a) { try { var v = a.getItem(k); if (v !== null && v !== undefined) { return v; } } catch (e) { /* sigue */ } }
    return Object.prototype.hasOwnProperty.call(memoria, k) ? memoria[k] : null;
  }
  function escribir(k, v) { // true si llego a localStorage
    var ok = false, a = ls();
    memoria[k] = v;
    if (a) { try { a.setItem(k, v); ok = true; } catch (e) { ok = false; } }
    return ok;
  }
  function borrar(k) {
    var a = ls();
    if (a) { try { a.removeItem(k); } catch (e) { /* nada */ } }
    delete memoria[k];
  }

  /* ---------- ficha ---------- */
  function sufijos() { return raiz().DUALITO_SUFIJOS || null; }
  function sal() { var s = sufijos(); return (s && s.salClase) || ''; }
  function codifica(n, len) {
    var s = '', i;
    for (i = 0; i < len; i++) { s = ALFA.charAt(n % 31) + s; n = Math.floor(n / 31); }
    return s;
  }
  function decodifica(s) {
    var n = 0, i, x;
    for (i = 0; i < s.length; i++) { x = ALFA.indexOf(s.charAt(i)); if (x < 0) { return -1; } n = n * 31 + x; }
    return n;
  }
  function tramoDe(n) {
    var s = sufijos();
    if (s && typeof s.tramoDe === 'function') { return s.tramoDe(n); }
    return n <= 0 ? 0 : n <= 2 ? 1 : n <= 5 ? 2 : n <= 8 ? 3 : n <= 11 ? 4 : 5;
  }
  function id4De(nombreCompleto) { return codifica(hash(norm(nombreCompleto) + '|' + sal()) % 923521, 4); }
  function colaDe(id4, est5, suf) { return codifica(hash(id4 + est5 + String(suf).toLowerCase() + '|' + sal()) % 961, 2); }
  function sufDe(id4, nExplicados, d) {
    var s = sufijos(), tabla = s && s.tabla, fila, i;
    if (!tabla) { return 'aaaa'; }
    fila = tabla[Math.min(tramoDe(nExplicados), tabla.length - 1)] || tabla[0];
    i = hash(id4 + semanaISO(d) + Math.floor(d.getHours() / 3)) % 15;
    return String(fila[i % fila.length]).toLowerCase();
  }
  function variantesSuf(suf) { // 0->o, 1->l|i (confusiones al teclear)
    var res = [''], i, ch, nuevos;
    suf = String(suf).toLowerCase();
    for (i = 0; i < suf.length; i++) {
      ch = suf.charAt(i);
      var opc = ch === '0' ? ['o'] : ch === '1' ? ['l', 'i'] : [ch];
      nuevos = [];
      res.forEach(function (p) { opc.forEach(function (o) { nuevos.push(p + o); }); });
      res = nuevos;
    }
    return res;
  }
  function parseFicha(ficha) {
    var s = String(ficha == null ? '' : ficha).replace(/[^A-Za-z0-9]/g, '');
    if (s.length !== 15) { return null; }
    return { id4: s.substr(0, 4).toUpperCase(), est5: s.substr(4, 5).toUpperCase(), suf: s.substr(9, 4).toLowerCase(), cola: s.substr(13, 2).toUpperCase() };
  }

  /* ---------- creacion del estado ---------- */
  function primerNombre(n) { return String(n || '').replace(/^\s+|\s+$/g, '').split(/\s+/)[0] || ''; }

  function crear(nivel, data, saved, nombre, nuevo) {
    var S = {};
    var lista = (data.conceptos || []).slice().sort(function (a, b) { return (a.orden || 0) - (b.orden || 0); });
    var porId = {}, encById = {}, encPorC = {}, recordado = null;
    lista.forEach(function (c, i) { c._i = i; porId[c.id] = c; });
    (data.encargos || []).forEach(function (e) {
      encById[e.id] = e;
      (encPorC[e.concepto] = encPorC[e.concepto] || []).push(e);
    });
    nombre = String(nombre || '').replace(/^\s+|\s+$/g, '');
    if (saved && !nuevo) {
      recordado = saved.alias || null;
      S.alias = saved.alias || primerNombre(nombre);
      S.nombre = saved.nombre || S.alias;
      if (nombre && norm(primerNombre(nombre)) === norm(S.alias) && nombre.length > S.nombre.length) { S.nombre = nombre; }
    } else {
      S.alias = primerNombre(nombre);
      S.nombre = nombre;
    }
    S.nombrePropuesto = nombre;
    S.nivel = nivel;
    S.energia = (saved && !nuevo && typeof saved.energia === 'number') ? Math.max(MIN_ENERGIA, Math.min(100, saved.energia)) : 100;
    S.conceptos = {};
    S.libreta = (saved && !nuevo && saved.libreta instanceof Array) ? saved.libreta : [];
    S.vistas = (saved && !nuevo && saved.vistas && typeof saved.vistas === 'object') ? saved.vistas : {};
    S.sesion = { dia: diaEpoch(ahora()), dormido: false, hechos: (saved && !nuevo && saved.sesion && saved.sesion.hechos) || null, previa: (saved && !nuevo && saved.sesion) ? { dia: saved.sesion.dia, dormido: !!saved.sesion.dormido, ficha: saved.sesion.ficha || null } : null, ficha: null };
    S.sinGuardado = false;
    S.aviso = 'Tu partida no se guardar\u00e1: copia tu ficha';
    lista.forEach(function (c) {
      var g = (saved && !nuevo && saved.conceptos && saved.conceptos[c.id]) || {};
      S.conceptos[c.id] = { e: g.e | 0, ay: g.ay ? 1 : 0, n: g.n | 0, ok: g.ok | 0, ult: g.ult | 0, olv: !!g.olv };
    });

    function hoy() { return diaEpoch(ahora()); }
    function alumnoKey() { return norm(S.nombre || S.alias || ''); }
    function semillaNum(extra) { return hash(alumnoKey() + '|' + fechaStr(ahora()) + (extra ? '|' + extra : '')); }

    S.guarda = function () {
      var obj = { v: 1, alias: S.alias, nombre: S.nombre, energia: S.energia, conceptos: S.conceptos, libreta: S.libreta, vistas: S.vistas, sesion: S.sesion };
      var ok;
      try { ok = escribir(PREFIJO + nivel, JSON.stringify(obj)); } catch (e) { ok = false; }
      S.sinGuardado = !ok;
      return ok;
    };
    S.ponNombre = function (completo) {
      completo = String(completo || '').replace(/^\s+|\s+$/g, '');
      if (completo) { S.nombre = completo; if (!S.alias) { S.alias = primerNombre(completo); } S.guarda(); }
      return S;
    };
    S.recuerda = function () { return recordado; };
    S._olvida = function () { recordado = null; };

    S.energiaSeg = function () { return Math.ceil(S.energia / 25); };
    S.semilla = function () { return mulberry32(semillaNum('')); };

    S.resuelve = function (enc, texto) {
      return String(texto == null ? '' : texto).replace(/\{(\w+)\}/g, function (m, k) {
        var v = enc && enc.vars && enc.vars[k];
        if (v instanceof Array && v.length) { return v[hash(semillaNum(enc.id + '|' + k)) % v.length]; }
        return m;
      });
    };
    S.situacion = function (enc) { return S.resuelve(enc, enc.situacion); };
    S.error = function (enc) { return S.resuelve(enc, enc.error); };
    S.pista = function (enc) { return S.resuelve(enc, enc.pista); };
    S.porque = function (enc) { return S.resuelve(enc, enc.porque); };

    S.opciones = function (enc, fase) {
      var dist = enc.distractoras || [], n = fase === 'probado' ? 1 : 2, arr, rand, i, j, t;
      arr = [{ txt: S.resuelve(enc, enc.correcta), ok: true }];
      for (i = 0; i < n && i < dist.length; i++) { arr.push({ txt: S.resuelve(enc, dist[i]), ok: false }); }
      rand = mulberry32(semillaNum('op|' + enc.id + '|' + (fase === 'probado' ? 'p' : 'e')));
      for (i = arr.length - 1; i > 0; i--) { j = Math.floor(rand() * (i + 1)); t = arr[i]; arr[i] = arr[j]; arr[j] = t; }
      return arr;
    };

    function enLibreta(id) { return S.libreta.some(function (l) { return l.c === id; }); }
    function idxOlvidados() {
      return lista.filter(function (c) { var s = S.conceptos[c.id]; return s.olv && s.e >= 2; });
    }
    function aplicaOlvido() {
      if (S.energia >= UMBRAL_OLVIDO) { return; }
      var olv = idxOlvidados().length;
      if (olv >= MAX_OLVIDADOS) { return; }
      var cand = lista.filter(function (c) { var s = S.conceptos[c.id]; return s.e >= 2 && !s.olv; });
      cand.sort(function (a, b) { return (S.conceptos[a.id].ult - S.conceptos[b.id].ult) || (a._i - b._i); });
      while (olv < MAX_OLVIDADOS && cand.length) { S.conceptos[cand.shift().id].olv = true; olv++; }
    }

    S.gasta = function (n) {
      S.energia = Math.max(MIN_ENERGIA, S.energia - (n || 0));
      aplicaOlvido();
      S.guarda();
      return S.energia;
    };
    S.recarga = function (n) {
      S.energia = Math.min(100, S.energia + (n || 0));
      S.guarda();
      return S.energia;
    };
    S.olvidados = function () { return idxOlvidados().map(function (c) { return c.id; }); };

    S.marcaVisto = function (idConcepto) {
      var c = S.conceptos[idConcepto];
      if (!c) { return null; }
      S.vistas[idConcepto] = 1;
      c.ult = hoy();
      if (c.e < 1) { c.e = 1; S.gasta(GASTO_VISTO); } else { S.guarda(); }
      return c.e;
    };

    function hechosHoy() {
      var h = S.sesion.hechos;
      if (!h || h.dia !== hoy()) { h = S.sesion.hechos = { dia: hoy(), ids: [] }; }
      return h.ids;
    }
    /* no repite hoy un encargo ya acertado, salvo que no queden otros */
    function elige(es, k) {
      var ids = hechosHoy(), cand = es.filter(function (e) { return ids.indexOf(e.id) < 0; });
      if (!cand.length) { cand = es; }
      return cand[k % cand.length];
    }
    S.siguienteAprender = function () {
      // cada dos tropiezos el concepto cede el turno a los demás y vuelve más tarde
      var i, c, s, es, mejor = null, rm = 1e9, r;
      for (i = 0; i < lista.length; i++) {
        c = lista[i]; s = S.conceptos[c.id];
        if (s.olv) { continue; }
        es = encPorC[c.id] || []; r = Math.floor((s.n | 0) / 2);
        if (r >= rm) { continue; }
        if (s.e === 0) { rm = r; mejor = { fase: 'visto', concepto: c, encargo: null }; continue; }
        if (!es.length) { continue; }
        if (s.e < 3) { rm = r; mejor = { fase: 'probado', concepto: c, encargo: elige(es, s.ok + (s.n | 0)) }; continue; }
        if (!enLibreta(c.id)) { rm = r; mejor = { fase: 'explicado', concepto: c, encargo: es[es.length - 1] }; }
      }
      return mejor;
    };

    S.siguienteAyudar = function () {
      var olv = idxOlvidados(), i, es;
      for (i = 0; i < olv.length; i++) {
        es = encPorC[olv[i].id] || [];
        if (es.length) { return { concepto: olv[i], encargo: es[es.length - 1] }; }
      }
      return null;
    };

    function acierta(enc, resp, fase) {
      if (typeof resp === 'number') { var o = S.opciones(enc, fase === 'probado' ? 'probado' : 'explicado')[resp]; return !!(o && o.ok); }
      return norm(resp) === norm(S.resuelve(enc, enc.correcta));
    }

    S.ayuda = function (idEncargo, ok) {
      var enc = encById[idEncargo], c;
      if (!enc) { return null; }
      c = S.conceptos[enc.concepto];
      if (ok && c) { c.olv = false; c.ult = hoy(); S.recarga(RECARGA_AYUDA); } else { S.guarda(); }
      return { ok: !!ok, concepto: enc.concepto, estadoNuevo: c ? c.e : 0, energia: S.energia };
    };

    S.responde = function (idEncargo, resp, fase) {
      var enc = encById[idEncargo], c, ok, ent;
      if (!enc) { return { ok: false, error: 'encargo desconocido', concepto: null, estadoNuevo: 0, energia: S.energia }; }
      c = S.conceptos[enc.concepto];
      fase = fase || (c.e >= 3 ? 'explicado' : 'probado');
      ok = acierta(enc, resp, fase);
      if (fase === 'ayudar') { return S.ayuda(idEncargo, ok); }
      if (fase === 'probado' && c.e < 2) { c.e = 2; c.ay = 1; c.ok = 0; }
      c.ult = hoy();
      if (ok) {
        if (fase === 'probado') {
          c.ok++;
          if (c.ok >= 2) { c.e = 3; c.ay = 0; c.ok = 0; }
        } else if (c.e >= 3) {
          c.ok = 0; c.ay = 0;
          if (!enLibreta(enc.concepto)) { S.libreta.push({ c: enc.concepto, txt: S.resuelve(enc, enc.correcta), d: hoy() }); }
        }
        S.gasta(GASTO_ENCARGO);
      } else { // fallo: devuelve la ayuda y baja un estado, sin coste
        c.ay = 1; c.ok = 0; c.n = (c.n | 0) + 1; c.e = Math.max(1, c.e - 1);
        S.guarda();
      }
      if (ok && hechosHoy().indexOf(enc.id) < 0) { hechosHoy().push(enc.id); S.guarda(); }
      ent = { ok: ok, concepto: enc.concepto, estadoNuevo: c.e, energia: S.energia, ay: c.ay, correcta: S.resuelve(enc, enc.correcta), porque: S.resuelve(enc, enc.porque) };
      return ent;
    };

    /* ficha */
    S.nExplicados = function () {
      var n = 0, i;
      for (i = 0; i < lista.length && i < N_FICHA; i++) { if (S.conceptos[lista[i].id].e === 3) { n++; } }
      return n;
    };
    S.est5 = function () {
      var n = 0, i;
      for (i = 0; i < lista.length && i < N_FICHA; i++) { n += (S.conceptos[lista[i].id].e & 3) * Math.pow(4, i); }
      return codifica(n, 5);
    };
    S.fichaActual = function () {
      var id = id4De(S.nombre || S.alias), est = S.est5(), suf = sufDe(id, S.nExplicados(), ahora());
      return id + '-' + est + '-' + suf + '-' + colaDe(id, est, suf);
    };
    S.dormir = function () {
      var f = S.fichaActual();
      S.sesion.dormido = true; S.sesion.ficha = f;
      S.guarda();
      return f;
    };
    S._restaura = function (n) {
      var i, e, c, es;
      for (i = 0; i < lista.length && i < N_FICHA; i++) {
        e = Math.floor(n / Math.pow(4, i)) % 4; c = S.conceptos[lista[i].id];
        c.e = e; c.ay = e === 2 ? 1 : 0; c.ok = 0; c.olv = false; c.ult = e > 0 ? hoy() : 0;
        if (e > 0) { S.vistas[lista[i].id] = 1; }
        es = encPorC[lista[i].id];
        if (e === 3 && es && es.length && !enLibreta(lista[i].id)) { S.libreta.push({ c: lista[i].id, txt: S.resuelve(es[0], es[0].correcta), d: hoy() }); }
      }
    };
    return S;
  }

  function datosDe(nivel, data) {
    var d = data || (raiz().DUALITO_DATA && raiz().DUALITO_DATA[nivel]);
    return d || { nivel: nivel, conceptos: [], encargos: [] };
  }

  /* ---------- API ---------- */
  var api = {
    ahora: function () { return new Date(); },

    init: function (opts) {
      opts = opts || {};
      var nivel = opts.nivel || (opts.data && opts.data.nivel) || 'basica';
      var data = datosDe(nivel, opts.data), raw = leer(PREFIJO + nivel), saved = null, S;
      try { saved = raw ? JSON.parse(raw) : null; } catch (e) { saved = null; }
      if (saved && typeof saved !== 'object') { saved = null; }
      S = crear(nivel, data, saved, opts.nombre, false);
      activa = S;
      S.guarda();
      return S;
    },

    despertarFicha: function (ficha, nombreCompleto, nivel, data) {
      var p = parseFicha(ficha), vars, ok = false, n, S, id;
      if (!p) { return { ok: false, motivo: 'La ficha debe tener 15 caracteres: 4 + 5 + 4 + 2. Revisa que no falte ninguno.', S: null }; }
      if (decodifica(p.id4) < 0 || decodifica(p.est5) < 0 || decodifica(p.cola) < 0) {
        return { ok: false, motivo: 'Hay un car\u00e1cter que no existe en las partes en may\u00fasculas: no se usan 0, O, 1, I ni L. Revisa la ficha.', S: null };
      }
      vars = variantesSuf(p.suf);
      vars.forEach(function (v) { if (colaDe(p.id4, p.est5, v) === p.cola) { ok = true; } });
      if (!ok) { return { ok: false, motivo: 'La ficha tiene un error: alg\u00fan car\u00e1cter no coincide. Rev\u00edsala con calma.', S: null }; }
      id = id4De(nombreCompleto);
      if (id !== p.id4) { return { ok: false, motivo: 'Esta ficha no es de este nombre. Escribe tu nombre completo y apellidos como en el aula.', S: null }; }
      n = decodifica(p.est5);
      if (n < 0 || n >= MAX_EST) { return { ok: false, motivo: 'La ficha no es v\u00e1lida.', S: null }; }
      nivel = nivel || 'basica';
      S = crear(nivel, datosDe(nivel, data), null, nombreCompleto, true);
      S._restaura(n);
      activa = S;
      S.guarda();
      return { ok: true, motivo: 'Ficha correcta. Dualito recupera lo que sab\u00eda.', S: S };
    },

    olvidar: function () {
      NIVELES.forEach(function (n) { borrar(PREFIJO + n); });
      if (activa) { borrar(PREFIJO + activa.nivel); activa._olvida(); }
    },

    // utilidades (pruebas / otros modulos)
    normaliza: norm,
    id4: id4De,
    _limpiaMemoria: function () { memoria = {}; activa = null; },
    _mulberry32: mulberry32,
    ALFABETO: ALFA
  };

  if (typeof window !== 'undefined') { window.DualitoEstado = api; }
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; }
})();

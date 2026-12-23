/* Dualito · personaje modelado en Blender (tools/blender/) con ojos dibujados en vivo.
   API: var r = DualitoRobot.mount(el,{tam}); r.estado(x); r.energia(0..4); r.mira(dx,dy); r.saluda(); r.destruir()
   Fotogramas en img/dualito-poses.webp (giro de -24° a 24° y saludo). Posición de los ojos en img/dualito-poses.js */
(function (root) {
  "use strict";
  var ESTADOS = ["neutro", "feliz", "curioso", "pensando", "cansado", "dormido", "olvido", "despierta", "guino", "habla", "sorpresa", "decidido"];
  var AZUL = "#AAC2E2", NARANJA = "#F9BA86";
  var P = root.DUALITO_POSES;                 // {px,cols,giro,saludo,suelo,ojos:[[[x,y,s],[x,y,s]],…]}
  var dir = (document.currentScript && document.currentScript.src || "").replace(/[^\/]*$/, "");
  var hoja = null, espera = [];
  function carga(fn) {
    if (hoja && hoja.complete && hoja.naturalWidth) return fn();
    espera.push(fn);
    if (!hoja) { hoja = new Image(); hoja.onload = function () { espera.splice(0).forEach(function (f) { f(); }); }; hoja.src = dir + "img/dualito-poses.webp"; }
  }
  function pildora(c, x, y, w, h) { var r = Math.min(w, h) / 2; c.beginPath(); c.moveTo(x - w / 2 + r, y - h / 2); c.arcTo(x + w / 2, y - h / 2, x + w / 2, y + h / 2, r); c.arcTo(x + w / 2, y + h / 2, x - w / 2, y + h / 2, r); c.arcTo(x - w / 2, y + h / 2, x - w / 2, y - h / 2, r); c.arcTo(x - w / 2, y - h / 2, x + w / 2, y - h / 2, r); c.closePath(); c.fill(); }

  function mount(el, o) {
    o = o || {};
    var caja = document.createElement("div"), cv = document.createElement("canvas"), c = cv.getContext("2d");
    caja.className = "dualito-robot"; caja.setAttribute("role", "img"); caja.setAttribute("aria-label", "Dualito, el robot asistente");
    if (o.tam) caja.style.width = typeof o.tam === "number" ? o.tam + "px" : o.tam;
    caja.appendChild(cv); el.appendChild(caja);
    var quieto = !!(root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches);
    var est = "neutro", ene = 4, vivo = true, raf = 0, t0 = 0, tEst = 0, parp = 2500, finParp = 0, finSal = 0, sigMir = 1500, mirX = 0, mirY = 0, azar = Math.random, prox = null;
    function ahora() { return root.performance ? performance.now() : 0; }
    // valores que persiguen a su objetivo con suavidad
    var v = { g: 0, l: 0, a: 0, ox: 0, oy: 0, h: 1, w: 1, arco: 0, hd: 1, inc: 0 }, d = { g: 0, l: 0, a: 0, ox: 0, oy: 0, h: 1, w: 1, arco: 0, hd: 1, inc: 0 }, mx = 0, my = 0;

    function objetivo(t) {
      var ap = [0.5, 0.62, 0.78, 0.92, 1][ene];            // energía: apertura de los ojos
      var viv = est === "dormido" ? 0 : ene < 2 ? 0.5 : 1;
      if (t > sigMir) { var z = azar(); mirX = z < 0.34 ? 0 : (azar() * 2 - 1) * 1.5; mirY = z < 0.34 ? 0 : (azar() - 0.55) * 1.3; sigMir = t + 1100 + azar() * 3200; }
      d.g = mx * 14 + viv * (6.5 * Math.sin(t / 2310) + 4.2 * Math.sin(t / 3770 + 1.3) + mirX * 2.4); d.l = mx * -1.2 + viv * (1.1 * Math.sin(t / 2890 + 0.6) + 0.7 * Math.sin(t / 1730)); d.a = 0; d.ox = mx * 1.0 + mirX * viv * 0.6; d.oy = my * 0.8 + mirY * viv * 0.6; d.inc = 0; d.h = ap; d.hd = ap; d.w = 1; d.arco = 0;
      if (est === "feliz") { d.arco = 1; d.l += Math.sin((t - tEst) / 170) * 1.6 * Math.max(0, 1 - (t - tEst) / 1500); }
      else if (est === "curioso") { d.g -= 11; d.l -= 5; d.oy -= 0.4; }
      else if (est === "pensando") { d.g += 13; d.l += 3; d.ox += 0.9; d.oy -= 1.3; d.h = d.hd = 0.82; d.inc = 0.3; }
      else if (est === "cansado") { d.h = d.hd = 0.42; d.oy += 0.7; d.l += 1.5; }
      else if (est === "dormido") { d.g = 0; d.h = d.hd = 0.13; d.w = 1.75; d.oy = 1; d.ox = 0; d.l = 2; }
      else if (est === "olvido") { d.g -= 14; d.l -= 4; d.ox -= 0.8; d.oy -= 0.9; d.h = 0.95; d.hd = 0.6; d.inc = -0.2; }
      
      else if (est === "sorpresa") { d.h = d.hd = 0.62; d.w = 1.62; d.oy -= 0.5; }
      else if (est === "decidido") { d.h = d.hd = 0.74; d.w = 1.15; d.inc = 0.16; d.g = 0; d.l = 0; }
      else if (est === "guino") { d.arco = 0; d.l -= 4; d.g -= 6; }
      else if (est === "habla") { d.l += Math.sin((t - tEst) / 420) * 1.1; }
      if (t < finSal && est !== "dormido") { d.a = 0.86 + Math.sin(t / 150) * 0.12; d.l -= 4; }   // saludo con la aleta
    }
    function pinta(t) {
      if (!hoja || !hoja.naturalWidth) return;
      var lado = Math.max(1, caja.clientWidth), dpr = Math.min(2, root.devicePixelRatio || 1), n = Math.round(lado * dpr);
      if (cv.width !== n) { cv.width = cv.height = n; }
      var resp = quieto ? 0 : Math.sin(t / 1500) * (est === "dormido" ? 1.5 : 1), u = n / 100;
      var ff = v.a > 0.03 ? P.giro + Math.min(P.saludo - 1, Math.round(v.a * (P.saludo - 1))) : (Math.max(-24, Math.min(24, v.g)) + 24) / 48 * (P.giro - 1);
      var f = Math.floor(ff), fr = ff - f, f2 = fr > 0.02 ? f + 1 : f;
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, n, n);
      // sombra de contacto
      c.save(); c.translate(50 * u, P.suelo * u); c.scale(1, 0.13); var s = c.createRadialGradient(0, 0, 0, 0, 0, 33 * u); s.addColorStop(0, "rgba(72,54,34,.36)"); s.addColorStop(0.55, "rgba(72,54,34,.15)"); s.addColorStop(1, "rgba(72,54,34,0)"); c.fillStyle = s; c.beginPath(); c.arc(0, 0, 33 * u, 0, 7); c.fill(); c.restore();
      // cuerpo: se inclina desde los pies y respira
      c.translate(50 * u, P.suelo * u); c.rotate(v.l * Math.PI / 180); c.scale(1 - resp * 0.003, 1 + resp * 0.006); c.translate(-50 * u, -P.suelo * u);
      c.imageSmoothingQuality = "high";
      [f, f2].forEach(function (k, i) { if (i && f2 === f) return; c.globalAlpha = i ? fr : 1; c.drawImage(hoja, (k % P.cols) * P.px, Math.floor(k / P.cols) * P.px, P.px, P.px, 0, 0, n, n); }); c.globalAlpha = 1;
      var cierre = t < finParp ? Math.min(1, Math.abs((finParp - t) / 95 - 1)) : 1;
      P.ojos[f].forEach(function (e0, i) {
        var e1 = P.ojos[f2][i], e = [e0[0] + (e1[0] - e0[0]) * fr, e0[1] + (e1[1] - e0[1]) * fr, e0[2] + (e1[2] - e0[2]) * fr];
        var x = (e[0] + v.ox) * u, y = (e[1] + v.oy) * u, W0 = 2.82 * v.w * e[2] * u, H0 = 7.2 * u, h = H0 * Math.max(0.11, (i ? v.hd : v.h) * cierre), col = i ? NARANJA : AZUL;
        c.shadowColor = col; c.shadowBlur = 2.2 * u * (0.3 + ene / 6); c.fillStyle = c.strokeStyle = col;
        if (v.arco > 0.5 || (est === "guino" && i)) { c.lineWidth = 2.1 * u; c.lineCap = "round"; c.beginPath(); c.arc(x, y + 1.5 * u, 2.9 * u * e[2], Math.PI * 1.1, Math.PI * 1.9); c.stroke(); c.shadowBlur = 0; return; }
        c.save(); c.translate(x, y); c.rotate((i ? -1 : 1) * v.inc); c.translate(-x, -y); pildora(c, x, y, W0, h); c.restore(); c.shadowBlur = 0;
        if (h > H0 * 0.4) { c.fillStyle = "rgba(255,255,255,.8)"; c.beginPath(); c.ellipse(x + 0.42 * u * e[2], y - h / 2 + 1.45 * u, 0.5 * u * e[2], 0.62 * u, 0, 0, 7); c.fill(); }
      });
    }
    function bucle(t) {
      if (!vivo) return;
      var dt = Math.min(60, t - (t0 || t)); t0 = t;
      if (prox && t >= finParp - 105) { est = prox; prox = null; tEst = t; if (est === "despierta") finSal = t + 2400; if (est === "feliz") v.arco = 1; else v.arco = 0; }
      objetivo(t);
      var k = 1 - Math.exp(-dt / 130); for (var q in v) v[q] += (d[q] - v[q]) * (q === "a" ? 1 - Math.exp(-dt / 170) : k);
      if (t > parp) { finParp = t + 180; parp = t + 3600 + (t * 7919 % 3200); }
      pinta(t); raf = requestAnimationFrame(bucle);
    }
    function yaMismo() { if (!vivo || !quieto) return; tEst = -9999; objetivo(0); d.a = 0; for (var q in v) v[q] = d[q]; pinta(0); }
    carga(function () { if (!vivo) return; if (quieto) yaMismo(); else raf = requestAnimationFrame(bucle); });
    var obs = root.ResizeObserver ? new ResizeObserver(yaMismo) : null; if (obs) obs.observe(caja);

    return {
      el: caja,
      estado: function (e) { if (ESTADOS.indexOf(e) < 0) e = "neutro"; if (quieto) est = e; else if (e !== (prox || est)) { prox = e; finParp = ahora() + 200; } yaMismo(); return this; },
      energia: function (n) { ene = Math.max(0, Math.min(4, n | 0)); yaMismo(); return this; },
      mira: function (x, y) { if (quieto) return this; mx = Math.max(-1, Math.min(1, x || 0)); my = Math.max(-1, Math.min(1, y || 0)); return this; },
      saluda: function () { finSal = ahora() + 2600; return this; },
      video: function () { return this; },
      destruir: function () { vivo = false; cancelAnimationFrame(raf); if (obs) obs.disconnect(); caja.remove(); }
    };
  }
  root.DualitoRobot = { mount: mount, estados: ESTADOS };
})(window);

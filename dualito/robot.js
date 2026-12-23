/* Dualito · personaje modelado en Blender (tools/blender/) dentro de su pantalla, con ojos LED dibujados en vivo.
   API: r=DualitoRobot.mount(el,{tam,nivel}); r.estado(x); r.energia(0..100); r.mira(dx,dy); r.saluda(); r.destruir()
   Cambio de expresión (como en Muse): 1) cierra los ojos y baja un poco, 2) con los ojos cerrados cambia de postura y de encuadre, 3) los abre ya con la nueva. */
(function (root) {
  "use strict";
  // z: zoom de cámara · x,y: punto que mira (en % del render) · pose: hoja de fotogramas
  var CAM = {
    neutro: { z: 1.12, y: 49 }, habla: { z: 1.42, y: 40 }, feliz: { z: 1.22, y: 46 }, sorpresa: { z: 1.95, y: 33 }, pensando: { z: 1.75, y: 35, x: 52 },
    decidido: { z: 1.5, y: 38 }, curioso: { z: 1.6, y: 36, x: 48 }, cansado: { z: 1.04, y: 51 }, dormido: { z: .98, y: 52 }, olvido: { z: 1.62, y: 36 }, guino: { z: 1.6, y: 36 }, despierta: { z: 1.08, y: 48, x: 53 },
    caja: { z: 1.2, y: 50, pose: "c" }, trabaja: { z: 1.3, y: 45, pose: "p" }, lee: { z: 1.3, y: 47, pose: "l" }
  };
  var AZUL = "#A9CBFF", NARANJA = "#FFB06B";
  // fondo de la pantalla según el momento: [arriba, abajo, suelo]
  var FONDO = { basica: [["#dcebd6", "#a9c8a2", "#8fb288"], ["#e8edcf", "#c3cf97", "#a9b87c"]], medio: [["#ffe3c4", "#ffbf8c", "#eb9f68"], ["#ffdcd2", "#f8b3a0", "#e2937e"]], superior: [["#d6e3ff", "#9db9f2", "#7f9ddc"], ["#dcdcff", "#b3b0ee", "#9490d6"]] };
  var NOCHE = ["#39436b", "#232a4b", "#1a2039"], P = root.DUALITO_POSES;
  var dir = (document.currentScript && document.currentScript.src || "").replace(/[^\/]*$/, ""), hoja = null, espera = [];
  function carga(fn) { if (hoja && hoja.complete && hoja.naturalWidth) return fn(); espera.push(fn); if (!hoja) { hoja = new Image(); hoja.onload = function () { espera.splice(0).forEach(function (f) { f(); }); }; hoja.src = dir + "img/dualito-poses.webp"; } }
  // cuadrado de esquina continua (superelipse), como los iconos de Apple
  function squircle(c, cx, cy, r) { var n = 5, i, a, x, y; c.beginPath(); for (i = 0; i <= 120; i++) { a = i / 120 * Math.PI * 2; x = Math.cos(a); y = Math.sin(a); x = Math.sign(x) * Math.pow(Math.abs(x), 2 / n); y = Math.sign(y) * Math.pow(Math.abs(y), 2 / n); c[i ? "lineTo" : "moveTo"](cx + x * r, cy + y * r); } c.closePath(); }
  function pildora(c, w, h) { var r = Math.min(w, h) / 2; c.beginPath(); c.moveTo(-w / 2 + r, -h / 2); c.arcTo(w / 2, -h / 2, w / 2, h / 2, r); c.arcTo(w / 2, h / 2, -w / 2, h / 2, r); c.arcTo(-w / 2, h / 2, -w / 2, -h / 2, r); c.arcTo(-w / 2, -h / 2, w / 2, -h / 2, r); c.closePath(); c.fill(); }
  function hex(h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }
  function rgb(a) { return "rgb(" + a.map(Math.round).join(",") + ")"; }

  function mount(el, o) {
    o = o || {};
    var caja = document.createElement("div"), cv = document.createElement("canvas"), c = cv.getContext("2d");
    caja.className = "dualito-robot"; caja.setAttribute("role", "img"); caja.setAttribute("aria-label", "Dualito, el robot asistente");
    if (o.tam) caja.style.width = typeof o.tam === "number" ? o.tam + "px" : o.tam;
    caja.appendChild(cv); el.appendChild(caja);
    var quieto = !!(root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches);
    var est = "neutro", prox = null, tCam = 0, ene = 100, vivo = true, raf = 0, t0 = 0, tEst = 0, parp = 2500, finParp = 0, finSal = 0, sigMir = 1500, mirX = 0, mirY = 0, mx = 0, my = 0, azar = Math.random;
    var fondos = FONDO[o.nivel] || FONDO.medio, fon = fondos[0].map(hex);
    var v = { g: 0, l: 0, a: 0, ox: 0, oy: 0, z: 1.12, cx: 50, cy: 49 }, d = {}; for (var k0 in v) d[k0] = v[k0];
    var MEDIO = 170;                                   // ms de cada mitad del cambio
    function ahora() { return root.performance ? performance.now() : 0; }

    function objetivo(t) {
      var C = CAM[est] || CAM.neutro, s = t - tEst, viv = est === "dormido" ? 0 : est === "cansado" ? .4 : 1;
      if (t > sigMir) { var q = azar() < .34 ? 0 : 1; mirX = q * (azar() * 2 - 1) * 1.4; mirY = q * (azar() - .5) * 1.1; sigMir = t + 1100 + azar() * 3200; }
      d.z = C.z; d.cx = C.x || 50; d.cy = C.y;
      d.g = mx * 7 + viv * (3.6 * Math.sin(t / 2310) + 2.4 * Math.sin(t / 3770 + 1.3) + mirX * 1.6);
      d.l = viv * (1.1 * Math.sin(t / 2890 + .6) + .7 * Math.sin(t / 1730)) - mx * .8; d.a = 0; d.ox = mx * .9 + mirX * viv * .5; d.oy = my * .7 + mirY * viv * .5;
      if (est === "feliz") d.l += Math.sin(s / 150) * 3 * Math.max(0, 1 - s / 1500);
      else if (est === "curioso") { d.g -= 7; d.l -= 9; }
      else if (est === "pensando") { d.g = 8; d.l = 4; d.ox = 1.2; d.oy = -1.4; }
      else if (est === "sorpresa") { d.g = 0; d.l = 0; d.ox = d.oy = 0; }
      else if (est === "decidido") { d.g = 0; d.l = 0; d.oy = .3; }
      else if (est === "cansado") { d.l += 4; d.oy = 1.2; }
      else if (est === "dormido") { d.g = 0; d.l = 5; d.ox = 0; d.oy = 1.6; }
      else if (est === "olvido") { d.g -= 7; d.l -= 5; }
      else if (est === "caja") { d.oy = .4; }
      else if (est === "trabaja") { d.ox = Math.sin(t / 380) * 1.1; d.oy = 1.3; }
      else if (est === "lee") { d.ox = ((t / 1500) % 1 - .5) * 2.6; d.oy = 1.4; }
      if (t < finSal && est !== "dormido" && !C.pose) { d.a = .86 + Math.sin(t / 150) * .14; d.l -= 3; d.z = Math.min(d.z, 1.1); d.cx = 53; d.cy = 48; }
    }
    // dibuja un ojo: cada expresión es una FORMA distinta, no solo un tamaño
    function ojo(i, u, e, cierre, t) {
      var col = i ? NARANJA : AZUL, s = t - tEst, W = 2.95 * u * e, H = 7.3 * u, luz = 1, giro = 0;
      c.fillStyle = c.strokeStyle = col; c.lineCap = "round"; c.shadowColor = col; c.shadowBlur = 5 * u;
      if (cierre < .3 && est !== "dormido") { pildora(c, W * 1.5, 1.1 * u); return; }
      if (est === "feliz" || (est === "guino" && i)) { c.lineWidth = 2.3 * u; c.beginPath(); c.arc(0, 1.9 * u, 3.4 * u * e, Math.PI * 1.08, Math.PI * 1.92); c.stroke(); return; }
      if (est === "dormido") { c.globalAlpha = .55 + .2 * Math.sin(t / 1500); c.lineWidth = 1.5 * u; c.beginPath(); c.arc(0, -1.6 * u, 3.3 * u * e, Math.PI * .12, Math.PI * .88); c.stroke(); c.globalAlpha = 1; return; }
      if (est === "sorpresa") { var g = 1 + .22 * Math.exp(-s / 160) * Math.cos(s / 55); c.lineWidth = 1.7 * u; c.beginPath(); c.arc(0, 0, 3.9 * u * g, 0, 7); c.stroke(); c.beginPath(); c.arc(0, 0, 1.4 * u, 0, 7); c.fill(); return; }
      if (est === "pensando") {                        // luces que se encienden por turnos, de abajo arriba
        var f = quieto ? 2 : (t / 260 + (i ? 1.5 : 0)) % 4;
        for (var k = 0; k < 3; k++) { var on = Math.max(.16, 1 - Math.abs(f - k)); c.globalAlpha = on; c.shadowBlur = 6 * u * on; c.beginPath(); c.arc(0, (2.9 - k * 2.9) * u, 1.2 * u, 0, 7); c.fill(); } c.globalAlpha = 1; return;
      }
      if (est === "decidido") { var a = W * .8, b = H * .36; c.lineJoin = "round"; c.lineWidth = 1.2 * u; c.beginPath(); c.moveTo(-a, i ? 0 : -b); c.lineTo(a, i ? -b : 0); c.lineTo(a, b); c.lineTo(-a, b); c.closePath(); c.fill(); c.stroke(); return; }
      if (est === "cansado") { H *= .34; W *= 1.25; luz = .72; }
      else if (est === "curioso") { H *= i ? .62 : 1.12; W *= i ? 1 : 1.12; }
      else if (est === "olvido") { luz = i ? (Math.sin(t / 90) + Math.sin(t / 233) > .2 || quieto ? .95 : .3) : 1; H *= i ? .5 : 1; giro = i ? 0 : .28; }
      else if (est === "habla") { H *= 1 + .07 * Math.sin(t / 130); }
      else if (est === "trabaja" || est === "lee") H *= .72;
      c.globalAlpha = luz; c.rotate(giro); pildora(c, W, Math.max(1.1 * u, H * cierre)); c.shadowBlur = 0;
      if (cierre > .7 && H > 3 * u) { c.fillStyle = "rgba(255,255,255,.85)"; c.beginPath(); c.ellipse(.45 * u * e, -H / 2 + 1.5 * u, .5 * u * e, .65 * u, 0, 0, 7); c.fill(); } c.globalAlpha = 1;
    }
    function pinta(t) {
      if (!hoja || !hoja.naturalWidth) return;
      var lado = Math.max(1, caja.clientWidth), dpr = Math.min(2, root.devicePixelRatio || 1), n = Math.round(lado * dpr); if (cv.width !== n) cv.width = cv.height = n;
      var C = CAM[est] || CAM.neutro, u = n / 100, cambio = prox ? Math.min(1, (t - tCam) / MEDIO) : Math.max(0, 1 - (t - tCam) / (MEDIO * 1.5)); if (quieto) cambio = 0;
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, n, n);
      // marco del aparato + pantalla
      c.fillStyle = "#fff"; squircle(c, n / 2, n / 2, n / 2); c.fill();
      c.save(); squircle(c, n / 2, n / 2, n / 2 - 2.6 * u); c.clip();
      var ob = (est === "dormido" ? NOCHE : fondos[Math.floor(t / 26000) % 2]).map(hex), kf = quieto ? 1 : .03; fon = fon.map(function (a, i) { return a.map(function (x, j) { return x + (ob[i][j] - x) * kf; }); });
      var z = v.z * (1 - .035 * cambio), X = function (p) { return n / 2 + (p - v.cx) * u * z; }, Y = function (p) { return n / 2 + (p - v.cy) * u * z; }, ys = Y(P.suelo - 5);
      var g = c.createLinearGradient(0, 0, 0, ys); g.addColorStop(0, rgb(fon[0])); g.addColorStop(1, rgb(fon[1])); c.fillStyle = g; c.fillRect(0, 0, n, n);
      // luz ambiente que se desplaza despacio
      var lx = n * (.5 + .22 * Math.sin(t / 7000)), lg = c.createRadialGradient(lx, n * .3, 0, lx, n * .3, n * .6); lg.addColorStop(0, est === "dormido" ? "rgba(160,175,255,.16)" : "rgba(255,255,255,.55)"); lg.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = lg; c.fillRect(0, 0, n, n);
      var sg = c.createLinearGradient(0, ys, 0, n + 8 * u); sg.addColorStop(0, rgb(fon[2])); sg.addColorStop(1, rgb(fon[1])); c.fillStyle = sg; c.fillRect(0, ys, n, n);
      if (ys < n) { var hz = c.createLinearGradient(0, ys - 5 * u, 0, ys + 5 * u); hz.addColorStop(0, "rgba(255,255,255,0)"); hz.addColorStop(.5, rgb(fon[1])); hz.addColorStop(1, "rgba(255,255,255,0)"); c.globalAlpha = .8; c.fillStyle = hz; c.fillRect(0, ys - 5 * u, n, 10 * u); c.globalAlpha = 1; }
      c.setTransform(z, 0, 0, z, n / 2 - v.cx * u * z, n / 2 - v.cy * u * z);
      if (!C.pose || C.pose !== "p") [[36, .30], [21, .42]].forEach(function (q) { c.save(); c.translate(50 * u, (P.suelo - .6) * u); c.scale(1, .14); var s = c.createRadialGradient(0, 0, 0, 0, 0, q[0] * u); s.addColorStop(0, "rgba(70,38,18," + q[1] + ")"); s.addColorStop(1, "rgba(70,38,18,0)"); c.fillStyle = s; c.beginPath(); c.arc(0, 0, q[0] * u, 0, 7); c.fill(); c.restore(); });
      var resp = quieto ? 0 : Math.sin(t / (est === "dormido" ? 1100 : 1500)) * (est === "dormido" ? 2.4 : 1);
      c.save(); c.translate(50 * u, P.suelo * u); if (C.pose !== "p") c.rotate(v.l * Math.PI / 180); c.scale(1 + cambio * .02 - resp * .003, 1 - cambio * .035 + resp * .006); c.translate(-50 * u, -P.suelo * u);
      var R, ff; if (C.pose) { R = P[C.pose]; ff = 1 + Math.max(-1, Math.min(1, v.g / 5)); } else if (v.a > .06) { R = P.s; ff = Math.round(v.a * (R[1] - 1)); } else { R = P.g; ff = (Math.max(-P.max, Math.min(P.max, v.g)) + P.max) / (2 * P.max) * (R[1] - 1); }
      var f = R[0] + Math.floor(ff), fr = ff - Math.floor(ff), f2 = fr > .02 ? f + 1 : f; c.imageSmoothingQuality = "high";
      if (est === "dormido") c.filter = "brightness(.72) saturate(.85)";
      [f, f2].forEach(function (k, i) { if (i && f2 === f) return; c.globalAlpha = i ? fr : 1; c.drawImage(hoja, (k % P.cols) * P.px, Math.floor(k / P.cols) * P.px, P.px, P.px, 0, 0, n, n); }); c.globalAlpha = 1; c.filter = "none";
      var cierre = Math.max(0, 1 - cambio * 1.25); if (t < finParp) cierre = Math.min(cierre, Math.abs((finParp - t) / 90 - 1));
      (P.ojos[f] || P.ojos[4]).forEach(function (e0, i) { var e1 = (P.ojos[f2] || P.ojos[4])[i], m = function (j) { return e0[j] + (e1[j] - e0[j]) * fr; }; c.save(); c.translate((m(0) + v.ox) * u, (m(1) + v.oy) * u); ojo(i, u, m(2), cierre, t); c.restore(); });
      c.restore();
      if (est === "olvido") { var fq = quieto ? 0 : Math.sin(t / 520); c.fillStyle = "#fff"; c.shadowColor = "rgba(60,30,10,.35)"; c.shadowBlur = 2 * u; c.font = "800 " + 13 * u + "px B,sans-serif"; c.save(); c.translate(70 * u, (24 + fq * 1.2) * u); c.rotate(.16 + fq * .05); c.fillText("?", 0, 0); c.restore(); c.shadowBlur = 0; }
      if (est === "dormido" && !quieto) for (var k = 0; k < 3; k++) { var f3 = (t / 3600 + k / 3) % 1; c.globalAlpha = Math.sin(f3 * Math.PI) * .9; c.fillStyle = "#cfd8ff"; c.font = "800 " + (4 + f3 * 5) * u + "px B,sans-serif"; c.fillText("z", (66 + f3 * 9 + Math.sin(f3 * 6) * 1.5) * u, (27 - f3 * 17) * u); } c.globalAlpha = 1;
      c.restore();
    }
    function bucle(t) {
      if (!vivo) return; var dt = Math.min(60, t - (t0 || t)); t0 = t;
      if (prox && t - tCam >= MEDIO) {                 // ojos cerrados: aquí se cambia de postura y encuadre
        var otra = (CAM[est] || {}).pose !== (CAM[prox] || {}).pose; est = prox; prox = null; tEst = tCam = t; if (est === "despierta") finSal = t + 2400;
        if (otra) { objetivo(t); v.z = d.z * .94; v.cx = d.cx; v.cy = d.cy; v.g = d.g; v.a = 0; }
      }
      objetivo(t); var k = 1 - Math.exp(-dt / 150), kc = 1 - Math.exp(-dt / 230);
      for (var q in v) v[q] += (d[q] - v[q]) * (q === "z" || q === "cx" || q === "cy" ? kc : k);
      if (t > parp && !prox) { finParp = t + 180; parp = t + 2800 + azar() * 3600; }
      pinta(t); raf = requestAnimationFrame(bucle);
    }
    function yaMismo() { if (!vivo || !quieto) return; tEst = -9999; objetivo(0); d.a = 0; for (var q in v) v[q] = d[q]; fon = (est === "dormido" ? NOCHE : fondos[0]).map(hex); pinta(0); }
    carga(function () { if (!vivo) return; if (quieto) yaMismo(); else raf = requestAnimationFrame(bucle); });
    var obs = root.ResizeObserver ? new ResizeObserver(yaMismo) : null; if (obs) obs.observe(caja);
    return {
      el: caja,
      estado: function (e) { if (!CAM[e]) e = "neutro"; if (quieto) { est = e; yaMismo(); } else if (e === est) prox = null; else if (e !== prox) { if (!prox) tCam = ahora(); prox = e; } return this; },
      energia: function (n) { ene = n; return this; },
      mira: function (x, y) { if (quieto) return this; mx = Math.max(-1, Math.min(1, x || 0)); my = Math.max(-1, Math.min(1, y || 0)); return this; },
      saluda: function () { finSal = ahora() + 2600; return this; }, video: function () { return this; },
      destruir: function () { vivo = false; cancelAnimationFrame(raf); if (obs) obs.disconnect(); caja.remove(); }
    };
  }
  root.DualitoRobot = { mount: mount, estados: Object.keys(CAM) };
})(window);

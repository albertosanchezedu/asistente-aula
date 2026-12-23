/* Dualito · personaje modelado en Blender (tools/blender/) dentro de su pantalla, con ojos LED en vivo.
   API: r=DualitoRobot.mount(el,{tam,fondo}); r.estado(x); r.mira(dx,dy); r.saluda(); r.fondo(url|color); r.destruir()
   - Los ojos se dibujan sobre la superficie real del visor: Blender exporta su inclinación y perspectiva en cada postura.
   - La cámara hace zoom sobre toda la escena (suelo, sombra y personaje a la vez); Dualito no se mueve ni crece.
   - Cambio de expresión: parpadeo. Si además cambia de postura, funde con los ojos cerrados. */
(function (root) {
  "use strict";
  // ojos: forma · z: zoom · x,y: centro del encuadre (%) · pose: lámina
  var E = {
    neutro: { ojos: "abiertos", z: 1.16, y: 50 }, habla: { ojos: "abiertos", z: 1.34, y: 44 }, feliz: { ojos: "arcos", z: 1.34, y: 44 }, guino: { ojos: "guino", z: 1.34, y: 44 },
    sorpresa: { ojos: "puntos", z: 1.62, y: 38 }, pensando: { ojos: "alternos", z: 1.62, y: 38 }, cansado: { ojos: "caidos", z: 1.08, y: 51 }, dormido: { ojos: "lineas", z: 1.08, y: 51 },
    caja: { ojos: "abiertos", z: 1.17, x: 42, y: 51, pose: "c" }, trabaja: { ojos: "abiertos", z: 1.1, x: 45, y: 54, pose: "p" }, lee: { ojos: "abiertos", z: 1.24, y: 51, pose: "l", baja: 1 }, corazon: { ojos: "arcos", z: 1.24, y: 51, pose: "h" }
  };
  var IGUAL = { olvido: "pensando", curioso: "neutro", decidido: "corazon", despierta: "neutro" };
  var AZUL = "#AFCBF0", NARANJA = "#FBB67F", CLARO = [[241, 240, 237], [221, 219, 214]], NOCHE = [[92, 94, 104], [58, 60, 70]], P = root.DUALITO_POSES;
  var dir = (document.currentScript && document.currentScript.src || "").replace(/[^\/]*$/, ""), hoja = null, espera = [];
  function carga(fn) { if (hoja && hoja.complete && hoja.naturalWidth) return fn(); espera.push(fn); if (!hoja) { hoja = new Image(); hoja.onload = function () { espera.splice(0).forEach(function (f) { f(); }); }; hoja.src = dir + "img/dualito-poses.webp"; } }
  // pantalla: cuadrado con el mismo redondeo que las tarjetas del aula
  function marco(c, n, m, r) { var a = m, b = n - m; c.beginPath(); c.moveTo(a + r, a); c.arcTo(b, a, b, b, r); c.arcTo(b, b, a, b, r); c.arcTo(a, b, a, a, r); c.arcTo(a, a, b, a, r); c.closePath(); }
  function pildora(c, w, h) { var r = Math.min(w, h) / 2; c.beginPath(); c.moveTo(-w / 2 + r, -h / 2); c.arcTo(w / 2, -h / 2, w / 2, h / 2, r); c.arcTo(w / 2, h / 2, -w / 2, h / 2, r); c.arcTo(-w / 2, h / 2, -w / 2, -h / 2, r); c.arcTo(-w / 2, -h / 2, w / 2, -h / 2, r); c.closePath(); c.fill(); }
  function suave(k) { return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; }
  function rgb(a) { return "rgb(" + a.map(Math.round).join(",") + ")"; }

  function mount(el, o) {
    o = o || {};
    var caja = document.createElement("div"), cv = document.createElement("canvas"), c = cv.getContext("2d");
    caja.className = "dualito-robot"; caja.setAttribute("role", "img"); caja.setAttribute("aria-label", "Dualito, el robot asistente");
    if (o.tam) caja.style.width = typeof o.tam === "number" ? o.tam + "px" : o.tam;
    caja.appendChild(cv); el.appendChild(caja);
    var quieto = !!(root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches), azar = Math.random;
    var est = "neutro", prox = null, tCam = -9999, vivo = true, raf = 0, t0 = 0, tEst = 0, parp = 2600, finParp = 0, finSal = 0, sigMir = 1500, mirX = 0, mirY = 0, mx = 0, my = 0, noche = 0, fImg = null, fCol = null;
    var v = { g: 0, l: 0, a: 0, ox: 0, oy: 0 }, d = { g: 0, l: 0, a: 0, ox: 0, oy: 0 };
    var cam = { z: 1.16, x: 50, y: 50 }, de = cam, tZoom = -9999, DUR = 1100, CIERRA = 110, ante = null, tPose = -9999, corte = true;
    function ahora() { return root.performance ? performance.now() : 0; }
    var SAL = { z: 1.02, x: 54, y: 51 }, meta = E.neutro;      // al saludar, plano abierto para que quepa la aleta
    function encuadre(t) {
      var a = t < finSal - 300 && !E[est].pose && est !== "dormido" ? SAL : E[est]; if (a !== meta) { de = cam; tZoom = t; meta = a; }
      var k = quieto ? 1 : suave(Math.min(1, (t - tZoom) / (a === SAL ? 500 : DUR))); return { z: de.z + (a.z - de.z) * k, x: de.x + ((a.x || 50) - de.x) * k, y: de.y + (a.y - de.y) * k };
    }

    function objetivo(t) {
      var C = E[est], viv = est === "dormido" ? 0 : est === "cansado" ? .3 : 1;
      if (t > sigMir) { var q = azar() < .36 ? 0 : 1; mirX = q * (azar() * 2 - 1); mirY = q * (azar() - .5); sigMir = t + 1300 + azar() * 3400; }
      d.g = mx * 7 + viv * (3.4 * Math.sin(t / 2310) + 2.2 * Math.sin(t / 3770 + 1.3) + mirX * 1.8); d.l = viv * (.6 * Math.sin(t / 2890 + .6) + .4 * Math.sin(t / 1730)); d.a = 0;
      d.ox = mx * .035 + mirX * viv * .035; d.oy = -my * .03 + mirY * viv * .03;           // en unidades del visor (arriba = +)
      if (est === "pensando") { d.g = 7; d.ox = .05; d.oy = .055; }
      else if (est === "feliz") d.l += Math.sin((t - tEst) / 170) * 1.6 * Math.max(0, 1 - (t - tEst) / 1400);
      else if (est === "sorpresa" || est === "dormido" || est === "cansado") { d.ox = 0; d.oy = est === "cansado" ? -.05 : 0; if (est !== "sorpresa") d.g = 0; }
      else if (est === "trabaja") { d.ox = Math.sin(t / 620) * .03; d.oy = -.05; }
      else if (est === "lee") { d.ox = ((t / 1900) % 1 - .5) * .09; d.oy = -.06; }
      if (t < finSal && est !== "dormido" && !C.pose) d.a = .86 + Math.sin(t / 170) * .14;
    }
    // ojos en unidades del modelo (abierto = 0,11 × 0,28); cada forma se distingue sola
    function ojo(i, cierre, t) {
      var f = E[est].ojos, W = .11, H = .28, col = i ? NARANJA : AZUL; c.fillStyle = c.strokeStyle = col; c.lineCap = "round";
      if (f === "lineas") { c.globalAlpha *= .75; pildora(c, .21, .036); return; }
      if (cierre < .25) { pildora(c, .15, .034); return; }
      if (f === "arcos" || (f === "guino" && i)) { c.lineWidth = .068; c.beginPath(); c.arc(0, .065, .115, Math.PI * 1.06, Math.PI * 1.94); c.stroke(); return; }
      if (f === "puntos") { c.beginPath(); c.arc(0, 0, .118 * (quieto ? 1 : 1 + .18 * Math.exp(-(t - tEst) / 170) * Math.cos((t - tEst) / 60)), 0, 7); c.fill(); return; }
      if (f === "caidos") { c.globalAlpha *= quieto ? .8 : .62 + .22 * Math.sin(t / 900); c.beginPath(); c.moveTo(-.085, -.02); c.lineTo(.085, -.02); c.arc(0, -.02, .085, 0, Math.PI); c.closePath(); c.fill(); return; }
      if (f === "alternos") {                           // se enciende uno, se apaga el otro
        var s = quieto ? 1 : Math.sin(t / 1150 * Math.PI * 2) * 3.2, on = Math.max(0, Math.min(1, .5 + (i ? -s : s) / 2)); if (quieto) on = i ? .2 : 1;
        c.globalAlpha *= .13 + .87 * on;
      }
      if (est === "habla" && !quieto) H *= 1 + .05 * Math.sin(t / 140);
      pildora(c, W, Math.max(.034, H * cierre));
      if (cierre > .8) { c.fillStyle = "rgba(255,255,255,.6)"; c.beginPath(); c.arc(.012, -H / 2 + .055, .017, 0, 7); c.fill(); }
    }
    function lamina(cual, g, a) {                       // índice(s) de fotograma
      var R, ff; if (cual) return [P[cual][0], P[cual][0], 0];
      if (a > .06) { R = P.s; ff = Math.round(a * (R[1] - 1)); } else { R = P.g; ff = (Math.max(-P.max, Math.min(P.max, g)) + P.max) / (2 * P.max) * (R[1] - 1); }
      var f = R[0] + Math.floor(ff), fr = ff - Math.floor(ff); return [f, fr > .02 ? f + 1 : f, fr];
    }
    function cuerpo(L, u, alfa, cierre, t) {
      var n = 100 * u, dib = function (k, al) { if (al < .01) return; c.globalAlpha = al; c.drawImage(hoja, (k % P.cols) * P.px, Math.floor(k / P.cols) * P.px, P.px, P.px, 0, 0, n, n); };
      if (noche > .02) c.filter = "brightness(" + (1 - .32 * noche) + ")";
      dib(L[0], alfa); if (L[1] !== L[0]) dib(L[1], alfa * L[2]); c.filter = "none";
      (P.ojos[L[0]]).forEach(function (a, i) {
        var b = P.ojos[L[1]][i], q = a.map(function (x, j) { return x + (b[j] - x) * L[2]; });
        c.save(); c.globalAlpha = alfa; c.transform(q[2] * u, q[3] * u, -q[4] * u, -q[5] * u, q[0] * u, q[1] * u); c.translate(v.ox, -v.oy); ojo(i, cierre, t); c.restore();
      }); c.globalAlpha = 1;
    }
    function pinta(t) {
      if (!hoja || !hoja.naturalWidth) return;
      var lado = Math.max(1, caja.clientWidth), dpr = Math.min(2, root.devicePixelRatio || 1), n = Math.round(lado * dpr); if (cv.width !== n) cv.width = cv.height = n;
      var u = n / 100; c.imageSmoothingQuality = "high"; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, n, n);
      c.fillStyle = "#fff"; marco(c, n, 0, 16 * u); c.fill(); c.save(); marco(c, n, 2.4 * u, 13.6 * u); c.clip();
      cam = encuadre(t); c.translate(n / 2, n / 2); c.scale(cam.z, cam.z); c.translate(-cam.x * u, -cam.y * u);
      // fondo de estudio neutro, sin horizonte; entra en el zoom igual que el resto
      if (fImg && fImg.naturalWidth) { var e = Math.max(n / fImg.naturalWidth, n / fImg.naturalHeight) * 1.1; c.drawImage(fImg, n / 2 - fImg.naturalWidth * e / 2, n / 2 - fImg.naturalHeight * e / 2, fImg.naturalWidth * e, fImg.naturalHeight * e); }
      else { var m = function (j) { return fCol || rgb(CLARO[j].map(function (x, i) { return x + (NOCHE[j][i] - x) * noche; })); }, g = c.createRadialGradient(n * .5, n * .4, 0, n * .5, n * .5, n * .85); g.addColorStop(0, m(0)); g.addColorStop(1, m(1)); c.fillStyle = g; c.fillRect(-n, -n, 3 * n, 3 * n); }
      var resp = quieto ? 0 : Math.sin(t / (est === "dormido" ? 1250 : 1600)) * (est === "dormido" ? 1.7 : 1), pie = P.suelo * u;
      c.translate(50 * u, pie); if (!E[est].pose) c.rotate(v.l * Math.PI / 180); c.scale(1 - resp * .002, 1 + resp * .0045); c.translate(-50 * u, -pie);
      var cierre = 1; if (prox) cierre = Math.max(0, 1 - (t - tCam) / CIERRA); else if (!quieto) cierre = Math.min(1, Math.max(0, (t - tCam - 60) / 170));
      if (t < finParp) cierre = Math.min(cierre, Math.abs((finParp - t) / 85 - 1));
      // cambio de postura: sale con los ojos cerrados, corte de plano y entra la nueva (sin mezclar dos Dualitos)
      var k = quieto ? 2 : (t - tPose) / 150;
      if (ante && k < 1) cuerpo(ante, u, 1 - k * k, 0, t);
      else { if (!corte) { corte = true; ante = null; tCam = t; cam = { z: (E[est].z) * .97, x: E[est].x || 50, y: E[est].y }; de = cam; tZoom = t; meta = E[est]; } cuerpo(lamina(E[est].pose, v.g, v.a), u, Math.min(1, Math.max(0, (k - 1) / 1.5)), cierre, t); }
      if (est === "dormido" && !quieto) for (var j = 0; j < 2; j++) { var f = (t / 4200 + j / 2) % 1; c.globalAlpha = Math.sin(f * Math.PI) * .75; c.fillStyle = "#fff"; c.font = "800 " + (4.5 + f * 3.5) * u + "px B,sans-serif"; c.fillText("z", (69 + f * 7) * u, (24 - f * 10) * u); }
      c.restore(); c.globalAlpha = 1;
    }
    function aplica(t) { var a = E[est], b = E[prox]; if (a.pose !== b.pose) { ante = lamina(a.pose, v.g, v.a); tPose = t; corte = false; if (!b.pose) { v.g = v.a = v.l = 0; } } est = prox; prox = null; tEst = tCam = t; }
    function bucle(t) {
      if (!vivo) return; var dt = Math.min(60, t - (t0 || t)); t0 = t; if (prox && t - tCam >= CIERRA) aplica(t);
      objetivo(t); var k = 1 - Math.exp(-dt / 170); for (var q in v) v[q] += (d[q] - v[q]) * k; noche += ((est === "dormido" ? 1 : 0) - noche) * (1 - Math.exp(-dt / 500));
      if (t > parp && !prox) { finParp = t + 170; parp = t + 2800 + azar() * 3800; }
      pinta(t); raf = requestAnimationFrame(bucle);
    }
    function yaMismo() { if (!vivo || !quieto) return; tEst = -9999; objetivo(0); d.a = 0; for (var q in v) v[q] = d[q]; noche = est === "dormido" ? 1 : 0; pinta(0); }
    carga(function () { if (!vivo) return; if (quieto) yaMismo(); else raf = requestAnimationFrame(bucle); });
    var obs = root.ResizeObserver ? new ResizeObserver(yaMismo) : null; if (obs) obs.observe(caja);
    var api = {
      el: caja,
      estado: function (e) { if (e === "despierta") finSal = ahora() + 2500; e = IGUAL[e] || e; if (!E[e]) e = "neutro"; if (quieto) { est = e; yaMismo(); } else if (e === est) prox = null; else if (e !== prox) { if (!prox) tCam = ahora(); prox = e; } return api; },
      fondo: function (f) { fImg = fCol = null; if (/^(#|rgb)/.test(f || "")) fCol = f; else if (f) { fImg = new Image(); fImg.onload = yaMismo; fImg.src = f; } yaMismo(); return api; },
      energia: function () { return api; }, video: function () { return api; },
      mira: function (x, y) { if (!quieto) { mx = Math.max(-1, Math.min(1, x || 0)); my = Math.max(-1, Math.min(1, y || 0)); } return api; },
      saluda: function () { finSal = ahora() + 2600; return api; },
      destruir: function () { vivo = false; cancelAnimationFrame(raf); if (obs) obs.disconnect(); caja.remove(); }
    };
    if (o.fondo) api.fondo(o.fondo); return api;
  }
  root.DualitoRobot = { mount: mount, estados: Object.keys(E) };
})(window);

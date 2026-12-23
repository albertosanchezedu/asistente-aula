/* Dualito · muñeco 3D en vivo (three.js). Un solo modelo con brazos articulados, cristal y objetos: nada de fotos de poses.
   API: r=DualitoRobot.mount(el,{fondo}); r.estado(x); r.mira(dx,dy); r.saluda(); r.fondo(url|color); r.destruir() */
import * as T from "three";
import M from "./modelo.json";
import GOMA from "./goma.webp";
const V3 = T.Vector3, PI = Math.PI, clamp = T.MathUtils.clamp, lerp = T.MathUtils.lerp;
const AZUL = "#CDE6FC", NARANJA = "#FFCF9A", HALO = ["#3F86F2", "#F2701C"], NOCHE = new T.Color(.42, .44, .56), DIA = new T.Color(1, 1, 1);
// z: zoom · y,x: hacia dónde mira la cámara · giro: hacia dónde se vuelve Dualito (grados)
const E = {
  neutro: { ojos: "abiertos", z: 1.12, y: 1.42 }, habla: { ojos: "abiertos", z: 1.3, y: 1.6 }, feliz: { ojos: "arcos", z: 1.3, y: 1.6 }, guino: { ojos: "guino", z: 1.32, y: 1.6 },
  sorpresa: { ojos: "puntos", z: 1.62, y: 1.86 }, pensando: { ojos: "alternos", z: 1.4, y: 1.7 }, cansado: { ojos: "caidos", z: 1.05, y: 1.38 }, dormido: { ojos: "lineas", z: 1.05, y: 1.38 },
  caja: { ojos: "abiertos", z: 1.04, y: 1.33, x: -.14, giro: -22, obj: "c" }, trabaja: { ojos: "abiertos", z: 1.02, y: 1.24, x: -.20, giro: -18, obj: "p" }, lee: { ojos: "abiertos", z: 1.14, y: 1.4, obj: "l" }, corazon: { ojos: "arcos", z: 1.14, y: 1.42, obj: "h" }
};
const IGUAL = { olvido: "pensando", curioso: "neutro", decidido: "corazon", despierta: "neutro" };
// brazos (lado derecho; el otro es su espejo): cuatro puntos del hombro a la punta [x derecha, y arriba, z al frente], grosor en cada uno y aplastado
// abrazar: nace ancho del costado y se estrecha hasta la manopla · dedo: pulgar que asoma al saludar
const ABRAZO = [.33, .30, .252, .206];
const B = {
  baja: { p: [[.74, 1.63, -.02], [.93, 1.40, .01], [1.065, 1.16, .03], [1.15, .93, .04]], r: [.09, .162, .194, .200], f: 1.2, e: 1.95, d: 0 },
  c: { p: [[.62, 1.42, .06], [.85, 1.21, .48], [.90, 1.04, .90], [.85, .97, 1.20]], r: ABRAZO, f: 1, e: 1.5, d: 0 },
  p: { p: [[.62, 1.42, .06], [.84, 1.20, .48], [.76, 1.06, .86], [.51, 1.02, 1.12]], r: ABRAZO, f: 1, e: 1.5, d: 0 },
  l: { p: [[.62, 1.40, .06], [.84, 1.20, .46], [.90, 1.06, .84], [.80, 1.01, 1.14]], r: ABRAZO, f: 1, e: 1.4, d: 0 },
  h: { p: [[.62, 1.40, .06], [.83, 1.20, .46], [.79, 1.07, .82], [.58, 1.04, 1.06]], r: ABRAZO, f: 1, e: 1.5, d: 0 },
  saluda: { p: [[.74, 1.46, .02], [1.00, 1.53, .05], [1.20, 1.74, .08], [1.29, 2.02, .11]], r: [.15, .192, .222, .208], f: 1, e: 1.25, d: 1 },
  piensa: { p: [[.62, 1.42, .06], [.86, 1.24, .46], [.78, 1.30, .86], [.57, 1.44, 1.03]], r: [.31, .262, .222, .200], f: 1, e: 1.5, d: 0 }
};
const dec = (s, A) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new A(u.buffer); };
// Blender (z arriba, -y al frente) -> three (y arriba, z al frente)
const pt = a => new V3(a[0], a[2], -a[1]);
function geo(m, u4) {
  const p = dec(m.p, Int16Array), n = dec(m.n, Int16Array), g = new T.BufferGeometry(), P = new Float32Array(p.length), N = new Float32Array(p.length);
  for (let i = 0; i < p.length; i += 3) { P[i] = p[i] / 1e4; P[i + 1] = p[i + 2] / 1e4; P[i + 2] = -p[i + 1] / 1e4; N[i] = n[i] / 32767; N[i + 1] = n[i + 2] / 32767; N[i + 2] = -n[i + 1] / 32767; }
  g.setAttribute("position", new T.BufferAttribute(P, 3)); g.setAttribute("normal", new T.BufferAttribute(N, 3)); g.setIndex(new T.BufferAttribute(dec(m.t, Uint16Array), 1)); return g;
}
function lienzo(w, h, f) { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }

/* cristal: negro cálido con una banda de luz suave arriba. Al ser matcap, el reflejo resbala cuando se gira */
const cristal = () => lienzo(512, 512, (c, w) => {
  c.fillStyle = "#211c18"; c.fillRect(0, 0, w, w);
  const banda = c.createLinearGradient(0, w * .22, 0, w * .47); banda.addColorStop(0, "rgba(140,132,123,.85)"); banda.addColorStop(.62, "rgba(126,118,109,.70)"); banda.addColorStop(.84, "rgba(84,77,70,.30)"); banda.addColorStop(1, "rgba(50,44,39,0)"); c.fillStyle = banda; c.fillRect(0, 0, w, w);
  const d = c.createLinearGradient(w * .50, 0, w * .68, 0); d.addColorStop(0, "rgba(33,28,24,0)"); d.addColorStop(1, "rgba(33,28,24,.66)"); c.fillStyle = d; c.fillRect(0, 0, w, w * .5);
  const l = c.createLinearGradient(w * .20, 0, w * .33, 0); l.addColorStop(0, "rgba(120,112,103,.55)"); l.addColorStop(1, "rgba(120,112,103,0)"); c.fillStyle = l; c.fillRect(0, 0, w, w);
});

function pildora(c, w, h) { const r = Math.min(w, h) / 2; c.beginPath(); c.moveTo(-w / 2 + r, -h / 2); c.arcTo(w / 2, -h / 2, w / 2, h / 2, r); c.arcTo(w / 2, h / 2, -w / 2, h / 2, r); c.arcTo(-w / 2, h / 2, -w / 2, -h / 2, r); c.arcTo(-w / 2, -h / 2, w / 2, -h / 2, r); c.closePath(); c.fill(); }

let RECURSOS = null, PEND = [];
function recursos(fn) { if (RECURSOS) return fn(RECURSOS); PEND.push(fn); if (PEND.length > 1) return; const i = new Image(); i.onload = () => { const t = new T.Texture(i); t.colorSpace = T.SRGBColorSpace; t.needsUpdate = true; const d = new Image(); d.onload = () => { RECURSOS = { goma: t, img: i, sd: d }; PEND.splice(0).forEach(f => f(RECURSOS)); }; d.src = "data:image/png;base64," + M.sd; }; i.src = GOMA; }
// mismo reparto de luz que la goma, en otro color
function tinte(img, hex, brillo = 0) { return lienzo(256, 256, (c, w) => { c.filter = "grayscale(1) brightness(1.42)"; c.drawImage(img, 0, 0, w, w); c.filter = "none"; c.globalCompositeOperation = "multiply"; c.fillStyle = hex; c.fillRect(0, 0, w, w); if (brillo) { c.globalCompositeOperation = "screen"; const g = c.createRadialGradient(w * .36, w * .26, 0, w * .36, w * .26, w * .34); g.addColorStop(0, `rgba(255,255,255,${brillo})`); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, w, w); } }); }

// perfil del pulgar: cúpula, costado y base curvada, repartido por longitud
const PF = (() => { const A = .175, R = .064, H = .088, c = []; for (let i = 0; i <= 16; i++) { const t = i / 16 * PI / 2; c.push([R * Math.sin(t), H + R * Math.cos(t)]); } for (let i = 1; i <= 24; i++) { const t = i / 24, m = 1 - t; c.push([m * m * m * R + 3 * m * m * t * R + 3 * m * t * t * (R + .022) + t * t * t * A, m * m * m * H + 3 * m * m * t * .030]); }
  const L = [0]; for (let i = 1; i < c.length; i++) L.push(L[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1])); const T2 = L[L.length - 1], r = [], h = []; for (let i = 0, k = 0; i <= 40; i++) { const x = i / 40 * T2; while (k < L.length - 2 && L[k + 1] < x) k++; const f = clamp((x - L[k]) / (L[k + 1] - L[k]), 0, 1); r.push(lerp(c[k][0], c[k + 1][0], f)); h.push(lerp(c[k][1], c[k + 1][1], f)); } return { a: A, r, h }; })();
function brazo(mat) {
  const L = 84, R = 56, g = new T.BufferGeometry(), P = new Float32Array(L * R * 3), N = new Float32Array(L * R * 3), I = [];
  for (let i = 0; i < L - 1; i++) for (let j = 0; j < R; j++) { const a = i * R + j, b = i * R + (j + 1) % R; I.push(a, b, a + R, b, b + R, a + R); }
  g.setIndex(I); g.setAttribute("position", new T.BufferAttribute(P, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute("normal", new T.BufferAttribute(N, 3).setUsage(T.DynamicDrawUsage)); g.boundingSphere = new T.Sphere(new V3(0, 1.4, 0), 4);
  const m = new T.Mesh(g, mat), cv = new T.CatmullRomCurve3([0, 0, 0, 0].map(() => new V3()), false, "centripetal"), C = new V3(), D = new V3(), n = new V3(), b = new V3(), q = new T.Quaternion(), pD = new V3(), t1 = new V3(), t2 = new V3(), UU = new Float32Array(L), EJE = new V3(0, 1, 0), TA = new V3(), TB = new V3(), W = new V3();
  m.pon = (pts, rad, fl, esp, ext, dedo) => {
    pts.forEach((p, i) => cv.points[i].copy(p)); let a0 = m.a0 || 0, hay = false; const tapa = 26, cuerpo = L - 2 * tapa;
    for (let i = 0; i < L; i++) {
      let u, e = 0; if (i < tapa) { u = 0; e = -(1 - i / tapa) * PI / 2; } else if (i >= L - tapa) { u = 1; e = (i - (L - tapa) + 1) / tapa * PI / 2; } else { u = (i - tapa) / (cuerpo - 1); u = u * (1.45 - .45 * u); }
      cv.getPoint(u, C); cv.getTangent(u, D); if (i === 0) { n.set(1, 0, 0).addScaledVector(D, -D.x).normalize(); if (esp < 0) n.negate(); } else { q.setFromUnitVectors(pD, D); n.applyQuaternion(q).normalize(); } pD.copy(D); b.crossVectors(D, n);
      const x = u * 3, k = Math.min(2, Math.floor(x)), f = x - k, r0 = rad[Math.max(0, k - 1)], r3 = k < 2 ? rad[k + 2] : rad[3] + (rad[3] - rad[2]) * .3, A3 = -r0 + 3 * rad[k] - 3 * rad[k + 1] + r3, A2 = 2 * r0 - 5 * rad[k] + 4 * rad[k + 1] - r3, A1 = rad[k + 1] - r0, r = rad[k] + .5 * f * (A1 + f * (A2 + f * A3)), ce = Math.cos(e), se = Math.sin(e), dr = .5 * (A1 + f * (2 * A2 + 3 * f * A3)) * (i < tapa ? 0 : 1) * 2.2;
      C.addScaledVector(D, r * se * (i < tapa ? 1 : ext));
      if (dedo > .02 && !hay && u > .80) { hay = true; // hacia dentro y un poco al frente
        cv.getPoint(1, TA); cv.getTangent(1, TB); W.copy(n).multiplyScalar(-1); W.z += .55; W.addScaledVector(TB, -W.dot(TB)).normalize(); m.a0 = Math.atan2(W.dot(b), W.dot(n)) - PI; TA.addScaledVector(TB, .0).addScaledVector(W, rad[3] * .985); TB.multiplyScalar(.74).addScaledVector(W, .67).normalize(); }
      for (let j = 0; j < R; j++) { const th = j / R * PI * 2, a = th + a0 + .5 * Math.sin(th), ca = Math.cos(a), sa = Math.sin(a), o = (i * R + j) * 3; const rr = Math.max(r * ce, 1e-4);
        P[o] = C.x + n.x * rr * ca + b.x * rr * fl * sa; P[o + 1] = C.y + n.y * rr * ca + b.y * rr * fl * sa; P[o + 2] = C.z + n.z * rr * ca + b.z * rr * fl * sa; UU[i] = u;
        if (hay) { // el pulgar crece de la piel: la zona de alrededor se estira siguiendo el perfil PF
          let X = P[o] - TA.x, Y = P[o + 1] - TA.y, Z = P[o + 2] - TA.z; const al = X * W.x + Y * W.y + Z * W.z; if (al > -.13) { X -= W.x * al; Y -= W.y * al; Z -= W.z * al; const d = Math.hypot(X, Y, Z); if (d < PF.a) { const x2 = d / PF.a * 40, k2 = Math.min(39, x2 | 0), f2 = x2 - k2, ro = lerp(PF.r[k2], PF.r[k2 + 1], f2), al2 = lerp(PF.h[k2], PF.h[k2 + 1], f2) * dedo, w2 = clamp(al2 / .075, 0, 1), pr = (X * TB.x + Y * TB.y + Z * TB.z) * w2; let x3 = X - TB.x * pr, y3 = Y - TB.y * pr, z3 = Z - TB.z * pr; const l3 = Math.hypot(x3, y3, z3) || 1, q3 = lerp(d, ro, dedo) / l3; P[o] += x3 * q3 - X + TB.x * al2; P[o + 1] += y3 * q3 - Y + TB.y * al2; P[o + 2] += z3 * q3 - Z + TB.z * al2; } } } }
    }
    for (let i = 0; i < L; i++) for (let j = 0; j < R; j++) { const o = (i * R + j) * 3, u = UU[i], A = (Math.min(L - 1, i + 1) * R + j) * 3, B2 = (Math.max(0, i - 1) * R + j) * 3, E2 = (i * R + (j + 1) % R) * 3, F2 = (i * R + (j + R - 1) % R) * 3;
      D.set(P[A] - P[B2], P[A + 1] - P[B2 + 1], P[A + 2] - P[B2 + 2]); b.set(P[E2] - P[F2], P[E2 + 1] - P[F2 + 1], P[E2 + 2] - P[F2 + 2]); t1.crossVectors(b, D).normalize(); if (i === L - 1) t1.copy(pD);
      if (u < .62) { const X = P[o], Y = P[o + 1], Z = P[o + 2], hh = clamp(Y / 2.9, 0, 1) * 23, kk = Math.min(22, hh | 0), R0 = M.perfil[kk], R1 = M.perfil[kk + 1], q0 = Math.hypot(X, Z * 1.163), dd = q0 - lerp(R0, R1, hh - kk), g0 = clamp(1 - dd / .19, 0, 1), g1 = clamp((.62 - u) / .30, 0, 1), pe = g0 * g0 * (3 - 2 * g0) * g1; if (pe > 0) { t2.set(X / q0, (R0 - R1) / .126, Z * 1.35 / q0).normalize(); t1.lerp(t2, pe).normalize(); } }
      N[o] = t1.x; N[o + 1] = t1.y; N[o + 2] = t1.z; }
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
  }; m.curva = cv; m.frustumCulled = false; return m;
}
function placa(w, h, e, r, mats, bisel = .012) { const s = new T.Shape(), x = w / 2 - bisel, y = h / 2 - bisel; r = Math.min(r, x, y); s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, PI / 2); s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, PI / 2, PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, PI, PI * 1.5); const g = new T.ExtrudeGeometry(s, { depth: Math.max(.001, e - 2 * bisel), bevelSize: bisel, bevelThickness: bisel, bevelSegments: 4, curveSegments: 10 }); g.translate(0, 0, -(e - 2 * bisel) / 2); return new T.Mesh(g, mats); }

function objetos(img) {
  const mc = (hex, br, map) => new T.MeshMatcapMaterial({ matcap: tinte(img, hex, br), map: map || null }), G = {};
  const grano = (c, w, h, base, n, a) => { c.fillStyle = base; c.fillRect(0, 0, w, h); let s = 7; const R = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < n; i++) { c.fillStyle = `rgba(${R() > .5 ? "255,240,215" : "96,58,24"},${a * R()})`; c.fillRect(R() * w, R() * h, 8 + R() * 60, 1 + R() * 1.4); } };
  const cara = (w, h, tipo) => lienzo(1024, Math.round(1024 * h / w), (c, W, H) => {
    const u = W / w; grano(c, W, H, "#fff", 2600, .10); const v = c.createLinearGradient(0, 0, 0, H); v.addColorStop(0, "rgba(255,255,255,0)"); v.addColorStop(1, "rgba(92,50,18,.24)"); if (tipo !== "tapa") { c.fillStyle = v; c.fillRect(0, 0, W, H); }
    c.fillStyle = "rgba(150,104,66,.86)"; if (tipo === "tapa") { c.fillRect(W / 2 - .085 * u, 0, .17 * u, H); c.fillStyle = "rgba(84,52,28,.55)"; c.fillRect(W / 2 - .003 * u, 0, .006 * u, H); }
    if (tipo === "frente") { c.fillRect(W / 2 - .085 * u, 0, .17 * u, .19 * u); c.fillStyle = "rgba(255,255,255,.10)"; c.fillRect(W / 2 - .085 * u, 0, .05 * u, .19 * u); c.fillStyle = "rgba(62,38,22,.85)"; let x = W - .40 * u; [2, 1, 1, 3, 1, 2, 1, 1, 2, 3, 1, 1, 2].forEach(k => { c.fillRect(x, H - .22 * u, k * .008 * u, .12 * u); x += (k + 1) * .008 * u; }); c.fillRect(W - .40 * u, H - .085 * u, .27 * u, .007 * u);
      [.16, .28].forEach(a => { c.fillRect(a * u - .008 * u, H - .185 * u, .016 * u, .09 * u); c.beginPath(); c.moveTo(a * u - .034 * u, H - .18 * u); c.lineTo(a * u + .034 * u, H - .18 * u); c.lineTo(a * u, H - .235 * u); c.fill(); }); c.fillRect(.11 * u, H - .085 * u, .22 * u, .009 * u); }
  });
  const caja = (w, d, h) => { const t = ["lado", "lado", "tapa", "lado", "frente", "lado"], dim = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]], tono = ["#c08f5c", "#d2a16c", "#e2b37c", "#a87a4a", "#d3a26d", "#b98a58"], g = new T.Group(), b = .012, m = t.map((x, i) => new T.MeshBasicMaterial({ color: tono[i], map: cara(dim[i][0], dim[i][1], x) }));
    const k = new T.Mesh(new T.BoxGeometry(w, h, d), m); g.add(k); g.mats = m; return g; };
  G.c = caja(1.32, .90, .86);
  { // portátil sobre una caja grande
    const g = new T.Group(), k = caja(1.46, 1, .76); k.position.set(0, .38, 1.66); g.add(k); g.mats = k.mats; const al = mc("#e6dfd8", .22), te = mc("#4c4744"), pa = new T.MeshBasicMaterial({ color: "#dfe9ff" });
    const bs = placa(1.18, .80, .042, .075, al); bs.rotation.x = -PI / 2; bs.position.set(0, .785, 1.56); g.add(bs); const kg = new T.InstancedMesh(new T.BoxGeometry(.078, .078, .01), te, 44), mt = new T.Matrix4(); for (let f = 0; f < 4; f++) for (let c = 0; c < 11; c++) kg.setMatrixAt(f * 11 + c, mt.makeTranslation(-.47 + c * .094, .24 - f * .094, .024)); bs.add(kg);
    const tp = new T.Group(); tp.position.set(0, .80, 1.94); tp.rotation.x = .30; const l = placa(1.18, .80, .030, .075, al); l.position.y = .40; tp.add(l); const p = placa(1.11, .73, .002, .04, pa, .0005); p.position.set(0, .40, -.0165); tp.add(p);
    [["#96bae8", -.05], ["#f0a86c", .05]].forEach(([c, x]) => { const o = placa(.034, .10, .003, .0165, new T.MeshBasicMaterial({ color: c }), .0005); o.position.set(x, .42, .0165); tp.add(o); }); g.add(tp); G.p = g; }
  { // libro abierto con páginas curvas
    const g = new T.Group(), cu = mc("#c4552a", .06), pg = new T.MeshMatcapMaterial({ matcap: tinte(img, "#fff8ea"), map: lienzo(64, 512, (c, w, h) => { c.fillStyle = "#fff"; c.fillRect(0, 0, w, h); c.fillStyle = "rgba(120,96,70,.16)"; for (let y = 0; y < h; y += 5) c.fillRect(0, y, w, 1.5); }) }), W = .70, H = .90, A = 27 * PI / 180;
    [-1, 1].forEach(s => { const m = new T.Group(); m.position.x = s * .055; m.rotation.y = s * -A * -1; m.rotation.y = s * A; const t = placa(W, H, .03, .022, cu, .008); t.position.x = s * W / 2; m.add(t);
      const sh = new T.Shape(), n = 26; sh.moveTo(0, -.017); for (let i = 0; i <= n; i++) { const x = i / n, y = .035 + .105 * Math.sin(PI * Math.min(1, x / .36) / 2) * (1 - .42 * Math.pow(Math.max(0, (x - .36) / .64), 1.4)); sh.lineTo(s * x * (W - .045), y); } sh.lineTo(s * (W - .045), .017); sh.closePath();
      const pgg = new T.ExtrudeGeometry(sh, { depth: H - .055, bevelEnabled: false, curveSegments: 4 }); pgg.translate(0, 0, -(H - .055) / 2); pgg.rotateX(-PI / 2); const pp = new T.Mesh(pgg, pg); pp.material.side = T.DoubleSide; m.add(pp); g.add(m); });
    const lo = new T.Mesh(new T.CylinderGeometry(.078, .078, H, 24, 1, false), cu); lo.scale.z = .5; lo.position.z = .02; g.add(lo); G.l = g; }
  G.h = new T.Mesh(geo(M.corazon), mc("#f0605c", .30));
  // sitio de cada objeto respecto a Dualito
  const S = { c: [0, .98, 1.46, 0], p: [0, 0, 0, 0], l: [0, 1.17, 1.52, -.35], h: [0, 1.16, 1.22, 0] };
  for (const k in S) { const g = new T.Group(); g.add(G[k]); g.position.set(S[k][0], S[k][1], S[k][2]); G[k].rotation.x = S[k][3] * -1; g.visible = false; g.k = 0; g.sitio = S[k]; G[k] = g; } return G;
}

function mount(el, o) {
  o = o || {}; const caja = document.createElement("div"); caja.className = "dualito-robot"; caja.setAttribute("role", "img"); caja.setAttribute("aria-label", "Dualito, el robot asistente"); if (o.tam) caja.style.width = typeof o.tam === "number" ? o.tam + "px" : o.tam; el.appendChild(caja);
  let ren; try { ren = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" }); } catch (e) { caja.classList.add("sin3d"); const a = {}; ["estado", "energia", "mira", "saluda", "fondo", "video", "destruir"].forEach(k => a[k] = () => a); a.el = caja; return a; }
  ren.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); ren.toneMapping = T.NoToneMapping; caja.appendChild(ren.domElement);
  const quieto = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches), azar = Math.random, sc = new T.Scene(), cam = new T.PerspectiveCamera(14, 1, .1, 60), luz = new T.Color(1, 1, 1);
  const muneco = new T.Group(), torso = new T.Group(); sc.add(muneco); muneco.add(torso);
  let est = "neutro", vivo = true, raf = 0, t0 = 0, tEst = 0, finSal = 0, parp = 2600, finParp = -1, sigMir = 1400, mirX = 0, mirY = 0, mx = 0, my = 0, noche = 0, listo = false, obj = null, G, L, D, ojosM, sombra, fondoM, matG, mats = [];
  const v = { giro: 0, lean: 0, incl: 0, alto: 1, ox: 0, oy: 0, z: 1.12, cx: 0, cy: 1.42, ap: 1 }, vel = {}; for (const k in v) vel[k] = 0;
  const bz = [-1, 1].map(() => { const P = B.baja.p.map(a => new V3(...a)); return { p: P, q: P.map(a => a.clone()), d: [1, 2, 3].map(k => P[k].clone().sub(P[k - 1]).normalize()), v: [0, 0, 0].map(() => new V3()), l: [1, 2, 3].map(k => P[k].distanceTo(P[k - 1])), r: B.baja.r.slice(), f: B.baja.f, e: B.baja.e, t: 0 }; });
  // ojos: se pintan en una textura que va pegada al cristal
  const OW = 640, OH = 512, oc = document.createElement("canvas"); oc.width = OW; oc.height = OH; const c = oc.getContext("2d"), ot = new T.CanvasTexture(oc); ot.colorSpace = T.SRGBColorSpace; ot.anisotropy = 4;
  const ahora = () => performance.now(), tq = new V3(), td = new V3(), te = new V3();
  // muelle amortiguado: movimientos con inercia, sin saltos
  function muelle(k, meta, dt, w = 9, zeta = .82) { const a = w * w * (meta - v[k]) - 2 * zeta * w * vel[k]; vel[k] += a * dt; v[k] += vel[k] * dt; }

  recursos(RS => {
    if (!vivo) return; matG = new T.MeshMatcapMaterial({ matcap: RS.goma });
    // sombra de contacto suave donde los brazos y el objeto rozan el cuerpo + pliegues ya calculados
    const sdT = new T.Texture(RS.sd); sdT.flipY = false; sdT.needsUpdate = true; sdT.generateMipmaps = false; sdT.minFilter = T.LinearFilter;
    const U = { sdT: { value: sdT }, perf: { value: M.perfil }, bA: { value: [0, 1, 2, 3, 4, 5, 6, 7].map(() => new T.Vector4(0, -9, 0, .1)) } };
    pinta.U = U.bA; const parche = (m, cuerpo) => { m.customProgramCacheKey = () => cuerpo ? "cuerpo" : "brazo"; m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\n${cuerpo ? "attribute float ao; varying float vAo;" : ""} varying vec3 vP;`).replace("#include <begin_vertex>", `#include <begin_vertex>\n vP=position; ${cuerpo ? "vAo=ao;" : ""}`);
      s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\n${cuerpo ? "varying float vAo;" : ""} varying vec3 vP; uniform vec4 bA[8]; uniform sampler2D sdT; uniform float perf[24];`).replace("#include <opaque_fragment>", cuerpo ? `float s=vAo; for(int i=0;i<8;i++){ float d=distance(vP,bA[i].xyz)-bA[i].w; s*=1.-.42*smoothstep(.20,-.02,d);} outgoingLight=mix(outgoingLight*vec3(.50,.36,.24),outgoingLight,clamp(s,0.,1.)); if(vP.z>.2){ float d=(texture2D(sdT,vec2(vP.x/1.5+.5,(vP.y-1.55)/1.25)).r-.5)*.4, w=max(fwidth(d),.0015); outgoingLight=mix(vec3(.0030,.0022,.0018),outgoingLight,smoothstep(.014-w,.014+w,d)); outgoingLight*=1.-.30*smoothstep(.055,.014,d); }\n#include <opaque_fragment>` : `float h=clamp(vP.y/2.9,0.,1.)*23.; int k=int(min(h,22.)); float R=0.; for(int i=0;i<23;i++){ if(i==k) R=mix(perf[i],perf[i+1],h-float(k)); } float q=length(vP.xz*vec2(1.,1.163))-R; float s=smoothstep(-.03,.15,q); outgoingLight=mix(outgoingLight*vec3(.90,.86,.80),outgoingLight,s);\n#include <opaque_fragment>`); }; };
    const mc = matG.clone(); parche(mc, true); const g = geo(M.cuerpo); g.setAttribute("ao", new T.BufferAttribute(dec(M.cuerpo.ao, Uint8Array), 1, true)); torso.add(new T.Mesh(g, mc));
    const mb = matG.clone(); parche(mb, false); L = brazo(mb); D = brazo(mb); torso.add(L, D); mats.push(mc, mb);
    const gl = geo(M.lente), u = dec(M.lente.uv, Uint16Array), uv = new Float32Array(u.length); for (let i = 0; i < u.length; i++) uv[i] = u[i] / 65535; gl.setAttribute("uv", new T.BufferAttribute(uv, 2));
    const mv = new T.MeshMatcapMaterial({ matcap: cristal() }); torso.add(new T.Mesh(gl, mv)); mats.push(mv);
    ojosM = new T.Mesh(gl, new T.MeshBasicMaterial({ map: ot, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); ojosM.renderOrder = 2; torso.add(ojosM);
    G = objetos(RS.img); for (const k in G) { torso.parent.add(G[k]); G[k].traverse(x => x.material && [].concat(x.material).forEach(m => { m.color && (m.base = m.color.clone(), mats.push(m)); })); } mats.forEach(m => m.base = m.base || m.color.clone());
    sombra = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: lienzo(256, 256, (k, w) => { [-1, 1].forEach(l => { k.save(); k.translate(w / 2 + l * w * .150 - w * .038, w / 2 - w * .01); k.scale(1, .95); const p = k.createRadialGradient(0, 0, w * .02, 0, 0, w * .12); p.addColorStop(0, "rgba(44,28,18,.80)"); p.addColorStop(.45, "rgba(44,28,18,.50)"); p.addColorStop(1, "rgba(44,28,18,0)"); k.fillStyle = p; k.fillRect(-w / 2, -w / 2, w, w); k.restore(); }); const r = k.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, "rgba(58,38,24,.62)"); r.addColorStop(.35, "rgba(58,38,24,.40)"); r.addColorStop(.7, "rgba(58,38,24,.10)"); r.addColorStop(1, "rgba(58,38,24,0)"); k.fillStyle = r; k.fillRect(0, 0, w, w); }) })); sombra.rotation.x = -PI / 2; sombra.position.set(.12, .004, .0); sombra.scale.set(3.1, 2.3, 1); sc.add(sombra);
    fondoM = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ color: "#e7e5e0" })); fondoM.position.set(0, 1.6, -5); fondoM.scale.setScalar(8); fondoM.renderOrder = -2; fondoM.material.depthWrite = false; sc.add(fondoM);
    listo = true; if (o.fondo) api.fondo(o.fondo); mide(); for (let i = 0; i < 90; i++) paso(ahora(), .03); if (quieto || o.manual) pinta(0); else raf = requestAnimationFrame(bucle);
  });

  function ojo(i, cierre, t) {
    const f = E[est].ojos, W = .112, H = .282; c.fillStyle = c.strokeStyle = i ? NARANJA : AZUL; c.lineCap = "round"; c.shadowColor = HALO[i]; c.shadowBlur = 26;
    const dos = fn => { fn(); c.shadowBlur = 9; fn(); };
    if (f === "lineas") { c.globalAlpha = .8; c.shadowBlur = 12; pildora(c, .21, .036); return; } if (cierre < .2) { dos(() => pildora(c, .15, .034)); return; }
    if (f === "arcos" || (f === "guino" && i)) { c.lineWidth = .072; dos(() => { c.beginPath(); c.arc(0, .065, .115, PI * 1.06, PI * 1.94); c.stroke(); }); return; }
    if (f === "puntos") { const r = .118 * (1 + .18 * Math.exp(-(t - tEst) / 170) * Math.cos((t - tEst) / 60)); dos(() => { c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); }); return; }
    if (f === "caidos") { c.globalAlpha = quieto ? .85 : .7 + .2 * Math.sin(t / 900); c.shadowBlur = 12; c.beginPath(); c.moveTo(-.085, -.02); c.lineTo(.085, -.02); c.arc(0, -.02, .085, 0, PI); c.closePath(); c.fill(); return; }
    let h = H; if (f === "alternos") { const s = quieto ? (i ? -1 : 1) : Math.sin(t / 1150 * PI * 2) * 3.2; c.globalAlpha = .12 + .88 * clamp(.5 + (i ? -s : s) / 2, 0, 1); } if (est === "habla" && !quieto) h *= 1 + .05 * Math.sin(t / 140);
    dos(() => pildora(c, W, Math.max(.034, h * cierre)));
  }
  function pintaOjos(t) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, OW, OH); const k = OW / 1.2; [-1, 1].forEach((s, i) => { c.save(); c.setTransform(k, 0, 0, k * (OH / OW) / (.96 / 1.2), OW / 2 + (s * .2325 + v.ox) * k, (1 - (2.232 + v.oy - 1.72) / .96) * OH); ojo(i, v.ap, t); c.restore(); }); ot.needsUpdate = true; }

  function paso(t, dt) {
    const C = E[est], s = (t - tEst) / 1000, viv = est === "dormido" ? 0 : est === "cansado" ? .35 : 1, sal = t < finSal && est !== "dormido" && !C.obj;
    if (t > sigMir) { const q = azar() < .34 ? 0 : 1; mirX = q * (azar() * 2 - 1); mirY = q * (azar() - .5); sigMir = t + 1300 + azar() * 3400; }
    let giro = (C.giro || 0) + mx * 11 + viv * (1.6 * Math.sin(t / 2310) + 1 * Math.sin(t / 3770 + 1.3) + mirX * 4), lean = 0, incl = -my * 1.2 + viv * mirY * 1.2, ox = mx * .045 + mirX * viv * .045, oy = -my * .025 + mirY * viv * .03, alto = 1;
    if (C.obj) { giro = C.giro || 0; giro += viv * (2.2 * Math.sin(t / 2310) + mx * 6 + mirX * 3); }
    if (est === "pensando") { giro = 4 + 1.5 * Math.sin(t / 1900); ox = .05; oy = .05; } else if (est === "feliz" || est === "corazon") { alto = 1 + .05 * Math.abs(Math.sin(s * 7)) * Math.exp(-s * .9); } else if (est === "sorpresa") { giro = mx * 5; incl = -1; ox = oy = 0; alto = 1 + .06 * Math.exp(-s * 3.2) * Math.cos(s * 14); }
    else if (est === "cansado") { incl = 2.5; oy = -.05; ox = 0; giro *= .4; alto = .965; } else if (est === "dormido") { incl = 3; giro = 0; ox = oy = 0; alto = .955; } else if (est === "trabaja") { ox = Math.sin(t / 620) * .03; oy = -.05; incl = 2; } else if (est === "lee") { ox = ((t / 1900) % 1 - .5) * .09; oy = -.06; incl = 2; } else if (est === "habla") { incl = .7 * Math.sin(t / 260); }
    if (sal) giro = -2;
    muelle("giro", giro, dt, 5.2, .9); muelle("lean", lean, dt, 8, .6); muelle("incl", incl, dt, 6, .8); muelle("alto", alto, dt, 14, .5); muelle("ox", ox, dt, 16, .95); muelle("oy", oy, dt, 16, .95);
    muelle("z", sal ? 1 : C.z, dt, 3.6, 1); muelle("cx", sal ? .16 : C.x || 0, dt, 3.6, 1); muelle("cy", sal ? 1.4 : C.y, dt, 3.6, 1);
    if (t > parp && est !== "dormido") { finParp = t + 190; parp = t + 2600 + azar() * 3800; } v.ap = t < finParp ? Math.min(1, Math.abs((finParp - t) / 95 - 1)) : 1;
    noche += ((est === "dormido" ? 1 : 0) - noche) * (1 - Math.exp(-dt * 2.4));
    // brazos: cada punto va con su muelle hacia la postura; con vida propia en reposo
    [-1, 1].forEach((lado, i) => {
      let P = C.obj ? B[C.obj] : B.baja; if (sal && lado > 0) P = B.saluda; if (est === "pensando" && lado > 0) P = B.piensa; const b = bz[i], w = C.obj ? 8 : 9.5, ka = 1 - Math.exp(-dt * 7);
      const Q = b.q; P.p.forEach((a, k) => Q[k].set(...a)); const O = C.obj && G ? 1 - G[C.obj].k : 0;
      for (let k = 1; k < 4; k++) { const q = Q[k], m = k * k / 9;
        if (P === B.baja) { const br = est === "feliz" ? Math.abs(Math.sin(s * 7)) * Math.exp(-s * .9) : est === "sorpresa" ? Math.exp(-s * 1.2) : 0; q.x += m * (.03 * Math.sin(t / 1400 + i * 1.7) * viv + .30 * br); q.y += m * .20 * br; q.z += m * .04 * Math.sin(t / 1900 + i * 2.2) * viv; }
        if (P === B.saluda) { const a2 = Math.sin(t / 175) * .24 * k / 3, dx = q.x - Q[0].x, dy = q.y - Q[0].y, co = Math.cos(a2), se = Math.sin(a2); q.x = Q[0].x + dx * co + dy * se; q.y = Q[0].y + dy * co - dx * se; }
        if (P === B.piensa) q.y += m * .025 * Math.sin(t / 420);
        if (C.obj === "c" || C.obj === "l") { q.x += .16 * m * O; q.y -= .32 * m * O; } else if (C.obj === "h") q.x += .10 * m * O; else if (C.obj === "p") { q.y += .14 * m * O; if (O < .2) q.y += m * .02 * Math.max(0, Math.sin(t / 88 + i * PI)); }
      }
      // cada tramo gira hacia su dirección (con un punto de inercia) y conserva el largo: el brazo nunca se encoge al moverse
      b.p[0].lerp(Q[0], 1 - Math.exp(-dt * 9));
      for (let k = 0; k < 3; k++) { const w2 = w * (1.12 - k * .1), D0 = td.copy(Q[k + 1]).sub(Q[k]), L0 = D0.length(), d = b.d[k], vv = b.v[k]; D0.divideScalar(L0); vv.x += (w2 * w2 * (D0.x - d.x) - 1.7 * w2 * vv.x) * dt; vv.y += (w2 * w2 * (D0.y - d.y) - 1.7 * w2 * vv.y) * dt; vv.z += (w2 * w2 * (D0.z - d.z) - 1.7 * w2 * vv.z) * dt; d.addScaledVector(vv, dt); b.l[k] += (L0 - b.l[k]) * (1 - Math.exp(-dt * 9)); b.p[k + 1].copy(b.p[k]).addScaledVector(te.copy(d).normalize(), b.l[k]); }
      for (let k = 2; k < 4; k++) fuera(b.p[k], .03);
      P.r.forEach((r, k) => b.r[k] += (r - b.r[k]) * ka); b.f += (P.f - b.f) * ka; b.e += (P.e - b.e) * ka; b.t += (P.d - b.t) * ka;
    });
    for (const k in G) { const g = G[k], m = C.obj === k && s > .10 ? 1 : 0; g.v = (g.v || 0) + ((m ? 60 : 90) * (m - g.k) - (m ? 14.5 : 19) * (g.v || 0)) * dt; g.k = clamp(g.k + g.v * dt, 0, 1); g.visible = g.k > (k === "h" && !m ? .3 : .015); const f = 1 - g.k, o = g.sitio;
      g.position.set(o[0] + (k === "p" ? -3.4 * f : 0), o[1] - (k === "c" ? 1.9 : k === "l" ? 2.3 : 0) * f, o[2]); g.scale.setScalar(k === "h" ? Math.max(.001, g.k) : 1); }
  }
  // que ni la mano ni el codo atraviesen el cuerpo
  function fuera(P, m) { const h = clamp(P.y / 2.9, 0, 1) * 23, k = Math.min(22, h | 0), R = lerp(M.perfil[k], M.perfil[k + 1], h - k) + m, q = Math.hypot(P.x, P.z * 1.163); if (q < R && q > .01) { P.x *= R / q; P.z *= R / q; } }
  const espejo = new V3();
  function pinta(t) {
    if (!listo) return; const resp = quieto ? 0 : Math.sin(t / (est === "dormido" ? 1250 : 1600)) * (est === "dormido" ? .014 : .006), g = PI / 180;
    muneco.rotation.y = v.giro * g; const h = v.alto + resp, an2 = 1 / Math.sqrt(h); torso.matrixAutoUpdate = false; torso.matrix.set(an2, v.lean * g * h, 0, 0, 0, h, 0, 0, 0, v.incl * g * .55 * h, an2, 0, 0, 0, 0, 1);
    [L, D].forEach((m, i) => { const b = bz[i], e = i ? 1 : -1; m.pon(b.p.map(p => new V3(p.x * e, p.y, p.z)), b.r, b.f, e, b.e, b.t); });
    [L, D].forEach((m, i) => [.45, .62, .8, .97].forEach((q, k) => { const x = Math.min(2, Math.floor(q * 3)); m.curva.getPoint(q, espejo); pinta.U && pinta.U.value[i * 4 + k].set(espejo.x, espejo.y, espejo.z, bz[i].r[x + 1]); }));
    pintaOjos(t); luz.copy(DIA).lerp(NOCHE, noche); mats.forEach(m => m.color.copy(m.base).multiply(luz)); if (fondoM) fondoM.material.color.copy(fondoM.base || (fondoM.base = fondoM.material.color.clone())).multiply(luz); sombra.material.opacity = 1 - .3 * noche; sombra.scale.x = 3.1 + (E[est].obj === "p" ? .9 : 0);
    const an = cam.aspect, dist = 15, alto = 3.42 / v.z / Math.min(1, an), e = 5 * g; cam.fov = 2 * Math.atan(alto / 2 / dist) / g; cam.position.set(v.cx, v.cy + dist * Math.sin(e), dist * Math.cos(e)); cam.lookAt(v.cx, v.cy, 0); cam.updateProjectionMatrix(); ren.render(sc, cam);
  }
  function bucle(t) { if (!vivo) return; raf = requestAnimationFrame(bucle); if (document.hidden || !visto) { t0 = t; return; } const dt = Math.min(.3, (t - (t0 || t)) / 1000), n = Math.max(1, Math.ceil(dt / .0125)); t0 = t; for (let i = 0; i < n; i++) paso(t, dt / n); const m0 = performance.now(); pinta(t); lento = lento * .9 + (performance.now() - m0) * .1; if (lento > 24 && ren.getPixelRatio() > 1) { ren.setPixelRatio(1); mide(); } }
  function mide() { const w = caja.clientWidth, h = caja.clientHeight || w; if (!w || !h) return; ren.setSize(w, h, false); cam.aspect = w / h; if (listo && quieto) pinta(0); }
  function fijo() { if (!quieto || !listo) return; for (let i = 0; i < 260; i++) paso(tEst + 9000, .02); v.ap = 1; pinta(0); }
  let visto = true, lento = 0; const io = window.IntersectionObserver ? new IntersectionObserver(e => visto = e[e.length - 1].isIntersecting) : null; if (io) io.observe(caja);
  const obs = window.ResizeObserver ? new ResizeObserver(mide) : null; if (obs) obs.observe(caja);
  const api = {
    el: caja,
    estado(e) { finSal = e === "despierta" ? ahora() + 2600 : (e === "neutro" || e === "habla") ? finSal : 0; e = IGUAL[e] || e; if (!E[e]) e = "neutro"; if (e !== est) { const t = ahora(); if (E[e].ojos !== E[est].ojos) { finParp = t + 95; } est = e; tEst = t; } fijo(); return api; },
    fondo(f) { if (!fondoM) { o.fondo = f; return api; } if (/^(#|rgb)/.test(f || "")) { fondoM.material.map = null; fondoM.material.color.set(f); fondoM.base = null; fondoM.material.needsUpdate = true; } else if (f) new T.TextureLoader().load(f, t => { t.colorSpace = T.SRGBColorSpace; fondoM.material.map = t; fondoM.base = new T.Color(1, 1, 1); fondoM.material.needsUpdate = true; if (quieto) pinta(0); }); return api; },
    energia() { return api; }, video() { return api; },
    mira(x, y) { if (!quieto) { mx = clamp(x || 0, -1, 1); my = clamp(y || 0, -1, 1); } return api; },
    saluda() { finSal = ahora() + 2700; return api; },
    destruir() { vivo = false; cancelAnimationFrame(raf); if (obs) obs.disconnect(); if (io) io.disconnect(); ren.dispose(); caja.remove(); },
    _paso(t, dt) { paso(t, dt); }, _pinta(t) { pinta(t); }
  };
  return api;
}
window.DualitoRobot = { mount, estados: Object.keys(E), tresD: true };

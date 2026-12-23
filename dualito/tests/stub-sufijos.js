/* STUB de pruebas: el definitivo es ../sufijos-tabla.js (generado por tools/). */
(function () {
  var W = typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this);
  var C = 'bdfgmnprstv'.split(''), V = 'aeiou'.split('');
  var todos = [], i, j, k;
  for (i = 0; i < C.length; i++) for (j = 0; j < V.length; j++) {
    for (k = 0; k < 2; k++) { todos.push(C[i] + V[j] + C[(i + 3 + k * 4) % C.length] + V[(j + 1 + k) % V.length]); }
  }
  // 110 combinaciones; nos quedamos con 90 + 3 señuelos únicos
  var vistos = {}, u = [];
  for (i = 0; i < todos.length; i++) { if (!vistos[todos[i]]) { vistos[todos[i]] = 1; u.push(todos[i]); } }
  var tabla = [];
  for (i = 0; i < 6; i++) tabla.push(u.slice(i * 15, i * 15 + 15));
  W.DUALITO_SUFIJOS = {
    tabla: tabla,
    senuelos: u.slice(90, 93),
    tramoDe: function (n) { return n <= 0 ? 0 : n <= 2 ? 1 : n <= 5 ? 2 : n <= 8 ? 3 : n <= 11 ? 4 : 5; },
    porcentajes: [0, 25, 50, 75, 90, 100],
    salClase: 'SAL-DE-PRUEBA'
  };
  tabla[0] = tabla[0].slice(0, 12).concat(W.DUALITO_SUFIJOS.senuelos);
})();

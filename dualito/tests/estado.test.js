/* Pruebas de estado.js: node dualito/tests/estado.test.js */
'use strict';
global.window = global;
require('./stub-sufijos.js');
require('./stub-data.js');
var E = require('../estado.js');
var assert = require('assert');

var pasadas = 0, fallos = 0;
var reloj = new Date(2026, 11, 23, 10, 30);
E.ahora = function () { return reloj; };
function fija(y, m, d, h) { reloj = new Date(y, m, d, h == null ? 10 : h, 30); }
function reset() { E._limpiaMemoria(); delete global.localStorage; fija(2026, 11, 23, 10); }
function test(nombre, fn) {
  reset();
  try { fn(); pasadas++; console.log('  ok   ' + nombre); }
  catch (e) { fallos++; console.log('  FAIL ' + nombre + '\n       ' + (e && e.stack || e)); }
}
function nuevo(nombre) { return E.init({ nivel: 'basica', nombre: nombre || 'Marta Lopez Ruiz', data: global.DUALITO_DATA.basica }); }
function idxOk(S, enc, fase) { var o = S.opciones(enc, fase), i; for (i = 0; i < o.length; i++) { if (o[i].ok) { return i; } } return -1; }
function idxMal(S, enc, fase) { var o = S.opciones(enc, fase), i; for (i = 0; i < o.length; i++) { if (!o[i].ok) { return i; } } return -1; }
function aciertaSig(S) { var s = S.siguienteAprender(); return S.responde(s.encargo.id, idxOk(S, s.encargo, s.fase), s.fase); }
function datos6() { // 6 conceptos con 1 encargo cada uno
  var c = [], e = [], i;
  for (i = 1; i <= 6; i++) {
    c.push({ id: 'c' + i, titulo: 'C' + i, visto: 'v', orden: i });
    e.push({ id: 'e' + i, concepto: 'c' + i, situacion: 's', error: 'x', correcta: 'ok' + i, distractoras: ['m1', 'm2'], pista: 'p', porque: 'q' });
  }
  return { nivel: 'basica', conceptos: c, encargos: e };
}

console.log('estado.js');

test('estado inicial: energia 100, 4 segmentos, nada pendiente salvo visto', function () {
  var S = nuevo();
  assert.strictEqual(S.energia, 100); assert.strictEqual(S.energiaSeg(), 4);
  assert.strictEqual(S.alias, 'Marta');
  var s = S.siguienteAprender();
  assert.strictEqual(s.fase, 'visto'); assert.strictEqual(s.concepto.id, 'b01'); assert.strictEqual(s.encargo, null);
});

test('transicion de estados 0->1->2->3 y libreta', function () {
  var S = nuevo();
  S.marcaVisto('b01');
  assert.strictEqual(S.conceptos.b01.e, 1); assert.strictEqual(S.energia, 96);
  var s = S.siguienteAprender();
  assert.strictEqual(s.fase, 'probado'); assert.strictEqual(S.opciones(s.encargo, 'probado').length, 2);
  var r = aciertaSig(S);
  assert.strictEqual(r.ok, true); assert.strictEqual(r.estadoNuevo, 2); assert.strictEqual(S.conceptos.b01.ay, 1);
  r = aciertaSig(S);
  assert.strictEqual(r.estadoNuevo, 3); assert.strictEqual(S.conceptos.b01.ay, 0);
  s = S.siguienteAprender();
  assert.strictEqual(s.fase, 'explicado'); assert.strictEqual(S.opciones(s.encargo, 'explicado').length, 3);
  assert.strictEqual(S.libreta.length, 0);
  r = aciertaSig(S);
  assert.strictEqual(r.estadoNuevo, 3); assert.strictEqual(S.libreta.length, 1); assert.strictEqual(S.libreta[0].c, 'b01');
  assert.strictEqual(S.siguienteAprender().concepto.id, 'b02'); // pasa al siguiente
  assert.strictEqual(S.energia, 96 - 8 * 3);
});

test('regla de 2 aciertos seguidos: un fallo reinicia la cuenta, devuelve ayuda y baja un estado', function () {
  var S = nuevo(); S.marcaVisto('b01');
  aciertaSig(S);                                   // e2, ok=1
  var s = S.siguienteAprender();
  var r = S.responde(s.encargo.id, idxMal(S, s.encargo, 'probado'), 'probado');
  assert.strictEqual(r.ok, false); assert.strictEqual(r.estadoNuevo, 1);
  assert.strictEqual(S.conceptos.b01.ay, 1); assert.strictEqual(S.conceptos.b01.ok, 0);
  var en = S.energia;
  S.responde(s.encargo.id, idxMal(S, s.encargo, 'probado'), 'probado'); // reintento infinito sin coste
  assert.strictEqual(S.energia, en); assert.strictEqual(S.conceptos.b01.e, 1);
  assert.notStrictEqual(S.siguienteAprender().concepto.id, 'b01'); // tras dos tropiezos cede el turno a otro concepto
  var otra = function () { return S.responde(s.encargo.id, idxOk(S, s.encargo, 'probado'), 'probado'); };
  assert.strictEqual(otra().estadoNuevo, 2);       // 1 acierto no basta
  assert.strictEqual(otra().estadoNuevo, 3);
});

test('fallo en Explicado: baja a 2 y devuelve la ayuda', function () {
  var S = nuevo(); S.marcaVisto('b01'); aciertaSig(S); aciertaSig(S);
  var s = S.siguienteAprender();
  var r = S.responde(s.encargo.id, idxMal(S, s.encargo, 'explicado'), 'explicado');
  assert.strictEqual(r.estadoNuevo, 2); assert.strictEqual(S.conceptos.b01.ay, 1); assert.strictEqual(S.libreta.length, 0);
  assert.strictEqual(S.siguienteAprender().fase, 'probado');
});

test('responde acepta el texto de la respuesta ademas del indice', function () {
  var S = nuevo(); S.marcaVisto('b01');
  var s = S.siguienteAprender();
  var r = S.responde(s.encargo.id, s.encargo.correcta, 'probado');
  assert.strictEqual(r.ok, true);
});

test('energia: minimo 15, maximo 100, segmentos', function () {
  var S = nuevo();
  S.gasta(1000);
  assert.strictEqual(S.energia, 15); assert.strictEqual(S.energiaSeg(), 1);
  S.gasta(8); assert.strictEqual(S.energia, 15);
  S.recarga(1000); assert.strictEqual(S.energia, 100);
  S.energia = 50; assert.strictEqual(S.energiaSeg(), 2);
  S.energia = 26; assert.strictEqual(S.energiaSeg(), 2);
  S.energia = 25; assert.strictEqual(S.energiaSeg(), 1);
});

test('olvido: <40 olvida hasta 3 conceptos e>=2, los de ult mas antiguo; e<2 no se olvida', function () {
  var S = E.init({ nivel: 'basica', nombre: 'Ana Gil', data: datos6() });
  var ult = { c1: 50, c2: 10, c3: 40, c4: 20, c5: 30 };
  Object.keys(ult).forEach(function (k) { S.conceptos[k].e = 3; S.conceptos[k].ult = ult[k]; });
  S.conceptos.c6.e = 1; S.conceptos.c6.ult = 1;
  S.gasta(50); assert.strictEqual(S.energia, 50); assert.deepStrictEqual(S.olvidados(), []);
  S.gasta(10); assert.strictEqual(S.energia, 40); assert.deepStrictEqual(S.olvidados(), []);
  S.gasta(1);
  assert.strictEqual(S.olvidados().length, 3);
  assert.deepStrictEqual(S.olvidados().sort(), ['c2', 'c4', 'c5']);
  assert.strictEqual(S.conceptos.c6.olv, false);
  S.gasta(5); assert.strictEqual(S.olvidados().length, 3);       // tope 3
  var ap = S.siguienteAprender();                                  // los olvidados no salen en Aprender
  assert.ok(S.olvidados().indexOf(ap.concepto.id) < 0);
});

test('Ayudar: siguienteAyudar, fallo sin coste, acierto +20 y quita olvido', function () {
  var S = E.init({ nivel: 'basica', nombre: 'Ana Gil', data: datos6() });
  S.conceptos.c1.e = 3; S.conceptos.c1.ult = 1; S.conceptos.c2.e = 2; S.conceptos.c2.ult = 2;
  S.gasta(70);
  assert.deepStrictEqual(S.olvidados().sort(), ['c1', 'c2']);
  var a = S.siguienteAyudar();
  assert.strictEqual(a.concepto.id, 'c1'); assert.ok(a.encargo);
  assert.strictEqual(S.opciones(a.encargo, 'ayudar').length, 3);
  var en = S.energia;
  var r = S.ayuda(a.encargo.id, false);
  assert.strictEqual(r.ok, false); assert.strictEqual(S.energia, en); assert.strictEqual(S.conceptos.c1.olv, true);
  r = S.responde(a.encargo.id, idxOk(S, a.encargo, 'ayudar'), 'ayudar');
  assert.strictEqual(r.ok, true); assert.strictEqual(S.energia, en + 20); assert.strictEqual(S.conceptos.c1.olv, false);
  assert.strictEqual(S.siguienteAyudar().concepto.id, 'c2');
  S.ayuda('e2', true);
  assert.strictEqual(S.siguienteAyudar(), null);
});

test('la energia no cambia por ausencia', function () {
  var S = nuevo(); S.gasta(30); S.dormir();
  fija(2027, 5, 1, 9);
  var S2 = nuevo();
  assert.strictEqual(S2.energia, 70);
});

test('semilla: estable el mismo dia, distinta otro dia y otro alumno', function () {
  function seq(S) { var r = S.semilla(), a = [], i; for (i = 0; i < 6; i++) { a.push(r()); } return a; }
  var S = nuevo();
  assert.deepStrictEqual(seq(S), seq(S));
  fija(2026, 11, 23, 17);
  assert.deepStrictEqual(seq(nuevo()), seq(S));            // misma fecha, otra hora
  var hoy = seq(S);
  fija(2026, 11, 24, 10);
  assert.notDeepStrictEqual(seq(nuevo()), hoy);
  fija(2026, 11, 23, 10);
  E._limpiaMemoria();
  assert.notDeepStrictEqual(seq(nuevo('Pedro Sanz')), hoy);
  hoy.forEach(function (x) { assert.ok(x >= 0 && x < 1); });
});

test('opciones: siempre exactamente una correcta, estable, tokens resueltos', function () {
  var dias = [23, 24, 25, 26, 27, 28, 29, 30];
  var vistos = {};
  dias.forEach(function (d) {
    fija(2026, 11, d, 10);
    ['Marta Lopez', 'Pedro Sanz', 'Ana Gil'].forEach(function (nom) {
      var S = nuevo(nom);
      global.DUALITO_DATA.basica.encargos.forEach(function (enc) {
        ['probado', 'explicado', 'ayudar'].forEach(function (fase) {
          var o = S.opciones(enc, fase);
          assert.strictEqual(o.length, fase === 'probado' ? 2 : 3);
          assert.strictEqual(o.filter(function (x) { return x.ok; }).length, 1);
          assert.strictEqual(o.filter(function (x) { return x.ok; })[0].txt, S.resuelve(enc, enc.correcta));
          assert.deepStrictEqual(S.opciones(enc, fase), o);       // estable
          o.forEach(function (x) { assert.ok(!/[{}]/.test(x.txt)); assert.strictEqual(typeof x.txt, 'string'); });
          if (fase === 'explicado') { vistos[o.map(function (x) { return x.txt; }).join('|')] = 1; }
        });
      });
      assert.ok(S.situacion(global.DUALITO_DATA.basica.encargos[2]).indexOf('{') < 0);
    });
  });
  assert.ok(Object.keys(vistos).length > 4, 'el barajado y las vars varian');
  // la correcta aparece en distintas posiciones segun semilla
  var pos = {};
  for (var d = 1; d <= 20; d++) {
    fija(2026, 10, d, 10);
    var S = nuevo(), enc = global.DUALITO_DATA.basica.encargos[0];
    pos[idxOk(S, enc, 'explicado')] = 1;
  }
  assert.ok(Object.keys(pos).length > 1);
});

test('ficha: formato, alfabeto y SUF de la tabla', function () {
  var S = nuevo();
  var f = S.dormir();
  assert.ok(/^[2-9A-HJKMNP-Z]{4}-[2-9A-HJKMNP-Z]{5}-[a-z]{4}-[2-9A-HJKMNP-Z]{2}$/.test(f), f);
  var suf = f.split('-')[2];
  assert.ok(global.DUALITO_SUFIJOS.tabla[0].indexOf(suf) >= 0);   // tramo 0 sin explicados
  assert.strictEqual(S.sesion.dormido, true);
  assert.strictEqual(S.fichaActual(), f);
  assert.strictEqual(E.ALFABETO.length, 31);
});

test('ficha: tramo del sufijo sube con los conceptos explicados', function () {
  var S = E.init({ nivel: 'basica', nombre: 'Ana Gil', data: datos6() });
  var T = global.DUALITO_SUFIJOS.tabla;
  S.conceptos.c1.e = 3; S.conceptos.c2.e = 3; S.conceptos.c3.e = 3;
  var suf = S.fichaActual().split('-')[2];
  assert.ok(T[2].indexOf(suf) >= 0, suf);
});

test('ficha ida y vuelta: generar -> despertar en estado nuevo -> mismos estados', function () {
  var S = nuevo('Marta Lopez Ruiz');
  S.marcaVisto('b01'); aciertaSig(S); aciertaSig(S); aciertaSig(S);   // b01 = 3
  S.marcaVisto('b02'); aciertaSig(S);                                  // b02 = 2
  var antes = { b01: S.conceptos.b01.e, b02: S.conceptos.b02.e, b03: S.conceptos.b03.e };
  assert.deepStrictEqual(antes, { b01: 3, b02: 2, b03: 0 });
  var f = S.dormir();
  E._limpiaMemoria();                                              // dispositivo nuevo
  var r = E.despertarFicha(f, 'Marta Lopez Ruiz', 'basica');
  assert.strictEqual(r.ok, true, r.motivo);
  ['b01', 'b02', 'b03'].forEach(function (k) { assert.strictEqual(r.S.conceptos[k].e, antes[k], k); });
  assert.strictEqual(r.S.conceptos.b02.ay, 1);
  assert.strictEqual(r.S.libreta.length, 1);
  assert.strictEqual(r.S.energia, 100);
  assert.strictEqual(r.S.fichaActual().split('-').slice(0, 2).join('-'), f.split('-').slice(0, 2).join('-'));
  assert.strictEqual(E.init({ nivel: 'basica' }).conceptos.b01.e, 3);   // quedo guardado
});

test('ficha: tolera minusculas, espacios, guiones raros, tildes y mayusculas en el nombre', function () {
  var S = nuevo('Marta Lopez Ruiz'); S.marcaVisto('b01');
  var f = S.dormir();
  var variantes = [f.toLowerCase(), f.replace(/-/g, ' '), ' ' + f.replace(/-/g, '  ').toUpperCase() + ' ', f.replace(/-/g, '')];
  variantes.forEach(function (v) {
    E._limpiaMemoria();
    var r = E.despertarFicha(v, '  MARTA   LÓPEZ  ruiz ', 'basica');
    assert.strictEqual(r.ok, true, v + ' -> ' + r.motivo);
    assert.strictEqual(r.S.conceptos.b01.e, 1);
  });
  assert.strictEqual(E.despertarFicha(f, 'Muñoz Nuñez', 'basica').ok, false);
  assert.strictEqual(E.normaliza('  Ñandú   PÉREZ '), 'nandu perez');
});

test('ficha: confusiones 0/O y 1/I/L al teclear el sufijo', function () {
  var S = nuevo('Marta Lopez Ruiz'), f = null, d;
  for (d = 0; d < 60 && !f; d++) {              // busca un dia cuyo sufijo tenga o, i o l
    fija(2026, 0, 1 + d, 10);
    var g = S.fichaActual();
    if (/[oil]/.test(g.split('-')[2])) { f = g; }
  }
  assert.ok(f, 'sufijo con o/i/l');
  var p = f.split('-');
  var confuso = p[0] + '-' + p[1] + '-' + p[2].replace(/o/g, '0').replace(/[il]/g, '1') + '-' + p[3];
  var r = E.despertarFicha(confuso, 'Marta Lopez Ruiz', 'basica');
  assert.strictEqual(r.ok, true, confuso + ' ' + r.motivo);
  // y mayusculas O/I/L en el sufijo
  assert.strictEqual(E.despertarFicha(f.toUpperCase(), 'Marta Lopez Ruiz', 'basica').ok, true);
});

test('ficha con COLA alterada: rechazada con motivo legible y sin S', function () {
  var f = nuevo().dormir(), p = f.split('-'), c = p[3];
  var alt = E.ALFABETO.charAt((E.ALFABETO.indexOf(c.charAt(1)) + 1) % 31);
  var mala = p[0] + '-' + p[1] + '-' + p[2] + '-' + c.charAt(0) + alt;
  var r = E.despertarFicha(mala, 'Marta Lopez Ruiz', 'basica');
  assert.strictEqual(r.ok, false); assert.strictEqual(r.S, null);
  assert.ok(typeof r.motivo === 'string' && r.motivo.length > 10);
  // alterar el EST5 tambien se detecta
  var est = p[1].charAt(0) === '2' ? '3' : '2';
  assert.strictEqual(E.despertarFicha(p[0] + '-' + est + p[1].substr(1) + '-' + p[2] + '-' + p[3], 'Marta Lopez Ruiz', 'basica').ok, false);
  // formato
  assert.strictEqual(E.despertarFicha('ABC', 'Marta Lopez Ruiz', 'basica').ok, false);
  assert.strictEqual(E.despertarFicha('', 'Marta Lopez Ruiz', 'basica').ok, false);
  assert.strictEqual(E.despertarFicha(null, 'Marta Lopez Ruiz', 'basica').ok, false);
  // caracteres fuera del alfabeto en la parte en mayusculas
  assert.strictEqual(E.despertarFicha('0000-00000-baba-22', 'Marta Lopez Ruiz', 'basica').ok, false);
});

test('ficha de otro alumno: rechazada', function () {
  var f = nuevo('Marta Lopez Ruiz').dormir();
  E._limpiaMemoria();
  var r = E.despertarFicha(f, 'Pedro Sanz Vela', 'basica');
  assert.strictEqual(r.ok, false); assert.strictEqual(r.S, null);
  assert.ok(/nombre/i.test(r.motivo));
  assert.notStrictEqual(E.id4('Marta Lopez Ruiz'), E.id4('Pedro Sanz Vela'));
  // mismo nombre normalizado = misma ficha
  assert.strictEqual(E.id4('MARTA  López Ruiz'), E.id4('marta lopez ruiz'));
  // rechazo no deja estado guardado
  assert.strictEqual(E.init({ nivel: 'basica' }).recuerda(), null);
});

test('la sal de clase cambia las fichas', function () {
  var a = E.id4('Marta Lopez Ruiz'), sal = global.DUALITO_SUFIJOS.salClase;
  global.DUALITO_SUFIJOS.salClase = 'OTRA-CLASE';
  var b = E.id4('Marta Lopez Ruiz');
  global.DUALITO_SUFIJOS.salClase = sal;
  assert.notStrictEqual(a, b);
});

test('sin localStorage o con localStorage roto: funciona en memoria y avisa', function () {
  global.localStorage = { getItem: function () { throw new Error('x'); }, setItem: function () { throw new Error('cuota'); }, removeItem: function () { throw new Error('x'); } };
  var S = nuevo();
  assert.strictEqual(S.sinGuardado, true); assert.ok(/no se guardar/.test(S.aviso));
  S.marcaVisto('b01');
  assert.strictEqual(nuevo().conceptos.b01.e, 1);        // memoria
  E.olvidar();                                            // no lanza
  assert.strictEqual(E.despertarFicha(S.dormir(), 'Marta Lopez Ruiz', 'basica').ok, true);
});

test('recuerda / olvidar con localStorage', function () {
  var almacen = {};
  global.localStorage = {
    getItem: function (k) { return Object.prototype.hasOwnProperty.call(almacen, k) ? almacen[k] : null; },
    setItem: function (k, v) { almacen[k] = String(v); },
    removeItem: function (k) { delete almacen[k]; }
  };
  var S = nuevo('Marta');
  assert.strictEqual(S.recuerda(), null);                // primera vez
  assert.strictEqual(S.sinGuardado, false);
  assert.ok(almacen['dualito-v1-basica']);
  S.marcaVisto('b01');
  var S2 = E.init({ nivel: 'basica', nombre: 'Marta', data: global.DUALITO_DATA.basica });
  assert.strictEqual(S2.recuerda(), 'Marta'); assert.strictEqual(S2.conceptos.b01.e, 1);
  var S3 = E.init({ nivel: 'basica', data: global.DUALITO_DATA.basica });   // sin ?n=
  assert.strictEqual(S3.recuerda(), 'Marta'); assert.strictEqual(S3.alias, 'Marta');
  E.olvidar();
  assert.strictEqual(S3.recuerda(), null);
  assert.strictEqual(almacen['dualito-v1-basica'], undefined);
  var S4 = E.init({ nivel: 'basica', nombre: 'Pedro', data: global.DUALITO_DATA.basica });
  assert.strictEqual(S4.recuerda(), null); assert.strictEqual(S4.conceptos.b01.e, 0); assert.strictEqual(S4.alias, 'Pedro');
});

console.log('\n' + pasadas + ' pasadas, ' + fallos + ' falladas');
process.exit(fallos ? 1 : 0);

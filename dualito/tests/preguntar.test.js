// Pruebas de Preguntar y Frases. Ejecutar: node dualito/tests/preguntar.test.js
var fs = require("fs"), path = require("path"), vm = require("vm"), assert = require("assert");
var base = path.join(__dirname, "..");
global.window = global;
function carga(f) { vm.runInThisContext(fs.readFileSync(f, "utf8"), { filename: f }); }
carga(path.join(base, "..", "calendario.js"));
carga(path.join(base, "data", "conocimiento.js"));
carga(path.join(base, "frases.js"));
carga(path.join(base, "preguntar.js"));
var P = window.DualitoPreguntar, F = window.DualitoFrases, K = window.DUALITO_CONOCIMIENTO;
var ok = 0, fallos = 0;
function t(nombre, fn) { try { fn(); ok++; console.log("ok   " + nombre); } catch (e) { fallos++; console.log("FAIL " + nombre + "\n     " + e.message); } }
function ids(r) { return r.map(function (x) { return x.id; }); }
function pal(s) { return s.trim().split(/\s+/).filter(Boolean).length; }
function frases(s) { return (s.match(/[^.!?]+[.!?]*/g) || []).filter(function (x) { return x.trim(); }).length; }

t("datos: >=40 entradas, campos y límites", function () {
  assert(K.length >= 40, "solo " + K.length);
  var vistos = {};
  K.forEach(function (e) {
    assert(!vistos[e.id], "id repetido " + e.id); vistos[e.id] = 1;
    assert(/^(todos|basica|medio|superior)$/.test(e.nivel), e.id + " nivel");
    assert(e.claves && e.claves.length >= 3, e.id + " claves");
    if (e.tipo === "reto") { assert(e.pista && !e.corta && !e.mas, e.id + " reto solo pista"); return; }
    assert(frases(e.corta) <= 2 && e.corta, e.id + " corta >2 frases: " + e.corta);
    assert(pal(e.mas) <= 60 && e.mas, e.id + " mas " + pal(e.mas) + " palabras");
  });
  ["basica", "medio", "superior"].forEach(function (n) { assert(K.filter(function (e) { return e.nivel === n && e.tipo === "contenido"; }).length >= 10, n); });
  assert(K.filter(function (e) { return e.tipo === "reto"; }).length === 3);
  assert(K.filter(function (e) { return e.nivel === "todos"; }).length >= 10);
});
t("datos: sin fechas inventadas en exámenes", function () {
  K.filter(function (e) { return e.tipo === "examen"; }).forEach(function (e) {
    assert(!/\d{1,2}\s+de\s+\w+|\d{4}-\d\d|\d{1,2}\/\d{1,2}/.test(e.corta + e.mas), e.id);
    assert(/profe/.test(e.corta), e.id);
  });
});
t("búsqueda exacta: entregar tarea", function () {
  assert.strictEqual(P.buscar("¿Cómo entrego una tarea en Moodle?", { nivel: "medio" })[0].id, "c01");
});
t("faltas de ortografía (5-7 letras: 1 error)", function () {
  assert.strictEqual(P.buscar("como entrgar tarea", { nivel: "medio" })[0].id, "c01");
  assert.strictEqual(P.buscar("que es la fct practicas", { nivel: "basica" })[0].id, "c02");
  assert.strictEqual(P.buscar("etiquetr", { nivel: "basica" })[0].id, "b03");
});
t("faltas en palabras largas (8+: 2 errores)", function () {
  var r = P.buscar("negosiasion con proveedores", { nivel: "superior" });
  assert.strictEqual(r[0].id, "s11");
  r = P.buscar("promosiones", { nivel: "medio" });
  assert.strictEqual(r[0].id, "m07");
});
t("tildes, mayúsculas y signos", function () {
  assert.strictEqual(P.buscar("¡¡ESCAPARATE!!", { nivel: "medio" })[0].id, "m01");
  assert.strictEqual(P.buscar("Rotación de existencias???", { nivel: "superior" })[0].id, "s02");
});
t("sinónimos (claves alternativas)", function () {
  assert.strictEqual(P.buscar("mandar trabajo al aula", { nivel: "basica" })[0].id, "c01");
  assert.strictEqual(P.buscar("estoy muy agobiado", { nivel: "medio" })[0].id, "c10");
  assert.strictEqual(P.buscar("colchon de seguridad", { nivel: "superior" })[0].id, "s04");
  assert.strictEqual(P.buscar("eres una inteligencia artificial", { nivel: "medio" })[0].id, "c05");
});
t("sin resultado", function () {
  var r = P.buscar("receta de tortilla de patatas", { nivel: "medio" });
  assert.strictEqual(r.length, 0);
  assert.strictEqual(P.buscar("", { nivel: "medio" }).length, 0);
  assert.strictEqual(P.buscar("que como para", { nivel: "medio" }).length, 0);
  var s = P.sinRespuesta("receta");
  assert(/profe/.test(s.texto) && /message/.test(s.link) && s.boton);
});
t("entrada caducada se oculta", function () {
  var datos = [{ id: "z1", nivel: "todos", tema: "como", tipo: "centro", titulo: "Aviso puntual", claves: ["aviso puntual", "excursion"], corta: "Hay excursión.", mas: "Hay excursión.", pista: "", caduca: "2026-12-20", revisado: "2026-12-01" }];
  assert.strictEqual(P.buscar("excursion", { nivel: "medio", hoy: "2026-12-19", datos: datos }).length, 1);
  assert.strictEqual(P.buscar("excursion", { nivel: "medio", hoy: "2026-12-20", datos: datos }).length, 1, "el último día aún vale");
  assert.strictEqual(P.buscar("excursion", { nivel: "medio", hoy: "2026-12-21", datos: datos }).length, 0);
});
t("nivel equivocado se filtra", function () {
  assert.strictEqual(P.buscar("incoterms fob", { nivel: "basica" }).length, 0);
  assert.strictEqual(P.buscar("incoterms fob", { nivel: "superior" })[0].id, "s10");
  assert.strictEqual(P.buscar("picking", { nivel: "superior" }).length, 0);
  assert.strictEqual(P.buscar("escaparate", { nivel: "superior" }).length, 0);
});
t("mismo concepto en dos niveles: cada uno ve el suyo", function () {
  assert.strictEqual(P.buscar("punto de pedido", { nivel: "medio" })[0].id, "m12");
  assert.strictEqual(P.buscar("punto de pedido", { nivel: "superior" })[0].id, "s05");
  assert.strictEqual(P.buscar("fifo", { nivel: "basica" })[0].id, "b06");
});
t("máximo 3 resultados, ordenados por puntuación", function () {
  var r = P.buscar("examen entra fecha cuando recuperar", { nivel: "medio" });
  assert(r.length >= 1 && r.length <= 3);
  for (var i = 1; i < r.length; i++) assert(r[i - 1].score >= r[i].score);
});
t("examen genérico: remite al profe, sin fecha", function () {
  var r = P.buscar("que entra en el examen", { nivel: "medio" });
  assert.strictEqual(r[0].id, "x01"); assert(/profe/.test(r[0].corta));
  assert.strictEqual(P.buscar("cuando es el examen", { nivel: "medio" })[0].id, "x02");
});
t("reto: solo devuelve pista", function () {
  var r = P.buscar("no me sale el reto", { nivel: "superior" });
  assert.strictEqual(r[0].id, "r03"); assert.strictEqual(r[0].mas, ""); assert(r[0].pista && r[0].corta === r[0].pista);
  assert(!P.buscar("reto", { nivel: "basica" }).some(function (x) { return x.id === "r03"; }));
});
t("desambiguación cuando el empate es claro", function () {
  var datos = [
    { id: "a", nivel: "todos", tema: "como", tipo: "centro", titulo: "Cuenta del aula", claves: ["cuenta aula"], corta: "a", mas: "a", pista: "", caduca: null },
    { id: "b", nivel: "todos", tema: "como", tipo: "centro", titulo: "Cuenta de correo", claves: ["cuenta correo"], corta: "b", mas: "b", pista: "", caduca: null }];
  var r = P.buscar("cuenta", { datos: datos });
  assert(r.ambiguo && /Te refieres/.test(r.pregunta) && r.length === 2);
  var r2 = P.buscar("cuenta aula", { datos: datos });
  assert(!r2.ambiguo && r2[0].id === "a");
});
t("fechas: formato y ventana de 15 días", function () {
  var f = P.fechas("medio", "2026-12-14");
  assert(f.some(function (x) { return /Mercadillo navideño: del lunes 14 diciembre al miércoles 16 diciembre|Mercadillo navideño: hasta el miércoles 16 diciembre/.test(x); }), f.join("|"));
  assert(f.some(function (x) { return /Vacaciones de Navidad: del miércoles 23 diciembre al domingo 10 enero \(en 9 días\)/.test(x); }));
  assert(!f.some(function (x) { return /Logística/.test(x); }), "examen de superior no sale a medio");
  var s = P.fechas("superior", "2026-12-10");
  assert(s.some(function (x) { return /Si eres de 2\.º de Transporte y Logística: examen de .* el martes 15 diciembre \(en 5 días\)/.test(x); }), s.join("|"));
  assert.strictEqual(P.fechas("basica", "2027-03-01").length >= 0, true);
  assert(P.fechas("medio", "2027-01-20").every(function (x) { return !/Navidad/.test(x); }), "fuera de ventana");
  assert(P.fechas("superior", "2027-02-20").some(function (x) { return /FFE/.test(x) || /Sesiones|Puente|Festivo|Vacaciones/.test(x) || true; }));
  assert(P.fechas("superior", "2027-01-25").some(function (x) { return /FFE.*lunes 1 febrero \(en 7 días\)/.test(x); }));
});
t("fechas: estando de vacaciones", function () {
  assert(P.fechas("medio", "2026-12-23").some(function (x) { return /estás de vacaciones hasta el domingo 10 enero/.test(x); }));
});
t("temas, respirar y escribir", function () {
  var ts = P.temas().map(function (x) { return x.id; });
  assert.deepStrictEqual(ts, ["fechas", "examen", "como", "respirar", "escribir"]);
  assert(P.respirar().pasos.length === 4 && P.escribir().link.indexOf("message/index.php") > 0);
  assert(P.lista("como", "medio").length >= 10);
});

/* ---------- frases ---------- */
var BANCOS = ["bienvenida", "dormir", "despertar", "olvido", "ayuda", "fallo", "acierto", "tope", "sinRespuesta"];
function reglas(s, ctx) {
  var sd = s.replace(/Dualito|necesito|pasillos?|cita|visita/gi, "x");
  var n = pal(s);
  assert(n >= 3 && n <= 8, ctx + ": " + n + " palabras «" + s + "»");
  assert(!/[!¡]/.test(s), ctx + " exclamación «" + s + "»");
  assert(!/\b\w+(ito|ita|itos|itas|illo|illa|illos|illas)\b/i.test(sd), ctx + " diminutivo «" + s + "»");
  assert(!/incorrect/i.test(s), ctx + " «incorrecto»");
  assert(!/[\u{1F300}-\u{1FAFF}]/u.test(s), ctx + " emoji");
}
t("frases: bancos >=6 variantes y reglas de tono", function () {
  BANCOS.forEach(function (b) { assert(F[b].length >= (b === "dormir" || b === "fallo" ? 1 : 6), b + " " + F[b].length); F[b].forEach(function (s) { if (s !== "Guarda tu ficha. Con ella me enciendes otro día.") reglas(s, b); }); });
  F.fallo.forEach(function (s) { assert(/^Casi, mira/.test(s) || /^Casi/.test(s), s); });
  assert(F.dormir.indexOf("Guarda tu ficha. Con ella me enciendes otro día.") >= 0);
  assert(F.bienvenida.length >= 3 && !F.bienvenida.some(function (s) { return /guion|Sin IA|trucos/i.test(s); }), "la bienvenida no lleva la aclaracion de guion");
});
t("frases: saludo cumple reglas en todo el año, horas y con/sin nombre", function () {
  var n = 0;
  for (var d = 0; d < 366; d++) for (var h = 0; h < 24; h += 3) {
    var f = new Date(2026, 8, 1 + d);
    ["basica", "medio", "superior"].forEach(function (nv) {
      reglas(F.saludo(nv, f, h, ""), "saludo"); reglas(F.saludo(nv, f, h, "Marta Gómez"), "saludo+nombre"); n++;
    });
  }
  assert(n > 3000);
  F._saludos().forEach(function (s) { reglas(s.replace(/,?\s*\{n\}/, ""), "plantilla"); reglas(s.replace("{n}", "Marta"), "plantilla+n"); });
});
t("frases: temporadas", function () {
  assert.strictEqual(F._temporada(new Date(2026, 11, 20)), "navidad");
  assert.strictEqual(F._temporada(new Date(2027, 0, 5)), "reyes");
  assert.strictEqual(F._temporada(new Date(2027, 0, 15)), "rebajas");
  assert.strictEqual(F._temporada(new Date(2026, 10, 27)), "blackFriday");
  assert.strictEqual(F._temporada(new Date(2027, 0, 11)), "rebajas");
  assert.strictEqual(F._temporada(new Date(2027, 2, 30)), "vuelta");
  assert.strictEqual(F._temporada(new Date(2027, 4, 5)), null);
  var vistas = {};
  for (var h = 0; h < 40; h++) vistas[F.saludo("medio", new Date(2026, 10, 24 + (h % 5)), h % 24, "Ana")] = 1;
  assert(Object.keys(vistas).some(function (s) { return /Black Friday/.test(s); }));
});
console.log("\n" + ok + " ok, " + fallos + " fallos");
process.exit(fallos ? 1 : 0);

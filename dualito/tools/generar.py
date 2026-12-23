#!/usr/bin/env python3
"""Generador de Dualito: lee tools/sufijos.json (fuente unica) y produce:
  - ../sufijos-tabla.js
  - cuestionario-dualito.xml
  - cuestionario-dualito-3preguntas.xml
Uso:
  python3 tools/generar.py                  # regenera todo desde sufijos.json
  python3 tools/generar.py --nuevos         # crea sufijos.json nuevo (semilla fija) y regenera
  python3 tools/generar.py --nuevos --semilla 7 --sal    # otra semilla / nueva salClase
Solo biblioteca estandar de Python 3.
"""
import itertools, json, os, random, sys
import xml.etree.ElementTree as ET

AQUI = os.path.dirname(os.path.abspath(__file__))
FUENTE = os.path.join(AQUI, "sufijos.json")
SALIDA_JS = os.path.join(AQUI, "..", "sufijos-tabla.js")
SALIDA_XML = os.path.join(AQUI, "cuestionario-dualito.xml")
SALIDA_XML3 = os.path.join(AQUI, "cuestionario-dualito-3preguntas.xml")

SEMILLA_FIJA = 20261223
PORCENTAJES = [0, 25, 50, 75, 90, 100]
MINIMOS_TRAMO = [0, 1, 3, 6, 9, 12]   # nº de conceptos explicados que inicia cada tramo
CONSONANTES = "bdfgkmnprstvz"          # sin l, sin letras dudosas
VOCALES = "aeiu"                       # sin o
ALFABETO31 = "23456789ABCDEFGHJKMNPQRSTUVWXYZ"
ENUNCIADO = "Pega aquí tu ficha de turno completa"
# Fragmentos a evitar (español, inglés, catalán, francés, alemán, italiano...)
MALSONANTES = """puta puto pute pene pija pito pitu culo cago caca cack mear mier pedo peda teta tete
sexo sex kaka kuku nazi fuck shit cock dick tits anus anal gaga mono semen sida pipi popo cona cune
muff porn zorr bobo fofo fufo gili tont mong muer mata matu kill paki gape nigg negr fate fatu
tuto toto tita titi pepe pupa pupu cabr cabo moro mora mari marr tios joda jodi coño follo foll
ficka fick scheiss kack arsch hure scum slut whor wank tard dumb fart pist pisa piss puke vomi
bate buga bugi busa dama gord gorda guar guarr idio mamo mame mamu kuka koku kike kiki rata
nana nene nena nini nono nunu zuzu dede dedo dido dedu deda sapo suca suke puni puna pina
"""
MALSONANTES = set(MALSONANTES.split())


def malsonante(s):
    return any(m in s or s in m for m in MALSONANTES)


def distancia(a, b):
    return sum(x != y for x, y in zip(a, b))


def candidatos():
    for c1, v1, c2, v2 in itertools.product(CONSONANTES, VOCALES, CONSONANTES, VOCALES):
        if c1 == c2:
            continue
        s = c1 + v1 + c2 + v2
        if not malsonante(s):
            yield s


def crear_fuente(semilla, nueva_sal):
    rnd = random.Random(semilla)
    todos = list(candidatos())
    rnd.shuffle(todos)
    elegidos = []
    for s in todos:
        # distancia >=2 con los ya elegidos: evita confusiones al teclear
        if all(distancia(s, e) >= 2 for e in elegidos):
            elegidos.append(s)
        if len(elegidos) == 93:
            break
    if len(elegidos) < 93:
        sys.exit("No hay suficientes sufijos candidatos")
    sal = "".join(rnd.choice(ALFABETO31) for _ in range(12))
    if not nueva_sal and os.path.exists(FUENTE):
        try:
            sal = cargar()["salClase"]
        except Exception:
            pass
    datos = {
        "_comentario": "Fuente unica de Dualito. Edita salClase y ejecuta: python3 tools/generar.py",
        "semilla": semilla,
        "salClase": sal,
        "porcentajes": PORCENTAJES,
        "minimosTramo": MINIMOS_TRAMO,
        "tabla": [elegidos[i * 15:(i + 1) * 15] for i in range(6)],
        "senuelos": elegidos[90:93],
    }
    with open(FUENTE, "w", encoding="utf-8") as f:
        json.dump(datos, f, ensure_ascii=False, indent=2)
        f.write("\n")
    print("Escrito", FUENTE)


def cargar():
    with open(FUENTE, encoding="utf-8") as f:
        return json.load(f)


def validar(d):
    tabla, sen = d["tabla"], d["senuelos"]
    assert len(tabla) == 6 and all(len(t) == 15 for t in tabla), "se esperan 6 listas de 15"
    assert len(sen) == 3, "se esperan 3 senuelos"
    assert d["porcentajes"] == PORCENTAJES, "porcentajes no validos"
    assert len(d["salClase"]) == 12, "salClase debe tener 12 caracteres"
    todos = [s for t in tabla for s in t] + sen
    assert len(todos) == 93 and len(set(todos)) == 93, "sufijos repetidos"
    for s in todos:
        assert len(s) == 4 and s.isalpha() and s.islower() and s.isascii(), "formato: " + s
        assert "l" not in s and "o" not in s, "letra confusa: " + s
        assert not malsonante(s), "malsonante: " + s
    for a, b in itertools.permutations(todos, 2):
        assert a not in b, "subcadena: %s en %s" % (a, b)


def js(d):
    tabla = json.dumps(d["tabla"], ensure_ascii=False)
    minimos = json.dumps(d["minimosTramo"])
    return (
        "/* Archivo GENERADO por tools/generar.py desde tools/sufijos.json. No editar a mano. */\n"
        "(function () {\n"
        "  var MINIMOS = %s;\n"
        "  window.DUALITO_SUFIJOS = {\n"
        "    tabla: %s,\n"
        "    senuelos: %s,\n"
        "    tramoDe: function (n) {\n"
        "      var t = 0;\n"
        "      for (var i = 0; i < MINIMOS.length; i++) { if (n >= MINIMOS[i]) { t = i; } }\n"
        "      return t;\n"
        "    },\n"
        "    porcentajes: %s,\n"
        "    salClase: %s\n"
        "  };\n"
        "})();\n"
    ) % (minimos, tabla, json.dumps(d["senuelos"]), json.dumps(d["porcentajes"]), json.dumps(d["salClase"]))


def respuestas(d):
    """Lista (fraccion, sufijo) ordenada de menor a mayor porcentaje."""
    lista = [(0, s) for s in d["senuelos"]]
    for pct, suf in zip(d["porcentajes"], d["tabla"]):
        lista += [(pct, s) for s in suf]
    return sorted(lista, key=lambda x: x[0])  # estable: senuelos primero dentro del 0


def esc(t):
    return t.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def pregunta(nombre, d):
    out = ["  <question type=\"shortanswer\">",
           "    <name><text>%s</text></name>" % esc(nombre),
           "    <questiontext format=\"html\"><text><![CDATA[<p>%s</p>]]></text></questiontext>" % ENUNCIADO,
           "    <generalfeedback format=\"html\"><text></text></generalfeedback>",
           "    <defaultgrade>1</defaultgrade>",
           "    <penalty>0</penalty>",
           "    <hidden>0</hidden>",
           "    <usecase>0</usecase>"]
    for frac, suf in respuestas(d):
        out += ["    <answer fraction=\"%d\" format=\"plain_text\">" % frac,
                "      <text>*-%s-*</text>" % esc(suf),
                "      <feedback format=\"html\"><text></text></feedback>",
                "    </answer>"]
    out.append("  </question>")
    return "\n".join(out)


def xml(d, n):
    cab = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n"
    if n == 1:
        com = "<!-- Dualito: 1 pregunta shortanswer. Sufijos *-SUF-* de menor a mayor porcentaje. Generado por tools/generar.py -->\n"
        qs = pregunta("Ficha de turno Dualito", d)
    else:
        com = ("<!-- Dualito: variante con %d preguntas IGUALES, por si se quiere permitir %d envios\n"
               "     (cada envio se contesta en una pregunta distinta del mismo cuestionario).\n"
               "     Generado por tools/generar.py -->\n" % (n, n))
        qs = "\n".join(pregunta("Ficha de turno Dualito %d" % (i + 1), d) for i in range(n))
    return cab + com + "<quiz>\n" + qs + "\n</quiz>\n"


def escribe(ruta, txt):
    with open(ruta, "w", encoding="utf-8", newline="\n") as f:
        f.write(txt)
    print("Escrito", os.path.normpath(ruta))


def main():
    args = sys.argv[1:]
    if "--nuevos" in args:
        semilla = SEMILLA_FIJA
        if "--semilla" in args:
            semilla = int(args[args.index("--semilla") + 1])
        crear_fuente(semilla, "--sal" in args)
    d = cargar()
    validar(d)
    escribe(SALIDA_JS, js(d))
    escribe(SALIDA_XML, xml(d, 1))
    escribe(SALIDA_XML3, xml(d, 3))
    for r in (SALIDA_XML, SALIDA_XML3):
        raiz = ET.parse(r).getroot()
        for q in raiz.iter("question"):
            frs = [int(a.get("fraction")) for a in q.iter("answer")]
            assert set(frs) <= set(PORCENTAJES) and frs == sorted(frs), "fracciones"
            assert len(frs) == 93
    print("Validacion correcta: 93 sufijos unicos, sin subcadenas, XML bien formado.")


if __name__ == "__main__":
    main()

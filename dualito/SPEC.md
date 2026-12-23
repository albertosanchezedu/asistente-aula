# SPEC · Dualito v1 (rama dualito-by-agents-23dic)

Banner web ESTÁTICO (HTML/CSS/JS sin servidor ni IA en vivo) que va en un iframe de Moodle (Educa Madrid), altura típica 300 px, ancho 320–1000 px.
URL: `dualito/index.html?nivel=basica|medio|superior&n={firstname}` (n = nombre de pila que pasa Moodle; puede faltar).
Carpeta: `/home/claude/asistente-aula/dualito/`. NO tocar archivos fuera de `dualito/` (se puede LEER `../calendario.js`, `../mensajes.js`, `../asistente.js`, `../estilo.css`, `../preguntas*.js`, `../img/`).
Sin dependencias externas (nada de CDN). ES5/ES2015 sin build. Fuentes locales: `../img/inter-*.woff2`, `../img/bricolage-*.woff2` (familias I y B como en ../estilo.css).

## Idea (resumen)
Dualito = robot-huevo compañero-asistente (tono ADULTO, compañero de trabajo, NO mascota infantil). Objetivo clave: que el alumno sienta que SABE más que Dualito.
- UN solo recurso visible: la ENERGÍA de Dualito (batería de 4 segmentos, sin números). Sin monedas, sin nivel visible, sin XP, sin rachas, sin rankings, sin «Repasar».
- El nivel (básica/medio/superior) lo marca la URL (cada curso de Moodle incrusta su banner). El alumno NO lo elige.
- Pantalla: panel izquierdo (Dualito + batería + nombre) y panel derecho tipo chat (burbujas de Dualito, el alumno responde tocando botones). 4 botones fijos: **Aprender · Ayudar · Preguntar · Dormir**.
- **Aprender**: Dualito recibe «encargos del jefe». Cada concepto pasa por 3 estados: 1 Visto (tarjeta de 2 líneas; no se puede fallar) → 2 Probado (encargo con 2 opciones + pista visible) → 3 Explicado (encargo con 3 opciones, sin pista). Dualito propone una solución EQUIVOCADA (se muestra tachada en gris) y el alumno elige la correcta. Tras responder, el error tachado se OCULTA y solo queda la correcta con una línea de «porque». Fallar nunca dice «incorrecto»: dice «casi, mira» y señala la correcta; reintento infinito sin coste. La respuesta correcta se guarda en la **libreta** (resumen propio).
- **Ayudar**: al enseñar, Dualito gasta energía y OLVIDA conceptos que el alumno ya acertó. Cuando la energía baja de 40, hasta 3 conceptos (los de estado ≥2 más antiguos) quedan `olvidado`. En «Ayudar» Dualito dice «Se me ha ido X» y el alumno se lo devuelve (encargo sin pista); acierto = +20 energía y concepto recordado. La energía SOLO cambia dentro de la sesión (nunca por ausencia; mínimo 15).
- **Preguntar**: botones de tema + buscador por palabras clave: Fechas importantes (calendario del centro), Examen (qué entra / fecha), Cómo se hace algo, Respirar (animación de respiración), Escribir a Alberto (enlace a mensajes de Moodle). Respuestas ≤2 frases + «Ver más». Si no sabe: «Eso lo sabe tu profe» y botón para escribir a Alberto. En los retos solo da PISTAS, nunca la solución.
- **Dormir** = «cerrar turno». Dualito dice «Sin tu ficha, nadie me enciende» y muestra la **ficha de turno** (código grande, botón copiar). Despertar: si el dispositivo recuerda al alumno (localStorage) → «¿Eres Marta? [Sí] [No soy yo]» y un toque. En dispositivo nuevo o «No soy yo» → pide la ficha (y el nombre). Sin ficha → Dualito despierta «con poca memoria» (nunca bloquea la clase). Al despertar, Dualito pregunta qué hicieron la última vez: elegir entre 3 opciones (no se puede fallar).
- Tono de Dualito: frases de 3–8 palabras, sin exclamaciones, sin diminutivos, sin elogios infantiles, ironía solo sobre sí mismo, literal y constante, nunca tristeza ni reproche hacia el alumno, nunca culpa por no venir. Se declara programa con guion («no soy IA, sigo un guion»). Habla del oficio (turnos, caja, stock, clientes).
- Accesibilidad / TEA / FP Básica: botones ≥48 px, posiciones fijas, sin sonido, sin parpadeos, respeta `prefers-reduced-motion`, sin cuentas atrás, nunca rojo de error, no depender solo del color (energía = segmentos + ojos), contraste AA.
- Colores por nivel (clase en <html>: `nv-basica|nv-medio|nv-superior`), tomar de ../estilo.css: superior azul `#2F4FA3`, medio naranja `#E8762B`, básica verde `#58795A`. Fondo crema `#fbfaf7`.
- Dualito canon (SVG/CSS): huevo ancho y bajo, crema mate `#F1E8D6`, visor frontal redondeado marrón cacao `#3A2A24`, DOS ojos LED verticales en píldora: izquierdo azul pálido `#9DB9DE` (Alberto), derecho naranja suave `#E8944A` (Aitana). SIN boca, mejillas ni cejas. Brazos-aleta largos sin articulaciones, dos pies pequeños. Solo se expresa con los ojos. Nada triste/llorando/enfadado.

## Archivos y responsables
| Archivo | Qué es |
|---|---|
| `index.html`, `dualito.css`, `dualito.js` | UI + flujos (usa los demás) |
| `robot.js`, `robot.css` | Componente Dualito (SVG) |
| `estado.js` | Estado, energía, estados de concepto, ficha de turno, guardado |
| `sufijos-tabla.js` | Tabla de sufijos para la nota (la genera tools/) |
| `data/contenido-basica.js`, `-medio.js`, `-superior.js` | Conceptos y encargos por nivel |
| `data/conocimiento.js`, `preguntar.js`, `frases.js` | Preguntar + frases del día + fechas |
| `tools/` | Generador XML de Moodle + instrucciones |
| `tests/` | Pruebas en node |
| `DOCUMENTO.md` | Documento para el otro chat |

## Contrato de datos (contenido por nivel)
```js
window.DUALITO_DATA = window.DUALITO_DATA || {};
window.DUALITO_DATA.basica = {            // o medio / superior
  nivel: "basica",
  conceptos: [ { id:"b01", titulo:"Orden y limpieza", visto:"Pasillo libre. Cada cosa en su sitio.", icono:"🧹", orden:1 } ],  // 12, de fácil a difícil
  encargos: [ {
    id:"b-e01", concepto:"b01",
    situacion:"Hay cajas en el pasillo. Viene el jefe.",   // puede llevar {tokens} de vars
    error:"Dejarlas ahí, ya pasaré.",                      // propuesta equivocada de Dualito (se muestra tachada)
    correcta:"Apartarlas y dejar el pasillo libre.",
    distractoras:["Apilarlas en la puerta.","Taparlas con un plástico."],  // 2 (nivel 3) ; en nivel 2 se usa solo la primera
    pista:"¿Por dónde pasa la gente?",
    porque:"Un pasillo libre evita golpes y caídas.",
    chips:["Plazo","Cobertura","Urgencia"],               // opcional (solo superior: criterio a justificar)
    vars:{ prod:["yogures","leche","zumo"] }               // opcional: se elige por semilla alumno+día; NUNCA cambia cuál es la correcta
  } ],
  recuerdo: { b01:"Orden y limpieza" }                     // opcional: texto corto para la libreta/«Se me ha ido…»
};
```
Mínimo 12 conceptos y 16 encargos por nivel (2 por concepto para los 8 primeros; ≥1 para el resto). Límites de longitud: situacion ≤20 palabras (básica ≤15), cada opción ≤10 palabras (básica ≤8), porque ≤15 palabras, pista ≤10 palabras. Básica: SIN cálculos, SIN carretilla elevadora, FIFO sí (FEFO no), etiqueta = nombre + código, «cerrar bulto» (no «cerrar caja»). Medio: tiendas ficticias, sin porcentajes de IVA, sin precios concretos de marcas reales, NO dogmas («la derecha siempre es caliente»); evitar datos normativos dudosos. Superior: Incoterms 2020 (FOB/CIF solo marítimo; DAP, DPU…), sin cálculos que obliguen a operar: si hay números, que sean opciones ya calculadas; «colchón» = stock de seguridad, «disparador» = punto de pedido. Nunca mostrar la conducta incorrecta como correcta; el error solo aparece como propuesta tachada de Dualito.

## API `window.DualitoEstado` (estado.js)
```
DualitoEstado.init({nivel, nombre, data})  -> S   // carga localStorage "dualito-v1-<nivel>"; data = DUALITO_DATA[nivel]
S.alias, S.nivel, S.energia (0-100, inicio 100, mínimo 15), S.conceptos {id:{e:0..3, ay:0|1 (ayuda activa), ok:n aciertos seguidos sin ayuda, ult:díaEpoch, olv:bool}}, S.libreta [{c,txt,d}], S.vistas, S.sesion
S.energiaSeg()                 -> 0..4 (ceil(energia/25))
S.recuerda()                   -> alias recordado en este dispositivo o null
S.siguienteAprender()          -> {fase:'visto'|'probado'|'explicado', concepto, encargo|null} | null si nada pendiente
S.responde(idEncargo, idxOpcion|texto, fase) -> {ok, concepto, estadoNuevo, energia}   // aplica reglas
S.marcaVisto(idConcepto)
S.gasta(n) / S.recarga(n)
S.olvidados()                  -> [ids]
S.siguienteAyudar()            -> {concepto, encargo} | null
S.ayuda(idEncargo, ok)         -> aplica +20 energía y quita olvido si ok
S.opciones(encargo, fase)      -> [{txt, ok}] barajadas con semilla (fase 'probado': 2 opciones; 'explicado'/'ayudar': 3); sustituye {tokens} por vars con semilla alumno+día
S.situacion(encargo)           -> texto con tokens resueltos
S.dormir()                     -> ficha string (ver abajo); marca dormido y guarda
S.fichaActual()                -> ficha string sin dormir
DualitoEstado.despertarFicha(ficha, nombreCompleto, nivel) -> {ok, motivo, S}
DualitoEstado.olvidar()        -> «No soy yo»: borra el recuerdo del dispositivo
S.semilla()                    -> función rand() determinista por alumno+fecha (mulberry32)
```
Reglas: Visto→estado1; en Probado (e=2, ay=1) hacen falta 2 aciertos seguidos para pasar a e=3 (y ay=0); un fallo devuelve la ayuda y baja un estado (mín 1); al acertar sin ayuda en e=3 se guarda en libreta. Cada paso de Aprender gasta energía (visto 4, encargo 8). Si energía < 40: hasta 3 conceptos con e≥2 (los de `ult` más antiguo) pasan a `olv:true`. Ayuda acertada: +20 y `olv:false`. Fallo en Ayudar: pista, reintento sin coste. Nunca baja energía por ausencia.
**Ficha**: `ID4-EST5-SUF-COLA` (alfabeto 31: `23456789ABCDEFGHJKMNPQRSTUVWXYZ`; SUF en minúsculas, 4 letras).
- ID4 = hash(nombre completo normalizado: minúsculas, sin tildes, ñ→n, espacios simples + SAL_CLASE) → 4 caracteres.
- EST5 = estados (0–3) de los 12 conceptos (2 bits c/u = 24 bits) en base 31, 5 caracteres.
- SUF = `DUALITO_SUFIJOS.tabla[tramo][i]`, i = hash(ID4 + semanaISO + franja3h) mod 15; tramo 0..5 según nº de conceptos en e=3 (n=0→0; 1–2→1; 3–5→2; 6–8→3; 9–11→4; 12→5) — configurable en `DUALITO_SUFIJOS.tramoDe(nExplicados)`.
- COLA = 2 caracteres de checksum de ID4+EST5+SUF con SAL_CLASE.
Para despertar en otro dispositivo solo se usan ID4+EST5 (+COLA para validar); SUF se ignora. Sufijos señuelo (0 %) se incluyen en la tabla del tramo 0.
`window.DUALITO_SUFIJOS = { tabla:[[15 strings] x 6], senuelos:[...], tramoDe(n), porcentajes:[0,25,50,75,90,100], salClase:"..." }`

## API `window.DualitoRobot` (robot.js)
```
var r = DualitoRobot.mount(elemento, {nivel, tam})   // inserta SVG con CSS; devuelve r
r.estado('neutro'|'feliz'|'curioso'|'pensando'|'cansado'|'dormido'|'olvido'|'despierta'|'guino'|'habla')
r.energia(0..4)      // ojos más/menos abiertos (sin cambiar de color)
r.video(src)         // OPCIONAL: si existe el mp4 en ../img/ lo superpone; si falla, sigue el SVG
```
Respeta `prefers-reduced-motion` (sin animación). Parpadeo lento ocasional. Sin audio.

## Preguntar (`preguntar.js`, `data/conocimiento.js`, `frases.js`)
```
window.DualitoPreguntar = { temas(), buscar(texto) -> [{id,titulo,corta,mas,tipo}], fechas(nivel, hoy) -> [string], sinRespuesta(texto) }
window.DualitoFrases = { saludo(nivel, hoy, hora, nombre) -> string, dormir:[], despertar:[], olvido:[], ayuda:[], fallo:[], acierto:[], tope:[] }
```
Conocimiento: JSON-like array `{id,nivel:"todos|basica|medio|superior",tema,tipo:"contenido|examen|reto|centro",titulo,claves:[],corta,mas,pista,caduca,revisado}`. `buscar` normaliza (minúsculas, sin tildes ni signos), tolera faltas (distancia de edición ≤1 en palabras de 5–7 letras y ≤2 en largas), filtra por nivel y oculta entradas caducadas. Los «reto» solo devuelven `pista`. Fechas importantes: reutilizar la lógica de `../calendario.js` (examenesGrupo próximos 15 días, eventos, evaluaciones, vacaciones).

## Moodle / nota (`tools/`)
Cuestionario Moodle XML con UNA pregunta `shortanswer` (`usecase 0`) con ~90 respuestas aceptadas `*-SUF-*` repartidas en 6 tramos (0, 25, 50, 75, 90, 100 %), ordenadas de menor a mayor porcentaje, más ~3 sufijos señuelo con 0 %. Sufijos únicos, pronunciables, 4 letras, ninguno subcadena de otro. Un script `tools/generar.py` genera de una sola fuente (`tools/sufijos.json`): `dualito/sufijos-tabla.js` y `tools/cuestionario-dualito.xml`. Límite honesto: es disuasión, no seguridad (la tabla es visible en el código); la nota la revisa el docente.

## Reglas de calidad
- Nada de URLs externas salvo el enlace de Mensajes de Moodle que ya usa ../asistente.js.
- Sin `eval`, sin `innerHTML` con datos del usuario (usar textContent).
- `localStorage` siempre dentro de try/catch; si falla, funciona en memoria y avisa «Tu partida no se guardará: copia tu ficha».
- Probar a 320×300, 480×300, 800×300 y 360×640.

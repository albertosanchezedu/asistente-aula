# Estado a 23/12/2026 (manda sobre lo que contradiga más abajo)
- **Interfaz**: izquierda = Dualito en su pantalla cuadrada con redondeo normal (las esquinas continuas de Apple se descartaron), con su batería arriba (blanca con contorno y el % al lado, amarilla cuando está baja) y sus 4 botones debajo (Aprender, Recargar, Preguntar, Dormir). Derecha = solo la conversación. «Recargar» es el antiguo «Ayudar».
- **Batería**: enseñar o trabajar la gasta. Por debajo del 40 % se pone amarilla, Dualito se encoge, «Recargar» se enciende en amarillo y él lo pide. Recordarle un concepto suma 20 %.
- **Botones**: una sola barra; el activo, en blanco. Con ratón, solo iconos y el nombre al acercarse o con el teclado; en táctil, icono con el nombre en pequeño. Las acciones en reposo (caja, portátil, libro) no llevan texto.
- **Iframe recomendado**: `height:clamp(430px,calc(1100px - 110vw),660px)` (se adapta al ancho; mínimo 300).
- **Personaje**: muñeco 3D en vivo (three.js) en `robot.js`, generado desde `tools/robot3d/`. Un único modelo con brazos articulados, visor hundido, cristal y objetos; no hay fotos de poses. Los movimientos usan muelles y no se repiten en bucle.
- **Materiales**: cuerpo mate crema con la luz medida en la foto de la oficina; visor de cristal negro con reflejo que resbala al girarse; ojos de luz.
- **Cámara** (`E` en `tools/robot3d/src.js`): zoom sobre toda la escena. Dualito no cambia de tamaño.
- **Siempre recto**: el cuerpo no se inclina hacia los lados; solo gira un poco. La vida la dan ojos, brazos y rebote.
- **Sin WebGL**: se muestra `img/dualito-fijo.webp`.
- **Fondo**: gris claro liso. Para usar otro: `r.fondo(url|color)` o la opción `fondo` de `mount`.
- **En reposo hace cosas** según el grado (`OCIO` en dualito.js): caja, portátil, catálogo.
- **Avance**: tras dos tropiezos, el concepto cede el turno a otro y vuelve después (`tests/avance.test.js`).
- **Pendiente**: fondos definitivos de Alberto; accesorios de temporada; probar en Educa Madrid con cuenta de alumno; revisión del contenido por Alberto.

# DOCUMENTO DE TRASPASO · Dualito v1

Documento interno para el chat/agente que continúe el desarrollo. Fuente de verdad técnica: `dualito/SPEC.md`. Rama de trabajo: `dualito-by-agents-23dic`. Carpeta: `/home/claude/asistente-aula/dualito/`. Solo se edita dentro de `dualito/`; `../calendario.js`, `../mensajes.js`, `../asistente.js`, `../estilo.css`, `../preguntas*.js` e `../img/` se pueden leer, no tocar.

## 1. Qué es Dualito

Banner web estático (HTML/CSS/JS, sin servidor, sin IA en vivo, sin CDN) que va en un iframe de Moodle (Educa Madrid), altura típica 300 px, ancho 320–1000 px. Es un robot-huevo compañero-asistente de tono adulto, no una mascota infantil. Se declara programa: «no soy IA, sigo un guion».

**Objetivo clave: que el alumno sienta que sabe más que Dualito.** El alumno enseña, corrige y le devuelve lo que se le ha olvidado. Todo el diseño sale de ahí.

Un solo recurso visible: la **energía** (batería de 4 segmentos, sin números). El nivel (básica/medio/superior) lo marca la URL; el alumno no lo elige.

## 2. Canon visual y de voz

**Visual (SVG/CSS):**
- Huevo ancho y bajo, crema mate `#F1E8D6`.
- Visor frontal redondeado cacao `#3A2A24` (**pendiente de confirmar**).
- Dos ojos LED verticales en píldora: izquierdo azul pálido `#9DB9DE` (Alberto), derecho naranja suave `#E8944A` (Aitana).
- Sin boca, sin mejillas, sin cejas. Solo se expresa con los ojos.
- Brazos-aleta largos sin articulaciones, dos pies pequeños.
- Nada triste, llorando o enfadado.
- Fondo crema `#fbfaf7`. Clase en `<html>`: `nv-basica` (verde `#58795A`), `nv-medio` (naranja `#E8762B`), `nv-superior` (azul `#2F4FA3`).

**Voz:**
- Frases de 3–8 palabras, sin exclamaciones, sin diminutivos, sin elogios infantiles.
- Ironía solo sobre sí mismo; literal y constante.
- Nunca tristeza, reproche ni culpa por no venir.
- Habla del oficio: turnos, caja, stock, clientes.
- Fallar nunca dice «incorrecto»: dice «casi, mira» y señala la correcta.

**Reglas éticas (no negociables):** sin dinero ni monedas, sin cajas aleatorias, sin castigo, sin rankings, sin rachas, sin notificaciones. Las sorpresas son solo visuales.

**Accesibilidad / TEA / FP Básica:**
- Botones ≥48 px, posiciones fijas.
- Sin sonido, sin parpadeos, sin cuentas atrás.
- Respeta `prefers-reduced-motion`.
- Nunca rojo de error.
- No depender solo del color (energía = segmentos + ojos).
- Contraste AA.

## 3. Decisiones tomadas y descartadas

**Descartado:** monedas, nivel visible, XP, «Repasar», 8 botones, rachas, rankings, SCORM.

**Se mantiene:**
- 4 botones fijos: **Aprender · Ayudar · Preguntar · Dormir**.
- Dentro de Preguntar: Fechas importantes, Examen, Cómo se hace algo, **Respirar**, **Escribir a Alberto**.
- La energía solo cambia dentro de la sesión, nunca por ausencia (mínimo 15).

## 4. Flujo completo

**Aprender.** Cada concepto pasa por 3 estados:
1. *Visto*: tarjeta de 2 líneas, no se puede fallar.
2. *Probado*: encargo con 2 opciones y pista visible.
3. *Explicado*: encargo con 3 opciones, sin pista.

Dualito propone una solución equivocada, que se muestra tachada en gris. El alumno elige la correcta. Tras responder, el error se oculta y queda la correcta con una línea de «porque». Reintento infinito sin coste. La correcta se guarda en la libreta (resumen propio del alumno). Cada paso gasta energía (visto 4, encargo 8).

**Ayudar (inversión de roles).** Si la energía baja de 40, hasta 3 conceptos con e≥2 (los de `ult` más antiguo) pasan a `olvidado`. Dualito dice «Se me ha ido X» y el alumno se lo devuelve con un encargo sin pista. Acierto: +20 energía y concepto recordado. Fallo: pista y reintento sin coste. En Probado hacen falta 2 aciertos seguidos para pasar a e=3; un fallo baja un estado (mín. 1).

**Preguntar.** Botones de tema más buscador por palabras clave, tolerante a faltas. Respuestas ≤2 frases más «Ver más». Si no sabe: «Eso lo sabe tu profe» y botón para escribir a Alberto (enlace a Mensajes de Moodle que ya usa `../asistente.js`). En los retos solo da pistas, nunca la solución. Las fechas reutilizan la lógica de `../calendario.js`.

**Dormir y ficha de turno.** Dualito dice «Sin tu ficha, nadie me enciende» y muestra la ficha con botón copiar. Formato `ID4-EST5-SUF-COLA`, alfabeto de 31 caracteres `23456789ABCDEFGHJKMNPQRSTUVWXYZ`:
- ID4: hash del nombre completo normalizado + `SAL_CLASE`.
- EST5: estados 0–3 de los 12 conceptos, 2 bits cada uno, en base 31.
- SUF: 4 letras minúsculas de `DUALITO_SUFIJOS.tabla[tramo][i]`. El tramo depende de cuántos conceptos están en e=3. `i` depende de ID4, semana ISO y franja de 3 h.
- COLA: 2 caracteres de checksum con `SAL_CLASE`.

**Despertar sin fricción.** Si el dispositivo recuerda al alumno (localStorage): «¿Eres Marta? [Sí] [No soy yo]» y un toque. En dispositivo nuevo o «No soy yo», pide ficha y nombre; solo se usan ID4+EST5 y COLA para validar, SUF se ignora. Sin ficha, Dualito despierta «con poca memoria» y nunca bloquea la clase. Al despertar pregunta qué hicieron la última vez, con 3 opciones (no se puede fallar).

**Nota en Educa Madrid.** Cuestionario Moodle XML con una pregunta `shortanswer` (`usecase 0`) y ~90 respuestas aceptadas `*-SUF-*`, repartidas en 6 tramos (0, 25, 50, 75, 90, 100 %), más ~3 sufijos señuelo al 0 %. El alumno pega la ficha y Moodle puntúa por el sufijo.

**Límites honestos de seguridad:** es disuasión, no seguridad. La tabla de sufijos es visible en el código. La nota la revisa el docente. No presentarlo como antifraude ante familias o dirección.

## 5. Arquitectura y APIs

| Archivo | Qué es |
|---|---|
| `index.html`, `dualito.css`, `dualito.js` | UI + flujos |
| `robot.js`, `robot.css` | Dualito en 3D (compilado desde `tools/robot3d/`) |
| `estado.js` | Estado, energía, estados de concepto, ficha, guardado |
| `sufijos-tabla.js` | Tabla de sufijos (generada por `tools/`) |
| `data/contenido-basica.js`, `-medio.js`, `-superior.js` | Conceptos y encargos por nivel |
| `data/conocimiento.js`, `preguntar.js`, `frases.js` | Preguntar, frases del día, fechas |
| `tools/` | Generador XML de Moodle + instrucciones |
| `tests/` | Pruebas en node |
| `DOCUMENTO.md` | Este documento |

**`window.DualitoEstado`:** `init({nivel,nombre,data})`, `S.energiaSeg()`, `S.recuerda()`, `S.siguienteAprender()`, `S.responde()`, `S.marcaVisto()`, `S.gasta()/recarga()`, `S.olvidados()`, `S.siguienteAyudar()`, `S.ayuda()`, `S.opciones()`, `S.situacion()`, `S.dormir()`, `S.fichaActual()`, `S.semilla()`, `DualitoEstado.despertarFicha(ficha,nombre,nivel)`, `DualitoEstado.olvidar()`. Guardado en `localStorage` clave `dualito-v1-<nivel>`.

**`window.DualitoRobot`:** `mount(el,{nivel,tam})`; `r.estado('neutro'|'feliz'|'curioso'|'pensando'|'cansado'|'dormido'|'olvido'|'despierta'|'guino'|'habla')`; `r.energia(0..4)`; `r.video(src)` opcional, con SVG como respaldo.

**`window.DualitoPreguntar`:** `temas()`, `buscar(texto)`, `fechas(nivel,hoy)`, `sinRespuesta(texto)`. **`window.DualitoFrases`:** `saludo(...)` y listas `dormir`, `despertar`, `olvido`, `ayuda`, `fallo`, `acierto`, `tope`.

**Generación:** `tools/generar.py` lee `tools/sufijos.json` y produce `sufijos-tabla.js` y `tools/cuestionario-dualito.xml`. Sufijos únicos, pronunciables, 4 letras, ninguno subcadena de otro.

**Reglas de calidad:** sin `eval`; sin `innerHTML` con datos del usuario (usar `textContent`); `localStorage` siempre en try/catch, con aviso «Tu partida no se guardará: copia tu ficha»; sin URLs externas salvo Mensajes de Moodle; probar a 320×300, 480×300, 800×300 y 360×640.

## 6. Contenido por nivel

Cada nivel: mínimo 12 conceptos (de fácil a difícil) y 16 encargos (2 por concepto en los 8 primeros, ≥1 en el resto). Sin UT concretas. Contrato de datos en el SPEC. Límites: situación ≤20 palabras (básica ≤15); opciones ≤10 (básica ≤8); porque ≤15; pista ≤10. Nunca mostrar la conducta incorrecta como correcta: el error solo aparece como propuesta tachada de Dualito.

**Básica: operaciones auxiliares de almacenaje.**
- Sin cálculos ni carretilla elevadora.
- FIFO sí; FEFO no.
- Etiqueta de almacén = nombre + código, **sin precio**.
- Usar «cerrar bulto», no «cerrar caja».

**Medio: dinamización del punto de venta.**
- Tiendas ficticias; sin porcentajes de IVA; sin precios concretos de marcas reales.
- Sin dogmas (p. ej. «la derecha siempre es caliente»).
- Datos normativos **a verificar** antes de publicar: desistimiento de 14 días solo en venta a distancia; garantía legal de 3 años; precio anterior de 30 días en rebajas. Ante duda, no incluir.

**Superior: logística de aprovisionamiento.**
- **Punto de pedido ≠ stock de seguridad**: «disparador» = punto de pedido; «colchón» = stock de seguridad.
- Incoterms 2020; FOB/CIF solo marítimo; DAP, DPU.
- Sin cálculos que obliguen a operar; si hay números, opciones ya calculadas.
- `chips` opcionales para justificar criterio (Plazo, Cobertura, Urgencia).

## 7. Qué falta por hacer

- Vídeos/clips reales de Dualito para cada estado de ojos (hoy solo SVG; `r.video()` ya admite mp4 opcional).
- Validación del contenido por un profesional de tienda/almacén.
- Prueba piloto con un grupo pequeño.
- Visto bueno de dirección/DPD y de las familias.
- Comprobar los iframes en Educa Madrid con cuenta de alumno.
- Marca registrada «Dualito» en OEPM/EUIPO.
- Quitar el logo de Apple de imágenes antiguas del portátil.
- Decidir el color definitivo del visor y el nombre definitivo.

## 8. Probar y publicar

**Rama aparte.** GitHub Pages sigue apuntando a `main`; nada de esta rama es público hasta fusionar.

**Ver la rama, dos opciones:**
1. Cambiar temporalmente la fuente de Pages a `dualito-by-agents-23dic` (y devolverla a `main` después).
2. Local: desde la raíz del repo, `python3 -m http.server` y abrir `http://localhost:8000/dualito/index.html?nivel=medio&n=Marta` (cambiar `nivel` a `basica` o `superior`). Hace falta servir la raíz, no solo `dualito/`, porque se usan fuentes de `../img/`.

**Iframe de Moodle:**
```html
<iframe src=".../dualito/?nivel=medio&n={firstname}" style="display:block;width:100%;height:300px;border:0" scrolling="no"></iframe>
```
`n` es el nombre de pila que pasa Moodle y puede faltar.

**Tests:** `tests/` (node). **Cuestionario:** ejecutar `tools/generar.py` y subir `tools/cuestionario-dualito.xml` a Moodle.

## 9. Backlog priorizado

**P1 (antes de enseñar a nadie)**
- Confirmar color de visor y nombre.
- Verificar los datos normativos de medio.
- Revisión por profesional de tienda/almacén de los tres contenidos.
- Probar iframe en Educa Madrid con cuenta de alumno.
- Revisar a 320×300 y 360×640 y comprobar accesibilidad (contraste, tamaño de botones, reduced-motion).

**P2 (piloto)**
- Prueba piloto con grupo pequeño; recoger si el alumno «siente que sabe más».
- Visto bueno de dirección/DPD y familias.
- Importar el XML en Moodle y probar el flujo de ficha → nota de extremo a extremo.
- Quitar el logo de Apple de imágenes antiguas.

**P3 (después)**
- Vídeos/clips por estado de ojos.
- Registro de marca OEPM/EUIPO.
- Ajuste de tramos y porcentajes tras el piloto.
- Ampliar contenido por encima del mínimo.

## 10. Riesgos

- **Tono:** cualquier frase que suene a reproche, tristeza o culpa rompe el canon. Revisar todas las listas de `DualitoFrases`.
- **Contenido erróneo o normativo desactualizado**, sobre todo en medio y superior: riesgo de enseñar algo falso. Mitigación: validación profesional y fechas de `caduca/revisado` en `conocimiento.js`.
- **Seguridad de la nota:** la tabla de sufijos es visible; un alumno técnico puede fabricar una ficha. La nota es orientativa y la revisa el docente.
- **Dependencia de localStorage:** puede fallar en iframes o navegadores restrictivos; sin él solo queda la ficha manual.
- **Iframe en Educa Madrid:** posibles restricciones aún sin comprobar.
- **Privacidad:** se maneja nombre de pila y nombre completo para la ficha; sin envío a servidor. Aclararlo a DPD y familias.
- **Marca e imagen:** «Dualito» sin registrar; imágenes antiguas con logo de Apple.
- **Alumnado TEA/FP Básica:** cualquier cambio de posiciones, animaciones o lenguaje figurado puede perjudicar. Mantener literalidad y posiciones fijas.
- **Deriva de alcance:** no reintroducir monedas, rachas, rankings, «Repasar», 8 botones o SCORM.

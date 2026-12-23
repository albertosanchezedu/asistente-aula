# Informe de producto · Dualito v1 (nivel medio, app real, Chromium headless)

Capturas: `tests/capturas/test-producto-*.png`. 800×300 y 360×640, fechas 23-dic a 2-mar, racha de 11 días. El alumno simulado acierta siempre.

## 1) Primer minuto
**Engancha poco.** Al abrir hay una burbuja («Navidad. Cuento cajas, no regalos.», sin usar `n=Sara`) y un único botón, «Tengo mi ficha», irrelevante para quien llega por primera vez. Nadie dice qué hacer ni que «tú sabes más que yo».

«Me necesita» **sí se entiende cuando llega**: al octavo paso (~3-4 min) «Me quedo sin memoria. ¿Me ayudas?», punto en Ayudar y «Se me ha ido «Escaparate»». Pero llega tarde, y quien falla mucho agota el tope de 12 pasos sin verlo.

## 2) Motivo para volver mañana
**Débil.** Sin culpa, pero sin continuidad: al volver no hay «la última vez…» ni «me faltan N». Solo cambian saludo y frase del panel. Las fechas sí cambian (vacaciones, evaluaciones 4 y 8 mar, FFE), pero el 12-ene dice «No veo fechas en los próximos 15 días».

En 11 días, «Rebajas» salió 7 veces; el mismo encargo de Ayudar («Renovarlo con regularidad…») 6 veces; el contenido avanza ~1 concepto/día porque Ayudar consume el turno.

## 3) ¿Compañero adulto o cuestionario?
**Cuestionario con robot amable.** El tono adulto y la ironía contenida funcionan, y el diseño es limpio. Pero el flujo es burbuja → 2 botones → «Seguir». Dualito no cita nada del alumno (libreta, nombre, lo anterior). Es SVG sin vida propia y el panel lateral repite un texto fijo.

## 4) Cinco huecos graves
1. Inicio sin propuesta ni nombre: el único botón es el equivocado.
2. Sin recap ni pendientes al volver.
3. El gancho tarda minutos y depende de acertar.
4. Repetición: saludos, temporada y encargo de Ayudar.
5. Progreso invisible: «Mi libreta» solo aparece tras «Seguir».

## 5) Mejoras (≤20 min)
1. `dualito.js` → `ofreceFicha`: botones `[Empezar] [Tengo mi ficha (sec)]` y antes una burbuja «Hoy me ayudas tú. Yo olvido cosas.» (sin vídeo).
2. `dualito.js` → `inicio()`: tras el saludo, si hay libreta u `olvidados()`, decir «Última vez: {título}» o «Me faltan N conceptos» con botones Aprender/Ayudar (sin vídeo).
3. `frases.js` → `saludo()`: cambiar `r < 4` por `r < 2` y añadir 4 frases a `TEMP.rebajas`/`navidad` (sin vídeo).
4. `estado.js` → `siguienteAyudar`: `es[(hoy()+i) % es.length]` en vez de `es[es.length-1]` (sin vídeo).
5. `dualito.js` → tema «fechas»: si no hay en 15 días, mostrar la siguiente («Lo siguiente: …») (sin vídeo). **Con vídeo del docente:** clip `guino` vía `r.video()` en la primera apertura.

## 6) Sorpresas visuales éticas
1. **Accesorio por fecha:** gorro (Navidad), corona de papel (5-ene), etiqueta colgante (rebajas); SVG fijo en `robot.css`.
2. **Luz de turno:** ojos y panel más tenues de noche, con rótulo «turno de noche». Sin azar ni animación.
3. **Sello en la libreta:** al completar 3/6/12 conceptos, la hoja lleva sello con fecha. Hito conocido, sin sorteo.

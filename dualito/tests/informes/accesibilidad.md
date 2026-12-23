# Auditoría accesibilidad · Dualito v1

Método: Playwright/Chromium, axe-core 4.x, contraste calculado por píxel (captura con texto transparente), 3 niveles, 800×300, 480×300, 320×300, 360×640. Capturas: `tests/capturas/test-a11y-*.png`.

## Correcto
- Tamaño táctil mínimo 48×48 en todos los tamaños.
- `prefers-reduced-motion`: 0 animaciones/transiciones activas. Sin reduced-motion no hay parpadeos (solo flotación de 1 px y pulso lento).
- Sin audio, sin cuentas atrás (Respirar: 3 ciclos con Salir/Esc), sin rojo de error.
- Energía = segmentos llenos/vacíos + `aria-label` + ojos, no solo color.
- Foco visible (3 px oscuro + halo blanco), sin trampas (Tab sale; Esc cierra hoja y respiración).
- axe: 0 violaciones salvo landmark/h1. Texto ≥4,5:1 en los 3 niveles, salvo el fallo 4.

## Fallos

1. **BLOQUEA** · 1.4.4 / 1.4.10 · Zoom 200 % con iframe de 300 px (viewport 150 px): la zona de chat mide 0 px. Solo se ven cabecera y botones, así que mensajes y opciones desaparecen (`z200-800-encargo.png`).
   Arreglo (verificado, deja 69 px de chat): `@media (max-height:200px){.alb{display:none}.chat{grid-template-rows:minmax(0,1fr)}}`

2. **BLOQUEA** (teclado) · 2.4.3 · Al pulsar Aprender, Ayudar, Preguntar o Dormir el foco se queda en el botón. Las opciones nuevas están antes en el DOM, así que solo se alcanzan con Shift+Tab, y nada lo indica. En `elige()`, `foco` se calcula pero no se usa.
   Arreglo: tras `pon(li)` añadir `if (foco) foco.focus({preventScroll:true});`

3. **MOLESTA** · 2.4.3 · El foco se pierde (`activeElement=body`) al activar una opción, porque se elimina el botón. También al salir de Respirar con Esc, porque `focoResp` ya no existe.
   Arreglo: `<div class="vp" id="vp" tabindex="-1">` y llamar a `vp.focus()` al quitar `li`. En `cerrarResp`: `(focoResp&&doc.contains(focoResp)?focoResp:pbs.preguntar).focus()`

4. **MOLESTA** · 1.4.3 · El nombre «Dualito» (20 px/800, blanco) tiene contraste 2,55:1 en básica y 2,98:1 en medio. La batería queda a 2,6–2,9:1 del panel (1.4.11).
   Arreglo (verificado: 4,9 / 5,6): en `.alb{background:…}` insertar `linear-gradient(#0000004d,#0000004d),` antes del degradado de nivel.

5. **MOLESTA** · 1.4.4 · Con texto ×2 (800×300 y 480×300) las etiquetas del pie se cortan («Apr…», «Pre…»), `.frase` se recorta y el panel desborda.
   Arreglo: `.pb span{white-space:normal;overflow:visible;text-overflow:clip}.frase{-webkit-line-clamp:unset}`

6. **MOLESTA** · 1.4.11 · Los inputs (Buscar, nombre) tienen borde `#1c1c1f40`, de 1,68:1.
   Arreglo: `form.busca input,.hcuerpo input,.campo{border-color:#767680}`

7. **MOLESTA** · 1.1.1 / 1.3.1 / 1.4.1 · Para el lector, la solución errónea `<s>` y la correcta `.sugiere` («→» por CSS) no se distinguen. «Mira la respuesta marcada» no se puede cumplir sin ver.
   Arreglo: `<s>` precedido de `<span class="sr">Descartado: </span>`, con `.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}`. En la correcta: `b.setAttribute("aria-description","Respuesta marcada")`

8. **DETALLE** · 4.1.3 · `aria-live` en el `<ol>` anuncia también las listas de botones y el formulario (6 botones en Preguntar) y el eco del alumno. Las burbujas nuevas sí se anuncian sin repetir lo anterior.
   Arreglo (junto con el 2): `li.setAttribute("aria-live","off")` en los `.opc-li`.

9. **DETALLE** · 1.1.1 · Los emojis `.ic` («⏱️», «👋») se leen en voz alta.
   Arreglo: `aria-hidden="true"` en `.ic`.

10. **DETALLE** · 2.1.2 / 4.1.2 · El scroller `.vp` es focusable, sin nombre y alcanzable bajo la hoja abierta.
    Arreglo: `role="region" aria-label="Conversación"` y `vp.inert` en `abreHoja`.

11. **DETALLE** · TEA · El medio acaba en rojo teja `--p3:#c9473a`. Arreglo: `--p3:#a8480f`.

12. **DETALLE** · 2.2.2 · `.pb.pide` pulsa sin fin. Arreglo: `animation-iteration-count:3`. Además, las etiquetas de 11 px en MAYÚSCULAS (`.et`, `.lb`, `.vu`) dificultan la lectura con dislexia: `text-transform:none;font-size:12.5px`.

13. **DETALLE** · Lenguaje TEA (contenido, `frases.js`) · Hay frases figuradas: «Mucho pedido, poco hueco», «Ni arriba ni abajo», «Sin tu ficha, nadie me enciende», «La ficha es la llave», «Un turno más y me apago», «Se me ha ido X». Además `azar()` y el saludo por día u hora cambian la frase de la misma situación (no es constante).
    Arreglo: una frase fija y literal por situación («Falta el concepto X. ¿Me lo recuerdas?»).

14. **DETALLE** · `?rapido=1` omite el `focus()` del campo nombre de Dormir (línea 522), así que conviene probarlo sin `rapido`. No hay `<h1>` ni `<main>` (irrelevante dentro del iframe de Moodle).

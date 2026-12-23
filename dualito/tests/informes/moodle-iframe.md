# Dualito en Moodle (iframe) · informe

Pruebas: Chromium headless, `tests/moodle-sim2.html`, iframe de 300 px a 360, 768 y 1200 px. Sin errores de consola ni 404.

## Correcto
- **Scroll**: ninguno en el iframe, en las 4 acciones y los 3 anchos (`scrollHeight` 300, sin desborde horizontal).
- **Enlace a Mensajes**: `target="_top"`, igual que `../asistente.js`. Navega la ventana principal.
- **localStorage**: funciona en iframe y persiste. Bloqueado: sin excepciones, funciona en memoria y avisa «Tu partida no se guardará: copia tu ficha».
- **Portapapeles** (iframe de otro origen, sin `allow`): cae a `execCommand` y marca «Copiada». Si también falla, muestra «Selecciónala y copia» y selecciona la ficha (`user-select:all`).
- **XML**: ambos bien formados. Fracciones 0, 25, 50, 75, 90, 100, todas permitidas. 93 respuestas por pregunta, en orden ascendente. Sufijos únicos, ninguno subcadena de otro, distancia mínima 2.
- **Corrector simulado**: 20 fichas de estados 0–12. Todas casan con un único patrón y con el % de su tramo. Con un carácter cambiado en SUF, ninguna puntúa.
- **Ficha**: 18 caracteres, una línea a 360 px. El alfabeto excluye 0, O, 1, I y L. SUF son sílabas en minúscula. Quedan 2/Z, 5/S, 8/B, 6/G y M/N, que solo molestan al despertar: la nota depende solo de SUF.
- **URLs externas**: solo Mensajes, duplicada en `dualito.js` y `preguntar.js`.

## Fallos
1. **MOLESTA** · Una ficha pegada con espacios, `_` o guion largo (autocorrector del móvil) da 0 % sin aviso.
   - Reproducir: simular `9599 CDUAH mezi SY`.
   - Arreglo: en `tools/generar.py`, enunciado «Copia y pega tu ficha; no la escribas. Lleva guiones (-)». En `tools/LEEME.md` §3, «0 % con ficha pegada: revisa los guiones».

2. **MOLESTA** · `cuestionario-dualito-3preguntas.xml` no da «3 envíos».
   - Las 3 preguntas van en un mismo intento y se promedian. Quien pega una sola vez saca 33 %.
   - Arreglo: en `LEEME.md` §1 y §6 y en el enunciado de `generar.py`, «pega la ficha en las tres». O quitar el fichero y usar varios intentos con un solo XML.

3. **DETALLE** · `_top` falla sin aviso si el iframe tiene `sandbox` sin `allow-top-navigation`.
   - Reproducir: `moodle-sim2.html?w=360&sandbox=allow-scripts allow-same-origin`.
   - Arreglo: documentar «sin sandbox» en `LEEME.md`.

4. **DETALLE** · Safari y Firefox pueden particionar o borrar `localStorage` en un iframe de otro sitio. No probado. El respaldo funciona, pero puede faltar «¿Eres Marta?».
   - Arreglo: una frase en `LEEME.md`, «guarda la ficha».

5. **DETALLE** · Sin `allow="clipboard-write"`, Chromium registra «Permissions policy violation» (sin efecto). Tras un copiado fallido, tocar la ficha ya seleccionada la deselecciona.
   - Arreglo: añadir `allow="clipboard-write"` al iframe en `DOCUMENTO.md` y `LEEME.md`.

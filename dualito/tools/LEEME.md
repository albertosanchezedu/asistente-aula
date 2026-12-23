# Dualito · Nota en Moodle (guía de 1 página)

Dualito entrega al alumno una **ficha de turno** (ejemplo: `K7M2-9XQ4B-dita-R3`). La parte de 4 letras minúsculas (`dita`) cambia según cuánto ha aprendido. Moodle la reconoce y pone la nota. No necesitas programar nada.

## 1. Importar las preguntas en Moodle
1. Entra en tu curso → **Banco de preguntas** → **Importar**.
2. Formato: **Formato Moodle XML**. Elige el archivo `tools/cuestionario-dualito.xml` y pulsa **Importar**.
3. Verás una pregunta: «Ficha de turno Dualito».
(Si quieres permitir 3 envíos, importa `cuestionario-dualito-3preguntas.xml`: trae 3 preguntas iguales, una por envío.)

## 2. Crear el cuestionario con intentos limitados
1. **Añadir actividad → Cuestionario**. Ponle nombre (por ejemplo «Ficha de turno»).
2. En **Calificación**: intentos permitidos = **1** (o los que quieras); método de calificación = **Calificación más alta**.
3. En **Comportamiento de las preguntas**: «Realimentación diferida» (el alumno no ve qué sufijo vale más).
4. En **Opciones de revisión**: desmarca todo para «Durante el intento» y «Después», así no ven las respuestas.
5. Guarda. En «Editar cuestionario» → **Añadir → del banco de preguntas** → elige la pregunta.

## 3. Cómo leer el informe
Cuestionario → **Resultados → Respuestas**. Verás la ficha que pegó cada alumno y su nota:
- **100 %** = lo ha aprendido casi todo; **0 %** = ficha vacía o falsa.
- Una nota de **0 %** con ficha pegada puede ser un error de copia: míralo antes de dar el cero.
- Si ves una ficha que no parece de ese alumno, compara su nombre con el código (la primera parte, 4 caracteres, depende del nombre).

## 4. Qué es y qué NO es seguro
- **Es** una ayuda para que el alumno no se invente la nota: tiene que usar Dualito de verdad.
- **No es** seguridad real. La tabla de sufijos está visible en el código de la página: un alumno muy decidido podría encontrarla. Es **disuasión**, no un candado.
- Por eso, **la nota final la revisas tú**. Si algo no cuadra, mira el informe y habla con el alumno.

## 5. Cambiar la clave de la clase (`salClase`) y regenerar
La `salClase` es una cadena de 12 caracteres que mezcla las fichas. Cámbiala cada curso, así las fichas del año pasado no valen.
1. Abre `tools/sufijos.json` con el Bloc de notas.
2. Cambia el valor de `"salClase"` por otras 12 letras o cifras (sin espacios).
3. En una terminal, dentro de la carpeta `dualito`, escribe: `python3 tools/generar.py`
4. Se actualizan `sufijos-tabla.js` y los XML. **Vuelve a subir los archivos a la web y reimporta el XML en Moodle** (borra antes la pregunta antigua si no quieres duplicados).
Para generar sufijos totalmente nuevos: `python3 tools/generar.py --nuevos --semilla 7 --sal`.

## 6. Si Educa Madrid limita las respuestas por pregunta
Si Moodle no deja guardar tantas respuestas aceptadas (93) en una sola pregunta:
1. Prueba primero `cuestionario-dualito-3preguntas.xml`: son 3 preguntas iguales (no reduce el número de respuestas por pregunta, solo permite 3 envíos).
2. Si el límite persiste, hay que **dividir en 3 preguntas con los tramos repartidos** (0 % y 25 % en una, 50 % y 75 % en otra, 90 % y 100 % en la tercera). Pide ese ajuste del generador y avisa de que cada pregunta puntúa solo con los sufijos de sus tramos; el alumno pega la misma ficha en las tres y la nota es la mayor.

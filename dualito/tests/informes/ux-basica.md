# UX Dualito, básica (360×640 y 800×300)

Capturas: `tests/capturas/test-basica-*.png`. Sin errores de consola, botones ≥48 px.
¿Se entiende en <10 s? A medias: Aprender destaca, pero nada lo dice. ¿Examen? Sí (nº 3). ¿Infantil? Poco (emoji 👋).

1. **MOLESTA. Primera pantalla.** «Navidad, Marta. Mucho pedido, poco hueco.» y un botón grande «Tengo mi ficha», que un alumno nuevo no tiene. A 800×300 cabe una sola burbuja. Arreglo (`dualito.js`, `frases.js`): «Hola, Marta. Pulsa Aprender.» y «Tengo mi ficha» como enlace pequeño.
2. **MOLESTA. Preguntas repetidas.** Tras acertar «Entra un cliente…» sale el mismo encargo 2 veces más, con la respuesta en la tarjeta de arriba. Parece un bucle: más de 6 toques por concepto. Arreglo (`estado.js`, `siguienteAprender`): no repetir encargo en la sesión; usar el 2.º y avanzar de concepto.
3. **MOLESTA. Suena a examen.** La tarjeta lleva «CORRECTA». Hay tres fallos distintos: «Casi, mira la pista otra vez», «Casi, mira la respuesta marcada», «Casi. Mira con calma la correcta» (sermón). Arreglo (`dualito.js`, `frases.js`): etiqueta «Así se hace» y una sola frase, «Prueba la otra. Está marcada.».
4. **DETALLE. Error tachado.** «Yo haría: ~~Esperar callado…~~» va en gris, tachado y pequeño, y cuesta leerlo despacio. Arreglo (`dualito.css`): sin tachado, «Dualito dice:» con más contraste.
5. **MOLESTA. Ayudar y mezcla de pantallas.** Sin olvidos responde «No se me ha ido nada. Mi memoria está completa.» y no ofrece nada más. El chat acumula mensajes viejos bajo los nuevos,. Arreglo (`dualito.js`): separador «— Ayudar —» o limpiar al cambiar de botón. Frase: «Hoy no hace falta. Sigue con Aprender.».
6. **MOLESTA. Dormir.** Pide «nombre y apellidos» aunque la URL trae «Marta». La ficha `N4RS-22222-zufa-7A` son 18 caracteres y «22222» parece un fallo. Al despertar dice «Sin tu ficha, nadie me enciende» y luego «Turno nuevo. Arranco con calma.», que suena a amenaza y se contradice. Arreglo (`dualito.js`, `frases.js`): no pedir apellidos si ya hay nombre, «Guarda esto para volver.» y partir la ficha en bloques.
7. **DETALLE. Cabecera.** «Programa con guion. Sin IA, sin trucos.» queda fija en 2 líneas y es jerga. La batería son 4 píldoras blancas sin etiqueta. Arreglo (`index.html`, `dualito.css`): mover el texto a «Preguntar» y rellenar la batería con «Energía».
8. **DETALLE. Preguntar.** «Cómo se hace algo» apila 6 botones largos («Despertar a Dualito y la ficha de turno») y deja el menú duplicado debajo. El placeholder «Buscar: examen, albarán…» se corta. Arreglo (`data/conocimiento.js`): máximo 4 opciones de ≤4 palabras.
9. **DETALLE. Respirar y libreta.** Respirar muestra «Aguanta. 1, 2, 3, 4» con círculo pequeño; revisar que empiece por «Coge aire». Tras cada acierto hay que elegir entre «Seguir» y «Mi libreta»: dejar «Seguir» grande y la libreta como enlace.

## Las 3 cosas que más cambiarían la experiencia
1. No repetir encargos y acortar el ciclo (nº 2).
2. Primer mensaje con una orden clara, sin «Tengo mi ficha» (nº 1).
3. Un solo mensaje de fallo sin «CORRECTA», y Dormir sin apellidos ni amenaza (nº 3 y 6).

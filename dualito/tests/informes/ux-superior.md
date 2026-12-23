# UX superior (22 años, autónomo, escéptico)
Playwright 1000×300 y 360×640; capturas `tests/capturas/test-superior-*.png`.

**Veredicto.** Sobrio (azul, robot discreto), tono nada condescendiente, contenido correcto (Incoterms 2020, DPU/DAT, FOB/CIF marítimo). Falla la mecánica. El tachado se entiende: Dualito propone algo erróneo.

## Problemas
1. **MOLESTA (casi BLOQUEA). Se acierta sin saber.** En 24 encargos, la correcta es la opción más larga en 21 y va primera en 16. *Arreglo:* en `data/contenido-superior.js` igualar longitudes; en `estado.js` (`opciones`) limitar la 1.ª posición a un tercio.
2. **MOLESTA. Mismo encargo 2–3 veces seguidas.** «Plazo de entrega» sale 2 veces y «cliente quiere pienso» 3. Con `&fecha=` solo cambia el producto, nunca las cifras. Parece un bucle. *Arreglo:* 3.er encargo por concepto y `vars` numéricas (4/6/9 días) con opciones recalculadas.
3. **MOLESTA. «Propone y yo decido» no se cree.** Lo de Dualito sale siempre tachado, así que nunca juzgo su propuesta; al acertar desaparece sin explicar por qué fallaba. *Arreglo:* en `encargo()` de `dualito.js`, una de cada cuatro propuestas correcta, y dejar «Descartada: …» una línea tras acertar.
4. **MOLESTA. Chips «Criterio (opcional)» sin efecto.** No confirman, no se guardan, no dicen si el criterio era bueno; «Precio» no pega. *Arreglo:* confirmar «Criterio: Plazo ✓» y guardarlo en la libreta, o quitarlos.
5. **MOLESTA. Fábula del olvido.** A los ~9 pasos (energía 100→32): «Me quedo sin memoria. ¿Me ayudas?», y lo aprendido hace 5 minutos «se le ha ido». Es gamificación para un adulto. *Arreglo:* en `estado.js` subir el umbral y presentar Ayudar como «repaso».
6. **MOLESTA. Poco útil para el examen.** «Qué entra» responde que no lo sabe. La libreta guarda solo la correcta, sin «porque». No hay lista de conceptos. *Arreglo:* libreta «concepto: correcta. Porque…» y botón «Todos los conceptos».
7. **DETALLE. Primer minuto.** «Tengo mi ficha» sin explicar; «Sin IA, sin trucos» choca con el olvido simulado. *Arreglo:* `ofreceFicha`: «¿Vuelves de otro turno?»; cambiar el rótulo de `index.html`.
8. **DETALLE. Ficha.** «Guárdala como guardas lo que te importa» suena a pósit y no dice para qué sirve. *Arreglo:* «Código para recuperar tu progreso en otro equipo.»
9. **DETALLE. Estética.** Emoji ⏱️ y 🎄 de juguete; el buscador sugiere «albarán, caja» (nivel básico); tras «Ver más» el texto queda bajo «Otra consulta»; «La funda… Dejarlo» (género). *Arreglo:* quitar `icono` en superior, placeholder «incoterms, stock, examen», botón al final, tokenizar `error`.
10. **DETALLE. Retos.** «solución del reto» da pista sin avisar. *Arreglo:* «La solución no la doy; te dejo una pista.»

## Las 3 mejoras de mayor impacto
1. Quitar el sesgo de longitud y posición de las opciones (1).
2. Más encargos por concepto y variación numérica (2).
3. Que el alumno decida de verdad (3) y reducir la fábula del olvido (5).

# UX Dualito · Grado Medio (móvil 390 px, iframe 300 px)
Playwright con `tests/moodle-sim.html`. Capturas: `tests/capturas/test-medio-*.png`.

**¿Útil en 60 s?** A medias. En 2 s llego al primer concepto y cada toque responde. Pero «¿cuándo es el examen?» no se resuelve.
**Me haría cerrar:** no ver la pregunta junto a las opciones y el «pregunta a tu profe».
**Cabe sin scroll en 300 px:** el chat mide 154 px (51 %): una burbuja corta y 1–2 botones. Un encargo ocupa ~235 px; el menú de Preguntar, ~327 px.

## Problemas
1. **BLOQUEA · «cuándo es el examen» no responde.** Dice «Eso lo sabe tu profe. Mira Fechas importantes», y Fechas solo muestra vacaciones hasta el 10 de enero. Arreglo: `data/conocimiento.js` (x02) y `preguntar.js`: la respuesta corta debe dar la fecha del examen más próximo o «No hay exámenes en 15 días».
2. **BLOQUEA · Encargo ilegible.** Con las opciones en pantalla, el enunciado («Modas Lola… Yo haría…») queda arriba, fuera de vista (04, 09). Arreglo: `dualito.css`, en `@media (max-height:340px)` reducir `.alb` a una banda de ~40 px; en `dualito.js` `elige()`, hacer scroll al inicio de la burbuja `.enc` y no al final.
3. **MOLESTA · «cuanto cuesta el bocata» sugiere «Punto de pedido» o «Cómo veo mis notas».** Arreglo: `preguntar.js` `buscar`: exigir una clave de 4 o más letras; si no, «Eso lo sabe tu profe».
4. **MOLESTA · Dormir pide nombre y apellidos escribiendo,** aunque Moodle ya manda `n=Hugo`. El teclado se come el iframe. Arreglo: `dualito.js` `dormir()`: botón «Usar “Hugo”» y pedir apellidos solo si faltan.
5. **MOLESTA · Primera pantalla confusa.** El único botón del chat es «Tengo mi ficha», y soy nuevo (02). Arreglo: `dualito.js` `ofreceFicha`: no mostrarlo si no hay ficha previa; ponerlo dentro de Dormir.
6. **MOLESTA · Preguntar esconde los temas.** «Fechas importantes» y «Examen» quedan por encima de la vista (12). Arreglo: buscador arriba y 3 chips.
7. **MOLESTA · Ayudar tarda en servir.** Tarda ~20 toques; antes dice «No se me ha ido nada». Arreglo: `estado.js`: umbral de olvido 60 en vez de 40.
8. **DETALLE · «Aprender» duplicado** en chat y pie tras Ayudar (09). Arreglo: dejar solo «Mi libreta».
9. **DETALLE · «Despierto con la memoria justa»** sale con una ficha válida de un concepto y suena a fallo. Arreglo: `frases.js`, texto neutro.

**Funciona:** «que es el facing», la falta «escaparte», «Casi, mira…», botones de 48 px, ficha y despertar.

## 3 mejoras de mayor impacto
1. Examen con fecha real o «no hay exámenes en 15 días» (1).
2. Ganar altura: banda compacta del robot y enunciado visible junto a las opciones (2, 6).
3. Dormir sin teclado y sin «Tengo mi ficha» en la primera pantalla (4, 5).

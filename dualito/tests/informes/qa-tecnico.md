# QA técnico Dualito (estático, chromium headless)

Resumen: `estado.test.js` 21/21 y `preguntar.test.js` 21/21. Consola limpia en 5 tamaños (320x300 a 1000x300, 360x640). No hay XSS: los `innerHTML` (dualito.js:78, 96; robot.js:80) son plantillas fijas. No hay promesas sin catch, listeners duplicados ni timers acumulados. Datos de contenido sin errores. Botones ≥48 px. localStorage bloqueado (getter o Storage.prototype lanzando): funciona y avisa. 200 pasos de Aprender: energía mín. 15, olvidados ≤3, sin bucle; acaba en «no quedan encargos». Recarga a mitad de encargo: el estado persiste. Fichas manipuladas (carácter cambiado, otro nombre, vacía, `<script>`): rechazadas.

**BLOQUEA: ninguno.**

## MOLESTA

1. **Fallar y luego acertar no avanza; repite el mismo encargo y gasta tope.**
Pasos: Aprender, elegir una opción mala y después la buena, Seguir. Sale el mismo encargo. Fallando siempre al primer intento: 12 pasos (tope) y b01 sigue en e=1.
Causa: dualito.js ~288-291 solo llama a `S.responde` en el primer intento; estado.js ~249 elige `es[s.ok % n]`.
Parche: en el fallo (estado.js ~296) `c.n=(c.n|0)+1;` y en 249 `es[(s.ok+(s.n|0))%es.length]`.

2. **Borrado silencioso de todos los niveles si `?n=` no coincide con el alias guardado.**
Pasos: jugar en `?nivel=basica&n=Marta`; abrir `?nivel=medio&n=Pedro`; volver a basica: progreso a 0.
Causa: dualito.js ~142 llama a `E.olvidar()`, que borra los 3 niveles (estado.js ~380).
Parche: preguntar «¿Eres X?» como en el caso sin `n`, o borrar solo `PREFIJO+nivel`.

3. **`?n={firstname}` sin sustituir** saluda «Navidad, firstname» y lo guarda como alias. También `null` y `undefined`. Al llegar el nombre real se dispara el fallo 2.
Causa: dualito.js:14.
Parche: `if(/^(firstname|null|undefined)$/i.test(nombreURL)) nombreURL="";`

4. **El filtro de nombre quita letras fuera de À-ÿ.** Łukasz→«ukasz», Ștefan→«tefan», Çağlar→«Çalar»; el árabe queda vacío (hereda el alias previo).
Causa: dualito.js:14.
Parche: lista negra en vez de lista blanca: `.replace(/[<>"&=\/\\{}%;()\d]/g,"")`.

5. **Despertar con ficha mala solo dice «Casi. Mírala otra vez.»** `E.despertarFicha` ya devuelve `motivo` (otro nombre, carácter inválido, longitud) y no se muestra.
Causa: dualito.js:104.
Parche: `di(g, r && r.motivo || "Casi. Mírala otra vez.");`

## DETALLE

6. **El robot nunca se ve «dormido»:** `di()` llama a `base()` (dualito.js:88) y lo pasa a neutro mientras se muestra la ficha. Parche: tras `robot("dormido")` (línea 65) poner `fijo="dormido";`.

7. **Con todo en e=3:** Aprender dice «Hoy no me quedan encargos» (dualito.js:236, falso: no habrá más). Ayudar dice «memoria completa» aunque la batería esté a 1/4, y la energía solo sube con Ayudar, así que se queda baja. Parche: texto «No me quedan encargos nuevos.»; en `paso`, si `!n && S.energia<40`, llamar a `S.recarga(20)`.

8. **Seguridad de la ficha:** COLA de 2 caracteres (1/961 de acierto al azar, estado.js:101) y sin nivel en ID/COLA, así que una ficha de medio se acepta en superior (estado.js:372). Parche: añadir `nivel` al hash de `colaDe`.

9. **Parámetros de depuración activos en producción** (`fecha`, `hora`, `rapido`, dualito.js:16-20). `fecha=2026-02-30` desborda a marzo. `fecha` permite saltarse el tope diario. Parche: ignorar salvo `location.hostname==="localhost"`.

10. **El tope diario (`dualito-v1-tope-<nivel>`) es del dispositivo, no del alumno,** y no se borra con «No soy yo» (dualito.js:192-199). Pedro hereda los pasos de Marta. Parche: incluir el alias en la clave.

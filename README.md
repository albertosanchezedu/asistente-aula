# Asistente del aula · Alberto Sánchez Cabanillas

Chat pequeño para la sección «Inicio» de Moodle. Alberto saluda al alumno por su nombre y le dice cosas distintas según la fecha, la hora y el nivel.

- Direcciones (vía albertoideando.com): `/asistente/basica`, `/asistente/medio`, `/asistente/superior`
- `mensajes.js` → todos los textos · `calendario.js` → fechas del curso (cambiar cada año) · `asistente.js` → lógica · `estilo.css` → diseño
- Para probar una fecha u hora: `?fecha=2026-12-14&hora=9`

## Código para Moodle (Texto y medios → Código fuente)
```html
<iframe src="https://albertoideando.com/asistente/medio?n={firstname}" title="Alberto · asistente del aula"
  style="display:block;width:100%;height:300px;border:0;overflow:hidden;background:transparent;" scrolling="no" loading="lazy"></iframe>
```

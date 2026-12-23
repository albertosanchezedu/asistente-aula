# Dualito en 3D (en vivo)
`robot.js` se genera desde aquí. Es un modelo 3D con brazos articulados que se dibuja en el navegador con three.js: no hay fotos de poses.

- `src.js`: el muñeco (brazos con hombro, codo y mano de largo fijo en `B`, estados y zoom en `E`, objetos, cristal, ojos).
- `modelo.py`: genera `modelo.json` (cuerpo con el hueco del visor, cristal, corazón) a partir de `dualito.py`.
- `goma.webp`: cómo recibe la luz el cuerpo (valores tomados de la foto de la oficina). Cambiar el color del cuerpo es cambiar esta imagen.

Compilar: `npm i three esbuild && npx esbuild src.js --bundle --minify --format=iife --loader:.webp=dataurl --target=es2019 --outfile=../../robot.js`

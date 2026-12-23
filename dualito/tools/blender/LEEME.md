# Dualito en Blender
Modelo hecho por código, calcado de la imagen aprobada (silueta 96 % coincidente). Requiere `pip install bpy scikit-image scipy opencv-python-headless pillow`.
1. `python3 dualito.py 600 18` → una imagen de prueba en `out/g4.png`.
2. Posturas con objetos: `python3 dualito.py 680 22 c` (caja), `p` (portátil sobre caja), `l` (libro), `h` (corazón). Los brazos son curvas en `POS`: hombro, codo, antebrazo y mano.
3. Giros y saludo: `python3 dualito.py 680 14 giros`.
4. `python3 hoja.py` → `img/dualito-poses.webp` y `img/dualito-poses.js`.
Si cambias una postura, borra antes su `cache_*.npz`.
Los ojos NO están en el render: se dibujan en vivo en `robot.js` (estados, parpadeo, mirada).
`visor.png` es la máscara del visor sacada con `trace.py`.

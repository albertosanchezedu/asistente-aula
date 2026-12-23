# Dualito en Blender
Modelo hecho por código, calcado de la imagen aprobada (silueta 96 % coincidente). Requiere `pip install bpy scikit-image scipy opencv-python-headless pillow`.
1. `python3 dualito.py 560 32` → `out/completo.png` (una imagen de prueba).
2. `python3 dualito.py 690 16 poses` → 17 giros (−24° a 24°) y 12 fotogramas de saludo, más `out/ojos.json`.
3. `python3 hoja.py` → `img/dualito-poses.webp` y `img/dualito-poses.js`, que es lo que carga la web.
Los ojos NO están en el render: se dibujan en vivo en `robot.js` (estados, parpadeo, mirada).
`visor.png` es la máscara del visor sacada con `trace.py`.

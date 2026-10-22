---
name: crear-jefe
description: Crea un jefe completo — modelo Mixamo, animaciones por rol, ficha de batalla, habilidades, voz, arena y cinemáticas de entrada y derrota. Úsala para «nuevo jefe», «elige modelo para el jefe X».
argument-hint: "<nombre del jefe>"
---

# Crear jefe

Responde en español. Jefe: $ARGUMENTS

Antes, lee la sección 3 de `lecciones-juegos/LECCIONES.md`.

1. **Concepto**: rol en la historia, mecánica distintiva, fases (cambio al 50 %), hasta 2 apoyos y su debilidad.
2. **Modelo**: primero busca si ya existe (en el proyecto y en `C:\DESARROLLOS\Juegos\Locura\locura-game\models\`). Si no, pídeselo al usuario:
   - 2–4 opciones concretas de Mixamo (puede mandar capturas para elegir);
   - qué descargar: `modelo.fbx` y un FBX por rol (espera, rugido, magia, embestida, ataque, lanzar, golpe, derrota, coraza…), con los nombres de animación exactos;
   - si trae un pack de animaciones (zip), elige tú los roles.
3. **Integración**: carpeta `assets/battle/models/<jefe>/`. Texturas con compresión y mipmaps. Rig y retarget con el helper del proyecto (`rig(folder, roles, height)`). Ficha en la tabla de jefes: vida, daño, velocidad, habilidades, arena y marca `provisional` si falta arte.
4. **Dificultad**: calíbrala contra una build realista del jugador, no contra un héroe desnudo. Debe obligar a mejorar sin ser injusta.
5. **Cinemáticas**: entrada y derrota con la skill `crear-cinematica`.
6. **Sonido**: voz por rol o criatura (skill `sonido`).
7. **Tests y ventana jugable** para que el usuario lo vea pelear. Después, commit con la skill `guardar`.

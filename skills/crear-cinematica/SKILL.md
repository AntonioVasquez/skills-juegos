---
name: crear-cinematica
description: Crea o mejora cinemáticas en el motor (planos, cámara, letterbox, puesta en escena, sonido, saltar). Úsala para escenas de historia, entradas y derrotas de jefes, aperturas y finales de acto.
argument-hint: "<momento o escena>"
---

# Crear cinemática

Responde en español. Escena: $ARGUMENTS

Antes, lee la sección 5 de `lecciones-juegos/LECCIONES.md`.

1. **Guion breve**: qué cuenta, quién aparece y en qué momento de la historia. Plantea 4–8 planos (encuadre, movimiento, acción, texto) y enséñalos al usuario si es una escena clave.
2. **Implementación**: usa el sistema de secuencias del proyecto (CinematicSequence / CinematicPlayer, sets por mapa, efectos con nombre); no la programes a mano plano a plano.
   - Arranque con contexto: nunca dejes al jugador solo; usa dobles de los aliados.
   - Puesta en escena: actores en un sitio libre y bien encuadrados, ocultar lo que tape cada plano, el jugador en un sitio válido al terminar.
   - Mundo en calma durante la escena (enemigos quietos, sin daño).
   - Textos con overlay o Label3D billboard.
   - Sonido por efecto, más bajo cuando hay texto; al saltar no deben quedar sonidos colgados.
   - Momentos de poder: el mismo instante desde varios ángulos.
3. **Tests**: añade o ajusta checks (se dispara, termina, se puede saltar, actores sin colisión y visibles) y ejecuta las suites de cinemáticas (skill `probar`).
4. **Ver**: ábrela en una ventana jugable o saca capturas para que el usuario la apruebe. Itera con su feedback.

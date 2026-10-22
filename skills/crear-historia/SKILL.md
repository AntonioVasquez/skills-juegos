---
name: crear-historia
description: Crea o amplía la historia del juego (actos, capítulos, personajes, diálogos y momentos cinemáticos) y la deja lista para implementar. Úsala para «crea la historia», «el capítulo X», «los diálogos de…».
argument-hint: "[tema, acto o capítulo]"
---

# Crear historia

Responde en español. Pedido: $ARGUMENTS

Antes, lee la sección 4 de `lecciones-juegos/LECCIONES.md`.

1. **Contexto**: lee lo que ya existe (`design/narrative/`, brief del acto, personajes, mapas). No contradigas lo aprobado. Al portar algo de otro juego, quita sus nombres y personajes.
2. **Preguntas de autor**: el tono, el nombre del protagonista, los finales y las ratificaciones los decide el usuario. Pregúntale con 2–4 opciones y marca una como recomendada.
3. **Estructura**: acto → capítulos (uno por mapa) → escenas. Para cada capítulo:
   - objetivo del jugador;
   - lugar o mapa;
   - personajes (héroes y aliados chibi; jefes con modelo Mixamo);
   - jefe y sus apoyos;
   - recompensa;
   - **momentos cinemáticos** (apertura, giros, entrada y derrota del jefe, cliffhanger).
4. **Diálogos**: escríbelos en el markdown fuente del proyecto, con hablante, perfil de voz BIP y etiquetas. Impórtalos con su script (primero `--check`; haz respaldo y luego `diff`).
5. **Para hacerla grande**: lanza `/team-narrative` o la skill `coordinar-equipos` (narrative-director + writer + world-builder + level-designer), con un documento por capítulo.
6. **Entrega**: docs en `design/narrative/`, diálogos importados, lista de cinemáticas para `crear-cinematica` y misiones para implementar. Actualiza `ESTADO_PROYECTO.md`.

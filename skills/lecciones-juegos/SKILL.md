---
name: lecciones-juegos
description: Lecciones aprendidas desarrollando juegos en Godot con el usuario (Eco Sin Nombre y LOCURA) — reglas de trabajo, equipos de agentes, tests, assets, audio, cinemáticas, rendimiento y builds. Úsala siempre que se trabaje en un juego de Godot de este usuario o se use cualquiera de sus comandos de juego (crear-historia, coordinar-equipos, etc.).
user-invocable: false
---

# Lecciones de desarrollo de juegos (Eco Sin Nombre y LOCURA)

Lee también `${CLAUDE_SKILL_DIR}/LECCIONES.md` cuando la tarea toque el área correspondiente (tiene el detalle por tema).

## Reglas que el usuario siempre quiere
- **Siempre en español**: respuestas, avances, botones, resúmenes y razonamiento visible. El código puede seguir en inglés.
- **Medir antes de bajar calidad**: nunca reducir la calidad visual por iniciativa propia.
- **Ver antes de aprobar**: para lo visual (cinemáticas, efectos, ataques), abrir una ventana jugable o capturas; el usuario aprueba pieza por pieza.
- **Preguntar antes de regenerar ejecutables o instaladores** si puede haber más cambios en cola (tardan minutos).
- **Commits**: solo cuando lo pide o al cerrar una ronda que él aprobó. Crear el repo git lo antes posible.
- **No tocar las carpetas de assets originales** del usuario (copiar al proyecto). Nunca instalar Blender.
- **Textos nítidos**: nombres y textos del mundo con Label3D billboard / UI 2D, nunca dentro de mallas.
- **Cinemáticas con contexto**: el juego no empieza con el jugador solo en el mapa; personajes bien colocados y visibles.
- **Cuando algo no le gusta** (p. ej. un pack de sonidos), ofrecer volver atrás o rehacerlo por código; no defenderlo.

## Cómo trabajar
- Retomar un proyecto: leer `ESTADO_PROYECTO.md` + `git log` + ejecutar las suites de test; el documento puede ir atrasado.
- Al terminar trabajo grande: actualizar `ESTADO_PROYECTO.md` y la memoria del proyecto.
- Al portar sistemas de otro juego, buscar restos de nombres/personajes del juego de origen (pasó con «LUNA» de LOCURA apareciendo en Eco Sin Nombre).

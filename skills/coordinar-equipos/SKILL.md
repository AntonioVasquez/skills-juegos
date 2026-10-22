---
name: coordinar-equipos
description: Reparte un objetivo grande del juego entre varios equipos de agentes en paralelo (rondas con archivos separados), los vigila, integra y verifica. Úsala para «coordina los equipos», «lanza la ronda», «usa los equipos necesarios».
argument-hint: "<objetivo de la ronda>"
---

# Coordinar equipos

Responde en español. Objetivo: $ARGUMENTS

Antes, lee la sección 1 de `lecciones-juegos/LECCIONES.md`.

## 1. Planificar la ronda
- Inventaria el código y los datos que toca el objetivo (lee antes de repartir).
- Divide en **equipos con archivos propios**: para cada uno, qué carpetas o archivos puede tocar y cuáles tiene **prohibidos** porque son de otro equipo.
- Si hay una pieza compartida (banco central, tabla de datos, API común), hazla primero en una **fase 1** con un solo equipo y luego lanza la **fase 2** en paralelo.
- Muestra al usuario el reparto en una tabla corta (equipo → qué hace → archivos) y lanza en cuanto lo apruebe, o directamente si ya pidió lanzarlo.

## 2. Brief de cada agente (autocontenido)
Elige el tipo de agente que encaje (gameplay-programmer, ai-programmer, ui-programmer, technical-artist, writer, narrative-director, level-designer, sound-designer, qa-tester…). Cada brief incluye:
- idioma español;
- contexto del juego y rutas exactas;
- tarea y criterio de terminado;
- archivos permitidos y prohibidos;
- comando de tests y tests intermitentes conocidos;
- reglas: sin commits, sin `git stash`, no instalar nada, no tocar las carpetas de assets originales;
- formato del informe final (qué hizo, archivos, resultados de tests con números, pendientes).

Lánzalos **en segundo plano y en el mismo mensaje**.

## 3. Vigilar
- Si un agente corta a los 20 turnos: reanúdalo con SendMessage («continúa desde donde quedaste; agrupa comandos; entrega el informe aunque quede algo y deja el código compilando»).
- Si dice que espera trabajo propio, no lo reactives.
- Informa al usuario en 1–2 líneas por evento. No inventes resultados.

## 4. Integrar
- `git status` / `git diff --stat`. Revisa lo esencial de cada diff.
- Ejecuta **todas** las suites juntas (skill `probar`); repite los intermitentes.
- Si todo está en verde: instalador si corresponde (skill `instalador`) y commit de la ronda (skill `guardar`).
- Cierra con un resumen al usuario: qué cambió para el jugador, qué quedó pendiente y qué decisiones son suyas.

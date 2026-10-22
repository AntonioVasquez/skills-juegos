---
name: empezar-juego
description: Arranca un juego nuevo en Godot con la estructura y hábitos que ya funcionaron (git, carpetas, tests, estado, idioma, lecciones). Úsala para «quiero hacer un juego nuevo», «empecemos un proyecto».
disable-model-invocation: true
argument-hint: "<idea o nombre del juego>"
---

# Empezar juego

Responde en español. Idea: $ARGUMENTS

1. **Idea**: si es vaga, usa `/brainstorm`; si es clara, resúmela en un pitch de 2 líneas y pide el OK del usuario.
2. **Git primero**: `git init` y `.gitignore` (ver skill `guardar`).
3. **Motor**: Godot 4.x (`/setup-engine godot <versión>`). El ejecutable de Godot va en una carpeta ignorada por git.
4. **Estructura**:
   - `project/`: proyecto Godot, con `scripts/{core,ui,world,entities,battle,cinematics,quests,test}`, `scenes/test/` y `assets/`;
   - `design/`: GDD, narrativa y audio;
   - `production/`: épicas y arte;
   - `tools/`: scripts de importación;
   - `ESTADO_PROYECTO.md`.
5. **Desde el día 1**:
   - un primer test con el patrón `TEST PASS/FAIL/SUMMARY` (skill `probar`);
   - AudioManager con buses Efectos, Voces y Música (skill `sonido`);
   - textos con Label3D billboard o UI 2D;
   - cinemática de apertura prevista (skill `crear-cinematica`).
6. **Arte**: pregunta el estilo (chibi KayKit, Mixamo para jefes, kits CC0) y apunta las decisiones.
7. **Plan**: los primeros pasos (historia, primer mapa, combate, menú). Ofrece lanzarlos con la skill `coordinar-equipos`.
8. Guarda en la memoria del proyecto las preferencias del usuario que se aplican a este juego.

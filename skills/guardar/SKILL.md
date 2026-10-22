---
name: guardar
description: Cierra una ronda de trabajo — actualiza ESTADO_PROYECTO.md y la memoria, y hace un commit con mensaje en español. Úsala para «guarda», «haz commit», «cierra la ronda».
disable-model-invocation: true
argument-hint: "[mensaje opcional]"
---

# Guardar

Responde en español. Mensaje sugerido: $ARGUMENTS

1. Si no hay repo, `git init` y un `.gitignore` de juego Godot: `.godot/`, la carpeta del ejecutable de Godot, `build/`, los zips y assets crudos, y las capturas.
2. `git status --short` y `git diff --stat`: revisa que no entren archivos enormes ni temporales. Avisa si algo pesa más de 100 MB, porque GitHub pediría Git LFS.
3. Actualiza `ESTADO_PROYECTO.md`: qué se hizo, qué falta y qué decisiones quedan pendientes del usuario.
4. Si se aprendió algo no obvio (una preferencia del usuario o una trampa técnica), guárdalo en la memoria del proyecto. Si sirve para cualquier juego, añádelo también a `lecciones-juegos/LECCIONES.md` del repo de skills.
5. Commit con un título en español y un cuerpo que explique el porqué, más la línea de coautoría que indique el sistema. No hagas push salvo que el usuario lo pida.

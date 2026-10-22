---
name: donde-vamos
description: Resume en qué punto está el juego y qué toca después. Úsala al retomar un proyecto («continúa donde íbamos», «analiza dónde vamos», «qué falta»).
argument-hint: "[área opcional]"
---

# ¿Dónde vamos?

Responde en español. Área de interés (opcional): $ARGUMENTS

1. Lee las lecciones: skill `lecciones-juegos` (y su `LECCIONES.md` si hace falta).
2. Reúne el estado real, no solo el documentado:
   - `ESTADO_PROYECTO.md` en la raíz (puede ir atrasado), `design/` y `production/` si existen.
   - `git log --oneline -15` y `git status --short`.
   - Archivos de código modificados más recientemente.
   - Memoria del proyecto (MEMORY.md) y sesiones o equipos que hayan quedado a medias.
3. Si hay suites de test, ejecútalas en segundo plano (ver skill `probar`) y usa el resultado.
4. Entrega un resumen corto:
   - **Hecho** (por capítulos o sistemas);
   - **A medias** (con archivo y punto exacto);
   - **Pendiente de decisión del usuario** (con opciones);
   - **Siguiente paso recomendado**: uno, no una lista larga.
5. Si `ESTADO_PROYECTO.md` está desfasado, ofrece actualizarlo.

Para un análisis de fases más formal, puedes apoyarte en `/project-stage-detect`.

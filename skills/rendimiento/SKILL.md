---
name: rendimiento
description: Mide y mejora los FPS del juego sin bajar la calidad a ciegas (probe A/B, texturas, sombras, partículas, renderer). Úsala para «va lento», «pocos FPS», «optimiza».
argument-hint: "[zona o escena]"
---

# Rendimiento

Responde en español. Zona: $ARGUMENTS

Para un recorrido completo por todas las buenas prácticas (con registro y modo navegador), usa `/optimizar`.

Antes, lee la sección 7 de `lecciones-juegos/LECCIONES.md`. El PC del usuario tiene una GTX 1050.

1. **Mide primero**: usa el probe del proyecto (escena `perf_probe` o el flag `--perf`), sin `--headless`. Usa A/B con la base inmediata y repite la base 2–3 veces (hay ±2–3 ms de ruido).
2. **Busca el coste real**, por este orden:
   - texturas sin compresión ni mipmaps;
   - sombras (cascadas, luces con sombra);
   - SDFGI, SSIL o niebla volumétrica;
   - partículas;
   - shaders caros (por ejemplo, el de Terrain3D por defecto);
   - número de nodos.
3. **Propón** recortes con su ganancia medida y su impacto visual. El usuario decide; nunca bajes la calidad por iniciativa propia.
4. Aplica, vuelve a medir y deja los números antes y después en `ESTADO_PROYECTO.md` o en la memoria del proyecto.

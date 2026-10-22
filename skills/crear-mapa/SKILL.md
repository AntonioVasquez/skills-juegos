---
name: crear-mapa
description: Crea un mapa o capítulo jugable completo — trazado, kits de escenario, PNJ, enemigos, salidas, estatuas de viaje, misiones, música y rendimiento. Úsala para «crea el mapa X», «el capítulo N necesita su mapa».
argument-hint: "<nombre del mapa o capítulo>"
---

# Crear mapa

Responde en español. Mapa: $ARGUMENTS

1. **Un mapa = un capítulo completo**: no es una zona dentro de otro mapa. Lee el diseño del capítulo (crear-historia) y lo que ya existe.
2. **Trazado**: regiones, caminos, zona segura, salidas a mapas vecinos, estatua de viaje rápido, mazmorra si la hay. Haz un boceto en texto o tabla antes de construir.
3. **Construcción**:
   - con el builder o layout del proyecto, usando kits CC0 (Kenney, Quaternius) y modelos ya importados;
   - nada de assets descartados por el usuario;
   - texturas con compresión y mipmaps;
   - nombres con Label3D billboard.
4. **Contenido**: PNJ con diálogos, enemigos por nivel, misiones del capítulo, jefe y su arena, música de zona y ambiente.
5. **Integración**: base de datos de mapas, salidas, mapa mundial, minimapa, puntos de reaparición y guardado.
6. **Rendimiento**: mide con el probe (skill `rendimiento`) y no bajes calidad sin medir.
7. **Tests** (carga, salidas, viaje, misiones) más capturas para el usuario. Para un mapa grande, usa la skill `coordinar-equipos` (level-designer, world-builder, art-director, programadores).

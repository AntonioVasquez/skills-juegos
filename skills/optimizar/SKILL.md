---
name: optimizar
description: Analiza el juego paso a paso y aplica, una a una, las mejores prácticas de rendimiento que le sirven (Godot 4 y otros motores; PC, móvil y navegador/WebGL), midiendo antes y después y sin perder calidad visual. Lleva un registro para continuar donde quedó. Subcomandos en español — medir, auditar, web, gpu, cpu, multitudes, terreno, sombras, efectos, personajes, escena, memoria, carga, movil, adaptar. Úsala para «optimiza», «va lento», «pocos FPS», «tirones», «se calienta el móvil», «tarda en cargar», «que corra en el navegador» o «que corra en equipos débiles».
argument-hint: "[subcomando] [zona o escena]"
---

# /optimizar: aplica las buenas prácticas paso a paso

Responde en español. Petición: $ARGUMENTS

Esta skill no es una lista de consejos: es un **recorrido guiado**. Toma el catálogo de prácticas de `checklist.md` y, para cada una, comprueba si se aplica a este juego. Si se aplica, mide cuánto ganaría, la aplica, verifica que no se nota y pasa a la siguiente. Lo que va descubriendo queda en un registro del proyecto, así la próxima vez sigue donde se quedó.

## Archivos de esta skill
| Archivo | Para qué |
|---|---|
| `checklist.md` | **Catálogo paso a paso**: cada práctica con su ID y sus campos Detectar → Medir → Aplicar → Verificar → Riesgo visual |
| `practicas.md` | El porqué de cada técnica, con casos medidos (válido para cualquier motor) |
| `godot.md` | Godot 4: sondas listas para copiar, APIs y trampas encontradas |
| `web.md` | Navegador (export Web / WebGL2): sonda de WebGL, tirones de textos y shaders, calidad automática, hilos, tamaño de descarga |
| `generos.md` | Dónde suele estar el coste según el tipo de juego |

## Subcomandos
| Comando | Qué hace |
|---|---|
| `/optimizar` | **Recorrido completo paso a paso** (ver abajo). Si hay registro, sigue donde quedó |
| `/optimizar auditar` | Solo análisis, sin tocar nada: recorre el catálogo y devuelve la tabla de candidatas con su ganancia estimada |
| `/optimizar medir [escena]` | Solo diagnóstico: ¿GPU o CPU?, coste por pasada y tabla «qué quito → ms» |
| `/optimizar web` | Recorrido limitado a las prácticas `W*` y a las generales que importan en WebGL |
| `/optimizar <área>` | Recorrido limitado a un área: `gpu`, `cpu`, `multitudes`, `terreno`, `sombras`, `efectos`, `personajes`, `escena`, `memoria`, `carga`, `movil`, `adaptar` |
| `/optimizar <ID>` | Aplica solo una práctica del catálogo (por ejemplo, `/optimizar S3`) |

Si el usuario describe un síntoma («tirones al lanzar hechizos»), elige el área que encaje, dilo en una línea y empieza.

## Principios (no negociables)
- **Medir antes de tocar.** Sin un número de antes y otro de después, no hay optimización: hay suposición.
- **Sin perder calidad.** Cada cambio lleva una captura A/B *en el mismo instante* (con el juego en pausa). Si se nota, se descarta o se suaviza. Bajar calidad visible es decisión del usuario: pregunta siempre antes.
- **Para todos los equipos.** El PC del usuario solo sirve para costes *relativos*. Reduce trabajo real (triángulos, bytes, pasadas, píxeles, subidas a la GPU, compilaciones) y haz que el juego se adapte solo.
- **Un cambio cada vez**: A/B contra la base inmediata, con 2–3 repeticiones (hay ±2 ms de ruido).
- **Respeta la estructura del proyecto.** Si hay una versión derivada (por ejemplo, una copia web generada por un script de sincronización), los cambios de esa plataforma van en sus parches y carpetas propias, no en el juego original. El código nuevo va en carpetas aparte (`perf/`, `web_perf/`, `web_test/`).
- No generes ejecutables, instaladores ni publiques versiones sin permiso.

## Recorrido completo paso a paso
1. **Contexto (1 minuto)**
   - Averigua el motor, el renderer, las plataformas (PC, móvil, navegador) y el género, y lee la fila que toca en `generos.md`.
   - Lee las lecciones o la memoria de rendimiento del proyecto si existen.
   - Busca el registro `OPTIMIZACION.md` en la raíz del proyecto. Si existe, retoma: no repitas lo marcado como hecho o descartado, salvo que el juego haya cambiado mucho.
2. **Línea base**
   - Mide las 2–3 escenas más pesadas (en un RPG: batalla con más efectos, mapa más grande, menú). Usa la sonda de `godot.md` en nativo o la de `web.md` en navegador.
   - Anota ms/frame, GPU o CPU, draw calls, triángulos (visibles y de sombra), tirones de más de 40 ms con su causa, y el tiempo de carga.
3. **Recorrer el catálogo** de `checklist.md` en el orden en que está (de mayor a menor ganancia típica). Para cada práctica:
   - **Detectar**: ejecuta su comprobación (grep, sonda o lectura del código). El resultado es `no aplica`, `ya aplicada` o `candidata`.
   - Para cada `candidata`, **estima la ganancia** con la medida que indica la práctica (A/B desactivando la causa, contando subidas o triángulos…).
   - No apliques nada todavía. Rellena la tabla: ID · práctica · evidencia · ganancia estimada · riesgo visual · esfuerzo.
4. **Mostrar el plan** al usuario: la tabla de candidatas ordenada por ganancia/esfuerzo. Las que tienen riesgo visual van marcadas, y para esas pregunta. Las de riesgo «ninguno» se aplican directamente si el usuario pidió optimizar.
5. **Aplicar una a una.** Para cada práctica:
   - aplícala;
   - mide A/B contra la base inmediata;
   - haz la captura A/B;
   - pasa los tests del proyecto.
   Si no gana al menos lo que dice su umbral, o se nota, **deshazla** y anótala como descartada con el motivo. Si gana, anótala con los números.
6. **Adaptar**: si el juego no tiene resolución dinámica ni calidad automática, propón la práctica `A1`/`W3` al final, cuando lo demás ya esté medido.
7. **Verificar y dejar constancia**
   - Medida final de las mismas escenas y captura final.
   - Actualiza `OPTIMIZACION.md` (formato abajo) y la memoria del proyecto.
   - Si descubriste una práctica o una trampa nueva que sirve para otros juegos, añádela a `checklist.md`, `godot.md` o `web.md` de esta skill, con su caso medido.

## Registro `OPTIMIZACION.md` (en la raíz del proyecto)
```markdown
# Registro de optimización
Base (fecha, equipo, escena): batalla 13 fps · tirones 45–90 ms · carga 72 s
| ID | Práctica | Estado | Antes → después | Nota |
|----|----------|--------|-----------------|------|
| W1 | Textos grandes en MSDF | hecha | 9–24 subidas de 1024² por combate → 0 | números de daño, títulos ≥ 48 px |
| S3 | Partículas sin sombra | hecha | sombra 120–248k → 32k tri | se ve igual |
| E2 | SSIL a media resolución | descartada | — | se notaba en interiores |
| C4 | Pool de proyectiles | pendiente | — | — |
```
Estados posibles: `hecha`, `descartada`, `pendiente`, `no aplica`.

## Informe al usuario (corto)
- Tabla antes → después (ms y fps) por escena.
- Qué se aplicó, en lenguaje llano.
- Qué se descartó y por qué.
- Qué decisiones de calidad le tocan a él.
- Qué queda pendiente para la próxima pasada.

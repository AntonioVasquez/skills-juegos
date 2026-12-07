---
name: atajos
description: Muestra la lista de comandos simples para desarrollar juegos (skills-juegos) y cuál usar según lo que el usuario quiere hacer. Úsala para «qué comandos tengo», «ayuda», «qué uso para…».
argument-hint: "[lo que quieres hacer]"
---

# Atajos de juego

Responde en español. Lo que quiere hacer el usuario: $ARGUMENTS

Muestra esta tabla. Si el usuario dijo qué quiere hacer, destaca el comando que encaja y dile cómo escribirlo con un ejemplo.

| Comando | Para qué |
|---|---|
| `/empezar-juego <idea>` | Arrancar un juego nuevo con la estructura que ya funciona |
| `/donde-vamos` | Saber en qué punto está el juego y qué toca después |
| `/coordinar-equipos <objetivo>` | Repartir un trabajo grande entre equipos de agentes en paralelo |
| `/crear-historia [capítulo]` | Historia, capítulos, personajes y diálogos |
| `/crear-mapa <mapa>` | Un mapa o capítulo jugable completo |
| `/crear-cinematica <escena>` | Cinemáticas en el motor, bien encuadradas y con sonido |
| `/crear-jefe <jefe>` | Jefe con modelo Mixamo, habilidades y cinemáticas |
| `/crear-heroe <héroe>` | Héroe o aliado jugable con voz BIP |
| `/sonido [área]` | Efectos, voces y calibración del volumen a oído |
| `/arreglar-bug <qué pasa>` | Encontrar la causa y corregirla con test |
| `/pulir <zona>` | Que se vea y se sienta mejor |
| `/rendimiento [zona]` | Medir y subir los FPS sin perder calidad (versión rápida) |
| `/optimizar [área]` | Recorrido paso a paso por todas las buenas prácticas de rendimiento, aplicándolas una a una |
| `/probar [suite]` | Correr los tests |
| `/instalador` | Exportar y generar el instalador |
| `/guardar [mensaje]` | Actualizar el estado y hacer commit |

Las lecciones compartidas están en la skill `lecciones-juegos`. Los comandos avanzados de Game Studios (`/brainstorm`, `/team-narrative`, `/balance-check`…) siguen disponibles: estos los usan por dentro cuando conviene.

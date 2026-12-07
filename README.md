# Skills de juegos para Claude Code

Comandos simples, en español, para desarrollar videojuegos en **Godot** con [Claude Code](https://code.claude.com/docs/en/skills). Salen de lo aprendido haciendo **Eco Sin Nombre** (RPG de acción) y **LOCURA** (batallas 3D por turnos): cómo coordinar equipos de agentes, probar, crear historia, mapas, jefes, cinemáticas y sonido, medir rendimiento y generar instaladores.

Complementan a [Claude Code Game Studios](https://github.com/donchitos/claude-code-game-studios), que trae comandos más formales como `/brainstorm`, `/team-narrative` o `/balance-check`: estos los usan por dentro cuando conviene.

## Comandos

| Comando | Para qué |
|---|---|
| `/atajos [qué quiero hacer]` | Ver esta lista y qué comando usar |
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
| `/optimizar [área]` | Analiza el juego paso a paso y aplica una a una las buenas prácticas de rendimiento (PC, móvil y navegador), con registro para continuar |
| `/probar [suite]` | Correr los tests de Godot |
| `/instalador` | Exportar y generar el instalador de Windows |
| `/guardar [mensaje]` | Actualizar el estado del proyecto y hacer commit |

Además, `lecciones-juegos` no se invoca a mano: Claude la carga sola cuando trabaja en uno de estos juegos. Reúne las reglas y trampas aprendidas, con el detalle por tema en `skills/lecciones-juegos/LECCIONES.md`.

### Ejemplos

```text
/donde-vamos
/coordinar-equipos ronda 3: cinemáticas del mapa 4 y el jefe Madeja
/crear-jefe La Aguja
/arreglar-bug los enemigos atacan mientras hablo con un PNJ
/sonido calibrar
/optimizar
/optimizar web
/optimizar sombras
```

## Instalación

### Opción A: como skills personales (comandos cortos)

Copia las skills a `~/.claude/skills/`, así quedan disponibles en todos tus proyectos con nombres cortos (`/crear-historia`).

Windows (PowerShell):

```powershell
git clone https://github.com/AntonioVasquez/skills-juegos.git
cd skills-juegos
./instalar.ps1
```

macOS / Linux / Git Bash:

```bash
git clone https://github.com/AntonioVasquez/skills-juegos.git
cd skills-juegos
./instalar.sh
```

Para actualizarlas: `git pull` y vuelve a ejecutar el instalador.

### Opción B: como plugin

Dentro de Claude Code:

```text
/plugin marketplace add AntonioVasquez/skills-juegos
/plugin install skills-juegos@skills-juegos
```

Como plugin, los comandos llevan el prefijo del plugin, por ejemplo `/skills-juegos:crear-historia`.

## Mejorarlas

Cada skill es una carpeta con un `SKILL.md` (frontmatter YAML + instrucciones). Cuando aprendas algo nuevo en un juego, añádelo a `skills/lecciones-juegos/LECCIONES.md`; la skill `/guardar` lo recuerda al cerrar cada ronda.

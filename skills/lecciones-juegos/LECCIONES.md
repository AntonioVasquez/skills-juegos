# Lecciones detalladas por tema

Fuente: Eco Sin Nombre (RPG Godot 4.7, `C:\DESARROLLOS\Juegos\Locura RPG`) y LOCURA (batallas 3D por turnos, `C:\DESARROLLOS\Juegos\Locura\locura-game`).

## 1. Equipos de agentes (coordinar-equipos)
- Repartir en **rondas**: cada equipo con **archivos propios** (lista explícita de carpetas que puede tocar y cuáles NO). Dos equipos nunca editan el mismo archivo.
- Lo compartido (banco de datos, tablas centrales) lo hace **una fase previa** de un solo equipo; luego los demás en paralelo.
- Brief completo: objetivo, contexto, rutas exactas, comando de tests, intermitentes conocidos, reglas (español, sin commits, sin `git stash`, no instalar nada) y formato del informe final.
- Los subagentes cortan a los **20 turnos**: reanudar con SendMessage («continúa desde donde quedaste, agrupa comandos, entrega el informe aunque quede algo»). Si dice que espera trabajo propio, no reactivarlo.
- Al recibir los informes: **verificar** (git status/diff, correr TODAS las suites juntas) antes de dar algo por hecho; luego instalador y commit de la ronda.
- Un informe es la versión del agente, no prueba: revisar lo que dice que quedó pendiente.

## 2. Tests (Godot)
- Suites en `project/scenes/test/test_*.tscn` con script que imprime `TEST PASS/FAIL nombre detalle` y `TEST SUMMARY x/y passed`.
- Ejecutar: `"<godot_console.exe>" --headless --path project res://scenes/test/<t>.tscn 2>&1 | grep -E "TEST FAIL|TEST SUMMARY|SCRIPT ERROR"`. **El proceso sale con 0 aunque fallen**: mirar el resumen.
- Todas: bucle `for f in project/scenes/test/test_*.tscn` (en segundo plano: tarda 10–15 min).
- Tras crear clases con `class_name` o cambiar `.dialogue`: `--headless --path project --editor --quit-after 600` (regenera caché e importa).
- Intermitentes: repetir 1–2 veces antes de culpar al cambio; anotarlos en el brief de los agentes.
- Un parse error en una lambda multilínea dentro de argumentos puede colgar el test: sacarla a función.
- Teclas en tests: enviar press **y** release (`physical_keycode`); esperar a que no haya cinemática activa antes de pulsar.
- Registro de sonidos/eventos solo para tests (`log_enabled` + array) para comprobar que algo «suena» o «ocurre».

## 3. Assets y modelos
- **Jefes**: modelos Mixamo que el usuario descarga a pedido. Formato: carpeta `assets/battle/models/<jefe>/` con `modelo.fbx` + un FBX por rol (espera, rugido, magia, embestida, ataque, lanzar, golpe, derrota, coraza…). Pedirle modelo y animaciones por nombre de archivo. Mirar antes si ya existe en LOCURA (`locura-game/models/`).
- **Héroes, aliados y PNJ**: estilo chibi KayKit (en Eco Sin Nombre). Escenario: kits CC0 Kenney / Quaternius.
- Texturas 3D importadas: `compress/mode=2` + `mipmaps/generate=true` (normal maps `compress/normal_map=1`). Sin eso: pixeladas y +17 ms.
- Descargas/zips del usuario: extraer en una carpeta temporal propia, copiar solo lo usado al proyecto, registrar licencias (`LICENCIAS.md`). Paquetes sin licencia = «sin verificar» antes de publicar.
- Archivos >100 MB (p. ej. FBX de 115 MB) → GitHub necesitará Git LFS; las carpetas de zips originales van en `.gitignore`.

## 4. Narrativa y diálogos
- Diseño en `design/narrative/*.md` (actos, capítulos, personajes); diálogos fuente en markdown importados por script (`tools/import_acto1.py --check`, respaldo, importar, `diff -r`).
- Hablantes con voz BIP por perfil (`VoiceProfiles` + `BeepVoice`), etiquetas por línea (`[#beep=normal|corto|ninguno]`).
- Durante un diálogo o cinemática el mundo queda en **calma**: enemigos quietos y jugador inmune (+1 s de margen) — `GameManager.world_calm()`.
- Decisiones de historia (nombres, finales, ratificaciones) son del usuario: preguntar con opciones.

## 5. Cinemáticas
- En el motor, con secuencias de planos (CinematicSequence/CinematicPlayer): letterbox, cámara propia, saltables.
- **Nunca** empezar el juego con el jugador solo: apertura cinemática y escenas en momentos clave.
- **Puesta en escena**: antes de cada escena mover a los personajes a un sitio libre, ocultar por plano lo que tape la cámara y restaurarlo al acabar; dejar al jugador en sitio válido.
- Sonido por efecto con nombre (cada efecto trae su sonido por defecto), volumen moderado y bajado si hay texto; al saltar, cortar lo pendiente.
- Momentos de gran poder: repetir el instante desde varios ángulos; lo lanzado sale de la mano del héroe.

## 6. Audio
- Mezcla por buses: **Efectos** y **Voces** (con compresor + limitador) y música aparte; cada bus con ganancia calibrada.
- **Calibrar a oído con el usuario**: escena de calibración con música de fondo + ronda de efectos/voces; flechas suben/bajan y guarda un JSON; luego se fija como valor por defecto. (Eco Sin Nombre: efectos y voces +25 dB, música 35 %.)
- Los volúmenes de opciones deben aplicarse de verdad y recordarse entre partidas.
- Packs de sonidos externos: al usuario no le gustaron → preferir **síntesis por código** de calidad (ADSR, ruido filtrado, FM, capas, variantes) y calibrar.
- Anti-saturación: separación mínima por id y máximo de voces simultáneas.

## 7. Rendimiento (PC del usuario: GTX 1050)
- Medir con una escena/flag de probe (A/B con base inmediata, repetir 2–3 veces; ±2–3 ms de ruido).
- LOCURA: renderer Mobile (19→32 fps), texturas BC7, hojas del Baker comprimidas. Eco Sin Nombre: Forward+ preset Ultra (el usuario quiso ver el techo visual primero) y luego optimizar midiendo.
- Partículas por código: `emitting = false` y `restart()` tras colocarlas.
- Sombras con cámara cenital: cascadas hasta ~64 m, sol de lado.

## 8. Builds e instalador
- Exportar: `--headless --path project --export-release "Windows Desktop" ../build/windows/<Juego>.exe`.
- Instalador propio: zip de `build/windows` como recurso + `Instalador.cs` compilado con el `csc.exe` de .NET Framework (instala por usuario en `%LOCALAPPDATA%\Programs\<Juego>`, accesos directos y desinstalador). LOCURA usa Inno Setup + APK.
- Los errores de ejemplos C# del addon de diálogos en la exportación son conocidos e inofensivos.
- Preguntar antes de regenerar si el usuario sigue encadenando cambios.

## 9. Git y estado
- `git init` antes que nada; `.gitignore`: `.godot/`, carpeta del ejecutable de Godot, `build/`, zips/assets crudos, capturas.
- Commit por ronda con mensaje en español que explique el porqué.
- `ESTADO_PROYECTO.md` en la raíz: estado, qué falta, decisiones pendientes del usuario.

## 10. Errores típicos ya vistos
- Restos de otro juego (nombres, logos «LOCURA», «Temporada 4» de MU) en textos visibles tras portar código.
- Heredocs de Python en Windows: ejecutar con `python -X utf8` o usar la herramienta Edit para textos con acentos.
- `rm` con variables sin comprobar está bloqueado: no hacerlo.
- Diálogo con enemigos cerca: atacaban durante la conversación → modo calma global.
- Un control de volumen que no hace nada porque cada reproductor pisa su `volume_db`.

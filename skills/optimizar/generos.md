# Dónde suele estar el coste según el tipo de juego

Es un punto de partida para la tabla «qué quito → ms», no un sustituto de medir. Cada fila: sospechosos principales → técnicas AAA típicas.

| Tipo de juego | Sospechosos principales | Técnicas que suelen ganar más |
|---|---|---|
| **Deportes / estadios** (fútbol, baloncesto, tenis) | Público (miles de personas), césped o pista con shader de pantalla completa, efectos de pantalla | Público instanciado con vértices comprimidos, LOD por bloques e impostores en las filas lejanas; patrón del campo horneado; GI de pantalla solo en Máximo |
| **Mundo abierto** | Distancia de dibujo, vegetación, draw calls, streaming, sombras de larga distancia | HLOD e impostores de edificios y árboles, streaming por celdas, oclusión, cascadas con caché, vegetación instanciada con fundido por distancia |
| **Shooter / acción en primera o tercera persona** | Partículas y efectos de disparo, luces dinámicas con sombra, posproceso, CPU de IA y físicas | Pools de partículas y balas, luces sin sombra o con distancia corta, decals con fundido, LOD de IA y time slicing |
| **Plataformas / acción 2D** | Overdraw de capas transparentes, tamaño y número de texturas, partículas, demasiados nodos con `_process` | Atlas de sprites, capas opacas cuando se pueda, recortar los sprites al contorno, menos nodos activos, tiles en lotes, luces 2D con moderación |
| **Estrategia / RTS / gestión** | Miles de unidades (CPU de IA y pathfinding, draw calls), UI con muchos elementos | Simulación por datos (ECS o arrays), IA y pathfinding repartidos entre fotogramas, unidades instanciadas con animación por textura, UI con actualización por eventos y no por fotograma |
| **Carreras** | Velocidad de cámara (streaming, LOD que «salta»), reflejos, partículas de humo y polvo, multitudes en la grada | LOD con transición suave (dithering), reflejos con sondas en vez de SSR, partículas por distancia, público como en deportes |
| **Móvil casual / hiper casual** | Ancho de banda (resolución, overdraw, texturas sin comprimir), calor y batería, posproceso | Renderer móvil, escala 3D 0,7–0,8, texturas comprimidas (ASTC/ETC2), sin posproceso caro, tope de 60 fps (o 30 en menús), menos luces |
| **VR** | Doble render (dos ojos) a 72–120 Hz, latencia, posproceso | Foveated rendering, presupuesto de 11–13 ms, posproceso mínimo, MSAA en vez de TAA, multiview o single-pass stereo |
| **Narrativo / cinemático** | Personajes muy detallados en primer plano, pelo y piel, luces de cine, cambios de cámara (compilación de shaders) | LOD por plano, precarga y precompilado de shaders antes de cada escena, luces horneadas por set |
| **Multijugador** | CPU del servidor (simulación), tamaño de los paquetes, interpolación del cliente | Tick del servidor separado del render, relevancia por distancia, compresión de estado e interpolación con búfer |

## Preguntas rápidas para orientarse
- ¿Hay **miles de algo** (personas, árboles, unidades, balas)? → `/optimizar multitudes`.
- ¿Hay una **superficie que llena la pantalla** con shader propio (suelo, agua, cielo)? → `/optimizar terreno`.
- ¿Ocultándolo todo sigue caro? → `/optimizar efectos` y `/optimizar sombras` (coste por píxel).
- ¿La GPU va holgada y aun así va lento? → `/optimizar cpu`.
- ¿Tirones al entrar en una zona o al aparecer un efecto la primera vez? → `/optimizar carga` (compilación de shaders y streaming).
- ¿Va bien en PC pero el móvil se calienta? → `/optimizar movil`.

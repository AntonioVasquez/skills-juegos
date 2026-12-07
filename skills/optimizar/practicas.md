# Prácticas de optimización AAA (válidas para cualquier motor)

Catálogo por área (cada sección corresponde a un subcomando de `/optimizar`). Cada técnica dice **cuándo**, **cómo** y la **trampa conocida**. Los «casos» son mediciones reales de proyectos anteriores (un juego de fútbol 3D en Godot 4.7 Forward+, GTX 1050). Úsalos como orden de magnitud, no como cifras fijas.

## 0. Por qué un juego AAA enorme corre bien y uno pequeño no
Los AAA no dibujan «menos mundo»: dibujan **menos trabajo por píxel y por vértice**. Usan LOD e impostores en todo lo lejano, oclusión, streaming, luz horneada, efectos a media resolución, vértices comprimidos y un **presupuesto de ms por sistema** que se vigila cada día. Un juego pequeño sin esa disciplina gasta más en un estadio que GTA V en una calle.

## 1. Medición (`medir`, `auditar`)
- **Presupuesto de fotograma**: 16,6 ms a 60 fps y 33,3 a 30. Repártelo entre sistemas (por ejemplo: opaco 8, sombras 1,5, posproceso 3, UI 0,5 y margen) y trata cada efecto como un gasto contra ese presupuesto.
- **Diagnóstico GPU/CPU** con varias muestras, no una. Una GPU «lenta» puede estar esperando a la CPU (burbujas), y al revés.
- **Por pasadas, no por total.** El total engaña: en un caso real ningún efecto suelto parecía caro, y el perfil por pasadas mostró que el SSIL costaba 3,5 ms en Alto y 20 ms en Máximo.
- **A/B en el mismo instante**: pausa el juego, captura, cambia una cosa, captura y calcula la diferencia de píxeles (media y máximo). «Invisible» es diferencia media < 1/255.
- **Trampa**: promediar fotogramas de carga o de antes de aplicar el cambio diluye las diferencias. Marca el inicio de la medida en el log.

## 2. Efectos de pantalla (`efectos`)
- **GI en espacio de pantalla (SSIL/SSGI), SSR, niebla volumétrica**: los más caros. Pruébalos A/B desde la cámara de juego real. Si no se notan, fuera de los niveles normales; en los altos, **a media resolución** (caso: SSIL a resolución completa 20 ms → media 7 ms, mismo aspecto).
- **SSAO**: media resolución en niveles medios.
- **Glow/bloom, tonemap y motion blur**: ~1 ms cada uno; baratos pero suman.
- **MSAA**: caro con muchos triángulos pequeños (multitudes, vegetación). Alternativas: FXAA/SMAA/TAA.

## 3. Multitudes y objetos repetidos (`multitudes`)
- **Instancing** (MultiMesh, GPU instancing, ISM/HISM): una draw call para miles de objetos.
- **Vértices comprimidos** (la mayor ganancia sin pérdida visible): posiciones y poses en **media precisión** (16 bits), colores, partes e índices en **8 bits**, y normales en octaedro de 16 bits. Caso: el público horneado con 4 poses pasó de ~84 a ~40 bytes por vértice y **de 7,2 a 2,5 ms**, idéntico. Si una malla instanciada cuesta mucho aunque reduzcas píxeles, sospecha del **ancho de banda de vértices**: N instancias × vértices × bytes × pasadas (prepasada + opaca + sombras).
- **LOD por bloques espaciales**: el motor elige el LOD por instancia de nodo (AABB). Con un MultiMesh por grada entera, la persona más cercana obliga a toda la grada al detalle máximo; hay que partir en bloques de ~10–15 m.
- **Umbral de LOD por distancia**: los umbrales por error de píxel por defecto (1 px) son muy conservadores para multitudes. Los juegos deportivos fijan la distancia de cambio.
- **Simplificar personajes con cuidado**: simplificar por superficies separadas se atasca en sus bordes, y soldarlas todas mezcla colores y hace que el pelo y los sombreros atraviesen la cara. **Valida con un zoom A/B.** Simplifica primero lo que no se ve: ojos y detalles pequeños (en el caso, eran un 30 % de los triángulos).
- **Impostores** (EA «geopostors»; GPU Gems 3, cap. 2): a partir de cierta distancia, una tarjeta con la persona pre-renderizada en varias vistas y poses, más el tinte por instancia. Es lo que da la mayor reducción en filas lejanas sin pérdida, pero también lo más trabajoso.
- **Animación por textura (VAT)** o poses horneadas en el vértice: sin esqueletos para miles de personajes. Desfasa los ciclos por instancia.

## 4. Shaders de pantalla completa: terreno, suelo, agua y cielo (`terreno`)
- **Hornear lo estático**: todo lo que depende solo de la posición del mundo (variación de color, manchas, emblemas, desgaste) se calcula **una vez** en GPU al cargar (render-to-texture) y luego es una lectura. Lo que necesita nitidez a cualquier distancia (líneas finas, bordes) sigue en vivo con SDF y antialiasing por `fwidth`. Caso: césped de 3,8 → 0,5 ms con diferencia media de 0,5/255.
- **Ruido por textura**, no por hash: una lectura bilineal de una red de valores con la curva suave aplicada a la coordenada (truco de Íñigo Quílez) sustituye a 4 hashes y 3 mezclas, con el mismo aspecto.
- **Comparte el código** del patrón entre el shader de horneado y el de render (un include) para que no se desincronicen.
- **Trampa de espacio de color**: en 2D (canvas) los colores no se pasan a lineal como en 3D. Convierte a mano y guarda en sRGB 8 bits; ahorra bandas en los oscuros.

## 5. Sombras (`sombras`)
- El coste escala con **luces × cascadas × objetos que proyectan**. Suele estar limitado por vértices, no por píxeles.
- Cascadas concentradas cerca de la cámara (por ejemplo splits 0,08/0,22/0,5), distancia máxima corta y **una sola cascada** en móviles.
- Sin sombra en multitudes, decoración lejana y objetos pequeños, y mallas de sombra simplificadas.
- Filtro suave alto solo en Máximo. Sombras de objetos estáticos **horneadas** (lightmaps) si la escena lo permite; el sol dinámico solo para lo que se mueve.

## 6. Personajes (`personajes`)
- LOD generado al importar, pocos materiales y superficies, y skinning con 4 huesos como máximo.
- Animación a menos Hz o en pausa lejos o fuera de pantalla (VisibleOnScreenEnabler / notifiers).

## 7. Culling y escena (`escena`)
- Frustum culling automático, pero solo si los objetos están **partidos** (una malla gigante nunca se descarta).
- **Rangos de visibilidad / HLOD** para decoración lejana y partículas, más oclusores en mundos con paredes.
- Transparencias al mínimo: separa la parte transparente en su propia superficie.

## 8. CPU (`cpu`)
- Confirma primero que la CPU es el límite (con la GPU descargada a escala 0,25, ¿cuántos ms?).
- **LOD de IA y time slicing**: lo cercano cada tick y lo lejano cada 2–4 ticks, con un presupuesto global de ms por sistema y reparto entre fotogramas.
- Física: formas simples, 60 Hz con interpolación (no bajar la frecuencia en juegos de acción) y quitar del mundo lo que no participa.
- Menos nodos activos con `_process`, pools en vez de crear y destruir, y código nativo (C++/Rust/Burst) solo en lo medido como caliente.

## 9. Adaptarse a cualquier equipo (`adaptar`)
- **Resolución dinámica**: mide el ms real de GPU (no el del fotograma: el vsync lo falsea), baja la escala de render en pasos de 5 % hasta ~75 % si se pasa del presupuesto y súbela con margen (histéresis). Usa reescalado de calidad (FSR/TAAU/DLSS) en PC y bilineal en móviles.
- **Calidad automática al primer arranque**: unos segundos de juego real, la mediana del ms de GPU y bajar 1–2 niveles solo si ni la resolución dinámica alcanza. Solo si el jugador nunca eligió calidad; se guarda y Opciones manda.
- **Niveles de calidad monotónicos** (cada valor sube o se mantiene de Mínimo a Máximo), con un test que lo compruebe.
- No midas con trucos activos: las sondas deben desactivar la resolución dinámica.

## 10. Memoria: VRAM y RAM (`memoria`)
- **Texturas comprimidas en VRAM** siempre (BC/DXT en PC, ASTC o ETC2 en móvil), con mipmaps en 3D. Una textura RGBA8 de 4096² ocupa 64 MB sin comprimir y 16 MB en BC7.
- Tamaños según lo que ocupan en pantalla: un objeto que nunca pasa de 200 px no necesita 2048².
- **Atlas** y arrays de texturas para juntar materiales y bajar draw calls.
- Las texturas generadas en tiempo de ejecución (horneados) cuestan VRAM: tamaño según el nivel de calidad (por ejemplo, 1024 en Bajo y 2048 en Alto).
- Audio: música en streaming (OGG), efectos cortos en memoria y sin cargar dos veces.
- Vigila fugas: los recursos creados por código y no liberados entre partidas.

## 11. Cargas y tirones (`carga`)
- **Materiales residentes**: un material creado por código puede liberar su shader cuando el último objeto que lo usa desaparece. Entonces el tirón se repite en cada aparición, no solo en la primera. Mantén vivas las variantes calentadas (array estático) y en el calentamiento crea los objetos reales, no solo sus eventos.
- **Tirones que «a veces» se notan**: mide con una sonda de tirones (cada fotograma > 25 ms, con los eventos del juego y las compilaciones de ese momento) en una partida larga y forzando los eventos raros.
- **Vsync y el límite**: si un nivel va a 15–17 ms con un objetivo de 16,6, cada fotograma que se pasa dura 33 ms y se siente como un saltito. La calidad automática debe elegir un nivel con margen, no uno «casi».
- **Compilación de shaders**: el primer uso de un material o efecto provoca un tirón. Hay que precompilar en la pantalla de carga, renderizando una vez cada material o efecto fuera de cámara (*warm-up*) o usando la caché de pipelines del motor.
- Carga en hilo (carga en segundo plano) y escenas por partes. No instancies todo en el primer fotograma.
- Streaming por celdas en mundos grandes, con precarga según la dirección de la cámara.
- Hornea en el editor o en una herramienta lo que no cambia (mallas combinadas, poses, iluminación) en vez de hacerlo al arrancar.

## 12. Móvil (`movil`)
- **Renderer móvil** (Godot Mobile, URP, el modo móvil de Unreal): menos pasadas. Las GPU móviles son *tile-based* y el coste es sobre todo **ancho de banda**.
- Escala 3D 0,7–0,8 con reescalado bilineal, sin MSAA alto, sin SSAO/SSIL/SSR ni volumétricos, y una sola cascada de sombra corta.
- **Calor y batería**: tope de 60 fps en juego y 30 en menús y pausas. Un móvil caliente baja su reloj y el juego empieza a dar tirones a los 10 minutos: prueba sesiones largas.
- Overdraw: pocas transparencias grandes, partículas pequeñas y UI sin capas a pantalla completa superpuestas.
- Texturas ASTC, mallas ligeras y pocos huesos; el público y la decoración, al 25–40 %.
- Controles táctiles: la UI también cuesta (redibujar muchos controles cada fotograma).

## 13. 2D
- **Overdraw** es el enemigo: recorta los sprites a su contorno (polígono, no rectángulo) y usa capas opacas cuando se pueda.
- Atlas de sprites y *batching* (mismos material y textura → un lote).
- TileMaps en lugar de miles de nodos sprite; partículas con límite.
- Luces y sombras 2D con moderación: cada luz vuelve a dibujar lo que toca.
- Nodos: lo que no está en pantalla, sin `_process` (VisibleOnScreenEnabler2D).

## Equivalencias entre motores
| Concepto | Godot 4 | Unity | Unreal 5 |
|---|---|---|---|
| Perfil por pasadas de GPU | `--gpu-profile`, Visual Profiler | Frame Debugger, Profiler (GPU), RenderDoc | `stat gpu`, `ProfileGPU`, Insights |
| GPU frente a CPU | `viewport_get_measured_render_time_gpu/cpu` | Profiler (CPU/GPU), `FrameTimingManager` | `stat unit` |
| Instancing | MultiMesh, instancing automático | GPU Instancing, `Graphics.RenderMeshInstanced` | ISM/HISM, Nanite |
| LOD | LOD al importar, `visibility_range_*`, `lod_bias` | LODGroup | LOD de malla, HLOD, Nanite |
| Vértices comprimidos | `ARRAY_FLAG_COMPRESS_ATTRIBUTES`, `ARRAY_CUSTOM_RGBA_HALF` | Vertex compression (Player Settings), `VertexAttributeFormat.Float16` | «Use Full Precision UVs» desactivado, Nanite |
| Render a textura (horneado) | SubViewport `UPDATE_ONCE` | RenderTexture + `Graphics.Blit` | Render Target + Draw Material to Render Target |
| Resolución dinámica | `scaling_3d_scale` + FSR | Dynamic Resolution + FSR/DLSS | Dynamic Resolution, TSR |
| Oclusión | OccluderInstance3D | Occlusion Culling (horneado) | Hardware/software occlusion, Precomputed Visibility |

## Fuentes
- Godot: «Optimizing 3D performance» y «CPU optimization» (docs.godotengine.org).
- Dobbyn et al. 2005, «Geopostors» (impostores en juegos deportivos de EA); capítulos sobre multitudes de estadio con instancing e impostores.
- NVIDIA GPU Gems 3, cap. 2 «Animated Crowd Rendering»; Wildlife Studios, animación por textura en Tennis Clash.
- Intel, «Unreal Engine Optimization Guide: Profiling Fundamentals» (presupuesto de fotograma, CPU o GPU); NVIDIA GDC 2019, Nsight GPU Trace.
- Adrian Courrèges, «GTA V – Graphics Study» (LOD, cascadas y posproceso de un AAA de mundo abierto).
- Artículos de time slicing y LOD de IA (Game Developer, «More AI in less processor time»).

# Catálogo paso a paso

Recórrelo **en este orden**: va de mayor a menor ganancia típica en los juegos donde se probó. Cada práctica tiene un ID para el registro `OPTIMIZACION.md`, y estos campos:
- **Detectar**: cómo saber si aplica (grep, sonda o lectura). Termina en `no aplica`, `ya aplicada` o `candidata`.
- **Medir**: el A/B que estima la ganancia antes de cambiar nada.
- **Aplicar**: el cambio mínimo. Los detalles de Godot están en `godot.md`; los del navegador, en `web.md`.
- **Verificar**: cómo confirmar que gana y que no se nota.
- **Riesgo visual**: `ninguno` (se aplica directamente), `bajo` (captura A/B obligatoria) o `alto` (pregunta al usuario antes).

Los greps son para Godot/GDScript. En otros motores, usa el equivalente (tabla al final de `practicas.md`).

---

## T. Tirones y carga (lo primero que nota el jugador)

### T1. Calentar shaders con los materiales reales
- **Detectar**: la sonda de tirones (`godot.md`) o `glprobe.js` (`web.md`) muestra compilaciones (`PIPELINE_COMPILATIONS_*` > 0, o `links=`/`shaders=` > 0 en web) durante el juego. ¿Hay pantalla de carga con *warm-up*? Busca con `grep -rn "warm\|calentar\|precompil" scripts`.
- **Medir**: cuenta las compilaciones y los ms de los tirones en una partida de 2–3 minutos con los efectos más raros.
- **Aplicar**:
  - Graba en nativo la lista de materiales y shaders que de verdad se usan (un grabador que recorre los `GeometryInstance3D` y guarda sus materiales en un `.res`).
  - En la carga, dibújalos una vez fuera de cámara **con el mismo `Environment`** que la escena real (cielo, niebla, glow): si no, se compila otra variante.
- **Verificar**: 0 compilaciones en el juego; en web, `links=0 shaders=0` durante el combate.
- **Riesgo visual**: ninguno.

### T2. Materiales residentes
- **Detectar**: un tirón que se **repite** cada vez que aparece el mismo efecto u objeto (no solo la primera). Godot libera el shader de un `StandardMaterial3D` o `ParticleProcessMaterial` cuando desaparece su último usuario.
- **Medir**: la sonda de tirones con el mismo efecto lanzado 5 veces.
- **Aplicar**: guarda en un array estático (`_keep`) una referencia a cada material calentado.
- **Verificar**: la 2.ª a la 5.ª aparición, sin tirón.
- **Riesgo visual**: ninguno.

### T3. Un `Shader` por código, no uno por objeto
- **Detectar**: `grep -rn "Shader.new()" scripts`. Si está dentro de funciones que se llaman en cada efecto, cada objeto `Shader` se compila aparte aunque el código sea idéntico.
- **Medir**: compilaciones por lanzamiento de ese efecto.
- **Aplicar**: una caché estática `{código: Shader}` (por ejemplo, `ShaderCache.get(code)`) y crear solo `ShaderMaterial` nuevos.
- **Verificar**: 0 compilaciones en la 2.ª aparición.
- **Riesgo visual**: ninguno.

### T4. Calentar los efectos de verdad, ocultos
- **Detectar**: los efectos crean nodos, mallas o texturas en tiempo de ejecución (`grep -rn "MeshInstance3D.new\|CPUParticles3D.new\|GPUParticles3D.new" scripts`), y la primera vez que salen hay tirón aunque los shaders estén calentados (subidas de malla o textura, buffers).
- **Medir**: el tirón del primer lanzamiento de cada efecto.
- **Aplicar**:
  - Durante la cortina o fundido de entrada, lanza cada efecto real en un «pozo» lejano (por ejemplo, `y = -400`).
  - Hazlo visible solo para una `SubViewport` diminuta (192×108) que **comparte el `World3D`** de la escena, con su propia cámara mirando al pozo.
  - Sin sonido. Espera 4 fotogramas y libéralo todo por `instance_id`, en lotes.
- **Verificar**: el primer lanzamiento ya no da tirón; la cortina dura menos de 2 s.
- **Riesgo visual**: ninguno, si la cámara de juego nunca ve el pozo. **No lances los efectos delante de la cámara real**: deja la pantalla en blanco o se pierde la cinemática.

### T5. Pools en vez de crear y liberar
- **Detectar**: `grep -rn "queue_free()" scripts` en proyectiles, números de daño, chispas o enemigos que aparecen muchas veces por segundo.
- **Medir**: ms de CPU y tirones con 50+ apariciones por segundo.
- **Aplicar**: un pool por tipo: ocultar y reutilizar en vez de `queue_free` + `new`.
- **Verificar**: con la misma prueba de estrés, menos ms y sin picos.
- **Riesgo visual**: ninguno.

### T6. Carga en segundo plano y por partes
- **Detectar**: un `load()` grande en el hilo principal al cambiar de escena, o un fotograma de más de 1 s al entrar.
- **Medir**: el tiempo del cambio de escena.
- **Aplicar**:
  - `ResourceLoader.load_threaded_request` + barra de carga.
  - Instancia por partes a lo largo de varios fotogramas.
  - Hornea en el editor lo que no cambia.
- **Verificar**: no hay fotogramas de más de 100 ms al cambiar de escena.
- **Riesgo visual**: ninguno.

## G. GPU: lo que más pesa por fotograma

### G1. El renderer adecuado
- **Detectar**: `grep rendering_method project.godot`. Un juego estilizado en Forward+ que no usa SDFGI, volumétricos ni miles de luces.
- **Medir**: la misma escena en Forward+ frente a Mobile (o Compatibility).
- **Aplicar**: cambia `renderer/rendering_method` y revisa los efectos que no existen en el nuevo renderer.
- **Verificar**: diferencia de píxeles con la captura A/B. *Caso LOCURA: Forward+ ~19 fps → Mobile ~32 fps en una GTX 1050, con ~1 % de diferencia visual.*
- **Riesgo visual**: bajo (pregunta si cambia algún efecto).

### G2. Texturas comprimidas en VRAM, con mipmaps
- **Detectar**: `grep -rL "compress/mode=2" $(find . -name "*.png.import" -path "*models*")`. Las texturas 3D con `compress/mode=0` (sin pérdida) o sin `mipmaps/generate=true`.
- **Medir**: VRAM (`Performance.RENDER_TEXTURE_MEM_USED`) y ms de GPU.
- **Aplicar**: modo VRAM comprimida (BC7/S3TC en PC, ETC2/ASTC en móvil y web) y mipmaps en 3D. También las texturas generadas por código (`Image.compress`).
- **Verificar**: zoom A/B a una textura con degradados. *Caso: hojas horneadas de 2,5 GB → 0,9 GB de VRAM.*
- **Riesgo visual**: bajo (las texturas de UI y pixel art no se comprimen).

### G3. Tamaño de textura según lo que ocupa en pantalla
- **Detectar**: texturas de 4096 o 2048 en objetos que nunca pasan de unos cientos de píxeles en pantalla.
- **Medir**: VRAM y tamaño de la descarga.
- **Aplicar**: `process/size_limit` en el `.import` (1024 o 512).
- **Verificar**: captura A/B a la distancia de juego habitual.
- **Riesgo visual**: bajo.

### G4. Efectos de pantalla caros
- **Detectar**: `grep -n "ssil\|ssao\|ssr\|sdfgi\|volumetric_fog" *.tres *.gd`.
- **Medir**: perfil por pasadas (`--gpu-profile`, ver `godot.md`), apagando uno cada vez.
- **Aplicar**: a media resolución, o solo en el nivel Máximo.
- **Verificar**: captura A/B desde la cámara de juego real. *Caso: SSIL de 20 ms a resolución completa → 7 ms a media, igual de aspecto.*
- **Riesgo visual**: bajo o alto según el efecto (pregunta).

### G5. Antialiasing adecuado
- **Detectar**: MSAA 4x/8x con muchos triángulos pequeños (vegetación, multitudes).
- **Medir**: A/B con MSAA apagado.
- **Aplicar**: MSAA 2x o FXAA/TAA, según el estilo.
- **Riesgo visual**: bajo.

## S. Sombras

### S1. Sol: modo y distancia
- **Detectar**: `grep -rn "directional_shadow_mode\|directional_shadow_max_distance" scripts`. ¿PSSM de 4 splits con 100+ m en una escena de combate cerrada?
- **Medir**: `Viewport.get_render_info(RENDER_INFO_TYPE_SHADOW, RENDER_INFO_PRIMITIVES_IN_FRAME)` (triángulos de la pasada de sombras) y ms.
- **Aplicar**: ortogonal o 2 splits, con la distancia justa para lo que ve la cámara (24–45 m en una arena).
- **Verificar**: captura A/B; las sombras de los personajes deben seguir nítidas.
- **Riesgo visual**: bajo.

### S2. Atlas y filtro
- **Detectar**: `grep directional_shadow project.godot` (tamaño 4096, filtro suave alto).
- **Aplicar**: 2048 en PC y 1024 en web o móvil; filtro suave solo en Máximo.
- **Riesgo visual**: bajo.

### S3. Partículas y efectos que no proyectan sombra
- **Detectar**: las partículas tienen `cast_shadow` ON por defecto. Compara los triángulos de la pasada de sombra con efectos y sin ellos (`draw_logger`, ver `godot.md`). **Cada partícula** se dibuja en la sombra con toda su malla.
- **Medir**: los triángulos de sombra en reposo y con efectos.
- **Aplicar**: `cast_shadow = OFF` en todo `CPUParticles3D`/`GPUParticles3D` de la escena. La forma más sencilla es conectar `get_tree().node_added` mientras dura la escena, y lo mismo para las mallas de efectos emisivos.
- **Verificar**: *Caso LOCURA web: pasada de sombras de 120–248k → 32k triángulos, sin diferencia visible.*
- **Riesgo visual**: ninguno (las chispas, el polvo y las brasas casi no dejan sombra).

### S4. Decoración pequeña o lejana sin sombra
- **Detectar**: con el listado de proyectores (triángulos × distancia), busca piedras, hierba y props lejanos.
- **Aplicar**: `cast_shadow = OFF`, o una malla de sombra simplificada.
- **Riesgo visual**: bajo.

### S5. Luces puntuales sin sombra
- **Detectar**: `grep -rn "OmniLight3D\|SpotLight3D" -A5 scripts | grep shadow_enabled`. Una omni con sombra cuesta ~6 pasadas.
- **Aplicar**: sin sombra (las luces de efectos casi nunca la necesitan).
- **Riesgo visual**: bajo.

### S6. Sombras horneadas para lo estático
- **Detectar**: un mapa estático con sol en tiempo real.
- **Aplicar**: hornea las sombras en texturas u hojas (Baker o lightmaps) y deja el sol dinámico solo para lo que se mueve.
- **Riesgo visual**: bajo.

## U. Multitudes y objetos repetidos
### U1. Instancing
- **Detectar**: cientos de nodos con la misma malla (árboles, público, monedas, enemigos).
- **Aplicar**: `MultiMeshInstance3D` por bloques espaciales de 10–15 m (el LOD y el culling van por bloque).
- **Riesgo visual**: ninguno.

### U2. Vértices comprimidos
- **Detectar**: una malla instanciada que sigue costando mucho aunque bajes la resolución (cuello de vértices).
- **Aplicar**: `ARRAY_FLAG_COMPRESS_ATTRIBUTES`, y datos propios en half/8 bits. *Caso: público de 7,2 → 2,5 ms.*
- **Riesgo visual**: ninguno.

### U3. LOD y rangos de visibilidad
- **Detectar**: `grep -rn "visibility_range\|lod_bias" scripts`, y mallas de 10k+ triángulos en decoración lejana.
- **Aplicar**: LOD al importar, umbrales por distancia y `visibility_range_end` con fundido.
- **Riesgo visual**: bajo.

## E. Escena y culling
### E1. Partir mallas gigantes
- **Detectar**: una sola malla que cubre el mapa entero (nunca se descarta).
- **Aplicar**: partirla en celdas.
- **Riesgo visual**: ninguno.

### E2. Transparencias y overdraw
- **Detectar**: planos transparentes grandes a pantalla completa, o UI con capas superpuestas.
- **Aplicar**: recortar al contorno, alpha scissor en vez de blend donde se pueda, y separar la parte transparente en su propia superficie.
- **Riesgo visual**: bajo.

### E3. Nodos activos de más
- **Detectar**: `grep -rn "func _process\|func _physics_process" scripts | wc -l`, y nodos fuera de pantalla procesando.
- **Aplicar**: `VisibleOnScreenEnabler3D/2D`, `set_process(false)` en lo inactivo, y un gestor central en vez de 500 `_process`.
- **Riesgo visual**: ninguno.

## P. Personajes
### P1. LOD, materiales y huesos
- **Aplicar**: LOD al importar, ≤ 3 materiales por personaje y skinning de 4 huesos.

### P2. Animación lejos o fuera de pantalla
- **Aplicar**: `AnimationTree`/`AnimationPlayer` a menos Hz o en pausa fuera de pantalla.

## C. CPU
### C1. Partículas en GDScript
- **Detectar**: un bucle por partícula en `_process` (`grep -rn "for p in.*particles\|_particles\[" scripts`).
- **Aplicar**: `GPUParticles3D` (o `CPUParticles3D` en Compatibility/web) o un `MultiMesh` con shader.
- **Riesgo visual**: bajo.

### C2. IA y lógica repartidas entre fotogramas
- **Aplicar**: LOD de IA (lo cercano cada tick, lo lejano cada 2–4) y presupuesto de ms por sistema.

### C3. Física
- **Aplicar**: formas simples, quitar del mundo lo que no participa y capas o máscaras bien puestas.

### C4. Rejillas y búsquedas incrementales
- **Detectar**: reconstrucciones completas (`rebuild_*`, `find_children`, `get_nodes_in_group`) en cada fotograma.
- **Aplicar**: actualización incremental o en caché.

## R. Memoria y descarga
### R1. VRAM y RAM
- Ver G2 y G3. Además: libera los recursos generados entre partidas.

### R2. Audio
- **Aplicar**: música en streaming (OGG) y efectos cortos en memoria, sin cargarlos dos veces.

### R3. Tamaño del paquete
- **Detectar**: el tamaño del `.pck` o del ejecutable; `find . -size +5M -not -path "./.godot/*"`.
- **Aplicar**: excluir del export lo que no se usa (filtros del preset), `size_limit` en las texturas grandes y audio en OGG con la calidad justa.
- **Riesgo visual**: bajo.

## A. Adaptarse a cualquier equipo
### A1. Resolución dinámica y calidad automática
- **Detectar**: `grep -rn "scaling_3d_scale" scripts`. Si nada lo cambia en ejecución, aplica.
- **Aplicar**: la plantilla de `godot.md` (PC/móvil) o la de `web.md` (navegador).
  - Mediana de N fotogramas.
  - Bajar solo si va lento varias veces seguidas y subir con más margen.
  - Si bajar no mejora, deshacer y no insistir.
  - Opciones manda sobre lo automático.
- **Riesgo visual**: bajo (solo en equipos lentos).

## W. Navegador (export Web / WebGL2) — detalles en `web.md`
### W1. Textos grandes en MSDF
- **Detectar**: con `glprobe.js`, los tirones de 40–90 ms traen `texImage2D` de 1024×1024 en formato 6410 (LUMINANCE_ALPHA): son las páginas de letras de Godot. Cada glifo nuevo en un tamaño nuevo vuelve a subir la página entera. Pasa sobre todo con números de daño, títulos animados con escala y textos de 48 px o más.
- **Aplicar**:
  - Una `FontFile` MSDF (`multichannel_signed_distance_field = true`, `msdf_size 64`, `msdf_pixel_range 48`) para los textos grandes o animados.
  - Calienta sus glifos (dígitos, mayúsculas, signos) en la carga.
- **Verificar**: 0 subidas de 1024² durante el combate; zoom a los números.
- **Riesgo visual**: bajo (MSDF se ve igual o más nítido en grande; deja las letras pequeñas como están).

### W2. Calentamiento específico para WebGL
- T1–T4 importan el doble en web: cada programa se enlaza en el hilo principal. Usa el mismo entorno que la escena y conserva los materiales.

### W3. Calidad automática web
- En 3D, baja `scaling_3d_scale` con un presupuesto de píxeles. En 2D, usa `CONTENT_SCALE_MODE_VIEWPORT` a 720p.
- **Nunca** bajes `devicePixelRatio` por debajo de 1: Godot web descuadra la imagen.

### W4. Build con hilos (COOP/COEP)
- **Detectar**: `variant/thread_support` en `export_presets.cfg`, y si el host sirve COOP/COEP (`crossOriginIsolated` en la consola).
- **Aplicar**: export con hilos. El audio se mezcla en su propio hilo y no se corta con los tirones.

### W5. Sombras y luces baratas en WebGL
- Sol ortogonal con distancia corta, atlas de 1024 con filtro duro, `limits/opengl/max_lights_per_object` bajo, y S3 (partículas sin sombra).

## B. Móvil
### B1. Renderer, escala y tope de fps
- Renderer Mobile, escala 3D de 0,7–0,8, sin SSAO/SSIL/SSR ni volumétricos, una cascada corta, y 60 fps en juego / 30 en menús.

### B2. Calor
- Prueba sesiones de 15 minutos: si a los 10 empiezan los tirones, el reloj está bajando por calor. Baja la carga sostenida, no los picos.

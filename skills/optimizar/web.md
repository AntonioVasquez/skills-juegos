# Navegador: export Web de Godot 4 (WebGL2 / Compatibility)

El navegador es la plataforma más exigente:
- Todo va por WebGL2 en el hilo principal.
- Cada programa de shader se compila y enlaza al usarlo.
- Cada subida de textura bloquea.
- El jugador no instala nada, así que el tamaño de la descarga cuenta.

Lo de abajo sale de llevar LOCURA (RPG 3D por turnos) al navegador. Las cifras son de Chrome en un PC con una GTX 1050.

## Montaje de pruebas
1. **Copia separada.** Si el juego también sale en PC, la versión web se genera con un script de sincronización que copia el proyecto y aplica parches marcados (`# [WEB-PERF]`). No toques el juego original para cosas de la web. El código nuevo va en `web_perf/` (se publica) y `web_test/` (solo pruebas).
2. **Banderas por URL.** El navegador no tiene línea de comandos. Usa un autoload (`WebArgs`) que lee `?args=--battle,--autotest,--nivel=11` con `JavaScriptBridge.eval` y lo une a `OS.get_cmdline_user_args()`. El script de sincronización cambia una cosa por la otra en todo `scripts/`. En la build publicada, desactívalo.
3. **Sonda WebGL**: copia `herramientas/glprobe.js` junto al `index.html` exportado e inyéctalo antes del motor:
   ```bash
   cp glprobe.js build/web/ && sed -i 's#<script src="index.js"></script>#<script src="glprobe.js"></script><script src="index.js"></script>#' build/web/index.html
   ```
   En cada fotograma de más de 40 ms imprime en qué se fue el tiempo:
   - compilación y enlace (`links=`, `shaders=`) y qué variante se compiló;
   - cada `texImage2D` con su tamaño, si es reserva o relleno (`N`/`D`), su formato (`f6410` = letras, `f32856` = RGBA8) y un id por textura (`#n`) para ver si **se vuelve a subir la misma**.
   Todo queda en `window.__glp`, que puedes leer con la herramienta de JavaScript del navegador. Antes de publicar, comprueba que `grep -c glprobe index.html` da 0.
4. **Servidor local**: `python herramientas/serve.py --port 8060 --dir build/web --coop` (las cabeceras COOP/COEP hacen falta si exportas con hilos).
5. **Lectura de resultados**:
   - Busca en `__glp` las líneas de tu juego (`BATALLA inicio`… `victoria`) y filtra los GLPROBE de ese tramo.
   - Los fotogramas de **1000 ms exactos** son la pestaña tapada o en segundo plano (Chrome baja a 1 fps): no son del juego.
   - Tras muchas recargas, el proceso de GPU de Chrome se degrada: reinicia el navegador si las medidas se vuelven raras.
   - La 2.ª visita carga mucho más rápido (Chrome guarda en disco lo compilado). Mide siempre la 1.ª y la 2.ª.
6. **Sondas nativas con la misma copia**: la copia web también se ejecuta en PC (`godot --path copia-web -- --battle --autotest`). Así se miden cosas que en el navegador no se pueden ver, como los triángulos de la pasada de sombras (`herramientas/draw_logger.gd`).

## Prácticas, de más a menos ganancia
### 1. Tirones de compilación de shaders (T1–T3 de `checklist.md`)
- **Compartir los `Shader` por código** (`ShaderCache`): cada `Shader.new()` se compila aparte aunque el código sea idéntico.
- **Calentar con el mismo entorno**: si el `Environment` del calentamiento no tiene el mismo cielo, la misma niebla (`sun_scatter` incluido) y el mismo glow que la escena, se compila otra variante y el tirón sigue.
- **Materiales residentes** (`_keep`): Godot libera el shader cuando nadie usa el material.
- **Lista real de materiales**: grábala en nativo con un grabador (`--recmat`) que guarda un `.res` con los materiales que la escena usa de verdad.

### 2. Calentar los efectos reales bajo la cortina (T4)
- Durante el fundido de entrada, lanza cada efecto en un pozo (`y = -400`) que solo ve una `SubViewport` de 192×108 que comparte el `World3D` de la escena.
- Sin sonido. Espera 4 fotogramas y `frame_post_draw`, y libera por `instance_id` en lotes de 8 por fotograma.
- *Caso: 31 efectos en 0,9–6 s según la caché, y 0 compilaciones durante el combate.*
- **No** lances los efectos delante de la cámara real: deja la pantalla en blanco y se pierde la cinemática.

### 3. Textos grandes en MSDF (W1)
- **Síntoma**: tirones de 45–90 ms con 9–24 `texImage2D` de 1024×1024 en formato 6410 al aparecer números de daño o títulos.
- **Causa**: Godot rasteriza cada glifo para cada tamaño (y para cada escala, si el texto se anima). Cada glifo nuevo vuelve a subir la página entera (2 MB), y se crean páginas nuevas a menudo.
- **Solución**: una fuente MSDF para los textos de 48 px o más y para los que cambian de escala. Cada glifo se genera una vez y sirve para cualquier tamaño, escala y contorno:
  ```gdscript
  extends RefCounted
  static var _base: FontFile
  static var _fonts := {}
  static func get_font(bold := true) -> Font:
  	if _fonts.has(bold): return _fonts[bold]
  	if _base == null:
  		var src: FontFile = load("res://fonts/MiFuente.ttf")
  		_base = FontFile.new(); _base.data = src.data
  		_base.multichannel_signed_distance_field = true
  		_base.msdf_size = 64; _base.msdf_pixel_range = 48; _base.generate_mipmaps = true
  	var fv := FontVariation.new(); fv.base_font = _base
  	# Fuente variable: fija el grosor (si no, MSDF usa el por defecto).
  	fv.variation_opentype = {TextServerManager.get_primary_interface().name_to_tag("wght"): 700 if bold else 500}
  	fv.fallbacks = [load("res://fonts/DejaVuSans.ttf")]  # símbolos que la fuente no tiene
  	_fonts[bold] = fv; return fv
  ```
- Aplícala a los `Label3D` de daño, los `Label` grandes y los títulos animados. Las letras pequeñas de la UI se quedan como están.
- En la carga, calienta los glifos con una `Label3D` que contenga dígitos, signos y el alfabeto (con ñ y tildes).
- **Verificación**: en el combate ya no aparecen `1024x1024Df6410`.

### 4. Sombras baratas (S1–S3)
- Sol `SHADOW_ORTHOGONAL` con 24 m en la arena, atlas de 1024, `soft_shadow_filter_quality=0` y `limits/opengl/max_lights_per_object` bajo.
- **Partículas sin sombra**: conecta `get_tree().node_added` mientras dura la escena y pon `cast_shadow = OFF` a todo `CPUParticles3D`/`GPUParticles3D` que cuelgue del mundo 3D. Desconéctalo en `tree_exiting`. *Caso: la pasada de sombras bajó de 120–248k a 32k triángulos y se ve igual.*

### 5. Calidad automática web (W3, A1)
- Un autoload que toma la mediana de 60 fotogramas (`Time.get_ticks_usec`), ignorando los de más de 250 ms.
  - Si va lenta (> 22 ms) dos veces seguidas, baja un nivel.
  - Si va rápida (< 14,5 ms) 12 veces seguidas, sube uno.
  - Si bajar no mejora al menos un 10 %, deshace y bloquea ese contexto. Si subir vuelve a ir lento, deshace y bloquea.
- **3D**: `scaling_3d_scale = clamp(min(0.8, sqrt(presupuesto_px / área)), 0.35, 1)`, con presupuestos de 691k/500k/360k/260k píxeles.
- **2D/mapa**: primero `devicePixelRatio` 1; después `CONTENT_SCALE_MODE_VIEWPORT` (720p).
- **Nunca** pongas `devicePixelRatio` por debajo de 1: Godot web descuadra y amplía la imagen.
- En Opciones, una fila «Nitidez: Auto / Alta / Media / Baja / Mínima», guardada en `user://`.
- Para probar, añade una bandera (`--lento`) que baje el umbral y fuerce el camino de bajada.

### 6. Build con hilos y audio
- Exporta con `variant/thread_support=true` si el host sirve COOP/COEP (`crossOriginIsolated === true`). El audio se mezcla en su hilo y no se corta con los tirones.
- Si la música no suena en modo Sample, usa `audio/general/default_playback_type.web=0` (Stream).

### 7. Descarga más pequeña (R3)
- Pon `size_limit` en los `.import` de las texturas grandes (1024 o 512).
- Excluye del preset lo que la web no usa: modos, idiomas y vídeos que no salen.
- Música en OGG con la calidad justa.
- Compresión de texturas para web: `for_mobile` (ETC2/ASTC) solo si mides que compensa; en escritorio WebGL basta con S3TC.

## Trampas del navegador
- **Tocar un nodo ya liberado cuelga el wasm** con `RuntimeError: function signature mismatch`. En nativo solo es un error «previously freed». Guarda `instance_id` y comprueba con `instance_from_id`/`is_instance_valid` **antes** de llamar a cualquier método (`has`, `is_in_group`…).
- Los hosts de juegos (patch.gg, itch) pueden prohibir peticiones a otros dominios: quita los avisos de actualización y la telemetría propia.
- En los heredocs de bash dentro de scripts de Python, `\t` y `\n` se convierten en caracteres reales y rompen el script. En los parches de sincronización, usa `chr(9)`/`chr(10)` o edita el archivo directamente.
- En Compatibility, `Viewport.get_render_info(RENDER_INFO_TYPE_SHADOW, RENDER_INFO_DRAW_CALLS_IN_FRAME)` da 0. Usa `RENDER_INFO_PRIMITIVES_IN_FRAME` para medir la pasada de sombras.
- La primera carga con caché vacía puede tardar más de 40 s en compilar. Mide también la segunda visita y enseña una barra de progreso.

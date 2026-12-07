# Godot 4: herramientas, APIs y trampas

## Sonda genérica (copiar a `scripts/test/sonda_rendimiento.gd` + escena con un `Node` y este script)
Mide cualquier escena del juego. Úsala con ventana, **nunca `--headless`** (sin GPU no hay nada que medir):
```
engine/godot --path project res://scenes/test/sonda_rendimiento.tscn -- --escena=res://scenes/nivel.tscn --secs=6
  --ocultar=Multitud,Arboles   oculta nodos por nombre (prefijo) para el A/B
  --sin-sombra                 sol y luces sin sombra
  --sin-efecto=ssao,ssil,glow,ssr,niebla,msaa,cielo,particulas
  --escala=0.25                resolución interna (¿coste de píxeles o de vértices?)
  --lod-bias=0.001|1000        fuerza el LOD más bajo o el más alto
  --desglose                   triángulos y superficies por grupo de nodos
  --captura=ruta.png           imagen de la cámara al empezar a medir
```
```gdscript
extends Node
## Sonda de rendimiento genérica: ms/frame, ms de GPU y CPU de render, draw calls y A/B por flags (ver godot.md).

func _arg(k: String, d: String) -> String:
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--%s=" % k):
			return a.split("=")[1]
	return d

func _ready() -> void:
	_run.call_deferred()

func _run() -> void:
	Engine.max_fps = 0
	DisplayServer.window_set_vsync_mode(DisplayServer.VSYNC_DISABLED)
	var world := (load(_arg("escena", "")) as PackedScene).instantiate()
	add_child(world)
	for i in 150:  # carga, entradas, compilación de shaders
		await get_tree().process_frame
	var env: Environment = null
	for we in get_tree().root.find_children("*", "WorldEnvironment", true, false):
		env = (we as WorldEnvironment).environment
	var cam := get_viewport().get_camera_3d()
	if cam and cam.environment:
		env = cam.environment
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--ocultar="):
			for nm in a.split("=")[1].split(","):
				for n in get_tree().root.find_children(nm + "*", "Node3D", true, false):
					(n as Node3D).visible = false
		elif a == "--sin-sombra":
			for l in get_tree().root.find_children("*", "Light3D", true, false):
				(l as Light3D).shadow_enabled = false
		elif a.begins_with("--escala="):
			get_viewport().scaling_3d_scale = float(a.split("=")[1])
		elif a.begins_with("--lod-bias="):
			for g in get_tree().root.find_children("*", "GeometryInstance3D", true, false):
				(g as GeometryInstance3D).lod_bias = float(a.split("=")[1])
		elif a.begins_with("--sin-efecto=") and env:
			for e in a.split("=")[1].split(","):
				match e:
					"ssao": env.ssao_enabled = false
					"ssil": env.ssil_enabled = false
					"glow": env.glow_enabled = false
					"ssr": env.ssr_enabled = false
					"niebla": env.volumetric_fog_enabled = false
					"msaa": get_viewport().msaa_3d = Viewport.MSAA_DISABLED
					"cielo": env.background_mode = Environment.BG_COLOR
					"particulas":
						for p in get_tree().root.find_children("*", "GPUParticles3D", true, false):
							(p as Node3D).visible = false
	for i in 20:
		await get_tree().process_frame
	if "--desglose" in OS.get_cmdline_user_args():
		_desglose(world)
	var cap := _arg("captura", "")
	if cap != "":
		await RenderingServer.frame_post_draw
		get_viewport().get_texture().get_image().save_png(cap)
	var vrid := get_viewport().get_viewport_rid()
	RenderingServer.viewport_set_measure_render_time(vrid, true)
	print("SONDA_MEDIR_INICIO")  # el perfil por pasadas solo promedia desde aquí
	var secs := float(_arg("secs", "6"))
	var t0 := Time.get_ticks_usec()
	var f := 0
	var gpu := 0.0
	var cpu := 0.0
	var dc := 0
	var prim := 0
	while Time.get_ticks_usec() - t0 < secs * 1e6:
		await get_tree().process_frame
		f += 1
		gpu += RenderingServer.viewport_get_measured_render_time_gpu(vrid)
		cpu += RenderingServer.viewport_get_measured_render_time_cpu(vrid)
		dc += RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_DRAW_CALLS_IN_FRAME)
		prim += RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_PRIMITIVES_IN_FRAME)
	var ms := (Time.get_ticks_usec() - t0) / 1000.0 / f
	print("SONDA ms/frame=%.2f gpu_ms=%.2f cpu_render_ms=%.2f drawcalls=%d primitivas=%d" % [ms, gpu / f, cpu / f,
			dc / f, prim / f])
	get_tree().quit()

func _desglose(root: Node) -> void:
	var g := {}
	for n in root.find_children("*", "GeometryInstance3D", true, false):
		var mesh: Mesh = null
		var count := 1
		if n is MeshInstance3D:
			mesh = (n as MeshInstance3D).mesh
		elif n is MultiMeshInstance3D and (n as MultiMeshInstance3D).multimesh:
			mesh = (n as MultiMeshInstance3D).multimesh.mesh
			count = (n as MultiMeshInstance3D).multimesh.instance_count
		if mesh == null or not (n as Node3D).is_visible_in_tree():
			continue
		var tris := 0
		for s in mesh.get_surface_count():
			var ilen := mesh.surface_get_array_index_len(s)
			tris += (ilen if ilen > 0 else mesh.surface_get_array_len(s)) / 3
		var key := "%s/%s" % [n.get_parent().name, String(n.name).rstrip("0123456789_")]
		g[key] = int(g.get(key, 0)) + tris * count
	var keys := g.keys()
	keys.sort_custom(func(a, b): return g[a] > g[b])
	for k in keys.slice(0, 25):
		print("DESGLOSE %-40s tris=%d" % [k, g[k]])
```
Adáptala al juego: algunas escenas necesitan saltar menús o entradas (en el caso de fútbol: `flow_menus`, `auto_start` y `entrance.skip()`).

## Perfil por pasadas de GPU (bash)
```bash
# gprof.sh etiqueta [args de la sonda...] -> ms medios por pasada (solo fotogramas de la medida)
timeout 60 engine/godot --gpu-profile --path project res://scenes/test/sonda_rendimiento.tscn -- --secs=4 "$@" 2>&1 | awk -v L="$1" '
/SONDA_MEDIR_INICIO/ { on=1 }
/GPU PROFILE \(total/ && on { n++; match($0,/total [0-9.]+/); t+=substr($0,RSTART+6,RLENGTH-6) }
/^\t-/ && on { split($0,a,": "); k=a[1]; sub(/^\t-/,"",k); v=a[2]; sub(/ms/,"",v); s[k]+=v }
END { printf "== %s total=%.2f | ", L, t/n; for (k in s) if (s[k]/n > 0.25) printf "%s=%.2f | ", k, s[k]/n; print "" }'
```
Las pasadas típicas de Forward+ son: `Depth Pre-Pass`, `Opaque Pass` (incluye iluminación y lectura de sombras), `Directional/SpotLight Shadows`, `Process SSAO/SSIL`, `Glow`, `Tonemap` y `Compositor Effects`.

## A/B visual en el mismo instante
Pausa el árbol (`get_tree().paused = true` y la sonda en `PROCESS_MODE_ALWAYS`), espera 3 `frame_post_draw`, guarda la captura A, cambia una sola cosa, espera 3 fotogramas más y guarda la B. Compara con Python/PIL: diferencia media y máxima, y el porcentaje de píxeles por encima de 6. Ojo: los shaders que usan `TIME` siguen animándose en pausa, así que su diferencia no cuenta.

## APIs útiles
- `RenderingServer.viewport_set_measure_render_time(rid, true)` y luego `viewport_get_measured_render_time_gpu/cpu(rid)`: ms reales (base de la resolución dinámica).
- `GeometryInstance3D.lod_bias`, `visibility_range_begin/end/fade_mode` y `Viewport.mesh_lod_threshold` (en píxeles).
- `ArrayMesh.add_surface_from_arrays(prim, arrays, [], lods, flags)`: `lods` = {umbral: PackedInt32Array}. La selección compara `error × escala / distancia` con `mesh_lod_threshold / ancho del viewport`. Para pasar de nivel a una distancia D a 1080p: umbral ≈ D / 1150.
- `ImporterMesh.generate_lods(180, 180, [])` + `get_surface_lod_indices/size`: simplificación (meshoptimizer) que conserva los vértices.
- `Mesh.ARRAY_CUSTOM_RGBA_HALF` y `ARRAY_CUSTOM_RGBA8_UNORM` (los datos van como `PackedByteArray` con `encode_half`), más `Mesh.ARRAY_FLAG_COMPRESS_ATTRIBUTES` (posición y normal en 16 bits).
- SubViewport con `render_target_update_mode = UPDATE_ONCE` + `ColorRect` con shader `canvas_item`, `await RenderingServer.frame_post_draw` ×2, `get_texture().get_image()`, `generate_mipmaps()` y `ImageTexture`: horneado en GPU al cargar.
- Shaders: `#include "res://...gdshaderinc"` para compartir código; `varying flat` para un color por triángulo.

## Trampas encontradas
- **Shaders que se liberan solos (tirones que se repiten):** Godot libera el shader y los pipelines de un `StandardMaterial3D` / `ParticleProcessMaterial` cuando desaparece el último objeto que lo usa. Calentar no basta: el siguiente orbe, ítem o efecto que se crea por código lo recompila en pleno juego (caso medido: 300–470 ms en **cada** aparición). Solución: **materiales residentes**, es decir, guardar en un array estático una referencia a cada material dibujado durante el calentamiento, y en el calentamiento crear los objetos reales (no solo emitir sus señales).
- **Sonda de tirones**: registra cada fotograma > 25 ms con los eventos del juego de los últimos 400 ms y el delta de `Performance.PIPELINE_COMPILATIONS_*`. Ese monitor se actualiza un fotograma tarde: suma el del fotograma siguiente al tirón. Arranca la sonda igual que el juego real (con todas las precargas y calentamientos), o medirás tirones que el jugador no tiene.
- Medir con el tope de FPS de un nivel de calidad (60) hace creer que «Bajo ≈ Alto». La sonda pone `max_fps = 0` y vsync apagado.
- El perfil `--gpu-profile` imprime desde el arranque: promediar sin marcar el inicio diluye los A/B.
- Cambiar código mientras corre una tanda de medidas: las siguientes miden otra cosa. Espera a que acabe.
- `Performance.TIME_PHYSICS_PROCESS` da valores sin sentido en la sonda: para la CPU, mide el ms/frame con `--escala=0.25`.
- El LOD de un MultiMesh se elige por el AABB del nodo entero: hay que partir en bloques.
- Los umbrales de LOD por defecto (error de 1 px) casi nunca cambian de nivel en multitudes o decoración: fíjalos por distancia.
- `class_name` nuevo: ejecutar `--headless --path project --import` antes de los tests, o no se encuentra la clase.
- `PackedStringArray` no tiene `any()`; `bool(null)` falla: compara con `!= true`.
- En `canvas_item`, `source_color` no convierte a lineal como en `spatial`: conviértelo a mano para que el horneado coincida.
- Los tests que comprueban la calidad por defecto deben ignorar la calidad guardada por el jugador (`GraphicsQuality.chosen = -1` y restaurar al final).

## Plantilla de resolución dinámica y calidad automática
Un nodo en un autoload que no hace nada en headless ni con la calidad forzada por línea de comandos (las sondas):
- **Ventana de 1 s** con la media de ms de GPU, ignorando 3 s tras cambiar de escena, sin cámara 3D o en pausa.
- **Calidad automática:** solo si el jugador nunca eligió calidad. Usa la mediana de 8 ventanas: más de 22 ms baja 1 nivel y más de 32 ms baja 2. Se guarda y no se repite.
- **Resolución dinámica:** si la media pasa de 15 ms, `factor -= 0,05` (0,10 si pasa de 19,5), con un mínimo de 0,75. Si baja de 11,5 ms, `factor += 0,05`. Aplica `scaling_3d_scale = escala_del_nivel × factor`, con FSR en PC y bilineal en móvil.
- La lógica de decisión va en una función pura `feed(ms)` para poder testearla sin GPU.

## Sonda de dibujo y de sombras (`herramientas/draw_logger.gd`)
Un `Node` en `PROCESS_MODE_ALWAYS`, activado con una bandera (`--drawlog`). Imprime:
- cada 0,25 s, por cada `SubViewport` 3D: llamadas, objetos y triángulos **visibles** frente a los de la **pasada de sombras** (`get_render_info(RENDER_INFO_TYPE_SHADOW, ...)`);
- cada pocos segundos, la lista de proyectores de sombra con sus triángulos y distancia.
Con esa lista se ve enseguida qué proyecta sombra sin necesidad (partículas, decoración lejana). *Caso LOCURA: las partículas doblaban la pasada de sombras.*

## Más trampas (LOCURA, Godot 4.7)
- **`Shader.new()` en cada efecto**: cada objeto `Shader` compila su propio programa aunque el código sea idéntico. Usa una caché `{código: Shader}`.
- **Las partículas proyectan sombra por defecto**, y cada partícula se dibuja en la pasada de sombras con toda su malla.
- **Renderer Mobile frente a Forward+** en un juego estilizado: de 19 a 32 fps en una GTX 1050, con ~1 % de diferencia visual. Prueba siempre el renderer antes de recortar efectos.
- **Texturas horneadas en tiempo de ejecución** (hojas de sprites de un horneador): comprímelas con `Image.compress` (S3TC/ETC2/ASTC). Caso: de 2,5 GB a 0,9 GB de VRAM.
- **Textos grandes o animados**: cada tamaño y escala crea glifos nuevos y sube páginas de 1024². Usa una fuente MSDF (código en `web.md`); en PC también ahorra.
- **Calentamiento con otro `Environment`**: compila variantes que la escena no usa, y el tirón sigue. Calienta con el mismo cielo, la misma niebla y el mismo glow.
- Los avisos «Target and up vectors are colinear» durante un calentamiento suelen venir de un `look_at` con la cámara vertical: no afectan al rendimiento.

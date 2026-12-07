extends Node
## Sonda de dibujo (activar con una bandera, p. ej. --drawlog): cada 0,25 s imprime llamadas de dibujo visibles vs. de sombras de cada viewport 3D,
## y los mayores proyectores de sombra (MeshInstance3D con cast_shadow) por nombre.

var _t := 0.0
var _n := 0
var _big := false

func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS

func _process(d: float) -> void:
	_t += d
	if _t < 0.25:
		return
	_t = 0.0
	_n += 1
	for vp in _vps(get_tree().root):
		var vis: int = vp.get_render_info(Viewport.RENDER_INFO_TYPE_VISIBLE, Viewport.RENDER_INFO_DRAW_CALLS_IN_FRAME)
		var sh: int = vp.get_render_info(Viewport.RENDER_INFO_TYPE_SHADOW, Viewport.RENDER_INFO_DRAW_CALLS_IN_FRAME)
		var vo: int = vp.get_render_info(Viewport.RENDER_INFO_TYPE_VISIBLE, Viewport.RENDER_INFO_OBJECTS_IN_FRAME)
		var so: int = vp.get_render_info(Viewport.RENDER_INFO_TYPE_SHADOW, Viewport.RENDER_INFO_OBJECTS_IN_FRAME)
		var pv: int = vp.get_render_info(Viewport.RENDER_INFO_TYPE_VISIBLE, Viewport.RENDER_INFO_PRIMITIVES_IN_FRAME)
		var ps: int = vp.get_render_info(Viewport.RENDER_INFO_TYPE_SHADOW, Viewport.RENDER_INFO_PRIMITIVES_IN_FRAME)
		if ps > 150000: _big = true
		print("DRAWLOG %s vis=%d/%dobj/%dk tri  sombra=%d/%dobj/%dk tri" % [vp.name, vis, vo, pv / 1000, sh, so, ps / 1000])
	if _n % 4 == 1 or _big:
		_big = false
		var casters := {}
		_casters(get_tree().root, casters)
		var keys := casters.keys()
		keys.sort_custom(func(a, b): return casters[a] > casters[b])
		var s := "DRAWLOG proyectores:"
		for k in keys.slice(0, 80):
			s += " %s=%d" % [k, casters[k]]
		print(s)

func _vps(n: Node) -> Array:
	var out := []
	if n is SubViewport and (n as SubViewport).find_world_3d() != null and n.get_parent() is SubViewportContainer:
		out.append(n)
	for c in n.get_children():
		out.append_array(_vps(c))
	return out

func _casters(n: Node, acc: Dictionary) -> void:
	if n is GeometryInstance3D and n.is_visible_in_tree() and n.cast_shadow != GeometryInstance3D.SHADOW_CASTING_SETTING_OFF:
		var tris := 0
		if n is MeshInstance3D and n.mesh:
			for si in n.mesh.get_surface_count():
				var arr: Array = n.mesh.surface_get_arrays(si)
				var idx = arr[Mesh.ARRAY_INDEX]
				tris += (idx.size() if idx != null else arr[Mesh.ARRAY_VERTEX].size()) / 3
		var k: String = "%s[%s %.0fm %dtri]" % [n.name, n.get_class(), (n as Node3D).global_position.length(), tris]
		if n is MultiMeshInstance3D and n.multimesh:
			k += "x%d" % n.multimesh.visible_instance_count
		acc[k] = tris
	for c in n.get_children():
		_casters(c, acc)

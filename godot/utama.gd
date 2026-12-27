extends Node3D
# Tes Godot: ruang tamu (diekspor dari three.js), kucing berlari, berhenti, lalu berganti ekspresi (3 detik).

var kucing: Node3D
var kamera: Camera3D
var waktu := 0.0
var anim: AnimationPlayer
var wajah: Array = []
var ekspresi := "netral"
var gerakan := ""
var halus := false   # true kalau renderer Forward+ (bayangan lembut)

const LAJU_EKSPRESI := 0.15
const EKSPRESI := ["senang", "tertawa", "kaget", "marah", "sedih", "takut", "licik"]

func muat(jalur: String) -> Node3D:
	var dok := GLTFDocument.new()
	var isi := GLTFState.new()
	var galat := dok.append_from_file(jalur, isi)
	if galat != OK:
		push_error("Gagal memuat %s (%d)" % [jalur, galat])
		get_tree().quit(1)
		return Node3D.new()
	var node := dok.generate_scene(isi)
	add_child(node)
	return node

func semua_mesh(n: Node, hasil: Array) -> Array:
	if n is MeshInstance3D:
		hasil.append(n)
	for anak in n.get_children():
		semua_mesh(anak, hasil)
	return hasil

func lampu(posisi: Vector3, warna: Color, kuat: float, jauh: float, bayang := false) -> void:
	var l := OmniLight3D.new()
	l.position = posisi
	l.light_color = warna
	l.light_energy = kuat
	l.omni_range = jauh
	l.shadow_enabled = bayang
	if halus:
		l.light_size = 0.45
	add_child(l)

func main(nama: String) -> void:
	if gerakan == nama:
		return
	gerakan = nama
	anim.play(nama, 0.2)

func gerak_wajah(langkah: float) -> void:
	for m in wajah:
		for nama in EKSPRESI:
			var i: int = m.find_blend_shape_by_name(nama)
			if i >= 0:
				var tuju := 1.0 if nama == ekspresi else 0.0
				m.set_blend_shape_value(i, move_toward(m.get_blend_shape_value(i), tuju, langkah))

func _ready() -> void:
	halus = RenderingServer.get_rendering_device() != null
	var akar := ProjectSettings.globalize_path("res://")
	var ruang := muat(akar + "ruangTamu.glb")
	for m in semua_mesh(ruang, []):
		var ukuran: Vector3 = m.get_aabb().size
		if max(ukuran.x, max(ukuran.y, ukuran.z)) > 13.0:   # dinding, lantai, plafon tidak membuat bayangan
			m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF

	kucing = muat(akar + "../karakter/kucing/badan.glb")
	kucing.scale = Vector3.ONE * 0.6
	for m in semua_mesh(kucing, []):
		for i in m.mesh.get_surface_count():
			var bahan = m.get_active_material(i)
			if bahan is BaseMaterial3D:
				var kartun: BaseMaterial3D = bahan.duplicate()
				kartun.diffuse_mode = BaseMaterial3D.DIFFUSE_TOON
				kartun.specular_mode = BaseMaterial3D.SPECULAR_DISABLED
				m.set_surface_override_material(i, kartun)
	for m in semua_mesh(kucing, []):
		if m.find_blend_shape_by_name("kaget") >= 0:
			wajah.append(m)
	anim = kucing.find_children("*", "AnimationPlayer", true, false)[0]
	anim.get_animation("run").loop_mode = Animation.LOOP_LINEAR

	var lingkungan := Environment.new()
	lingkungan.background_mode = Environment.BG_COLOR
	lingkungan.background_color = Color("2a1c18")
	lingkungan.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	lingkungan.ambient_light_color = Color("d8c4b4")
	lingkungan.ambient_light_energy = 0.28
	lingkungan.tonemap_mode = Environment.TONE_MAPPER_ACES
	lingkungan.tonemap_exposure = 0.8
	if halus:
		lingkungan.ssao_enabled = true
		lingkungan.ssao_radius = 0.7
		lingkungan.ssao_intensity = 1.6
	var we := WorldEnvironment.new()
	we.environment = lingkungan
	add_child(we)

	var matahari := DirectionalLight3D.new()
	matahari.light_color = Color("ffe4c8")
	matahari.light_energy = 0.35
	matahari.shadow_enabled = true
	if halus:
		matahari.light_angular_distance = 3.0
	matahari.directional_shadow_max_distance = 30.0
	add_child(matahari)
	matahari.look_at_from_position(Vector3(4, 8, 10), Vector3.ZERO)
	lampu(Vector3(0.75, 0.9, -3.0), Color("ff7a2a"), 0.7, 5)
	lampu(Vector3(-0.9, 4.9, -1.2), Color("ffd9a0"), 0.55, 8, true)
	lampu(Vector3(3.75, 1.85, -2.3), Color("ffb45e"), 0.55, 6, true)
	lampu(Vector3(5.4, 3.8, -5.2), Color("ffa060"), 0.7, 7)

	kamera = Camera3D.new()
	kamera.fov = 40
	add_child(kamera)
	_process(0)

func _process(delta: float) -> void:
	waktu += delta
	# 0-1,2 detik lari, lalu berhenti menghadap kamera: kaget, lalu licik.
	var lari := clampf(waktu / 1.2, 0.0, 1.0)
	kucing.position = Vector3(lerpf(-4.0, 0.0, lari), 0, 1.2)
	kucing.rotation.y = PI / 2 * (1.0 - smoothstep(1.1, 1.35, waktu))
	if waktu < 1.2:
		main("run")
		ekspresi = "netral"
	elif waktu < 2.15:
		main("surprised")
		ekspresi = "kaget"
	else:
		main("idle")
		ekspresi = "licik"
	gerak_wajah(delta / LAJU_EKSPRESI)
	var t := smoothstep(1.0, 2.6, waktu)
	var titik := Vector3(0, 2.0, 0).lerp(Vector3(0, 1.25, 1.2), t)
	kamera.look_at_from_position(Vector3(-0.8, 3.0, 9.6).lerp(Vector3(0.0, 1.7, 5.0), t), titik)

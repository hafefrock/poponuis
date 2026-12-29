# Panggung film: memuat ruangan dan karakter, menjalankan satu adegan, mencatat suara.
#   godot --path godot ... -- <film> <adegan.gd> [suara.json]
extends "res://efek.gd"

const Mocap := preload("res://mocap.gd")
const Karakter := preload("res://karakter.gd")
const Tempat := preload("res://tempat.gd")
const BATAS := 600.0   # pengaman: satu adegan paling lama 10 menit

var kamera_obj := Camera3D.new()
var lihat := Vector3(0, 1.6, 0)
var _posisi := Vector3(0, 2.2, 10)   # posisi kamera tanpa getaran
var waktu := 0.0
var halus := false          # true kalau renderer Forward+ (bayangan lembut)
var daftar_karakter: Array = []
var daftar_suara: Array = []
var daftar_musik: Array = []
var _tunggu: Array = []     # [sisa detik, sinyal]
var _kamera = null          # gerak kamera yang sedang berjalan
var _ikut = null            # kamera sedang mengikuti karakter
var _file_suara := ""

func _ready() -> void:
	halus = RenderingServer.get_rendering_device() != null
	kamera_obj.fov = 40
	add_child(kamera_obj)
	_pinggir_gelap()
	kamera_obj.position = _posisi
	var arg := OS.get_cmdline_user_args()
	var film := arg[0] if arg.size() > 0 else "kejar"
	var berkas := arg[1] if arg.size() > 1 else "kejar.gd"
	_file_suara = arg[2] if arg.size() > 2 else ""
	var naskah: GDScript = load("res://film/%s/%s" % [film, berkas])
	if naskah == null or not naskah.can_instantiate():
		push_error("Adegan tidak ditemukan: %s/%s" % [film, berkas])
		get_tree().quit(1)
		return
	_jalankan(naskah.new())

# Pinggir gambar sedikit gelap (gaya Pixar + The Bad Guys)
func _pinggir_gelap() -> void:
	var sh := Shader.new()
	sh.code = """shader_type canvas_item;
void fragment() {
	float d = length((UV - 0.5) * vec2(1.0, 0.85));
	COLOR = vec4(0.008, 0.003, 0.012, smoothstep(0.38, 0.75, d) * 0.24);
}"""
	var bahan := ShaderMaterial.new()
	bahan.shader = sh
	var kotak := ColorRect.new()
	kotak.material = bahan
	kotak.set_anchors_preset(Control.PRESET_FULL_RECT)
	var lapis := CanvasLayer.new()
	lapis.layer = 1
	lapis.add_child(kotak)
	add_child(lapis)

func _jalankan(adegan: Object) -> void:
	await adegan.jalan(self)
	if _file_suara != "":
		var f := FileAccess.open(_file_suara, FileAccess.WRITE)
		f.store_string(JSON.stringify({"lama": waktu, "suara": daftar_suara, "musik": daftar_musik}))
		f.close()
	get_tree().quit()

func _muat(jalur: String) -> Node3D:
	var dok := GLTFDocument.new()
	var isi := GLTFState.new()
	var penuh := ProjectSettings.globalize_path("res://aset/" + jalur)
	if dok.append_from_file(penuh, isi) != OK:
		push_error("Gagal memuat " + penuh)
		get_tree().quit(1)
		return Node3D.new()
	var node := dok.generate_scene(isi)
	add_child(node)
	return node

# Bangun ruangan: ruangTamu, dapur, kamar, halaman
func tempat(nama: String) -> void:
	var o: Dictionary = Tempat.DAFTAR[nama]
	var ruang := _muat(nama + ".glb")
	for m in ruang.find_children("*", "MeshInstance3D", true, false):
		var u: Vector3 = m.get_aabb().size
		if max(u.x, max(u.y, u.z)) > 13.0:   # dinding, lantai, plafon tidak membuat bayangan
			m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF

	var e := Environment.new()
	e.background_mode = Environment.BG_COLOR
	e.background_color = Color(o.latar)
	e.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	e.ambient_light_color = Color(o.isi[0])
	e.ambient_light_energy = o.isi[1] * 1.35
	e.tonemap_mode = Environment.TONE_MAPPER_ACES
	e.tonemap_exposure = 1.0
	e.adjustment_enabled = true
	e.adjustment_saturation = 1.08
	if halus:
		e.ssao_enabled = true
		e.ssao_radius = 0.7
		e.ssao_intensity = 1.6
	var we := WorldEnvironment.new()
	we.environment = e
	add_child(we)

	var matahari := DirectionalLight3D.new()
	matahari.light_color = Color(o.matahari[0])
	matahari.light_energy = o.matahari[1]
	matahari.shadow_enabled = true
	matahari.directional_shadow_max_distance = 60.0 if nama == "halaman" else 30.0
	if halus:
		matahari.shadow_blur = 2.0
	add_child(matahari)
	matahari.look_at_from_position(o.matahari[2], Vector3.ZERO)

	for t in o.titik:
		var l := OmniLight3D.new()
		l.light_color = Color(t[0])
		l.light_energy = t[1]
		l.omni_range = t[2]
		l.position = Vector3(t[3], t[4], t[5])
		l.shadow_enabled = t[6]
		if halus:
			l.shadow_blur = 2.0
		add_child(l)

# Panggil karakter: poponuis, kucing, tikus. pakaian = nomor setelan (0 = polos).
# Untuk baju/celana/sepatu/sablon, pakai "kode" dari film.json sebagai nama.
func karakter(nama: String, x := 0.0, z := 0.0, pakaian := 0) -> RefCounted:
	var berkas := nama + ".glb"
	if not FileAccess.file_exists("res://aset/" + berkas):
		berkas = "%s_%d.glb" % [nama, pakaian]
	var node := _muat(berkas)
	for m in node.find_children("*", "MeshInstance3D", true, false):
		m.extra_cull_margin = 4.0
		for i in m.mesh.get_surface_count():
			var bahan = m.get_active_material(i)
			if bahan is BaseMaterial3D:
				var kartun: BaseMaterial3D = bahan.duplicate()
				kartun.diffuse_mode = BaseMaterial3D.DIFFUSE_TOON
				kartun.specular_mode = BaseMaterial3D.SPECULAR_DISABLED
				m.set_surface_override_material(i, kartun)
	Mocap.pasang(node)
	var k := Karakter.new(node)
	k.posisi(x, z)
	k.mengepul.connect(func(di): debu(di + Vector3(0, 0, 0.15), 0.13, 7, 0.5))
	k.main("idle")
	daftar_karakter.append(k)
	return k

# Keju: benda yang bisa dipantulkan dengan p.pantul
func keju(x := 0.0, y := 0.0, z := 0.0, besar := 1.0) -> Node3D:
	var bahan := StandardMaterial3D.new()
	bahan.albedo_color = Color("ffc93c")
	bahan.diffuse_mode = BaseMaterial3D.DIFFUSE_TOON
	var gelap := bahan.duplicate()
	gelap.albedo_color = Color("e39a1c")
	var bentuk := CSGCombiner3D.new()
	var irisan := CSGPolygon3D.new()
	irisan.polygon = PackedVector2Array([Vector2(-0.34, 0), Vector2(0.32, 0), Vector2(0.36, 0.05),
		Vector2(0.36, 0.3), Vector2(0.3, 0.34), Vector2(0.18, 0.31), Vector2(-0.33, 0.06), Vector2(-0.36, 0.02)])
	irisan.depth = 0.34
	irisan.position.z = 0.17
	irisan.material = bahan
	bentuk.add_child(irisan)
	for lubang in [[-0.08, 0.07, 0.17, 0.07], [0.2, 0.2, 0.17, 0.08], [0.24, 0.06, 0.17, 0.045], [0.36, 0.17, 0.0, 0.07], [0.06, 0.19, 0.04, 0.065]]:
		var bola := CSGSphere3D.new()
		bola.operation = CSGShape3D.OPERATION_SUBTRACTION
		bola.radius = lubang[3]
		bola.radial_segments = 16
		bola.position = Vector3(lubang[0], lubang[1], lubang[2])
		bola.material = gelap
		bentuk.add_child(bola)
	bentuk.position = Vector3(x, y, z)
	bentuk.scale = Vector3.ONE * besar
	add_child(bentuk)
	return bentuk

# Bunyi dari Src/suara.js: tik pop ding boing kaget syut siulJatuh gedebuk plak gubrak pecah bintang cicit meong hmm langkah gagal
# Ini hanya EFEK suara. Untuk musik pakai musik() di bawah, jangan suara("musik...").
func suara(nama: String, durasi := 0.0) -> void:
	var s := {"nama": nama, "t": waktu}
	if durasi > 0.0:
		s["durasi"] = durasi
	daftar_suara.append(s)

# Musik dengan alat sungguhan (Src/musik.mjs): santai mengendap kejar kalah menang
func musik(nama: String, durasi: float, variasi := 0) -> void:
	daftar_musik.append({"nama": nama, "t": waktu, "durasi": durasi, "variasi": variasi})

# await p.tunggu(detik)
func tunggu(detik: float) -> Signal:
	var j := Jeda.new()
	_tunggu.append([detik, j])
	return j.selesai

# Pindahkan kamera. detik = 0 berarti potong langsung.
func kamera(posisi: Vector3, titik: Vector3, detik := 0.0) -> void:
	_ikut = null
	if detik <= 0.0:
		_kamera = null
		_posisi = posisi
		kamera_obj.position = posisi
		lihat = titik
		kamera_obj.look_at(lihat)
	else:
		_kamera = {"p0": _posisi, "l0": lihat, "p1": posisi, "l1": titik, "t": 0.0, "d": detik}

# Potong ke bidikan dekat wajah. jarak = sejauh apa, samping = geser sudut pandang.
func dekat(k, jarak := 3.0, samping := 0.5) -> void:
	var tinggi: float = 1.0
	for t in k.objek.find_children("*", "Skeleton3D", true, false):
		var i: int = t.find_bone("Head")
		if i >= 0:
			tinggi = (t.global_transform * t.get_bone_global_pose(i).origin).y + 0.25 * k.objek.scale.y
			break
	var muka := Vector3(sin(k._arah), 0, cos(k._arah))
	var sisi := Vector3(muka.z, 0, -muka.x)
	var titik: Vector3 = Vector3(k.objek.position.x, tinggi, k.objek.position.z)
	var dari: Vector3 = titik + muka * jarak + sisi * samping + Vector3(0, 0.15, 0)
	dari.z = minf(dari.z, 9.6)
	kamera(dari, titik)
	kamera(dari.lerp(titik, 0.1), titik, 2.5)     # maju pelan supaya hidup

# Kamera mengikuti satu atau beberapa karakter, sampai p.kamera dipanggil lagi.
func ikuti(karakter: Array, jarak := 7.5, tinggi := 2.6) -> void:
	_kamera = null
	_ikut = {"k": karakter, "jarak": jarak, "tinggi": tinggi}

func _ikuti_karakter(delta: float) -> void:
	var tengah := Vector3.ZERO
	for k in _ikut.k:
		tengah += k.objek.position
	tengah /= _ikut.k.size()
	var h := minf(1.0, delta * 3.5)
	_posisi = _posisi.lerp(Vector3(tengah.x * 0.7, _ikut.tinggi, minf(9.6, tengah.z + _ikut.jarak)), h)
	lihat = lihat.lerp(Vector3(tengah.x, 1.3, tengah.z), h)

func _process(delta: float) -> void:
	waktu += delta
	if waktu > BATAS:
		push_error("Adegan terlalu lama. Cek await yang tidak pernah selesai.")
		get_tree().quit(1)
		return
	for k in daftar_karakter:
		k.perbarui(delta)
	if _kamera != null:
		_kamera.t += delta
		var h := smoothstep(0.0, 1.0, _kamera.t / _kamera.d)
		_posisi = _kamera.p0.lerp(_kamera.p1, h)
		lihat = _kamera.l0.lerp(_kamera.l1, h)
		if _kamera.t >= _kamera.d:
			_kamera = null
	if _ikut != null:
		_ikuti_karakter(delta)
	_jalankan_efek(delta)
	kamera_obj.position = _posisi
	kamera_obj.look_at(lihat)
	kamera_obj.position += guncang
	for item in _tunggu.duplicate():
		item[0] -= delta
		if item[0] <= 0.0:
			_tunggu.erase(item)
			item[1].selesai.emit()

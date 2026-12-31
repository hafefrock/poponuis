# Panggung film: memuat ruangan dan karakter, menjalankan satu adegan, mencatat suara.
#   godot --path godot ... -- <film> <adegan.gd> [suara.json]
extends "res://efek.gd"

const Jalur := preload("res://jalur.gd")
const Mocap := preload("res://mocap.gd")
const Karakter := preload("res://karakter.gd")
const Tempat := preload("res://tempat.gd")
const Pegang := preload("res://pegang.gd")
const BATAS := 600.0   # pengaman: satu adegan paling lama 10 menit

var kamera_obj := Camera3D.new()
var lihat := Vector3(0, 1.6, 0)
var _posisi := Vector3(0, 2.2, 10)   # posisi kamera tanpa getaran
var waktu := 0.0
var tegak := false         # video 9:16
var halus := false          # true kalau renderer Forward+ (bayangan lembut)
var daftar_karakter: Array = []
var daftar_suara: Array = []
var daftar_musik: Array = []
var _tunggu: Array = []     # [sisa detik, sinyal]
var _kamera = null          # gerak kamera yang sedang berjalan
var _ikut = null            # kamera sedang mengikuti karakter
var _file_suara := ""
var _pegangan := {}         # karakter -> benda yang sedang dipegang

func _ready() -> void:
	halus = RenderingServer.get_rendering_device() != null
	var ukuran := get_viewport().get_visible_rect().size
	tegak = ukuran.y > ukuran.x
	kamera_obj.fov = 52 if tegak else 40     # fov tegak lurus; layar tegak sempit ke samping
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
var jalur = null
var _tembok: TriangleMesh = null   # bentuk ruangan, untuk memeriksa pandangan kamera

func tempat(nama: String) -> void:
	var o: Dictionary = Tempat.DAFTAR[nama]
	var ruang := _muat(nama + ".glb")
	for m in ruang.find_children("*", "MeshInstance3D", true, false):
		var u: Vector3 = m.get_aabb().size
		if max(u.x, max(u.y, u.z)) > 13.0:   # dinding, lantai, plafon tidak membuat bayangan
			m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF

	jalur = Jalur.new(ruang)
	_tembok = _bentuk_ruang(ruang)
	for k in daftar_karakter:
		k.jalur = jalur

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
	k.jalur = jalur
	k.jari_badan = {"tikus": 0.24, "kucing": 0.32}.get(nama, 0.42)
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

# ---- Memegang benda dengan kedua tangan ----
# Ukuran pegangan diambil dari benda.set_meta: "pegang_tinggi" (titik pegang di atas titik asal
# benda), "pegang_lebar" (setengah lebar), "pegang_miring" (radian, supaya tidak menutupi muka).

# Tangan menjulur ke benda, lalu benda ditarik ke depan dada. Dekatkan karakter ke benda dulu.
func ambil(k, benda: Node3D, detik := 0.8) -> Signal:
	var g := _pegangan_baru(k, benda)
	var asal := benda.position
	var miring := benda.rotation.z
	return animasikan(detik, func(u, _d):
		g.julur = smoothstep(0.0, 0.4, u)
		g.tarik = smoothstep(0.45, 1.0, u)
		g.asal = asal
		g.miring_asal = miring)

# Langsung sudah memegang (misalnya di awal adegan)
func pegang(k, benda: Node3D) -> void:
	var g := _pegangan_baru(k, benda)
	g.julur = 1.0
	g.tarik = 1.0

# Benda melayang melengkung ke arah karakter, tangannya terangkat menyambut
func tangkap(k, benda: Node3D, tinggi := 1.5, detik := 1.0, putar := 1.0) -> Signal:
	var g := _pegangan_baru(k, benda)
	g.asal = benda.position
	g.lempar = tinggi
	g.putar = putar
	return animasikan(detik, func(u, _d):
		g.julur = smoothstep(0.35, 0.85, u)
		g.tarik = u)

# Lepaskan: benda tetap di tempatnya, lengan kembali ke animasi biasa
func lepas(k) -> void:
	if _pegangan.has(k):
		for m in _pegangan[k].lengan:
			m.queue_free()
		_pegangan.erase(k)

func _pegangan_baru(k, benda: Node3D) -> Dictionary:
	lepas(k)
	var lengan: Array = []
	for t in k.objek.find_children("*", "Skeleton3D", true, false):
		if t.find_bone("UpperArm_L") >= 0:
			var m := Pegang.new()
			m.influence = 0.0
			t.add_child(m)
			lengan.append(m)
	assert(not lengan.is_empty(), "Karakter tidak punya lengan untuk memegang")
	var g := {"benda": benda, "lengan": lengan, "julur": 0.0, "tarik": 0.0, "asal": benda.position,
		"miring_asal": 0.0, "lempar": 0.0, "putar": 0.0}
	_pegangan[k] = g
	return g

func _atur_pegangan() -> void:
	for k in _pegangan:
		var g: Dictionary = _pegangan[k]
		var benda: Node3D = g.benda
		var t: Skeleton3D = g.lengan[0].get_skeleton()
		var titik := func(nama: String) -> Vector3:
			return t.global_transform * t.get_bone_global_pose(t.find_bone(nama)).origin
		var bahu: Vector3 = titik.call("UpperArm_L")
		var panjang: float = bahu.distance_to(titik.call("Forearm_L")) + titik.call("Forearm_L").distance_to(titik.call("Hand_L"))
		var depan: Vector3 = k.objek.global_transform.basis.z.normalized()
		var samping: Vector3 = k.objek.global_transform.basis.x.normalized()
		var dada: Vector3 = titik.call("Chest") + depan * panjang * 0.7 + Vector3.DOWN * panjang * 0.15
		var tinggi: float = benda.get_meta("pegang_tinggi", 0.15)
		var lebar: float = benda.get_meta("pegang_lebar", 0.18)
		var tarik: float = g.tarik
		var miring: float = lerpf(g.miring_asal, benda.get_meta("pegang_miring", 0.0), tarik)
		var putar: float = g.putar * TAU * tarik if tarik < 1.0 else 0.0
		var dasar := Basis(depan, miring + putar) * Basis(Vector3.UP, k.objek.rotation.y * tarik)
		var genggam: Vector3 = (g.asal + Vector3(0, tinggi, 0)).lerp(dada, tarik) + Vector3(0, sin(tarik * PI) * g.lempar, 0)
		benda.transform = Transform3D(dasar.scaled_local(benda.scale), genggam - dasar * Vector3(0, tinggi, 0))
		# sebelum benda sampai (ditangkap), tangan menunggu di depan dada
		var tuju: Vector3 = dada if g.lempar > 0.0 else genggam
		for m in g.lengan:
			m.influence = g.julur
			m.depan = depan
			m.kiri = tuju + samping * lebar
			m.kanan = tuju - samping * lebar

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
	dari = _aman(dari, titik)
	kamera(dari, titik)
	kamera(dari.lerp(titik, 0.1), titik, 2.5)     # maju pelan supaya hidup

func _bentuk_ruang(ruang: Node3D) -> TriangleMesh:
	var titik := PackedVector3Array()
	for m in ruang.find_children("*", "MeshInstance3D", true, false):
		if not m.is_visible_in_tree():
			continue
		var t: Transform3D = m.global_transform
		for v in m.mesh.get_faces():
			titik.append(t * v)
	var data := []
	data.resize(Mesh.ARRAY_MAX)
	data[Mesh.ARRAY_VERTEX] = titik
	var mesh := ArrayMesh.new()
	mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, data)
	return mesh.generate_triangle_mesh()

# Kalau pandangan ke "titik" terhalang tembok atau perabot, cari posisi lain: agak lebih
# dekat dan/atau lebih tinggi. Kamera tidak pernah dibiarkan menempel pada penghalang.
func _aman(dari: Vector3, titik: Vector3) -> Vector3:
	if _tembok == null:
		return dari
	var batas := minf(3.0, dari.distance_to(titik) * 0.9)   # bidikan dekat memang dekat
	for maju in [1.0, 0.8, 0.65]:
		for naik in [0.0, 1.0, 2.0, 3.0]:
			var coba: Vector3 = titik.lerp(dari, maju) + Vector3(0, naik, 0)
			if _lega(coba, titik, batas):
				return coba
	return titik + Vector3(0, 3.4, 3.2)    # cadangan: dari atas

# Terlihat jelas sampai ke badan bagian bawah, dan tidak terlalu dekat
func _lega(dari: Vector3, titik: Vector3, batas: float) -> bool:
	if dari.distance_to(titik) < batas:
		return false
	for sasaran in [titik, titik - Vector3(0, 0.6, 0)]:
		if not _tembok.intersect_segment(sasaran, dari).is_empty():
			return false
	return true

# Kamera tetap di dalam ruangan
func _dalam(v: Vector3) -> Vector3:
	return Vector3(clampf(v.x, -9.4, 9.4), maxf(v.y, 0.5), clampf(v.z, -3.0, 9.6))

# Reaksi kaget/marah: potong ke wajah, lalu kamera menyentak maju dan bergetar sedikit
func reaksi(k, jarak := 3.2, samping := 0.6) -> void:
	dekat(k, jarak, samping)
	var titik: Vector3 = lihat
	var dari: Vector3 = _posisi
	kamera(dari, titik)
	kamera(dari.lerp(titik, 0.24), titik, 0.16)
	getar(0.05, 0.3)

# Dua karakter dalam satu bidikan, jaraknya menyesuaikan
func dua(a, b, detik := 0.0, tinggi := 2.0) -> void:
	var tengah: Vector3 = (a.objek.position + b.objek.position) * 0.5
	var lebar: float = a.objek.position.distance_to(b.objek.position)
	var titik := Vector3(tengah.x, 1.0, tengah.z)
	var jauh := maxf(6.0, lebar * 1.9 + 3.0) if tegak else maxf(4.6, lebar * 1.15 + 2.6)
	var dari := _aman(_dalam(Vector3(tengah.x * 0.85, tinggi, tengah.z + jauh)), titik)
	kamera(dari, titik, detik)

# Kejar-kejaran: bidikan berganti sendiri (lebar, rendah dari samping, dari depan).
# Pemimpin (yang dikejar) ditulis pertama. Berhenti saat p.kamera dipanggil lagi.
func kejaran(karakter: Array, ganti_tiap := 2.0) -> void:
	_kamera = null
	_ikut = {"k": karakter, "gaya": 0, "sisa": ganti_tiap, "tiap": ganti_tiap, "potong": true}

func _bidikan_kejaran(delta: float) -> void:
	_ikut.sisa -= delta
	if _ikut.sisa <= 0.0:
		_ikut.sisa = _ikut.tiap
		_ikut.gaya = (_ikut.gaya + 1) % 3
		_ikut.potong = true
	var semua: Array = _ikut.k
	var kiri := INF
	var kanan := -INF
	var tengah := Vector3.ZERO
	for k in semua:
		tengah += k.objek.position
		kiri = minf(kiri, k.objek.position.x)
		kanan = maxf(kanan, k.objek.position.x)
	tengah /= semua.size()
	var lebar := kanan - kiri
	var pemimpin = semua[0]
	var arah := Vector3(sin(pemimpin._arah), 0, cos(pemimpin._arah))
	var dari: Vector3
	var titik := Vector3(tengah.x, 1.0, tengah.z)
	match _ikut.gaya:
		0:   # lebar dari atas
			dari = Vector3(tengah.x * 0.7, 3.2, tengah.z + maxf(7.0, lebar * 1.2 + 3.0))
		1:   # rendah dari samping, sedikit mendahului
			dari = Vector3(tengah.x + arah.x * 0.8, 1.0, tengah.z + maxf(6.2, lebar * 1.05 + 2.8))
			titik.y = 1.4
			titik.x += arah.x * 0.6
		2:   # dari depan pemimpin
			var p: Vector3 = pemimpin.objek.position
			dari = p + arah * 3.6 + Vector3(0, 1.5, 2.6)
			titik = Vector3(p.x, 0.9, p.z).lerp(titik, 0.45)
			if _dalam(dari).distance_to(p) < 3.2:   # mentok dinding: pakai bidikan lebar
				dari = Vector3(tengah.x * 0.7, 3.2, tengah.z + 7.5)
	if tegak:                # layar tegak: mundur supaya semua tetap masuk
		dari = titik + (dari - titik) * 1.3
	dari = _aman(_dalam(dari), titik)
	var h := 1.0 if _ikut.potong else minf(1.0, delta * 5.0)
	_ikut.potong = false
	_posisi = _posisi.lerp(dari, h)
	lihat = lihat.lerp(titik, h)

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

# Badan tidak boleh saling menembus: yang terlalu dekat didorong menjauh. Yang sedang di udara
# tidak dihitung; yang sedang terbaring tidak digeser, yang lain yang menyingkir.
func _pisahkan() -> void:
	for i in daftar_karakter.size():
		for j in range(i + 1, daftar_karakter.size()):
			var a = daftar_karakter[i]
			var b = daftar_karakter[j]
			if not (a.objek.visible and b.objek.visible) or a.objek.position.y > 0.05 or b.objek.position.y > 0.05:
				continue
			var rebah_a: bool = a._gerakan == "jatuh"
			var rebah_b: bool = b._gerakan == "jatuh"
			var batas: float = (a.jari_badan + b.jari_badan) * (1.5 if rebah_a or rebah_b else 0.85)
			var beda: Vector3 = b.objek.position - a.objek.position
			var jarak := beda.length()
			if jarak >= batas or (rebah_a and rebah_b):
				continue
			var dorong := (beda / jarak if jarak > 0.001 else Vector3.RIGHT) * (batas - jarak)
			var bagian := 1.0 if rebah_b else (0.0 if rebah_a else 0.5)
			a.objek.position -= dorong * bagian
			b.objek.position += dorong * (1.0 - bagian)

# Benda buatan film (bangku, meja kecil) ikut dihindari saat berjalan.
func halangi(x: float, z: float, jari: float) -> void:
	jalur.halangi(x, z, jari)

func _process(delta: float) -> void:
	waktu += delta
	if waktu > BATAS:
		push_error("Adegan terlalu lama. Cek await yang tidak pernah selesai.")
		get_tree().quit(1)
		return
	for k in daftar_karakter:
		k.perbarui(delta)
	_pisahkan()
	if _kamera != null:
		_kamera.t += delta
		var h := smoothstep(0.0, 1.0, _kamera.t / _kamera.d)
		_posisi = _kamera.p0.lerp(_kamera.p1, h)
		lihat = _kamera.l0.lerp(_kamera.l1, h)
		if _kamera.t >= _kamera.d:
			_kamera = null
	if _ikut != null:
		if _ikut.has("gaya"):
			_bidikan_kejaran(delta)
		else:
			_ikuti_karakter(delta)
	_jalankan_efek(delta)
	_atur_pegangan()
	kamera_obj.position = _posisi
	kamera_obj.look_at(lihat)
	kamera_obj.position += guncang
	for item in _tunggu.duplicate():
		item[0] -= delta
		if item[0] <= 0.0:
			_tunggu.erase(item)
			item[1].selesai.emit()

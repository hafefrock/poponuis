# Efek kartun (dari Src/efek.js). Dipakai lewat panggung, misalnya p.gepeng(kucing).
# Pakai "await" untuk menunggu efek selesai, atau tanpa await supaya berjalan bersamaan.
extends Node3D

var guncang := Vector3.ZERO   # getaran layar
var _animasi: Array = []      # [waktu jalan, lama, fungsi, penanda]

class Jeda:
	signal selesai

# Jalankan fn(u, delta) dengan u dari 0 sampai 1 selama "detik".
func animasikan(detik: float, fn: Callable) -> Signal:
	var j := Jeda.new()
	_animasi.append([0.0, detik, fn, j])
	return j.selesai

func _jalankan_efek(delta: float) -> void:
	for a in _animasi.duplicate():
		a[0] += delta
		var u := minf(1.0, a[0] / a[1])
		a[2].call(u, delta)
		if u >= 1.0:
			_animasi.erase(a)
			a[3].selesai.emit()

# naik cepat, tahan, lalu kembali membal
func _bentuk(u: float) -> float:
	if u < 0.1:
		return u / 0.1
	if u < 0.55:
		return 1.0
	var s := (u - 0.55) / 0.45
	return cos(s * PI * 2.5) * (1.0 - s)

func _skala(k, tinggi: float, lebar: float) -> void:
	k.objek.scale = k.ukuran_dasar * Vector3(lebar, tinggi, lebar)

# Gepeng (habis tertimpa atau menabrak)
func gepeng(k, detik := 0.9, kuat := 0.55) -> Signal:
	return animasikan(detik, func(u, _d):
		var f := _bentuk(u) * kuat if u < 1.0 else 0.0
		_skala(k, 1.0 - f, 1.0 + f * 0.6))

# Melar (kaget, tertarik ke atas)
func melar(k, detik := 0.6, kuat := 0.4) -> Signal:
	return animasikan(detik, func(u, _d):
		var f := _bentuk(u) * kuat if u < 1.0 else 0.0
		_skala(k, 1.0 + f, 1.0 - f * 0.4))

# Terpental melayang ke (x, z). putar = jumlah putaran.
func terpental(k, x: float, z: float, tinggi := 1.2, detik := 0.6, putar := 0.0) -> Signal:
	k.berhenti()
	var awal: Vector3 = k.objek.position
	var arah: float = k.objek.rotation.y
	return animasikan(detik, func(u, _d):
		k.objek.position = Vector3(lerpf(awal.x, x, u), sin(u * PI) * tinggi, lerpf(awal.z, z, u))
		k.objek.rotation.y = arah + u * putar * TAU
		k._arah = k.objek.rotation.y)

# Benda (keju, piring) melayang lalu memantul ke titik tujuan
func pantul(benda: Node3D, tujuan: Vector3, tinggi := 2.0, detik := 1.2, kali := 3) -> Signal:
	var awal := benda.position
	var putar_awal := benda.rotation.z
	return animasikan(detik, func(u, _d):
		var lompat: float = absf(sin(u * PI * kali)) * pow(1.0 - u, 2)
		benda.position = awal.lerp(tujuan, u) + Vector3(0, lompat * tinggi, 0)
		benda.rotation.z = putar_awal + u * PI * 4 if u < 1.0 else 0.0)

# Layar bergetar (tabrakan)
func getar(kuat := 0.14, detik := 0.45) -> Signal:
	return animasikan(detik, func(u, _d):
		var a: float = kuat * (1.0 - u)
		guncang = Vector3(sin(u * detik * 83) * a, sin(u * detik * 61 + 1) * a, 0))

func _polos(warna: Color) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.albedo_color = warna
	m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	m.cull_mode = BaseMaterial3D.CULL_DISABLED
	return m

# Kepulan debu di posisi tertentu
func debu(posisi: Vector3, besar := 0.22, jumlah := 9, detik := 0.7, warna := Color("d9c3a5")) -> Signal:
	var bentuk := SphereMesh.new()
	bentuk.radius = 1.0
	bentuk.height = 2.0
	bentuk.radial_segments = 12
	bentuk.rings = 8
	var bahan := _polos(warna)
	bahan.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	bentuk.material = bahan
	var grup := Node3D.new()
	grup.position = posisi
	add_child(grup)
	var bola: Array = []
	for i in jumlah:
		var m := MeshInstance3D.new()
		m.mesh = bentuk
		m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		m.scale = Vector3.ONE * 0.001
		grup.add_child(m)
		bola.append(m)
	return animasikan(detik, func(u, _d):
		bahan.albedo_color.a = 0.32 * (1.0 - u)
		for i in bola.size():
			var a := float(i) / jumlah * TAU
			var r: float = 0.2 + (i % 3) * 0.12 + u * 0.7
			bola[i].position = Vector3(cos(a) * r, 0.08 + sin(u * PI) * (0.1 + (i % 2) * 0.18), sin(a) * r * 0.5)
			bola[i].scale = Vector3.ONE * maxf(0.001, besar * sin(PI * minf(1.0, u * 0.85 + 0.15)))
		if u >= 1.0:
			grup.queue_free())

func _bintang() -> Node3D:
	var titik := PackedVector3Array()
	var sudut := func(i: int) -> Vector3:
		var a := PI / 2 + i * PI / 5
		var r := 0.07 if i % 2 else 0.17
		return Vector3(cos(a) * r, sin(a) * r, 0)
	for i in 10:
		titik.append_array(PackedVector3Array([Vector3.ZERO, sudut.call(i), sudut.call((i + 1) % 10)]))
	var isi := []
	isi.resize(Mesh.ARRAY_MAX)
	isi[Mesh.ARRAY_VERTEX] = titik
	var bentuk := ArrayMesh.new()
	bentuk.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, isi)
	bentuk.surface_set_material(0, _polos(Color("ffd21f")))
	var grup := Node3D.new()
	for i in 4:
		var m := MeshInstance3D.new()
		m.mesh = bentuk
		m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		m.position = Vector3(cos(i * PI / 2) * 0.65, 0, sin(i * PI / 2) * 0.65)
		grup.add_child(m)
	return grup

# Bintang berputar di atas kepala
func pusing(k, detik := 2.0) -> Signal:
	var kepala := BoneAttachment3D.new()
	for s in k.objek.find_children("*", "Skeleton3D", true, false):
		if s.find_bone("Head") >= 0:
			s.add_child(kepala)
			kepala.bone_name = "Head"
			break
	assert(kepala.is_inside_tree(), "Tulang Head tidak ditemukan")
	var b := _bintang()
	b.position = Vector3(0, 0.95, 0)
	kepala.add_child(b)
	return animasikan(detik, func(u, delta):
		b.rotation.y += delta * 5
		if u >= 1.0:
			kepala.queue_free())

# Teks komik di layar, misalnya "BONK!". di = letak di layar (0..1), tengah atas bila tidak diisi.
func teks(isi: String, detik := 1.0, di := Vector2(0.5, 0.28), besar := 120, warna := Color("ffd21f")) -> Signal:
	# ukuran huruf ditulis untuk sisi pendek 720, lalu disesuaikan dengan resolusi video
	var layar := get_viewport().get_visible_rect().size
	besar = int(besar * minf(layar.x, layar.y) / 720.0)
	var huruf := FontVariation.new()
	huruf.base_font = ThemeDB.fallback_font
	huruf.variation_embolden = 1.2
	var atur := LabelSettings.new()
	atur.font = huruf
	atur.font_size = besar
	atur.font_color = warna
	atur.outline_size = int(besar * 0.22)
	atur.outline_color = Color("2a1430")
	var label := Label.new()
	label.text = isi
	label.label_settings = atur
	var lapis := CanvasLayer.new()
	lapis.layer = 2
	lapis.add_child(label)
	add_child(lapis)
	var ukuran := label.get_minimum_size()
	label.size = ukuran
	label.pivot_offset = ukuran / 2
	label.position = get_viewport().get_visible_rect().size * di - ukuran / 2
	label.rotation = -0.08
	label.scale = Vector2.ONE * 0.01
	return animasikan(detik, func(u, _d):
		var t: float = u * detik
		var s := 1.0
		if t < 0.12:
			s = lerpf(0.01, 1.25, t / 0.12)
		elif t < 0.22:
			s = lerpf(1.25, 1.0, (t - 0.12) / 0.1)
		label.scale = Vector2.ONE * s
		label.modulate.a = minf(1.0, (1.0 - u) / 0.12)
		if u >= 1.0:
			lapis.queue_free())

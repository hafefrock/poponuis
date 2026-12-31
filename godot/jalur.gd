# Menghindari perabot. Dari bentuk ruangan dibuat peta lantai (kotak kecil terisi/kosong),
# lalu jalan_ke dan rute memutar lewat tempat yang kosong. Kalau jalurnya sudah lurus dan
# bersih, atau memang tidak ada jalan (keluar layar lewat pintu), geraknya tidak diubah.
extends RefCounted

const KOTAK := 0.12
const AWAL := Vector2(-12.0, -9.0)
const UKURAN := Vector2i(200, 175)   # menutup x -12..12, z -9..12
const TINGGI_BAWAH := 0.12           # karpet dan lantai boleh diinjak
const TINGGI_ATAS := 1.3

var _isi := PackedByteArray()
var _peta := {}   # jari-jari (dalam kotak) -> AStarGrid2D
var _daerah := {}  # AStarGrid2D -> [nomor daerah tiap kotak, luas tiap daerah]

func _init(ruang: Node3D) -> void:
	_isi.resize(UKURAN.x * UKURAN.y)
	for m in ruang.find_children("*", "MeshInstance3D", true, false):
		if not m.is_visible_in_tree():
			continue
		var t: Transform3D = m.global_transform
		var titik: PackedVector3Array = m.mesh.get_faces()
		for i in range(0, titik.size(), 3):
			_tandai(t * titik[i], t * titik[i + 1], t * titik[i + 2])

func _tandai(a: Vector3, b: Vector3, c: Vector3) -> void:
	if maxf(a.y, maxf(b.y, c.y)) < TINGGI_BAWAH or minf(a.y, minf(b.y, c.y)) > TINGGI_ATAS:
		return
	var n := maxi(1, int(ceil(maxf(a.distance_to(b), maxf(b.distance_to(c), c.distance_to(a))) / KOTAK)))
	for i in n + 1:
		for j in n + 1 - i:
			var p := a + (b - a) * (float(i) / n) + (c - a) * (float(j) / n)
			if p.y >= TINGGI_BAWAH and p.y <= TINGGI_ATAS:
				var k := _kotak(Vector2(p.x, p.z))
				if _di_peta(k):
					_isi[k.y * UKURAN.x + k.x] = 1

# Tambahan rintangan bulat (benda buatan film)
func halangi(x: float, z: float, jari: float) -> void:
	var n := int(ceil(jari / KOTAK))
	var tengah := _kotak(Vector2(x, z))
	for dy in range(-n, n + 1):
		for dx in range(-n, n + 1):
			var k := tengah + Vector2i(dx, dy)
			if dx * dx + dy * dy <= n * n and _di_peta(k):
				_isi[k.y * UKURAN.x + k.x] = 1
	_peta.clear()
	_daerah.clear()

func _kotak(p: Vector2) -> Vector2i:
	return Vector2i(((p - AWAL) / KOTAK).floor())

func _titik(k: Vector2i) -> Vector2:
	return AWAL + (Vector2(k) + Vector2(0.5, 0.5)) * KOTAK

func _di_peta(k: Vector2i) -> bool:
	return k.x >= 0 and k.y >= 0 and k.x < UKURAN.x and k.y < UKURAN.y

# Peta untuk badan selebar r: perabot "ditebalkan" sebesar jari-jari badan
func _untuk(r: int) -> AStarGrid2D:
	if not _peta.has(r):
		var g := AStarGrid2D.new()
		g.region = Rect2i(Vector2i.ZERO, UKURAN)
		g.diagonal_mode = AStarGrid2D.DIAGONAL_MODE_ONLY_IF_NO_OBSTACLES
		g.update()
		for y in UKURAN.y:
			for x in UKURAN.x:
				if _isi[y * UKURAN.x + x]:
					for dy in range(-r, r + 1):
						for dx in range(-r, r + 1):
							var k := Vector2i(x + dx, y + dy)
							if dx * dx + dy * dy <= r * r and _di_peta(k):
								g.set_point_solid(k)
		_peta[r] = g
	return _peta[r]

# Beri nomor pada tiap daerah kosong yang saling tersambung, supaya tujuan tidak jatuh ke
# celah sempit di balik perabot yang tidak bisa didatangi.
func _bagi(g: AStarGrid2D) -> Array:
	if not _daerah.has(g):
		var nomor := PackedInt32Array()
		nomor.resize(UKURAN.x * UKURAN.y)
		var luas := [0]
		for y in UKURAN.y:
			for x in UKURAN.x:
				if nomor[y * UKURAN.x + x] or g.is_point_solid(Vector2i(x, y)):
					continue
				var no := luas.size()
				luas.append(0)
				nomor[y * UKURAN.x + x] = no
				var antre: Array[Vector2i] = [Vector2i(x, y)]
				while not antre.is_empty():
					var k: Vector2i = antre.pop_back()
					luas[no] += 1
					for arah in [Vector2i.LEFT, Vector2i.RIGHT, Vector2i.UP, Vector2i.DOWN]:
						var c: Vector2i = k + arah
						if _di_peta(c) and not nomor[c.y * UKURAN.x + c.x] and not g.is_point_solid(c):
							nomor[c.y * UKURAN.x + c.x] = no
							antre.append(c)
		_daerah[g] = [nomor, luas]
	return _daerah[g]

func _bersih(g: AStarGrid2D, a: Vector2, b: Vector2) -> bool:
	var n := int(ceil(a.distance_to(b) / (KOTAK * 0.5)))
	for i in n + 1:
		var k := _kotak(a.lerp(b, float(i) / maxi(n, 1)))
		if _di_peta(k) and g.is_point_solid(k):
			return false
	return true

# daerah = 0: kotak kosong mana saja. Selain itu harus di daerah tersebut.
func _kosong_terdekat(g: AStarGrid2D, k: Vector2i, daerah := 0) -> Vector2i:
	for r in range(1, 32):     # perabot besar (ranjang) pun masih terjangkau
		var hasil := Vector2i(-1, -1)
		var dekat := INF
		for dy in range(-r, r + 1):
			for dx in range(-r, r + 1):
				var c := k + Vector2i(dx, dy)
				if _di_peta(c) and not g.is_point_solid(c) and Vector2(dx, dy).length() < dekat \
						and (daerah == 0 or _bagi(g)[0][c.y * UKURAN.x + c.x] == daerah):
					dekat = Vector2(dx, dy).length()
					hasil = c
		if hasil.x >= 0:
			return hasil
	return Vector2i(-1, -1)

# Titik-titik yang dilewati dari "dari" ke "ke" (tanpa "dari"). "jari" = setengah lebar badan.
func cari(dari: Vector3, ke: Vector3, jari: float) -> Array:
	var g := _untuk(int(ceil(jari / KOTAK)))
	var a := Vector2(dari.x, dari.z)
	var b := Vector2(ke.x, ke.z)
	var ka := _kotak(a)
	var kb := _kotak(b)
	if not _di_peta(ka) or not _di_peta(kb):
		return [ke]
	if g.is_point_solid(ka):
		ka = _kosong_terdekat(g, ka)
		if ka.x < 0:
			return [ke]
	var bagi := _bagi(g)
	var asal: int = bagi[0][ka.y * UKURAN.x + ka.x]
	var tuju: int = bagi[0][kb.y * UKURAN.x + kb.x]
	# tujuan di dalam perabot atau di celah sempit: berhenti di tempat kosong terdekat
	if g.is_point_solid(kb) or (tuju != asal and bagi[1][tuju] < 600):
		kb = _kosong_terdekat(g, kb, asal)
		if kb.x < 0:
			return [ke]
		b = _titik(kb)
	if _bersih(g, a, b):
		return [Vector3(b.x, 0, b.y)]
	var jalur := g.get_id_path(ka, kb)
	if jalur.is_empty():
		return [ke]
	# luruskan: lompati titik yang tidak perlu
	var hasil: Array = []
	var kini := a
	var i := 0
	while i < jalur.size() - 1:
		var j := jalur.size() - 1
		while j > i + 1 and not _bersih(g, kini, _titik(jalur[j])):
			j -= 1
		kini = _titik(jalur[j]) if j < jalur.size() - 1 else b
		hasil.append(Vector3(kini.x, 0, kini.y))
		i = j
	return hasil if not hasil.is_empty() else [Vector3(b.x, 0, b.y)]

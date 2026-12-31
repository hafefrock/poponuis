# Benda khusus episode 1: bunga bercahaya dari planet Poponuis dan bangku kecilnya.
extends RefCounted

const BESAR := 0.72                   # ukuran bunga: pas dipeluk tikus
const TEMPAT := Vector3(0, 0, 1.6)   # letak bangku
const TINGGI := 0.72                 # tinggi bangku (dudukan pot)

static func _bahan(warna: String, cahaya := 0.0) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.albedo_color = Color(warna)
	m.diffuse_mode = BaseMaterial3D.DIFFUSE_TOON
	m.specular_mode = BaseMaterial3D.SPECULAR_DISABLED
	if cahaya > 0.0:
		m.emission_enabled = true
		m.emission = Color(warna)
		m.emission_energy_multiplier = cahaya
	return m

static func _benda(induk: Node3D, bentuk: PrimitiveMesh, bahan: Material, di: Vector3) -> MeshInstance3D:
	var m := MeshInstance3D.new()
	bentuk.material = bahan
	m.mesh = bentuk
	m.position = di
	induk.add_child(m)
	return m

static func _tabung(atas: float, bawah: float, tinggi: float) -> CylinderMesh:
	var c := CylinderMesh.new()
	c.top_radius = atas
	c.bottom_radius = bawah
	c.height = tinggi
	return c

static func _bola(r: float) -> SphereMesh:
	var s := SphereMesh.new()
	s.radius = r
	s.height = r * 2
	return s

static func bangku(p) -> Node3D:
	var g := Node3D.new()
	g.position = TEMPAT
	p.add_child(g)
	p.halangi(TEMPAT.x, TEMPAT.z, 0.36)
	var kayu := _bahan("7a3f22")
	_benda(g, _tabung(0.32, 0.29, 0.12), _bahan("b86a35"), Vector3(0, TINGGI - 0.06, 0))
	for i in 3:
		var a := i * TAU / 3 + 0.5
		var k := _benda(g, _tabung(0.06, 0.05, TINGGI - 0.1), kayu, Vector3(cos(a) * 0.18, (TINGGI - 0.1) * 0.5, sin(a) * 0.18))
		k.rotation = Vector3(-sin(a) * 0.12, 0, cos(a) * 0.12)
	return g

# Titik asal ada di dasar pot, jadi gampang dipindah-pindah.
static func bunga(p) -> Node3D:
	var g := Node3D.new()
	g.position = TEMPAT + Vector3(0, TINGGI, 0)
	p.add_child(g)
	g.scale = Vector3.ONE * BESAR
	g.set_meta("pegang_tinggi", 0.2 * BESAR)
	g.set_meta("pegang_lebar", 0.28 * BESAR)
	g.set_meta("pegang_miring", 1.1)
	_benda(g, _tabung(0.27, 0.18, 0.34), _bahan("d9633a"), Vector3(0, 0.17, 0))
	_benda(g, _tabung(0.31, 0.3, 0.08), _bahan("f08150"), Vector3(0, 0.36, 0))
	var hijau := _bahan("3fae6a")
	_benda(g, _tabung(0.035, 0.045, 0.62), hijau, Vector3(0, 0.68, 0))
	for s in [-1.0, 1.0]:
		var daun := _benda(g, _bola(0.16), hijau, Vector3(s * 0.15, 0.56 + s * 0.05, 0))
		daun.scale = Vector3(1.0, 0.25, 0.55)
		daun.rotation.z = s * 0.5
	var kepala := Node3D.new()
	kepala.name = "kepala"
	kepala.position = Vector3(0, 1.05, 0.03)
	g.add_child(kepala)
	var kelopak: Array = []
	for i in 7:
		var a := i * TAU / 7
		var k := _benda(kepala, _bola(0.17), _bahan("ff5fd2" if i % 2 else "b96bff", 0.55), Vector3(cos(a) * 0.23, sin(a) * 0.23, -0.02))
		k.scale = Vector3(1.0, 0.62, 0.3)
		k.rotation.z = a
		kelopak.append(k)
	_benda(kepala, _bola(0.13), _bahan("7dfcf0", 1.4), Vector3(0, 0, 0.05))
	var lampu := OmniLight3D.new()
	lampu.light_color = Color("8ef0ff")
	lampu.light_energy = 0.25
	lampu.omni_range = 2.2
	lampu.position = Vector3(0, 0.1, 0.35)
	kepala.add_child(lampu)
	g.set_meta("kelopak", kelopak)
	return g

# Bunga bergoyang pelan (hidup)
static func goyang(p, b: Node3D, detik: float) -> void:
	var kepala: Node3D = b.get_node("kepala")
	p.animasikan(detik, func(u, _d):
		var t: float = u * detik
		kepala.rotation.z = sin(t * 2.2) * 0.1
		kepala.scale = Vector3.ONE * (1.0 + sin(t * 4.0) * 0.04))

# Satu karakter di panggung. Model + pakaian + animasi + ekspresi sudah jadi satu GLB.
extends RefCounted

const EKSPRESI := ["netral", "senang", "tertawa", "kaget", "marah", "sedih", "takut", "licik"]
const SEKALI := ["jump", "surprised"]   # animasi yang tidak diulang

var objek: Node3D
var anim: AnimationPlayer
var ukuran_dasar := Vector3.ONE
var wajah: Array = []
var _ekspresi := "netral"
var _laju := 0.15
var _gerakan := ""
var _tuju = null   # Vector3 kalau sedang berjalan
var _kecepatan := 0.0
signal sampai

func _init(node: Node3D) -> void:
	objek = node
	ukuran_dasar = node.scale
	anim = node.find_children("*", "AnimationPlayer", true, false)[0]
	for m in node.find_children("*", "MeshInstance3D", true, false):
		if m.find_blend_shape_by_name("kaget") >= 0:
			wajah.append(m)

# Ganti animasi: idle walk run sneak jump wave look talk point grab carry happy clap laugh sad shy surprised angry sit sleep
func main(nama: String, halus := 0.3) -> void:
	if nama == _gerakan:
		return
	assert(anim.has_animation(nama), "Animasi tidak ada: " + nama)
	_gerakan = nama
	anim.get_animation(nama).loop_mode = Animation.LOOP_NONE if nama in SEKALI else Animation.LOOP_LINEAR
	anim.play(nama, halus)

func ekspresi(nama: String, halus := 0.15) -> void:
	assert(nama in EKSPRESI, "Ekspresi tidak ada: " + nama)
	_ekspresi = nama
	_laju = halus

func posisi(x: float, z: float) -> void:
	objek.position = Vector3(x, 0, z)

# Menghadap ke titik (x, z)
func hadap(x: float, z: float) -> void:
	objek.rotation.y = atan2(x - objek.position.x, z - objek.position.z)

# Berjalan/berlari ke (x, z). "await k.jalan_ke(...).sampai" untuk menunggu tiba.
func jalan_ke(x: float, z: float, animasi := "walk", kecepatan := 1.6) -> RefCounted:
	hadap(x, z)
	main(animasi, 0.15)
	_tuju = Vector3(x, 0, z)
	_kecepatan = kecepatan
	return self

func berhenti() -> void:
	if _tuju != null:
		_tuju = null
		sampai.emit()

func perbarui(delta: float) -> void:
	var langkah := 1.0 if _laju <= 0.0 else delta / _laju
	for m in wajah:
		for nama in EKSPRESI:
			var i: int = m.find_blend_shape_by_name(nama)
			if i >= 0:
				var target := 1.0 if nama == _ekspresi else 0.0
				m.set_blend_shape_value(i, move_toward(m.get_blend_shape_value(i), target, langkah))
	if _tuju != null:
		objek.position = objek.position.move_toward(_tuju, _kecepatan * delta)
		if objek.position.is_equal_approx(_tuju):
			_tuju = null
			main("idle")
			sampai.emit()

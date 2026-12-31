# Satu karakter di panggung. Model + pakaian + animasi + ekspresi sudah jadi satu GLB.
extends RefCounted

const EKSPRESI := ["netral", "senang", "tertawa", "kaget", "marah", "sedih", "takut", "licik"]
const SEKALI := ["jump", "surprised", "lompat", "kena", "jatuh", "guling"]   # animasi yang tidak diulang

var objek: Node3D
var anim: AnimationPlayer
var ukuran_dasar := Vector3.ONE
var wajah: Array = []
var _ekspresi := "netral"
var _laju := 0.15
var _gerakan := ""
var _tuju = null   # Vector3 kalau sedang berjalan
var _kecepatan := 0.0
var _laju_gerak := Vector3.ZERO
var _arah := 0.0          # arah hadap yang dituju
var _baru := true         # belum pernah tampil
var _ancang := 0.0
var _rem := 0.0
var _langkah_penuh := 0.0
var _hasil_ukur := {}
var _lanjut: Array = []   # titik berikutnya pada sebuah rute
var _jejak: Array = []    # posisi yang baru dilewati, diikuti oleh pengejar
var _buru = null          # karakter yang sedang dikejar
var _jarak_buru := 1.3
var _posisi_lalu := Vector3.ZERO
var _diam := 0.0          # sudah berapa lama tidak berpindah
var _buru_berhenti := false   # pengejar sedang menunggu karena yang dikejar diam
signal sampai
var jalur = null          # peta perabot ruangan (jalur.gd); null = jalan lurus saja
var jari_badan := 0.4
var bebas := false        # true: abaikan perabot (misalnya sengaja melompati meja)

func _cari_jalan(dari: Vector3, ke: Vector3) -> Array:
	if jalur == null or bebas:
		return [ke]
	return jalur.cari(dari, ke, jari_badan)
signal mengepul(di: Vector3)

func _init(node: Node3D) -> void:
	objek = node
	ukuran_dasar = node.scale
	anim = node.find_children("*", "AnimationPlayer", true, false)[0]
	_lengkapi_animasi()
	for m in node.find_children("*", "MeshInstance3D", true, false):
		if m.find_blend_shape_by_name("kaget") >= 0:
			wajah.append(m)

# Tiap animasi harus mengatur semua tulang yang pernah digerakkan animasi lain. Kalau tidak,
# tulang itu tertinggal di pose terakhir (misalnya kaki tetap melangkah setelah berhenti).
func _lengkapi_animasi() -> void:
	var akar: Node = anim.get_node(anim.root_node)
	var semua := {}   # [jalur, jenis] -> true
	for nama in anim.get_animation_list():
		var a := anim.get_animation(nama)
		for i in a.get_track_count():
			if a.track_get_type(i) in [Animation.TYPE_POSITION_3D, Animation.TYPE_ROTATION_3D, Animation.TYPE_SCALE_3D]:
				semua[[a.track_get_path(i), a.track_get_type(i)]] = true
	for nama in anim.get_animation_list():
		var a := anim.get_animation(nama)
		for kunci in semua:
			var jalur: NodePath = kunci[0]
			if a.find_track(jalur, kunci[1]) >= 0 or jalur.get_subname_count() == 0:
				continue
			var tulang := akar.get_node_or_null(NodePath(str(jalur).get_slice(":", 0))) as Skeleton3D
			if tulang == null:
				continue
			var b := tulang.find_bone(jalur.get_subname(0))
			if b < 0:
				continue
			var diam := tulang.get_bone_rest(b)
			var i := a.add_track(kunci[1])
			a.track_set_path(i, jalur)
			if kunci[1] == Animation.TYPE_POSITION_3D:
				a.position_track_insert_key(i, 0.0, diam.origin)
			elif kunci[1] == Animation.TYPE_ROTATION_3D:
				a.rotation_track_insert_key(i, 0.0, diam.basis.get_rotation_quaternion())
			else:
				a.scale_track_insert_key(i, 0.0, diam.basis.get_scale())

# Ganti animasi: idle walk run sneak jump wave look talk point grab carry happy clap laugh sad shy surprised angry sit sleep
func main(nama: String, halus := 0.3) -> void:
	if nama == _gerakan:
		return
	assert(anim.has_animation(nama), "Animasi tidak ada: " + nama)
	_gerakan = nama
	_buru_berhenti = false
	anim.speed_scale = 1.0
	anim.get_animation(nama).loop_mode = Animation.LOOP_NONE if nama in SEKALI else Animation.LOOP_LINEAR
	anim.play(nama, halus)

func ekspresi(nama: String, halus := 0.15) -> void:
	assert(nama in EKSPRESI, "Ekspresi tidak ada: " + nama)
	_ekspresi = nama
	_laju = halus

func posisi(x: float, z: float) -> void:
	objek.position = Vector3(x, 0, z)
	_jejak.clear()
	_laju_gerak = Vector3.ZERO

# Menghadap ke titik (x, z). Badan berputar halus; di awal adegan langsung.
func hadap(x: float, z: float) -> void:
	_arah = atan2(x - objek.position.x, z - objek.position.z)
	if _baru:
		objek.rotation.y = _arah

# Berjalan/berlari ke (x, z), dengan percepatan dan pengereman.
# "await k.jalan_ke(...).sampai" untuk menunggu tiba.
func jalan_ke(x: float, z: float, animasi := "walk", kecepatan := 1.6) -> RefCounted:
	_ancang = 0.0
	_buru = null
	_lanjut.clear()
	main(animasi, 0.15)
	var titik := _cari_jalan(objek.position, Vector3(x, 0, z))
	_tuju = titik[0]
	_lanjut.assign(titik.slice(1))
	_kecepatan = kecepatan
	_langkah_penuh = _ukur_langkah(animasi)
	return self

# Mengejar tepat di belakang: mengikuti jalur yang sama dengan yang dikejar, sejauh "jarak".
# Berhenti mengejar dengan jalan_ke atau berhenti.
func kejar(yang_dikejar, jarak := 1.3, kecepatan := 5.5) -> void:
	_tuju = null
	_lanjut.clear()
	_ancang = 0.0
	_buru = yang_dikejar
	# pengejar mengikuti jejaknya, jadi jalurnya harus cukup lebar untuk badan pengejar
	yang_dikejar.jari_badan = maxf(yang_dikejar.jari_badan, jari_badan)
	_jarak_buru = jarak
	_kecepatan = kecepatan
	main("run", 0.12)
	_langkah_penuh = _ukur_langkah("run")

# Titik di jalur karakter ini, sejauh "jarak" di belakangnya
func titik_jejak(jarak: float) -> Vector3:
	var lalu: Vector3 = objek.position
	for i in range(_jejak.size() - 1, -1, -1):
		var ruas: float = lalu.distance_to(_jejak[i])
		if ruas >= jarak and ruas > 0.0:
			return lalu.lerp(_jejak[i], jarak / ruas)
		jarak -= ruas
		lalu = _jejak[i]
	# jalurnya belum cukup panjang: tepat di belakang punggungnya
	return lalu - Vector3(sin(objek.rotation.y), 0, cos(objek.rotation.y)) * jarak

# Berlari melewati beberapa titik [Vector2(x, z), ...] tanpa mengerem di tiap tikungan.
# "await k.rute([...]).sampai" untuk menunggu sampai titik terakhir.
func rute(titik: Array, kecepatan := 4.5, animasi := "run") -> RefCounted:
	jalan_ke(titik[0].x, titik[0].y, animasi, kecepatan)
	for i in range(1, titik.size()):
		var dari: Vector3 = _tuju if _lanjut.is_empty() else _lanjut.back()
		_lanjut.append_array(_cari_jalan(dari, Vector3(titik[i].x, 0, titik[i].y)))
	return self

# Ancang-ancang gaya kartun: badan mundur, kaki berputar di tempat. Lanjutkan dengan jalan_ke.
func ancang(detik := 0.45, x := INF, z := INF) -> void:
	if x != INF:
		hadap(x, z)
	_ancang = detik
	_buru = null
	main("run", 0.08)
	anim.speed_scale = 2.4
	mengepul.emit(objek.position)

func berhenti() -> void:
	_lanjut.clear()
	if _buru != null:
		_buru = null
		main("idle", 0.2)
	_laju_gerak = Vector3.ZERO
	anim.speed_scale = 1.0
	if _tuju != null:
		_tuju = null
		sampai.emit()

# Kecepatan yang pas dengan ayunan kaki, supaya kaki tidak terlihat meluncur
func _ukur_langkah(nama: String) -> float:
	if not _hasil_ukur.has(nama):
		var tulang: Skeleton3D = null
		for t in objek.find_children("*", "Skeleton3D", true, false):
			if t.find_bone("Foot_R") >= 0:
				tulang = t
				break
		var hasil := 0.0
		if tulang != null:
			var kaki := tulang.find_bone("Foot_R")
			var ke_dunia: Transform3D = objek.global_transform.affine_inverse() * tulang.global_transform
			var lama := anim.get_animation(nama).length
			var dulu := anim.current_animation
			var posisi_dulu := anim.current_animation_position if dulu != "" else 0.0
			var minimal := INF
			var maksimal := -INF
			anim.play(nama, 0.0)
			for i in 25:
				anim.seek(lama * i / 24.0, true)
				var z: float = (ke_dunia * tulang.get_bone_global_pose(kaki).origin).z
				minimal = minf(minimal, z)
				maksimal = maxf(maksimal, z)
			if dulu != "":
				anim.play(dulu, 0.0)
				anim.seek(posisi_dulu, true)
			hasil = 2.0 * (maksimal - minimal) * objek.scale.z / lama
		_hasil_ukur[nama] = hasil
	return _hasil_ukur[nama]

func _gerak(delta: float) -> void:
	var condong := 0.0
	if _ancang > 0.0:
		_ancang -= delta
		condong = -0.28
	elif _buru != null:
		var sasaran: Vector3 = _buru.titik_jejak(_jarak_buru)
		var sisa: Vector3 = sasaran - objek.position
		var mau := minf(_kecepatan, sisa.length() * 9.0)
		_laju_gerak = _laju_gerak.move_toward(sisa.normalized() * mau, _kecepatan * 8.0 * delta)
		objek.position += _laju_gerak * delta
		var cepat := _laju_gerak.length()
		if cepat > 0.3:
			_arah = atan2(_laju_gerak.x, _laju_gerak.z)
		if _langkah_penuh > 0.05 and _gerakan in ["run", "sprint"]:
			anim.speed_scale = clampf(cepat / _langkah_penuh, 0.6, 2.4)
		condong = clampf(cepat * 0.05, 0.0, 0.26)
	elif _tuju != null:
		var sisa: Vector3 = _tuju - objek.position
		var jarak := sisa.length()
		if jarak < 0.7 and not _lanjut.is_empty():   # tikungan: langsung ke titik berikutnya
			_tuju = _lanjut.pop_front()
			sisa = _tuju - objek.position
			jarak = sisa.length()
		var rem := _kecepatan * 5.0                                  # perlambatan
		var mau := minf(_kecepatan, sqrt(2.0 * rem * jarak)) if _lanjut.is_empty() else _kecepatan
		var ingin := sisa.normalized() * mau
		_laju_gerak = _laju_gerak.move_toward(ingin, _kecepatan * 6.0 * delta)
		if jarak <= maxf(0.05, _laju_gerak.length() * delta):
			objek.position = _tuju
			_tuju = null
			if _kecepatan > 2.5:
				mengepul.emit(objek.position)
				_rem = 0.35
			_laju_gerak = Vector3.ZERO
			anim.speed_scale = 1.0
			main("idle", 0.2)
			sampai.emit()
		else:
			objek.position += _laju_gerak * delta
			var cepat := _laju_gerak.length()
			if cepat > 0.3:
				_arah = atan2(_laju_gerak.x, _laju_gerak.z)
			if _langkah_penuh > 0.05:
				anim.speed_scale = clampf(cepat / _langkah_penuh, 0.6, 2.4)
			condong = clampf(cepat * 0.05, 0.0, 0.26)
	if _rem > 0.0:      # habis ngerem: badan tersentak ke belakang lalu kembali
		_rem -= delta
		condong = -0.3 * maxf(0.0, _rem / 0.35)
	objek.rotation.y = lerp_angle(objek.rotation.y, _arah, minf(1.0, delta * 13.0))
	objek.rotation.x = lerpf(objek.rotation.x, condong, minf(1.0, delta * 12.0))

# Kaki hanya boleh melangkah kalau badannya memang berpindah (kecuali ancang-ancang).
func _jangan_lari_di_tempat(delta: float) -> void:
	var laju := objek.position.distance_to(_posisi_lalu) / maxf(delta, 0.001)
	_posisi_lalu = objek.position
	if laju > 0.3 or _ancang > 0.0:
		_diam = 0.0
		if _buru_berhenti and _buru != null and laju > 0.3:
			main("run", 0.12)
		return
	_diam += delta
	if _diam > 0.25 and _tuju == null and _gerakan in ["run", "walk", "sneak", "sprint"]:
		main("idle", 0.2)
		_buru_berhenti = _buru != null

func perbarui(delta: float) -> void:
	_baru = false
	var langkah := 1.0 if _laju <= 0.0 else delta / _laju
	for m in wajah:
		for nama in EKSPRESI:
			var i: int = m.find_blend_shape_by_name(nama)
			if i >= 0:
				var target := 1.0 if nama == _ekspresi else 0.0
				m.set_blend_shape_value(i, move_toward(m.get_blend_shape_value(i), target, langkah))
	_gerak(delta)
	_jangan_lari_di_tempat(delta)
	if _jejak.is_empty() or objek.position.distance_to(_jejak[-1]) > 0.08:
		_jejak.append(objek.position)
		if _jejak.size() > 200:
			_jejak.pop_front()

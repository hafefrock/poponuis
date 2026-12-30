# Memindahkan animasi buatan animator ke tulang karakter: Poponuis, kucing, dan tikus.
# Data gerak di Src/animasi/*.json diambil dari Universal Animation Library
# karya Quaternius, lisensi CC0: https://quaternius.com/packs/universalanimationlibrary.html
# Pada hewan, ekor dan telinga tetap memakai gerak buatan kita.
extends RefCounted

const PETA := ["Hips", "Spine", "Chest", "Neck", "Head", "UpperArm_L", "Forearm_L", "Hand_L", "UpperArm_R", "Forearm_R", "Hand_R",
	"Thigh_L", "Shin_L", "Foot_L", "Thigh_R", "Shin_R", "Foot_R"]
# anak yang menentukan arah tulang, untuk menyamakan pose dasar (lengan T vs lengan turun)
const ARAH := {"UpperArm_L": "Forearm_L", "Forearm_L": "Hand_L", "UpperArm_R": "Forearm_R", "Forearm_R": "Hand_R",
	"Thigh_L": "Shin_L", "Shin_L": "Foot_L", "Thigh_R": "Shin_R", "Shin_R": "Foot_R"}
const GANTI := ["idle", "walk", "run", "sneak", "talk",
	"lompat", "kena", "jatuh", "guling", "sprint", "joget", "dorong", "duduk"]
const FPS := 30.0

static func _cari(akar: Node, jenis: String) -> Array:
	return akar.find_children("*", jenis, true, false)

static func _baca(nama: String):
	var berkas := ProjectSettings.globalize_path("res://") + "../Src/animasi/" + nama + ".json"
	var isi = JSON.parse_string(FileAccess.get_file_as_string(berkas))
	assert(isi != null, "Data animasi tidak terbaca: " + berkas)
	return isi

# [qx, qy, qz, qw, x, y, z] -> Transform3D
static func _transform(v: Array, i := 0) -> Transform3D:
	return Transform3D(Basis(Quaternion(v[i], v[i + 1], v[i + 2], v[i + 3]).normalized()), Vector3(v[i + 4], v[i + 5], v[i + 6]))

static func pasang(node: Node3D) -> void:
	var tujuan := _cari(node, "Skeleton3D").filter(func(t): return t.find_bone("Hips") >= 0)
	if tujuan.is_empty():
		return
	var ap: AnimationPlayer = _cari(node, "AnimationPlayer")[0]
	var akar_anim: Node = ap.get_node(ap.root_node)
	var diam := {}
	var data_diam: Dictionary = _baca("diam")
	for tulang in PETA:
		diam[tulang] = _transform(data_diam[tulang])
	var pustaka: AnimationLibrary = ap.get_animation_library("").duplicate()
	for nama in GANTI:
		var data: Dictionary = _baca(nama)
		var a := Animation.new()
		a.length = data.lama
		a.loop_mode = Animation.LOOP_LINEAR
		var urutan: Array = data.tulang
		var rekam: Array = []
		for baris in data.bingkai:
			var pose := {}
			for n in urutan.size():
				var j: int = n * 4
				pose[urutan[n]] = Basis(Quaternion(baris[j], baris[j + 1], baris[j + 2], baris[j + 3]).normalized())
			var h: int = urutan.size() * 4
			pose["_hips"] = Vector3(baris[h], baris[h + 1], baris[h + 2])
			rekam.append(pose)
		for t in tujuan:
			_tulis(a, t, str(akar_anim.get_path_to(t)), diam, rekam, float(data.get("fps", FPS)))
		# hewan: ekor dan telinga tetap memakai gerak buatan kita
		if tujuan[0].find_bone("Ear_L_Base") >= 0:
			_salin_sisa(a, pustaka.get_animation(nama if pustaka.has_animation(nama) else "idle"))
		if pustaka.has_animation(nama):
			pustaka.remove_animation(nama)
		pustaka.add_animation(nama, a)
	ap.remove_animation_library("")
	ap.add_animation_library("", pustaka)

static func _salin_sisa(a: Animation, lama: Animation) -> void:
	var skala := a.length / lama.length
	for i in lama.get_track_count():
		var jalur := lama.track_get_path(i)
		if jalur.get_subname_count() == 0 or str(jalur.get_subname(0)) in PETA:
			continue
		var baru := a.add_track(lama.track_get_type(i))
		a.track_set_path(baru, jalur)
		for k in lama.track_get_key_count(i):
			a.track_insert_key(baru, lama.track_get_key_time(i, k) * skala, lama.track_get_key_value(i, k))

static func _tulis(a: Animation, t: Skeleton3D, jalur: String, diam: Dictionary, rekam: Array, fps: float) -> void:
	var lurus := {}     # koreksi pose dasar per tulang
	for tulang in ARAH:
		var i := t.find_bone(tulang)
		var j := t.find_bone(ARAH[tulang])
		var v1 := (t.get_bone_global_rest(j).origin - t.get_bone_global_rest(i).origin).normalized()
		var v2: Vector3 = (diam[ARAH[tulang]].origin - diam[tulang].origin).normalized()
		lurus[tulang] = Basis(Quaternion(v1, v2))
	for tulang in ["Hand_L", "Hand_R"]:
		lurus[tulang] = lurus["Forearm" + tulang.substr(4)]
	for tulang in ["Foot_L", "Foot_R"]:
		lurus[tulang] = Basis.IDENTITY

	var hips := t.find_bone("Hips")
	var skala: float = t.get_bone_global_rest(hips).origin.y / float(diam["Hips"].origin.y)
	var trek := {}
	for tulang in PETA:
		var id := a.add_track(Animation.TYPE_ROTATION_3D)
		a.track_set_path(id, jalur + ":" + tulang)
		trek[tulang] = id
	var trek_hips := a.add_track(Animation.TYPE_POSITION_3D)
	a.track_set_path(trek_hips, jalur + ":Hips")

	for f in rekam.size():
		var waktu := minf(a.length, f / fps)
		var dunia := {}   # arah putar tiap tulang tujuan dalam ruang kerangka
		for i in t.get_bone_count():
			var nama := t.get_bone_name(i)
			var induk := t.get_bone_parent(i)
			var dasar_induk: Basis = dunia[induk] if induk >= 0 else Basis.IDENTITY
			if nama in PETA:
				var beda: Basis = rekam[f][nama] * diam[nama].basis.inverse()
				dunia[i] = beda * lurus.get(nama, Basis.IDENTITY) * t.get_bone_global_rest(i).basis.orthonormalized()
				a.rotation_track_insert_key(trek[nama], waktu, (dasar_induk.inverse() * dunia[i]).get_rotation_quaternion())
			else:
				dunia[i] = dasar_induk * t.get_bone_rest(i).basis.orthonormalized()
		var geser: Vector3 = (rekam[f]["_hips"] - diam["Hips"].origin) * skala
		var induk_hips := t.get_bone_parent(hips)
		var ruang := t.get_bone_global_rest(induk_hips) if induk_hips >= 0 else Transform3D.IDENTITY
		a.position_track_insert_key(trek_hips, waktu, ruang.affine_inverse() * (t.get_bone_global_rest(hips).origin + geser))

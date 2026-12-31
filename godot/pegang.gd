# Kedua lengan meraih titik tertentu (IK dua tulang), dikerjakan sesudah animasi.
# Dipakai panggung untuk p.ambil, p.pegang, dan p.tangkap. influence = seberapa kuat (0..1).
extends SkeletonModifier3D

var kiri := Vector3.ZERO    # tujuan tangan kiri, koordinat dunia
var kanan := Vector3.ZERO
var depan := Vector3.BACK

func _process_modification() -> void:
	var t := get_skeleton()
	_lengan(t, "L", kiri)
	_lengan(t, "R", kanan)

func _lengan(t: Skeleton3D, sisi: String, tujuan_dunia: Vector3) -> void:
	var atas := t.find_bone("UpperArm_" + sisi)
	var bawah := t.find_bone("Forearm_" + sisi)
	var tangan := t.find_bone("Hand_" + sisi)
	if atas < 0 or bawah < 0 or tangan < 0:
		return
	var ke_rangka := t.global_transform.affine_inverse()
	var s := t.get_bone_global_pose(atas).origin
	var e := t.get_bone_global_pose(bawah).origin
	var h := t.get_bone_global_pose(tangan).origin
	var a := s.distance_to(e)
	var b := e.distance_to(h)
	var arah := ke_rangka * tujuan_dunia - s
	var d := clampf(arah.length(), absf(a - b) + 0.001, a + b - 0.001)
	arah = arah.normalized()
	# siku mengarah ke luar dan ke bawah
	var luar := (t.global_transform * s - tujuan_dunia)
	luar.y = 0
	var siku: Vector3 = ke_rangka.basis * (luar.normalized() * 0.6 + Vector3.DOWN - depan * 0.4)
	siku = (siku - arah * siku.dot(arah)).normalized()
	var c := clampf((a * a + d * d - b * b) / (2.0 * a * d), -1.0, 1.0)
	_putar(t, atas, e - s, arah * c + siku * sqrt(1.0 - c * c))
	e = t.get_bone_global_pose(bawah).origin
	h = t.get_bone_global_pose(tangan).origin
	_putar(t, bawah, h - e, s + arah * d - e)

# Putar tulang supaya arah "dari" menjadi arah "ke" (ruang kerangka)
func _putar(t: Skeleton3D, tulang: int, dari: Vector3, ke: Vector3) -> void:
	var baru := Basis(Quaternion(dari.normalized(), ke.normalized())) * t.get_bone_global_pose(tulang).basis.orthonormalized()
	var induk := t.get_bone_parent(tulang)
	var dasar := t.get_bone_global_pose(induk).basis.orthonormalized() if induk >= 0 else Basis.IDENTITY
	t.set_bone_pose_rotation(tulang, (dasar.inverse() * baru).get_rotation_quaternion())

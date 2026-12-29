extends RefCounted

static func buat_kue(p: Node, posisi: Vector3) -> Node3D:
	var grup := Node3D.new()
	grup.position = posisi
	p.add_child(grup)

	var dasar := MeshInstance3D.new()
	var bentuk := CylinderMesh.new()
	bentuk.top_radius = 0.62
	bentuk.bottom_radius = 0.68
	bentuk.height = 0.42
	dasar.mesh = bentuk
	var krim := StandardMaterial3D.new()
	krim.albedo_color = Color("#ffb6c9")
	krim.roughness = 0.72
	dasar.material_override = krim
	grup.add_child(dasar)

	var atas := MeshInstance3D.new()
	var bentuk_atas := CylinderMesh.new()
	bentuk_atas.top_radius = 0.61
	bentuk_atas.bottom_radius = 0.61
	bentuk_atas.height = 0.09
	atas.mesh = bentuk_atas
	atas.position.y = 0.23
	var putih := StandardMaterial3D.new()
	putih.albedo_color = Color("#fff0dc")
	atas.material_override = putih
	grup.add_child(atas)

	for i in 3:
		var lilin := MeshInstance3D.new()
		var tabung := CylinderMesh.new()
		tabung.top_radius = 0.035
		tabung.bottom_radius = 0.035
		tabung.height = 0.28
		lilin.mesh = tabung
		lilin.position = Vector3(-0.22 + i * 0.22, 0.41, 0.0)
		var warna := StandardMaterial3D.new()
		warna.albedo_color = [Color("#69c9ff"), Color("#ffd45c"), Color("#9b83ef")][i]
		lilin.material_override = warna
		grup.add_child(lilin)
	return grup

static func buat_kotak(p: Node, posisi: Vector3) -> Node3D:
	var kotak := MeshInstance3D.new()
	var bentuk := BoxMesh.new()
	bentuk.size = Vector3(1.55, 0.55, 1.35)
	kotak.mesh = bentuk
	kotak.position = posisi
	var bahan := StandardMaterial3D.new()
	bahan.albedo_color = Color("#f5dfbd")
	kotak.material_override = bahan
	p.add_child(kotak)
	return kotak

# Adegan 2 — Pencuri Kecil
extends RefCounted

const Properti := preload("res://film/operasi_kue/properti.gd")

func jalan(p) -> void:
	p.tempat("ruangTamu")
	var nuis = p.karakter("poponuis", 2.0, 1.0, 1)
	var tikus = p.karakter("tikus", -5.8, 1.8)
	var kue = Properti.buat_kue(p, Vector3(0.0, 1.0, 0.0))
	var status_kue := {"dibawa": false}
	p.animasikan(58.0, func(_u, _d):
		if status_kue.dibawa:
			kue.position = tikus.objek.position + Vector3(0, 0.95, 0))

	p.kamera(Vector3(-2.2, 2.4, 8.8), Vector3(-1.0, 1.0, 0.5))
	p.suara("musikNgendap", 55.0)
	nuis.main("sleep")
	nuis.ekspresi("netral")
	await p.tunggu(5.0)
	# Beat komedi: Poponuis menyadari dirinya mengejar arah yang salah.
	p.suara("hmm")
	await p.tunggu(4.0)

	tikus.ekspresi("licik")
	tikus.main("sneak")
	tikus.jalan_ke(-1.2, 0.3, "sneak", 1.1)
	await p.tunggu(6.0)
	p.kamera(Vector3(-1.0, 2.0, 6.2), Vector3(-1.0, 0.9, 0.3), 2.0)
	tikus.main("look")
	await p.tunggu(3.0)

	# Tikus mengangkat kue dan kabur.
	tikus.main("grab")
	p.suara("pop")
	p.teks("DAPAT!", 1.2, Vector2(0.55, 0.25), 120)
	await p.tunggu(2.0)
	status_kue.dibawa = true
	tikus.main("carry")
	tikus.ekspresi("senang")
	tikus.jalan_ke(-5.8, 1.8, "run", 3.4)
	p.suara("syut")
	await p.tunggu(5.0)

	nuis.main("surprised")
	nuis.ekspresi("kaget")
	p.suara("kaget")
	p.teks("KUEKU!", 1.4, Vector2(0.5, 0.23), 145)
	await p.tunggu(3.0)
	nuis.main("angry")
	nuis.ekspresi("marah")
	nuis.ancang(0.5, -5.8, 1.8)
	p.suara("langkah", 1.0)
	await p.tunggu(0.6)

	p.kamera(Vector3(-0.2, 3.0, 9.0), Vector3(-0.8, 1.1, 0.8), 1.0)
	p.suara("musikKejar", 32.0)
	p.ikuti([tikus, nuis], 8.0, 2.8)
	tikus.rute([Vector2(-5.8, 1.8), Vector2(-5.0, -1.2), Vector2(3.8, -1.0), Vector2(4.0, 2.0), Vector2(-3.5, 2.2)], 3.8)
	nuis.kejar(tikus, 1.8, 4.4)
	await p.tunggu(12.0)

	# Tikus lolos melewati sofa; Poponuis salah belok.
	tikus.jalan_ke(5.5, -1.0, "run", 4.0)
	nuis.jalan_ke(4.0, 2.0, "run", 4.0)
	await p.tunggu(5.0)
	p.suara("boing")
	p.teks("SALAH ARAH!", 1.3, Vector2(0.5, 0.2), 105)
	await p.tunggu(5.0)
	nuis.hadap(5.5, -1.0)
	nuis.main("angry")
	await p.tunggu(5.0)
	tikus.main("laugh")
	tikus.ekspresi("tertawa")
	p.suara("cicit")
	await p.tunggu(5.0)

# Adegan 1 — Hari yang Sempurna
extends RefCounted

const Properti := preload("res://film/operasi_kue/properti.gd")

func jalan(p) -> void:
	p.tempat("ruangTamu")
	var nuis = p.karakter("poponuis", 1.8, 1.2, 1)
	var tikus = p.karakter("tikus", -7.0, 2.0)
	var kucing = p.karakter("kucing", -8.5, 1.0)
	var kue = Properti.buat_kue(p, Vector3(0.2, 1.05, 0.0))

	p.kamera(Vector3(0.2, 3.1, 9.8), Vector3(0.0, 1.3, 0.2))
	p.suara("musikSantai", 58.0)
	nuis.ekspresi("senang")
	nuis.main("happy")
	await p.tunggu(6.0)

	p.kamera(Vector3(1.0, 2.5, 7.0), Vector3(0.2, 1.5, 0.0), 3.0)
	nuis.jalan_ke(0.8, 0.2, "walk", 1.3)
	await p.tunggu(5.0)
	nuis.main("look")
	nuis.hadap(0.2, 0.0)
	await p.tunggu(4.0)

	# Poponuis menyadari ada satu bagian kue yang hilang.
	nuis.main("surprised")
	nuis.ekspresi("kaget")
	p.suara("kaget")
	p.teks("HAH?!", 1.5, Vector2(0.72, 0.25), 150)
	await p.tunggu(3.0)
	nuis.main("angry")
	nuis.ekspresi("marah")
	p.suara("hmm")
	p.teks("SIAPA?!", 1.5)
	await p.tunggu(4.0)

	# Tikus pura-pura tidak tahu apa-apa.
	tikus.hadap(0.0, 0.0)
	tikus.ekspresi("licik")
	tikus.main("look")
	p.kamera(Vector3(-3.0, 2.4, 8.5), Vector3(-4.0, 1.0, 1.0), 2.0)
	await p.tunggu(5.0)
	tikus.main("idle")
	await p.tunggu(5.0)

	# Poponuis menjaga kue, tetapi terlalu percaya diri.
	p.kamera(Vector3(0.0, 2.8, 8.8), Vector3(0.0, 1.2, 0.0), 2.0)
	nuis.main("sit")
	nuis.ekspresi("netral")
	await p.tunggu(7.0)
	nuis.main("sleep")
	p.suara("musikSantai", 12.0)
	await p.tunggu(8.0)

	# Tikus mulai mendekat diam-diam.
	tikus.ekspresi("licik")
	tikus.jalan_ke(-2.0, 0.4, "sneak", 1.0)
	await p.tunggu(6.0)
	p.teks("...", 1.0, Vector2(0.5, 0.22), 100)
	await p.tunggu(4.0)
	nuis.main("look")
	nuis.hadap(-2.0, 0.4)
	await p.tunggu(2.0)

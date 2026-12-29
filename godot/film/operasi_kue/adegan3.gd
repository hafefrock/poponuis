# Adegan 3 — Pemburu Ikut Campur
extends RefCounted

const Properti := preload("res://film/operasi_kue/properti.gd")

func jalan(p) -> void:
	p.tempat("ruangTamu")
	var nuis = p.karakter("poponuis", 4.0, 1.8, 1)
	var tikus = p.karakter("tikus", -4.8, 1.8)
	var kucing = p.karakter("kucing", -7.5, 1.0)
	var kue = Properti.buat_kue(p, Vector3(-4.8, 1.0, 1.8))
	p.animasikan(58.0, func(_u, _d):
		kue.position = tikus.objek.position + Vector3(0, 0.95, 0))

	p.kamera(Vector3(-1.0, 3.0, 9.5), Vector3(-1.5, 1.1, 1.0))
	p.suara("musikKejar", 58.0)
	tikus.main("carry")
	tikus.ekspresi("senang")
	await p.tunggu(4.0)

	kucing.main("look")
	kucing.ekspresi("marah")
	p.kamera(Vector3(-6.0, 2.2, 6.8), Vector3(-6.0, 0.9, 1.2), 2.0)
	await p.tunggu(3.0)
	kucing.main("surprised")
	p.suara("meong")
	p.teks("MEONG?!", 1.2, Vector2(0.7, 0.25), 120)
	await p.tunggu(2.0)

	# Kucing melihat tikus membawa kue.
	kucing.main("run")
	kucing.kejar(tikus, 1.2, 4.8)
	tikus.rute([Vector2(-4.8, 1.8), Vector2(-2.5, -1.8), Vector2(3.8, -1.6), Vector2(4.5, 1.8), Vector2(-1.0, 2.4)], 4.1)
	p.ikuti([tikus, kucing], 8.5, 2.8)
	p.suara("syut")
	await p.tunggu(10.0)

	nuis.main("surprised")
	nuis.ekspresi("kaget")
	p.suara("kaget")
	p.kamera(Vector3(2.0, 2.5, 8.2), Vector3(2.0, 1.2, 1.0), 1.5)
	await p.tunggu(3.0)
	nuis.main("run")
	nuis.ekspresi("marah")
	nuis.kejar(kucing, 1.6, 5.0)
	p.suara("langkah", 8.0)
	await p.tunggu(8.0)

	# Kucing terpeleset, tikus tetap melaju.
	p.kamera(Vector3(0.0, 2.7, 9.0), Vector3(0.0, 1.1, 0.5), 1.0)
	kucing.berhenti()
	p.suara("siulJatuh", 1.0)
	await p.terpental(kucing, 1.2, 1.4, 1.5, 0.8, 1.5)
	p.suara("gedebuk")
	p.suara("bintang")
	p.teks("BOING!", 1.2)
	await p.tunggu(4.0)
	kucing.main("sad")
	kucing.ekspresi("sedih")
	await p.tunggu(4.0)

	# Poponuis menolong kucing, lalu menunjuk ke arah tikus.
	nuis.hadap(1.0, 1.4)
	nuis.main("point")
	p.teks("KEJAR DIA!", 1.5, Vector2(0.5, 0.2), 110)
	await p.tunggu(4.0)
	kucing.main("run")
	kucing.ekspresi("marah")
	await p.tunggu(5.0)
	# Mereka bersiap menyerbu lagi setelah salah paham.
	p.teks("SATU TIM!", 1.2, Vector2(0.5, 0.2), 105)
	await p.tunggu(12.0)

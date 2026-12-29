# Adegan 5 — Plot Twist
extends RefCounted

const Properti := preload("res://film/operasi_kue/properti.gd")

func jalan(p) -> void:
	p.tempat("ruangTamu")
	var nuis = p.karakter("poponuis", -2.2, 1.5, 1)
	var tikus = p.karakter("tikus", 4.8, 1.8)
	var kucing = p.karakter("kucing", -5.0, 1.0)
	var kue = Properti.buat_kue(p, Vector3(0.0, 1.0, 0.0))
	var kotak = Properti.buat_kotak(p, Vector3(0.0, 0.35, 0.0))

	p.kamera(Vector3(0.0, 3.0, 9.5), Vector3(0.0, 1.2, 0.4))
	p.suara("musikSantai", 58.0)
	nuis.main("look")
	nuis.ekspresi("sedih")
	await p.tunggu(6.0)

	# Mereka menemukan kotak kue yang tertinggal.
	p.kamera(Vector3(0.0, 2.2, 6.8), Vector3(0.0, 0.8, 0.0), 2.0)
	nuis.main("happy")
	nuis.ekspresi("senang")
	kucing.main("look")
	await p.tunggu(5.0)
	nuis.jalan_ke(-0.2, 0.2, "walk", 1.3)
	await p.tunggu(4.0)
	p.suara("ding")
	p.teks("KETEMU!", 1.2, Vector2(0.5, 0.22), 125)
	await p.tunggu(3.0)

	# Kotak dibuka, tetapi tikus ternyata bersembunyi di dalamnya.
	kotak.visible = false
	kue.visible = false
	tikus.posisi(0.0, 0.2)
	tikus.main("surprised")
	tikus.ekspresi("takut")
	p.suara("kaget")
	p.getar(0.16, 0.5)
	p.teks("?!", 1.0, Vector2(0.5, 0.2), 180)
	await p.tunggu(4.0)

	nuis.main("angry")
	nuis.ekspresi("marah")
	kucing.main("run")
	kucing.ekspresi("marah")
	p.suara("meong")
	p.suara("musikKejar", 18.0)
	tikus.main("run")
	tikus.ekspresi("takut")
	tikus.rute([Vector2(3.8, 1.8), Vector2(3.8, -1.8), Vector2(-3.8, -1.8), Vector2(-3.8, 1.8), Vector2(3.8, 1.8)], 4.8)
	kucing.kejar(tikus, 1.2, 5.0)
	nuis.kejar(kucing, 1.6, 5.2)
	p.ikuti([tikus, kucing, nuis], 9.0, 3.0)
	await p.tunggu(10.0)

	# Semua kembali berlari, lalu jatuh beruntun.
	p.kamera(Vector3(0.0, 2.6, 8.8), Vector3(0.0, 1.0, 0.5), 1.0)
	p.suara("siulJatuh", 0.8)
	await p.tunggu(0.8)
	p.suara("gubrak")
	p.getar(0.25, 0.7)
	p.teks("KACAU!", 1.2)
	await p.terpental(tikus, 0.0, 1.0, 1.2, 0.7, 1.0)
	await p.terpental(kucing, -1.5, 1.2, 1.0, 0.7, 1.0)
	await p.terpental(nuis, 1.5, 1.2, 1.0, 0.7, -1.0)
	p.suara("gedebuk")
	p.suara("bintang")
	p.gepeng(tikus, 1.0)
	p.gepeng(kucing, 1.0)
	p.gepeng(nuis, 1.0)
	await p.tunggu(6.0)

	# Penutup: tikus memegang remah terakhir dan semua menatap kamera.
	p.kamera(Vector3(0.0, 2.7, 8.6), Vector3(0.0, 1.2, 0.5), 2.0)
	tikus.main("laugh")
	tikus.ekspresi("tertawa")
	nuis.main("sad")
	nuis.ekspresi("sedih")
	kucing.main("sad")
	kucing.ekspresi("sedih")
	p.teks("BERSAMBUNG...?", 2.0, Vector2(0.5, 0.2), 105)
	p.suara("gagal")
	await p.tunggu(7.0)
	# Tahan pose akhir agar punchline terbaca.
	await p.tunggu(14.0)

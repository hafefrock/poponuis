# Adegan 2: tikus membawa lari bunga, kucing mengejar, Poponuis mendapati bangku kosong.
extends RefCounted

const P := preload("properti.gd")

func jalan(p) -> void:
	p.tempat("ruangTamu")
	P.bangku(p)
	var bunga := P.bunga(p)
	var tikus = p.karakter("tikus", 0.85, 1.9)
	var kucing = p.karakter("kucing", -4.5, 2.8)
	var orang = p.karakter("poponuis", -8.0, 2.0, 1)
	orang.objek.visible = false     # belum masuk ruangan
	tikus.hadap(0, 1.6)
	tikus.ekspresi("licik")
	p.kamera(Vector3(0.4, 2.3, 6.8), Vector3(0.35, 1.5, 1.7))
	await p.tunggu(0.6)

	tikus.bebas = true      # sengaja mendekat ke bangku
	tikus.jalan_ke(0.52, 1.72, "walk", 0.8)
	await tikus.sampai
	tikus.hadap(0, 1.6)
	p.kamera(Vector3(1.6, 1.7, 5.4), Vector3(0.35, 1.05, 1.7), 0.8)
	await p.tunggu(0.4)
	p.suara("tik")
	await p.ambil(tikus, bunga, 1.0)
	p.suara("pop")
	tikus.hadap(1.4, 9)
	tikus.ekspresi("tertawa")
	p.suara("cicit")
	p.kamera(Vector3(1.0, 1.6, 5.2), Vector3(0.45, 1.0, 1.8), 1.0)
	await p.tunggu(1.3)

	kucing.ekspresi("kaget")
	kucing.jalan_ke(-1.7, 2.3, "walk", 2.4)
	p.kamera(Vector3(-0.4, 2.5, 8.4), Vector3(-0.4, 1.3, 2.0), 0.8)
	await kucing.sampai
	kucing.hadap(0.55, 1.75)
	p.suara("meong")
	kucing.ekspresi("marah")
	p.reaksi(kucing, 3.2, 0.5)
	await p.tunggu(1.1)

	p.kamera(Vector3(0, 2.8, 8.8), Vector3(0, 1.2, 1.8))
	tikus.hadap(-1.7, 2.3)
	tikus.main("surprised")
	tikus.ekspresi("takut")
	p.suara("kaget")
	kucing.ancang(0.7, 0.55, 1.75)
	await p.tunggu(0.8)

	tikus.bebas = false
	p.musik("kejar", 3.6)
	p.suara("syut")
	kucing.kejar(tikus, 1.5, 4.6)
	tikus.rute([Vector2(2.0, 3.0), Vector2(1.0, 4.2), Vector2(6.5, 3.6)], 4.2)
	p.kamera(Vector3(0.8, 2.8, 10.0), Vector3(1.0, 1.1, 2.2), 1.2)
	await p.tunggu(2.6)
	kucing.berhenti()
	kucing.posisi(9.0, 4.0)
	tikus.posisi(9.5, 3.0)
	bunga.visible = false

	orang.objek.visible = true
	orang.posisi(-3.6, 2.0)
	orang.ekspresi("senang")
	orang.jalan_ke(-1.1, 1.8, "walk", 1.8)
	p.kamera(Vector3(-0.4, 2.6, 7.4), Vector3(-0.5, 1.5, 1.6))
	await orang.sampai
	orang.hadap(0, 1.7)
	await p.tunggu(0.6)
	orang.ekspresi("kaget")
	orang.main("surprised")
	p.suara("kaget")
	p.reaksi(orang, 3.6, 0.4)
	await p.tunggu(1.3)
	orang.ekspresi("marah")
	orang.main("angry")
	p.suara("hmm")
	await p.tunggu(1.2)
	p.kamera(Vector3(0, 2.8, 8.8), Vector3(0, 1.3, 2.0))
	orang.ancang(0.5, 6.0, 3.6)
	await p.tunggu(0.55)
	p.suara("syut")
	orang.rute([Vector2(1.6, 2.6), Vector2(7.0, 3.6)], 4.5)
	await p.tunggu(1.3)

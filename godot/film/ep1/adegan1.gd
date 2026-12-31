# Adegan 1: Poponuis merawat bunga dari planetnya. Tikus diam-diam mendekat.
extends RefCounted

const P := preload("properti.gd")

func jalan(p) -> void:
	p.tempat("ruangTamu")
	P.bangku(p)
	var bunga := P.bunga(p)
	P.goyang(p, bunga, 16.0)
	var orang = p.karakter("poponuis", -3.6, 2.2, 1)
	var tikus = p.karakter("tikus", 4.6, 0.6)

	p.kamera(Vector3(0, 2.2, 4.9), Vector3(0, 1.75, 1.6))
	p.kamera(Vector3(0, 2.6, 6.4), Vector3(0, 1.7, 1.6), 3.0)
	p.musik("santai", 9.0)
	p.suara("bintang")
	p.teks("POPONUIS", 2.8, Vector2(0.5, 0.14), 120)
	p.teks("The Home Flower", 2.8, Vector2(0.5, 0.22), 58, Color("ffffff"))
	await p.tunggu(2.0)

	orang.ekspresi("senang")
	orang.jalan_ke(-1.15, 1.8, "walk", 1.5)
	p.kamera(Vector3(-0.3, 2.7, 8.0), Vector3(-0.5, 1.5, 1.6), 1.8)
	await orang.sampai
	orang.hadap(0.2, 2.2)
	orang.main("talk")
	p.kamera(Vector3(-0.5, 2.4, 6.8), Vector3(-0.55, 1.6, 1.6), 2.5)
	await p.tunggu(1.0)
	p.suara("bintang")
	p.debu(Vector3(0, 2.0, 1.9), 0.06, 8, 0.8, Color("8ef0ff"))
	await p.tunggu(1.4)
	p.suara("hmm")
	orang.ekspresi("tertawa")
	orang.main("happy")
	await p.tunggu(1.3)

	orang.ekspresi("senang")
	orang.jalan_ke(-6.0, 2.4, "walk", 2.2)
	await p.tunggu(1.6)

	tikus.ekspresi("licik")
	p.musik("mengendap", 6.0)
	p.kamera(Vector3(1.3, 2.0, 6.6), Vector3(1.0, 1.2, 1.6))
	p.kamera(Vector3(0.5, 1.9, 6.0), Vector3(0.4, 1.3, 1.6), 3.0)
	tikus.jalan_ke(0.85, 1.9, "sneak", 1.3)
	await tikus.sampai
	tikus.hadap(0, 1.6)
	tikus.main("look")
	tikus.ekspresi("kaget")
	p.suara("cicit")
	await p.tunggu(1.0)
	tikus.hadap(2.0, 9.0)
	tikus.main("idle")
	tikus.ekspresi("licik")
	p.kamera(Vector3(1.7, 1.6, 5.4), Vector3(0.8, 1.15, 1.9))
	p.kamera(Vector3(1.5, 1.5, 4.8), Vector3(0.8, 1.15, 1.9), 1.6)
	await p.tunggu(1.6)

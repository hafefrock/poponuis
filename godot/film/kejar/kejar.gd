# 5 detik: kucing mengejar tikus di ruang tamu, Poponuis marah.
extends RefCounted

func jalan(p) -> void:
	p.tempat("ruangTamu")
	var orang = p.karakter("poponuis", -2.2, -0.4, 1)
	var tikus = p.karakter("tikus", -5.5, 1.6)
	var kucing = p.karakter("kucing", -8.0, 1.4)
	p.kamera(Vector3(-0.6, 3.0, 9.6), Vector3(-0.4, 2.0, 0))
	p.kamera(Vector3(0.9, 2.6, 8.8), Vector3(0.5, 1.9, 0), 5.0)

	orang.hadap(0, 6)
	orang.ekspresi("kaget")
	p.suara("musikKejar", 5.0)
	tikus.ekspresi("tertawa")
	kucing.ekspresi("marah")
	tikus.jalan_ke(6.0, 1.9, "run", 3.0)
	await p.tunggu(0.5)
	kucing.jalan_ke(4.4, 1.5, "run", 3.0)
	await p.tunggu(1.2)
	p.suara("kaget")
	orang.hadap(5, 2)
	orang.main("point")
	orang.ekspresi("marah")
	await p.tunggu(3.3)

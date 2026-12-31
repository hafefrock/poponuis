# Adegan 4: semua tenang... sampai tikus bersin. Bersambung.
extends RefCounted

const P := preload("properti.gd")

func jalan(p) -> void:
	p.tempat("ruangTamu")
	P.bangku(p)
	var bunga := P.bunga(p)
	P.goyang(p, bunga, 18.0)
	var orang = p.karakter("poponuis", -0.95, 1.8, 1)
	var tikus = p.karakter("tikus", 0.85, 1.9)
	var kucing = p.karakter("kucing", 1.45, 2.8)
	orang.hadap(0.2, 2.2)
	tikus.hadap(0, 1.6)
	kucing.hadap(0, 1.6)
	orang.ekspresi("senang")
	tikus.ekspresi("senang")
	kucing.ekspresi("senang")
	p.kamera(Vector3(0.3, 2.8, 10.0), Vector3(0.2, 1.4, 1.9))
	p.kamera(Vector3(0.2, 2.6, 9.0), Vector3(0.2, 1.4, 1.9), 3.6)
	p.musik("santai", 4.6)
	orang.main("talk")
	p.suara("hmm")
	await p.tunggu(2.6)
	tikus.main("look")
	p.suara("bintang")
	await p.tunggu(1.2)

	# AH... AH...
	p.kamera(Vector3(-0.4, 1.9, 5.8), Vector3(0.6, 1.3, 1.9))
	tikus.ekspresi("kaget")
	p.teks("AH...", 0.7, Vector2(0.68, 0.2), 80, Color("ffffff"))
	p.melar(tikus, 0.6, 0.15)
	await p.tunggu(0.9)
	p.teks("AH...", 0.7, Vector2(0.4, 0.17), 100, Color("ffffff"))
	p.melar(tikus, 0.6, 0.25)
	await p.tunggu(0.9)
	p.teks("ACHOO!", 1.1, Vector2(0.5, 0.18), 150)
	p.suara("plak")
	p.suara("syut")
	p.getar(0.16, 0.45)
	p.gepeng(tikus, 0.6, 0.35)
	p.kamera(Vector3(0.6, 2.4, 7.4), Vector3(0.1, 1.6, 1.8), 0.25)
	p.debu(Vector3(0.1, 1.9, 1.9), 0.12, 10, 0.8, Color("ffd9f4"))
	_rontok(p, bunga)
	orang.ekspresi("kaget")
	kucing.ekspresi("kaget")
	tikus.ekspresi("takut")
	orang.main("idle")
	await p.tunggu(1.8)

	# hening: tinggal tangkai
	p.kamera(Vector3(0.1, 2.2, 5.2), Vector3(0, 1.75, 1.6))
	p.kamera(Vector3(0.05, 2.1, 4.4), Vector3(0, 1.75, 1.6), 1.6)
	p.suara("gagal")
	await p.tunggu(1.7)

	orang.hadap(-0.6, 9)
	orang.ekspresi("marah")
	orang.main("angry")
	p.suara("hmm")
	p.reaksi(orang, 3.6, 0.3)
	await p.tunggu(1.4)

	p.kamera(Vector3(1.2, 2.0, 7.0), Vector3(1.2, 1.1, 2.3))
	tikus.hadap(1.45, 2.8)
	kucing.hadap(0.85, 1.9)
	tikus.main("point")
	kucing.main("point")
	p.suara("cicit")
	p.suara("meong")
	await p.tunggu(1.5)

	p.kamera(Vector3(0.2, 3.0, 9.6), Vector3(0.4, 1.2, 2.4))
	p.musik("kejar", 2.4)
	p.suara("syut")
	tikus.ekspresi("takut")
	kucing.ekspresi("takut")
	tikus.rute([Vector2(1.0, 4.6), Vector2(7.0, 4.8)], 4.2)
	kucing.rute([Vector2(1.6, 4.0), Vector2(8.0, 4.4)], 4.2)
	await p.tunggu(0.5)
	orang.rute([Vector2(0.0, 3.8), Vector2(7.0, 4.6)], 4.4)
	await p.tunggu(2.0)

	p.musik("kalah", 2.8)
	p.kamera(Vector3(0.1, 2.4, 6.0), Vector3(0, 1.6, 1.6), 1.0)
	p.teks("TO BE CONTINUED...", 2.8, Vector2(0.5, 0.2), 58)
	await p.tunggu(2.8)

# Kelopak lepas, beterbangan lalu jatuh ke lantai
func _rontok(p, bunga: Node3D) -> void:
	var i := 0
	for k in bunga.get_meta("kelopak"):
		k.reparent(p)
		var awal: Vector3 = k.position
		var a := i * TAU / 7
		var tujuan := Vector3(awal.x - 0.3 + cos(a) * 1.3, 0.08 + i * 0.004, awal.z + 0.3 + sin(a) * 0.9)
		var lama := 1.6 + (i % 3) * 0.3
		p.animasikan(lama, func(u, _d):
			var t := 1.0 - pow(1.0 - u, 2)
			k.position = awal.lerp(tujuan, t) + Vector3(sin(u * 12.0) * 0.12 * (1.0 - u), sin(u * PI) * 0.7, 0)
			k.rotation = Vector3(u * 7.0, u * 5.0, u * 6.0).lerp(Vector3(PI / 2, 0, a), smoothstep(0.8, 1.0, u)))
		i += 1

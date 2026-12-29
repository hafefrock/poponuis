# Adegan 4 — Kekacauan Besar
extends RefCounted

func jalan(p) -> void:
	p.tempat("ruangTamu")
	var nuis = p.karakter("poponuis", -3.8, 1.8, 1)
	var tikus = p.karakter("tikus", 0.0, 1.8)
	var kucing = p.karakter("kucing", -6.0, 1.0)

	p.kamera(Vector3(0.0, 3.2, 10.0), Vector3(-1.0, 1.1, 0.5))
	p.suara("musikKejar", 59.0)
	tikus.ekspresi("licik")
	tikus.main("run")
	tikus.rute([Vector2(3.8, 1.8), Vector2(3.8, -1.8), Vector2(-3.8, -1.8), Vector2(-3.8, 1.8), Vector2(3.8, 1.8)], 4.5)
	kucing.kejar(tikus, 1.4, 5.0)
	nuis.kejar(kucing, 1.8, 5.2)
	p.ikuti([tikus, kucing, nuis], 9.0, 3.0)
	await p.tunggu(12.0)

	# Mereka berputar mengelilingi ruangan.
	p.suara("syut")
	p.suara("langkah", 8.0)
	tikus.rute([Vector2(-3.8, 1.8), Vector2(3.8, 1.8), Vector2(3.8, -1.8), Vector2(-3.8, -1.8), Vector2(-3.8, 1.8)], 5.0)
	await p.tunggu(8.0)

	# Kucing dan Poponuis hampir menangkap tikus, tetapi saling bertabrakan.
	p.kamera(Vector3(0.0, 2.5, 8.0), Vector3(0.0, 1.1, 0.4), 1.0)
	tikus.berhenti()
	kucing.berhenti()
	nuis.berhenti()
	kucing.jalan_ke(0.0, 1.8, "run", 5.5)
	nuis.jalan_ke(0.0, 1.8, "run", 6.0)
	await p.tunggu(1.0)
	p.suara("siulJatuh", 0.7)
	await p.tunggu(0.7)
	p.suara("gubrak")
	p.suara("bintang")
	p.getar(0.28, 0.8)
	p.teks("DOUBLE BONK!", 1.5, Vector2(0.5, 0.22), 125)
	p.debu(Vector3(0.0, 0.0, 1.6), 0.5, 18)
	await p.terpental(kucing, -1.6, 1.3, 1.4, 0.8, 1.5)
	await p.terpental(nuis, 1.6, 1.3, 1.5, 0.8, -1.5)
	kucing.main("sad")
	nuis.main("sad")
	kucing.ekspresi("sedih")
	nuis.ekspresi("kaget")
	p.gepeng(kucing, 1.2)
	p.gepeng(nuis, 1.2)
	p.pusing(kucing, 5.0)
	p.pusing(nuis, 5.0)
	await p.tunggu(7.0)

	# Tikus kembali mengambil jarak.
	tikus.main("laugh")
	tikus.ekspresi("tertawa")
	tikus.jalan_ke(4.0, -1.5, "run", 4.0)
	p.suara("cicit")
	await p.tunggu(7.0)
	nuis.main("angry")
	nuis.ekspresi("marah")
	await p.tunggu(5.0)
	# Jeda reaksi sebelum pengejaran terakhir.
	p.teks("BELUM SELESAI!", 1.4, Vector2(0.5, 0.2), 100)
	await p.tunggu(18.0)

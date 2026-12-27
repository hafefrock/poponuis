# Cahaya tiap ruangan (mengikuti Src/rumah/sinema.js).
extends RefCounted

# matahari: [warna, kuat, asal]; titik: [warna, kuat, jangkauan, x, y, z, bayangan]
const DAFTAR := {
	"ruangTamu": {"latar": "2a1c18", "isi": ["d8c4b4", 0.28], "matahari": ["ffe4c8", 0.35, Vector3(4, 8, 10)], "titik": [
		["ff7a2a", 0.7, 5, 0.75, 0.9, -3.0, false], ["ffd9a0", 0.55, 8, -0.9, 4.9, -1.2, true],
		["ffb45e", 0.55, 6, 3.75, 1.85, -2.3, true], ["ffa060", 0.7, 7, 5.4, 3.8, -5.2, false]]},
	"dapur": {"latar": "2a1c18", "isi": ["e0d4c4", 0.3], "matahari": ["ffe0b0", 0.35, Vector3(4, 8, 10)], "titik": [
		["ffd9a0", 0.9, 12, -0.4, 4.5, 3.4, true], ["ff8a30", 0.5, 5, 1.0, 1.0, -1.9, false],
		["fff0d8", 0.8, 10, -3, 4.5, -1, true], ["ffa060", 0.6, 7, -6.6, 3.5, -0.4, false]]},
	"kamar": {"latar": "1a1430", "isi": ["9a8ac0", 0.3], "matahari": ["8fa8ff", 0.25, Vector3(4, 8, 10)], "titik": [
		["ffc07a", 0.9, 11, 0.4, 5.2, 2.6, true], ["9fb4ff", 0.7, 9, 0, 3.8, -1.8, true],
		["9fffe0", 0.4, 6, 5.0, 2.8, 2.4, false], ["ffb070", 0.5, 7, -6.8, 3.5, 3, false]]},
	"halaman": {"latar": "a8cdf0", "isi": ["cfe4ff", 0.5], "matahari": ["ffe2b8", 1.1, Vector3(-22, 32, 22)], "titik": [
		["ffb45e", 0.5, 6, 0, 3.6, 10, false]]},
}

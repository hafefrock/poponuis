// Adegan 1: rebutan keju (sekitar 10 detik, tanpa dialog)
import { ruangTamu, keju } from '../../Src/latar.js';
import { gepeng, terpental, getar, debu, pusing } from '../../Src/efek.js';

export default async function adegan(panggung) {
  const LUBANG = 3.2;
  ruangTamu(panggung.scene, { lubangX: LUBANG });
  const tikus = await panggung.buatKarakter('tikus', { x: LUBANG, z: -1.9 });
  const nuis = await panggung.buatKarakter('poponuis', { pakaian: 1, x: -6.5, z: 0.2 });
  const kejuku = keju(); kejuku.scale.setScalar(0.6); kejuku.position.set(0.3, 0.09, 0.3); panggung.scene.add(kejuku);
  panggung.kamera({ posisi: [0.6, 2.4, 8.6], lihat: [0.4, 1.3, 0] });

  // 0 - 2,4 detik: tikus mengendap ke arah keju
  panggung.suara('musikNgendap', 4.6);
  await tikus.jalanKe(0.85, 0.35, { animasi: 'sneak', kecepatan: 1.15 });

  // 2,4 - 3,4: keju diambil
  tikus.hadap(0.85, 6); tikus.main('carry');
  tikus.tulang.Chest.add(kejuku); kejuku.scale.setScalar(1); kejuku.position.set(0, -0.05, 0.62);
  panggung.suara('ding');
  await panggung.tunggu(1);

  // 3,4 - 5: Poponuis mengendap dari kiri
  panggung.kamera({ posisi: [0.2, 2.2, 7.4], lihat: [-0.1, 1.25, 0], detik: 1.4 });
  await nuis.jalanKe(-0.55, 0.3, { animasi: 'sneak', kecepatan: 3.4 });
  nuis.hadap(0.85, 0.35); nuis.main('sneak');
  await panggung.tunggu(0.2);

  // 5 - 6: tikus kaget, keju terlempar
  tikus.hadap(-0.55, 0.3); tikus.main('surprised', { halus: 0.05 });
  panggung.suara('kaget'); panggung.suara('boing');
  panggung.scene.attach(kejuku);
  const awal = kejuku.position.clone(); let tk = 0;
  panggung.tiap((dt) => {
    tk = Math.min(1, tk + dt / 0.9);
    kejuku.position.set(awal.x - 0.5 * tk, awal.y * (1 - tk) + 0.09 * tk + Math.sin(tk * Math.PI) * 2.2, awal.z + 0.6 * tk);
    if (tk < 1) kejuku.rotation.z += dt * 12; else kejuku.rotation.set(0, 0, 0);
  });
  await panggung.tunggu(0.8);

  // 6 - 7,4: kejar-kejaran ke lubang
  panggung.suara('syut'); panggung.suara('musikKejar', 1.3);
  panggung.kamera({ posisi: [1.4, 2.4, 8.2], lihat: [1.6, 1.2, -0.6], detik: 0.6 });
  tikus.jalanKe(LUBANG, -2.3, { lari: true, kecepatan: 5 }).then(() => { tikus.objek.visible = false; });
  await panggung.tunggu(0.2);
  await nuis.jalanKe(LUBANG - 0.15, -1.75, { lari: true, kecepatan: 4.2 });

  // 7,4 - 8,3: menabrak dinding, gepeng, terpental, pusing
  panggung.suara('gubrak');
  getar(panggung);
  debu(panggung, [LUBANG, 0, -1.9]);
  await gepeng(panggung, nuis, { detik: 0.35, kuat: 0.5 });
  nuis.hadap(1.2, 6); nuis.main('sit', { halus: 0.12 });
  panggung.suara('siulJatuh', 0.4);
  await terpental(panggung, nuis, [LUBANG - 1.5, -0.5], { tinggi: 0.7, detik: 0.4 });
  panggung.suara('gedebuk'); panggung.suara('bintang');
  debu(panggung, [LUBANG - 1.5, 0, -0.5], { besar: 0.16 });
  pusing(panggung, nuis, { detik: 4 });
  await panggung.tunggu(0.55);

  // 8,3 - 10: tikus muncul lagi dan menertawakan
  tikus.objek.visible = true; tikus.posisi(LUBANG, -1.9).hadap(LUBANG - 0.8, 4); tikus.main('laugh', { halus: 0.05 });
  panggung.suara('cicit');
  await panggung.tunggu(0.7);
  panggung.suara('gagal');
}

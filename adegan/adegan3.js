// Komedi 10 detik tanpa dialog: rebutan keju
import { ruangTamu, keju, bintangPusing } from '../src/latar.js';

export default async function adegan3(panggung) {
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

  // 7,4 - 8,3: menabrak dinding, terpental, pusing
  panggung.suara('gubrak');
  nuis.hadap(1.2, 6); nuis.main('sit', { halus: 0.12 });
  // terpental ke belakang sambil melayang
  const dari = nuis.objek.position.clone(); let tp = 0;
  panggung.tiap((dt) => {
    if (tp >= 1) return;
    tp = Math.min(1, tp + dt / 0.4);
    nuis.objek.position.set(dari.x + (LUBANG - 1.5 - dari.x) * tp, Math.sin(tp * Math.PI) * 0.7, dari.z + (-0.5 - dari.z) * tp);
  });
  const bintang = bintangPusing(); bintang.position.set(0, 0.95, 0); nuis.tulang.Head.add(bintang);
  panggung.tiap((dt) => { bintang.rotation.y += dt * 5; });
  let guncang = 0.35;
  panggung.tiap((dt) => { guncang = Math.max(0, guncang - dt); panggung.kameraObj.position.y = 2.4 + Math.sin(guncang * 70) * guncang * 0.35; });
  await panggung.tunggu(0.35);
  panggung.suara('bintang');
  await panggung.tunggu(0.55);

  // 8,3 - 10: tikus muncul lagi dan menertawakan
  tikus.objek.visible = true; tikus.posisi(LUBANG, -1.9).hadap(LUBANG - 0.8, 4); tikus.main('laugh', { halus: 0.05 });
  panggung.suara('cicit');
  await panggung.tunggu(0.7);
  panggung.suara('gagal');
}

// Adegan 2: tikus makan dengan santai, kucing datang (sekitar 8 detik)
import { ruangTamu, keju } from '../../Src/latar.js';
import { gepeng, melar, terpental, pantul, getar, debu } from '../../Src/efek.js';

export default async function adegan(panggung) {
  ruangTamu(panggung.scene);
  const tikus = await panggung.buatKarakter('tikus', { x: 0.9, z: 0.5 });
  const kucing = await panggung.buatKarakter('kucing', { x: -5.5, z: 0.3 });
  const kejuku = keju(); kejuku.scale.setScalar(0.6); kejuku.position.set(1.35, 0.09, 0.7); panggung.scene.add(kejuku);
  panggung.kamera({ posisi: [0.4, 2.0, 7.2], lihat: [0.2, 1.0, 0] });

  tikus.hadap(0.9, 6); tikus.main('happy'); tikus.ekspresi('senang');
  panggung.suara('musikSantai', 2.6);
  await panggung.tunggu(1);

  panggung.suara('musikNgendap', 2.2);
  await kucing.jalanKe(-0.6, 0.45, { animasi: 'sneak', kecepatan: 2.2 });
  kucing.hadap(0.9, 0.5); kucing.main('sneak'); kucing.ekspresi('licik');
  panggung.suara('meong');
  await panggung.tunggu(0.6);

  tikus.hadap(-0.6, 0.45); tikus.main('surprised', { halus: 0.05 }); tikus.ekspresi('kaget');
  panggung.suara('kaget');
  await melar(panggung, tikus);

  // kucing menerkam, tikus menghindar
  panggung.suara('syut'); tikus.ekspresi('licik');
  terpental(panggung, tikus, [-1.9, 0.3], { tinggi: 2, detik: 0.55, putar: 1 });
  await terpental(panggung, kucing, [1.2, 0.6], { tinggi: 0.5, detik: 0.55 });
  panggung.suara('plak'); panggung.suara('boing');
  getar(panggung, { kuat: 0.08 }); debu(panggung, [1.2, 0, 0.6], { besar: 0.16 });
  pantul(panggung, kejuku, [2.6, 0.09, 1.0]);
  kucing.ekspresi('sedih'); kucing.main('sit', { halus: 0.1 });
  await gepeng(panggung, kucing);

  tikus.hadap(1.2, 6); tikus.main('laugh'); tikus.ekspresi('tertawa');
  panggung.suara('cicit');
  await panggung.tunggu(1);
  panggung.suara('gagal');
  await panggung.tunggu(1.2);
}

// Tes gerak 5 detik: kucing mengejar tikus di ruang tamu, Poponuis marah.
import { siapkanSinema } from '../../Src/rumah/sinema.js';

export default async function adegan(panggung) {
  const set = siapkanSinema(panggung, 'tamu', { lapisan: 8 });
  const orang = await panggung.buatKarakter('poponuis', { pakaian: 1, x: -2.2, z: -0.4 });
  const tikus = await panggung.buatKarakter('tikus', { x: -5.5, z: 1.6 });
  const kucing = await panggung.buatKarakter('kucing', { x: -8, z: 1.4 });
  for (const k of [orang, tikus, kucing]) set.kartun(k);
  panggung.kameraObj.fov = 40; panggung.kameraObj.updateProjectionMatrix();
  panggung.kamera({ posisi: [-0.6, 3.0, 9.6], lihat: [-0.4, 2.0, 0] });
  panggung.kamera({ posisi: [0.9, 2.6, 8.8], lihat: [0.5, 1.9, 0], detik: 5 });

  orang.hadap(0, 6); orang.ekspresi('kaget');
  panggung.suara('musikKejar', 5);
  tikus.ekspresi('tertawa'); kucing.ekspresi('marah');
  tikus.jalanKe(6.0, 1.9, { animasi: 'run', kecepatan: 3.0 });
  await panggung.tunggu(0.5);
  kucing.jalanKe(4.4, 1.5, { animasi: 'run', kecepatan: 3.0 });
  await panggung.tunggu(1.2);
  panggung.suara('kaget'); orang.hadap(5, 2); orang.main('point'); orang.ekspresi('marah');
  await panggung.tunggu(3.3);
}

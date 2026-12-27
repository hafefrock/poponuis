// Perbandingan bayangan: kiri 8 lapisan, kanan 48 lapisan. Gambar diam 4 detik, dirender sekali saja.
import { siapkanSinema } from '../../Src/rumah/sinema.js';

export default async function adegan(panggung) {
  const set = siapkanSinema(panggung, 'tamu');
  const orang = await panggung.buatKarakter('poponuis', { pakaian: 1, x: -1.55, z: 0.15 });
  const kucing = await panggung.buatKarakter('kucing', { x: 0.55, z: 0.75 });
  const tikus = await panggung.buatKarakter('tikus', { x: 2.5, z: 1.35 });
  for (const k of [orang, kucing, tikus]) set.kartun(k);
  orang.hadap(1.0, 1.9); orang.main('point'); orang.ekspresi('marah', { halus: 0 });
  kucing.hadap(2.6, 2.2); kucing.main('run'); kucing.ekspresi('marah', { halus: 0 });
  tikus.hadap(3.6, 3.0); tikus.main('run'); tikus.ekspresi('tertawa', { halus: 0 });
  panggung.kameraObj.fov = 40; panggung.kameraObj.updateProjectionMatrix();
  panggung.kamera({ posisi: [0.15, 2.8, 9.6], lihat: [-0.05, 2.2, 0.3] });

  for (let i = 0; i < 29; i++) for (const k of [orang, kucing, tikus]) k.update(1 / 24);   // biarkan karakter berpose
  set.banding = [8, 48];
  for (let i = 0; i < 2; i++) await panggung.tunggu(1 / 24);
  panggung.teksEl.style.color = '#fff'; panggung.teksEl.style.textShadow = '0 2px 6px #000';
  panggung.teksEl.textContent = 'Kiri: 8 lapisan   |   Kanan: 48 lapisan';
  panggung.gaya.render = () => {};   // gambar sudah jadi, tidak perlu dirender ulang
  await panggung.tunggu(4);
}

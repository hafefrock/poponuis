// Render satu adegan Godot menjadi MP4 (gambar + suara).
//   node godot/render.mjs <film> <adegan.gd> <hasil.mp4>
//   contoh: node godot/render.mjs kejar kejar.gd hasil/001.mp4
// GODOT = lokasi program Godot. MESIN=ringan untuk bayangan biasa (tanpa Vulkan).
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import { dirname, join, extname, normalize, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { existsSync } from 'node:fs';
import { buatMidi } from '../Src/musik.mjs';

const PROYEK = dirname(fileURLToPath(import.meta.url));
const AKAR = join(PROYEK, '..');
const { chromium } = createRequire(join(AKAR, 'render', 'package.json'))('playwright');

const [film, adegan, hasil] = process.argv.slice(2);
if (!hasil) throw new Error('Pakai: node godot/render.mjs <film> <adegan.gd> <hasil.mp4>');
const atur = JSON.parse(await readFile(join(PROYEK, 'film', film, 'film.json'), 'utf8'));
const fps = atur.fps ?? 24;
const GODOT = process.env.GODOT ?? 'godot';
await mkdir(join(PROYEK, 'aset'), { recursive: true });
await mkdir(dirname(resolve(hasil)), { recursive: true });

const JENIS = { '.js': 'text/javascript', '.json': 'application/json', '.glb': 'model/gltf-binary', '.png': 'image/png', '.jpg': 'image/jpeg' };
const HALAMAN = `<!doctype html><meta charset="utf-8"><script type="importmap">{"imports":{"three":"/render/node_modules/three/build/three.module.js","three/addons/":"/render/node_modules/three/examples/jsm/"}}</script>`;
const server = createServer(async (req, res) => {
  const jalur = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (jalur === '/') { res.writeHead(200, { 'content-type': 'text/html' }); return res.end(HALAMAN); }
  try {
    const isi = await readFile(join(AKAR, normalize(jalur)));
    res.writeHead(200, { 'content-type': JENIS[extname(jalur)] ?? 'application/octet-stream' }); res.end(isi);
  } catch { res.writeHead(404); res.end(); }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const avi = resolve(hasil + '.avi'), wav = resolve(hasil + '.wav'), catatan = resolve(hasil + '.json');
const midi = resolve(hasil + '.mid'), iringan = resolve(hasil + '.musik.wav');

// FluidSynth dan SoundFont hanya perlu kalau adegan memakai p.musik()
const SF2 = process.env.SOUNDFONT ?? '/usr/share/sounds/sf2/FluidR3_GM.sf2';
function siapkanMusik() {
  const ada = () => { try { execFileSync('fluidsynth', ['--version'], { stdio: 'ignore' }); return existsSync(SF2); } catch { return false; } };
  if (ada()) return;
  if (!process.env.CI) throw new Error('Pasang dulu: sudo apt-get install fluidsynth fluid-soundfont-gm');
  execFileSync('sudo', ['apt-get', 'update', '-qq'], { stdio: 'inherit' });
  execFileSync('sudo', ['apt-get', 'install', '-y', '-qq', 'fluidsynth', 'fluid-soundfont-gm'], { stdio: 'inherit' });
}
try {
  const page = await browser.newPage();
  const galat = [];
  page.on('pageerror', (e) => galat.push(String(e)));
  await page.goto(`http://127.0.0.1:${server.address().port}/`);

  // 1. Ruangan dan karakter dari three.js diubah menjadi GLB
  const simpan = async (nama, b64) => writeFile(join(PROYEK, 'aset', nama + '.glb'), Buffer.from(b64, 'base64'));
  for (const ruang of atur.ruangan) {
    await simpan(ruang, await page.evaluate(async (ruang) => {
      const THREE = await import('three');
      const { GLTFExporter } = await import('three/addons/exporters/GLTFExporter.js');
      const modul = await import(`/Src/rumah/${ruang}.js`);
      const scene = new THREE.Scene(); modul[ruang](scene);
      const buf = await new GLTFExporter().parseAsync(scene, { binary: true });
      return await new Promise((ok) => { const f = new FileReader(); f.onload = () => ok(f.result.split(',')[1]); f.readAsDataURL(new Blob([buf])); });
    }, ruang));
  }
  // karakter: ["poponuis", 1]  atau  { "kode": "nuisKaos", "nama": "poponuis", "baju": 1, "celana": 2, ... }
  for (const data of atur.karakter) {
    const k = Array.isArray(data) ? { nama: data[0], pakaian: data[1], kode: `${data[0]}_${data[1]}` } : data;
    if (!k.kode || !k.nama) throw new Error('Karakter di film.json perlu "kode" dan "nama": ' + JSON.stringify(data));
    await simpan(k.kode, await page.evaluate(async (atur) => {
      const { Panggung } = await import('/Src/karakter.js');
      const { GLTFExporter } = await import('three/addons/exporters/GLTFExporter.js');
      const panggung = new Panggung();
      panggung.renderer.setAnimationLoop(null);   // jangan dirender: bahan asli harus utuh
      const k = await panggung.buatKarakter(atur.nama, { pakaian: atur.pakaian ?? 0 });
      const alamat = (u) => '/' + u.replace(/^\//, '');
      if (atur.baju) await k.baju(atur.baju);
      if (atur.celana !== undefined) await k.celana(atur.celana, { warna: atur.warnaCelana });
      if (atur.sepatu !== undefined) await k.sepatu(atur.sepatu, { warna: atur.warnaSepatu });
      if (atur.sablon || atur.warnaBaju) await k.sablon(atur.sablon && alamat(atur.sablon), { warna: atur.warnaBaju, ukuran: atur.ukuranSablon });
      if (atur.motif || atur.warnaMotif) await k.motif(atur.motif && alamat(atur.motif), { warna: atur.warnaMotif, ukuran: atur.ukuranMotif });
      k.mixer.stopAllAction();
      const buf = await new GLTFExporter().parseAsync(k.objek, { binary: true, animations: k.klip });
      panggung.renderer.dispose(); panggung.renderer.forceContextLoss(); panggung.renderer.domElement.remove();
      return await new Promise((ok) => { const f = new FileReader(); f.onload = () => ok(f.result.split(',')[1]); f.readAsDataURL(new Blob([buf])); });
    }, k));
  }
  if (galat.length) throw new Error(galat.join('\n'));

  // 2. Godot merender gambar dan mencatat kapan suara berbunyi
  const mesin = process.env.MESIN === 'ringan'
    ? ['--rendering-driver', 'opengl3']
    : ['--rendering-method', 'forward_plus', '--rendering-driver', 'vulkan'];
  const perintah = [GODOT, '--path', PROYEK, ...mesin, '--audio-driver', 'Dummy', '--write-movie', avi, '--fixed-fps', String(fps), '--', film, adegan, catatan];
  const layar = process.platform === 'linux' && !process.env.DISPLAY ? ['xvfb-run', '-a', '-s', '-screen 0 1920x1920x24'] : [];
  const [program, ...arg] = [...layar, ...perintah];
  // film.json "rasio": "9:16" -> video tegak (ukuran proyek ditukar lebar dan tingginya)
  const timpa = join(PROYEK, 'override.cfg');
  const semula = existsSync(timpa) ? await readFile(timpa, 'utf8') : null;
  if (atur.rasio === '9:16') {
    const isi = semula ?? '';
    const [lebar, tinggi] = ['width', 'height'].map((s) => Number(isi.match(new RegExp(`viewport_${s}=(\\d+)`))?.[1]) || (s === 'width' ? 1920 : 1080));
    const sisa = isi.replace(/^window\/size\/viewport_(width|height)=.*\n/gm, '');
    const baru = `window/size/viewport_width=${tinggi}\nwindow/size/viewport_height=${lebar}\n`;
    await writeFile(timpa, sisa.includes('[display]') ? sisa.replace('[display]\n', '[display]\n' + baru) : sisa + '\n[display]\n' + baru);
  }
  try {
    execFileSync(program, arg, { stdio: 'inherit' });
  } finally {
    if (atur.rasio === '9:16') await (semula === null ? rm(timpa, { force: true }) : writeFile(timpa, semula));
  }

  // 3. Suara dibuat dengan kode (Src/suara.js) lalu digabung
  const { lama, suara, musik = [] } = JSON.parse(await readFile(catatan, 'utf8'));
  const punya = await readFile(join(PROYEK, 'film', film, 'suara.js')).then(() => true, () => false);
  const b64 = await page.evaluate(async ([lama, suara, khusus]) => {
    const alat = await import('/Src/suara.js');
    const { campur } = alat;
    const tambahan = khusus ? (await import(khusus)).default(alat) : {};
    const ctx = new OfflineAudioContext(2, Math.ceil(lama * 48000), 48000);
    campur(ctx, suara, tambahan);
    const buf = await ctx.startRendering(), n = buf.length, data = new DataView(new ArrayBuffer(44 + n * 4));
    const tulis = (p, s) => [...s].forEach((c, i) => data.setUint8(p + i, c.charCodeAt(0)));
    tulis(0, 'RIFF'); data.setUint32(4, 36 + n * 4, true); tulis(8, 'WAVEfmt '); data.setUint32(16, 16, true);
    data.setUint16(20, 1, true); data.setUint16(22, 2, true); data.setUint32(24, 48000, true); data.setUint32(28, 192000, true);
    data.setUint16(32, 4, true); data.setUint16(34, 16, true); tulis(36, 'data'); data.setUint32(40, n * 4, true);
    for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); for (let i = 0; i < n; i++) data.setInt16(44 + i * 4 + c * 2, Math.max(-1, Math.min(1, d[i])) * 32767, true); }
    return await new Promise((ok) => { const f = new FileReader(); f.onload = () => ok(f.result.split(',')[1]); f.readAsDataURL(new Blob([data.buffer])); });
  }, [lama, suara, punya ? `/godot/film/${film}/suara.js` : null]);
  if (galat.length) throw new Error(galat.join('\n'));
  await writeFile(wav, Buffer.from(b64, 'base64'));
  let masukan = ['-i', avi, '-i', wav], peta = ['-map', '0:v', '-map', '1:a'];
  if (musik.length) {
    siapkanMusik();
    const berkas = join(PROYEK, 'film', film, 'musik.mjs');
    const khusus = existsSync(berkas) ? (await import(pathToFileURL(berkas))).default : null;
    await writeFile(midi, buatMidi(musik, khusus));
    execFileSync('fluidsynth', ['-ni', '-g', '0.6', '-r', '48000', '-o', 'synth.reverb.room-size=0.6', '-o', 'synth.reverb.damp=0.3',
      '-o', 'synth.reverb.level=0.7', '-o', 'synth.polyphony=512', '-F', iringan, SF2, midi], { stdio: 'ignore' });
    masukan.push('-i', iringan);
    // musik dirapikan, lalu otomatis mengecil setiap ada efek suara
    peta = ['-filter_complex',
      '[2:a]highpass=f=35,equalizer=f=300:t=q:w=1:g=-2,treble=g=2,acompressor=threshold=-18dB:ratio=2.5:attack=15:release=200,loudnorm=I=-18:TP=-2,aresample=48000[m];'
      + '[1:a]asplit[e][pemicu];[m][pemicu]sidechaincompress=threshold=0.05:ratio=3:attack=20:release=350[m2];'
      + '[e][m2]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.95:level=false[a]',
      '-map', '0:v', '-map', '[a]'];
  }
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', ...masukan, ...peta, '-c:v', 'libx264', '-crf', '19', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', hasil], { stdio: 'inherit' });
  console.log(`Selesai: ${hasil} (${lama.toFixed(1)} detik)`);
} finally {
  await browser.close(); server.close();
  for (const f of [avi, wav, catatan, midi, iringan]) await rm(f, { force: true });
}

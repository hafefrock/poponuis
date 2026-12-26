// Render satu adegan menjadi MP4 (gambar + suara).
//   node render/render.mjs <film> <file adegan> <hasil.mp4>
//   contoh: node render/render.mjs contoh adegan1.js hasil/01.mp4
// UKURAN=640x360 membuat pratinjau yang jauh lebih cepat.
import { chromium } from 'playwright';
import { spawn, execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import { existsSync, openSync, writeSync, closeSync } from 'node:fs';
import { dirname, join, extname, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const AKAR = join(dirname(fileURLToPath(import.meta.url)), '..');
const [film, adegan, hasil] = process.argv.slice(2);
if (!hasil) throw new Error('Pakai: node render/render.mjs <film> <adegan.js> <hasil.mp4>');
const atur = JSON.parse(await readFile(join(AKAR, 'film', film, 'film.json'), 'utf8'));
const [lebar, tinggi] = process.env.UKURAN ? process.env.UKURAN.split('x').map(Number) : atur.ukuran ?? [1920, 1080];
const fps = atur.fps ?? 24;
await mkdir(dirname(hasil), { recursive: true });

// suara rekaman (opsional): render/unduhan.json berisi { "namaSuara": "https://..." }, hanya yang CC0
const unduhan = {};
const daftarUnduh = JSON.parse(await readFile(join(AKAR, 'render', 'unduhan.json'), 'utf8'));
await mkdir(join(AKAR, 'render', 'unduhan'), { recursive: true });
for (const [nama, url] of Object.entries(daftarUnduh)) {
  const file = join('render', 'unduhan', nama + extname(new URL(url).pathname));
  try {
    if (!existsSync(join(AKAR, file))) {
      const r = await fetch(url);
      if (!r.ok) throw new Error(r.status);
      await writeFile(join(AKAR, file), Buffer.from(await r.arrayBuffer()));
    }
    unduhan[nama] = '/' + file.split(sep).join('/');
  } catch (e) { console.warn(`Suara ${nama} gagal diunduh (${e.message}), pakai suara kode`); }
}

const JENIS = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.glb': 'model/gltf-binary', '.png': 'image/png', '.jpg': 'image/jpeg' };
const server = createServer(async (req, res) => {
  const file = join(AKAR, normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)));
  try {
    const isi = await readFile(file);
    res.writeHead(200, { 'content-type': JENIS[extname(file)] ?? 'application/octet-stream' }); res.end(isi);
  } catch { res.writeHead(404); res.end(); }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));

const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const bisu = hasil + '.bisu.mp4', wav = hasil + '.wav';
try {
  const page = await browser.newPage({ viewport: { width: lebar, height: tinggi } });
  const galat = [];
  page.on('pageerror', (e) => galat.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && galat.push(m.text()));
  await page.goto(`http://127.0.0.1:${server.address().port}/render/panggung.html`);
  await page.waitForFunction(() => window.siap, null, { timeout: 60000 });
  const maks = await page.evaluate((j) => window.mulaiAdegan(j), `/film/${film}/${adegan}`);

  const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', bisu], { stdio: ['pipe', 'inherit', 'inherit'] });
  const ffSelesai = new Promise((ok, gagal) => ff.on('close', (k) => k ? gagal(new Error('ffmpeg gagal')) : ok()));
  let frame = 0, selesai = false;
  const t0 = Date.now();
  while (!selesai) {
    selesai = await page.evaluate((dt) => window.langkah(dt), 1 / fps);
    if (galat.length) throw new Error(galat.join('\n'));
    const gambar = await page.screenshot({ type: 'jpeg', quality: 92 });
    if (!ff.stdin.write(gambar)) await new Promise((r) => ff.stdin.once('drain', r));
    if (++frame % (fps * 5) === 0) console.log(`${frame / fps} detik film (${Math.round((Date.now() - t0) / 1000)} detik kerja)`);
    if (frame > maks * fps) throw new Error(`Adegan lebih dari ${maks} detik. Cek await yang tidak pernah selesai.`);
  }
  ff.stdin.end(); await ffSelesai;

  const ukuran = await page.evaluate(([l, u]) => window.buatSuara(l, u), [frame / fps, unduhan]);
  const fd = openSync(wav, 'w');
  for (let i = 0; i < ukuran; i += 3 * 1024 * 1024) writeSync(fd, Buffer.from(await page.evaluate(([d, p]) => window.potongan(d, p), [i, 3 * 1024 * 1024]), 'base64'));
  closeSync(fd);
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', bisu, '-i', wav, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', hasil], { stdio: 'inherit' });
  console.log(`Selesai: ${hasil} (${(frame / fps).toFixed(1)} detik, ${lebar}x${tinggi})`);
} finally {
  await browser.close(); server.close();
  await rm(bisu, { force: true }); await rm(wav, { force: true });
}

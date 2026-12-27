// Ubah satu ruangan three.js menjadi GLB supaya bisa dipakai Godot.
//   node godot/ekspor.mjs ruangTamu godot/ruangTamu.glb
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const AKAR = join(dirname(fileURLToPath(import.meta.url)), '..');
const [ruang = 'ruangTamu', hasil = 'godot/ruangTamu.glb'] = process.argv.slice(2);
const HALAMAN = `<!doctype html><script type="importmap">{"imports":{"three":"/render/node_modules/three/build/three.module.js","three/addons/":"/render/node_modules/three/examples/jsm/"}}</script>`;

const server = createServer(async (req, res) => {
  const jalur = new URL(req.url, 'http://x').pathname;
  if (jalur === '/') { res.writeHead(200, { 'content-type': 'text/html' }); return res.end(HALAMAN); }
  try { res.writeHead(200, { 'content-type': 'text/javascript' }); res.end(await readFile(join(AKAR, normalize(jalur)))); }
  catch { res.statusCode = 404; res.end(); }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.error(String(e)));
  await page.goto(`http://127.0.0.1:${server.address().port}/`);
  const b64 = await page.evaluate(async (nama) => {
    const THREE = await import('three');
    const { GLTFExporter } = await import('three/addons/exporters/GLTFExporter.js');
    const modul = await import(`/Src/rumah/${nama}.js`);
    const scene = new THREE.Scene(); modul[nama](scene);
    const buf = await new GLTFExporter().parseAsync(scene, { binary: true });
    const url = await new Promise((r) => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(new Blob([buf])); });
    return url.split(',')[1];
  }, ruang);
  await writeFile(join(AKAR, hasil), Buffer.from(b64, 'base64'));
  console.log('Diekspor:', hasil);
} finally { await browser.close(); server.close(); }

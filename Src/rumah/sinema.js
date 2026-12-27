// Kamera film untuk rumah: cahaya tiap ruangan + beberapa "lapisan" render per gambar.
// Makin banyak lapisan, bayangan makin lembut, tapi render makin lama.
//
//   const set = siapkanSinema(panggung, 'tamu', { lapisan: 8 });
//   const k = await panggung.buatKarakter('kucing', { x: 0, z: 1 });
//   set.kartun(k);
import * as THREE from 'three';
import { ruangTamu } from './ruangTamu.js';
import { dapur } from './dapur.js';
import { kamar } from './kamar.js';
import { halaman } from './halaman.js';

// matahari: posisi; utama: [warna, kuat, jangkauan, x, y, z]; titik: lampu tambahan
export const TEMPAT = {
  tamu: { bangun: ruangTamu, langit: 0xcfdcff, tanah: 0x7a4a30, isi: 0.75, matahari: 0xffb066, kuat: 3.4, asal: [-7, 11, -13], utama: [0xffb45e, 6, 8, 3.75, 1.85, -2.3],
    titik: [[0xff7a2a, 5, 7, 0.75, 0.9, -3.0], [0xffd9a0, 7, 9, -0.9, 4.95, -1.2], [0xffa060, 14, 8, 5.4, 3.8, -5.2], [0xffd2a0, 16, 12, -5, 5.5, 6], [0xffd2a0, 16, 12, 5, 5.5, 6], [0xffb070, 9, 7, -10.6, 3.5, -0.4], [0xffb070, 9, 7, 10.6, 3.5, -0.2]] },
  dapur: { bangun: dapur, langit: 0xf2f4ff, tanah: 0x8a5a38, isi: 0.8, matahari: 0xffe0b0, kuat: 2.2, asal: [-7, 11, -13], utama: [0xffd9a0, 14, 12, -0.4, 4.5, 3.4],
    titik: [[0xff8a30, 5, 5, 1.0, 1.0, -1.9], [0xfff0d8, 14, 10, -3, 4.5, -1], [0xffd2a0, 12, 11, 3, 5.5, 6], [0xffa060, 9, 7, -6.6, 3.5, -0.4]] },
  kamar: { bangun: kamar, langit: 0xb8c4ff, tanah: 0x4a3060, isi: 0.85, matahari: 0x8fa8ff, kuat: 1.6, asal: [-7, 11, -13], utama: [0xffc07a, 14, 11, 0.4, 5.2, 2.6],
    titik: [[0x9fb4ff, 10, 9, 0, 3.8, -1.8], [0x9fffe0, 6, 6, 5.0, 2.8, 2.4], [0xffb070, 9, 7, -6.8, 3.5, 3], [0xffd2c0, 12, 11, 0, 5, 7.5]] },
  halaman: { bangun: halaman, langit: 0xcfe4ff, tanah: 0x6a8a4a, isi: 1.0, matahari: 0xffe2b8, kuat: 2.7, asal: [-22, 32, 22], luas: 45, peta: 2048, jauh: 120, utama: [0xffb45e, 3, 6, 0, 3.6, 10], titik: [] }
};

const halton = (i, b) => { let f = 1, x = 0; while (i) { f /= b; x += f * (i % b); i = Math.floor(i / b); } return x; };
const VS = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }';

export function siapkanSinema(panggung, tempat, { lapisan = 8 } = {}) {
  const o = TEMPAT[tempat];
  if (!o) throw new Error('Tempat tidak dikenal: ' + tempat);
  const { scene, renderer: r, kameraObj: kam } = panggung;

  scene.clear();   // buang cahaya dan lantai bawaan Panggung
  scene.background = new THREE.Color(0x2a1c18);
  o.bangun(scene);
  kam.near = 0.3; kam.far = 320; kam.updateProjectionMatrix();
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.shadowMap.autoUpdate = true;
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.12;

  scene.add(new THREE.HemisphereLight(o.langit, o.tanah, o.isi));
  const luas = o.luas ?? 11;
  const arah = (warna, kuat) => {
    const d = new THREE.DirectionalLight(warna, kuat); d.castShadow = true; d.shadow.mapSize.set(o.peta ?? 1024, o.peta ?? 1024);
    Object.assign(d.shadow.camera, { left: -luas, right: luas, top: luas, bottom: -luas, near: 1, far: o.jauh ?? 70 });
    d.shadow.bias = -0.0005; d.shadow.normalBias = 0.03; scene.add(d); return d;
  };
  const matahari = arah(o.matahari, o.kuat), langit = arah(0xfff0e2, 1.35), tepi = new THREE.DirectionalLight(0x8fb8ff, 0.6);
  tepi.position.set(6, 4, -1); scene.add(tepi);
  const titik = ([w, i, jauh, x, y, z]) => { const l = new THREE.PointLight(w, i, jauh, 1.6); l.position.set(x, y, z); scene.add(l); return l; };
  o.titik.forEach(titik);
  const utama = titik(o.utama); utama.castShadow = true; utama.shadow.mapSize.set(512, 512); utama.shadow.bias = -0.003; utama.shadow.camera.near = 0.3;

  const W = r.domElement.width, H = r.domElement.height;
  const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 }), kumpul = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
  const oc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), layar = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  const campur = new THREE.ShaderMaterial({ uniforms: { t: { value: rt.texture }, a: { value: 1 } }, vertexShader: VS, depthTest: false, depthWrite: false, transparent: true,
    blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    fragmentShader: 'uniform sampler2D t; uniform float a; varying vec2 vUv; void main(){ gl_FragColor=vec4(texture2D(t,vUv).rgb, a); }' });
  const akhir = new THREE.ShaderMaterial({ uniforms: { t: { value: kumpul.texture } }, vertexShader: VS, depthTest: false, fragmentShader: `uniform sampler2D t; varying vec2 vUv; void main(){ vec3 c = texture2D(t,vUv).rgb;
    c *= 1. - smoothstep(.3,.8,length((vUv-.5)*vec2(1.,.9)))*.4; gl_FragColor = vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }` });

  function gambar(kamera, n) {
    for (let i = 1; i <= n; i++) {
      const u = halton(i, 2), v = halton(i, 3), s = halton(i, 5), t = halton(i, 7);
      kamera.setViewOffset(W, H, s - 0.5, t - 0.5, W, H);
      matahari.position.set(o.asal[0] + (s - 0.5) * 1.2, o.asal[1] + (t - 0.5) * 1.2, o.asal[2] + (u - 0.5));
      const el = 0.25 + halton(i, 11) * 1.05, az = (halton(i, 13) - 0.5) * 2.6;
      langit.position.set(Math.sin(az) * Math.cos(el) * 20, Math.sin(el) * 20, Math.cos(az) * Math.cos(el) * 20);
      utama.position.set(o.utama[3] + (v - 0.5) * 0.25, o.utama[4], o.utama[5] + (t - 0.5) * 0.25);
      r.setRenderTarget(rt); r.autoClear = true; r.render(scene, kamera);
      campur.uniforms.a.value = 1 / i; layar.material = campur; r.autoClear = false; r.setRenderTarget(kumpul); r.render(layar, oc);
    }
    kamera.clearViewOffset();
    layar.material = akhir; r.autoClear = true; r.setRenderTarget(null); r.render(layar, oc);
  }

  const set = {
    lapisan,
    banding: null,   // isi [8, 48] untuk membagi layar: kiri 8 lapisan, kanan 48
    gambar,
    // karakter diberi bahan kartun (toon), lingkungan tetap halus
    kartun(karakter) {
      const grad = new THREE.DataTexture(new Uint8Array([120, 150, 200, 238, 255].flatMap((v) => [v, v, v, 255])), 5, 1);
      grad.magFilter = grad.minFilter = THREE.LinearFilter; grad.needsUpdate = true;
      karakter.objek.traverse((m) => {
        if (!m.isMesh) return;
        const ubah = (s) => new THREE.MeshToonMaterial({ color: s.color, map: s.map, vertexColors: s.vertexColors, side: s.side, transparent: s.transparent, alphaTest: s.alphaTest, gradientMap: grad });
        m.material = Array.isArray(m.material) ? m.material.map(ubah) : ubah(m.material);
        m.castShadow = m.receiveShadow = true; m.frustumCulled = false;
      });
    }
  };

  panggung.gaya.render = (_, kamera) => {
    if (!set.banding) return gambar(kamera, set.lapisan);
    r.setScissorTest(false); gambar(kamera, set.banding[0]);
    // gambar kedua hanya ditulis ke setengah kanan layar
    const l = r.domElement.width / r.getPixelRatio(), t = r.domElement.height / r.getPixelRatio();
    const asli = r.render.bind(r);
    r.render = (sc, c) => { const kanan = r.getRenderTarget() === null; r.setScissorTest(kanan); if (kanan) { r.setScissor(l / 2 + 2, 0, l / 2 - 2, t); r.autoClear = false; } asli(sc, c); };
    gambar(kamera, set.banding[1]);
    r.render = asli; r.setScissorTest(false);
  };
  return set;
}

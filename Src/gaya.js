// Gaya visual film: campuran Pixar dan The Bad Guys, tanpa garis tepi.
// Bayangan toon yang lembut, cahaya hangat, latar agak buram, pinggir sedikit gelap.
import * as THREE from 'three';

const gradasi = new THREE.DataTexture(new Uint8Array([100, 130, 185, 230, 255].flatMap((a) => [a, a, a, 255])), 5, 1);
gradasi.minFilter = gradasi.magFilter = THREE.LinearFilter;
gradasi.needsUpdate = true;

const hasil = new WeakMap();   // bahan asli -> bahan toon (bahan bersama tetap bersama)
function keToon(m) {
  if (!m.isMeshStandardMaterial) return m;
  if (!hasil.has(m)) {
    const t = new THREE.MeshToonMaterial({ name: m.name, color: m.color, map: m.map, emissive: m.emissive, emissiveIntensity: m.emissiveIntensity,
      gradientMap: gradasi, vertexColors: m.vertexColors, side: m.side, transparent: m.transparent, opacity: m.opacity, alphaTest: m.alphaTest });
    hasil.set(m, t);
  }
  return hasil.get(m);
}

export function pasangCahaya(scene) {
  const hemi = new THREE.HemisphereLight(0xdfe8ff, 0x8a5a40, 1.75);
  scene.add(hemi);
  const utama = new THREE.DirectionalLight(0xffdcae, 2.4);
  utama.position.set(3.5, 5.5, 4.5); utama.castShadow = true;
  utama.shadow.mapSize.set(2048, 2048);
  Object.assign(utama.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 });
  utama.shadow.normalBias = 0.02; utama.shadow.radius = 4;
  const tepi = new THREE.DirectionalLight(0x9fc4ff, 0.6);
  tepi.position.set(-5, 3.5, -1.5);
  scene.add(utama, tepi);
  scene.userData.lampu = { hemi, utama, tepi };   // diatur ulang oleh latar (siang/sore/malam)
}

const vertex = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const buram = () => new THREE.ShaderMaterial({
  uniforms: { gambar: { value: null }, langkah: { value: new THREE.Vector2() } },
  vertexShader: vertex, depthTest: false, depthWrite: false,
  fragmentShader: `
    uniform sampler2D gambar; uniform vec2 langkah; varying vec2 vUv;
    void main() {
      float bobot[5] = float[](0.227, 0.1946, 0.1216, 0.054, 0.0162);
      vec4 c = texture2D(gambar, vUv) * bobot[0];
      for (int i = 1; i < 5; i++) c += (texture2D(gambar, vUv + langkah * float(i)) + texture2D(gambar, vUv - langkah * float(i))) * bobot[i];
      gl_FragColor = c;
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
});

export class Gaya {
  constructor(renderer, { blur = 1 } = {}) {
    this.renderer = renderer; this.blur = blur;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate = false;
    renderer.toneMapping = THREE.NeutralToneMapping;
    const opsi = { type: THREE.HalfFloatType };
    this.a = new THREE.WebGLRenderTarget(2, 2, { ...opsi, samples: 4 });
    this.b = new THREE.WebGLRenderTarget(2, 2, opsi);
    this.ukuran = new THREE.Vector2();
    this.kameraLayar = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.layar = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), buram());
    this.layar.frustumCulled = false;
    this.pinggir = new THREE.ShaderMaterial({
      vertexShader: vertex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false,
      fragmentShader: 'varying vec2 vUv; void main() { float d = length((vUv - 0.5) * vec2(1.0, 0.85)); gl_FragColor = vec4(0.008, 0.003, 0.012, smoothstep(0.38, 0.75, d) * 0.38); }',
    });
  }

  kotak(bahan, tujuan) {
    this.layar.material = bahan;
    this.renderer.setRenderTarget(tujuan);
    this.renderer.render(this.layar, this.kameraLayar);
  }

  // tajam: objek yang tidak diburamkan (karakter); benda dengan userData.tajam juga ikut tajam
  render(scene, kamera, tajam) {
    const r = this.renderer;
    const depan = new Set(), belakang = new Set();
    const telusur = (o, ikutTajam) => {
      const t = ikutTajam || tajam.has(o) || o.userData.tajam === true;
      if (o.isMesh) {
        o.material = Array.isArray(o.material) ? o.material.map(keToon) : keToon(o.material);
        for (const m of [o.material].flat()) (t ? depan : belakang).add(m);
      }
      for (const c of o.children) telusur(c, t);
    };
    telusur(scene, false);
    const tulis = (bahan, warna, dalam) => { for (const m of bahan) { m.colorWrite = warna; m.depthWrite = dalam; } };

    r.shadowMap.needsUpdate = true;
    r.getDrawingBufferSize(this.ukuran);
    const l = Math.max(2, Math.round(this.ukuran.x / 2)), t = Math.max(2, Math.round(this.ukuran.y / 2));
    if (this.a.width !== l || this.a.height !== t) { this.a.setSize(l, t); this.b.setSize(l, t); }

    // 1. latar saja (bayangan karakter tetap jatuh), lalu diburamkan
    tulis(depan, false, false);
    r.setRenderTarget(this.a); r.autoClear = true; r.render(scene, kamera);
    const langkah = this.blur * this.ukuran.y * 0.0011;
    const bahanBuram = this.buramBahan ??= buram();
    bahanBuram.uniforms.gambar.value = this.a.texture; bahanBuram.uniforms.langkah.value.set(langkah / l, 0);
    this.kotak(bahanBuram, this.b);
    bahanBuram.uniforms.gambar.value = this.b.texture; bahanBuram.uniforms.langkah.value.set(0, langkah / t);
    this.kotak(bahanBuram, null);

    // 2. karakter tajam di atasnya, tetap tertutup benda latar yang ada di depannya
    const latar = scene.background;
    scene.background = null; r.autoClear = false; r.clearDepth();
    tulis(depan, true, true); tulis(belakang, false, true);
    r.render(scene, kamera);
    tulis(belakang, true, true); scene.background = latar;

    this.kotak(this.pinggir, null);
    r.autoClear = true;
  }
}

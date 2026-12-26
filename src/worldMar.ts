import * as THREE from 'three';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
import {random, staticFile} from 'remotion';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const rnd = (s: string, a = 0, b = 1) => a + random(s) * (b - a);
const mix = THREE.MathUtils.lerp;
export const ss = (a: number, b: number, x: number) => THREE.MathUtils.smoothstep(x, a, b);
export type Place = 'bs' | 'ki' | 'mh' | 'mv' | 'tv' | 'fj' | 'au' | 'pac';
export const LL: Record<Place, [number, number]> = {bs: [24.7, -77.8], ki: [1.4, 173], mh: [7.1, 171.2], mv: [4.2, 73.5], tv: [-8.5, 179.2], fj: [-17.7, 178], au: [-27, 148], pac: [5, 150]};
export const toV = ([la, lo]: [number, number], r = 1) => {
  const p = ((90 - la) * Math.PI) / 180, t = ((lo + 180) * Math.PI) / 180;
  return V(-r * Math.sin(p) * Math.cos(t), r * Math.cos(p), r * Math.sin(p) * Math.sin(t));
};
const std = (color: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({color, roughness: 0.85, ...o});
const sh = <T extends THREE.Object3D>(m: T) => { m.traverse((o) => { o.castShadow = o.receiveShadow = true; }); return m; };

const palm = (seed: string) => {
  const g = new THREE.Group(), h = rnd(seed + 'h', 1.1, 1.7), lean = rnd(seed + 'l', -0.45, 0.45), lz = rnd(seed + 'k', -0.3, 0.3);
  const c = new THREE.QuadraticBezierCurve3(V(), V(lean * 0.2, h * 0.6, lz * 0.2), V(lean, h, lz));
  g.add(new THREE.Mesh(new THREE.TubeGeometry(c, 10, 0.045, 7), std('#8a6844')));
  const top = new THREE.Group(); top.position.set(lean, h, lz); top.name = 'top';
  for (let i = 0; i < 9; i++) {
    const geo = new THREE.PlaneGeometry(0.95, 0.24, 10, 2); geo.translate(0.47, 0, 0); geo.rotateX(-Math.PI / 2);
    const p = geo.attributes.position;
    for (let k = 0; k < p.count; k++) { const x = p.getX(k), z = p.getZ(k); p.setY(k, 0.3 * x - 0.75 * x * x - Math.abs(z) * 0.5); p.setZ(k, z * Math.sin(Math.min(1, x / 0.95 + 0.06) * Math.PI * 0.94)); }
    geo.computeVertexNormals();
    const l = new THREE.Mesh(geo, std(i % 2 ? '#3f9a48' : '#2f8040', {side: THREE.DoubleSide, roughness: 0.6}));
    l.rotation.y = (i / 9) * 6.283 + rnd(seed + i, -0.2, 0.2); top.add(l);
  }
  for (let i = 0; i < 3; i++) { const n = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), std('#6b4a2a')); n.position.set(Math.cos(i * 2) * 0.07, -0.05, Math.sin(i * 2) * 0.07); top.add(n); }
  g.add(top);
  return sh(g);
};
const house = (seed: string) => {
  const g = new THREE.Group(), w = 0.55, d = 0.45, h = 0.34;
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), std(['#ffd9a0', '#f7a8a0', '#a8dfe0', '#fff2d8', '#f6c7dc'][Math.floor(rnd(seed, 0, 5))])); b.position.y = h / 2 + 0.05;
  const s = new THREE.Shape([new THREE.Vector2(-w * 0.62, 0), new THREE.Vector2(w * 0.62, 0), new THREE.Vector2(0, 0.27)]);
  const rg = new THREE.ExtrudeGeometry(s, {depth: d * 1.2, bevelEnabled: false}); rg.translate(0, 0, -d * 0.6);
  const r = new THREE.Mesh(rg, std(['#c8503c', '#3f7f9a', '#d98a3a'][Math.floor(rnd(seed + 'r', 0, 3))])); r.position.y = h + 0.05;
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.2, 0.02), std('#5a3a28')); door.position.set(0, 0.15, d / 2 + 0.005);
  g.add(b, r, door);
  for (const x of [-0.17, 0.17]) { const q = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.02), std('#fff3c0', {emissive: '#ffb84a', emissiveIntensity: 0.5})); q.position.set(x, 0.24, d / 2 + 0.005); g.add(q); }
  return sh(g);
};
let winTex: THREE.CanvasTexture | null = null;
const tower = (seed: string, h: number, col = '#e9eef2') => {
  if (!winTex) {
    const c = document.createElement('canvas'); c.width = 64; c.height = 64; const g = c.getContext('2d')!;
    g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#4a7f9f';
    for (const x of [8, 36]) for (const y of [10, 40]) g.fillRect(x, y, 20, 14);
    winTex = new THREE.CanvasTexture(c); winTex.wrapS = winTex.wrapT = THREE.RepeatWrapping; winTex.colorSpace = THREE.SRGBColorSpace;
  }
  const t = winTex.clone(); t.needsUpdate = true; t.repeat.set(2, Math.max(1, Math.round(h * 3.2)));
  const side = std(col, {map: t}), top = std('#cfd6da'), w = rnd(seed, 0.36, 0.5);
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), [side, side, top, top, side, side]); m.geometry.translate(0, h / 2, 0);
  return sh(m);
};

type HF = (x: number, z: number) => number;
const land = (hf: HF, sx: number, sz: number) => {
  const g = new THREE.PlaneGeometry(sx, sz, 150, 150); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color(), sand = new THREE.Color('#f0dba6'), grass = new THREE.Color('#6fae4e'), wet = new THREE.Color('#c9ae78');
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), y = hf(x, z); p.setY(i, y);
    c.copy(wet).lerp(sand, ss(-0.15, 0.1, y)).lerp(grass, ss(0.2, 0.3, y + 0.04 * Math.sin(x * 5) * Math.cos(z * 6)));
    col.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({vertexColors: true, roughness: 0.95})); m.receiveShadow = true;
  return m;
};
const wob = (x: number, z: number) => 0.12 * Math.sin(x * 1.7 + z) + 0.1 * Math.sin(z * 2.3 - x * 0.8);

class Isle {
  g = new THREE.Group(); palms: THREE.Object3D[] = []; low: THREE.Mesh[] = []; rise = new THREE.Group();
  add(o: THREE.Object3D, x: number, z: number, y: number, s = 1, ry = 0) { o.position.set(x, y, z); o.scale.setScalar(s); o.rotation.y = ry; this.g.add(o); if (o.getObjectByName('top')) this.palms.push(o); }
  constructor(kind: 'round' | 'strip' | 'city' | 'islets', id: string) {
    if (kind === 'round') {
      const hf: HF = (x, z) => { const r = Math.hypot(x / 1.35, z) + wob(x, z); return mix(0.36, -1.35, ss(1.5, 3.4, r)); };
      this.g.add(land(hf, 14, 11));
      const n = 6;
      for (let i = 0; i < n; i++) { const a = (i / n) * 6.28 + 0.4, r = 1.0; const x = Math.cos(a) * r * 1.35, z = Math.sin(a) * r; this.add(house(id + i), x, z, hf(x, z) - 0.03, 1.15, -a + 1.57); }
      for (let i = 0; i < 13; i++) { const a = rnd(id + 'a' + i, 0, 6.28), r = rnd(id + 'r' + i, 1.55, 2.0); const x = Math.cos(a) * r * 1.35, z = Math.sin(a) * r; this.add(palm(id + i), x, z, hf(x, z) - 0.04, 0.95); }
    } else if (kind === 'strip') {
      const hf: HF = (x, z) => { const zc = 0.9 * Math.sin(x * 0.28); const d = Math.abs(z - zc) + wob(x, z) * 0.8; return mix(0.36, -1.35, ss(0.6, 2.1, d)); };
      this.g.add(land(hf, 34, 11));
      for (let i = 0; i < 26; i++) { const x = -13 + i + rnd(id + 'x' + i, -0.3, 0.3), z = 0.9 * Math.sin(x * 0.28) + rnd(id + 'z' + i, -0.55, 0.55); const o = i % 3 === 1 ? house(id + i) : palm(id + i); this.add(o, x, z, hf(x, z) - 0.04, 1.05, rnd(id + 'q' + i, -0.6, 0.6)); }
    } else if (kind === 'city') {
      // 20 edificios: 8 en terreno bajo (40 %) y 12 en terreno alto
      const hf: HF = (x, z) => mix(0.95, -1.35, ss(0.7, 4.2, Math.abs(z) + wob(x, z) * 0.6 + 0.02 * x * x));
      this.g.add(land(hf, 16, 12));
      for (let i = 0; i < 12; i++) { const x = -3.4 + (i % 6) * 1.35, z = i < 6 ? -0.48 : 0.42; this.add(tower(id + i, rnd(id + 'h' + i, 0.9, 1.9)), x, z, hf(x, z) - 0.05); }
      for (let i = 0; i < 8; i++) { const x = -3.2 + i * 0.93, z = 1.95 + 0.12 * Math.sin(i * 2); const t = tower(id + 'l' + i, rnd(id + 'j' + i, 0.7, 1.15), '#ffe9c4'); t.material = (t.material as THREE.MeshStandardMaterial[]).map((m) => m.clone()); this.low.push(t); this.add(t, x, z, hf(x, z) - 0.05); }
      for (let i = 0; i < 9; i++) { const x = -4 + i, z = 1.15; this.add(palm(id + i), x, z, hf(x, z) - 0.05, 0.75); }
    } else {
      // 10 islas: 8 bajas y 2 altas
      for (let i = 0; i < 10; i++) {
        const x = ((i % 3) - 1) * 2.5 + (Math.floor(i / 3) % 2 ? 0.5 : -0.3), z = -4.2 + Math.floor(i / 3) * 2.6, high = i === 1 || i === 5;
        if (i === 9) { /* al frente */ }
        const top = high ? 0.75 : 0.24, hf: HF = (a, b) => mix(top, -1.35, ss(0.45, 1.5, Math.hypot(a, b) + wob(a + i, b) * 0.6));
        const l = land(hf, 4.2, 4.2); l.position.set(x, 0, z); this.g.add(l);
        for (let k = 0; k < 4; k++) { const a = k * 1.7 + i, r = 0.38; this.add(palm(id + i + k), x + Math.cos(a) * r, z + Math.sin(a) * r, top - 0.05, 0.62); }
      }
      const base = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.7, 1.5, 48), std('#d9c9a0')); base.position.y = -0.1; this.rise.add(base);
      const lawn = new THREE.Mesh(new THREE.CylinderGeometry(2.32, 2.32, 0.06, 48), std('#7dba5c')); lawn.position.y = 0.67; this.rise.add(lawn);
      for (let i = 0; i < 15; i++) { const a = i * 2.4, r = 0.5 * Math.sqrt(i) + 0.05; const t = tower('art' + i, rnd('arh' + i, 0.9, 2.5) * (1.15 - r * 0.25)); t.position.set(Math.cos(a) * r, 0.68, Math.sin(a) * r); this.rise.add(t); }
      sh(this.rise); this.g.add(this.rise);
    }
  }
}

export type Shot = {set: 'globe'; from: Place; to: Place; k: number; near: number; arc?: [Place, Place, number]; pins?: number} | {set: 'round' | 'strip' | 'city' | 'islets' | 'hook'; u: number; level: number; rise?: number; flood?: number};

export class WorldMar {
  r: THREE.WebGLRenderer; comp: EffectComposer; rp: RenderPass; bloom: UnrealBloomPass;
  cam = new THREE.PerspectiveCamera(42, 9 / 16, 0.05, 220);
  sea = new THREE.Scene(); space = new THREE.Scene(); ready: Promise<unknown>;
  isles: Record<string, Isle> = {}; ocean: THREE.Mesh; base: Float32Array; sun: THREE.DirectionalLight; hemi: THREE.HemisphereLight; skies: Record<string, THREE.Texture> = {}; clouds: THREE.Group[] = []; dome!: THREE.Mesh; sunDisc: THREE.Sprite;
  pins: Partial<Record<Place, THREE.Group>> = {}; arcM: THREE.Mesh; plane: THREE.Group; glow: THREE.Texture;
  constructor(canvas: HTMLCanvasElement, w: number, h: number) {
    this.r = new THREE.WebGLRenderer({canvas, antialias: true, preserveDrawingBuffer: true}); this.r.setPixelRatio(1); this.r.setSize(w, h, false);
    this.r.toneMapping = THREE.ACESFilmicToneMapping; this.r.shadowMap.enabled = true; this.r.shadowMap.type = THREE.PCFSoftShadowMap;
    this.cam.aspect = w / h;
    this.rp = new RenderPass(this.sea, this.cam); this.bloom = new UnrealBloomPass(new THREE.Vector2(w / 2, h / 2), 0.3, 0.5, 0.88);
    const rt = new THREE.WebGLRenderTarget(w, h, {type: THREE.HalfFloatType, samples: 4});
    this.comp = new EffectComposer(this.r, rt); this.comp.addPass(this.rp); this.comp.addPass(this.bloom); this.comp.addPass(new OutputPass());
    const gc = document.createElement('canvas'); gc.width = gc.height = 128; const g = gc.getContext('2d')!; const q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, '#fff'); q.addColorStop(0.3, '#ffffff77'); q.addColorStop(1, '#ffffff00'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); this.glow = new THREE.CanvasTexture(gc);
    // ---- mar e islas
    const sky = (stops: [number, string][]) => { const c = document.createElement('canvas'); c.width = 4; c.height = 512; const x = c.getContext('2d')!; const l = x.createLinearGradient(0, 0, 0, 512); stops.forEach(([a, b]) => l.addColorStop(a, b)); x.fillStyle = l; x.fillRect(0, 0, 4, 512); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
    this.skies.day = sky([[0, '#1f6fc4'], [0.32, '#3f97dc'], [0.44, '#74c0ee'], [0.5, '#93d3f2'], [1, '#93d3f2']]);
    this.skies.dusk = sky([[0, '#26235e'], [0.3, '#5b3378'], [0.41, '#b9507a'], [0.47, '#ee7a5c'], [0.5, '#e58d6a'], [1, '#e58d6a']]);
    this.hemi = new THREE.HemisphereLight('#cfeaff', '#7a8f80', 1.5); this.sun = new THREE.DirectionalLight('#fff1d6', 3.4); this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048); const sc = this.sun.shadow.camera; sc.left = sc.bottom = -9; sc.right = sc.top = 9; sc.near = 1; sc.far = 50; this.sun.shadow.bias = -0.0006; this.sun.shadow.normalBias = 0.03;
    const og = new THREE.PlaneGeometry(90, 90, 170, 170); og.rotateX(-Math.PI / 2); this.base = Float32Array.from(og.attributes.position.array);
    this.ocean = new THREE.Mesh(og, new THREE.MeshPhysicalMaterial({color: '#0f9fb8', roughness: 0.12, metalness: 0.05, clearcoat: 1, transparent: true, opacity: 0.86})); this.ocean.receiveShadow = true;
    const bed = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), std('#1c6f86')); bed.rotation.x = -Math.PI / 2; bed.position.y = -1.12;
    this.sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({map: this.glow, color: new THREE.Color(1.5, 0.85, 0.4), blending: THREE.AdditiveBlending, depthWrite: false, fog: false}));
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(100, 32, 64), new THREE.MeshBasicMaterial({side: THREE.BackSide, fog: false, depthWrite: false, map: this.skies.day})); this.dome.renderOrder = -1; this.sea.add(this.dome);
    this.sea.add(this.hemi, this.sun, this.sun.target, this.ocean, bed, this.sunDisc);
    for (let i = 0; i < 12; i++) { const c = new THREE.Group(); for (let k = 0; k < 7; k++) { const s = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), std('#ffffff', {emissive: '#8fa8b8', emissiveIntensity: 0.35, fog: false})); s.position.set((k - 3) * 0.95, rnd(`cy${i}${k}`, -0.1, 0.45), rnd(`cz${i}${k}`, -0.5, 0.5)); s.scale.set(1.1, rnd(`cs${i}${k}`, 0.45, 0.85), 0.9); c.add(s); } const a = (i / 12) * 6.28; c.position.set(Math.cos(a) * 34, rnd('ch' + i, 6, 13), Math.sin(a) * 34); c.rotation.y = -a + 1.57; this.clouds.push(c); this.sea.add(c); }
    for (const [k, id] of [['round', 'ro'], ['strip', 'st'], ['city', 'ci'], ['islets', 'is']] as const) { const i = new Isle(k, id); i.g.visible = false; this.isles[k] = i; this.sea.add(i.g); }
    // ---- espacio
    const L = new THREE.TextureLoader(); const load = (f: string, srgb = false) => new Promise<THREE.Texture>((res, rej) => L.load(staticFile(f), (t) => { if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; res(t); }, undefined, rej));
    this.space.background = new THREE.Color('#02040d');
    const st = new Float32Array(2400 * 3); for (let i = 0; i < 2400; i++) { const d = V(rnd('s1' + i, -1, 1), rnd('s2' + i, -1, 1), rnd('s3' + i, -1, 1)).normalize().multiplyScalar(50); st.set([d.x, d.y, d.z], i * 3); }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(st, 3)); this.space.add(new THREE.Points(sg, new THREE.PointsMaterial({size: 0.22, map: this.glow, transparent: true, depthWrite: false, color: '#cfe0ff'})));
    const em = new THREE.MeshPhongMaterial({color: '#ffffff', specular: '#10202e', shininess: 14, bumpScale: 5});
    const earth = new THREE.Mesh(new THREE.SphereGeometry(1, 160, 110), em); this.space.add(earth, new THREE.AmbientLight('#b4ccf0', 3.2));
    this.ready = Promise.all([load('earth-blue-marble.jpg', true), load('earth-topology.png'), load('earth-water.png')]).then(([a, b, c]) => { em.map = a; em.bumpMap = b; em.specularMap = c; em.needsUpdate = true; });
    const atm = new THREE.Mesh(new THREE.SphereGeometry(1.16, 96, 64), new THREE.ShaderMaterial({side: THREE.BackSide, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, vertexShader: 'varying vec3 n;varying vec3 e;void main(){n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);e=normalize(p.xyz);gl_Position=projectionMatrix*p;}', fragmentShader: 'varying vec3 n;varying vec3 e;void main(){float d=max(dot(n,e),0.);float i=pow(smoothstep(0.,.55,d),2.2);gl_FragColor=vec4(.25,.6,1.4,1.)*i;}'}));
    this.space.add(atm);
    const sl = new THREE.DirectionalLight('#ffffff', 3.6); sl.name = 'sl'; this.space.add(sl);
    for (const k of ['bs', 'ki', 'mh', 'mv', 'tv', 'fj', 'au'] as Place[]) {
      const p = new THREE.Group(); p.position.copy(toV(LL[k], 1.004)); p.lookAt(V()); p.rotateY(Math.PI);
      const gold = k === 'au' || k === 'fj' ? new THREE.Color(0.5, 1.6, 1.0) : new THREE.Color(2.0, 1.35, 0.25);
      const dot = new THREE.Mesh(new THREE.CircleGeometry(0.014, 24), new THREE.MeshBasicMaterial({color: gold})); p.add(dot);
      for (let i = 0; i < 2; i++) { const ring = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 48), new THREE.MeshBasicMaterial({color: gold, transparent: true, side: THREE.DoubleSide, depthWrite: false})); ring.name = 'ring' + i; p.add(ring); }
      this.pins[k] = p; this.space.add(p);
    }
    this.arcM = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({color: new THREE.Color(1.3, 1.9, 2.2)})); this.space.add(this.arcM);
    this.plane = new THREE.Group(); const wm = new THREE.MeshBasicMaterial({color: '#ffffff', side: THREE.DoubleSide});
    const tri = (a: number[]) => { const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.BufferAttribute(new Float32Array(a), 3)); return new THREE.Mesh(b, wm); };
    const f = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 1.2, 4, 10), wm); f.rotation.x = Math.PI / 2; this.plane.add(f, tri([0, 0, 0.35, 0.95, 0, -0.3, 0, 0, -0.1]), tri([0, 0, 0.35, -0.95, 0, -0.3, 0, 0, -0.1]), tri([0, 0, -0.45, 0.4, 0, -0.75, 0, 0, -0.65]), tri([0, 0, -0.45, -0.4, 0, -0.75, 0, 0, -0.65]), tri([0, 0, -0.35, 0, 0.35, -0.75, 0, 0, -0.7]));
    this.plane.scale.setScalar(0.035); this.space.add(this.plane);
  }
  shot(s: Shot, t: number) {
    const c = this.cam;
    if (s.set === 'globe') {
      this.rp.scene = this.space; this.bloom.strength = 0.42; c.fov = 36;
      const a = toV(LL[s.from]), b = toV(LL[s.to]), ang = a.angleTo(b), k = ss(0, 1, s.k);
      const d = ang < 0.001 ? b.clone() : a.clone().multiplyScalar(Math.sin((1 - k) * ang) / Math.sin(ang)).addScaledVector(b, Math.sin(k * ang) / Math.sin(ang)).normalize();
      const dist = s.near + Math.sin(k * Math.PI) * Math.min(1.6, ang) * 0.9 + 0.25 * (1 - k);
      c.up.set(0, 1, 0); c.position.copy(d).multiplyScalar(dist).add(V(0, -0.12, 0)); c.lookAt(d.clone().multiplyScalar(0.25));
      const sl = this.space.getObjectByName('sl')!; sl.position.copy(d).multiplyScalar(5).add(V(0, 2.5, 0)).add(V().crossVectors(d, V(0, 1, 0)).multiplyScalar(-3));
      Object.entries(this.pins).forEach(([n, p], i) => { const five = ['bs', 'ki', 'mh', 'mv', 'tv'].indexOf(n); p!.visible = s.pins !== undefined ? five >= 0 && s.pins > five : n === s.to || !!s.arc?.includes(n as Place); for (let j = 0; j < 2; j++) { const r = p!.getObjectByName('ring' + j) as THREE.Mesh, q = (t * 0.7 + j * 0.5 + i * 0.13) % 1; r.scale.setScalar(0.02 + q * 0.085); (r.material as THREE.MeshBasicMaterial).opacity = 1 - q; } });
      const on = !!s.arc && s.arc[2] > 0.01; this.arcM.visible = this.plane.visible = on;
      if (on && s.arc) {
        const A = toV(LL[s.arc[0]]), B = toV(LL[s.arc[1]]), w = A.angleTo(B), pt = (x: number) => A.clone().multiplyScalar(Math.sin((1 - x) * w) / Math.sin(w)).addScaledVector(B, Math.sin(x * w) / Math.sin(w)).multiplyScalar(1.006 + 0.3 * w * Math.sin(x * Math.PI) * 0.6);
        const e = Math.min(1, s.arc[2]); this.arcM.geometry.dispose();
        this.arcM.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(new Array(30).fill(0).map((_, i) => pt((i / 29) * e))), 60, 0.0045, 6);
        const p = pt(e), n = pt(Math.max(0, e - 0.02)); this.plane.position.copy(p); this.plane.up.copy(p).normalize(); this.plane.lookAt(p.clone().multiplyScalar(2).sub(n));
      }
    } else {
      const hook = s.set === 'hook', key = hook ? 'strip' : s.set, dusk = hook || s.set === 'strip';
      this.rp.scene = this.sea; this.bloom.strength = dusk ? 0.32 : 0.16; c.up.set(0, 1, 0); c.fov = 44;
      for (const [k, i] of Object.entries(this.isles)) i.g.visible = k === key;
      (this.dome.material as THREE.MeshBasicMaterial).map = dusk ? this.skies.dusk : this.skies.day; this.dome.position.set(0, 0, 0); this.sea.fog = new THREE.Fog(dusk ? '#e58d6a' : '#93d3f2', 13, 40);
      this.sun.color.set(dusk ? '#ffb070' : '#fff1d6'); this.sun.position.set(dusk ? -9 : 6, dusk ? 4.5 : 11, dusk ? -5 : 5); this.hemi.color.set(dusk ? '#c79ad0' : '#cfeaff'); this.hemi.intensity = dusk ? 1.25 : 1.5;
      this.sunDisc.visible = dusk; this.sunDisc.position.set(-9, 3.4, -34); this.sunDisc.scale.setScalar(13);
      (this.ocean.material as THREE.MeshPhysicalMaterial).color.set(dusk ? '#2b6f94' : s.set === 'islets' ? '#17b3c4' : '#0f9fb8');
      const p = this.ocean.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i++) { const x = this.base[i * 3], z = this.base[i * 3 + 2]; p.setY(i, 0.035 * Math.sin(x * 1.4 + t * 1.7) + 0.03 * Math.sin(z * 1.9 - t * 1.3 + x * 0.6) + 0.018 * Math.sin((x + z) * 3.7 + t * 2.4)); }
      p.needsUpdate = true; this.ocean.geometry.computeVertexNormals(); this.ocean.position.y = s.level;
      this.clouds.forEach((q, i) => { q.position.x += 0; q.position.y = rnd('ch' + i, 6, 13) + 0.2 * Math.sin(t * 0.3 + i); });
      const is = this.isles[key]; is.palms.forEach((o, i) => { o.rotation.z = 0.035 * Math.sin(t * 1.6 + i); const tp = o.getObjectByName('top'); if (tp) tp.rotation.x = 0.06 * Math.sin(t * 2.3 + i * 1.3); });
      const f = s.flood ?? 0; is.low.forEach((m, i) => (m.material as THREE.MeshStandardMaterial[]).forEach((x) => { const v = ss(i / 10, i / 10 + 0.25, f); x.emissive.set('#ff3b2f'); x.emissiveIntensity = 0.75 * v * (0.75 + 0.25 * Math.sin(t * 6)); }));
      if (key === 'islets') { const r = ss(0, 1, s.rise ?? 0); is.rise.visible = r > 0; is.rise.position.set(0.1, mix(-4.2, 0.35, r), 6.1); }
      const u = s.u;
      if (hook) { c.position.set(mix(4.6, 2.2, u), mix(0.75, 1.25, u), mix(6.4, 7.8, u)); c.lookAt(mix(0.6, 0, u), 0.75, 0); }
      else if (key === 'strip') { c.position.set(mix(-3.4, 2.6, u), mix(1.2, 3.8, u), mix(6.0, 10.2, u)); c.lookAt(mix(-1.0, 0, u), 0.5, 0); }
      else if (key === 'round') { const a = mix(-0.55, 0.45, u); c.position.set(Math.sin(a) * 8.6, mix(1.5, 3.2, u), Math.cos(a) * 8.6); c.lookAt(0, 0.55, 0); }
      else if (key === 'city') { const a = mix(0.5, -0.32, u); c.position.set(Math.sin(a) * 10.5, mix(4.6, 3.3, u), Math.cos(a) * 10.5); c.lookAt(0, 0.6, 0.4); }
      else { const k = ss(0, 0.55, s.rise ?? 0); c.position.set(mix(mix(-1.6, 0.6, u), 0.8, k), mix(12.5, 5.2, k), mix(9.0, 15.8, k)); c.lookAt(0, mix(-0.4, 0.9, k), mix(-0.6, 5.2, k)); }
    }
    c.updateProjectionMatrix(); this.comp.render();
  }
}

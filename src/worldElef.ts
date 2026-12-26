import * as THREE from 'three';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
import {random} from 'remotion';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const rnd = (s: string, a = 0, b = 1) => a + random(s) * (b - a);
const mix = THREE.MathUtils.lerp;
export const ss = (a: number, b: number, x: number) => THREE.MathUtils.smoothstep(x, a, b);
type P3 = [number, number, number];

// ---- piel: textura de relieve con grietas
const skinBump = () => {
  const n = 512, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d')!;
  g.fillStyle = '#999'; g.fillRect(0, 0, n, n);
  for (let i = 0; i < 900; i++) {
    let x = rnd('bx' + i) * n, y = rnd('by' + i) * n, a = rnd('ba' + i) * 6.28; g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 7; k++) { a += rnd(`bk${i}${k}`, -0.8, 0.8); x += Math.cos(a) * 9; y += Math.sin(a) * 9; g.lineTo(x, y); }
    g.strokeStyle = i % 4 ? '#5558' : '#ddd5'; g.lineWidth = rnd('bw' + i, 0.7, 2.4); g.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
};
// ---- malla suave a partir de una funcion de distancia (surface nets)
const smin = (a: number, b: number, k: number) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - (h * h * k) / 4; };
const ell = (p: THREE.Vector3, c: P3, r: P3) => { const x = (p.x - c[0]) / r[0], y = (p.y - c[1]) / r[1], z = (p.z - c[2]) / r[2], k = Math.hypot(x, y, z); return (k - 1) * Math.min(...r) * (k < 1 ? 1 : 1.0); };
const cone = (p: THREE.Vector3, a: P3, b: P3, ra: number, rb: number) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], q = [p.x - a[0], p.y - a[1], p.z - a[2]]; const t = Math.min(1, Math.max(0, (d[0] * q[0] + d[1] * q[1] + d[2] * q[2]) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2))); return Math.hypot(q[0] - d[0] * t, q[1] - d[1] * t, q[2] - d[2] * t) - mix(ra, rb, t); };
const body = (p0: THREE.Vector3) => {
  const p = p0.clone(); p.x = Math.abs(p.x);
  let d = ell(p, [0, 2.15, -1.15], [1.0, 1.02, 1.6]);
  d = smin(d, ell(p, [0, 2.3, 0.05], [0.86, 0.92, 0.85]), 0.5);
  d = smin(d, cone(p, [0.5, 1.9, 0.1], [0.5, 0.05, 0.22], 0.4, 0.29), 0.3);
  d = smin(d, cone(p, [0.52, 1.8, -2.0], [0.52, 0.05, -2.05], 0.44, 0.29), 0.3);
  d = smin(d, cone(p, [0, 2.6, 0.3], [0, 2.8, 1.0], 0.72, 0.6), 0.4);         // cuello
  d = smin(d, ell(p, [0, 2.92, 1.25], [0.6, 0.66, 0.6]), 0.3);                 // craneo
  d = smin(d, ell(p, [0.23, 3.28, 1.2], [0.33, 0.3, 0.38]), 0.2);              // domos
  d = smin(d, cone(p, [0, 2.85, 1.55], [0, 2.32, 1.95], 0.42, 0.33), 0.28);     // raiz de la trompa
  d = smin(d, ell(p, [0.4, 2.62, 1.5], [0.2, 0.26, 0.26]), 0.18);               // pomulos
  d = smin(d, cone(p, [0.25, 2.45, 1.62], [0.29, 2.2, 1.86], 0.17, 0.125), 0.12); // base del colmillo
  d = smin(d, cone(p, [0, 2.3, 1.3], [0, 2.02, 1.72], 0.3, 0.13), 0.2);         // mandibula
  return d;
};
const nets = (f: (p: THREE.Vector3) => number, lo: P3, hi: P3, h: number) => {
  const N = [0, 1, 2].map((i) => Math.ceil((hi[i] - lo[i]) / h) + 1), id = (x: number, y: number, z: number) => x + N[0] * (y + N[1] * z), val = new Float32Array(N[0] * N[1] * N[2]), vi = new Int32Array(val.length).fill(-1);
  const p = V(); for (let z = 0; z < N[2]; z++) for (let y = 0; y < N[1]; y++) for (let x = 0; x < N[0]; x++) val[id(x, y, z)] = f(p.set(lo[0] + x * h, lo[1] + y * h, lo[2] + z * h));
  const pos: number[] = [], idx: number[] = [];
  for (let z = 0; z < N[2] - 1; z++) for (let y = 0; y < N[1] - 1; y++) for (let x = 0; x < N[0] - 1; x++) {
    let n = 0, a = 0, b = 0, c = 0; const q = (i: number) => [x + (i & 1), y + ((i >> 1) & 1), z + (i >> 2)];
    for (let i = 0; i < 8; i++) for (const e of [1, 2, 4]) if (!(i & e)) { const u = q(i), w = q(i | e), g = val[id(u[0], u[1], u[2])], k = val[id(w[0], w[1], w[2])]; if (g < 0 !== k < 0) { const t = g / (g - k); a += mix(u[0], w[0], t); b += mix(u[1], w[1], t); c += mix(u[2], w[2], t); n++; } }
    if (n) { vi[id(x, y, z)] = pos.length / 3; pos.push(lo[0] + (a / n) * h, lo[1] + (b / n) * h, lo[2] + (c / n) * h); }
  }
  const quad = (a: number, b: number, c: number, d: number, fl: boolean) => { if (Math.min(a, b, c, d) < 0) return; idx.push(...(fl ? [a, b, c, a, c, d] : [a, c, b, a, d, c])); };
  for (let z = 1; z < N[2] - 1; z++) for (let y = 1; y < N[1] - 1; y++) for (let x = 1; x < N[0] - 1; x++) {
    const s = val[id(x, y, z)] < 0;
    if (s !== val[id(x + 1, y, z)] < 0) quad(vi[id(x, y - 1, z - 1)], vi[id(x, y, z - 1)], vi[id(x, y, z)], vi[id(x, y - 1, z)], s);
    if (s !== val[id(x, y + 1, z)] < 0) quad(vi[id(x - 1, y, z - 1)], vi[id(x - 1, y, z)], vi[id(x, y, z)], vi[id(x, y, z - 1)], s);
    if (s !== val[id(x, y, z + 1)] < 0) quad(vi[id(x - 1, y - 1, z)], vi[id(x, y - 1, z)], vi[id(x, y, z)], vi[id(x - 1, y, z)], s);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const uv: number[] = []; for (let i = 0; i < pos.length; i += 3) { const a = Math.abs(pos[i]); uv.push((pos[i + 2] + a * 0.7) * 0.62, (pos[i + 1] + a * 0.35) * 0.62); }
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); return g;
};
// ---- tubo flexible
class Hose {
  m: THREE.Mesh; R: number; K: number; g = new THREE.BufferGeometry(); curve = new THREE.CatmullRomCurve3([V(), V(0, 1, 0)]);
  constructor(mat: THREE.Material, R = 150, K = 32, public uvk = 5) {
    this.R = R; this.K = K; const n = (R + 1) * (K + 1), uv = new Float32Array(n * 2), ix: number[] = [];
    for (let i = 0; i <= R; i++) for (let k = 0; k <= K; k++) { uv.set([(k / K) * 2, (i / R) * uvk], (i * (K + 1) + k) * 2); if (i < R && k < K) { const a = i * (K + 1) + k, b = a + K + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); } }
    this.g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); this.g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); this.g.setIndex(ix);
    this.m = new THREE.Mesh(this.g, mat); this.m.frustumCulled = false; this.m.castShadow = this.m.receiveShadow = true;
  }
  set(pts: THREE.Vector3[], rad: (s: number, a: number) => number, off?: (s: number) => [number, number]) {
    const c = this.curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), P = this.g.attributes.position; let n = V(1, 0, 0);
    for (let i = 0; i <= this.R; i++) {
      const s = i / this.R, q = c.getPointAt(s), t = c.getTangentAt(s); n = n.sub(t.clone().multiplyScalar(n.dot(t))).normalize(); const b = V().crossVectors(t, n), o = off ? off(s) : [0, 0];
      for (let k = 0; k <= this.K; k++) { const a = (k / this.K) * 6.28319, r = rad(s, a), u = Math.cos(a) * r + o[0], w = Math.sin(a) * r + o[1]; P.setXYZ(i * (this.K + 1) + k, q.x + n.x * u + b.x * w, q.y + n.y * u + b.y * w, q.z + n.z * u + b.z * w); }
    }
    P.needsUpdate = true; this.g.computeVertexNormals();
    // costura: iguala las normales del primer y ultimo segmento
    const N = this.g.attributes.normal as THREE.BufferAttribute; for (let i = 0; i <= this.R; i++) { const a = i * (this.K + 1), z = a + this.K, x = N.getX(a) + N.getX(z), y = N.getY(a) + N.getY(z), w = N.getZ(a) + N.getZ(z), l = Math.hypot(x, y, w) || 1; N.setXYZ(a, x / l, y / l, w / l); N.setXYZ(z, x / l, y / l, w / l); }
  }
}
const trunkR = (s: number) => mix(0.315, 0.095, Math.pow(s, 0.72));
const poses: Record<string, P3[]> = {
  rest: [[0, 2.45, 1.86], [0, 2.1, 2.16], [0, 1.6, 2.28], [0, 1.05, 2.27], [0, 0.6, 2.38], [0, 0.42, 2.68], [0, 0.62, 2.9]],
  low: [[0, 2.45, 1.86], [0, 2.08, 2.18], [0, 1.4, 2.36], [0, 0.72, 2.48], [0, 0.32, 2.85], [0, 0.42, 3.22], [0, 0.76, 3.3]],
  pinch: [[0, 2.45, 1.86], [0, 2.08, 2.18], [0, 1.55, 2.34], [0, 1.05, 2.42], [0, 0.62, 2.6], [0, 0.42, 2.95], [0, 0.45, 3.3]],
  lift: [[0, 2.45, 1.86], [0, 2.1, 2.24], [0, 1.72, 2.62], [0, 1.6, 3.05], [0, 1.82, 3.4], [0, 2.12, 3.42], [0, 2.34, 3.18]],
  drink: [[0, 2.45, 1.86], [0, 2.05, 2.16], [0, 1.6, 2.3], [0, 1.15, 2.36], [0, 0.72, 2.42], [0, 0.34, 2.5], [0, -0.02, 2.58]],
  mouth: [[0, 2.45, 1.86], [0, 2.05, 2.24], [0, 1.55, 2.44], [0, 1.22, 2.36], [0, 1.25, 2.08], [0, 1.6, 1.94], [0, 1.94, 1.86]],
  spray: [[0, 2.45, 1.86], [0, 2.3, 2.3], [0, 2.4, 2.72], [0, 2.8, 2.95], [0, 3.3, 2.92], [0, 3.72, 2.72], [0, 4.0, 2.42]],
};
const pose = (a: string, b: string, k: number, t: number) => poses[a].map((p, i) => { const q = poses[b][i], w = i / 6; return V(mix(p[0], q[0], k) + 0.1 * w * w * Math.sin(t * 1.1 + i * 0.5), mix(p[1], q[1], k) + 0.02 * w * Math.sin(t * 1.4 + i), mix(p[2], q[2], k)); });

export type S = {i: number; u: number; k: number; t: number};
export class WorldElef {
  r: THREE.WebGLRenderer; comp: EffectComposer; rp: RenderPass; bloom: UnrealBloomPass; cam = new THREE.PerspectiveCamera(40, 9 / 16, 0.02, 200);
  sav = new THREE.Scene(); inn = new THREE.Scene(); trunk: Hose; ears: THREE.Group[] = []; log: THREE.Group; chip: THREE.Mesh; ch: Hose[] = []; wat: Hose[] = []; skin: THREE.MeshStandardMaterial; glass: THREE.MeshPhysicalMaterial; drops: THREE.InstancedMesh; pond: THREE.Mesh; pondBase: Float32Array; lids: THREE.Mesh[] = []; fing: THREE.Mesh[] = [];
  flesh = new THREE.Group(); sun: THREE.DirectionalLight; rim: THREE.PointLight;
  constructor(canvas: HTMLCanvasElement, w: number, h: number) {
    this.r = new THREE.WebGLRenderer({canvas, antialias: true, preserveDrawingBuffer: true}); this.r.setPixelRatio(1); this.r.setSize(w, h, false); this.r.toneMapping = THREE.ACESFilmicToneMapping; this.r.shadowMap.enabled = true; this.r.shadowMap.type = THREE.PCFSoftShadowMap; this.cam.aspect = w / h;
    this.rp = new RenderPass(this.sav, this.cam); this.bloom = new UnrealBloomPass(new THREE.Vector2(w / 2, h / 2), 0.25, 0.5, 0.9);
    this.comp = new EffectComposer(this.r, new THREE.WebGLRenderTarget(w, h, {type: THREE.HalfFloatType, samples: 4})); this.comp.addPass(this.rp); this.comp.addPass(this.bloom); this.comp.addPass(new OutputPass());
    const bump = skinBump(); this.skin = new THREE.MeshStandardMaterial({color: '#8d8480', roughness: 0.88, bumpMap: bump, bumpScale: 5});
    this.glass = new THREE.MeshPhysicalMaterial({color: '#b9a49c', roughness: 0.35, transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide});
    const sh = <T extends THREE.Object3D>(m: T) => { m.traverse((o) => { o.castShadow = o.receiveShadow = true; }); return m; };
    // elefante
    this.sav.add(sh(new THREE.Mesh(nets(body, [-1.5, -0.1, -3.1], [1.5, 3.9, 2.5], 0.052), this.skin)));
    for (const sx of [-1, 1]) {
      const A = 40, B = 14, g = new THREE.BufferGeometry(), pos: number[] = [], uv: number[] = [], ix: number[] = [];
      for (let j = 0; j <= B; j++) for (let i = 0; i <= A; i++) {
        const a = mix(1.75, -1.95, i / A), rr = 1.12 + 0.12 * Math.cos(2 * a - 0.7) + 0.2 * ss(-0.6, -1.5, a) * ss(-1.95, -1.6, a) + 0.025 * Math.sin(a * 11) - 0.5 * ss(0.95, 1.75, a), q = j / B, x = Math.cos(a) * rr * q * 1.02, y = Math.sin(a) * rr * q;
        pos.push(x * sx, y, -0.28 * q * q + 0.09 * Math.sin(a * 5) * q * q + 0.1 * Math.sin(q * 3.14)); uv.push(x * 0.6, y * 0.6);
        if (i < A && j < B) { const m = j * (A + 1) + i, n = m + A + 1; ix.push(...(sx > 0 ? [m, m + 1, n, n, m + 1, n + 1] : [m, n, m + 1, n, n + 1, m + 1])); }
      }
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals();
      const m = this.skin.clone(); m.side = THREE.DoubleSide; m.color.set('#94857f'); const e = new THREE.Group(); e.add(sh(new THREE.Mesh(g, m))); e.position.set(sx * 0.5, 2.92, 0.98); this.ears.push(e); this.sav.add(e);
      const tk = new Hose(new THREE.MeshStandardMaterial({color: '#f2e6c8', roughness: 0.35}), 40, 16); tk.set([V(0.27 * sx, 2.27, 1.8), V(0.33 * sx, 2.0, 2.05), V(0.38 * sx, 1.86, 2.4), V(0.36 * sx, 1.95, 2.78)], (s) => 0.085 * Math.sqrt(1 - Math.pow(s, 2.6)) + 0.001); this.sav.add(tk.m);
      // ojo sobre la superficie
      const d = V(sx * 0.93, 0.02, 0.38).normalize(), p = V(0, 2.8, 1.5); while (body(p) < 0) p.addScaledVector(d, 0.004);
      const eye = new THREE.Group(); eye.position.copy(p).addScaledVector(d, -0.035); eye.lookAt(p.clone().add(d)); eye.scale.setScalar(1.15);
      eye.add(new THREE.Mesh(new THREE.SphereGeometry(0.066, 24, 18), new THREE.MeshPhysicalMaterial({color: '#5a2f12', roughness: 0.05, clearcoat: 1})));
      const pu = new THREE.Mesh(new THREE.SphereGeometry(0.034, 18, 12), new THREE.MeshPhysicalMaterial({color: '#050302', roughness: 0.02, clearcoat: 1})); pu.position.z = 0.042; eye.add(pu);
      const gl = new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 8), new THREE.MeshBasicMaterial({color: '#ffffff'})); gl.position.set(0.02, 0.025, 0.074); eye.add(gl);
      for (const q of [1, -1]) { const lid = new THREE.Mesh(new THREE.SphereGeometry(0.084, 24, 14, 0, 6.2832, 0, 1.12), this.skin); lid.rotation.x = q > 0 ? 0.25 : Math.PI - 0.1; lid.name = String(q); eye.add(lid); if (q > 0) this.lids.push(lid); }
      this.sav.add(eye);
      for (const z of [0.22, -2.05]) for (let i = 0; i < 4; i++) { const n = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 10), new THREE.MeshStandardMaterial({color: '#cdbfae', roughness: 0.6})); const a = (i - 1.5) * 0.5; n.position.set(sx * 0.5 + Math.sin(a) * 0.29, 0.07, z + Math.cos(a) * 0.29); n.scale.set(1, 0.9, 0.5); n.rotation.y = a; this.sav.add(n); }
    }
    this.trunk = new Hose(this.skin, 260, 36, 9); this.sav.add(this.trunk.m);
    for (let i = 0; i < 2; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 16), this.skin); f.castShadow = true; this.fing.push(f); this.sav.add(f); }
    const cm = new THREE.MeshPhysicalMaterial({color: '#e58c84', roughness: 0.4, transparent: true, opacity: 0.45, depthWrite: false}), wm = new THREE.MeshPhysicalMaterial({color: '#35b8ff', emissive: '#0f7fe0', emissiveIntensity: 1.2, roughness: 0.25, transparent: true, opacity: 0.95});
    for (let i = 0; i < 2; i++) { const a = new Hose(cm, 120, 14), b = new Hose(wm, 120, 14); a.m.castShadow = b.m.castShadow = false; b.m.renderOrder = 3; a.m.renderOrder = 1; this.ch.push(a); this.wat.push(b); this.sav.add(a.m, b.m); }
    // tronco de arbol
    this.log = new THREE.Group(); const bark = new THREE.MeshStandardMaterial({color: '#6b4527', roughness: 1, bumpMap: bump, bumpScale: 9}), cut = new THREE.MeshStandardMaterial({color: '#d2a56c', roughness: 0.9});
    const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.235, 3.0, 28), [bark, cut, cut]); lg.rotation.z = Math.PI / 2; this.log.add(lg); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.35, 12), [bark, cut, cut]); st.position.set(0.8, 0.28, 0); st.rotation.z = -0.4; this.log.add(st); this.sav.add(sh(this.log));
    // nacho
    const s = new THREE.Shape(); const pt = [0, 1, 2].map((i) => [Math.cos(i * 2.094 + 1.571) * 0.17, Math.sin(i * 2.094 + 1.571) * 0.17]); const L2 = (p: number[], q: number[], w: number): [number, number] => [mix(p[0], q[0], w), mix(p[1], q[1], w)]; s.moveTo(...L2(pt[0], pt[1], 0.12)); pt.forEach((p, i) => { const n = pt[(i + 1) % 3], m = pt[(i + 2) % 3]; s.lineTo(...L2(p, n, 0.88)); s.quadraticCurveTo(n[0], n[1], ...L2(n, m, 0.12)); });
    const cg = new THREE.ExtrudeGeometry(s, {depth: 0.012, bevelSize: 0.006, bevelThickness: 0.005, bevelSegments: 2, curveSegments: 12}); cg.center(); const cp = cg.attributes.position; for (let i = 0; i < cp.count; i++) cp.setZ(i, cp.getZ(i) + 0.9 * cp.getX(i) ** 2); cg.computeVertexNormals();
    this.chip = sh(new THREE.Mesh(cg, new THREE.MeshStandardMaterial({color: '#f3b13c', roughness: 0.75, bumpMap: bump, bumpScale: 2}))); this.chip.scale.setScalar(1.5); this.sav.add(this.chip);
    // paisaje
    const sc = document.createElement('canvas'); sc.width = 4; sc.height = 512; const x = sc.getContext('2d')!, l = x.createLinearGradient(0, 0, 0, 512); ([[0, '#2a6fb0'], [0.36, '#6fb2da'], [0.45, '#f3d3a2'], [0.5, '#f5b877'], [1, '#f5b877']] as [number, string][]).forEach(([a, b]) => l.addColorStop(a, b)); x.fillStyle = l; x.fillRect(0, 0, 4, 512); const st2 = new THREE.CanvasTexture(sc); st2.colorSpace = THREE.SRGBColorSpace;
    const dome = new THREE.Mesh(new THREE.SphereGeometry(120, 32, 48), new THREE.MeshBasicMaterial({map: st2, side: THREE.BackSide, fog: false, depthWrite: false})); this.sav.add(dome); this.sav.fog = new THREE.Fog('#f5b877', 14, 70);
    const gg = new THREE.PlaneGeometry(200, 200, 160, 160); gg.rotateX(-Math.PI / 2); const gp = gg.attributes.position; for (let i = 0; i < gp.count; i++) { const a = gp.getX(i), b = gp.getZ(i); gp.setY(i, ss(7, 40, Math.hypot(a, b)) * (0.7 + 0.8 * Math.sin(a * 0.13) * Math.cos(b * 0.11)) - 0.3 * ss(3.4, 1.9, Math.hypot(a / 2.1, b - 4.3)) * 0); } gg.computeVertexNormals();
    const gr = new THREE.Mesh(gg, new THREE.MeshStandardMaterial({color: '#c08a4c', roughness: 1})); gr.receiveShadow = true; this.sav.add(gr);
    const blade = new THREE.ConeGeometry(0.018, 0.5, 4); blade.translate(0, 0.25, 0); const G = 5200, gi = new THREE.InstancedMesh(blade, new THREE.MeshStandardMaterial({color: '#ffffff', roughness: 1}), G), o = new THREE.Object3D(); for (let i = 0; i < G; i++) { let a = rnd('ga' + i, -16, 16), b = rnd('gb' + i, -22, 5); if (Math.abs(a) < 1.6 && b > -3 && b < 7) a += Math.sign(a) * 1.9; if (b > 1.6 && Math.abs(a) < 5) b -= 9; o.position.set(a, ss(7, 40, Math.hypot(a, b)) * (0.7 + 0.8 * Math.sin(a * 0.13) * Math.cos(b * 0.11)), b); o.rotation.set(rnd('gc' + i, -0.35, 0.35), 0, rnd('gd' + i, -0.35, 0.35)); o.scale.setScalar(rnd('ge' + i, 0.5, 1.4)); o.updateMatrix(); gi.setMatrixAt(i, o.matrix); gi.setColorAt(i, new THREE.Color('#d9a94e').lerp(new THREE.Color('#8f9a45'), rnd('gf' + i))); } gi.receiveShadow = true; this.sav.add(gi);
    for (let i = 0; i < 9; i++) { const t = new THREE.Group(), a = rnd('ta' + i, -0.75, 0.75) + (i % 2 ? 0.25 : -0.25), d = rnd('tb' + i, 17, 42); t.position.set(Math.sin(a) * d, 0.3, -Math.cos(a) * d); const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.26, 4, 8), bark); tr.position.y = 2; t.add(tr); for (let k = 0; k < 6; k++) { const c = new THREE.Mesh(new THREE.SphereGeometry(1.5, 16, 10), new THREE.MeshStandardMaterial({color: k % 2 ? '#5d7a34' : '#4b682c', roughness: 1})); c.scale.set(1.2, 0.3, 1.1); c.position.set(Math.cos(k) * 1.6, 4.1 + 0.3 * (k % 3), Math.sin(k) * 1.4); t.add(c); } this.sav.add(t); }
    const wg = new THREE.CircleGeometry(4.2, 90); const wp = new THREE.PlaneGeometry(9, 5, 110, 70); wp.rotateX(-Math.PI / 2); wg.dispose(); this.pondBase = Float32Array.from(wp.attributes.position.array); { const q = wp.attributes.position, al = new Float32Array(q.count * 4); for (let i = 0; i < q.count; i++) { const e = Math.hypot(q.getX(i) / 4.4, q.getZ(i) / 2.4); al.set([1, 1, 1, 1 - ss(0.86, 1, e)], i * 4); } wp.setAttribute('color', new THREE.BufferAttribute(al, 4)); }
    this.pond = new THREE.Mesh(wp, new THREE.MeshPhysicalMaterial({color: '#2f8fb0', roughness: 0.42, specularIntensity: 0.35, transparent: true, vertexColors: true})); this.pond.position.set(0, 0.03, 4.4); this.sav.add(this.pond);
    this.drops = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshPhysicalMaterial({color: '#bfeaff', roughness: 0.05, emissive: '#4aa8dd', emissiveIntensity: 0.5}), 420); this.drops.frustumCulled = false; this.sav.add(this.drops);
    this.sun = new THREE.DirectionalLight('#ffdca8', 3.6); this.sun.position.set(6, 8, 7); this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048); const c = this.sun.shadow.camera; c.left = c.bottom = -5.5; c.right = c.top = 5.5; c.far = 30; this.sun.shadow.bias = -0.0008; this.sun.shadow.normalBias = 0.025;
    const back = new THREE.DirectionalLight('#ff9a4a', 2.6); back.position.set(-7, 5, -8); this.sav.add(this.sun, back, new THREE.HemisphereLight('#cfe3f5', '#a8713c', 1.5));
    // ---- por dentro: corte de la trompa
    this.inn.background = new THREE.Color('#1a0508'); this.inn.fog = new THREE.Fog('#1a0508', 3.5, 9);
    const N = 2600, im = new THREE.InstancedMesh(new THREE.CapsuleGeometry(1, 1, 4, 8), new THREE.MeshPhysicalMaterial({color: '#ffffff', roughness: 0.38, clearcoat: 0.6}), N), up = V(0, 1, 0), holes = [[-0.27, 0.02], [0.27, 0.02]];
    for (let i = 0; i < N; i++) {
      const radial = i % 5 < 2; let a = rnd('ia' + i) * 6.283, q = Math.sqrt(rnd('iq' + i, radial ? 0.08 : 0.2, 0.93)), X = Math.cos(a) * q, Y = Math.sin(a) * q; for (const [hx, hy] of holes) { const e = Math.hypot(X - hx, Y - hy); if (e < 0.23) { X = hx + ((X - hx) / (e || 1)) * 0.235; Y = hy + ((Y - hy) / (e || 1)) * 0.235; } }
      const z = -Math.pow(rnd('iz' + i), 1.4) * (radial ? 0.9 : 7), dir = radial ? V(X, Y, rnd('id' + i, -0.15, 0.15)).normalize() : V(rnd('ie' + i, -0.06, 0.06), rnd('if' + i, -0.06, 0.06), 1).normalize(), L = radial ? 0.13 : rnd('il' + i, 0.5, 0.9), th = radial ? 0.017 : 0.032;
      o.position.set(X, Y, z - (radial ? 0 : L / 2)); o.quaternion.setFromUnitVectors(up, dir); o.scale.set(th, L / 2, th); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, new THREE.Color(radial ? '#ff9a86' : '#c8302f').lerp(new THREE.Color('#8f1a22'), rnd('ig' + i) * 0.6));
    }
    this.flesh.add(im); for (const [hx, hy] of holes) { const h = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.205, 7, 40, 1, true), new THREE.MeshPhysicalMaterial({color: '#f0a39a', roughness: 0.3, clearcoat: 1, side: THREE.DoubleSide})); h.rotation.x = Math.PI / 2; h.position.set(hx, hy, -3.48); this.flesh.add(h); }
    const cg2 = new THREE.CylinderGeometry(1.06, 1.06, 7, 90, 90, true); const qp = cg2.attributes.position; for (let i = 0; i < qp.count; i++) { const f = 1 + 0.025 * Math.sin(qp.getY(i) * 26); qp.setX(i, qp.getX(i) * f); qp.setZ(i, qp.getZ(i) * f); } cg2.computeVertexNormals(); const sk = new THREE.Mesh(cg2, this.skin.clone()); (sk.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide; sk.rotation.x = Math.PI / 2; sk.position.z = -3.5; this.flesh.add(sk);
    const cap = new THREE.Mesh(new THREE.RingGeometry(0.97, 1.075, 90), new THREE.MeshStandardMaterial({color: '#b88a80', roughness: 0.7})); cap.position.z = 0.005; this.flesh.add(cap); const fill = new THREE.Mesh(new THREE.CircleGeometry(1, 60), new THREE.MeshStandardMaterial({color: '#5a0f16', roughness: 0.6})); fill.position.z = -0.95; this.flesh.add(fill);
    this.inn.add(this.flesh, new THREE.AmbientLight('#ffb0a0', 0.9)); const kl = new THREE.DirectionalLight('#ffe8d8', 3.2); kl.position.set(2, 3, 4); this.rim = new THREE.PointLight('#ff5a3a', 14, 8); this.inn.add(kl, this.rim);
  }
  shot(s: S) {
    const {i, u, k, t} = s, c = this.cam; c.up.set(0, 1, 0); this.rp.scene = i === 1 ? this.inn : this.sav; this.bloom.strength = i === 1 ? 0.45 : 0.16;
    if (i === 1) {
      // contrae y relaja los haces mientras la camara entra
      const e = ss(0, 1, u); this.flesh.rotation.z = mix(-0.3, 0.35, u); this.flesh.scale.set(1 + 0.03 * Math.sin(t * 4), 1 + 0.03 * Math.sin(t * 4), 1);
      c.fov = 42; c.position.set(mix(2.5, 0.1, e), mix(1.0, 0.1, e), mix(3.7, 1.55, e)); c.lookAt(mix(-0.1, 0, e), 0, mix(-0.9, 0, e)); this.rim.position.set(Math.sin(t) * 1.5, 1, 1.6); c.updateProjectionMatrix(); this.comp.render(); return;
    }
    const wr = (a: number, z: number) => 1 + 0.028 * Math.sin(a * 175) * ss(0, 0.06, a) * (1 - 0.5 * a) - 0.05 * Math.max(0, Math.sin(z)) * a;
    const pts = i === 0 ? pose('low', 'lift', k, 0) : i === 2 ? pose('pinch', 'rest', k * 0.75, t * 0.4) : i === 3 ? pose('drink', 'mouth', k, t * 0.3) : pose('rest', 'spray', k, t * 0.6);
    this.trunk.set(pts, (a, z) => trunkR(a) * wr(a, z) * (a > 0.985 ? mix(1, 0.72, (a - 0.985) / 0.015) : 1)); const cv = this.trunk.curve, tip = cv.getPointAt(1), tg = cv.getTangentAt(1), side = V(1, 0, 0), nr = V().crossVectors(side, tg).normalize();
    const grip = i === 2 ? ss(0, 0.12, u) : 0.3; this.fing.forEach((f, j) => { const q = j ? -1 : 1; f.position.copy(tip).addScaledVector(nr, q * mix(0.075, 0.05, grip)).addScaledVector(tg, 0.035); f.quaternion.setFromUnitVectors(V(0, 1, 0), tg.clone().addScaledVector(nr, -q * 0.45 * grip).normalize()); f.scale.set(0.05, j ? 0.08 : 0.115, 0.036); });
    this.log.visible = i === 0; if (i === 0) { this.log.position.set(0, mix(0.73, 1.98, k), mix(2.96, 3.06, k)); this.log.rotation.z = 0.05 * Math.sin(t * 2) * k; }
    this.chip.visible = i === 2; this.chip.position.copy(tip).addScaledVector(tg, 0.27); this.chip.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(side, tg.clone().negate(), V().crossVectors(side, tg.clone().negate()))); this.chip.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(tg, -0.75));
    const x = i === 3; this.trunk.m.material = x ? this.glass : this.skin; this.trunk.m.castShadow = !x; this.pond.visible = i === 3 || i === 4;
    // agua dentro de las dos fosas: sube al aspirar y baja al vaciar
    const fill = x ? (k <= 0 ? ss(0.0, 0.34, u) : 1 - ss(0.8, 1.35, k + ss(0.72, 1, u) * 0.4)) : 0; this.ch.forEach((h, j) => { const q = j ? 1 : -1; h.m.visible = x; if (x) h.set(pts, (a) => trunkR(a) * 0.29, (a) => [q * trunkR(a) * 0.42, 0]); });
    this.wat.forEach((h, j) => { const q = j ? 1 : -1; h.m.visible = x && fill > 0.02; if (!h.m.visible) return; const st = 1 - fill * 0.62, n = 14; h.set(new Array(n).fill(0).map((_, m) => cv.getPointAt(mix(st, 0.995, m / (n - 1)))), (a) => { const w = mix(st, 0.995, a); return trunkR(w) * 0.25 * Math.min(1, a * 16 + 0.05) * (1 + 0.08 * Math.sin(w * 60 + t * 22)); }, (a) => [q * trunkR(mix(st, 0.995, a)) * 0.42, 0]); });
    this.ears.forEach((e, j) => { const q = j ? 1 : -1; e.rotation.y = q * (0.32 + 0.2 * Math.sin(t * 1.5) + 0.05 * Math.sin(t * 3.1)); }); const bl = Math.max(0, 1 - Math.abs(((t + 1.2) % 3.4) - 0.12) / 0.12); this.lids.forEach((q) => { q.rotation.x = 0.25 + bl * 0.75; });
    if (this.pond.visible) { const p = this.pond.geometry.attributes.position as THREE.BufferAttribute; for (let m = 0; m < p.count; m++) { const a = this.pondBase[m * 3], b = this.pondBase[m * 3 + 2], d = Math.hypot(a - tip.x, b - (tip.z - 4.4)); p.setY(m, 0.008 * Math.sin(a * 4 + t * 2) * Math.cos(b * 5 - t) + (x ? 0.035 * Math.sin(d * 13 - t * 10) * Math.exp(-d * 1.3) * (1 - ss(0, 0.2, k)) : 0)); } p.needsUpdate = true; this.pond.geometry.computeVertexNormals(); this.pond.position.z = 4.4; }
    // chorro
    const o = new THREE.Object3D(); for (let m = 0; m < 420; m++) { let sc = 0; if (i === 4 && k > 0.9) { const life = 1.25, a = (t * 1.0 + rnd('l' + m) * life) % life, v = tg.clone().multiplyScalar(rnd('v' + m, 3.4, 4.6)).add(V(rnd('p' + m, -1, 1), rnd('q' + m, -0.3, 0.5), rnd('r' + m, -0.8, 0.8))); o.position.copy(tip).addScaledVector(v, a).add(V(0, -4.9 * a * a, 0)); sc = rnd('s' + m, 0.012, 0.034) * ss(0.9, 1, k); } o.scale.setScalar(sc); o.updateMatrix(); this.drops.setMatrixAt(m, o.matrix); } this.drops.instanceMatrix.needsUpdate = true;
    const e = ss(0, 1, u); c.fov = 40;
    if (i === 0) { c.position.set(mix(1.3, 3.0, e), mix(0.75, 1.5, e), mix(8.6, 8.3, e)); c.lookAt(0, mix(1.75, 2.05, e), 1.2); }
    else if (i === 2) { c.position.set(tip.x + mix(1.5, 1.15, e), tip.y + mix(1.15, 0.85, e), tip.z + mix(2.7, 2.1, e)); c.lookAt(tip.x, tip.y + 0.12, tip.z - 0.05); }
    else if (i === 3) { const a = mix(1.25, 0.95, e); c.position.set(Math.sin(a) * 5.6, mix(1.35, 1.7, e), 2.3 + Math.cos(a) * 5.6); c.lookAt(0, 1.35, 2.2); }
    else { c.position.set(mix(-2.6, -1.2, e), mix(1.2, 1.7, e), mix(9.4, 10, e)); c.lookAt(0, 2.25, 1.2); }
    c.updateProjectionMatrix(); this.comp.render();
  }
}

import * as THREE from 'three';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
import {random} from 'remotion';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const rnd = (s: string | number, a = 0, b = 1) => a + random(s) * (b - a);
const mix = THREE.MathUtils.lerp;
export const ss = (a: number, b: number, x: number) => THREE.MathUtils.smoothstep(x, a, b);
const noise = (x: number, y: number, z: number) =>
  Math.sin(x * 2.1 + y * 1.3) * Math.sin(y * 2.7 - z * 1.1) * 0.5 + Math.sin(z * 3.3 + x * 1.7) * Math.sin(x * 4.1 - y * 2.2) * 0.3 + Math.sin(x * 9 + z * 7) * Math.sin(y * 8.3) * 0.12;

const spots = (seed: string, base: string, cols: string[], n: number, r0: number, r1: number) => {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d')!;
  g.fillStyle = base;
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < n; i++) {
    const x = rnd(seed + 'x' + i, 0, 512), y = rnd(seed + 'y' + i, 0, 512), r = rnd(seed + 'r' + i, r0, r1);
    const col = cols[Math.floor(rnd(seed + 'c' + i, 0, cols.length))];
    for (const ox of [-512, 0, 512]) for (const oy of [-512, 0, 512]) {
      if (x + ox < -r || x + ox > 512 + r || y + oy < -r || y + oy > 512 + r) continue;
      const q = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r);
      q.addColorStop(0, col + 'cc');
      q.addColorStop(1, col + '00');
      g.fillStyle = q;
      g.fillRect(x + ox - r, y + oy - r, 2 * r, 2 * r);
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
};
const glowTex = () => {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!;
  const q = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  q.addColorStop(0, '#fff'); q.addColorStop(0.35, '#ffffff66'); q.addColorStop(1, '#ffffff00');
  g.fillStyle = q; g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
};

/** Tapered tube whose vertices are rewritten every frame. */
class Tube {
  geo = new THREE.BufferGeometry();
  pos: Float32Array; nor: Float32Array;
  constructor(public n: number, public m: number, rep = 6) {
    this.pos = new Float32Array(n * (m + 1) * 3);
    this.nor = new Float32Array(n * (m + 1) * 3);
    const uv = new Float32Array(n * (m + 1) * 2), idx: number[] = [];
    for (let i = 0; i < n; i++) for (let j = 0; j <= m; j++) {
      uv[(i * (m + 1) + j) * 2] = j / m; uv[(i * (m + 1) + j) * 2 + 1] = (i / n) * rep;
      if (i < n - 1 && j < m) { const a = i * (m + 1) + j, b = a + m + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    }
    this.geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    this.geo.setAttribute('normal', new THREE.BufferAttribute(this.nor, 3));
    this.geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    this.geo.setIndex(idx);
  }
  set(p: THREE.Vector3[], r: (s: number) => number) {
    const {n, m} = this, T = V(), N = V(1, 0.01, 0.02), B = V(), d = V();
    for (let i = 0; i < n; i++) {
      T.subVectors(p[Math.min(i + 1, n - 1)], p[Math.max(i - 1, 0)]).normalize();
      N.addScaledVector(T, -N.dot(T)).normalize(); B.crossVectors(T, N);
      const R = r(i / (n - 1));
      for (let j = 0; j <= m; j++) {
        const a = (j / m) * Math.PI * 2, k = (i * (m + 1) + j) * 3;
        d.copy(N).multiplyScalar(Math.cos(a)).addScaledVector(B, Math.sin(a));
        this.nor[k] = d.x; this.nor[k + 1] = d.y; this.nor[k + 2] = d.z;
        this.pos[k] = p[i].x + d.x * R; this.pos[k + 1] = p[i].y + d.y * R; this.pos[k + 2] = p[i].z + d.z * R;
      }
    }
    this.geo.attributes.position.needsUpdate = true; this.geo.attributes.normal.needsUpdate = true;
  }
}
const lumpy = (g: THREE.BufferGeometry, f: (v: THREE.Vector3) => void) => {
  const p = g.attributes.position, v = V();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); f(v); p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals();
  return g;
};

const SEG = 70;
const armPath = (i: number, t: number) => {
  const phi0 = ((i + 0.5) / 8) * Math.PI * 2, out: THREE.Vector3[] = [];
  const p = V(Math.cos(phi0) * 0.5, -0.72, Math.sin(phi0) * 0.45);
  const len = 4.3 / SEG;
  for (let n = 0; n < SEG; n++) {
    out.push(p.clone());
    const s = n / SEG;
    const th = 0.95 - 0.5 * s + 0.75 * s * Math.sin(t * 1.5 - s * 4.5 + i * 0.9) + Math.max(0, s - 0.62) * 9 * (0.6 + 0.4 * Math.sin(t * 0.7 + i * 2));
    const ph = phi0 + 0.9 * s * Math.sin(t * 1.0 - s * 3 + i * 2.1);
    p.add(V(Math.cos(ph) * Math.sin(th), -Math.cos(th), Math.sin(ph) * Math.sin(th)).multiplyScalar(len));
  }
  return out;
};
const armR = (s: number) => 0.27 * Math.pow(1 - s, 0.85) + 0.012;

class Octopus {
  g = new THREE.Group();
  tubes: Tube[] = []; suckers: THREE.InstancedMesh; nodes: THREE.InstancedMesh; body: THREE.Mesh;
  skin: THREE.MeshPhysicalMaterial; eyes: THREE.Group[] = [];
  constructor() {
    const map = spots('skin', '#a8432a', ['#e0774a', '#6d1f1d', '#f0a070', '#4d1420', '#c9532f'], 900, 4, 26);
    const bump = spots('bump', '#777777', ['#ffffff', '#222222'], 1600, 2, 9);
    this.skin = new THREE.MeshPhysicalMaterial({map, bumpMap: bump, bumpScale: 2.2, roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.35, sheen: 0.6, sheenColor: new THREE.Color('#ff8a66'), emissive: '#000000'});
    const bg = lumpy(new THREE.SphereGeometry(1, 96, 72), (v) => {
      const y = v.y;
      const w = y > -0.25 ? 1 : mix(1, 1.35, ss(-0.25, -0.9, y));
      const neck = 1 - 0.2 * Math.exp(-Math.pow((y + 0.32) / 0.2, 2));
      const k = 0.03 * noise(v.x * 2.2, v.y * 2.2, v.z * 2.2);
      const up = Math.max(0, y);
      v.set(v.x * w * neck * (0.92 + 0.12 * up) * (1 + k), y * (1 + up * 0.75) * (1 + k), v.z * w * neck * 0.95 * (1 + k) - up * up * 0.55);
    });
    this.body = new THREE.Mesh(bg, this.skin);
    this.g.add(this.body);
    for (let i = 0; i < 8; i++) { const t = new Tube(SEG, 18); this.tubes.push(t); const m = new THREE.Mesh(t.geo, this.skin); m.frustumCulled = false; this.g.add(m); }
    this.suckers = new THREE.InstancedMesh(new THREE.TorusGeometry(1, 0.42, 8, 14), new THREE.MeshStandardMaterial({color: '#f3b99c', roughness: 0.5}), 8 * 60);
    this.nodes = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 8), new THREE.MeshBasicMaterial({blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, depthTest: false}), 8 * SEG);
    this.suckers.frustumCulled = this.nodes.frustumCulled = false;
    this.g.add(this.suckers, this.nodes);
    for (const s of [-1, 1]) {
      const e = new THREE.Group();
      e.add(new THREE.Mesh(new THREE.SphereGeometry(0.3, 32, 24), this.skin));
      const iris = new THREE.Mesh(new THREE.SphereGeometry(0.235, 32, 24), new THREE.MeshPhysicalMaterial({color: '#e9a92a', emissive: '#5a3000', roughness: 0.15, clearcoat: 1}));
      iris.position.z = 0.115;
      const pup = new THREE.Mesh(new THREE.SphereGeometry(0.15, 32, 16), new THREE.MeshPhysicalMaterial({color: '#050308', roughness: 0.05, clearcoat: 1}));
      pup.scale.set(1.0, 0.38, 0.5); pup.position.z = 0.3;
      const glint = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 10), new THREE.MeshBasicMaterial({color: '#ffffff'}));
      glint.position.set(0.07, 0.09, 0.36);
      e.add(iris, pup, glint);
      e.position.set(s * 0.62, -0.12, 0.68); e.rotation.y = s * 0.5;
      this.eyes.push(e); this.g.add(e);
    }
  }
  update(t: number, neural: number) {
    const b = 1 + 0.035 * Math.sin(t * 2.2);
    this.body.scale.set(b, 1 / Math.sqrt(b), b);
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), T = V(), inn = V(), c = new THREE.Color();
    for (let i = 0; i < 8; i++) {
      const p = armPath(i, t);
      this.tubes[i].set(p, armR);
      for (let k = 0; k < 60; k++) {
        const n = 4 + Math.floor(k / 2) * 2, s = n / SEG, r = armR(s);
        T.subVectors(p[Math.min(n + 1, SEG - 1)], p[n - 1]).normalize();
        inn.set(-p[n].x, -0.9, -p[n].z); inn.addScaledVector(T, -inn.dot(T)).normalize();
        const side = V().crossVectors(T, inn).multiplyScalar((k % 2 ? 1 : -1) * r * 0.38);
        Q.setFromUnitVectors(V(0, 0, 1), inn);
        M.compose(p[n].clone().addScaledVector(inn, r * 0.93).add(side), Q, V(1, 1, 1).multiplyScalar(r * 0.27));
        this.suckers.setMatrixAt(i * 60 + k, M);
      }
      for (let n = 0; n < SEG; n++) {
        const s = n / SEG, on = ss(s, s + 0.12, neural * 1.15);
        const w = Math.pow(0.5 + 0.5 * Math.sin(t * 9 - n * 0.42 + i * 1.7), 6);
        const j = armR(s) * 0.55;
        M.compose(p[n].clone().add(V(rnd(`a${i}${n}`, -j, j), rnd(`b${i}${n}`, -j, j), rnd(`c${i}${n}`, -j, j))), Q.identity(), V(1, 1, 1).multiplyScalar(on * (0.009 + 0.02 * w)));
        this.nodes.setMatrixAt(i * SEG + n, M);
        this.nodes.setColorAt(i * SEG + n, c.setRGB(0.03 + w * 0.3, 0.3 + w * 0.65, 0.65 + w * 0.8));
      }
    }
    this.suckers.instanceMatrix.needsUpdate = this.nodes.instanceMatrix.needsUpdate = true;
    if (this.nodes.instanceColor) this.nodes.instanceColor.needsUpdate = true;
    this.nodes.visible = neural > 0;
  }
}

const points = (seed: string, n: number, box: number[], size: number, color: string, tex: THREE.Texture) => {
  const a = new Float32Array(n * 3);
  for (let i = 0; i < n * 3; i++) a[i] = rnd(seed + i, -box[i % 3], box[i % 3]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a, 3));
  return new THREE.Points(g, new THREE.PointsMaterial({size, color, map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.7}));
};

export class World {
  r: THREE.WebGLRenderer; comp: EffectComposer; rp: RenderPass; bloom: UnrealBloomPass;
  cam = new THREE.PerspectiveCamera(42, 9 / 16, 0.05, 80);
  sea = new THREE.Scene(); inn = new THREE.Scene(); ves = new THREE.Scene();
  octo = new Octopus(); rays: THREE.Mesh[] = []; snow: THREE.Points;
  key: THREE.DirectionalLight; hemi: THREE.HemisphereLight; rim: THREE.PointLight;
  hearts: THREE.Mesh[] = []; flows: {c: THREE.CatmullRomCurve3; n: number; off: number}[] = []; blood: THREE.InstancedMesh; gills: THREE.Group[] = []; motes: THREE.Points;
  mol: THREE.Group[] = []; tunnel: THREE.Mesh; tunTex: THREE.Texture; vl: THREE.PointLight;
  constructor(canvas: HTMLCanvasElement, w: number, h: number) {
    this.r = new THREE.WebGLRenderer({canvas, antialias: true, preserveDrawingBuffer: true});
    this.r.setPixelRatio(1); this.r.setSize(w, h, false);
    this.r.toneMapping = THREE.ACESFilmicToneMapping;
    this.rp = new RenderPass(this.sea, this.cam);
    this.bloom = new UnrealBloomPass(new THREE.Vector2(w / 2, h / 2), 0.5, 0.6, 0.75);
    this.comp = new EffectComposer(this.r); this.comp.setSize(w, h);
    this.comp.addPass(this.rp); this.comp.addPass(this.bloom); this.comp.addPass(new OutputPass());
    const glow = glowTex();
    // --- ocean
    this.hemi = new THREE.HemisphereLight('#5cc8ff', '#0a2030', 1.5);
    this.key = new THREE.DirectionalLight('#fff0d8', 3.4); this.key.position.set(3, 7, 6);
    this.rim = new THREE.PointLight('#2ad4ff', 60); this.rim.position.set(-4, 2, -4);
    this.sea.add(this.hemi, this.key, this.rim, this.octo.g);
    const floor = new THREE.PlaneGeometry(50, 40, 120, 100); floor.rotateX(-Math.PI / 2);
    lumpy(floor, (v) => { v.y = -5.3 + 0.9 * noise(v.x * 0.25, 1, v.z * 0.25) + 0.12 * noise(v.x * 1.7, 2, v.z * 1.7); });
    this.sea.add(new THREE.Mesh(floor, new THREE.MeshStandardMaterial({color: '#7d8f7a', roughness: 1})));
    for (let i = 0; i < 16; i++) {
      const rock = new THREE.Mesh(lumpy(new THREE.SphereGeometry(1, 48, 36), (v) => v.multiplyScalar(1 + 0.35 * noise(v.x * 1.4 + i, v.y * 1.4, v.z * 1.4))), new THREE.MeshStandardMaterial({color: ['#4b5a5c', '#6b4a55', '#3f5a50'][i % 3], roughness: 0.95}));
      const a = rnd('ra' + i, 0, 6.28), d = rnd('rd' + i, 5, 13);
      rock.position.set(Math.cos(a) * d, -5.2, Math.sin(a) * d - 3); rock.scale.setScalar(rnd('rs' + i, 0.5, 2.0)); if (rock.position.z > 2) rock.position.z -= 12;
      this.sea.add(rock);
    }
    const rc = document.createElement('canvas'); rc.width = 128; rc.height = 256;
    const g2 = rc.getContext('2d')!;
    for (let x = 0; x < 128; x++) { const e = Math.pow(Math.sin((x / 127) * Math.PI), 2); const q = g2.createLinearGradient(0, 0, 0, 256); q.addColorStop(0, `rgba(255,255,255,${e})`); q.addColorStop(1, 'rgba(255,255,255,0)'); g2.fillStyle = q; g2.fillRect(x, 0, 1, 256); }
    const rayT = new THREE.CanvasTexture(rc);
    for (let i = 0; i < 9; i++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(rnd('w' + i, 0.7, 2.2), 17), new THREE.MeshBasicMaterial({map: rayT, color: '#7fdcff', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false}));
      m.position.set(-6 + i * 1.6, 2, rnd('z' + i, -8, -2)); this.rays.push(m); this.sea.add(m);
    }
    this.snow = points('snow', 700, [8, 8, 8], 0.06, '#bfefff', glow); this.sea.add(this.snow);
    // --- inside the body
    this.inn.background = new THREE.Color('#12030c'); this.inn.fog = new THREE.FogExp2('#1c0512', 0.06);
    const flesh = spots('flesh', '#5c1226', ['#a32744', '#30060f', '#c9506a', '#1f0410'], 420, 12, 60); flesh.repeat.set(5, 4);
    const wall = new THREE.Mesh(lumpy(new THREE.SphereGeometry(9, 120, 90), (v) => v.multiplyScalar(1 + 0.09 * Math.sin(v.y * 3 + 1.4 * noise(v.x * 0.4, v.y * 0.3, v.z * 0.4)) + 0.05 * noise(v.x, v.y, v.z))), new THREE.MeshPhysicalMaterial({map: flesh, bumpMap: flesh, bumpScale: 5, side: THREE.BackSide, roughness: 0.38, clearcoat: 0.7}));
    const l1 = new THREE.PointLight('#ff9a8a', 130); l1.position.set(3, 4, 5);
    const l2 = new THREE.PointLight('#3aa0ff', 90); l2.position.set(-4, -2, 2);
    this.inn.add(wall, l1, l2, new THREE.AmbientLight('#ff8899', 0.5));
    const org = new THREE.Group(); org.scale.x = 0.78; this.inn.add(org);
    const muscle = spots('mus', '#8d2140', ['#d4567a', '#5a0f2c', '#e88aa0', '#6a83d8'], 500, 5, 26);
    const hp = [V(-1.55, 0.2, 0.2), V(1.55, 0.2, 0.2), V(0, -1.35, 0.5)];
    hp.forEach((p, i) => {
      const h = new THREE.Mesh(lumpy(new THREE.SphereGeometry(1, 80, 60), (v) => { const y = v.y; const k = (0.78 + 0.28 * y) * (1 + 0.1 * noise(v.x * 1.8 + i, y * 1.8, v.z * 1.8)); v.set(v.x * k * 1.05 + 0.12 * y * y, y * 1.12, v.z * k * 0.9); }), new THREE.MeshPhysicalMaterial({map: muscle, bumpMap: muscle, bumpScale: 3, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.2, emissive: '#30050f'}));
      h.position.copy(p); this.hearts.push(h); org.add(h);
    });
    const vm = new THREE.MeshPhysicalMaterial({color: '#3f7fe0', transparent: true, opacity: 0.45, roughness: 0.15, clearcoat: 1, depthWrite: false, emissive: '#06245c'});
    const vessel = (pts: THREE.Vector3[], r: number, n: number) => {
      const c = new THREE.CatmullRomCurve3(pts), t = new Tube(60, 14); t.set(c.getSpacedPoints(59), (s) => r * (1 + 0.1 * Math.sin(s * 14)));
      org.add(new THREE.Mesh(t.geo, vm)); this.flows.push({c, n, off: this.flows.reduce((a, f) => a + f.n, 0)});
    };
    for (const s of [-1, 1]) {
      vessel([V(s * 1.5, 1.0, 0.2), V(s * 1.9, 1.9, -0.1), V(s * 2.6, 2.5, -0.6), V(s * 3.1, 1.2, -0.8), V(s * 2.9, -0.6, -0.5)], 0.17, 46);
      vessel([V(s * 2.9, -0.6, -0.5), V(s * 2.2, -1.6, 0), V(s * 1.3, -1.6, 0.3), V(s * 0.6, -1.3, 0.5)], 0.17, 34);
      vessel([V(s * 0.3, -2.0, 0.6), V(s * 0.9, -3.0, 0.8), V(s * 2.2, -3.6, 0.6), V(s * 4.5, -4.6, 0)], 0.15, 34);
      const gl = new THREE.Group();
      for (let i = 0; i < 26; i++) {
        const t = new Tube(16, 7), y = 1.9 - i * 0.12, L = 0.95 * Math.sin(((i + 2) / 29) * Math.PI) + 0.15;
        t.set(new Array(16).fill(0).map((_, n) => V(s * (3.0 + (n / 15) * L), y - 0.28 * Math.pow(n / 15, 2), -0.6 + 0.35 * Math.sin((n / 15) * 2 + i))), (q) => 0.055 * (1 - q * 0.8));
        gl.add(new THREE.Mesh(t.geo, new THREE.MeshPhysicalMaterial({color: '#f08ba6', emissive: '#431024', roughness: 0.3, clearcoat: 1})));
      }
      this.gills.push(gl); org.add(gl);
    }
    vessel([V(0, -0.5, 0.5), V(0.1, 0.8, 0.1), V(-0.1, 2.4, -0.4), V(0.1, 5, -1)], 0.2, 50);
    this.blood = new THREE.InstancedMesh(new THREE.SphereGeometry(0.042, 10, 10), new THREE.MeshBasicMaterial({color: new THREE.Color(0.1, 0.5, 1.5)}), this.flows.reduce((a, f) => a + f.n, 0));
    this.blood.frustumCulled = false; this.motes = points('mo', 260, [5, 6, 4], 0.05, '#ff9fb0', glow); org.add(this.blood); this.inn.add(this.motes);
    // --- blood vessel tunnel
    this.ves.background = new THREE.Color('#020a24'); this.ves.fog = new THREE.FogExp2('#06205a', 0.075);
    this.tunTex = spots('tun', '#16408f', ['#3f86ea', '#0a1f58', '#62b4ff', '#081640'], 420, 10, 50); this.tunTex.repeat.set(4, 10);
    const tg = new THREE.CylinderGeometry(2.7, 2.7, 60, 72, 260, true); tg.rotateX(Math.PI / 2);
    lumpy(tg, (v) => { const k = 1 + 0.07 * Math.sin(v.z * 2.1) + 0.06 * noise(v.x, v.y, v.z * 0.7); v.x = v.x * k; v.y = v.y * k; });
    this.tunnel = new THREE.Mesh(tg, new THREE.MeshPhysicalMaterial({map: this.tunTex, bumpMap: this.tunTex, bumpScale: 4, side: THREE.BackSide, roughness: 0.3, clearcoat: 0.8}));
    this.vl = new THREE.PointLight('#a8dcff', 11); this.ves.add(this.tunnel, this.vl, new THREE.AmbientLight('#5a9cff', 0.9));
    const cu = new THREE.MeshStandardMaterial({color: '#ff9a55', metalness: 1, roughness: 0.25, emissive: '#7a2c08'});
    const pr = new THREE.MeshPhysicalMaterial({color: '#4aa8ff', roughness: 0.25, clearcoat: 1, emissive: '#0a3a90'});
    const ox = new THREE.MeshBasicMaterial({color: new THREE.Color(1.6, 2.2, 2.6)});
    const sph = new THREE.SphereGeometry(1, 20, 16);
    for (let i = 0; i < 46; i++) {
      const m = new THREE.Group();
      for (let k = 0; k < 10; k++) { const a = (k / 10) * 6.283, b = new THREE.Mesh(sph, pr); b.position.set(Math.cos(a) * 0.3, Math.sin(a) * 0.3, 0.1 * Math.sin(a * 3)); b.scale.setScalar(0.125); m.add(b); }
      for (const s of [-1, 1]) { const c = new THREE.Mesh(sph, cu); c.position.x = s * 0.1; c.scale.setScalar(0.105); m.add(c); const o = new THREE.Mesh(sph, ox); o.position.y = s * 0.09; o.scale.setScalar(0.04); m.add(o); }
      this.mol.push(m); this.ves.add(m);
    }
  }
  shot(scene: number, u: number, t: number) {
    const c = this.cam, look = V(); c.fov = 42; c.up.set(0, 1, 0);
    this.bloom.strength = 0.45;
    if (scene === 0 || scene === 3 || scene === 4) {
      this.rp.scene = this.sea;
      const dark = scene === 3 ? 1 : 0;
      const col = new THREE.Color(dark ? '#020818' : '#0a4a6e');
      this.sea.background = col; this.sea.fog = new THREE.FogExp2(col, dark ? 0.05 : 0.062);
      this.hemi.intensity = dark ? 0.35 : 1.5; this.key.intensity = dark ? 0.5 : 3.4; this.rim.intensity = dark ? 110 : 60;
      this.rays.forEach((r, i) => { (r.material as THREE.MeshBasicMaterial).opacity = dark ? 0.03 : 0.2 + 0.1 * Math.sin(t * 0.8 + i * 2); r.rotation.z = 0.28 + 0.03 * Math.sin(t * 0.4 + i); });
      this.snow.position.set(Math.sin(t * 0.2) * 0.4, ((t * 0.18) % 1), 0);
      this.octo.update(t, scene === 3 ? ss(0.22, 0.72, u) : 0);
      const o = this.octo.g; o.position.set(0, 0.1 + 0.16 * Math.sin(t * 1.1), 0); o.rotation.set(0.05 * Math.sin(t * 0.7), 0.12 * Math.sin(t * 0.5), 0.06 * Math.sin(t * 0.9));
      if (scene === 0) {
        const z = u < 0.86 ? mix(11.5, 6.2, ss(0, 0.8, u)) : mix(6.2, 1.15, Math.pow((u - 0.86) / 0.14, 2));
        const a = mix(-0.55, 0.12, ss(0, 0.9, u));
        c.position.set(Math.sin(a) * z, mix(-1.8, 0.3, ss(0, 0.9, u)), Math.cos(a) * z); look.set(0, mix(-0.9, 0.35, ss(0.3, 0.9, u)), 0);
      } else if (scene === 3) {
        const a = mix(0.9, -0.75, u), z = mix(3.0, 9.2, ss(0.05, 0.75, u));
        c.position.set(Math.sin(a) * z, mix(-3.2, -0.6, ss(0, 0.8, u)), Math.cos(a) * z); look.set(0, mix(-2.0, -0.95, ss(0.1, 0.8, u)), 0); this.bloom.strength = 0.5;
      } else {
        const z = mix(3.2, 11.5, ss(0, 0.95, u)), a = mix(0.35, -0.55, ss(0, 1, u));
        c.position.set(Math.sin(a) * z, mix(0.1, -1.8, ss(0, 1, u)), Math.cos(a) * z); look.set(0, mix(-0.1, -0.9, ss(0, 1, u)), 0);
      }
    } else if (scene === 1) {
      this.rp.scene = this.inn; c.fov = mix(60, 46, ss(0.55, 0.72, u));
      const beat = (ph: number) => { const q = ((t * 1.25 + ph) % 1); return Math.exp(-q * 9) + 0.6 * Math.exp(-Math.pow((q - 0.25) * 14, 2)); };
      const f3 = ss(0.62, 0.72, u), f12 = ss(0.2, 0.28, u) * (1 - f3);
      this.hearts.forEach((h, i) => { const b = beat(i === 2 ? 0.4 : 0), base = i === 2 ? 1.0 : 0.72; h.scale.set(base * (1 - 0.1 * b), base * (1 + 0.05 * b), base * (1 - 0.1 * b)); h.rotation.y = 0.25 * Math.sin(t * 0.4 + i);
        (h.material as THREE.MeshPhysicalMaterial).emissive.setRGB(0.05 + 0.45 * (i === 2 ? f3 : f12) * (0.35 + b), 0.01, 0.06 + 0.12 * (i === 2 ? f3 : f12) * b); });
      this.gills.forEach((g, i) => { g.rotation.z = 0.03 * Math.sin(t * 2 + i); });
      const M = new THREE.Matrix4(), p = V();
      this.flows.forEach((f) => { for (let i = 0; i < f.n; i++) { f.c.getPoint((i / f.n + t * 0.16 + 0.03 * Math.sin(t * 7.85)) % 1, p); const k = 0.8 + 0.5 * random('b' + i); M.makeScale(k, k, k); M.setPosition(p.x + rnd('p' + i, -0.07, 0.07), p.y + rnd('q' + i, -0.07, 0.07), p.z + rnd('o' + i, -0.07, 0.07)); this.blood.setMatrixAt(f.off + i, M); } });
      this.blood.instanceMatrix.needsUpdate = true; this.motes.rotation.y = t * 0.05;
      const k = ss(0.55, 0.72, u), en = ss(0, 0.2, u), ex = Math.pow(ss(0.9, 1, u), 2);
      const z = mix(mix(1.8, 8.2, en), 5.0, k) - ex * 3.8;
      c.position.set(mix(0.9 * Math.sin((u - 0.35) * 3.2), 0.3, k), mix(0.9, -0.9, k), z + 0.5); look.set(0, mix(0.3, -1.25, k), 0);
    } else {
      this.rp.scene = this.ves; c.fov = 58;
      const sp = 3.4; this.tunTex.offset.y = -t * 0.12;
      this.mol.forEach((m, i) => { const z = -26 + ((rnd('mz' + i, 0, 28) + t * sp * rnd('ms' + i, 0.7, 1.3)) % 28), a = rnd('ma' + i, 0, 6.28) + t * 0.12, r = rnd('mr' + i, 0.75, 1.95); m.position.set(Math.cos(a) * r, Math.sin(a) * r, z); m.rotation.set(t * rnd('m1' + i, -1, 1), t * rnd('m2' + i, -1, 1), t); m.scale.setScalar(rnd('mk' + i, 0.7, 1.35)); });
      c.position.set(0.35 * Math.sin(t * 0.9), 0.3 * Math.cos(t * 0.7), 3); c.up.set(Math.sin(0.25 * Math.sin(t * 0.5)), 1, 0); look.set(0.5 * Math.sin(t * 0.6), 0, -6); this.vl.position.set(0, 0.2, -3);
    }
    c.updateProjectionMatrix(); c.lookAt(look);
    this.comp.render();
  }
}

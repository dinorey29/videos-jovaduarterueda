import React, {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {AbsoluteFill, Audio, cancelRender, Composition, continueRender, delayRender, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import data from './mar.json';
import {Place, Shot, ss, WorldMar} from './worldMar';

const W = 810, H = 1440;
export const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const CSS = [600, 900].map((w) => `@font-face{font-family:PoppinsLocal;font-weight:${w};font-display:block;src:url(${staticFile(`poppins-${w}.woff2`)}) format('woff2')}`).join('');
export const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\d]/gu, '');
const at = (i: number, w: string) => data.scenes[i].words.find((x) => norm(x.t).startsWith(w))?.s ?? 0;
const KEY = new Set('mitad irse mar cinco países agua bahamas ochenta metro kiribati dos fiyi comida marshall cuarenta inundado maldivas ocho artificial tuvalu nasa 2050 marea 280 australia desapareciera seguirme'.split(' '));
const P: Record<number, {n: number; name: string; code: Place; prev: Place; cut: string}> = {
  2: {n: 5, name: 'BAHAMAS', code: 'bs', prev: 'pac', cut: 'el'}, 3: {n: 4, name: 'KIRIBATI', code: 'ki', prev: 'bs', cut: 'su'},
  4: {n: 3, name: 'ISLAS MARSHALL', code: 'mh', prev: 'ki', cut: 'si'}, 5: {n: 2, name: 'MALDIVAS', code: 'mv', prev: 'mh', cut: 'ocho'},
  6: {n: 1, name: 'TUVALU', code: 'tv', prev: 'mv', cut: 'según'},
};
const cutOf = (i: number) => Math.max(24, at(i, P[i].cut));

const shotFor = (i: number, f: number, D: number): Shot => {
  const r = (a: number, b: number) => interpolate(f, [a, b], [0, 1], cl);
  if (i === 0) return {set: 'hook', u: f / D, level: 0.02 + 0.2 * r(D * 0.3, D)};
  if (i === 1) return {set: 'globe', from: 'mv', to: 'pac', k: f / D, near: 3.6, pins: 1 + Math.floor((f - 14) / 9)};
  if (i === 7) return {set: 'globe', from: 'tv', to: 'pac', k: r(0, D), near: 3.5, pins: 5};
  const c = cutOf(i), p = P[i];
  if (f < c) return {set: 'globe', from: p.prev, to: p.code, k: r(0, Math.min(c * 0.8, 26)), near: 2.05};
  const u = (f - c) / (D - c);
  if (i === 2) return {set: 'round', u, level: 0};
  if (i === 3) { const k = at(3, 'en'); return f < k ? {set: 'round', u: (f - c) / (k - c), level: 0.02} : {set: 'globe', from: 'ki', to: 'fj', k: r(k, D - 20), near: 1.9, arc: ['ki', 'fj', r(k + 6, D - 28)]}; }
  if (i === 4) return {set: 'city', u, level: -0.05 + 0.62 * ss(0.1, 0.62, u), flood: r(at(4, 'cuarenta'), at(4, 'cuarenta') + 34)};
  if (i === 5) return {set: 'islets', u, level: 0.02 + 0.36 * r(c + 12, at(5, 'su')), rise: r(at(5, 'construir') - 8, D - 14)};
  const a = at(6, 'australia');
  return f < a ? {set: 'strip', u: (f - c) / (a - c), level: 0.02 + 0.42 * r(at(6, '2050') - 6, a - 6)} : {set: 'globe', from: 'tv', to: 'au', k: r(a, D - 40) * 0.6, near: 2.35, arc: ['tv', 'au', r(a + 8, a + 60)]};
};

const Captions: React.FC<{i: number; f: number}> = ({i, f}) => {
  const groups: {t: string; s: number}[][] = [[]];
  data.scenes[i].words.forEach((w) => { const g = groups[groups.length - 1]; g.push(w); if (g.length === 5 || /[.,:…!?]$/.test(w.t)) groups.push([]); });
  const g = groups.filter((x) => x.length && x[0].s <= f + 1).pop();
  if (!g) return null;
  return <div style={{position: 'absolute', top: 270, left: 90, right: 90, textAlign: 'center', fontSize: 70, lineHeight: 1.22, textShadow: '0 4px 24px #000c, 0 0 8px #000b'}}>
    {g.map((w, k) => { const p = interpolate(f - w.s, [-1, 5], [0, 1], cl), key = KEY.has(norm(w.t)); return <span key={k} style={{display: 'inline-block', marginRight: 18, opacity: p, translate: `0 ${(1 - p) * 26}px`, filter: `blur(${(1 - p) * 10}px)`, fontWeight: key ? 900 : 600, color: key ? '#ffd84d' : '#fff'}}>{w.t}</span>; })}
  </div>;
};
export const Pop: React.FC<{f: number; a: number; b: number; style?: React.CSSProperties; children: React.ReactNode}> = ({f, a, b, style, children}) => {
  const p = interpolate(f, [a, a + 8], [0, 1], cl) * interpolate(f, [b - 7, b], [1, 0], cl);
  return p <= 0 ? null : <div style={{position: 'absolute', left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: p, scale: String(0.85 + 0.15 * p), ...style}}>{children}</div>;
};
export const box: React.CSSProperties = {background: '#07142be6', border: '2px solid #ffffff40', borderRadius: 28, padding: '20px 40px', textAlign: 'center'};
export const Stat: React.FC<{big: string; small: string; src?: string; col?: string}> = ({big, small, src, col = '#7fe3ff'}) => <div style={{...box, maxWidth: 800}}>
  <div style={{fontSize: 120, fontWeight: 900, lineHeight: 1.05, color: col}}>{big}</div><div style={{fontSize: 40, fontWeight: 600, lineHeight: 1.2}}>{small}</div>
  {src ? <div style={{fontSize: 27, opacity: 0.75, marginTop: 12}}>Fuente: {src}</div> : null}</div>;
const Overlay: React.FC<{i: number; f: number; D: number}> = ({i, f, D}) => {
  const y = {top: 1230};
  const n = (a: number, len: number, to: number) => Math.round(interpolate(f, [a, a + len], [0, to], cl));
  if (i === 7) {
    const a = at(7, 'recuerda'), tap = a + 26, on = f >= tap, pr = interpolate(f, [tap - 5, tap, tap + 6], [1, 0.88, 1], cl);
    return <Pop f={f} a={a} b={9999} style={y}><div style={{...box, width: 660}}><div style={{fontSize: 46, fontWeight: 900}}>@jovaduarterueda</div><div style={{fontSize: 36, fontWeight: 600, margin: '6px 0 22px'}}>Datos curiosos del mundo</div><div style={{scale: String(pr), background: on ? '#ffffff2e' : '#1d9bf0', borderRadius: 22, padding: '18px 0', fontSize: 50, fontWeight: 900}}>{on ? 'Siguiendo ✓' : 'Seguir'}</div></div></Pop>;
  }
  if (!P[i]) return null;
  const c = cutOf(i), p = P[i];
  const title = <Pop f={f} a={0} b={c + 1} style={{top: 420}}><div style={{fontSize: 230, fontWeight: 900, lineHeight: 0.95, color: '#ffd84d', textShadow: '0 0 50px #ffb30099, 0 8px 30px #000'}}>{p.n}</div></Pop>;
  const flag = <Pop f={f} a={8} b={c + 1} style={{top: 1130}}><Img src={staticFile(`flags/${p.code}.svg`)} style={{width: 300, borderRadius: 18, boxShadow: '0 14px 50px #000c'}} /><div style={{fontSize: 84, fontWeight: 900, marginTop: 20, textShadow: '0 4px 24px #000'}}>{p.name}</div></Pop>;
  let s: React.ReactNode = null;
  if (i === 2) { const a = at(2, 'ochenta'); s = <Pop f={f} a={a} b={D} style={y}><Stat big={`${n(a, 20, 80)} %`} small="de su tierra, a menos de 1,5 m sobre el mar" src="Gobierno de Bahamas, ONU" /></Pop>; }
  if (i === 3) { const a = at(3, 'dos'), k = at(3, 'en'); s = <><Pop f={f} a={a - 6} b={k} style={y}><Stat big="≈ 2 m" small="de altura media" src="WorldAtlas" /></Pop><Pop f={f} a={k + 4} b={D} style={y}><Stat big="2014" small="Compró unos 22 km² en Fiyi" src="RNZ" col="#ffd84d" /></Pop></>; }
  if (i === 4) { const a = at(4, 'cuarenta'), m = at(4, 'un'); s = <><Pop f={f} a={m} b={a - 2} style={y}><Stat big="+ 1 m" small="de nivel del mar" /></Pop><Pop f={f} a={a} b={D} style={y}><Stat big={`${n(a, 24, 40)} %`} small="de los edificios de Majuro, en riesgo" src="Banco Mundial, 2021" col="#ff7a6b" /></Pop></>; }
  if (i === 5) { const q = at(5, 'su'), a = at(5, 'una'); s = <><Pop f={f} a={c + 4} b={q} style={y}><Stat big="8 de 10" small="islas, a menos de 1 m sobre el mar" src="National Geographic" /></Pop><Pop f={f} a={a} b={D} style={{top: 1290}}><Stat big="Hulhumalé" small="isla artificial, a unos 2 m" col="#ffd84d" /></Pop></>; }
  if (i === 6) { const y5 = at(6, '2050'), a = at(6, 'australia'), v = at(6, '280'), g = data.scenes[6].words.find((x) => norm(x.t) === 'se')?.s ?? 0; s = <><Pop f={f} a={y5} b={a} style={y}><Stat big="2050" small="Gran parte, bajo la marea alta" src="NASA" col="#ff7a6b" /></Pop><Pop f={f} a={v} b={g} style={y}><Stat big="280" small="visas al año" /></Pop><Pop f={f} a={g} b={D} style={y}><Stat big={n(g, 26, 8750).toLocaleString('de-DE')} small="personas inscritas en 2025" src="Devpolicy" col="#ffd84d" /></Pop></>; }
  return <>{title}{flag}{s}</>;
};

export const Mar: React.FC = () => {
  const frame = useCurrentFrame(), ref = useRef<HTMLCanvasElement>(null), world = useRef<WorldMar | null>(null);
  const [ok, setOk] = useState(false), [h] = useState(() => delayRender('texturas'));
  let i = 0; data.scenes.forEach((s, k) => { if (frame >= s.from_) i = k; });
  const D = data.scenes[i].dur, f = frame - data.scenes[i].from_;
  useEffect(() => { world.current = new WorldMar(ref.current!, W, H); world.current.ready.then(() => setOk(true)).catch(cancelRender); }, []);
  useLayoutEffect(() => { if (!ok) return; world.current!.shot(shotFor(i, f, D), frame / 30); continueRender(h); }, [ok, frame, i, f, D, h]);
  // Entrada desde el espacio: nubes blancas al bajar a la isla
  const c = P[i] ? cutOf(i) : -99, cloud = P[i] ? interpolate(f, [c - 6, c, c + 9], [0, 1, 0], cl) : 0;
  const black = i === 1 ? interpolate(f, [0, 8], [1, 0], cl) : 0;
  return <AbsoluteFill style={{background: '#02040d', fontFamily: 'PoppinsLocal', color: '#fff', overflow: 'hidden'}}>
    <style>{CSS}</style><Audio src={staticFile('mar.wav')} />
    <canvas ref={ref} width={W} height={H} style={{width: 1080, height: 1920, scale: String(1 + cloud * 0.1)}} />
    <AbsoluteFill style={{background: 'radial-gradient(circle, #fff 20%, #dff1fb 75%)', opacity: cloud}} /><AbsoluteFill style={{background: '#02040d', opacity: black}} />
    <AbsoluteFill style={{background: 'linear-gradient(#0007, transparent 26%, transparent 76%, #0004)'}} />
    <Overlay i={i} f={f} D={D} /><Captions i={i} f={f} />
  </AbsoluteFill>;
};
export const MarComposition = () => <Composition id="Mar" component={Mar} durationInFrames={data.total} fps={30} width={1080} height={1920} />;

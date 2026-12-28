// Motor a 60 cuadros por segundo: los dibujos reciben f en unidades de 1/30 s (con decimales), camara con inercia
import React from 'react';
import {AbsoluteFill, Audio, Composition, staticFile, useCurrentFrame} from 'remotion';
import {Defs, H, lerp, rnd, S, W} from './kit';
import {at, CSS, Data, Draw, norm} from './serie';
import {Marca} from './marca';
// terminados antes de pedir la marca: version_red.sh solo rehace su final y no debe aparecer a medias
const SIN_MARCA = ['Tortuga', 'Mapa'];
export type Enter = 'in' | 'out' | 'up' | 'down' | 'left' | 'right' | 'cut';
export type Beat60 = [string | 0, Draw, Enter?, number?]; // palabra, dibujo, entrada de camara, repeticion
export const expo = (t: number, k = 4) => Math.exp(-Math.max(0, t) / k);
// rebote natural: llega, se pasa un poco y se asienta
export const spr = (f: number, a = 0, w = 0.42, z = 0.16) => { const t = f - a; return t <= 0 ? 0 : 1 - Math.exp(-z * t) * (Math.cos(w * t) + (z / w) * S(w * t)); };
const VEC: Record<Enter, [number, number, number]> = {in: [0, 0, 1], out: [0, 0, -1], up: [0, 1, 0], down: [0, -1, 0], left: [1, 0, 0], right: [-1, 0, 0], cut: [0, 0, 0]};
const Streaks: React.FC<{v: [number, number, number]; k: number; f: number}> = ({v, k, f}) => k < 0.05 ? null : <g opacity={Math.min(0.55, k)}>{new Array(26).fill(0).map((_, i) => { const x = rnd('sx' + i, 0, W), y = rnd('sy' + i, 0, H), l = rnd('sl' + i, 120, 460) * k; if (v[2]) { const a = Math.atan2(y - 960, x - 540), r = 420 + rnd('sr' + i, 0, 600) + f * 30; return <path key={i} d={`M${540 + Math.cos(a) * r} ${960 + S(a) * r} l${Math.cos(a) * l} ${S(a) * l}`} stroke="#fff" strokeWidth={3} strokeLinecap="round" />; } return <path key={i} d={`M${x} ${y} l${v[0] * l} ${v[1] * l}`} stroke="#fff" strokeWidth={3.5} strokeLinecap="round" />; })}</g>;
// renglones que ocupa un subtitulo (unas 21 letras por renglon): maximo 2 para no tapar la marca de agua
const lineas = (t: string[]) => { let n = 1, c = 0; t.forEach((w) => { if (c && c + 1 + w.length > 21) { n++; c = w.length; } else c += (c ? 1 : 0) + w.length; }); return n; };
const Caps60: React.FC<{words: Data['scenes'][0]['words']; f: number; keys: Set<string>; dark?: boolean}> = ({words, f, keys}) => {
  const gs: Data['scenes'][0]['words'][] = [[]]; words.forEach((w) => { if (lineas([...gs[gs.length - 1], w].map((q) => q.t)) > 2) gs.push([]); const g = gs[gs.length - 1]; g.push(w); if (g.length === 6 || (/[.,:!?]$/.test(w.t) && g.length > 1)) gs.push([]); });
  const g = gs.filter((q) => q.length && q[0].s <= f + 1).pop(); if (!g) return null;
  return <div style={{position: 'absolute', top: 236, left: 84, right: 84, textAlign: 'center', fontFamily: 'PoppinsLocal', fontWeight: 900, textTransform: 'uppercase', fontSize: 70, lineHeight: 1.14, letterSpacing: -1, textShadow: '0 4px 0 #0007, 0 0 24px #000a'}}>{g.map((w, i) => { const p = lerp(f - w.s, -1.5, 2.5), e = 1 - (1 - p) ** 3; return <React.Fragment key={i}><span style={{display: 'inline-block', opacity: e, translate: `0 ${(1 - e) * 20}px`, filter: e < 1 ? `blur(${(1 - e) * 5}px)` : undefined, color: keys.has(norm(w.t)) ? '#ff7a4d' : '#fffaf0'}}>{w.t}</span>{' '}</React.Fragment>; })}</div>;
};
export const make60 = (id: string, data: Data, beats: Beat60[][], keys: string) => {
  const KEYS = new Set(keys.split(' ')), T = beats.map((b, i) => b.map((q) => q[0] === 0 ? 0 : at(data, i, q[0], q[3])));
  T.forEach((t, i) => t.forEach((q, k) => { if (k && q <= t[k - 1]) throw new Error(`orden de escenas en la frase ${i}, escena ${k}`); }));
  const last = data.scenes.length - 1, a = at(data, last, 'recuerda'), tap = a + 26;
  const all = beats.flatMap((b, i) => b.map((q, k) => ({i, k, en: (q[2] ?? 'cut') as Enter, t0: data.scenes[i].from_ + Math.max(0, T[i][k] - 1), draw: q[1]})));
  const C: React.FC<{starts?: number[]; cuenta?: string; boton?: string; hecho?: string}> = ({cuenta = '@jovaduarterueda', boton = 'Seguir', hecho = 'Siguiendo ✓'}) => {
    const fr = useCurrentFrame() / 2; let n = 0; all.forEach((q, k) => { if (fr >= q.t0) n = k; });
    const q = all[n], nx = all[n + 1], t = fr - q.t0, d = (nx ? nx.t0 : data.total) - q.t0;
    let si = 0; data.scenes.forEach((s, k) => { if (fr >= s.from_) si = k; }); const fs = fr - data.scenes[si].from_, fl = fr - data.scenes[last].from_, on = fl >= tap;
    // entrada con inercia y anticipacion hacia la escena siguiente
    const v = VEC[q.en], e = expo(t, 3.2), ov = 0.05 * S(Math.min(t, 16) / 16 * Math.PI) * expo(t, 9), vn = nx ? VEC[nx.en] : VEC.cut, x = Math.max(0, 1 - (d - t) / 5) ** 2;
    const z = (1 + 0.055 * (n % 2 ? 1 - t / d : t / d)) * (1 + v[2] * (-0.24 * e + ov) * (v[2] > 0 ? 1 : -1.1) * (v[2] > 0 ? 1 : 1)) * (1 + vn[2] * 0.16 * x), px = v[0] * 420 * e - vn[0] * 135 * x, py = v[1] * 420 * e - vn[1] * 135 * x;
    const kk = Math.max(v[0] || v[1] || v[2] ? e : 0, vn[0] || vn[1] || vn[2] ? x * 0.8 : 0);
    return <AbsoluteFill style={{background: '#02030c', overflow: 'hidden'}}><style>{CSS}</style><Audio src={staticFile(`${id.toLowerCase()}.wav`)} />
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{fontFamily: 'PoppinsLocal', position: 'absolute'}}><Defs /><Defs60 /><g transform={`translate(${540 + px + 6 * S(fr / 26)} ${1000 + py + 7 * S(fr / 33)}) rotate(${0.35 * S(fr / 41)}) scale(${z}) translate(-540 -1000)`}>{q.draw(t, d)}</g><Streaks v={e > x ? v : vn} k={kk} f={t} /><rect width={W} height={H} fill="url(#vig)" opacity={0.8} /></svg>
      <AbsoluteFill style={{background: 'linear-gradient(#000a, #0005 18%, transparent 29%)'}} />
      {fl >= a ? <div style={{position: 'absolute', left: 190, right: 190, top: 1440, background: '#060c1fee', borderRadius: 28, padding: '22px 30px', textAlign: 'center', color: '#fff', fontFamily: 'PoppinsLocal', scale: String(spr(fl, a))}}><div style={{fontSize: 46, fontWeight: 900}}>{cuenta}</div><div style={{fontSize: 34, fontWeight: 600, margin: '4px 0 18px'}}>Videos nuevos todos los días</div><div style={{scale: String(1 - 0.1 * Math.max(0, 1 - Math.abs(fl - tap) / 5)), background: on ? '#ffffff2e' : '#1d9bf0', borderRadius: 20, padding: '15px 0', fontSize: 48, fontWeight: 900}}>{on ? hecho : boton}</div></div> : null}
      {SIN_MARCA.includes(id) ? null : <Marca />}
      <Caps60 words={data.scenes[si].words} f={fs} keys={KEYS} />
    </AbsoluteFill>;
  };
  const starts = all.map((q) => Math.round(q.t0 * 2));
  return {starts, Comp: () => <Composition id={id} component={C} durationInFrames={data.total * 2} fps={60} width={W} height={H} defaultProps={{starts}} />};
};
// texturas: puntos que crecen hacia la sombra
const HT = [1.1, 1.9, 2.8, 3.7, 4.6];
export const Defs60 = () => <defs>{HT.map((r, i) => <pattern key={i} id={'ht' + i} width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="6" cy="6" r={r} fill="#04102e" /></pattern>)}<linearGradient id="abyss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0fb6c9" /><stop offset=".45" stopColor="#0a6fa8" /><stop offset="1" stopColor="#062a63" /></linearGradient><linearGradient id="noche" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#050a26" /><stop offset=".6" stopColor="#152a6b" /><stop offset="1" stopColor="#2b5a9c" /></linearGradient><radialGradient id="luz"><stop offset="0" stopColor="#dff9ff" stopOpacity=".75" /><stop offset="1" stopColor="#dff9ff" stopOpacity="0" /></radialGradient></defs>;
export const Fill: React.FC<{c: string}> = ({c}) => <rect x={-900} y={-900} width={W + 1800} height={H + 1800} fill={c} />;
// fondo plano con sombra de puntos en los bordes
export const Halo: React.FC<{c: string; l: string; x?: number; y?: number}> = ({c, l, x = 540, y = 1000}) => <><Fill c={c} />{[980, 760, 560].map((r, i) => <circle key={r} cx={x} cy={y} r={r} fill={l} opacity={0.22 + i * 0.12} />)}<rect x={-900} y={-900} width={W + 1800} height={H + 1800} fill="url(#ht0)" opacity={0.35} /></>;

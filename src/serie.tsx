// Reproductor comun: escenas por palabra, camara, subtitulos y tarjeta final
import React from 'react';
import {AbsoluteFill, Audio, Composition, staticFile, useCurrentFrame} from 'remotion';
import {Caps, Cut, Defs, G, H, Look, pop, rnd, S, W} from './kit';
export type Data = {total: number; scenes: {from_: number; dur: number; words: {t: string; s: number; e: number}[]}[]};
export type Draw = (f: number, d: number) => React.ReactNode;
export type Beat = [string | 0, Draw, number?]; // palabra que la dispara, dibujo, numero de repeticion
export const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\d]/gu, '');
export const CSS = [600, 900].map((w) => `@font-face{font-family:PoppinsLocal;font-weight:${w};font-display:block;src:url(${staticFile(`poppins-${w}.woff2`)}) format('woff2')}`).join('');
export const at = (d: Data, i: number, w: string, n = 0) => { const q = d.scenes[i].words.filter((x) => norm(x.t) === w)[n]; if (!q) throw new Error(`no esta "${w}" en la frase ${i}`); return q.s; };
export const YOU: Look = {skin: '#e0a77a', hair: '#6b3d1c', shirt: '#6b4be0', pants: '#22324f', pelo: 'corto'};
export const Grain: React.FC<{y: number; c: string; h?: number; a?: number; ph?: number}> = ({y, c, h = 1200, a = 60, ph = 0}) => <Cut fill={c} d={`M-150 ${y + h} L-150 ${y + a * S(ph)} Q150 ${y - a + a * S(ph + 1)} 420 ${y + a * 0.3} T900 ${y - a * 0.2} T1240 ${y + a * S(ph + 2) * 0.5} L1240 ${y + h}z`} drop={false} />;
export const Tree: React.FC<{x: number; y: number; s?: number; f: number; ph?: number; c?: string; bare?: boolean}> = ({x, y, s = 1, f, ph = 0, c = '#1f6b43', bare}) => <G x={x} y={y} s={s} r={1.6 * S(f / 15 + ph)}><Cut fill={bare ? '#1a1826' : '#5b3a24'} d="M-26 0 q14 -160 -4 -300 l-90 -90 l14 -12 l84 62 l6 -130 h22 l8 150 l100 -90 l12 14 l-94 112 q-8 140 24 284z" />{bare ? null : [[-120, -400, 110], [100, -420, 120], [-10, -500, 135], [0, -390, 120]].map((q, i) => <Cut key={i} fill={i % 2 ? c : '#2b8552'} e={[q[0] + 5 * S(f / 11 + i + ph), q[1], q[2], q[2] * 0.82]} drop={false} />)}</G>;
export const Fog: React.FC<{y: number; f: number; o?: number}> = ({y, f, o = 0.16}) => <>{new Array(7).fill(0).map((_, i) => <ellipse key={i} cx={((i * 230 + f * (1.2 + (i % 3) * 0.7)) % 1700) - 300} cy={y + (i % 3) * 60} rx={330} ry={62} fill="#dfe9ff" opacity={o} />)}</>;
export const Rain: React.FC<{f: number; n?: number; o?: number; sl?: number}> = ({f, n = 70, o = 0.4, sl = 26}) => <>{new Array(n).fill(0).map((_, i) => { const v = rnd('rv' + i, 34, 60), y = ((f * v + rnd('ro' + i, 0, 2200)) % 2200) - 150, x = rnd('rx' + i, -100, 1250); return <path key={i} d={`M${x - y * 0.12} ${y} l${-sl * 0.5} ${sl * 3}`} stroke="#d5e8ff" strokeWidth={4} strokeLinecap="round" opacity={o} />; })}</>;
export const Bolt: React.FC<{x: number; y: number; s?: number; on: boolean}> = ({x, y, s = 1, on}) => on ? <G x={x} y={y} s={s}><path d="M0 0 L-70 230 H0 L-90 520 L150 170 H60 L130 0z" fill="#fff6a8" /><path d="M0 0 L-70 230 H0 L-90 520 L150 170 H60 L130 0z" fill="none" stroke="#fff" strokeWidth={9} /></G> : null;
export const make = (id: string, data: Data, beats: Beat[][], keys: string) => {
  const KEYS = new Set(keys.split(' ')), T = beats.map((b, i) => b.map((q) => q[0] === 0 ? 0 : at(data, i, q[0], q[2])));
  const last = data.scenes.length - 1, a = at(data, last, 'recuerda'), tap = a + 26;
  const C: React.FC<{starts?: number[]; cuenta?: string; boton?: string; hecho?: string}> = ({cuenta = '@jovaduarterueda', boton = 'Seguir', hecho = 'Siguiendo ✓'}) => {
    const frame = useCurrentFrame(); let i = 0; data.scenes.forEach((s, k) => { if (frame >= s.from_) i = k; });
    const f = frame - data.scenes[i].from_, D = data.scenes[i].dur; let b = 0; T[i].forEach((q, k) => { if (f >= q - 1) b = k; });
    const t0 = Math.max(0, T[i][b] - 1), t = f - t0, d = (T[i][b + 1] ?? D) - t0, dir = (i * 3 + b) % 4, k = t / d, on = f >= tap;
    const z = [1 + 0.09 * k, 1.1 - 0.08 * k, 1.05, 1.03 + 0.07 * k][dir], tx = [0, 0, 26 - 52 * k, -20 + 40 * k][dir];
    return <AbsoluteFill style={{background: '#02030c', overflow: 'hidden'}}><style>{CSS}</style><Audio src={staticFile(`${id.toLowerCase()}.wav`)} />
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{fontFamily: 'PoppinsLocal', position: 'absolute'}}><Defs /><g transform={`translate(${540 + tx} ${1060 + 5 * S(frame / 21)}) scale(${z}) translate(-540 -1060)`}>{beats[i][b][1](t, d)}</g><rect width={W} height={H} fill="url(#vig)" opacity={0.75} /></svg>
      <AbsoluteFill style={{background: 'linear-gradient(#0007, transparent 27%)'}} />
      {i === last && f >= a ? <div style={{position: 'absolute', left: 190, right: 190, top: 1440, background: '#060c1fee', borderRadius: 28, padding: '22px 30px', textAlign: 'center', color: '#fff', fontFamily: 'PoppinsLocal', scale: String(pop(f, a))}}><div style={{fontSize: 46, fontWeight: 900}}>{cuenta}</div><div style={{fontSize: 34, fontWeight: 600, margin: '4px 0 18px'}}>Videos nuevos todos los días</div><div style={{scale: String(1 - 0.1 * Math.max(0, 1 - Math.abs(f - tap) / 5)), background: on ? '#ffffff2e' : '#1d9bf0', borderRadius: 20, padding: '15px 0', fontSize: 48, fontWeight: 900}}>{on ? hecho : boton}</div></div> : null}
      <Caps words={data.scenes[i].words} f={f} keys={KEYS} norm={norm} />
    </AbsoluteFill>;
  };
  const starts = data.scenes.flatMap((s, i) => T[i].map((q) => s.from_ + q));
  return {starts, Comp: () => <Composition id={id} component={C} durationInFrames={data.total} fps={30} width={W} height={H} defaultProps={{starts}} />};
};

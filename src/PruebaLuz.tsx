import React from 'react';
import {AbsoluteFill, Composition, useCurrentFrame} from 'remotion';
import {Bubbles, Defs, G, H, rnd, S, Sea, Stars, W} from './kit';
import {CSS} from './serie';
import {Defs60} from './serie60';
import {Aire, LUCES, Luz, Piso, Vol} from './luz';
import {Marca} from './marca';
import {Turtle} from './Tortuga';
// prueba corta: la misma tortuga con cuatro iluminaciones (sin publicar)
const R: React.FC<{a: string; b: string; c?: string}> = ({a, b, c}) => <><linearGradient id="pr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a} /><stop offset=".5" stopColor={b} /><stop offset="1" stopColor={c ?? b} /></linearGradient><rect x={-300} y={-300} width={W + 600} height={H + 600} fill="url(#pr)" /></>;
const roca = (x: number, y: number, s: number, c: string, i: number) => <path key={i} d={`M${x - 260 * s} ${y + 400} Q${x - 250 * s} ${y - 40 * s} ${x - 90 * s} ${y - 120 * s} Q${x + 60 * s} ${y - 210 * s} ${x + 170 * s} ${y - 40 * s} Q${x + 270 * s} ${y + 40 * s} ${x + 280 * s} ${y + 400}z`} fill={c} />;
const ESC: [Luz, (f: number) => React.ReactNode][] = [
  ['mar', (f) => <><R a="#1fc4d6" b="#0a6fa8" c="#05214f" /><g opacity={0.55}>{[80, 420, 900].map((x, i) => roca(x - f * 0.7, 1480 + i * 30, 1.2, '#0a4a80', i))}</g><Vol k="mar">{[-40, 1040].map((x, i) => roca(x - f * 1.8, 1690, 1.5, '#1d6f8f', i))}</Vol><Vol k="mar"><G x={440 + f * 0.9} y={980 - 10 * S(f / 16)} r={-6 + 3 * S(f / 20)}><Turtle x={0} y={0} s={1.12} f={f} look={[0.4, 0.2]} /></G></Vol><Bubbles f={f} /></>],
  ['atardecer', (f) => <><R a="#3b1c6b" b="#ff7a4a" c="#ffd089" /><circle cx={130} cy={860} r={150} fill="#fff0c0" /><Sea y={1010} f={f} c="#8a3a78" /><Piso x={560} y={1500} w={620} o={0} /><Vol k="atardecer"><rect x={-300} y={1390} width={1700} height={900} rx={160} fill="#d99a62" /></Vol><Piso x={600} y={1475} w={560} o={0.65} /><Vol k="atardecer"><Turtle x={430} y={1400} s={1.12} f={f} mode="quieta" tear={1} look={[0.8, -0.2]} /></Vol></>],
  ['luna', (f) => <><R a="#050a26" b="#16296b" c="#2b4f95" /><Stars f={f} n={70} /><circle cx={830} cy={620} r={120} fill="#fff6da" /><Sea y={1080} f={f} c="#10347c" /><Vol k="luna"><rect x={-300} y={1400} width={1700} height={900} rx={160} fill="#8f8ab0" /></Vol><Piso x={560} y={1488} w={560} o={0.75} /><Vol k="luna"><G x={390 + f * 0.6} y={1410}><Turtle x={0} y={0} s={1.12} f={f} mode="arena" look={[1, -0.5]} /></G></Vol></>],
  ['estudio', (f) => <><R a="#2a1c5c" b="#5a35a8" c="#1a1140" /><circle cx={540} cy={1000} r={520 + 8 * S(f / 14)} fill="#7a4fd6" opacity={0.5} /><Vol k="estudio"><ellipse cx={540} cy={1480} rx={430} ry={92} fill="#cfd3ea" /><path d="M110 1480 v70 a430 92 0 0 0 860 0 v-70 a430 92 0 0 1 -860 0z" fill="#9aa0c8" /></Vol><Piso x={540} y={1466} w={390} o={0.7} /><Vol k="estudio"><Turtle x={470} y={1340 - 14 * S(f / 12)} s={0.98} f={f} mode="nada" v={0.8} look={[0.5, 0.5]} /></Vol></>],
];
const D = 150;
const C: React.FC = () => { const fr = useCurrentFrame(), n = Math.min(3, Math.floor(fr / D)), f = (fr - n * D) / 2, [k, d] = ESC[n], z = 1.02 + 0.0011 * f + 0.2 * Math.exp(-f / 3.4);
  return <AbsoluteFill style={{background: '#02030c', overflow: 'hidden'}}><style>{CSS}</style><svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}><Defs /><Defs60 /><g transform={`translate(540 1000) scale(${z}) translate(-540 -1000)`}>{d(f)}<Aire k={k} f={f} /></g><rect width={W} height={H} fill="url(#vig)" opacity={0.8} /></svg><Marca /></AbsoluteFill>; };
export const PruebaLuz = () => <Composition id="PruebaLuz" component={C} durationInFrames={D * 4} fps={60} width={W} height={H} />;
void LUCES; void rnd;

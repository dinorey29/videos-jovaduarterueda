import React from 'react';
import {AbsoluteFill, Composition, Easing, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import datos from './tomas.json';
// Spot de hidratación facial: tomas del cliente, un solo título y música propia (tools/musica_spa.py). Sin voz ni marca de agua.
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
type T = (typeof datos)['t'][number];
const CSS = `@font-face{font-family:Cor;font-weight:300;font-style:italic;src:url(${staticFile('spa/cormorant-garamond-latin-300-italic.woff2')})}
@font-face{font-family:Cor;font-weight:400;src:url(${staticFile('spa/cormorant-garamond-latin-400-normal.woff2')})}`;

const Toma: React.FC<{t: T}> = ({t}) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, t.n], [t.z0, t.z1], {...cl, easing: Easing.inOut(Easing.sin)});
  return <AbsoluteFill style={{opacity: t.d ? interpolate(f, [0, t.d], [0, 1], {...cl, easing: Easing.inOut(Easing.sin)}) : 1}}>
    <OffthreadVideo muted src={staticFile(`spa/${String(t.id).padStart(2, '0')}.mp4`)} style={{width: 1080, height: 1920, transform: `scale(${z})`, transformOrigin: `${t.cx}% ${t.cy}%`}} />
  </AbsoluteFill>;
};

const Titulo: React.FC = () => {
  const f = useCurrentFrame(), sale = interpolate(f, [108, 128], [1, 0], cl), suave = Easing.out(Easing.cubic);
  const e = (a: number, b: number) => interpolate(f, [a, b], [0, 1], {...cl, easing: suave});
  return <AbsoluteFill style={{opacity: sale, color: '#fffaf0', textAlign: 'center'}}>
    <AbsoluteFill style={{background: 'linear-gradient(#1c1006b0 0%,#1c100670 20%,#1c100600 38%)', opacity: e(4, 34)}} />
    <div style={{position: 'absolute', top: 158, width: '100%', fontFamily: 'Cor', fontStyle: 'italic', fontWeight: 300, fontSize: 164, lineHeight: 1, opacity: e(10, 40), transform: `translateY(${(1 - e(10, 46)) * 26}px)`, textShadow: '0 2px 24px #1c100688'}}>Hidratación</div>
    <div style={{position: 'absolute', top: 350, left: 540 - 150 * e(26, 62), width: 300 * e(26, 62), height: 2, background: '#f3dcae'}} />
    <div style={{position: 'absolute', top: 376, width: '100%', fontFamily: 'Cor', fontWeight: 400, fontSize: 60, letterSpacing: 34 - 8 * e(30, 100), textIndent: 34 - 8 * e(30, 100), opacity: e(30, 62), textShadow: '0 2px 16px #1c100699'}}>FACIAL</div>
  </AbsoluteFill>;
};

const Spa: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{background: '#0d0805'}}>
    <style>{CSS}</style>
    {datos.t.map((t) => <Sequence key={t.id} from={t.f} durationInFrames={t.n}><Toma t={t} /></Sequence>)}
    <Titulo />
    <AbsoluteFill style={{background: '#0d0805', opacity: interpolate(f, [0, 12, datos.total - 34, datos.total - 3], [1, 0, 0, 1], cl)}} />
  </AbsoluteFill>;
};
export const SpaV: React.FC = () => <Composition id="Spa" component={Spa} durationInFrames={datos.total} fps={30} width={1080} height={1920} />;

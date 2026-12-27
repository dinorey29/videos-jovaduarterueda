import {red} from './red';
import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, Audio, Composition, interpolate, staticFile, useCurrentFrame} from 'remotion';
import data from './elefante.json';
import {ss, WorldElef} from './worldElef';
import {box, cl, CSS, norm, Pop, Stat} from './Mar';

const W = 810, H = 1440;
const at = (i: number, w: string) => data.scenes[i].words.find((x) => norm(x.t).startsWith(w))?.s ?? 0;
const KEY = new Set('hueso trescientos kilos trompa músculo noventa mil precisa nacho agua tres litros nariz boca mano manguera seguirme'.split(' '));

export const Elefante: React.FC = () => {
  const frame = useCurrentFrame(), ref = useRef<HTMLCanvasElement>(null), world = useRef<WorldElef | null>(null);
  let i = 0; data.scenes.forEach((s, k) => { if (frame >= s.from_) i = k; });
  const D = data.scenes[i].dur, f = frame - data.scenes[i].from_;
  const r = (a: number, b: number) => ss(a, b, f);
  const k = i === 0 ? r(at(0, 'y') - 4, at(0, 'trescientos') + 6) : i === 2 ? r(D * 0.35, D * 0.8) : i === 3 ? r(at(3, 'guarda'), at(3, 'echa') + 4) : i === 4 ? r(at(4, 'mano'), at(4, 'manguera') + 4) : 0;
  useLayoutEffect(() => { if (!world.current) world.current = new WorldElef(ref.current!, W, H); world.current.shot({i, u: f / D, k, t: frame / 30}); }, [i, f, D, k, frame]);
  const n = (a: number, len: number, to: number) => Math.round(interpolate(f, [a, a + len], [0, to], cl)).toLocaleString('de-DE');
  const y = {top: 1290}, groups: {t: string; s: number}[][] = [[]];
  data.scenes[i].words.forEach((w) => { const g = groups[groups.length - 1]; g.push(w); if (g.length === 5 || /[.,:…!?]$/.test(w.t)) groups.push([]); });
  const g = groups.filter((x) => x.length && x[0].s <= f + 1).pop() ?? [];
  const dark = i === 1 ? interpolate(f, [0, 9], [1, 0], cl) : 0, a4 = at(4, 'recuerda'), tap = a4 + 26, on = f >= tap;
  return <AbsoluteFill style={{background: '#1a0508', fontFamily: 'PoppinsLocal', color: '#fff', overflow: 'hidden'}}>
    <style>{CSS}</style><Audio src={staticFile('elefante.wav')} />
    <canvas ref={ref} width={W} height={H} style={{width: 1080, height: 1920}} />
    <AbsoluteFill style={{background: '#1a0508', opacity: dark}} />
    <AbsoluteFill style={{background: 'linear-gradient(#0008, transparent 28%, transparent 76%, #0005)'}} />
    {i === 0 ? <Pop f={f} a={at(0, 'más')} b={D} style={y}><Stat big={`+ ${n(at(0, 'más'), 18, 300)} kg`} small="con una nariz sin huesos" src="Scholastic Science World" col="#ffd84d" /></Pop> : null}
    {i === 1 ? <Pop f={f} a={at(1, 'noventa') - 4} b={D} style={y}><Stat big={`≈ ${n(at(1, 'noventa') - 4, 26, 90000)}`} small="haces de músculo (estimación)" src="Current Biology, 2023" col="#ffb3a4" /></Pop> : null}
    {i === 2 ? <Pop f={f} a={at(2, 'nacho')} b={D} style={y}><Stat big="Intacto" small="gracias a la succión" src="Georgia Tech, 2021" col="#ffd84d" /></Pop> : null}
    {i === 3 ? <Pop f={f} a={at(3, 'tres') - 4} b={at(3, 'luego')} style={y}><Stat big="3 litros" small="por segundo; guarda hasta 5,5 L" src="Georgia Tech, 2021" /></Pop> : null}
    {i === 4 ? <Pop f={f} a={a4} b={9999} style={{top: 1230}}><div style={{...box, width: 660}}><div style={{fontSize: 46, fontWeight: 900}}>{red().cuenta}</div><div style={{fontSize: 36, fontWeight: 600, margin: '6px 0 22px'}}>Animales por dentro</div><div style={{scale: String(interpolate(f, [tap - 5, tap, tap + 6], [1, 0.88, 1], cl)), background: on ? '#ffffff2e' : '#1d9bf0', borderRadius: 22, padding: '18px 0', fontSize: 50, fontWeight: 900}}>{on ? red().hecho : red().boton}</div></div></Pop> : null}
    <div style={{position: 'absolute', top: 270, left: 90, right: 90, textAlign: 'center', fontSize: 70, lineHeight: 1.22, textShadow: '0 4px 24px #000c, 0 0 8px #000b'}}>{g.map((w, q) => { const p = interpolate(f - w.s, [-1, 5], [0, 1], cl), key = KEY.has(norm(w.t)); return <span key={q} style={{display: 'inline-block', marginRight: 18, opacity: p, translate: `0 ${(1 - p) * 26}px`, filter: `blur(${(1 - p) * 10}px)`, fontWeight: key ? 900 : 600, color: key ? '#ffd84d' : '#fff'}}>{w.t}</span>; })}</div>
  </AbsoluteFill>;
};
export const ElefanteComposition = () => <Composition id="Elefante" component={Elefante} durationInFrames={data.total} fps={30} width={1080} height={1920} />;

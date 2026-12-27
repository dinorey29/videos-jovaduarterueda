import {red} from './red';
import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, Audio, Composition, interpolate, random, staticFile, useCurrentFrame} from 'remotion';
import data from './pulpo.json';
import {World} from './world';

const W = 810, H = 1440;
const CSS = [600, 900].map((w) => `@font-face{font-family:PoppinsLocal;font-weight:${w};font-display:block;src:url(${staticFile(`poppins-${w}.woff2`)}) format('woff2')}`).join('');
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const KEY = /^(corazones|sangre|azul|brazos|pulpo|branquias|tercero|cuerpo|seguirme|hierro|cobre|neuronas|quinientos|millones|tercios|mañana)$/i;

const Captions: React.FC<{scene: number; f: number}> = ({scene, f}) => {
  const groups: {t: string; s: number; e: number}[][] = [[]];
  data.scenes[scene].words.forEach((w) => {
    const g = groups[groups.length - 1]; g.push(w);
    if (g.length === 5 || /[.,:…!?]$/.test(w.t)) groups.push([]);
  });
  const g = groups.filter((x) => x.length && x[0].s <= f).pop();
  if (!g) return null;
  return (
    <div style={{position: 'absolute', top: 300, left: 90, right: 90, textAlign: 'center', fontSize: 70, lineHeight: 1.22, color: '#fff', textShadow: '0 4px 24px #000c, 0 0 6px #0009'}}>
      {g.map((w, i) => {
        const p = interpolate(f - w.s, [-1, 5], [0, 1], cl), key = KEY.test(w.t.replace(/[^\p{L}]/gu, ''));
        return <span key={i} style={{display: 'inline-block', marginRight: 18, opacity: p, translate: `0 ${(1 - p) * 26}px`, filter: `blur(${(1 - p) * 10}px)`, fontWeight: key ? 900 : 600, color: key ? '#7fe3ff' : '#fff'}}>{w.t}</span>;
      })}
    </div>
  );
};
const Pop: React.FC<{f: number; at: number; out: number; style: React.CSSProperties; children: React.ReactNode}> = ({f, at, out, style, children}) => {
  const p = interpolate(f, [at, at + 9], [0, 1], cl) * interpolate(f, [out - 8, out], [1, 0], cl);
  return p <= 0 ? null : <div style={{position: 'absolute', opacity: p, scale: String(0.85 + 0.15 * p), filter: `blur(${(1 - p) * 8}px)`, ...style}}>{children}</div>;
};
const glass: React.CSSProperties = {background: '#07142be0', border: '2px solid #7fe3ff66', borderRadius: 28, color: '#fff', padding: '22px 34px', textAlign: 'center'};
const wordAt = (scene: number, w: string) => data.scenes[scene].words.find((x) => x.t.toLowerCase().includes(w))?.s ?? 0;

const Overlay: React.FC<{scene: number; f: number}> = ({scene, f}) => {
  const D = data.scenes[scene].dur;
  if (scene === 1) return <>
    <Pop f={f} at={wordAt(1, 'dos')} out={wordAt(1, 'tercero')} style={{...glass, left: 250, right: 250, top: 1310}}><b style={{fontSize: 46}}>2 corazones</b><div style={{fontSize: 34}}>para las branquias</div></Pop>
    <Pop f={f} at={wordAt(1, 'tercero')} out={D - 8} style={{...glass, left: 250, right: 250, top: 1310}}><b style={{fontSize: 46}}>1 corazón</b><div style={{fontSize: 34}}>para todo el cuerpo</div></Pop>
  </>;
  if (scene === 2) return <>
    <Pop f={f} at={wordAt(2, 'nuestra')} out={D - 6} style={{...glass, left: 110, width: 340, top: 1230, borderColor: '#ff6b6b'}}><div style={{fontSize: 36}}>Humano</div><div style={{fontSize: 130, fontWeight: 900, lineHeight: 1.1, color: '#ff6b6b'}}>Fe</div><div style={{fontSize: 38}}>hierro</div></Pop>
    <Pop f={f} at={wordAt(2, 'suya')} out={D - 6} style={{...glass, right: 190, width: 340, top: 1230, borderColor: '#7fe3ff'}}><div style={{fontSize: 36}}>Pulpo</div><div style={{fontSize: 130, fontWeight: 900, lineHeight: 1.1, color: '#7fe3ff'}}>Cu</div><div style={{fontSize: 38}}>cobre</div></Pop>
  </>;
  if (scene === 3) {
    const a = wordAt(3, 'quinientos'), b = wordAt(3, 'cerca');
    const n = Math.round(interpolate(f, [a, a + 40], [0, 500], cl));
    return <>
      <Pop f={f} at={a} out={b} style={{left: 0, right: 0, top: 1290, textAlign: 'center', color: '#fff', textShadow: '0 0 40px #39c6ff'}}><div style={{fontSize: 150, fontWeight: 900, lineHeight: 1}}>{n}</div><div style={{fontSize: 44, fontWeight: 600}}>millones de neuronas</div></Pop>
      <Pop f={f} at={b} out={D - 6} style={{left: 190, right: 190, top: 1330, background: '#fff', borderRadius: 18, overflow: 'hidden', color: '#111'}}><div style={{background: '#0d7fa8', color: '#fff', fontSize: 30, padding: '10px 26px', fontWeight: 600}}>Smithsonian Magazine</div><div style={{fontSize: 34, padding: '16px 26px', fontWeight: 600, lineHeight: 1.25}}>Ten Wild Facts About Octopuses</div></Pop>
    </>;
  }
  if (scene === 4) {
    const a = wordAt(4, 'recuerda'), tap = a + 26, on = f >= tap;
    const press = interpolate(f, [tap - 5, tap, tap + 6], [1, 0.88, 1], cl);
    return <Pop f={f} at={a} out={9999} style={{...glass, left: 170, right: 170, top: 1270, padding: '34px 30px'}}>
      <div style={{fontSize: 46, fontWeight: 900}}>{red().cuenta}</div>
      <div style={{fontSize: 36, margin: '6px 0 24px'}}>Más animales por dentro</div>
      <div style={{scale: String(press), background: on ? '#ffffff2e' : '#1d9bf0', borderRadius: 22, padding: '18px 0', fontSize: 50, fontWeight: 900}}>{on ? red().hecho : red().boton}</div>
    </Pop>;
  }
  return null;
};

export const Pulpo: React.FC = () => {
  const frame = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null), world = useRef<World | null>(null);
  let scene = 0;
  data.scenes.forEach((s, i) => { if (frame >= s.from_) scene = i; });
  const s = data.scenes[scene], f = frame - s.from_, u = f / s.dur;
  useLayoutEffect(() => {
    if (!world.current) world.current = new World(ref.current!, W, H);
    world.current.shot(scene, u, frame / 30);
  }, [frame, scene, u]);
  // Solo la entrada al cuerpo usa zoom con desenfoque; el resto son cortes limpios o un fundido.
  const inn = scene === 1 ? interpolate(f, [0, 9], [1, 0], cl) : 0;
  const out = scene !== 0 ? 0 : interpolate(f, [s.dur - 7, s.dur], [0, 1], cl);
  const tr = Math.max(inn, out);
  const black = scene === 3 ? interpolate(f, [0, 10], [1, 0], cl) : 0;
  const tint = ['#5a1420', '#5a1420', '#0c2f7a', '#020818', '#020818'];
  return (
    <AbsoluteFill style={{background: '#000', fontFamily: 'PoppinsLocal', overflow: 'hidden'}}>
      <style>{CSS}</style>
      <Audio src={staticFile('pulpo.wav')} />
      <canvas ref={ref} width={W} height={H} style={{width: 1080, height: 1920, filter: tr > 0 ? `blur(${tr * 16}px)` : undefined, scale: String(1 + tr * 0.12)}} />
      <AbsoluteFill style={{background: tint[inn > 0 ? scene : scene + 1 > 4 ? 4 : scene], opacity: tr * 0.85}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 48%, transparent 45%, #000000b8 110%)'}} />
      <AbsoluteFill style={{background: 'linear-gradient(#0007, transparent 32%)'}} />
      <svg width={1080} height={1920} style={{position: 'absolute', opacity: 0.07, mixBlendMode: 'overlay'}}><filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.8" seed={Math.floor(random(frame) * 99)} /></filter><rect width="100%" height="100%" filter="url(#g)" /></svg>
      <AbsoluteFill style={{background: '#000', opacity: black}} />
      <Overlay scene={scene} f={f} />
      <Captions scene={scene} f={f} />
    </AbsoluteFill>
  );
};
export const MyComposition = () => <Composition id="Pulpo" component={Pulpo} durationInFrames={data.total} fps={30} width={1080} height={1920} />;

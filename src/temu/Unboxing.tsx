import React from 'react';
import {AbsoluteFill, Composition, Img, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame} from 'remotion';
import p1 from './P1.json';
import p2 from './P2.json';

// Unboxing de Temu: datos creados por tools/temu/eventos.py
type W = {s: string; f: number; k: boolean};
type Ev = {t: string; f: number; d: number; v: unknown};
type D = {total: number; ev: Ev[]; subs: {f: number; e: number; w: W[]}[]; zoom: number[][]};
const NAR = '#ff6a00', AM = '#ffd21f', FPS = 30;
const INF = 'ind419826', REG = 'alb525285';
const CSS = [600, 900].map((w) => `@font-face{font-family:Pop;font-weight:${w};font-display:block;src:url(${staticFile(`poppins-${w}.woff2`)}) format('woff2')}`).join('') + `@font-face{font-family:Lob;font-display:block;src:url(${staticFile('temu/lobster.woff2')}) format('woff2')}`;
const sp = (f: number, damping = 11, stiffness = 190) => spring({frame: f, fps: FPS, config: {damping, stiffness, mass: 0.6}});
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const sale = (f: number, d: number, n = 6) => interpolate(f, [d - n, d], [1, 0], cl);
const borde = (n: number, c = '#000') => ({WebkitTextStroke: `${n}px ${c}`, paintOrder: 'stroke fill'}) as React.CSSProperties;
const Centro: React.FC<{y: number; children: React.ReactNode; s?: React.CSSProperties}> = ({y, children, s}) => <div style={{position: 'absolute', top: y, left: 0, right: 0, display: 'flex', justifyContent: 'center', ...s}}>{children}</div>;

const Barra: React.FC<{f: number; total: number}> = ({f, total}) => {
  const uno = Math.floor(f / 90) % 2 === 0, p = sp(f % 90, 14);
  const caja = (cod: string, txt: string, on: boolean) => (
    <div style={{flex: 1, background: on ? '#fff' : '#ffffffe0', borderRadius: 20, padding: '9px 14px 10px', textAlign: 'center', transform: `scale(${on ? 1 + 0.035 * p : 1})`, border: `4px solid ${on ? AM : '#fff0'}`}}>
      <div style={{fontWeight: 900, fontSize: 23, color: NAR, whiteSpace: 'nowrap'}}>{txt}</div>
      <div style={{fontWeight: 900, fontSize: 45, lineHeight: 1, color: '#151515', letterSpacing: 0.5}}>{cod}</div>
    </div>
  );
  return (
    <div style={{position: 'absolute', top: 150, left: 60, right: 60, background: NAR, borderRadius: 30, padding: '10px 14px 14px', boxShadow: '0 10px 30px #0007', overflow: 'hidden'}}>
      <div style={{color: '#fff', fontWeight: 900, fontSize: 27, textAlign: 'center', marginBottom: 7}}>🔎 Busca el código en la aplicación TEMU</div>
      <div style={{display: 'flex', gap: 12}}>{caja(REG, 'REGALOS A $0', uno)}{caja(INF, 'SÉ INFLUENCER', !uno)}</div>
      <div style={{position: 'absolute', left: 0, bottom: 0, height: 6, width: `${(100 * f) / total}%`, background: AM}} />
    </div>
  );
};

const Mano: React.FC<{x: number; y: number; c: number}> = ({x, y, c}) => <>
  {c >= 0 && c < 12 && <div style={{position: 'absolute', left: x - 60, top: y - 60, width: 120, height: 120, borderRadius: 99, border: `8px solid ${NAR}`, transform: `scale(${0.3 + c / 9})`, opacity: 1 - c / 12}} />}
  <svg width={92} height={104} viewBox="0 0 24 27" style={{position: 'absolute', left: x - 22, top: y - 6, transform: `scale(${c >= 0 && c < 6 ? 0.82 : 1})`, transformOrigin: '20% 0', filter: 'drop-shadow(0 5px 6px #0008)'}}><path d="M4 1 L4 20 L8.6 15.8 L12 24 L15.4 22.5 L12 14.6 L18.5 14.3 Z" fill="#fff" stroke="#111" strokeWidth={1.6} strokeLinejoin="round" /></svg>
</>;

// buscador: escribe el codigo, hace clic y aparece el beneficio
export const medio = (d: number) => Math.round(d / 2);
const Buscador: React.FC<{f: number; d: number}> = ({f, d}) => {
  const m = medio(d), seg = f < m ? 0 : 1, g = f - seg * m;
  const cod = seg ? REG : INF, ben = seg ? '🎁 REGALOS A $0' : '⭐ PROGRAMA DE INFLUENCERS';
  const n = Math.max(0, Math.min(9, Math.floor((g - 8) / 3))), click = 48, c = g - click;
  const e = sp(f, 13), o = sale(f, d);
  const mx = interpolate(g, [30, 45], [560, 868], cl), my = interpolate(g, [30, 45], [330, 158], cl);
  return (
    <div style={{position: 'absolute', left: 60, top: 860, width: 960, height: 420, transform: `translateY(${(1 - e) * 500}px) scale(${0.9 + 0.1 * e})`, opacity: o, background: '#fff', borderRadius: 44, boxShadow: '0 24px 70px #000a', border: `8px solid ${NAR}`, boxSizing: 'border-box'}}>
      <div style={{textAlign: 'center', fontWeight: 900, fontSize: 38, color: NAR, marginTop: 16}}>BUSCADOR DE LA APP TEMU</div>
      <div style={{position: 'absolute', left: 34, top: 92, width: 876, height: 118, borderRadius: 60, border: '6px solid #1b1b1b', boxSizing: 'border-box', background: '#f6f6f6', display: 'flex', alignItems: 'center', paddingLeft: 34}}>
        <span style={{fontWeight: 900, fontSize: 68, color: n ? '#111' : '#aaa', letterSpacing: 1}}>{n ? cod.slice(0, n) : 'Buscar'}</span>
        {n < 9 && Math.floor(f / 6) % 2 === 0 && <span style={{width: 6, height: 66, background: NAR, marginLeft: 6}} />}
        <div style={{position: 'absolute', right: 8, top: 7, bottom: 7, width: 150, borderRadius: 60, background: c >= 0 && c < 6 ? '#c94700' : NAR, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, transform: `scale(${c >= 0 && c < 6 ? 0.92 : 1})`}}>🔍</div>
      </div>
      {c > 5 && <div style={{position: 'absolute', left: 34, right: 34, top: 238, height: 134, borderRadius: 30, background: `linear-gradient(90deg,${NAR},#ff9d00)`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${sp(c - 5, 9)})`}}>
        <div style={{color: '#fff', fontWeight: 900, fontSize: 50, lineHeight: 1.1}}>{ben}</div><div style={{color: '#fff', fontWeight: 600, fontSize: 30}}>código {cod}</div>
      </div>}
      <Mano x={mx} y={my} c={c} />
    </div>
  );
};

const Titulo: React.FC<{f: number; d: number; v: [number, string, string]}> = ({f, d, v}) => {
  const e = sp(f, 13), o = sale(f, d), n = sp(f - 4, 8);
  return (
    <div style={{position: 'absolute', left: 60, top: 1090, transform: `translateX(${(1 - e) * -900 - (1 - o) * 900}px) rotate(-2deg)`, display: 'flex', alignItems: 'center'}}>
      <div style={{width: 176, height: 176, borderRadius: 99, background: AM, border: '9px solid #fff', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 92, zIndex: 2, transform: `scale(${n}) rotate(${(1 - n) * -90}deg)`, boxShadow: '0 10px 24px #0008'}}>{v[2]}</div>
      <div style={{marginLeft: -50, background: NAR, borderRadius: 24, padding: '14px 34px 16px 74px', boxShadow: '0 12px 28px #0008', maxWidth: 720}}>
        <div style={{color: AM, fontWeight: 900, fontSize: 32}}>PRODUCTO {v[0]} DE 13</div>
        <div style={{color: '#fff', fontWeight: 900, fontSize: v[1].length > 21 ? 41 : 49, lineHeight: 1.08, whiteSpace: 'nowrap'}}>{v[1]}</div>
      </div>
    </div>
  );
};

// la foto entra grande y luego se guarda en la esquina
const Foto: React.FC<{f: number; d: number; v: string; i: number; lado?: string}> = ({f, d, v, i, lado}) => {
  const e = sp(f, 12), k = interpolate(f, [30, 40], [0, 1], {...cl, easing: (x) => x * x * (3 - 2 * x)}), o = sale(f, d);
  const w = 800 - 420 * k, izq = lado ? lado === 'izq' : i % 2 !== 0; // lados cambiados: el video va como se grabó (espejo)
  const x = 540 + (izq ? -300 : 300) * k, y = 850 - 235 * k;
  return <>
    <AbsoluteFill style={{background: '#000', opacity: 0.5 * (1 - k) * Math.min(1, f / 5)}} />
    <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, transform: `translateY(-50%) translateY(${(1 - e) * 900}px) scale(${o}) rotate(${(izq ? -3 : 3) * (1 - 0.3 * k) + (1 - e) * 20}deg)`, background: '#fff', padding: 14, borderRadius: 34, boxSizing: 'border-box', boxShadow: '0 26px 70px #000b'}}>
      <Img src={staticFile(`temu/${v}.jpg`)} style={{width: '100%', maxHeight: 740 - 340 * k, objectFit: 'cover', borderRadius: 24, display: 'block'}} />
      <div style={{position: 'absolute', left: 0, right: 0, bottom: -26 + 6 * k, display: 'flex', justifyContent: 'center'}}><span style={{background: NAR, color: '#fff', fontWeight: 900, fontSize: 40 - 16 * k, borderRadius: 99, padding: '6px 26px'}}>FOTO DE LA TIENDA</span></div>
    </div>
    {f < 3 && <AbsoluteFill style={{background: '#fff', opacity: 0.55 - f * 0.18}} />}
  </>;
};

const Emoji: React.FC<{f: number; d: number; v: string; i: number; bajo: boolean}> = ({f, d, v, i, bajo}) => {
  const e = sp(f, 7), o = sale(f, d), x = bajo || i % 2 === 0 ? 850 : 60;
  return <div style={{position: 'absolute', left: x, top: (bajo ? 610 : 425) - 10 * Math.sin(f / 4), fontSize: 170, lineHeight: 1, transform: `scale(${e * o}) rotate(${10 * Math.sin(f / 3)}deg)`, filter: 'drop-shadow(0 12px 16px #0007)'}}>{v}</div>;
};
const Sello: React.FC<{f: number; d: number; v: string}> = ({f, d, v}) => {
  const z = interpolate(f, [0, 5, 8], [3.2, 0.9, 1], cl), o = sale(f, d);
  return <Centro y={930}><div style={{transform: `scale(${z * o}) rotate(-8deg)`, opacity: Math.min(1, f / 3), background: '#fff', border: `12px solid ${NAR}`, borderRadius: 34, padding: '4px 48px', fontWeight: 900, fontSize: v.length > 7 ? 122 : 158, lineHeight: 1.15, color: NAR, boxShadow: '0 20px 50px #0009'}}>{v}</div></Centro>;
};
const Aviso: React.FC<{f: number; d: number; v: string}> = ({f, d, v}) => <Centro y={1190}><div style={{transform: `scale(${sp(f, 10) * sale(f, d)})`, background: AM, color: '#111', fontWeight: 900, fontSize: 39, borderRadius: 20, padding: '14px 30px', border: '7px solid #111'}}>⚠️ {v}</div></Centro>;
const Rec: React.FC<{f: number; d: number}> = ({f, d}) => {
  const o = Math.min(1, f / 4) * sale(f, d), L = 110;
  return <svg width={1080} height={1920} style={{position: 'absolute', opacity: o}}><g fill="none" stroke="#fff" strokeWidth={10} strokeLinecap="round">
    {[[80, 430, 1, 1], [1000, 430, -1, 1], [80, 1290, 1, -1], [1000, 1290, -1, -1]].map(([x, y, a, b], i) => <path key={i} d={`M${x + a * L} ${y}H${x}V${y + b * L}`} />)}</g>
    {Math.floor(f / 8) % 2 === 0 && <circle cx={132} cy={498} r={20} fill="#ff2020" />}
    <text x={168} y={516} fill="#fff" fontFamily="Pop" fontWeight={900} fontSize={50}>REC 00:0{Math.floor(f / 30)}:{String((f % 30) * 3).padStart(2, '0')}</text></svg>;
};
const Badge: React.FC<{f: number; d: number; v: string}> = ({f, d, v}) => <Centro y={432}><div style={{transform: `scale(${sp(f, 8) * sale(f, d)}) rotate(-4deg)`, textAlign: 'center'}}>
  <div style={{fontWeight: 900, fontSize: 84, lineHeight: 1, color: '#fff', ...borde(18)}}>UNBOXING TEMU</div>
  <span style={{display: 'inline-block', marginTop: 8, background: AM, color: '#111', fontWeight: 900, fontSize: 60, borderRadius: 18, padding: '0 34px'}}>{v}</span></div></Centro>;

const Like: React.FC<{f: number; d: number; p1: boolean}> = ({f, d, p1: uno}) => {
  const e = sp(f, 9), c = f - 24, on = c >= 0, h = on ? 1 + 0.35 * Math.exp(-c / 5) : 1, o = sale(f, d);
  return <AbsoluteFill style={{opacity: o}}>
    <AbsoluteFill style={{background: 'linear-gradient(#0003,#000b)'}} />
    {uno ? <>
      <Centro y={480}><div style={{fontWeight: 900, fontSize: 132, color: '#fff', transform: `scale(${e})`, ...borde(22)}}>DALE LIKE</div></Centro>
      <Centro y={665}><svg width={400} height={370} viewBox="0 0 24 22" style={{transform: `scale(${h * e})`, filter: 'drop-shadow(0 16px 26px #000a)'}}><path d="M12 21 C2 14 1 9 1 6.5 C1 3 3.7 1 6.5 1 C9 1 11 2.4 12 4.4 C13 2.4 15 1 17.5 1 C20.3 1 23 3 23 6.5 C23 9 22 14 12 21Z" fill={on ? '#ff2d4d' : '#ffffff40'} stroke="#fff" strokeWidth={1.3} /></svg></Centro>
      {on && Array.from({length: 12}, (_, i) => <div key={i} style={{position: 'absolute', left: 500 + Math.cos(i * 2.4) * c * (9 + (i % 4) * 3), top: 800 + Math.sin(i * 2.4) * c * 9 - c * 5, fontSize: 60, opacity: Math.max(0, 1 - c / 32)}}>❤️</div>)}
      <Mano x={600} y={900} c={c} />
      <Centro y={1070}><div style={{fontFamily: 'Lob', fontSize: 150, transform: `scale(${sp(f - 30, 9)}) rotate(-4deg)`, background: `linear-gradient(${AM},${NAR})`, WebkitBackgroundClip: 'text', color: 'transparent', padding: '0 30px', filter: 'drop-shadow(0 0 5px #000) drop-shadow(0 8px 6px #000)'}}>para la parte 2</div></Centro>
    </> : null}
    <Centro y={uno ? 1330 : 1000}><div style={{background: '#fff', color: '#111', borderRadius: 99, fontWeight: 900, fontSize: 48, padding: '16px 44px', transform: `scale(${sp(f - (uno ? 62 : 3), 9)})`}}>➕ Sígueme para más videos</div></Centro>
  </AbsoluteFill>;
};
const Cta: React.FC<{f: number; d: number}> = ({f, d}) => <>
  <Buscador f={f} d={d + 20} />
  <Centro y={775}><div style={{display: 'flex', gap: 14}}>{['1. Descarga Temu', '2. Busca el código', '3. ¡Listo!'].map((t, i) => <div key={t} style={{background: AM, color: '#111', fontWeight: 900, fontSize: 32, borderRadius: 16, padding: '10px 18px', transform: `scale(${sp(f - 10 - i * 26, 9)})`}}>{t}</div>)}</div></Centro>
  {f > d - 120 && <div style={{position: 'absolute', left: 60, right: 60, top: 1448, background: '#fffffff2', borderRadius: 18, padding: '12px 22px', color: '#111', fontWeight: 600, fontSize: 27, lineHeight: 1.25, textAlign: 'center', transform: `scale(${sp(f - d + 120, 14)})`}}><b style={{color: NAR}}>Aviso:</b> contenido publicitario. Regalos a $0: solo para usuarios de la aplicación. Programa de influencers: para creadores elegibles. Aplican las condiciones de Temu.</div>}
</>;

const Subs: React.FC<{f: number; subs: D['subs']}> = ({f, subs}) => {
  const g = subs.find((s) => f >= s.f && f < s.e);
  if (!g) return null;
  const largo = g.w.reduce((a, w) => a + w.s.length + 1.2, 0), z = Math.min(1, 14.5 / largo);
  return <div style={{position: 'absolute', top: 1310, left: 40, right: 40, height: 130, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 34 * z, whiteSpace: 'nowrap'}}>
    {g.w.map((w, i) => {
      const t = f - w.f, e = t < 0 ? 0 : sp(t, 9, 260), on = t >= 0 && (i === g.w.length - 1 || f < g.w[i + 1].f);
      return w.k
        ? <span key={i} style={{fontFamily: 'Lob', fontSize: 128 * z, lineHeight: 1.25, padding: '0 6px', textTransform: 'lowercase', background: `linear-gradient(#ffe14a 25%,${NAR} 85%)`, WebkitBackgroundClip: 'text', color: 'transparent', transform: `scale(${e}) rotate(${(1 - e) * -12}deg)`, filter: 'drop-shadow(0 0 4px #000) drop-shadow(0 0 3px #000) drop-shadow(0 7px 5px #000)'}}>{w.s}</span>
        : <span key={i} style={{fontWeight: 900, fontSize: 88 * z, color: '#fff', transform: `translateY(${(1 - e) * 36}px) scale(${on ? 1.05 : 1})`, opacity: Math.min(1, e * 1.3), ...borde(15 * z), textShadow: '0 7px 10px #000a'}}>{w.s}</span>;
    })}
  </div>;
};

const Video: React.FC<{d: D; base: string; uno: boolean}> = ({d, base, uno}) => {
  const f = useCurrentFrame();
  let i = 0;
  while (i + 1 < d.zoom.length && d.zoom[i + 1][0] <= f) i++;
  const [f0, z1, corte] = d.zoom[i], z0 = i ? d.zoom[i - 1][1] : 1, t = f - f0;
  let z = corte ? z1 : z0 + (z1 - z0) * sp(t, 14, 240);
  z += t * 0.00035;
  const golpe = d.ev.find((e) => e.t === 'stamp' && f >= e.f + 4 && f < e.f + 14), q = golpe ? 1 - (f - golpe.f - 4) / 10 : 0;
  const act = d.ev.map((e, n) => ({...e, n})).filter((e) => f >= e.f && f < e.f + e.d);
  const tapa = act.some((e) => e.t === 'like');
  return (
    <AbsoluteFill style={{background: '#000', fontFamily: 'Pop', overflow: 'hidden'}}>
      <style>{CSS}</style>
      <AbsoluteFill style={{transform: `translate(${q * 14 * Math.sin(f * 3)}px,${q * 14 * Math.cos(f * 4)}px) scale(${z + q * 0.03})`, transformOrigin: '50% 56%'}}><OffthreadVideo muted src={staticFile(base)} style={{width: 1080, height: 1920, transform: 'scaleX(-1)'}} /></AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(#0006 0,#0000 22%,#0000 62%,#0007 100%)'}} />
      <div style={{position: 'absolute', top: 376, right: 66, fontWeight: 600, fontSize: 30, color: '#fff', opacity: 0.6, textShadow: '0 2px 6px #000b'}}>@jovannyduarte01</div>
      <div style={{position: 'absolute', top: 376, left: 66, fontWeight: 900, fontSize: 28, color: '#fff', background: '#0007', borderRadius: 10, padding: '2px 14px'}}>Publicidad</div>
      {act.map((e) => {
        const p = {f: f - e.f, d: e.d, key: e.n};
        switch (e.t) {
          case 'search': return <Buscador {...p} />;
          case 'title': return <Titulo {...p} v={e.v as [number, string, string]} />;
          case 'img': return <Foto {...p} v={e.v as string} i={e.n} lado={(e as {lado?: string}).lado} />;
          case 'emoji': return <Emoji {...p} v={e.v as string} i={e.n} bajo={d.ev.some((b) => b.t === 'badge' && e.f < b.f + b.d && b.f < e.f + e.d)} />;
          case 'stamp': return <Sello {...p} v={e.v as string} />;
          case 'aviso': return <Aviso {...p} v={e.v as string} />;
          case 'rec': return <Rec {...p} />;
          case 'badge': return <Badge {...p} v={e.v as string} />;
          case 'cta': return <Cta {...p} />;
          default: return <Like {...p} p1={uno} />;
        }
      })}
      {!tapa && <Subs f={f} subs={d.subs} />}
      <Barra f={f} total={d.total} />
    </AbsoluteFill>
  );
};
const P1V: React.FC = () => <Video d={p1 as unknown as D} base="temu/P1-base.mp4" uno />;
const P2V: React.FC = () => <Video d={p2 as unknown as D} base="temu/P2-base.mp4" uno={false} />;
export const TemuV: React.FC = () => <>
  <Composition id="Temu1" component={P1V} durationInFrames={p1.total} fps={30} width={1080} height={1920} />
  <Composition id="Temu2" component={P2V} durationInFrames={p2.total} fps={30} width={1080} height={1920} />
</>;

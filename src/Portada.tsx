import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, staticFile, Still} from 'remotion';
import {World} from './world';

const W = 1640, H = 924; // Facebook recorta arriba/abajo en computador: lo importante va en el centro
const CSS = [600, 900].map((w) => `@font-face{font-family:PoppinsLocal;font-weight:${w};font-display:block;src:url(${staticFile(`poppins-${w}.woff2`)}) format('woff2')}`).join('');
const Cover: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null), done = useRef(false);
  useLayoutEffect(() => {
    if (done.current) return;
    done.current = true;
    const w = new World(ref.current!, W, H);
    w.cam.aspect = W / H;
    w.cam.setViewOffset(W, H, -400, -20, W, H);
    w.shot(4, 1, 3.1);
  }, []);
  return (
    <AbsoluteFill style={{background: '#04263d', fontFamily: 'PoppinsLocal', color: '#fff'}}>
      <style>{CSS}</style>
      <canvas ref={ref} width={W} height={H} style={{width: W, height: H}} />
      <AbsoluteFill style={{background: 'linear-gradient(90deg, #021526e6 0%, #021526a8 42%, transparent 66%)'}} />
      <div style={{position: 'absolute', left: 200, top: 215, width: 800, textShadow: '0 4px 24px #000a'}}>
        <div style={{fontWeight: 900, fontSize: 104, lineHeight: 1.02}}>Videos nuevos<br /><span style={{color: '#7fe3ff'}}>todos los días</span></div>
        <div style={{fontWeight: 600, fontSize: 39, marginTop: 26}}>Animales por dentro y datos del mundo</div>
        <div style={{display: 'inline-block', marginTop: 34, background: '#ffd84d', color: '#10202c', fontWeight: 900, fontSize: 42, padding: '14px 40px', borderRadius: 18, textShadow: 'none'}}>Sígueme</div>
      </div>
    </AbsoluteFill>
  );
};
export const PortadaStill = () => <Still id="Portada" component={Cover} width={W} height={H} />;

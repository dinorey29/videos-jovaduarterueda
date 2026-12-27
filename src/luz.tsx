// Iluminacion reutilizable: da volumen 3D a los dibujos planos y cambia el ambiente de cada escena.
// <Vol k="mar">dibujo</Vol> modela luz, sombra, brillo y contraluz; <Aire k="mar" f={f} /> va encima de todo (rayos, polvo, destello, color).
import React from 'react';
import {H, rnd, S, W} from './kit';
export type Luz = 'mar' | 'atardecer' | 'luna' | 'estudio' | 'fuego' | 'selva';
type L = {az: number; el: number; key: string; sh: string; rim: string; raz: number; tinte: string; o: number; foco: [number, number]};
// az: de donde viene la luz (270 arriba, 180 izquierda, 0 derecha); sh: color de la sombra; rim: contraluz
export const LUCES: Record<Luz, L> = {
  mar: {az: 262, el: 46, key: '#f2ffff', sh: '#0a3f7c', rim: '#5ff3ff', raz: 95, tinte: '#0b6fb0', o: 0.14, foco: [480, -60]},
  atardecer: {az: 200, el: 34, key: '#ffe0ad', sh: '#5a2360', rim: '#ff9a4c', raz: 200, tinte: '#ff7a2e', o: 0.45, foco: [130, 860]},
  luna: {az: 305, el: 38, key: '#dbe8ff', sh: '#0a1240', rim: '#b9d6ff', raz: 300, tinte: '#1c2f86', o: 0.4, foco: [830, 620]},
  estudio: {az: 235, el: 52, key: '#ffffff', sh: '#2a2350', rim: '#ff5fa8', raz: 25, tinte: '#6a4bd0', o: 0.1, foco: [260, -40]},
  fuego: {az: 75, el: 32, key: '#ffc27a', sh: '#2a0d22', rim: '#ff5a2a', raz: 270, tinte: '#ff4a12', o: 0.2, foco: [540, 1700]},
  selva: {az: 250, el: 50, key: '#fbffd6', sh: '#0d3b33', rim: '#c8ff6a', raz: 60, tinte: '#1f7a3f', o: 0.14, foco: [340, -60]},
};
export const Vol: React.FC<{k: Luz; b?: number; box?: [number, number, number, number]; children: React.ReactNode}> = ({k, b = 24, box = [-150, -150, W + 300, H + 300], children}) => {
  const l = LUCES[k], id = `vol-${k}-${b}-${box.map(Math.round).join('_')}`, far = 1.9;
  return <><filter id={id} filterUnits="userSpaceOnUse" x={box[0]} y={box[1]} width={box[2]} height={box[3]} colorInterpolationFilters="sRGB">
    <feGaussianBlur in="SourceAlpha" stdDeviation={b} result="bl" /><feGaussianBlur in="SourceAlpha" stdDeviation={b / 4} result="bs" />
    <feDiffuseLighting in="bl" surfaceScale={b * far} diffuseConstant={1.25} lightingColor="#fff" result="d0"><feDistantLight azimuth={l.az} elevation={l.el} /></feDiffuseLighting>
    <feFlood floodColor={l.sh} result="sh" /><feBlend in="d0" in2="sh" mode="screen" result="d1" /><feBlend in="SourceGraphic" in2="d1" mode="multiply" result="m" />
    <feSpecularLighting in="bl" surfaceScale={b * 1.2} specularConstant={0.42} specularExponent={30} lightingColor={l.key} result="sp"><feDistantLight azimuth={l.az} elevation={l.el + 12} /></feSpecularLighting>
    <feSpecularLighting in="bs" surfaceScale={b * 0.7} specularConstant={0.9} specularExponent={9} lightingColor={l.rim} result="ri"><feDistantLight azimuth={l.raz} elevation={12} /></feSpecularLighting>
    <feBlend in="sp" in2="m" mode="screen" result="a" /><feBlend in="ri" in2="a" mode="screen" result="c" /><feComposite in="c" in2="SourceAlpha" operator="in" />
  </filter><g filter={`url(#${id})`}>{children}</g></>;
};
// sombra blanda que pega el dibujo al piso
export const Piso: React.FC<{x: number; y: number; w: number; o?: number}> = ({x, y, w, o = 0.5}) => <><radialGradient id="pisoG"><stop offset="0" stopColor="#040817" stopOpacity="1" /><stop offset=".55" stopColor="#040817" stopOpacity=".55" /><stop offset="1" stopColor="#040817" stopOpacity="0" /></radialGradient><ellipse cx={x} cy={y} rx={w} ry={w * 0.16} fill="url(#pisoG)" opacity={o} /></>;
export const Aire: React.FC<{k: Luz; f: number; rayos?: number; polvo?: number; foco?: [number, number]}> = ({k, f, rayos = 1, polvo = 26, foco}) => {
  const l = LUCES[k], [x, y] = foco ?? l.foco, a = k === 'fuego' ? 0.85 + 0.1 * S(f / 2.3) + 0.05 * S(f / 1.1) : 1, up = k === 'fuego' ? -5 : k === 'mar' ? -0.7 : -0.25, id = 'aire-' + k;
  return <g style={{pointerEvents: 'none'}}><defs><radialGradient id={id}><stop offset="0" stopColor={l.key} stopOpacity=".7" /><stop offset=".35" stopColor={l.rim} stopOpacity=".22" /><stop offset="1" stopColor={l.rim} stopOpacity="0" /></radialGradient><linearGradient id={id + 'r'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={l.key} stopOpacity="0" /><stop offset=".14" stopColor={l.key} stopOpacity=".4" /><stop offset="1" stopColor={l.key} stopOpacity="0" /></linearGradient></defs>
    <rect x={-900} y={-900} width={W + 1800} height={H + 1800} fill={l.tinte} opacity={l.o} style={{mixBlendMode: 'soft-light'}} />
    {rayos ? <g style={{mixBlendMode: 'screen'}} opacity={0.75 * rayos}>{[-34, -19, -7, 6, 17, 31].map((q, i) => <path key={i} d={`M-14 0 h28 l${70 + 26 * (i % 3)} 1900 h${-168 - 52 * (i % 3)}z`} transform={`translate(${x} ${y}) rotate(${(k === 'atardecer' ? -62 : k === 'luna' ? 14 : k === 'fuego' ? 180 : -8) + q + 2.4 * S(f / 34 + i)})`} fill={`url(#${id}r)`} opacity={0.3 + 0.2 * S(f / 21 + i * 1.9)} />)}</g> : null}
    <circle cx={x} cy={y} r={620 * a} fill={`url(#${id})`} style={{mixBlendMode: 'screen'}} />
    {new Array(polvo).fill(0).map((_, i) => { const z = rnd('az' + i, 0.4, 1.6), px = (rnd('ax' + i, 0, W) + 26 * S(f / 24 + i) + f * 0.35 * z) % W, py = ((rnd('ay' + i, 0, H) + f * up * z * 2) % H + H) % H; return <circle key={i} cx={px} cy={py} r={(k === 'fuego' ? 4 : 5) * z} fill={k === 'fuego' ? '#ffb347' : l.key} opacity={(0.2 + 0.2 * S(f / 9 + i)) * (z > 1.3 ? 0.6 : 1)} />; })}
  </g>;
};

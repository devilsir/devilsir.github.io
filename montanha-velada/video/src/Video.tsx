import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AbsoluteFill, Audio, continueRender, delayRender, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { loadFont as loadCinzel } from '@remotion/google-fonts/Cinzel';
import { loadFont as loadCormorant } from '@remotion/google-fonts/CormorantGaramond';
// @ts-ignore — motor em JS
import { prepareArt, createShot, W, H } from './engine/sim.js';
// @ts-ignore
import { PART as PART1, FPS, TOTAL } from './engine/script.js';
// @ts-ignore
import { PART as PART2 } from './engine/script2.js';
// @ts-ignore
import { PART as PART3 } from './engine/script3.js';

export const PARTS: Record<string, any> = { ParteI: PART1, ParteII: PART2, ParteIII: PART3 };
import './styles.css';

loadCinzel('normal', { weights: ['600', '800'], subsets: ['latin'] });
loadCormorant('normal', { weights: ['500', '600'], subsets: ['latin'] });
loadCormorant('italic', { weights: ['500'], subsets: ['latin'] });

type Hud = {
  bars: number;
  say: null | { text: string; who: string | null; t0: number; t1: number };
  title: null | { big: string; small: string; t0: number; t1: number };
  card: null | { num: string; chap: string; name: string; line: string; t0: number; t1: number; dark: boolean };
  proverbs: { q: string; by: string; t0: number; t1: number }[];
  foe: null | { name: string; line: string; t0: number; t1: number };
  boss: null | { name: string; k: number };
};

const sims: Record<string, any> = {};
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
// entra como tinta (desfoca → nítido) e esmaece ao sair
const inkIn = (t: number, t0: number, t1: number, fadeIn = 1.2, fadeOut = 0.6, delay = 0) => {
  const k = clamp01((t - t0 - delay) / fadeIn);
  const e = 1 - (1 - k) ** 3;
  const out = clamp01((t1 - t) / fadeOut);
  return { opacity: Math.min(e, out), filter: `blur(${(1 - e) * 6}px)`, letterSpacing: `${(1 - e) * 0.06}em` };
};

// borrão de tinta: tela preta com um buraco de borda áspera que abre (k: 0 fechado → 1 aberto)
const Blot: React.FC<{ k: number; id: string }> = ({ k, id }) => {
  if (k >= 1) return null;
  const r = interpolate(k, [0, 1], [0, 1500], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <svg className="blot" width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <defs>
        <filter id={`bf-${id}`} x="-30%" y="-30%" width="160%" height="160%">
          <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="3" seed="9" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="160" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <mask id={`bm-${id}`}>
          <rect width={W} height={H} fill="#fff" />
          {r > 0 && <circle cx={W / 2} cy={H / 2} r={r} fill="#000" filter={`url(#bf-${id})`} />}
        </mask>
      </defs>
      <rect width={W} height={H} fill="#0c0a07" mask={`url(#bm-${id})`} />
    </svg>
  );
};

const Overlay: React.FC<{ hud: Hud; t: number; dark: boolean }> = ({ hud, t, dark }) => {
  const foe = hud.foe && t < hud.foe.t1 + 0.8 ? hud.foe : null;
  const bars = hud.bars;
  const say = hud.say && t < hud.say.t1 + 0.01 ? hud.say : null;
  const title = hud.title && t < hud.title.t1 + 1.4 ? hud.title : null;
  const card = hud.card && t < hud.card.t1 + 1.2 ? hud.card : null;
  const prov = hud.proverbs.find((p) => t >= p.t0 && t < p.t1 + 1);
  return (
    <AbsoluteFill className={dark ? 'dark' : ''}>
      <div className="bar top" style={{ height: bars * 140 }} />
      <div className="bar bottom" style={{ height: bars * 140 }} />
      {card && (
        <div className="card" style={{ opacity: Math.min(clamp01((t - card.t0) / 1.2), clamp01((card.t1 + 1.2 - t) / 1.2)) }}>
          <span className="num">{card.num}</span>
          <p className="chap">{card.chap}</p>
          <h2 style={inkIn(t, card.t0, card.t1 + 1.2, 1.8, 1.2)}>{card.name}</h2>
          <i className="u" style={{ width: `${60 * (1 - (1 - clamp01((t - card.t0 - 0.5) / 1.4)) ** 3)}%` }} />
          <p className="line" style={inkIn(t, card.t0, card.t1 + 1.2, 1.8, 1.2, 0.6)}>{card.line}</p>
        </div>
      )}
      {title && (
        <div className="title" style={{ opacity: Math.min(clamp01((t - title.t0) / 1.4), clamp01((title.t1 + 1.4 - t) / 1.4)) }}>
          <h2 style={inkIn(t, title.t0, title.t1 + 1.4, 2.2, 1.4)}>{title.big}</h2>
          <p style={inkIn(t, title.t0, title.t1 + 1.4, 2, 1.4, 0.9)}>{title.small}</p>
        </div>
      )}
      {prov && (
        <div className="proverb" style={{ opacity: Math.min(clamp01((t - prov.t0) / 1), clamp01((prov.t1 + 1 - t) / 1)) }}>
          <p className="q" style={inkIn(t, prov.t0, prov.t1 + 1, 1.6, 1)}>{prov.q}</p>
          <p className="by">— {prov.by}</p>
        </div>
      )}
      {foe && (
        <div className="foe" style={{ opacity: Math.min(clamp01((t - foe.t0) / 0.8), clamp01((foe.t1 + 0.8 - t) / 0.8)) }}>
          <p className="n" style={inkIn(t, foe.t0, foe.t1 + 0.8, 1.4, 0.8)}>{foe.name}</p>
          {foe.line && <p className="l" style={inkIn(t, foe.t0, foe.t1 + 0.8, 1.4, 0.8, 0.5)}>{foe.line}</p>}
        </div>
      )}
      {hud.boss && bars < 0.3 && (
        <div className="boss"><span>{hud.boss.name}</span><i><b style={{ width: `${hud.boss.k * 100}%` }} /></i></div>
      )}
      {say && (
        <div className="say" style={{ bottom: interpolate(bars, [0, 1], [96, 70]), opacity: Math.min(clamp01((t - say.t0) / 0.55), clamp01((say.t1 - t) / 0.55)) }}>
          {say.who && <p className="who">{say.who}</p>}
          <p className="txt" style={inkIn(t, say.t0, say.t1, 1.2, 0.55)}>{say.text}</p>
        </div>
      )}
    </AbsoluteFill>
  );
};

const Shot: React.FC<{ part: any; shot: any; t: number; frame: number; art: any }> = ({ part, shot, t, frame, art }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  if (!sims[shot.id]) sims[shot.id] = createShot(shot, art);
  const sim = sims[shot.id];
  const local = t - shot.from;
  const hud: Hud = sim.seek(local);
  useLayoutEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (ctx) sim.render(ctx, frame * 7919 + 13);
  });
  // transição em borrão de tinta: fecha no fim do plano, abre no começo do próximo
  const open = clamp01(local / 1.1), close = clamp01((shot.to - t) / 1.1);
  const first = shot === part.SHOTS[0];
  const k = Math.min(first ? 1 : open, close);
  return (
    <AbsoluteFill>
      <canvas ref={ref} width={W} height={H} style={{ width: W, height: H }} />
      <Overlay hud={hud} t={local} dark={!!sim.stage?.dark} />
      <Blot k={k} id="wipe" />
    </AbsoluteFill>
  );
};

const Frame: React.FC = () => (
  <div className="frame"><i /></div>
);

const Opening: React.FC<{ t: number; part: any }> = ({ t, part }) => {
  const OPEN = part.OPEN;
  const draw = (t0: number, d: number) => 1 - (1 - clamp01((t - t0) / d)) ** 3;
  const fade = (t0: number) => {
    const k = clamp01((t - t0) / 1.2);
    return { opacity: k, filter: `blur(${(1 - k) * 8}px)`, transform: `translateY(${(1 - k) * 8}px)` };
  };
  const hole = clamp01((t - OPEN.to) / 1.4);
  const content = clamp01((OPEN.to - 0.3 - t) / 0.8);
  return (
    <AbsoluteFill>
      {hole < 1 && (
        <svg className="blot" width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          <defs>
            <filter id="of" x="-30%" y="-30%" width="160%" height="160%">
              <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="3" seed="4" result="n" />
              <feDisplacementMap in="SourceGraphic" in2="n" scale="170" xChannelSelector="R" yChannelSelector="G" />
            </filter>
            <mask id="om">
              <rect width={W} height={H} fill="#fff" />
              {hole > 0 && <circle cx={W / 2} cy={H / 2} r={1600 * (hole < 0.5 ? 4 * hole ** 3 : 1 - (-2 * hole + 2) ** 3 / 2)} fill="#000" filter="url(#of)" />}
            </mask>
          </defs>
          <rect width={W} height={H} fill="#0e0c09" mask="url(#om)" />
        </svg>
      )}
      {t < OPEN.to + 0.2 && (
        <AbsoluteFill className="intro" style={{ opacity: content, background: 'transparent', justifyContent: 'center', alignItems: 'center' }}>
          <Frame />
          <div className="intro-center">
            <svg className="intro-mark" viewBox="0 0 200 200">
              <path pathLength={1} strokeDasharray="1 2" strokeDashoffset={1 - draw(0.4, 1.4)} d="M100,172 C58,150 48,108 80,80 C106,56 142,72 131,101 C122,124 92,118 97,97" />
              <path pathLength={1} className="m2" strokeDasharray="1 2" strokeDashoffset={1 - draw(1.1, 0.8)} d="M64,62 C92,38 124,34 156,46" />
            </svg>
            <p className="intro-eyebrow" style={fade(1.2)}>{part.open.eyebrow}</p>
            <h1 className="intro-title" style={fade(1.9)}>A Montanha Velada</h1>
            <p className="intro-sub" style={fade(3)}>{part.open.sub}</p>
            <p className="intro-line" style={fade(5)}>{part.open.line}</p>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

const Ending: React.FC<{ t: number; part: any }> = ({ t, part }) => {
  const END = part.END;
  const local = t - END.from;
  const fade = (t0: number) => {
    const k = clamp01((local - t0) / 1.2);
    return { opacity: k * clamp01((END.to - 0.2 - t) / 1.2), filter: `blur(${(1 - k) * 8}px)` };
  };
  return (
    <AbsoluteFill className="intro" style={{ justifyContent: 'center', alignItems: 'center' }}>
      <Frame />
      <div className="intro-center end">
        <p className="intro-eyebrow" style={fade(0.4)}>{part.end.eyebrow ?? 'Continua'}</p>
        <h1 className="intro-title" style={fade(0.9)}>{part.end.title}</h1>
        <p className="intro-sub" style={fade(1.5)}>{part.end.sub}</p>
        <p className="credits" style={fade(3.4)}>
          A Montanha Velada · paisagens, personagens e tinta gerados por código (SVG + Canvas)
          <br />
          Música: “Imperial China Cinematic”, de Shane Ivers — silvermansound.com · CC BY 4.0
        </p>
      </div>
    </AbsoluteFill>
  );
};

export const Movie: React.FC<{ partId: string }> = ({ partId }) => {
  const part = PARTS[partId];
  const { SHOTS, OPEN, END } = part;
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const [art, setArt] = useState<any>(null);
  const [handle] = useState(() => delayRender('Preparando a tinta (arte do jogo)'));
  useEffect(() => {
    prepareArt().then((a: any) => { setArt(a); continueRender(handle); });
  }, [handle]);
  const shot = SHOTS.find((s: any) => t >= s.from && t < s.to);
  const vol = (f: number) => interpolate(f, [0, FPS * 2, (TOTAL - 5) * FPS, TOTAL * FPS - 1], [0, 0.85, 0.85, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ background: '#0c0a07' }}>
      <Audio src={staticFile('tema.mp3')} loop volume={vol} />
      {art && shot && <Shot key={shot.id} part={part} shot={shot} t={t} frame={frame} art={art} />}
      {t < OPEN.to + 1.6 && <Opening t={t} part={part} />}
      {t >= END.from && <Ending t={t} part={part} />}
    </AbsoluteFill>
  );
};

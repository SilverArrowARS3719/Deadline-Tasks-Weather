import type { CSSProperties } from 'react';
import type { CharacterLook } from '../store';
import Character from './Character';
import Particles from './Particles';
import type { Level } from './levels';
import './scene.css';

export type Phase = 'walk' | 'push' | 'clear';

type Props = {
  level: Level;
  look: CharacterLook;
  progress: number; // 0–1 along the path
  intensity?: number;
  phase?: Phase;
  still?: boolean;
  className?: string;
};

export default function WeatherScene({ level, look, progress, intensity = 1, phase = 'walk', still = false, className = '' }: Props) {
  const x = phase === 'walk' ? 4 + progress * 76 : 80;
  const clear = phase === 'clear';
  const darken = Math.max(0, intensity - 1) * 0.7;

  return (
    <div
      className={`scene lvl-${level.level} phase-${phase} ${still ? 'still' : ''} ${className}`}
      role="img"
      aria-label={`Level ${level.level}, ${level.name}. ${clear ? level.pass : `${level.look} ${level.adapt}`}`}
      style={{ '--sky1': level.sky[0], '--sky2': level.sky[1], '--ground': level.ground, '--walk': `${level.pose.walk}s` } as CSSProperties}
    >
      <div className="sky" />
      <div className="far" />
      <div className="weather">
        <Decor n={level.level} />
        <div className="ground" />
        <GroundDecor n={level.level} />
      </div>
      <div className="sunrise" />
      <div className="trail" style={{ width: `${Math.max(0, x - 4)}%` }} />
      <Finish />
      <div className="char-wrap" style={{ left: `${x}%` }}>
        <div className="shadow" />
        <div className="dust" aria-hidden><i /><i /><i /></div>
        <Character look={look} pose={level.pose} mode={clear ? 'cheer' : 'walk'} />
      </div>
      <div className="weather front-fx">
        {level.particles && !clear && <Particles cfg={level.particles} intensity={intensity} still={still} />}
        <FrontDecor n={level.level} />
        <div className="darken" style={{ opacity: darken }} />
      </div>
      {clear && <Burst x={x} />}
      {phase === 'push' && <div className="breakthrough" />}
    </div>
  );
}

const Cloud = ({ x, y, s = 1, c = '#fff', cls = '' }: { x: number; y: number; s?: number; c?: string; cls?: string }) => (
  <g className={`cloud ${cls}`} transform={`translate(${x} ${y}) scale(${s})`} fill={c}>
    <ellipse cx="0" cy="0" rx="70" ry="26" />
    <circle cx="-30" cy="-14" r="28" />
    <circle cx="12" cy="-24" r="36" />
    <circle cx="48" cy="-8" r="24" />
  </g>
);

const Bolt = ({ d, cls = '' }: { d: string; cls?: string }) => (
  <path className={`bolt ${cls}`} d={d} fill="none" stroke="#ffd23f" strokeWidth="5" strokeLinejoin="round" filter="url(#glow)" />
);

function Defs() {
  return (
    <defs>
      <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="4" result="b" />
        <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
      </filter>
      <radialGradient id="sunGlow">
        <stop offset="0" stopColor="#fffbe8" />
        <stop offset=".35" stopColor="#fff2b0" />
        <stop offset="1" stopColor="#ffb347" stopOpacity="0" />
      </radialGradient>
    </defs>
  );
}

function Decor({ n }: { n: number }) {
  return (
    <svg className="decor" viewBox="0 0 1000 450" preserveAspectRatio="xMaxYMax slice" aria-hidden>
      <Defs />
      {n === 1 && (
        <g>
          <circle className="sun-glow" cx="860" cy="70" r="260" fill="url(#sunGlow)" />
          <circle cx="860" cy="70" r="90" fill="#fffdf2" />
          <rect className="haze" x="0" y="300" width="1000" height="80" fill="rgba(255,240,210,.35)" />
        </g>
      )}
      {n === 2 && (
        <g>
          <circle cx="760" cy="110" r="44" fill="rgba(255,226,170,.55)" />
          <path d="M0,370 C150,330 260,345 400,360 C560,375 700,320 1000,350 L1000,450 L0,450 Z" fill="#b07c48" opacity=".7" />
        </g>
      )}
      {n === 3 && (
        <g fill="#5d676f" opacity=".35">
          <rect x="140" y="250" width="8" height="120" />
          <circle cx="144" cy="240" r="40" />
          <rect x="720" y="230" width="10" height="140" />
          <circle cx="725" cy="215" r="55" />
        </g>
      )}
      {n === 4 && (
        <g>
          <Cloud x={300} y={90} c="#cfd4d9" cls="race" />
          <Cloud x={700} y={140} s={1.3} c="#b7bdc4" cls="race r2" />
          <Cloud x={1000} y={70} s={0.9} c="#dde1e5" cls="race r3" />
          <g className="sway-tree" style={{ transformOrigin: '850px 370px' }}>
            <path d="M850,370 C845,320 838,290 830,250" stroke="#4a3a28" strokeWidth="12" fill="none" />
            <circle cx="820" cy="235" r="50" fill="#47603a" />
          </g>
        </g>
      )}
      {n === 5 && (
        <g>
          <Cloud x={200} y={50} s={1.6} c="#6b747d" />
          <Cloud x={600} y={40} s={1.9} c="#5d666f" />
          <Cloud x={950} y={60} s={1.5} c="#707982" />
        </g>
      )}
      {n === 6 && (
        <g>
          <Cloud x={150} y={40} s={2} c="#3c4650" />
          <Cloud x={520} y={30} s={2.3} c="#333d47" />
          <Cloud x={900} y={45} s={2} c="#414b55" />
          <path d="M880,372 L1000,330 L1000,450 L880,450 Z" fill="#4a5a3a" />
        </g>
      )}
      {n === 7 && (
        <g>
          <Cloud x={150} y={40} s={2.2} c="#1d2228" />
          <Cloud x={500} y={20} s={2.6} c="#171b20" />
          <Cloud x={880} y={40} s={2.3} c="#20262d" />
          <Bolt cls="b7" d="M640,60 L610,150 L650,150 L600,280 L640,260 L590,370" />
        </g>
      )}
      {n === 8 && (
        <g fill="#fff" opacity=".85">
          <path d="M0,380 C120,340 220,350 300,372 C420,330 520,345 640,368 C760,335 880,340 1000,360 L1000,450 L0,450 Z" />
        </g>
      )}
      {n === 9 && (
        <g>
          <g className="swirl" style={{ transformOrigin: '700px 60px' }}>
            {[120, 220, 330, 450].map((r) => (
              <circle key={r} cx="700" cy="60" r={r} fill="none" stroke="rgba(160,190,170,.18)" strokeWidth="26" strokeDasharray="120 80" />
            ))}
          </g>
          {[180, 520, 860].map((x, i) => (
            <g key={x} className={`bent-tree t${i}`} style={{ transformOrigin: `${x}px 372px` }}>
              <path d={`M${x},372 C${x - 10},330 ${x - 40},300 ${x - 90},285`} stroke="#2e2418" strokeWidth="12" fill="none" />
              <ellipse cx={x - 110} cy={280} rx="60" ry="26" fill="#2f4a36" />
            </g>
          ))}
        </g>
      )}
      {n === 10 && <Tornado />}
    </svg>
  );
}

function Tornado() {
  const rings = Array.from({ length: 11 }, (_, i) => i);
  return (
    <g className="tornado" style={{ transformOrigin: '700px 380px' }}>
      <g className="funnel">
        {rings.map((i) => {
          const y = 20 + i * 34;
          const rx = 190 - i * 16.5;
          return (
            <ellipse
              key={i}
              className={`ring ${i % 2 ? 'rev' : ''}`}
              cx={700 + Math.sin(i) * 10}
              cy={y}
              rx={rx}
              ry={14 + rx * 0.08}
              fill="rgba(110,108,118,.55)"
              stroke="rgba(190,186,196,.6)"
              strokeWidth="6"
              strokeDasharray="40 22"
            />
          );
        })}
      </g>
      <Bolt cls="b10 z1" d="M690,40 L660,120 L700,125 L655,230 L690,226 L665,320" />
      <Bolt cls="b10 z2" d="M760,70 L735,150 L770,150 L730,250" />
      <Bolt cls="b10 z3" d="M640,90 L668,170 L640,175 L672,260" />
      <g className="orbit">
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} className={`deb o${i}`} x="696" y={110 + i * 50} width="12" height="8" fill="#4a4250" />
        ))}
      </g>
      <g className="sparks">
        {Array.from({ length: 14 }, (_, i) => (
          <circle key={i} className="spark" cx="700" cy="200" r="4" fill="#ffd23f" style={{ '--a': `${i * 25.7}deg` } as CSSProperties} />
        ))}
      </g>
    </g>
  );
}

function GroundDecor({ n }: { n: number }) {
  return (
    <svg className="ground-decor" viewBox="0 0 1000 80" preserveAspectRatio="none" aria-hidden>
      {n === 1 && (
        <g stroke="#7d5530" strokeWidth="2" fill="none">
          <path d="M60,20 l20,12 l-6,18 l22,10 M300,30 l-14,14 l20,8 l-4,16 M520,14 l18,16 l-10,14 M760,26 l-16,10 l12,18 l18,6 M900,40 l14,12" />
        </g>
      )}
      {n === 3 && <rect width="1000" height="80" fill="rgba(235,245,255,.45)" />}
      {n === 5 && (
        <g fill="#5d6e7a">
          {[120, 420, 700, 900].map((x) => (
            <g key={x}>
              <ellipse cx={x} cy="40" rx="60" ry="9" />
              <ellipse className="ripple" cx={x} cy="40" rx="20" ry="3" fill="none" stroke="#a9b9c4" strokeWidth="1.5" />
            </g>
          ))}
        </g>
      )}
      {n === 8 && <rect width="1000" height="80" fill="#fff" opacity=".6" />}
    </svg>
  );
}

function FrontDecor({ n }: { n: number }) {
  if (n === 1) return <div className="heat-shimmer" />;
  if (n === 2) return <div className="dust-haze" />;
  if (n === 3)
    return (
      <>
        <div className="fog f1" />
        <div className="fog f2" />
        <div className="frost" />
      </>
    );
  if (n === 6) return <div className="flood"><div className="wave" /></div>;
  if (n === 7 || n === 10) return <div className="flash" />;
  if (n === 8)
    return (
      <>
        <div className="whiteout" />
        <div className="frost" />
      </>
    );
  return null;
}

const Finish = () => (
  <svg className="finish" viewBox="0 0 60 120" aria-hidden>
    <line x1="10" y1="8" x2="10" y2="118" stroke="#e6e0d2" strokeWidth="4" strokeLinecap="round" />
    <path className="flag" d="M12,10 L54,18 L12,36 Z" fill="#702e8f" stroke="#e6e0d2" strokeWidth="2" strokeLinejoin="round" />
    <circle cx="10" cy="7" r="4" fill="#ffd23f" />
  </svg>
);

const COLORS = ['#ffd23f', '#e6e0d2', '#b06ad6', '#fff6d0'];
const Burst = ({ x }: { x: number }) => (
  <div className="burst" style={{ left: `${x}%` }} aria-hidden>
    {Array.from({ length: 26 }, (_, i) => (
      <i key={i} style={{ '--a': `${i * 13.8}deg`, '--d': `${90 + ((i * 37) % 110)}px`, '--c': COLORS[i % 4], '--dl': `${(i % 5) * 0.05}s` } as CSSProperties} />
    ))}
  </div>
);

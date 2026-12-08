import type { CSSProperties } from 'react';
import type { CharacterLook } from '../store';
import type { ArmAnim, Fx, LegAnim, Level, Prop } from './levels';
import './character.css';

// Side profile, facing right. Joints in viewBox units: shoulder 50,52 · elbow 50,74 · hip 50,100 · knee 50,132.
const OUT = "rgba(0,0,0,.38)"; // limb outline so arms read against the torso
const O = (x: number, y: number): CSSProperties => ({ transformOrigin: `${x}px ${y}px` });

type Mode = 'walk' | 'cheer' | 'idle';

type Props = { look: CharacterLook; pose: Level['pose']; mode?: Mode; label?: string };

export default function Character({ look, pose, mode = 'walk', label }: Props) {
  const cheer = mode === 'cheer';
  const front: ArmAnim | 'cheer' = cheer ? 'cheer' : pose.front;
  const back: ArmAnim | 'cheer' = cheer ? 'cheer' : pose.back;
  const legs: LegAnim | 'still' = mode === 'walk' ? pose.legs : 'still';
  const fx: Fx[] = cheer ? [] : pose.fx;
  const props: Prop[] = cheer ? pose.props.filter((p) => p !== 'umbrella') : pose.props;
  const sleeve = look.shirt === 'tee' ? look.skin : look.shirtColor;
  const lean = cheer ? 0 : pose.lean;

  const cls = ['char', `legs-${legs}`, ...fx.map((f) => `fx-${f}`), cheer && 'cheering'].filter(Boolean).join(' ');

  return (
    <svg
      className={cls}
      viewBox="0 0 100 170"
      overflow="visible"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      style={{ '--walk': `${pose.walk}s`, '--lean': `${lean}deg` } as CSSProperties}
    >
      <g className="char-body" style={O(50, 168)}>
        <g className="char-bob">
          <Arm which="back" anim={back} sleeve={sleeve} look={look} />
          <Leg which="back" anim={legs} look={look} />
          <Leg which="front" anim={legs} look={look} />
          <Hips look={look} />
          <Torso look={look} />
          <Head look={look} props={props} fx={fx} panting={pose.fx.includes('sweat') && !cheer} />
          <Arm
            which="front"
            anim={front}
            sleeve={sleeve}
            look={look}
            umbrella={props.includes('umbrella')}
          />
        </g>
      </g>
    </svg>
  );
}

function Arm({ which, anim, sleeve, look, umbrella }: {
  which: 'front' | 'back'; anim: string; sleeve: string; look: CharacterLook; umbrella?: boolean;
}) {
  const tee = look.shirt === 'tee';
  return (
    <g className={`arm ${which} a-${anim}`} style={O(50, 52)}>
      <line x1="50" y1="52" x2="50" y2="74" stroke={OUT} strokeWidth="11.5" strokeLinecap="round" />
      <line x1="50" y1="52" x2="50" y2="74" stroke={sleeve} strokeWidth="9" strokeLinecap="round" />
      {tee && <line x1="50" y1="52" x2="50" y2="62" stroke={look.shirtColor} strokeWidth="10.5" strokeLinecap="round" />}
      <g className="fore" style={O(50, 74)}>
        <line x1="50" y1="74" x2="50" y2="93" stroke={OUT} strokeWidth="10.5" strokeLinecap="round" />
        <line x1="50" y1="74" x2="50" y2="93" stroke={sleeve} strokeWidth="8" strokeLinecap="round" />
        <circle cx="50" cy="95" r="5.8" fill={OUT} />
        <circle cx="50" cy="95" r="4.6" fill={look.skin} />
        {umbrella && <Umbrella />}
      </g>
    </g>
  );
}

function Umbrella() {
  // Counter-rotated so the canopy stays roughly upright while the arm holds it forward.
  return (
    <g transform="translate(50 95) rotate(172)">
      <line x1="0" y1="6" x2="0" y2="-30" stroke="#2a2a2a" strokeWidth="2" />
      <path d="M-34,-28 Q0,-62 34,-28 Q26,-34 17,-28 Q9,-35 0,-28 Q-9,-35 -17,-28 Q-26,-34 -34,-28 Z" fill="#702e8f" stroke="#3d1550" strokeWidth="1.5" />
      <path d="M0,6 q0,5 -4,5" stroke="#2a2a2a" strokeWidth="2" fill="none" />
    </g>
  );
}

function Leg({ which, anim, look }: { which: 'front' | 'back'; anim: string; look: CharacterLook }) {
  const thigh = look.bottom === 'skirt' ? look.skin : look.bottomColor;
  const shin = look.bottom === 'trousers' ? look.bottomColor : look.skin;
  return (
    <g className={`leg ${which} l-${anim}`} style={O(50, 100)}>
      <line x1="50" y1="100" x2="50" y2="132" stroke={OUT} strokeWidth="13" strokeLinecap="round" />
      <line x1="50" y1="100" x2="50" y2="132" stroke={thigh} strokeWidth="11" strokeLinecap="round" />
      <g className="shin" style={O(50, 132)}>
        <line x1="50" y1="132" x2="50" y2="160" stroke={OUT} strokeWidth="11" strokeLinecap="round" />
        <line x1="50" y1="132" x2="50" y2="160" stroke={shin} strokeWidth="9" strokeLinecap="round" />
        <Shoe look={look} />
      </g>
    </g>
  );
}

function Shoe({ look }: { look: CharacterLook }) {
  const c = look.shoeColor;
  if (look.shoes === 'boots')
    return (
      <g>
        <path d="M44,148 L56,148 L57,158 C64,159 67,162 67,167 L44,167 Z" fill={c} />
        <rect x="44" y="165" width="23" height="3" rx="1.5" fill="#1a1a1a" />
      </g>
    );
  if (look.shoes === 'sandals')
    return (
      <g>
        <path d="M45,159 C55,158 63,160 65,165 L45,165 Z" fill={look.skin} />
        <rect x="44" y="165" width="23" height="3" rx="1.5" fill={c} />
        <path d="M48,160 L58,164 M55,159 L52,165" stroke={c} strokeWidth="2" />
      </g>
    );
  return (
    <g>
      <path d="M44,157 L57,157 C64,158 67,161 67,166 L44,166 Z" fill={c} />
      <rect x="44" y="165" width="24" height="3" rx="1.5" fill="#f4f1ea" stroke="#999" strokeWidth=".5" />
    </g>
  );
}

function Hips({ look }: { look: CharacterLook }) {
  if (look.bottom === 'skirt') return <path d="M38,90 L62,90 L68,120 L32,120 Z" fill={look.bottomColor} />;
  return <rect x="39" y="88" width="22" height="18" rx="7" fill={look.bottomColor} />;
}

function Torso({ look }: { look: CharacterLook }) {
  const girl = look.gender === 'girl';
  const d = girl
    ? 'M41,47 C38,60 42,72 41,80 C40,86 39,90 39,94 L61,94 C61,90 60,86 59,80 C58,72 63,60 60,47 Z'
    : 'M39,47 C37,62 39,80 39,94 L61,94 C61,80 63,62 61,47 Z';
  return (
    <g>
      <rect x="46" y="40" width="9" height="10" fill={look.skin} />
      <path d={d} fill={look.shirtColor} stroke={OUT} strokeWidth="1.5" />
      {look.shirt === 'hoodie' && (
        <>
          <path d="M38,47 C33,49 34,58 41,58 L46,48 Z" fill={look.shirtColor} style={{ filter: 'brightness(.8)' }} />
          <path d="M48,78 L60,78 L60,88 L50,88 Z" fill="rgba(0,0,0,.16)" />
          <line x1="57" y1="50" x2="58" y2="62" stroke="#f4f1ea" strokeWidth="1.2" />
        </>
      )}
      {look.shirt === 'longsleeve' && <rect x="39" y="90" width="22" height="4" fill="rgba(0,0,0,.18)" />}
    </g>
  );
}

const HAIR_CAP =
  'M37,34 C35,18 48,11 60,13 C66,14 69,19 68,23 C60,19 51,20 47,26 C45,30 44,36 42,43 Z';

function Hair({ look }: { look: CharacterLook }) {
  const c = look.hairColor;
  switch (look.hair) {
    case 'buzz':
      return <path d="M38,32 C37,19 50,14 62,16 C66,17 67,19 67,21 C58,19 49,20 45,26 C43,29 42,32 41,35 Z" fill={c} opacity=".85" />;
    case 'curly':
      return (
        <g fill={c}>
          {[[40, 22, 7], [47, 16, 7.5], [56, 14, 7], [63, 17, 5.5], [37, 31, 6.5], [39, 40, 5.5], [45, 26, 6]].map(([x, y, r]) => (
            <circle key={`${x}${y}`} cx={x} cy={y} r={r} />
          ))}
        </g>
      );
    case 'long':
      return (
        <g fill={c}>
          <path d={HAIR_CAP} />
          <path className="hair-flow" style={O(40, 26)} d="M37,26 C31,42 33,58 39,66 L48,62 C44,54 43,44 45,32 Z" />
        </g>
      );
    case 'ponytail':
      return (
        <g fill={c}>
          <path className="hair-flow" style={O(38, 24)} d="M38,22 C27,22 22,34 25,50 C29,44 31,36 38,30 Z" />
          <circle cx="37.5" cy="24" r="2.6" fill="#702e8f" />
          <path d={HAIR_CAP} />
        </g>
      );
    default:
      return <path d="M36,36 C33,17 48,9 61,12 C68,13 71,19 69,24 C61,19 52,20 48,26 C46,30 45,36 43,42 Z" fill={c} />;
  }
}

function Head({ look, props, fx, panting }: { look: CharacterLook; props: Prop[]; fx: Fx[]; panting: boolean }) {
  const squint = fx.includes('squint');
  const scarf = props.includes('scarf');
  return (
    <g className="head">
      <circle cx="52" cy="30" r="15" fill={look.skin} stroke={OUT} strokeWidth="1.2" />
      {/* nose */}
      <path d="M66,27 C70,30 69,33 66,34" fill={look.skin} stroke="rgba(0,0,0,.18)" strokeWidth=".8" />
      <ellipse cx="49" cy="31" rx="2.6" ry="3.4" fill={look.skin} stroke="rgba(0,0,0,.2)" strokeWidth=".8" />
      {squint ? (
        <path d="M58,28 L63,27.5" stroke="#1b1b1b" strokeWidth="1.6" strokeLinecap="round" />
      ) : (
        <circle className="eye" cx="60.5" cy="27.5" r="1.7" fill="#1b1b1b" />
      )}
      {look.gender === 'girl' && !squint && <path d="M61.5,26 L64,24.6 M62,27 L64.6,26.4" stroke="#1b1b1b" strokeWidth=".8" />}
      <path d="M57,23.5 L62,23" stroke={look.hairColor} strokeWidth="1.3" strokeLinecap="round" />
      {!scarf &&
        (panting ? (
          <g>
            <ellipse cx="63" cy="38" rx="2.2" ry="2.6" fill="#5a1d1d" />
            <ellipse className="tongue" cx="63.6" cy="40" rx="1.6" ry="1.4" fill="#e0707a" />
          </g>
        ) : (
          <path d="M60,38.5 Q62.5,39.5 64.5,38" stroke="#5a2a2a" strokeWidth="1.2" fill="none" strokeLinecap="round" />
        ))}
      {props.includes('hood') ? (
        <path d="M34,36 C30,14 50,6 62,10 C70,13 72,20 70,22 C62,17 52,18 48,26 C46,32 46,40 48,46 L38,48 Z" fill={look.shirtColor} stroke="rgba(0,0,0,.22)" strokeWidth="1" />
      ) : (
        <Hair look={look} />
      )}
      {props.includes('cap') && (
        <g className="cap">
          <path d="M37,25 C36,12 52,8 63,14 C66,16 67,19 67,21 L38,24 Z" fill="#c2402f" />
          <path d="M60,19 L77,20 C77,22 72,23 66,23 L60,22 Z" fill="#8f2a1e" />
        </g>
      )}
      {scarf && (
        <g>
          <path d="M46,34 L67,33 C68,38 67,42 64,45 L46,46 Z" fill="#b3263a" />
          <path className="scarf-tail" style={O(46, 42)} d="M46,40 L28,44 L30,49 L46,46 Z" fill="#8e1c2d" />
        </g>
      )}
      {fx.includes('sweat') && (
        <g className="sweat">
          {[0, 1, 2, 3].map((i) => (
            <path key={i} className={`drop d${i}`} d="M0,-3 C2,0 2,2 0,3 C-2,2 -2,0 0,-3 Z" fill="#8fd3ff" transform={`translate(${44 + i * 5} ${18 + (i % 2) * 4})`} />
          ))}
        </g>
      )}
      {fx.includes('breath') && (
        <g className="breath">
          <circle className="puff p0" cx="70" cy="38" r="3" fill="rgba(255,255,255,.75)" />
          <circle className="puff p1" cx="72" cy="36" r="2.2" fill="rgba(255,255,255,.7)" />
        </g>
      )}
    </g>
  );
}

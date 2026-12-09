import { useEffect, useState, type CSSProperties } from 'react';
import type { CharacterLook } from '../store';
import { LEVELS } from '../weather/levels';
import WeatherScene from '../weather/WeatherScene';

export default function Hero({ look, still, onStart }: { look: CharacterLook; still: boolean; onStart: () => void }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (still) return;
    const t = setInterval(() => setI((n) => (n + 1) % LEVELS.length), 3800);
    return () => clearInterval(t);
  }, [still]);
  const lvl = LEVELS[i];

  return (
    <div className={`hero ambient ${still ? "calm" : ""}`} style={{ "--amb": lvl.sky[1] } as CSSProperties}>
      <div className="hero-copy">
        <p className="eyebrow">Deadline Weather</p>
        <h1>
          Every deadline is a storm.
          <br />
          <span className="accent-underline">Walk through it.</span>
        </h1>
        <p className="lede">
          Log a task, rate how hard it is from 1 to 10, and watch it turn into weather, from a scorching heatwave to a
          lightning tornado. Your character walks toward the deadline every day. Finish it, reflect, and break through.
        </p>
        <button className="btn primary big" onClick={onStart}>Start your journey</button>
      </div>
      <div className="hero-scene">
        <WeatherScene key={lvl.level} level={lvl} look={look} progress={0.42} still={still} />
        <p className="scene-caption">
          <span aria-hidden>{lvl.icon}</span> Level {lvl.level}: {lvl.name}
        </p>
      </div>
    </div>
  );
}

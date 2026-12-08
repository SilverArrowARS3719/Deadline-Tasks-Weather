import { useEffect, useState } from 'react';
import type { CharacterLook, Task } from '../store';
import { progress } from '../logic';
import type { Level } from '../weather/levels';
import WeatherScene, { type Phase } from '../weather/WeatherScene';

type Props = { task: Task; level: Level; look: CharacterLook; still: boolean; onDone: () => void };

export default function PassThrough({ task, level, look, still, onDone }: Props) {
  const [phase, setPhase] = useState<Phase>('walk');

  useEffect(() => {
    if (still) { setPhase('clear'); return; }
    const a = setTimeout(() => setPhase('push'), 400); // let the scene paint before marching
    const b = setTimeout(() => setPhase('clear'), 3600);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, [still]);

  const clear = phase === 'clear';
  return (
    <div className="pass">
      <WeatherScene level={level} look={look} progress={progress(task)} intensity={1.15} phase={phase} still={still} />
      <div className={`pass-caption ${clear ? 'show' : ''}`} aria-live="polite">
        {clear && (
          <>
            <p className="eyebrow">{level.icon} Level {level.level} · {level.name}</p>
            <h1>Task cleared: {task.name}</h1>
            <p className="lede">{level.pass}</p>
            <button className="btn primary big" onClick={onDone} autoFocus>Back to my journey</button>
          </>
        )}
      </div>
    </div>
  );
}

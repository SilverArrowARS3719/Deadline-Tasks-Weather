import type { Task } from '../store';
import { streak } from '../logic';
import { LEVELS } from '../weather/levels';

export default function Gallery({ tasks }: { tasks: Task[] }) {
  const done = tasks.filter((t) => t.completedAt);
  const s = streak(tasks);
  return (
    <div className="gallery">
      <h1>Sky gallery</h1>
      <div className="stats">
        <div className="stat"><strong>{done.length}</strong><span className="muted small">storms cleared</span></div>
        <div className="stat"><strong>{s}</strong><span className="muted small">day streak</span></div>
        <div className="stat"><strong>{new Set(done.map((t) => t.difficulty)).size}/10</strong><span className="muted small">weathers collected</span></div>
      </div>
      <ul className="stamps">
        {LEVELS.map((l) => {
          const n = done.filter((t) => t.difficulty === l.level).length;
          return (
            <li key={l.level} className={`stamp ${n ? 'earned' : 'locked'}`} style={{ background: n ? `linear-gradient(${l.sky[0]}, ${l.sky[1]})` : undefined }}>
              <span className="stamp-icon" aria-hidden>{l.icon}</span>
              <strong>{l.name}</strong>
              <span className="small">Level {l.level} · {n ? `cleared ×${n}` : 'not yet'}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

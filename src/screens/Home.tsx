import type { CharacterLook, Check, Task } from '../store';
import { daysLeft, intensity, progress, stormLoad, ymd } from '../logic';
import { levelFor } from '../weather/levels';
import WeatherScene from '../weather/WeatherScene';

type Props = {
  tasks: Task[];
  open: Task[];
  selected: Task | null;
  look: CharacterLook;
  still: boolean;
  onSelect: (t: Task) => void;
  onUpdate: (t: Task) => void;
  onEdit: (t: Task) => void;
  onDelete: (t: Task) => void;
  onComplete: (t: Task) => void;
  onAdd: () => void;
};

const dueText = (t: Task) => {
  const n = daysLeft(t);
  if (n < 0) return `Overdue by ${-n} day${n === -1 ? '' : 's'}`;
  if (n === 0) return 'Due today';
  if (n === 1) return 'Due tomorrow';
  return `${n} days left`;
};

export default function Home(p: Props) {
  if (!p.selected)
    return (
      <section className="empty">
        <Forecast tasks={p.tasks} />
        <h1>Clear skies.</h1>
        <p className="lede">No deadlines yet. Add one and see what weather it brings.</p>
        <button className="btn primary big" onClick={p.onAdd}>Add a task</button>
      </section>
    );

  const t = p.selected;
  const lvl = levelFor(t.difficulty);
  const k = intensity(t);

  const toggle = (field: 'materials' | 'subtasks', i: number) => {
    const list: Check[] = t[field].map((c, j) => (j === i ? { ...c, done: !c.done } : c));
    p.onUpdate({ ...t, [field]: list });
  };

  return (
    <div className="home">
      <Forecast tasks={p.tasks} />

      <section aria-labelledby="journey-title">
        <WeatherScene key={t.id} level={lvl} look={p.look} progress={progress(t)} intensity={k} still={p.still} />
        <div className="scene-meta">
          <span className="badge" aria-hidden>{lvl.icon}</span>
          <div>
            <h1 id="journey-title">{t.name}</h1>
            <p className="muted">
              Level {t.difficulty}: {lvl.name} · {dueText(t)} · due {new Date(`${t.dueDate}T12:00`).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })}
              {t.subject && <> · {t.subject}</>}
            </p>
            {k > 1.05 && <p className="warn">The storm is building. Nothing's started and the deadline is close. Log some progress to calm it.</p>}
            {k < 0.95 && <p className="calm">Your progress is calming the weather.</p>}
          </div>
        </div>
      </section>

      <div className="home-grid">
        <section className="panel" aria-label="Task details">
          {t.materials.length > 0 && (
            <fieldset className="checklist">
              <legend>Pack your materials</legend>
              {t.materials.map((m, i) => (
                <label key={i} className={m.done ? 'done' : ''}>
                  <input type="checkbox" checked={m.done} onChange={() => toggle('materials', i)} /> {m.text}
                </label>
              ))}
            </fieldset>
          )}
          {t.subtasks.length > 0 && (
            <fieldset className="checklist">
              <legend>Checkpoints <span className="muted">(each one moves you forward and weakens the storm)</span></legend>
              {t.subtasks.map((s, i) => (
                <label key={i} className={s.done ? 'done' : ''}>
                  <input type="checkbox" checked={s.done} onChange={() => toggle('subtasks', i)} /> {s.text}
                </label>
              ))}
            </fieldset>
          )}
          <div className="row wrap">
            <button className="btn primary" onClick={() => p.onComplete(t)}>I've finished it</button>
            <button className="btn" onClick={() => p.onUpdate({ ...t, lastProgressAt: new Date().toISOString() })}>Log progress</button>
            <button className="btn ghost" onClick={() => p.onEdit(t)}>Edit</button>
            <button className="btn ghost danger" onClick={() => p.onDelete(t)}>Delete</button>
          </div>
          {t.lastProgressAt && <p className="muted small">Last progress: {new Date(t.lastProgressAt).toLocaleString()}</p>}
        </section>

        <section className="panel" aria-labelledby="upcoming-title">
          <h2 id="upcoming-title">Up ahead</h2>
          <ul className="upcoming">
            {p.open.map((u) => {
              const l = levelFor(u.difficulty);
              return (
                <li key={u.id}>
                  <button className={`upcoming-item ${u.id === t.id ? 'active' : ''}`} onClick={() => p.onSelect(u)} aria-current={u.id === t.id}>
                    <span className="badge sm" aria-hidden>{l.icon}</span>
                    <span className="grow">
                      <strong>{u.name}</strong>
                      <span className="muted small">{l.name} · {dueText(u)}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          <button className="btn ghost" onClick={p.onAdd}>+ Add another task</button>
        </section>
      </div>
    </div>
  );
}

function Forecast({ tasks }: { tasks: Task[] }) {
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return d;
  });
  return (
    <section className="forecast" aria-label="7-day storm forecast">
      {days.map((d, i) => {
        const load = stormLoad(tasks, ymd(d));
        const l = load ? levelFor(Math.min(10, load)) : null;
        return (
          <div key={i} className={`fc-day ${load >= 10 ? 'severe' : ''}`}>
            <span className="small muted">{i === 0 ? 'Today' : d.toLocaleDateString(undefined, { weekday: 'short' })}</span>
            <span className="fc-icon" aria-hidden>{l ? l.icon : '·'}</span>
            <span className="small">{l ? `Load ${load}` : 'Clear'}</span>
            {l && <span className="sr-only">{l.name}</span>}
          </div>
        );
      })}
    </section>
  );
}

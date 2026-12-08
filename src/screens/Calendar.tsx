import { useState } from 'react';
import type { Task } from '../store';
import { ymd } from '../logic';
import { levelFor } from '../weather/levels';

export default function Calendar({ tasks, onOpen }: { tasks: Task[]; onOpen: (t: Task) => void }) {
  const [month, setMonth] = useState(() => { const d = new Date(); d.setDate(1); return d; });
  const [picked, setPicked] = useState(ymd(new Date()));
  const today = ymd(new Date());

  const first = new Date(month);
  const offset = (first.getDay() + 6) % 7; // Monday first
  const daysIn = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells = Array.from({ length: Math.ceil((offset + daysIn) / 7) * 7 }, (_, i) => {
    const n = i - offset + 1;
    return n >= 1 && n <= daysIn ? new Date(month.getFullYear(), month.getMonth(), n) : null;
  });
  const shift = (k: number) => setMonth((m) => new Date(m.getFullYear(), m.getMonth() + k, 1));
  const onDay = (d: string) => tasks.filter((t) => t.dueDate === d);
  const pickedTasks = onDay(picked);

  return (
    <div className="calendar-screen">
      <div className="row between">
        <h1>{month.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</h1>
        <div className="row">
          <button className="btn ghost" onClick={() => shift(-1)} aria-label="Previous month">←</button>
          <button className="btn ghost" onClick={() => { const d = new Date(); d.setDate(1); setMonth(d); setPicked(today); }}>Today</button>
          <button className="btn ghost" onClick={() => shift(1)} aria-label="Next month">→</button>
        </div>
      </div>

      <div className="cal-grid" role="grid" aria-label="Deadlines this month">
        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => <div key={d} className="cal-head" role="columnheader">{d}</div>)}
        {cells.map((d, i) => {
          if (!d) return <div key={i} className="cal-cell blank" />;
          const key = ymd(d);
          const ts = onDay(key);
          return (
            <button
              key={i}
              role="gridcell"
              className={`cal-cell ${key === today ? 'today' : ''} ${key === picked ? 'picked' : ''}`}
              aria-label={`${d.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}, ${ts.length} task${ts.length === 1 ? '' : 's'}`}
              aria-selected={key === picked}
              onClick={() => setPicked(key)}
            >
              <span className="cal-num">{d.getDate()}</span>
              <span className="cal-icons" aria-hidden>
                {ts.map((t) => <span key={t.id} className={t.completedAt ? 'faded' : ''}>{levelFor(t.difficulty).icon}</span>)}
              </span>
            </button>
          );
        })}
      </div>

      <section className="panel">
        <h2>{new Date(`${picked}T12:00`).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}</h2>
        {pickedTasks.length === 0 ? (
          <p className="muted">Nothing due. Clear skies.</p>
        ) : (
          <ul className="upcoming">
            {pickedTasks.map((t) => {
              const l = levelFor(t.difficulty);
              return (
                <li key={t.id}>
                  <button className="upcoming-item" disabled={!!t.completedAt} onClick={() => onOpen(t)}>
                    <span className="badge sm" aria-hidden>{l.icon}</span>
                    <span className="grow">
                      <strong>{t.name}</strong>
                      <span className="muted small">{l.name}{t.completedAt ? ' · cleared ✓' : ''}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}

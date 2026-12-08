import { useState } from 'react';
import type { Task } from '../store';
import { levelFor } from '../weather/levels';

export default function Journal({ tasks }: { tasks: Task[] }) {
  const done = tasks.filter((t) => t.completedAt && t.reflection).sort((a, b) => b.completedAt!.localeCompare(a.completedAt!));
  const subjects = [...new Set(done.map((t) => t.subject).filter(Boolean))].sort();
  const [subject, setSubject] = useState('');
  const shown = subject ? done.filter((t) => t.subject === subject) : done;

  return (
    <div className="journal">
      <div className="row between wrap">
        <h1>Reflection journal</h1>
        {subjects.length > 0 && (
          <label className="field inline">
            <span>Subject</span>
            <select value={subject} onChange={(e) => setSubject(e.target.value)}>
              <option value="">All subjects</option>
              {subjects.map((s) => <option key={s}>{s}</option>)}
            </select>
          </label>
        )}
      </div>
      {shown.length === 0 && <p className="muted">Finish a task and your reflections will collect here, ready to reread before the next test.</p>}
      <div className="journal-list">
        {shown.map((t) => {
          const l = levelFor(t.difficulty);
          return (
            <article key={t.id} className="panel">
              <header className="row">
                <span className="badge sm" aria-hidden>{l.icon}</span>
                <div>
                  <h2>{t.name}</h2>
                  <p className="muted small">{t.subject && `${t.subject} · `}{l.name} · cleared {new Date(t.completedAt!).toLocaleDateString()}</p>
                </div>
              </header>
              <dl>
                <dt>Learned</dt><dd>{t.reflection!.learned}</dd>
                <dt>Not learned yet</dt><dd>{t.reflection!.notLearned}</dd>
                <dt>To improve</dt><dd>{t.reflection!.improve}</dd>
              </dl>
            </article>
          );
        })}
      </div>
    </div>
  );
}

import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { Reflection, Task } from '../store';
import { levelFor } from '../weather/levels';

const QUESTIONS: [keyof Reflection, string][] = [
  ['learned', 'What have you learned from it?'],
  ['notLearned', "What haven't you learned yet?"],
  ['improve', 'What can you improve next time?'],
];

export default function ReflectionModal({ task, onSubmit, onCancel }: { task: Task; onSubmit: (r: Reflection) => void; onCancel: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [r, setR] = useState<Reflection>({ learned: '', notLearned: '', improve: '' });
  const ready = QUESTIONS.every(([k]) => r[k].trim());

  useEffect(() => {
    ref.current?.showModal();
  }, []);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (ready) onSubmit({ learned: r.learned.trim(), notLearned: r.notLearned.trim(), improve: r.improve.trim() });
  };

  return (
    <dialog ref={ref} className="modal" onCancel={onCancel} aria-labelledby="reflect-title">
      <form onSubmit={submit}>
        <p className="eyebrow">{levelFor(task.difficulty).icon} Before you break through</p>
        <h2 id="reflect-title">Reflect on “{task.name}”</h2>
        {QUESTIONS.map(([k, q]) => (
          <label key={k} className="field">
            <span>{q}</span>
            <textarea rows={3} value={r[k]} required onChange={(e) => setR({ ...r, [k]: e.target.value })} />
          </label>
        ))}
        {!ready && <p className="muted small">Answer all three to get past the storm.</p>}
        <div className="row">
          <button type="submit" className="btn primary big" disabled={!ready}>Get past it</button>
          <button type="button" className="btn ghost" onClick={onCancel}>Not yet</button>
        </div>
      </form>
    </dialog>
  );
}

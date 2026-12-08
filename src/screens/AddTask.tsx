import { useState, type CSSProperties, type FormEvent } from 'react';
import { newId, type CharacterLook, type Check, type Task } from '../store';
import { ymd } from '../logic';
import { levelFor } from '../weather/levels';
import WeatherScene from '../weather/WeatherScene';

type Props = { initial: Task | null; look: CharacterLook; still: boolean; onSave: (t: Task) => void; onCancel: () => void };

export default function AddTask({ initial, look, still, onSave, onCancel }: Props) {
  const [name, setName] = useState(initial?.name ?? '');
  const [subject, setSubject] = useState(initial?.subject ?? '');
  const [difficulty, setDifficulty] = useState(initial?.difficulty ?? 5);
  const [dueDate, setDueDate] = useState(initial?.dueDate ?? '');
  const [materials, setMaterials] = useState<Check[]>(initial?.materials ?? []);
  const [subtasks, setSubtasks] = useState<Check[]>(initial?.subtasks ?? []);
  const [error, setError] = useState('');
  const lvl = levelFor(difficulty);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setError('Give your task a name.');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) return setError('Pick the day it must be done by.');
    onSave({
      id: initial?.id ?? newId(),
      createdAt: initial?.createdAt ?? new Date().toISOString(),
      lastProgressAt: initial?.lastProgressAt,
      name: name.trim(),
      subject: subject.trim(),
      difficulty,
      dueDate,
      materials: materials.filter((m) => m.text.trim()),
      subtasks: subtasks.filter((s) => s.text.trim()),
    });
  };

  return (
    <form className="add" onSubmit={submit} noValidate>
      <h1>{initial ? 'Edit task' : 'Log a new task'}</h1>

      <div className="add-grid">
        <div className="stack">
          <label className="field">
            <span>Task name</span>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Physics theory test" required />
          </label>
          <label className="field">
            <span>Subject <span className="muted">(optional, used to filter your journal)</span></span>
            <input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Physics" />
          </label>

          <ListEditor label="Materials you need" placeholder="Past papers" items={materials} onChange={setMaterials} />
          <ListEditor label="Checkpoints (optional sub-steps)" placeholder="Revise chapter 3" items={subtasks} onChange={setSubtasks} />

          <label className="field">
            <span>When must it be done by?</span>
            <input type="date" value={dueDate} min={initial ? undefined : ymd(new Date())} onChange={(e) => setDueDate(e.target.value)} required />
          </label>
        </div>

        <div className="stack">
          <label className="field">
            <span>
              Difficulty: <strong>{difficulty}/10</strong>, {lvl.icon} {lvl.name}
            </span>
            <input
              type="range"
              min={1}
              max={10}
              step={1}
              value={difficulty}
              aria-valuetext={`${difficulty} out of 10, ${lvl.name}`}
              onChange={(e) => setDifficulty(Number(e.target.value))}
              className="slider"
              style={{ '--pct': `${((difficulty - 1) / 9) * 100}%` } as CSSProperties}
            />
            <span className="scale-labels small muted" aria-hidden><span>1 heatwave</span><span>10 lightning tornado</span></span>
          </label>
          <WeatherScene key={difficulty} level={lvl} look={look} progress={0.3} still={still} className="preview" />
          <p className="muted small">{lvl.look}</p>
        </div>
      </div>

      {error && <p className="error" role="alert">{error}</p>}
      <div className="row">
        <button type="submit" className="btn primary big">{initial ? 'Save changes' : 'Add to my journey'}</button>
        <button type="button" className="btn ghost" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

function ListEditor({ label, placeholder, items, onChange }: { label: string; placeholder: string; items: Check[]; onChange: (c: Check[]) => void }) {
  const [draft, setDraft] = useState('');
  const add = () => {
    if (!draft.trim()) return;
    onChange([...items, { text: draft.trim(), done: false }]);
    setDraft('');
  };
  return (
    <fieldset className="field list-editor">
      <legend>{label}</legend>
      {items.length > 0 && (
        <ul>
          {items.map((m, i) => (
            <li key={i}>
              <span>{m.text}</span>
              <button type="button" className="icon-btn sm" aria-label={`Remove ${m.text}`} onClick={() => onChange(items.filter((_, j) => j !== i))}>×</button>
            </li>
          ))}
        </ul>
      )}
      <div className="row">
        <input
          value={draft}
          placeholder={placeholder}
          aria-label={`Add to ${label}`}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add(); } }}
        />
        <button type="button" className="btn" onClick={add}>Add</button>
      </div>
    </fieldset>
  );
}

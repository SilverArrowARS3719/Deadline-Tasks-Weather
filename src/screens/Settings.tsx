import type { AppData, Settings as S } from '../store';
import { download, toIcs } from '../ics';

type Props = { data: AppData; onSettings: (s: S) => void; onClear: () => void; onCharacter: () => void };

export default function Settings({ data, onSettings, onClear, onCharacter }: Props) {
  const s = data.settings;
  const done = data.tasks.filter((t) => t.reflection);

  const exportReflections = () => {
    const md = done
      .map((t) => `## ${t.name}${t.subject ? ` (${t.subject})` : ''}\nCleared ${new Date(t.completedAt!).toLocaleDateString()} · difficulty ${t.difficulty}/10\n\n**Learned:** ${t.reflection!.learned}\n\n**Not learned yet:** ${t.reflection!.notLearned}\n\n**To improve:** ${t.reflection!.improve}\n`)
      .join('\n');
    download('reflections.md', `# My reflections\n\n${md}`, 'text/markdown');
  };

  return (
    <div className="settings">
      <h1>Settings</h1>

      <section className="panel stack">
        <h2>Motion & sound</h2>
        <label className="field inline">
          <span>Animation</span>
          <select value={s.motion} onChange={(e) => onSettings({ ...s, motion: e.target.value as S['motion'] })}>
            <option value="auto">Follow my device setting</option>
            <option value="reduced">Reduced: still pictures</option>
            <option value="full">Full animation</option>
          </select>
        </label>
        <label className="field inline">
          <input type="checkbox" checked={s.sound} onChange={(e) => onSettings({ ...s, sound: e.target.checked })} />
          <span>Weather sounds (rain, wind, thunder)</span>
        </label>
      </section>

      <section className="panel stack">
        <h2>Character</h2>
        <button className="btn" onClick={onCharacter}>Customise your character</button>
      </section>

      <section className="panel stack">
        <h2>Export</h2>
        <div className="row wrap">
          <button className="btn" onClick={() => download('deadlines.ics', toIcs(data.tasks), 'text/calendar')} disabled={!data.tasks.some((t) => !t.completedAt)}>
            Download deadlines for Google / Apple Calendar (.ics)
          </button>
          <button className="btn" onClick={exportReflections} disabled={!done.length}>Download reflections (.md)</button>
        </div>
      </section>

      <section className="panel stack">
        <h2>Data</h2>
        <p className="muted small">Everything is saved in this browser only. Accounts and sync are coming later.</p>
        <button
          className="btn ghost danger"
          disabled={!data.tasks.length}
          onClick={() => confirm(`Delete all ${data.tasks.length} tasks and reflections? This can't be undone.`) && onClear()}
        >
          Delete all tasks
        </button>
      </section>
    </div>
  );
}

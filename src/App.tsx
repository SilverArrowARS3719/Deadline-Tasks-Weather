import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { useAppData, type Reflection, type Task } from './store';
import { byDue } from './logic';
import { playAmbience } from './sound';
import { levelFor } from './weather/levels';
import Hero from './screens/Hero';
import Home from './screens/Home';
import AddTask from './screens/AddTask';
import Calendar from './screens/Calendar';
import ReflectionModal from './screens/Reflection';
import PassThrough from './screens/PassThrough';
import Journal from './screens/Journal';
import Gallery from './screens/Gallery';
import CharacterScreen from './screens/Character';
import Settings from './screens/Settings';

export type Screen = 'hero' | 'home' | 'add' | 'calendar' | 'journal' | 'gallery' | 'character' | 'settings' | 'pass';

const NAV: [Screen, string][] = [
  ['home', 'Journey'],
  ['add', 'New task'],
  ['calendar', 'Calendar'],
  ['journal', 'Journal'],
  ['gallery', 'Sky gallery'],
  ['character', 'Character'],
  ['settings', 'Settings'],
];

const prefersReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function App() {
  const [data, setData] = useAppData();
  const [screen, setScreen] = useState<Screen>(data.tasks.length ? 'home' : 'hero');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editing, setEditing] = useState<Task | null>(null);
  const [reflecting, setReflecting] = useState<Task | null>(null);
  const [passed, setPassed] = useState<Task | null>(null);

  const still = data.settings.motion === 'reduced' || (data.settings.motion === 'auto' && prefersReduced());
  const open = useMemo(() => data.tasks.filter((t) => !t.completedAt).sort(byDue), [data.tasks]);
  const selected = open.find((t) => t.id === selectedId) ?? open[0] ?? null;

  // Ambience follows whatever weather is on screen.
  const soundLevel =
    !data.settings.sound ? null
    : screen === 'pass' && passed ? passed.difficulty
    : screen === 'home' && selected ? selected.difficulty
    : null;
  useEffect(() => playAmbience(soundLevel), [soundLevel]);

  const amb = screen === "home" && selected ? levelFor(selected.difficulty).sky[1] : "#702e8f";

  const go = (s: Screen) => {
    if (s !== 'add') setEditing(null);
    setScreen(s);
    window.scrollTo(0, 0);
  };

  const updateTask = (t: Task) => setData((d) => ({ ...d, tasks: d.tasks.map((x) => (x.id === t.id ? t : x)) }));

  const saveTask = (t: Task) => {
    setData((d) => ({
      ...d,
      tasks: d.tasks.some((x) => x.id === t.id) ? d.tasks.map((x) => (x.id === t.id ? t : x)) : [...d.tasks, t],
    }));
    setSelectedId(t.id);
    go('home');
  };

  const deleteTask = (t: Task) => {
    if (!confirm(`Delete "${t.name}"? This can't be undone.`)) return;
    setData((d) => ({ ...d, tasks: d.tasks.filter((x) => x.id !== t.id) }));
  };

  const finish = (t: Task, reflection: Reflection) => {
    const done = { ...t, reflection, completedAt: new Date().toISOString() };
    updateTask(done);
    setReflecting(null);
    setPassed(done);
    go('pass');
  };

  if (screen === 'hero') return <Hero look={data.look} still={still} onStart={() => go(data.tasks.length ? 'home' : 'add')} />;

  return (
    <div className={`app ambient ${still ? "calm" : ""}`} style={{ "--amb": amb } as CSSProperties}>
      <header className="topbar">
        <button className="brand" onClick={() => go('hero')} aria-label="Deadline Weather, back to start">
          <span aria-hidden>⛅</span> Deadline Weather
        </button>
        <nav aria-label="Main">
          {NAV.map(([s, label]) => (
            <button key={s} className={`navlink ${screen === s ? 'active' : ''}`} aria-current={screen === s ? 'page' : undefined} onClick={() => go(s)}>
              {label}
            </button>
          ))}
        </nav>
        <button
          className="icon-btn"
          aria-pressed={data.settings.sound}
          aria-label={data.settings.sound ? 'Mute weather sounds' : 'Play weather sounds'}
          onClick={() => setData((d) => ({ ...d, settings: { ...d.settings, sound: !d.settings.sound } }))}
        >
          {data.settings.sound ? '🔊' : '🔇'}
        </button>
      </header>

      <main className="main" key={screen}>
        {screen === 'home' && (
          <Home
            tasks={data.tasks}
            open={open}
            selected={selected}
            look={data.look}
            still={still}
            onSelect={(t) => setSelectedId(t.id)}
            onUpdate={updateTask}
            onEdit={(t) => { setEditing(t); setScreen('add'); }}
            onDelete={deleteTask}
            onComplete={setReflecting}
            onAdd={() => go('add')}
          />
        )}
        {screen === 'add' && <AddTask key={editing?.id ?? 'new'} initial={editing} look={data.look} still={still} onSave={saveTask} onCancel={() => go('home')} />}
        {screen === 'calendar' && <Calendar tasks={data.tasks} onOpen={(t) => { setSelectedId(t.id); go('home'); }} />}
        {screen === 'journal' && <Journal tasks={data.tasks} />}
        {screen === 'gallery' && <Gallery tasks={data.tasks} />}
        {screen === 'character' && <CharacterScreen look={data.look} still={still} onChange={(look) => setData((d) => ({ ...d, look }))} />}
        {screen === 'settings' && (
          <Settings
            data={data}
            onSettings={(settings) => setData((d) => ({ ...d, settings }))}
            onClear={() => setData((d) => ({ ...d, tasks: [] }))}
            onCharacter={() => go('character')}
          />
        )}
        {screen === 'pass' && passed && (
          <PassThrough task={passed} level={levelFor(passed.difficulty)} look={data.look} still={still} onDone={() => go('home')} />
        )}
      </main>

      {reflecting && <ReflectionModal task={reflecting} onSubmit={(r) => finish(reflecting, r)} onCancel={() => setReflecting(null)} />}
    </div>
  );
}

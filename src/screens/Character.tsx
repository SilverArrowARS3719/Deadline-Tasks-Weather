import { useState, type CSSProperties } from 'react';
import type { CharacterLook } from '../store';
import { LEVELS } from '../weather/levels';
import Character from '../weather/Character';
import WeatherScene from '../weather/WeatherScene';

const SKINS = ['#f3d2b8', '#e5b48f', '#c68a5e', '#a86b43', '#7a4a2b', '#4f3020'];

type Opt<K extends keyof CharacterLook> = { key: K; label: string; options: [CharacterLook[K], string][] };

const CHOICES = [
  { key: 'gender', label: 'Character', options: [['girl', 'Girl'], ['boy', 'Boy']] },
  { key: 'hair', label: 'Hair', options: [['short', 'Short'], ['long', 'Long'], ['ponytail', 'Ponytail'], ['curly', 'Curly'], ['buzz', 'Buzz cut']] },
  { key: 'shirt', label: 'Top', options: [['tee', 'T-shirt'], ['hoodie', 'Hoodie'], ['longsleeve', 'Long sleeve']] },
  { key: 'bottom', label: 'Bottoms', options: [['trousers', 'Trousers'], ['shorts', 'Shorts'], ['skirt', 'Skirt']] },
  { key: 'shoes', label: 'Shoes', options: [['sneakers', 'Sneakers'], ['boots', 'Boots'], ['sandals', 'Sandals']] },
] as Opt<keyof CharacterLook>[];

const COLORS: [keyof CharacterLook, string][] = [
  ['hairColor', 'Hair colour'],
  ['shirtColor', 'Top colour'],
  ['bottomColor', 'Bottoms colour'],
  ['shoeColor', 'Shoe colour'],
];

export default function CharacterScreen({ look, still, onChange }: { look: CharacterLook; still: boolean; onChange: (l: CharacterLook) => void }) {
  const [preview, setPreview] = useState(1);
  const set = <K extends keyof CharacterLook>(k: K, v: CharacterLook[K]) => onChange({ ...look, [k]: v });

  return (
    <div className="character-screen">
      <h1>Your character</h1>
      <div className="add-grid">
        <div className="stack">
          {CHOICES.map((c) => (
            <fieldset key={c.key} className="field">
              <legend>{c.label}</legend>
              <div className="chips">
                {c.options.map(([v, label]) => (
                  <label key={String(v)} className={`chip ${look[c.key] === v ? 'on' : ''}`}>
                    <input type="radio" name={c.key} checked={look[c.key] === v} onChange={() => set(c.key, v)} />
                    {label}
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
          <fieldset className="field">
            <legend>Skin tone</legend>
            <div className="chips">
              {SKINS.map((s, i) => (
                <label key={s} className={`swatch ${look.skin === s ? 'on' : ''}`} style={{ background: s }}>
                  <input type="radio" name="skin" checked={look.skin === s} onChange={() => set('skin', s)} aria-label={`Skin tone ${i + 1}`} />
                </label>
              ))}
            </div>
          </fieldset>
          <div className="colors">
            {COLORS.map(([k, label]) => (
              <label key={k} className="field inline">
                <input type="color" value={look[k]} onChange={(e) => set(k, e.target.value)} />
                <span>{label}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="stack">
          <div className={`char-preview ${still ? 'still' : ''}`}>
            <Character look={look} pose={{ ...LEVELS[3].pose, props: [], fx: [], front: 'swing', back: 'swing', legs: 'walk', lean: 2, walk: 1 }} label="Your character, walking" />
          </div>
          <label className="field">
            <span>Try them in: {LEVELS[preview - 1].icon} {LEVELS[preview - 1].name}</span>
            <input type="range" min={1} max={10} value={preview} onChange={(e) => setPreview(Number(e.target.value))} aria-valuetext={LEVELS[preview - 1].name} className="slider" style={{ '--pct': `${((preview - 1) / 9) * 100}%` } as CSSProperties} />
          </label>
          <WeatherScene key={preview} level={LEVELS[preview - 1]} look={look} progress={0.35} still={still} className="preview" />
        </div>
      </div>
    </div>
  );
}

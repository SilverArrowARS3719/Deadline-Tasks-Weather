import type { Task } from './store';
import { levelFor } from './weather/levels';

const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1');
const compact = (d: string) => d.replace(/-/g, '');

function nextDay(d: string) {
  const x = new Date(`${d}T12:00:00`);
  x.setDate(x.getDate() + 1);
  return `${x.getFullYear()}${String(x.getMonth() + 1).padStart(2, '0')}${String(x.getDate()).padStart(2, '0')}`;
}

/** All-day events for every unfinished task, importable into Google / Apple Calendar. */
export function toIcs(tasks: Task[], now = new Date()) {
  const stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const events = tasks
    .filter((t) => !t.completedAt)
    .map((t) => {
      const lvl = levelFor(t.difficulty);
      const desc = [`Difficulty ${t.difficulty}/10: ${lvl.name}`, ...t.materials.map((m) => `Material: ${m.text}`)].join('\n');
      return [
        'BEGIN:VEVENT',
        `UID:${t.id}@deadline-weather`,
        `DTSTAMP:${stamp}`,
        `DTSTART;VALUE=DATE:${compact(t.dueDate)}`,
        `DTEND;VALUE=DATE:${nextDay(t.dueDate)}`,
        `SUMMARY:${esc(`${lvl.icon} ${t.name}`)}`,
        `DESCRIPTION:${esc(desc)}`,
        'END:VEVENT',
      ].join('\r\n');
    });
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Deadline Weather//EN', ...events, 'END:VCALENDAR'].join('\r\n') + '\r\n';
}

export function download(name: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

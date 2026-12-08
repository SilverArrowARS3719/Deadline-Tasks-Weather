import { describe, expect, it } from 'vitest';
import { LEVELS, levelFor } from './weather/levels';
import { intensity, progress, stormLoad, streak } from './logic';
import { toIcs } from './ics';
import type { Task } from './store';

const task = (o: Partial<Task> = {}): Task => ({
  id: 'a', name: 'Test', subject: '', materials: [], subtasks: [], difficulty: 5,
  createdAt: '2026-12-01T00:00:00', dueDate: '2026-12-10', ...o,
});
const at = (s: string) => new Date(s).getTime();

describe('levels', () => {
  it('has all 10 levels in order', () => {
    expect(LEVELS.map((l) => l.level)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(levelFor(0).level).toBe(1);
    expect(levelFor(99).level).toBe(10);
  });
});

describe('progress', () => {
  it('clamps between 0 and 0.92', () => {
    expect(progress(task(), at('2026-11-01T00:00:00'))).toBe(0);
    expect(progress(task(), at('2027-01-01T00:00:00'))).toBe(0.92);
    const mid = progress(task(), at('2026-12-05T12:00:00'));
    expect(mid).toBeGreaterThan(0.4);
    expect(mid).toBeLessThan(0.6);
  });
  it('finished checkpoints push the character forward', () => {
    const now = at('2026-12-03T00:00:00');
    const sub = (done: boolean) => task({ subtasks: [{ text: 'x', done }] });
    expect(progress(sub(true), now)).toBeGreaterThan(progress(sub(false), now));
  });
});

describe('intensity', () => {
  it('worsens when close and unstarted, calms with progress', () => {
    const now = at('2026-12-10T12:00:00');
    expect(intensity(task(), now)).toBeGreaterThan(1);
    expect(intensity(task({ subtasks: [{ text: 'x', done: true }] }), now)).toBeLessThan(1);
    expect(intensity(task(), at('2026-12-02T00:00:00'))).toBe(1);
  });
});

describe('stormLoad / streak', () => {
  it('sums open tasks due that day', () => {
    const ts = [task({ difficulty: 3 }), task({ id: 'b', difficulty: 4 }), task({ id: 'c', completedAt: 'x' })];
    expect(stormLoad(ts, '2026-12-10')).toBe(7);
  });
  it('counts consecutive cleared days', () => {
    const ts = ['2026-12-08T10:00:00', '2026-12-07T10:00:00', '2026-12-05T10:00:00'].map((c, i) => task({ id: String(i), completedAt: c }));
    expect(streak(ts, new Date('2026-12-08T20:00:00'))).toBe(2);
  });
});

describe('ics', () => {
  it('escapes text and makes all-day events', () => {
    const out = toIcs([task({ name: 'Maths; ch 1, 2' })]);
    expect(out).toContain('DTSTART;VALUE=DATE:20261210');
    expect(out).toContain('DTEND;VALUE=DATE:20261211');
    expect(out).toContain('Maths\\; ch 1\\, 2');
  });
});

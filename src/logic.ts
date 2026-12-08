import type { Task } from './store';

const DAY = 86_400_000;
const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

/** Local date as YYYY-MM-DD. */
export const ymd = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** End of the due day, local time. */
const dueEnd = (t: Task) => new Date(`${t.dueDate}T23:59:59`).getTime();

export const daysLeft = (t: Task, now = Date.now()) => Math.ceil((dueEnd(t) - now) / DAY) - 1;

export const doneFraction = (t: Task) =>
  t.subtasks.length ? t.subtasks.filter((s) => s.done).length / t.subtasks.length : 0;

/** 0–1 how far along the path the character is: mostly time elapsed, pushed forward by finished subtasks. */
export function progress(t: Task, now = Date.now()) {
  const start = new Date(t.createdAt).getTime();
  const span = Math.max(dueEnd(t) - start, 1);
  const time = clamp((now - start) / span);
  const p = t.subtasks.length ? 0.6 * time + 0.4 * doneFraction(t) : time;
  return clamp(p, 0, 0.92); // the last stretch is covered by the pass-through animation
}

export const isStarted = (t: Task) =>
  !!t.lastProgressAt || t.materials.some((m) => m.done) || t.subtasks.some((s) => s.done);

/**
 * Weather strength, about 0.6–1.4. Gets worse when the deadline is within 2 days and nothing is started.
 * Gets calmer with finished subtasks and recent logged progress.
 */
export function intensity(t: Task, now = Date.now()) {
  let k = 1;
  const left = (dueEnd(t) - now) / DAY;
  if (!isStarted(t) && left < 2) k += 0.4 * clamp(1 - left / 2);
  k -= 0.3 * doneFraction(t);
  if (t.lastProgressAt && now - new Date(t.lastProgressAt).getTime() < DAY) k -= 0.1;
  return clamp(k, 0.6, 1.4);
}

/** Total difficulty of the unfinished tasks due on a day. */
export const stormLoad = (tasks: Task[], day: string) =>
  tasks.filter((t) => !t.completedAt && t.dueDate === day).reduce((s, t) => s + t.difficulty, 0);

/** Consecutive days, ending today or yesterday, with at least one task cleared. */
export function streak(tasks: Task[], now = new Date()) {
  const days = new Set(tasks.filter((t) => t.completedAt).map((t) => ymd(new Date(t.completedAt!))));
  const d = new Date(now);
  if (!days.has(ymd(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (days.has(ymd(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

export const byDue = (a: Task, b: Task) => a.dueDate.localeCompare(b.dueDate);

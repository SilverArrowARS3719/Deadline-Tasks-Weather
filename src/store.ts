import { useEffect, useState } from 'react';

export type Check = { text: string; done: boolean };

export type Reflection = { learned: string; notLearned: string; improve: string };

export type Task = {
  id: string;
  name: string;
  subject: string;
  materials: Check[];
  subtasks: Check[];
  difficulty: number; // 1–10
  createdAt: string; // ISO
  dueDate: string; // YYYY-MM-DD
  lastProgressAt?: string; // ISO, set by "Log progress"
  completedAt?: string;
  reflection?: Reflection;
};

export type CharacterLook = {
  gender: 'girl' | 'boy';
  skin: string;
  hair: 'short' | 'long' | 'ponytail' | 'curly' | 'buzz';
  hairColor: string;
  shirt: 'tee' | 'hoodie' | 'longsleeve';
  shirtColor: string;
  bottom: 'trousers' | 'shorts' | 'skirt';
  bottomColor: string;
  shoes: 'sneakers' | 'boots' | 'sandals';
  shoeColor: string;
};

export type Settings = { motion: 'auto' | 'reduced' | 'full'; sound: boolean };

export type AppData = { tasks: Task[]; look: CharacterLook; settings: Settings };

export const defaultLook: CharacterLook = {
  gender: 'girl',
  skin: '#c68a5e',
  hair: 'ponytail',
  hairColor: '#2b1b14',
  shirt: 'hoodie',
  shirtColor: '#702e8f',
  bottom: 'trousers',
  bottomColor: '#2f3a4f',
  shoes: 'sneakers',
  shoeColor: '#e6e0d2',
};

const KEY = 'deadline-weather:v1';

const empty = (): AppData => ({
  tasks: [],
  look: defaultLook,
  settings: { motion: 'auto', sound: false },
});

// The only persistence layer. Swap load/save for Supabase later; the rest of the app only sees AppData.
export function load(): AppData {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return empty();
    const d = JSON.parse(raw) as Partial<AppData>;
    const base = empty();
    return {
      tasks: Array.isArray(d.tasks) ? d.tasks : [],
      look: { ...base.look, ...d.look },
      settings: { ...base.settings, ...d.settings },
    };
  } catch {
    return empty();
  }
}

export function save(d: AppData) {
  localStorage.setItem(KEY, JSON.stringify(d));
}

export function useAppData() {
  const [data, setData] = useState<AppData>(load);
  useEffect(() => save(data), [data]);
  return [data, setData] as const;
}

export const newId = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

// XP rewards and levels.

export const XP = {
  lessonBase: 10,
  perCorrect: 2,
  review: 1,
  pronounceCorrect: 3,
  pronounceClose: 1,
} as const;

/** XP needed to reach a level grows gently: 0, 60, 150, 270, 420 … */
export function xpForLevel(level: number): number {
  return 15 * (level - 1) * (level + 2);
}

export function levelFromXp(xp: number): { level: number; current: number; needed: number; progress: number } {
  let level = 1;
  while (xpForLevel(level + 1) <= xp) level++;
  const base = xpForLevel(level);
  const next = xpForLevel(level + 1);
  return { level, current: xp - base, needed: next - base, progress: (xp - base) / (next - base) };
}

const TITLES = ['Anfänger', 'Entdecker', 'Lerner', 'Sprecher', 'Kenner', 'Profi', 'Meister'];

/** Friendly German title for a level (Beginner, Explorer, …) */
export function levelTitle(level: number): string {
  return TITLES[Math.min(TITLES.length - 1, Math.floor((level - 1) / 2))];
}

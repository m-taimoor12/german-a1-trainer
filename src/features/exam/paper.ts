// Builds a random exam paper (Goethe A1 style) and scores the open tasks.
// After a failed attempt, items from that attempt are avoided when possible,
// so every retry is a new paper.
import { hoerenTeil1 as h1a, hoerenTeil2 as h2a, hoerenTeil3 as h3a } from '@/content/exam/hoeren';
import { lesenTeil1 as l1a, lesenTeil2 as l2a, lesenTeil3 as l3a } from '@/content/exam/lesen';
import { emailTasks as ea, formTasks as fa, introPoints, questionCards as qa, requestCards as ra, type EmailTask, type FormTask } from '@/content/exam/schreiben-sprechen';
import {
  emailTasksMore, formTasksMore, hoerenTeil1More, hoerenTeil2More, hoerenTeil3More,
  lesenTeil1More, lesenTeil2More, lesenTeil3More, questionCardsMore, requestCardsMore,
} from '@/content/exam/extra-bank';

/* The full item bank (first + second batch) */
export const hoerenTeil1 = [...h1a, ...hoerenTeil1More];
export const hoerenTeil2 = [...h2a, ...hoerenTeil2More];
export const hoerenTeil3 = [...h3a, ...hoerenTeil3More];
export const lesenTeil1 = [...l1a, ...lesenTeil1More];
export const lesenTeil2 = [...l2a, ...lesenTeil2More];
export const lesenTeil3 = [...l3a, ...lesenTeil3More];
export const formTasks = [...fa, ...formTasksMore];
export const emailTasks = [...ea, ...emailTasksMore];
export const questionCards = [...qa, ...questionCardsMore];
export const requestCards = [...ra, ...requestCardsMore];
import { normalizeTyped } from '@/features/quiz/check';
import { shuffle } from '@/lib/utils';
import type { Question } from '@/features/quiz/types';

export type SectionId = 'hoeren' | 'lesen' | 'schreiben' | 'sprechen';
export const SECTIONS: { id: SectionId; title: string; en: string; emoji: string; minutes?: number; about: string }[] = [
  { id: 'hoeren', title: 'Hören', en: 'Listening', emoji: '🎧', about: 'Short dialogues, announcements and phone messages. Each recording plays at most twice.' },
  { id: 'lesen', title: 'Lesen', en: 'Reading', emoji: '📖', minutes: 25, about: 'Emails, adverts and signs. Read and decide: right or wrong, a or b.' },
  { id: 'schreiben', title: 'Schreiben', en: 'Writing', emoji: '✍️', minutes: 20, about: 'Fill in a form, then write a short message (about 30 words).' },
  { id: 'sprechen', title: 'Sprechen', en: 'Speaking', emoji: '🗣️', about: 'Introduce yourself, ask questions with word cards, and make polite requests.' },
];
export const POINTS_PER_SECTION = 25;

/** Prefer items not in `avoid`, then fill up with the rest. */
export function pick<T extends { id: string }>(items: T[], n: number, avoid: Set<string>): T[] {
  return [...shuffle(items.filter((i) => !avoid.has(i.id))), ...shuffle(items.filter((i) => avoid.has(i.id)))].slice(0, n);
}

const PITCH = { A: 1.15, B: 0.9 };

export interface Paper {
  hoeren: Question[];
  lesen: Question[];
  form: FormTask;
  email: EmailTask;
  questionCards: typeof questionCards;
  requestCards: typeof requestCards;
  /** All item ids, saved so a retry can avoid them */
  ids: string[];
}

export function buildPaper(avoidIds: string[] = []): Paper {
  const avoid = new Set(avoidIds);

  const hoeren: Question[] = [
    ...pick(hoerenTeil1, 4, avoid).map((d) => ({
      id: d.id, type: 'choice' as const, instruction: 'Hören Teil 1 · Listen and choose', prompt: d.question, listenOnly: true, maxPlays: 2,
      audio: d.lines.map((l) => l.de).join(' '), script: d.lines.map((l) => ({ text: l.de, pitch: PITCH[l.who] })),
      options: d.options, answer: d.answer, optionsLang: 'de' as const,
      explanation: d.lines.map((l) => l.de).join(' / '),
    })),
    ...pick(hoerenTeil2, 3, avoid).map((a) => ({
      id: a.id, type: 'truefalse' as const, instruction: 'Hören Teil 2 · Announcement: right or wrong?', listenOnly: true, maxPlays: 2,
      audio: a.text, statement: a.statement, answer: a.answer, explanation: a.text,
    })),
    ...pick(hoerenTeil3, 3, avoid).map((m) => ({
      id: m.id, type: 'choice' as const, instruction: 'Hören Teil 3 · Phone message', prompt: m.question, listenOnly: true, maxPlays: 2,
      audio: m.text, options: m.options, answer: m.answer, optionsLang: 'de' as const, explanation: m.text,
    })),
  ];

  const lesen: Question[] = [
    ...pick(lesenTeil1, 2, avoid).flatMap((t) => t.statements.map((st, i) => ({
      id: `${t.id}:${i}`, type: 'truefalse' as const, instruction: 'Lesen Teil 1 · Right or wrong?',
      passage: t.text, passageTitle: t.title, statement: st.text, answer: st.answer,
    }))),
    ...pick(lesenTeil2, 3, avoid).map((ad) => ({
      id: ad.id, type: 'choice' as const, instruction: 'Lesen Teil 2 · Which advert fits? a or b', prompt: ad.situation,
      options: [`a) ${ad.a}`, `b) ${ad.b}`], answer: ad.answer === 'a' ? 0 : 1, optionsLang: 'de' as const,
    })),
    ...pick(lesenTeil3, 3, avoid).map((s) => ({
      id: s.id, type: 'truefalse' as const, instruction: 'Lesen Teil 3 · Read the sign: right or wrong?',
      passage: s.sign, passageTitle: 'Schild', statement: s.statement, answer: s.answer,
    })),
  ];

  const form = pick(formTasks, 1, avoid)[0];
  const email = pick(emailTasks, 1, avoid)[0];
  const qCards = pick(questionCards.map((c) => ({ ...c, id: `q:${c.word}` })), 3, avoid);
  const rCards = pick(requestCards.map((c) => ({ ...c, id: `r:${c.task}` })), 3, avoid);

  const ids = [
    ...hoeren.map((q) => q.id),
    ...lesen.map((q) => q.id.split(':')[0]),
    form.id, email.id,
    ...qCards.map((c) => c.id), ...rCards.map((c) => c.id),
  ];
  return { hoeren, lesen, form, email, questionCards: qCards, requestCards: rCards, ids: [...new Set(ids)] };
}

/* ---------------- scoring helpers (pure) ---------------- */

const has = (text: string, kw: string) => normalizeTyped(text).includes(normalizeTyped(kw));

/** Form: 2 points per correct field (max 10). */
export function scoreForm(task: FormTask, answers: string[]): { points: number; max: number; correct: boolean[] } {
  const correct = task.fields.map((f, i) => {
    const a = normalizeTyped(answers[i] ?? '');
    return a.length > 0 && [f.answer, ...(f.accept ?? [])].some((x) => normalizeTyped(x) === a);
  });
  return { points: correct.filter(Boolean).length * 2, max: task.fields.length * 2, correct };
}

export interface EmailScore {
  points: number;
  max: number;
  greeting: boolean;
  closing: boolean;
  words: number;
  pointsCovered: boolean[];
}

/** Email: greeting 2, closing 2, each content point 3, length 2 (max 15). An automatic estimate. */
export function scoreEmail(task: EmailTask, text: string): EmailScore {
  const t = text.trim();
  const firstLine = normalizeTyped(t.split('\n')[0] ?? '');
  const greeting = task.formal
    ? /sehr geehrte|guten tag/.test(firstLine)
    : /^(liebe|lieber|hallo|hi)\b/.test(firstLine);
  const closing = task.formal
    ? /freundlichen gruessen|freundlichen gruss/.test(normalizeTyped(t))
    : /gruesse|gruss|bis bald|bis dann|bis spaeter|bis morgen|bis (montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)|tschuess|\b(dein|deine)\b/.test(normalizeTyped(t));
  const words = t ? t.split(/\s+/).length : 0;
  const pointsCovered = task.points.map((p) => p.keywords.some((k) => has(t, k)));
  const points = (greeting ? 2 : 0) + (closing ? 2 : 0) + pointsCovered.filter(Boolean).length * 3 + (words >= 25 ? 2 : words >= 15 ? 1 : 0);
  return { points, max: 15, greeting, closing, words, pointsCovered };
}

/** Speaking Teil 1: which intro points were mentioned (1 point each, max 7). */
export function scoreIntro(text: string): boolean[] {
  return introPoints.map((p) => p.keywords.some((k) => has(` ${text} `, k)));
}

const QUESTION_STARTS = ['was', 'wie', 'wo', 'wann', 'woher', 'wohin', 'wer', 'warum', 'welche', 'welcher', 'welches', 'haben', 'sind', 'hast', 'bist', 'isst', 'trinkst', 'gehst', 'machst', 'spielst', 'faehrst', 'wohnst', 'kannst', 'moechtest', 'magst', 'kommst', 'arbeitest', 'liest', 'siehst', 'treibst', 'kochst', 'hoerst', 'lernst'];

/** Speaking Teil 2: uses the card word (2) and is a question (1). Max 3. */
export function scoreQuestion(word: string, text: string): { usesWord: boolean; isQuestion: boolean; points: number } {
  const n = normalizeTyped(text);
  const w = normalizeTyped(word);
  // Accept the word inside compounds and short forms (Frühstück → frühstücken)
  const usesWord = n.includes(w) || n.includes(w.slice(0, Math.max(4, w.length - 2)));
  const first = n.split(' ')[0] ?? '';
  const isQuestion = text.trim().endsWith('?') || QUESTION_STARTS.includes(first);
  return { usesWord, isQuestion, points: (usesWord ? 2 : 0) + (isQuestion ? 1 : 0) };
}

/** Speaking Teil 3: keyword groups (2) + polite form (1). Max 3. */
export function scoreRequest(card: { keywords: string[][] }, text: string): { points: number; polite: boolean; matched: number } {
  const matched = card.keywords.filter((g) => g.some((k) => has(text, k))).length;
  const n = normalizeTyped(text);
  const polite = /\bbitte\b|koennen sie|koennten sie|kannst du|koenntest du|entschuldigung/.test(n);
  return { points: Math.round((matched / card.keywords.length) * 2) + (polite ? 1 : 0), polite, matched };
}

/** Scale raw points to the section's 25 points. */
export function toSection(points: number, max: number): number {
  return max ? Math.round((points / max) * POINTS_PER_SECTION) : 0;
}

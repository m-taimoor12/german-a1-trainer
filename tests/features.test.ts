import { describe, expect, it } from 'vitest';
import { allWords, units, unitWords } from '@/content';
import { topics, topicWords } from '@/content/topics';
import { sounds } from '@/content/sounds';
import { dialogues } from '@/content/dialogues';
import { stories } from '@/content/stories';
import { checkTyped, normalizeTyped } from '@/features/quiz/check';
import { ALL_KINDS, buildQuiz, canAsk, wordQuestion } from '@/features/quiz/build';
import { unitChecks } from '@/features/quiz/pickers';
import { buildPaper, emailTasks, formTasks, hoerenTeil1, hoerenTeil2, hoerenTeil3, lesenTeil1, lesenTeil2, lesenTeil3, questionCards, requestCards, scoreEmail, scoreForm, scoreIntro, scoreQuestion, scoreRequest } from '@/features/exam/paper';
import { buildStudyPlan, remainingSteps } from '@/lib/studyPlan';
import { isUnitUnlocked, nextStep } from '@/lib/progression';

describe('typed answers', () => {
  it('ignores case, punctuation and umlaut spelling', () => {
    expect(normalizeTyped('Die Größe!')).toBe('die groesse');
    expect(checkTyped('die groesse', 'die Größe').correct).toBe(true);
    expect(checkTyped('Wie geht es Ihnen', 'Wie geht es Ihnen?').correct).toBe(true);
  });
  it('explains a missing or wrong article', () => {
    expect(checkTyped('Bruder', 'der Bruder')).toMatchObject({ correct: false, note: expect.stringMatching(/Article missing/) });
    expect(checkTyped('die Bruder', 'der Bruder')).toMatchObject({ correct: false, note: expect.stringMatching(/Wrong article/) });
  });
  it('forgives one small typo in longer words', () => {
    expect(checkTyped('die Telefonummer', 'die Telefonnummer').correct).toBe(true);
    expect(checkTyped('der Tsch', 'der Tisch').correct).toBe(false);
  });
});

describe('quiz builder', () => {
  const words = unitWords(units[3]);

  it('builds the requested number of unique questions', () => {
    const qs = buildQuiz({ words, checks: unitChecks('u4'), count: 15, withMatch: true });
    expect(qs).toHaveLength(15);
    expect(new Set(qs.map((q) => q.id)).size).toBe(15);
  });

  it('every word kind produces a valid question when allowed', () => {
    for (const w of allWords) {
      for (const k of ALL_KINDS) {
        if (k === 'listen' || k === 'dictation' || !canAsk(k, w)) continue;
        const q = wordQuestion(k, w);
        if (q.type === 'choice') {
          expect(q.answer, `${w.id}:${k}`).toBeGreaterThanOrEqual(0);
          expect(new Set(q.options).size, `${w.id}:${k} duplicate options`).toBe(q.options.length);
        }
        if (q.type === 'order') expect(q.answer.length).toBeGreaterThanOrEqual(3);
      }
    }
  });

  it('avoids excluded questions when there are enough others', () => {
    const first = buildQuiz({ words, count: 10 });
    const second = buildQuiz({ words, count: 10, excludeIds: first.map((q) => q.id) });
    const overlap = second.filter((q) => first.some((f) => f.id === q.id)).length;
    expect(overlap).toBeLessThanOrEqual(2);
  });
});

describe('unit progression', () => {
  it('unit 2 opens only after the unit 1 test is passed', () => {
    expect(isUnitUnlocked(units[1], {}, false, {})).toBe(false);
    expect(isUnitUnlocked(units[1], {}, false, { u1: { attempts: 1, best: 60, last: 60, passed: false, lastIds: [] } })).toBe(false);
    expect(isUnitUnlocked(units[1], {}, false, { u1: { attempts: 2, best: 80, last: 80, passed: true, lastIds: [] } })).toBe(true);
  });
  it('after all lessons of a unit the next step is its test', () => {
    const done = Object.fromEntries(units[0].lessons.map((l) => [l.id, { score: 100, completedOn: '2026-12-15', attempts: 1 }]));
    expect(nextStep(done, {})).toMatchObject({ kind: 'test' });
  });
});

describe('exam paper', () => {
  it('builds a full paper', () => {
    const p = buildPaper();
    expect(p.hoeren).toHaveLength(10);
    expect(p.lesen.length).toBeGreaterThanOrEqual(10);
    expect(p.questionCards).toHaveLength(3);
    expect(p.requestCards).toHaveLength(3);
  });
  it('a retry after a fail uses different items', () => {
    const first = buildPaper();
    const second = buildPaper(first.ids);
    const shared = second.hoeren.filter((q) => first.ids.includes(q.id)).length;
    expect(shared).toBeLessThanOrEqual(1); // the bank is much bigger than one paper
  });
  it('scores the form, email and speaking tasks', () => {
    const f = formTasks[0];
    expect(scoreForm(f, f.fields.map((x) => x.answer)).points).toBe(10);
    const good = scoreEmail(emailTasks[0], emailTasks[0].model);
    expect(good.greeting && good.closing).toBe(true);
    expect(good.pointsCovered.every(Boolean)).toBe(true);
    expect(scoreIntro('Ich heiße Ali. Ich bin 22 Jahre alt. Ich komme aus Pakistan.').filter(Boolean).length).toBeGreaterThanOrEqual(3);
    expect(scoreQuestion('Frühstück', 'Was isst du zum Frühstück').points).toBe(3);
    expect(scoreRequest({ keywords: [['fenster'], ['öffnen', 'auf']] }, 'Können Sie bitte das Fenster öffnen').points).toBe(3);
  });
  it('every exam item has a valid answer', () => {
    for (const d of [...hoerenTeil1, ...hoerenTeil3]) expect(d.options[d.answer], d.id).toBeDefined();
    expect(hoerenTeil2.length + lesenTeil1.length + lesenTeil2.length + lesenTeil3.length).toBeGreaterThan(50);
  });
  it('item ids are unique across the whole bank', () => {
    const ids = [...hoerenTeil1, ...hoerenTeil2, ...hoerenTeil3, ...lesenTeil1, ...lesenTeil2, ...lesenTeil3, ...formTasks, ...emailTasks].map((x) => x.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(questionCards.map((c) => c.word)).size).toBe(questionCards.length);
    expect(new Set(requestCards.map((c) => c.task)).size).toBe(requestCards.length);
  });
  it('three papers in a row share almost nothing', () => {
    const a = buildPaper();
    const b = buildPaper(a.ids);
    const c = buildPaper([...a.ids, ...b.ids]);
    const hearC = c.hoeren.map((q) => q.id);
    expect(hearC.filter((id) => a.ids.includes(id) || b.ids.includes(id)).length).toBeLessThanOrEqual(4);
  });
  it('every email model answer scores full content points', () => {
    for (const t of emailTasks) {
      const s = scoreEmail(t, t.model);
      expect(s.greeting && s.closing, t.id).toBe(true);
      expect(s.pointsCovered.every(Boolean), t.id).toBe(true);
    }
  });
});

describe('study plan', () => {
  it('spreads remaining steps over the days and ends with mock exams', () => {
    const plan = buildStudyPlan({ today: '2026-12-15', examDate: '2027-01-04', lessonsDone: new Set(), testsPassed: new Set() });
    expect(plan).toHaveLength(20);
    const planned = plan.flatMap((d) => d.items.filter((i) => i.kind === 'lesson' || i.kind === 'test'));
    expect(planned).toHaveLength(remainingSteps({ lessonsDone: new Set(), testsPassed: new Set() }).length);
    expect(plan[plan.length - 1].items.some((i) => i.kind === 'mock')).toBe(true);
  });
});

describe('extra grammar bank', () => {
  it('every unit has 8 extra checks with valid, unique options', async () => {
    const { extraChecks } = await import('@/content/extra-checks');
    for (const u of units) {
      const list = extraChecks[u.id];
      expect(list?.length, u.id).toBe(8);
      for (const c of list) {
        expect(c.options[c.answer], c.prompt).toBeDefined();
        expect(new Set(c.options).size, c.prompt).toBe(c.options.length);
      }
    }
  });
  it('unit tests draw from lesson checks plus the extra bank', () => {
    expect(unitChecks('u4').filter((c) => c.id.startsWith('xchk:')).length).toBe(8);
  });
});

describe('extra content', () => {
  it('every topic has words and tricks', () => {
    for (const t of topics) {
      expect(topicWords(t).length, t.id).toBeGreaterThanOrEqual(4);
      expect(t.tricks.length, t.id).toBeGreaterThanOrEqual(2);
    }
  });
  it('sounds, dialogues and stories are complete', () => {
    expect(sounds.every((s) => s.pairs.length >= 1 && s.examples.length >= 3)).toBe(true);
    expect(dialogues.every((d) => d.lines.some((l) => l.who === 'B'))).toBe(true);
    expect(stories.every((s) => s.questions.length >= 3 && Object.keys(s.glossary).length >= 5)).toBe(true);
  });
});

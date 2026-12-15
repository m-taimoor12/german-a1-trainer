import { useState } from 'react';
import { speak } from '@/lib/speech';
import { useSettings } from '@/store/settings';
import { genderStyles, type GenderKey } from '@/components/learning/gender';
import { cn } from '@/lib/utils';

type Person = { de: string; en: string; emoji: string; g: Exclude<GenderKey, 'none'> };

/** "mein" for der/das words, "meine" for die words and plurals. */
const possessive = (g: Person['g']) => (g === 'die' || g === 'plural' ? 'meine' : 'mein');

const TREE: Person[][] = [
  [
    { de: 'Großvater', en: 'grandfather', emoji: '👴', g: 'der' },
    { de: 'Großmutter', en: 'grandmother', emoji: '👵', g: 'die' },
  ],
  [
    { de: 'Vater', en: 'father', emoji: '👨', g: 'der' },
    { de: 'Mutter', en: 'mother', emoji: '👩', g: 'die' },
    { de: 'Onkel', en: 'uncle', emoji: '🧔', g: 'der' },
    { de: 'Tante', en: 'aunt', emoji: '👩‍🦱', g: 'die' },
  ],
  [
    { de: 'Bruder', en: 'brother', emoji: '👦', g: 'der' },
    { de: 'ich', en: 'me', emoji: '🙋', g: 'das' },
    { de: 'Schwester', en: 'sister', emoji: '👧', g: 'die' },
  ],
];

/** Tappable family tree: says "Das ist mein Vater", "Das ist meine Mutter" … */
export function FamilyTree() {
  const rate = useSettings((s) => s.rate);
  const voiceURI = useSettings((s) => s.voiceURI);
  const [said, setSaid] = useState<string>('');

  const tap = (p: Person) => {
    const sentence = p.de === 'ich' ? 'Das bin ich!' : `Das ist ${possessive(p.g)} ${p.de}.`;
    setSaid(sentence);
    speak(sentence, { rate, voiceURI });
  };

  return (
    <div>
      <div className="relative space-y-5 rounded-2xl bg-ink-50 px-3 py-5 dark:bg-ink-800/50">
        {TREE.map((row, r) => (
          <div key={r} className="relative flex flex-wrap justify-center gap-2.5">
            {row.map((p) => {
              const me = p.de === 'ich';
              return (
                <button
                  key={p.de}
                  type="button"
                  onClick={() => tap(p)}
                  className={cn(
                    'flex w-[5.6rem] flex-col items-center rounded-2xl border-2 bg-white px-2 py-2.5 transition hover:-translate-y-0.5 dark:bg-ink-900',
                    me ? 'border-gold-500' : 'border-transparent shadow-sm',
                  )}
                >
                  <span className="text-3xl" aria-hidden>{p.emoji}</span>
                  <span lang="de" className={cn('mt-1 text-xs font-semibold', me ? 'text-gold-600' : genderStyles[p.g].text)}>
                    {me ? 'ich' : `${p.g === 'plural' ? 'die' : p.g} ${p.de}`}
                  </span>
                  <span className="text-[0.65rem] text-ink-400">{p.en}</span>
                </button>
              );
            })}
          </div>
        ))}
      </div>
      <p lang="de" className="mt-3 h-7 text-center font-display text-lg font-semibold" aria-live="polite">{said}</p>
    </div>
  );
}

/** Side-by-side visual: which nouns take mein and which take meine. */
export function Possessives() {
  const cols: { g: Exclude<GenderKey, 'none'>; label: string; word: string; examples: string[] }[] = [
    { g: 'der', label: 'der', word: 'mein', examples: ['Vater', 'Bruder', 'Sohn'] },
    { g: 'das', label: 'das', word: 'mein', examples: ['Kind', 'Baby'] },
    { g: 'die', label: 'die', word: 'meine', examples: ['Mutter', 'Schwester', 'Tochter'] },
    { g: 'plural', label: 'die (plural)', word: 'meine', examples: ['Eltern', 'Kinder', 'Geschwister'] },
  ];
  return (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
      {cols.map((c) => (
        <div key={c.label} className={cn('rounded-2xl p-3.5 ring-1', genderStyles[c.g].bg, genderStyles[c.g].ring)}>
          <p className={cn('text-xs font-bold uppercase tracking-wider', genderStyles[c.g].text)}>{c.label}</p>
          <p lang="de" className="mt-1 font-display text-2xl font-semibold">{c.word}</p>
          <ul lang="de" className="mt-2 space-y-0.5 text-sm text-ink-600 dark:text-ink-200">
            {c.examples.map((e) => <li key={e}>{c.word} {e}</li>)}
          </ul>
        </div>
      ))}
    </div>
  );
}

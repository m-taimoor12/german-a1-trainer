# Wortweg: build plan

Goal: a German A1 learning app that also prepares for the **Goethe-Zertifikat A1 (Start Deutsch 1)** exam on **4 January 2027**.
Explanations are in English. Every session ends with a live deploy.

## Sessions

| # | Session | Status |
| --- | --- | --- |
| 1 | Setup, design system, layout, dashboard, lesson player, picture flashcards with audio, pronunciation check, spaced-repetition review, Units 1–3, first deploy | ✅ Done |
| 2 | Quiz engine (multiple choice, fill the gap, listen & type, der/die/das, sentence order, matching), XP/levels/streak polish, tricky-sounds practice (ü, ö, ä, ch, r, z, ei/ie), Units 4–7 | ⏳ Next |
| 3 | Mini games: Der/Die/Das sorter, Memory match, Sentence builder, Zahlen hunt, Uhrzeit, "Sprich schnell!" speaking game | |
| 4 | Units 8–12 + visual grammar reference (case chart, verb tables, prepositions scene) | |
| 5 | Exam trainer 1: Hören + Lesen mock exams with timer and result analysis | |
| 6 | Exam trainer 2: Schreiben + Sprechen, 20-day study plan, PWA/offline, tests, polish | |

## Units (A1 syllabus)

1. Hallo! · 2. Zahlen · 3. Familie · 4. Essen & Trinken · 5. Wohnen · 6. Zeit & Alltag ·
7. Freizeit · 8. Einkaufen & Kleidung · 9. Stadt & Verkehr · 10. Körper & Gesundheit ·
11. Arbeit & Wetter · 12. Termine & Nachrichten

## Content guide

- One file per unit in `src/content/units/NN-name.ts`, typed by `src/types/content.ts`.
- Nouns: `de` without the article, plus `article` and `plural`. Plural-only nouns use `pluralOnly: true`.
- Every word needs an `emoji` or `display` text (checked by tests).
- Word ids are unique (`u<unit>-<slug>`), also checked by tests.
- Grammar lessons are made of blocks (`text`, `rule`, `tip`, `table`, `examples`, `widget`) plus multiple-choice `checks`.

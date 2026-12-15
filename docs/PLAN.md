# Wortweg: build plan

Goal: a German learning app, level by level, starting with **A1**. It must also prepare for the
**Goethe-Zertifikat A1 (Start Deutsch 1)** exam on **4 January 2027**.
Explanations are in English. Every session ends with a live deploy.

## How learning works

```
Level A1 ─┬─ Unit 1 ─ lessons → practice → Unit test (pass 70%) ─┐
          ├─ Unit 2 ─ …                                          │ unlocks next unit
          ├─ …                                                    │
          └─ Unit 12 ─ …                                         ─┘
                         ↓ all units passed
             A1 Final Exam (Goethe format, pass 60%)
                         ↓ pass
                 Level A2 unlocks  (A2 content: after the A1 exam)
```

- **Levels:** A1 → A2 → B1. A level's final exam opens once every unit test in it is passed; passing it unlocks the next level.
- **Different exam every attempt:** final exams and unit tests are drawn at random from a large question bank, plus questions generated from the level's words and grammar. Questions from the last failed attempt are avoided, so a retry is a new paper, not memorised answers.
- **Daily quiz:** built from what you learned (due words, weak words, recent grammar). At the end: score, every question with your answer, the correct answer and a short explanation.
- **Long words in parts:** words like *Ent·schul·di·gung* are taught syllable by syllable. Tap each part to hear it, then build the word up from the end (*gung → di·gung → schul·di·gung → Ent·schul·di·gung*), then say the whole word into the mic.
- **Memory hints:** every word gets a hint that makes it stick: English look-alikes (*Mutter ≈ mother*), word-building (*Hand·schuh* = hand-shoe = glove), sound tricks and little stories, plus a picture.
- **Many ways to learn, not only reading:** picture flashcards, listening, speaking with mic check, typing/dictation, games, dialogues (role-play), short stories with tap-to-translate, visual grammar scenes.

## Sessions

| # | Session | Status |
| --- | --- | --- |
| 1 | Setup, design system, dashboard, lesson player, picture flashcards with audio, pronunciation check, spaced-repetition review, Units 1–3, deploy, Windows launcher | ✅ Done |
| 2 | Quiz engine (multiple choice, type the answer, fill the gap, listen & type, der/die/das, sentence order, matching, true/false). **Daily quiz with full results review.** **Unit tests** that unlock the next unit. Tricky-sounds practice (ü, ö, ä, ch, r, z, ei/ie). **Syllable trainer for long words + memory hints**, added to Units 1–3 too. Units 4–6 | ✅ Done |
| 3 | Games: Der/Die/Das sorter, Memory match (picture ↔ word), Sentence builder, Zahlen hunt, Uhrzeit (clock), Word scramble, "Sprich schnell!" speaking race. Units 7–9 | ✅ Done |
| 4 | Units 10–12. Dialogues (role-play with the app as partner), short reading stories with tap-to-translate, visual grammar reference (case chart, verb tables, prepositions scene) | ✅ Done |
| 5 | **Levels + A1 Final Exam:** level map (A1 → A2 → B1), Goethe-format exam (Hören, Lesen, Schreiben, Sprechen) with timer, random paper each attempt from the question bank, pass 60% unlocks A2, detailed result review | ✅ Done |
| 6 | 20-day study plan to the exam, weak-topic practice, PWA (install + offline), more tests, polish, README | ✅ Done |

All six sessions are complete (December 2026). Extra beyond the plan: 20 topic sections with
counting/day/weather/time widgets, weak-words practice and a grammar cheat sheet.

Next: add the teacher's material (`teacher-material/`, kept private), then A2 content after the A1 exam.

## Units (A1 syllabus, Goethe A1 topics)

1. Hallo! · 2. Zahlen · 3. Familie · 4. Essen & Trinken · 5. Wohnen · 6. Zeit & Alltag ·
7. Freizeit · 8. Einkaufen & Kleidung · 9. Stadt & Verkehr · 10. Körper & Gesundheit ·
11. Arbeit & Wetter · 12. Termine & Nachrichten

All texts and exercises are written for Wortweg: they follow the official A1 topics and exam format
but do not copy published exam papers.

## Content guide

- One file per unit in `src/content/units/NN-name.ts`, typed by `src/types/content.ts`.
- Nouns: `de` without the article, plus `article` and `plural`. Plural-only nouns use `pluralOnly: true`.
- Every word needs an `emoji` or `display` text (checked by tests).
- Words with 3+ syllables get `parts` (e.g. `['Ent', 'schul', 'di', 'gung']`) that join back to the word (checked by tests).
- Every word gets a `memory` hint (mnemonic) in English.
- Word ids are unique (`u<unit>-<slug>`), also checked by tests.
- Grammar lessons are made of blocks (`text`, `rule`, `tip`, `table`, `examples`, `widget`) plus multiple-choice `checks`.
- Exam and test questions live in a question bank per unit/level with ids, so attempts can avoid repeats.

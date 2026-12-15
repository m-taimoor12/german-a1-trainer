# 🇩🇪 Wortweg

Learn German A1 with picture flashcards, a pronunciation checker, spaced repetition and Goethe A1 exam practice: all in the browser, no account needed.

**[Live demo →](https://m-taimoor12.github.io/german-a1-trainer/)**

![Wortweg dashboard](docs/screenshots/dashboard.png)

## Features

- 🎙️ **Pronunciation check**: say a word into your mic and see right away whether a German listener would understand you, what was heard, and which words were missed (Web Speech API, Chrome/Edge)
- 🖼️ **Picture flashcards**: every word has a picture, natural German audio (normal and slow), an example sentence and pronunciation tips
- 🎨 **Gender colours**: **der** blue, **die** rose, **das** green, plural violet, always shown with the article text so colour is never the only cue
- 🧩 **Long words in parts**: tap each syllable, or "build it up" from the end (*gung → di·gung → schul·di·gung → Ent·schul·di·gung*)
- 🧠 **Memory hints** for every word: English look-alikes, word-building and little stories
- 🔁 **Spaced repetition**: learned words come back exactly when you are about to forget them (SM-2 variant tuned for exam prep)
- 🧩 **Practice after every lesson**: meaning, recall, listening and der/die/das questions; missed questions come back once at the end
- 📐 **Visual grammar**: interactive number builder (*ein-und-zwanzig*), tappable alphabet, family tree that speaks "Das ist meine Mutter", conjugation tables with audio
- 📅 **Exam dashboard**: countdown to the exam, daily XP goal, streak, levels and a "today's plan" checklist
- 📚 **Word list**: search every word in German or English, filter by unit and type
- 🌗 **Light and dark mode**, responsive from phones to desktops, keyboard shortcuts (1–4 to answer, Enter to continue, Space to reveal)
- 💾 **Private by design**: progress stays in your browser, with export/import for backups

## Course content: the full A1 syllabus

**12 units · 53 lessons · 467 words and phrases · 17 grammar lessons · 106 grammar questions.** Every word has a picture, audio and a memory hint; 240 long words are also taught syllable by syllable.

| Unit | Topic | Grammar |
| --- | --- | --- |
| 1 · Hallo! | Greetings, introductions, countries, alphabet | *sein*, pronouns, W-questions |
| 2 · Zahlen | Numbers 0–1000, age, phone numbers, prices | building numbers (*einundzwanzig*) |
| 3 · Familie | Family and people | *haben*, *mein / meine* |
| 4 · Essen & Trinken | Food, drinks, café | accusative, *kein*, *möchten* |
| 5 · Wohnen | Rooms, furniture, describing a flat | gender endings, plurals, *er/sie/es* |
| 6 · Zeit & Alltag | Time, days, seasons, daily routine | telling the time, *am/um/im*, separable verbs |
| 7 · Freizeit | Hobbies, making plans | *gern/lieber*, *können/müssen/wollen* |
| 8 · Einkaufen & Kleidung | Clothes, colours, shops | *gefallen/passen*, *ihn/sie/es* |
| 9 · Stadt & Verkehr | Places, transport, directions | dative with *mit, zu, in, nach* |
| 10 · Körper & Gesundheit | Body, doctor | imperative, *tut weh* |
| 11 · Arbeit & Wetter | Jobs, weather | Perfekt (*habe gespielt, bin gefahren*) |
| 12 · Termine & Nachrichten | Appointments, forms, emails | dates, writing a short email |

Quizzes, mini-games and a full Goethe A1 mock exam (Hören, Lesen, Schreiben, Sprechen) are on the [roadmap](docs/PLAN.md).

## Tech stack

- **React 19 + TypeScript**, built with **Vite**
- **Tailwind CSS 4** with a custom design system (Inter + Fraunces fonts)
- **Zustand** (persisted to localStorage) for progress and settings
- **Motion** for animations, **Lucide** icons
- **Web Speech API** for German text-to-speech and speech recognition
- **Vitest** unit tests, **GitHub Actions** deploy to GitHub Pages

## Run locally

**Windows:** double-click **`Start Wortweg.bat`**. It installs dependencies on the first run, starts the app and opens it in your browser. Keep the window open while you study.

Or from a terminal:

```bash
git clone https://github.com/m-taimoor12/german-a1-trainer.git
cd german-a1-trainer
npm install
npm run dev        # http://localhost:5173/german-a1-trainer/
npm test           # unit tests
npm run build      # type-check + production build
```

## Project structure

```
src/
├── app/                 # App root and routes
├── components/
│   ├── ui/              # Buttons, progress ring/bar, headers, rich text
│   ├── learning/        # Word card, speak button, pronunciation check, gender colours
│   └── layout/          # App shell (sidebar + bottom nav), error boundary
├── features/
│   ├── dashboard/       # Exam countdown, daily goal, today's plan
│   ├── learn/           # Course path, unit page, lesson player (+ questions, results)
│   ├── grammar/         # Grammar renderer and interactive widgets
│   ├── review/          # Spaced-repetition review
│   ├── speak/           # Pronunciation trainer
│   ├── words/           # Searchable word list
│   └── settings/        # Theme, voice, goals, backup
├── content/             # All German content, one file per unit
├── lib/                 # srs, speech, pronunciation scoring, numbers, dates, xp
├── store/               # Zustand stores (progress, settings)
├── styles/              # Tailwind theme and base styles
└── types/               # Content model
tests/                   # Vitest unit tests
docs/                    # Plan and screenshots
```

## Screenshots

| Lesson | Mobile |
| --- | --- |
| ![Lesson card](docs/screenshots/lesson.png) | ![Mobile course path](docs/screenshots/mobile.png) |

## Notes

The pronunciation check uses the browser's built-in speech recogniser. It works best in Chrome or Edge (desktop and Android) with an internet connection. It tells you whether your German was understood; it is not a phonetics teacher.

## License

[MIT](LICENSE) © 2026 Muhammad Taimoor

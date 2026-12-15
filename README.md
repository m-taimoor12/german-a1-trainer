# 🇩🇪 Wortweg

Learn German A1 with picture flashcards, a pronunciation checker, spaced repetition and Goethe A1 exam practice: all in the browser, no account needed.

**[Live demo →](https://m-taimoor12.github.io/german-a1-trainer/)**

![Wortweg dashboard](docs/screenshots/dashboard.png)

## Features

- 🎙️ **Pronunciation check**: say a word into your mic and see right away whether a German listener would understand you, what was heard, and which words were missed (Web Speech API, Chrome/Edge)
- 🖼️ **Picture flashcards**: every word has a picture, natural German audio (normal and slow), an example sentence and pronunciation tips
- 🎨 **Gender colours**: **der** blue, **die** rose, **das** green, plural violet, always shown with the article text so colour is never the only cue
- 🔁 **Spaced repetition**: learned words come back exactly when you are about to forget them (SM-2 variant tuned for exam prep)
- 🧩 **Practice after every lesson**: meaning, recall, listening and der/die/das questions; missed questions come back once at the end
- 📐 **Visual grammar**: interactive number builder (*ein-und-zwanzig*), tappable alphabet, family tree that speaks "Das ist meine Mutter", conjugation tables with audio
- 📅 **Exam dashboard**: countdown to the exam, daily XP goal, streak, levels and a "today's plan" checklist
- 📚 **Word list**: search every word in German or English, filter by unit and type
- 🌗 **Light and dark mode**, responsive from phones to desktops, keyboard shortcuts (1–4 to answer, Enter to continue, Space to reveal)
- 💾 **Private by design**: progress stays in your browser, with export/import for backups

## Course content (v0.1)

| Unit | Topic | Lessons |
| --- | --- | --- |
| 1 · Hallo! | Greetings, introductions, countries, *sein*, alphabet | 5 |
| 2 · Zahlen | Numbers 0–1000, age, phone numbers, prices | 4 |
| 3 · Familie | Family, *haben*, *mein / meine* | 4 |
| 4–12 | Food, home, time, free time, shopping, city, health, work, appointments | coming next |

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

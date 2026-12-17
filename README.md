# 🇩🇪 Wortweg

Learn German A1 with picture flashcards, a pronunciation checker, spaced repetition and Goethe A1 exam practice: all in the browser, no account needed.

**[Live demo →](https://m-taimoor12.github.io/german-a1-trainer/)**

![Wortweg dashboard](docs/screenshots/dashboard.png)

## Features

**Learn**
- 🖼️ **Picture flashcards** with natural German audio (normal and slow), example sentences and tips
- 🧩 **Long words in parts**: tap each syllable or "build it up" from the end (*gung → di·gung → schul·di·gung → Ent·schul·di·gung*)
- 🧠 **A memory hint for every word**: English look-alikes, word-building and little stories
- 🎨 **Gender colours**: **der** blue, **die** rose, **das** green, plural violet (always with the article text)
- 📐 **Visual grammar**: number builder, clock trainer, family tree, tappable alphabet, conjugation tables
- 🗂️ **20 topic sections**: family, numbers (with count-along and counting tricks), days, months & seasons, time, weather, colours, food, clothes, body, jobs …

**Practise**
- ✅ **Quiz engine with 10 question types**: meaning, recall, listening, der/die/das, plural, typing, dictation, sentence order, match the pairs, true/false
- 🗓️ **Daily quiz** built from your due and weak words, with **every answer and the correct solution** at the end
- 🎯 **Weak-words practice** from your mistakes, and **spaced-repetition review**
- 🎮 **7 games**: Der·Die·Das race, Memory, Zahlen hunt, Uhrzeit, Sentence builder, Word scramble, Sprich schnell!
- 🎙️ **Pronunciation check** with the microphone (Web Speech API, Chrome/Edge), plus **12 tricky-sound drills** (ü, ö, ch, r, z, ei/ie …) with minimal pairs
- 💬 **8 role-play dialogues** and 📚 **7 stories** with tap-to-translate

**Progress & exam**
- 📝 **Unit tests**: pass 70% to open the next unit; a retry uses different questions (lesson checks + 96 extra grammar questions)
- 🎓 **A1 final exam (Goethe A1 format)**: Hören, Lesen, Schreiben, Sprechen, 100 points, pass 60; **a new random paper every attempt** from a bank of ~100 items; passing unlocks Level A2 on the level map
- 💡 **Exam guide**: format, strategies and phrases for every part
- 📅 **Study plan** day by day until the exam, dashboard with countdown, daily goal, streak and levels
- 📱 **Installable and offline** (PWA), light/dark mode, keyboard shortcuts, progress export/import

## Course content: the full A1 syllabus

**12 units · 54 lessons · 479 words and phrases · 17 grammar lessons · 106 grammar questions.** Every word has a picture, audio and a memory hint; 240 long words are also taught syllable by syllable.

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


## Tech stack

- **React 19 + TypeScript**, built with **Vite**
- **Tailwind CSS 4** with a custom design system (Inter + Fraunces fonts)
- **Zustand** (persisted to localStorage) for progress and settings
- **Motion** for animations, **Lucide** icons
- **Web Speech API** for German text-to-speech and speech recognition
- **vite-plugin-pwa** for install and offline use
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

## Android app (APK)

The app is also wrapped as an Android app with [Capacitor](https://capacitorjs.com/). Inside the APK, speech uses the phone's own German voice and speech recognizer (Android's WebView has no Web Speech API), and all lessons work offline.

Needs JDK 21 and the Android SDK (`ANDROID_HOME`):

```bash
npm run android:build   # web build for Android + Gradle → android/app/build/outputs/apk/debug/app-debug.apk
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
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
│   ├── learn/           # Level map, course path, unit page, lesson player
│   ├── quiz/            # Quiz engine, question views, daily quiz, unit tests
│   ├── topics/          # Topic sections and their visual widgets
│   ├── games/           # 7 learning games
│   ├── practice/        # Practice hub, sounds, dialogues, stories, grammar, study plan
│   ├── exam/            # A1 exam: random paper, sections, scoring
│   ├── grammar/         # Grammar renderer and interactive widgets
│   ├── review/          # Spaced-repetition review
│   ├── speak/           # Pronunciation trainer
│   ├── words/           # Searchable word list
│   └── settings/        # Theme, voice, goals, backup
├── content/             # All German content: units, topics, sounds, dialogues, stories, exam bank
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

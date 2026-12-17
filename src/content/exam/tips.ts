// How the Goethe-Zertifikat A1 (Start Deutsch 1) works, with strategies per part.
// Check the details with your teacher or exam centre: formats can change.

export interface ExamTip {
  id: 'hoeren' | 'lesen' | 'schreiben' | 'sprechen' | 'general';
  emoji: string;
  title: string;
  format: string[];
  strategies: string[];
  phrases?: { de: string; en: string }[];
}

export const examTips: ExamTip[] = [
  {
    id: 'general', emoji: '🎯', title: 'The exam at a glance',
    format: [
      'Four parts: Hören, Lesen, Schreiben (written, about 65 minutes together) and Sprechen (in a small group, about 15 minutes).',
      'Each part gives up to 25 points: 100 in total. You usually need **60 points** to pass.',
      'Answers go on an **answer sheet** (Antwortbogen). Transfer them carefully at the end of each part.',
    ],
    strategies: [
      'Read the **example** (Beispiel) of each part first: it shows exactly what to do.',
      'Never leave an answer empty: a guess can still be right.',
      'Bring a passport/ID and arrive early. Check rules about pens and phones with your exam centre.',
      'In the last days: one full mock exam per day here in Wortweg, then review the mistakes.',
    ],
  },
  {
    id: 'hoeren', emoji: '🎧', title: 'Hören (listening)',
    format: [
      '3 parts: short everyday dialogues, announcements (station, shop, radio) and phone messages.',
      'Some recordings are played twice, some only once: listen to the instructions.',
    ],
    strategies: [
      '**Read the question and the options before** the recording starts, and underline the key word (time? price? place?).',
      'Numbers 21–99 are said backwards: *sechsundvierzig* = 6 + 40. Write the second number first.',
      'Watch for "**nicht** …, **sondern** …": the second information is the right one.',
      'Times: *halb acht* = 7:30. Prices: *zwei Euro fünfzig* = 2,50 €.',
      'If you miss something, don\'t panic: go to the next question and use the second listening.',
    ],
  },
  {
    id: 'lesen', emoji: '📖', title: 'Lesen (reading)',
    format: [
      '3 parts: short messages/emails (richtig/falsch), two adverts per situation (a or b), and signs/notices (richtig/falsch).',
    ],
    strategies: [
      'Read the **statements first**, then look for that information in the text.',
      'You don\'t need to understand every word: look for names, days, times, places and prices.',
      'For a/b adverts: find the **one detail** that decides (weekend? evening? price?).',
      'Small words change everything: *nicht, kein, nur, auch, geschlossen, geöffnet*.',
    ],
  },
  {
    id: 'schreiben', emoji: '✍️', title: 'Schreiben (writing)',
    format: [
      'Teil 1: fill in a **form** (5 gaps) with information from a short text.',
      'Teil 2: write a short **message** (about 30 words) that covers **three points**.',
    ],
    strategies: [
      'Form: copy names and numbers exactly from the text. Check spelling of capitals.',
      'Message: write **one or two sentences per point**. All three points = most marks.',
      'Use the frame: greeting → 3 points → closing → your name.',
      'Formal (office, school, landlord) = **Sehr geehrte Damen und Herren, … Mit freundlichen Grüßen**. Friend = **Liebe/Lieber …, … Viele Grüße**.',
      'Short, correct sentences are better than long, wrong ones.',
    ],
    phrases: [
      { de: 'Vielen Dank für deine Einladung.', en: 'Thanks a lot for your invitation.' },
      { de: 'Leider kann ich am Samstag nicht kommen.', en: 'Unfortunately I can\'t come on Saturday.' },
      { de: 'Ich möchte einen Termin machen.', en: 'I would like to make an appointment.' },
      { de: 'Können Sie mir bitte … schicken?', en: 'Could you please send me …?' },
      { de: 'Haben Sie am … Zeit?', en: 'Are you free on …?' },
    ],
  },
  {
    id: 'sprechen', emoji: '🗣️', title: 'Sprechen (speaking)',
    format: [
      'Teil 1: introduce yourself (name, age, country, home, languages, job, hobby), then spell a word or say a number.',
      'Teil 2: with a topic and a **word card**, ask a partner a question and answer theirs.',
      'Teil 3: with a **picture card**, make a polite request and react to your partner\'s request.',
    ],
    strategies: [
      'Prepare your 7-sentence introduction until you can say it without thinking (practise in Speak + Exam trainer).',
      'Teil 2: put the card word into a simple question: *Was isst du zum Frühstück?* · *Hast du Geschwister?*',
      'Teil 3: always use **bitte** or **Können Sie …?** – politeness is part of the task.',
      'Didn\'t understand? Ask! That is allowed and sounds natural.',
    ],
    phrases: [
      { de: 'Können Sie das bitte wiederholen?', en: 'Can you repeat that, please?' },
      { de: 'Bitte sprechen Sie langsamer.', en: 'Please speak more slowly.' },
      { de: 'Wie schreibt man das?', en: 'How do you spell that?' },
      { de: 'Ich verstehe das nicht.', en: 'I don\'t understand that.' },
      { de: 'Können Sie mir bitte helfen?', en: 'Can you help me, please?' },
    ],
  },
];

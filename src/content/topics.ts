// Topic sections: the same words as the units, grouped by theme (family, numbers,
// days, weather, time …), each with a visual widget and quick memory tricks.
import type { Word } from '@/types/content';
import { findLesson, findWord } from './index';

export type TopicWidget =
  | 'count-along'
  | 'number-explorer'
  | 'family-tree'
  | 'possessives'
  | 'week'
  | 'months-seasons'
  | 'clock'
  | 'weather'
  | 'colours'
  | 'alphabet';

export interface Topic {
  id: string;
  title: string;
  titleEn: string;
  emoji: string;
  description: string;
  /** Lessons whose words belong to the topic */
  lessons?: string[];
  /** Extra single words */
  wordIds?: string[];
  widgets?: TopicWidget[];
  tricks: { title: string; body: string }[];
}

export const topics: Topic[] = [
  {
    id: 'greetings',
    title: 'Begrüßung',
    titleEn: 'Greetings & introductions',
    emoji: '👋',
    description: 'Hello, goodbye, how are you, and introducing yourself.',
    lessons: ['u1-l1', 'u1-l2'],
    widgets: ['alphabet'],
    tricks: [
      { title: 'Time of day', body: '**Guten Morgen** until about 11, **Guten Tag** during the day, **Guten Abend** after 6 pm, **Gute Nacht** only when going to bed.' },
      { title: 'du or Sie?', body: 'Friends, family, kids → **du**. Strangers, teachers, the examiner → **Sie**. When in doubt: Sie.' },
      { title: '3-sentence intro', body: '*Ich heiße … · Ich komme aus … · Ich wohne in …* Learn these three by heart: they open the speaking exam.' },
    ],
  },
  {
    id: 'numbers',
    title: 'Zahlen',
    titleEn: 'Numbers & counting',
    emoji: '🔢',
    description: 'Count from 0 to 1000 fast, with tricks for the tricky ones.',
    lessons: ['u2-l1', 'u2-l2'],
    widgets: ['count-along', 'number-explorer'],
    tricks: [
      { title: '0–12: learn as a song', body: '*null, eins, zwei, drei, vier, fünf, sechs, sieben, acht, neun, zehn, elf, zwölf.* These 13 are unique. Use **Count along** below every day until you can say them without looking.' },
      { title: '13–19 = number + zehn', body: 'Like English "-teen": drei**zehn** = thir**teen**. Two small changes: **sech**zehn (no s) and **sieb**zehn (no -en).' },
      { title: 'Tens = number + zig', body: '"-zig" = "-ty": vier**zig** = for**ty**. Learn the 4 odd ones: **zwanzig** (20), **dreißig** (30, with ß!), **sechzig**, **siebzig**.' },
      { title: '21–99 go backwards', body: 'Ones first, then **und**, then tens: 47 = **sieben**-und-**vierzig** ("seven-and-forty"). In listening tasks, **write the second number first**, then put the first in front.' },
      { title: 'Big numbers are glued', body: '125 = **hundert** + **fünfundzwanzig** = hundertfünfundzwanzig. 2026 = **zweitausend**sechsundzwanzig. No spaces, no "and" after hundred.' },
      { title: 'Phone trick: zwo', body: 'On the phone Germans often say **zwo** instead of zwei so it isn\'t confused with drei. Phone numbers are read digit by digit or in pairs.' },
      { title: 'Count on your fingers', body: 'Germans count **starting with the thumb** 👍 = 1. Showing "1" with your index finger may be read as 2!' },
    ],
  },
  {
    id: 'family',
    title: 'Familie',
    titleEn: 'Family members',
    emoji: '👨‍👩‍👧‍👦',
    description: 'Parents, siblings, grandparents and relatives.',
    lessons: ['u3-l1', 'u3-l2'],
    widgets: ['family-tree', 'possessives'],
    tricks: [
      { title: 'They sound like English', body: '**Vater** ≈ father, **Mutter** ≈ mother, **Bruder** ≈ brother, **Schwester** ≈ sister, **Sohn** ≈ son, **Tochter** ≈ daughter.' },
      { title: 'Groß- = grand-', body: 'Groß**vater** = grandfather, Groß**mutter** = grandmother, Groß**eltern** = grandparents. Short: Opa and Oma.' },
      { title: 'Gender is easy here', body: 'Male people → **der**, female people → **die**. Only das Kind and das Baby are neuter.' },
      { title: 'Plural only', body: '**die Eltern** (parents) and **die Geschwister** (siblings) have no singular. So: mein**e** Eltern.' },
    ],
  },
  {
    id: 'days',
    title: 'Wochentage',
    titleEn: 'Days of the week',
    emoji: '📅',
    description: 'Montag to Sonntag, today, tomorrow, yesterday.',
    wordIds: ['u6-montag', 'u6-dienstag', 'u6-mittwoch', 'u6-donnerstag', 'u6-freitag', 'u6-samstag', 'u6-sonntag', 'u6-heute', 'u6-morgen', 'u6-gestern', 'u6-wochenende', 'u6-woche', 'u6-tag'],
    widgets: ['week'],
    tricks: [
      { title: 'All end in -tag except one', body: 'Mon**tag**, Diens**tag**, Donners**tag**, Frei**tag**, Sams**tag**, Sonn**tag**: and **Mittwoch** = "mid-week".' },
      { title: 'Sound-alikes', body: '**Mon**tag = Monday (moon), **Sonn**tag = Sunday (sun), **Frei**tag = Friday, **Donner**stag = Thursday (Thor/thunder).' },
      { title: 'am + day', body: 'On Monday = **am** Montag. Every Monday = **montags** (small m, + s).' },
      { title: 'All der', body: 'Every day of the week is **der**: der Montag, der Freitag.' },
      { title: 'Week rhyme', body: 'Say it as a chant: *Mon-tag, Diens-tag, Mitt-woch — Don-ners-tag, Frei-tag — Sams-tag, Sonn-tag!*' },
    ],
  },
  {
    id: 'months',
    title: 'Monate & Jahreszeiten',
    titleEn: 'Months & seasons',
    emoji: '🍂',
    description: 'Januar to Dezember and the four seasons.',
    lessons: ['u6-l7'],
    wordIds: ['u6-fruehling', 'u6-sommer', 'u6-herbst', 'u6-winter', 'u6-monat'],
    widgets: ['months-seasons'],
    tricks: [
      { title: 'Almost English', body: 'Most months are spelled like English. Watch: **März** (March), **Mai** (May), **Juni/Juli**, **Oktober** (k), **Dezember** (z).' },
      { title: 'im + month/season', body: 'In May = **im** Mai. In winter = **im** Winter. Always "im".' },
      { title: 'All der', body: 'Months and seasons are all **der**: der Mai, der Sommer.' },
      { title: 'Herbst = harvest', body: 'Autumn is harvest time → **Herbst**. Frühling = "early-ling" (früh = early).' },
    ],
  },
  {
    id: 'time',
    title: 'Uhrzeit',
    titleEn: 'Telling the time',
    emoji: '⏰',
    description: 'What time is it? Official and everyday time.',
    lessons: ['u6-l1', 'u6-l6'],
    widgets: ['clock'],
    tricks: [
      { title: 'halb = half TO', body: '**halb acht** = 7:30 (half way to eight), not 8:30! Think "half of the way to 8".' },
      { title: 'Viertel', body: '**Viertel nach** = quarter past, **Viertel vor** = quarter to. Viertel ≈ "fourth".' },
      { title: 'Official = digital', body: 'Trains, TV and appointments: read the digital clock: 14:20 = **vierzehn Uhr zwanzig**.' },
      { title: 'um = at', body: 'At 8 o\'clock = **um** acht Uhr. Question: **Um wie viel Uhr?**' },
    ],
  },
  {
    id: 'weather',
    title: 'Wetter',
    titleEn: 'Weather',
    emoji: '🌦️',
    description: 'Sun, rain, snow, wind and temperatures.',
    lessons: ['u11-l2'],
    wordIds: ['u11-wie-ist-wetter', 'u11-sonnig-warm', 'u11-morgen-regnet'],
    widgets: ['weather'],
    tricks: [
      { title: 'Es + verb', body: 'Weather verbs need **es**: Es **regnet** (it rains), Es **schneit** (it snows).' },
      { title: 'Noun + -ig = adjective', body: 'Sonne → **sonnig**, Wind → **windig**, Wolke → **wolkig**. Easy!' },
      { title: 'Sound-alikes', body: '**Regen** ≈ rain, **Schnee** ≈ snow, **Wind** = wind, **Wetter** ≈ weather (and wet!).' },
      { title: 'Temperatures', body: '"It\'s 20 degrees" = **Es sind 20 Grad**. Below zero: **minus** fünf Grad.' },
    ],
  },
  {
    id: 'food',
    title: 'Essen',
    titleEn: 'Food',
    emoji: '🍎',
    description: 'Bread, fruit, vegetables, meat and more.',
    lessons: ['u4-l1'],
    tricks: [
      { title: 'Halal-friendly German', body: '**Ich esse kein Schweinefleisch** = I don\'t eat pork. **Hähnchen** = chicken, **Rindfleisch** = beef, **Fisch** = fish.' },
      { title: '-chen = das', body: 'Brötchen, Hähnchen: words ending in **-chen** are always **das**.' },
      { title: 'Group words', body: '**das Obst** = fruit (all of it), **das Gemüse** = vegetables (all of it). Both das.' },
    ],
  },
  {
    id: 'cafe',
    title: 'Trinken & im Café',
    titleEn: 'Drinks, meals & ordering',
    emoji: '☕',
    description: 'Drinks, meals of the day and ordering in a café.',
    lessons: ['u4-l2', 'u4-l5'],
    tricks: [
      { title: 'Polite order', body: '**Ich möchte** + einen/eine/ein … + **bitte**. Or: **Ich nehme** …' },
      { title: 'Drinks are mostly der', body: 'der Kaffee, der Tee, der Saft. Exception: **das** Wasser, **die** Milch.' },
      { title: 'Meals = das', body: 'das Frühstück, das Mittagessen, das Abendessen (das Essen = food/meal).' },
      { title: 'Paying', body: '**Die Rechnung, bitte!** → waiter: **Zusammen oder getrennt?** (together or separately)' },
    ],
  },
  {
    id: 'home',
    title: 'Wohnung & Möbel',
    titleEn: 'Home & furniture',
    emoji: '🏠',
    description: 'Rooms, furniture and describing your flat.',
    lessons: ['u5-l1', 'u5-l2'],
    tricks: [
      { title: '…zimmer = das', body: 'das Zimmer → **das** Wohnzimmer, **das** Schlafzimmer, **das** Badezimmer. The last word decides.' },
      { title: 'Opposite pairs', body: 'groß ↔ klein · hell ↔ dunkel · neu ↔ alt · teuer ↔ billig. Learn them in pairs.' },
      { title: 'es gibt', body: '"There is" = **es gibt** + einen/eine/ein: Es gibt einen Balkon.' },
    ],
  },
  {
    id: 'colours',
    title: 'Farben',
    titleEn: 'Colours',
    emoji: '🎨',
    description: 'rot, blau, grün … and how to use them.',
    wordIds: ['u8-rot', 'u8-blau', 'u8-gruen', 'u8-gelb', 'u8-schwarz', 'u8-weiss', 'u8-braun', 'u8-grau'],
    widgets: ['colours'],
    tricks: [
      { title: 'Sound-alikes', body: '**rot** ≈ red, **blau** = blue, **grün** ≈ green, **braun** = brown, **grau** ≈ grey.' },
      { title: 'The tricky three', body: '**gelb** = yellow (g→y), **schwarz** = black (Schwarzwald = Black Forest), **weiß** = white (said "vice").' },
      { title: 'In a sentence', body: 'Der Apfel **ist rot**. After "ist" the colour needs no ending. "In blue" = **in Blau** (capital).' },
    ],
  },
  {
    id: 'clothes',
    title: 'Kleidung',
    titleEn: 'Clothes',
    emoji: '👕',
    description: 'Clothes, sizes and shopping for them.',
    lessons: ['u8-l1'],
    tricks: [
      { title: 'One Hose, one Brille', body: 'Trousers and glasses are **singular** in German: **die Hose** ist neu, **die Brille** ist teuer.' },
      { title: 'Watch out', body: '**der Rock** = skirt (not rock music), **das Kleid** = dress, **die Kleider** = clothes.' },
      { title: 'Handschuh', body: 'Hand + Schuh (shoe) = **glove**. German glues words together!' },
    ],
  },
  {
    id: 'body',
    title: 'Körper',
    titleEn: 'Parts of the body',
    emoji: '🧍',
    description: 'Head to toe.',
    lessons: ['u10-l1'],
    tricks: [
      { title: 'Same as English', body: 'der **Arm**, die **Hand**, der **Finger**: spelled like English!' },
      { title: 'Sound-alikes', body: '**Nase** ≈ nose, **Fuß** ≈ foot, **Herz** ≈ heart, **Zahn** ≈ tooth, **Mund** ≈ mouth.' },
      { title: 'It hurts', body: '**Mein Kopf tut weh** (one) · **Meine Füße tun weh** (more than one).' },
    ],
  },
  {
    id: 'health',
    title: 'Gesundheit',
    titleEn: 'Health & the doctor',
    emoji: '🩺',
    description: 'Feeling ill, symptoms and talking to a doctor.',
    lessons: ['u10-l2', 'u10-l4'],
    tricks: [
      { title: '…schmerzen', body: 'Body part + **schmerzen** = ache: Kopf**schmerzen**, Bauch**schmerzen**, Hals**schmerzen**.' },
      { title: 'Doctor\'s instructions', body: 'The doctor uses the **Sie-imperative**: *Nehmen Sie …*, *Bleiben Sie im Bett*, *Trinken Sie viel*.' },
      { title: 'Gesundheit!', body: 'Someone sneezes → **Gesundheit!** (health!). Someone is ill → **Gute Besserung!**' },
    ],
  },
  {
    id: 'city',
    title: 'In der Stadt',
    titleEn: 'Places in town',
    emoji: '🏙️',
    description: 'Station, bank, pharmacy, school …',
    lessons: ['u9-l1'],
    tricks: [
      { title: 'Glued words', body: 'Bahn + Hof = **Bahnhof** (station), Flug + Hafen = **Flughafen** (airport), krank + Haus = **Krankenhaus** (hospital).' },
      { title: 'zum / zur', body: 'Going to a place: der/das → **zum** (zum Bahnhof), die → **zur** (zur Post).' },
    ],
  },
  {
    id: 'transport',
    title: 'Verkehr',
    titleEn: 'Transport & directions',
    emoji: '🚆',
    description: 'Bus, train, tickets and asking the way.',
    lessons: ['u9-l2', 'u9-l4'],
    tricks: [
      { title: 'mit dem / mit der', body: 'By bus/train/car = **mit dem** Bus/Zug/Auto. By underground = **mit der** U-Bahn. On foot = **zu Fuß**.' },
      { title: 'fahren vs gehen', body: '**fahren** = go by vehicle, **gehen** = go on foot.' },
      { title: 'Directions', body: '**links** (left, both L) · **rechts** (right) · **geradeaus** (straight on).' },
    ],
  },
  {
    id: 'jobs',
    title: 'Berufe',
    titleEn: 'Jobs & work',
    emoji: '💼',
    description: 'Professions, male and female forms.',
    lessons: ['u11-l1'],
    tricks: [
      { title: '-er → -erin', body: 'Male job **-er** (der Lehrer) → female **-erin** (die Lehrerin). Add -in for women, always die.' },
      { title: 'No "a"', body: 'I am a teacher = **Ich bin Lehrer.** No "ein" before jobs!' },
      { title: 'Der Chef', body: '**der Chef** = the boss. A chef/cook = **der Koch**.' },
    ],
  },
  {
    id: 'hobbies',
    title: 'Hobbys',
    titleEn: 'Free time & hobbies',
    emoji: '⚽',
    description: 'What you like doing and making plans.',
    lessons: ['u7-l1', 'u7-l4'],
    tricks: [
      { title: 'verb + gern', body: 'I like swimming = **Ich schwimme gern.** Not "Ich mag schwimmen".' },
      { title: 'Invitation formula', body: '**Wollen wir …?** (shall we) → **Gute Idee!** or **Leider kann ich nicht.**' },
    ],
  },
  {
    id: 'forms',
    title: 'Formulare & Termine',
    titleEn: 'Forms & appointments',
    emoji: '📝',
    description: 'Exam Schreiben: forms, appointments and messages.',
    lessons: ['u12-l1', 'u12-l2', 'u12-l5'],
    tricks: [
      { title: 'Form words', body: '**Vorname** first name · **Familienname** surname · **Geburtsdatum** date of birth · **Staatsangehörigkeit** nationality · **Unterschrift** signature.' },
      { title: 'Termin ≠ date', body: '**der Termin** = appointment (doctor, office). A romantic date is "ein Date"!' },
      { title: 'Exam lifesavers', body: '**Können Sie das bitte wiederholen?** · **Bitte sprechen Sie langsamer.**' },
    ],
  },
  {
    id: 'countries',
    title: 'Länder & Sprachen',
    titleEn: 'Countries & languages',
    emoji: '🌍',
    description: 'Where people come from and what they speak.',
    lessons: ['u1-l3'],
    tricks: [
      { title: 'aus + country', body: '**Ich komme aus** Pakistan / Deutschland. A few have an article: aus **der** Schweiz, aus **der** Türkei.' },
      { title: 'Languages end in -isch', body: 'Engl**isch**, Pakistan → Urdu, Türk**isch**, Span**isch**. But: **Deutsch**.' },
    ],
  },
];

/** Every word of a topic (from its lessons and extra ids), without duplicates. */
export function topicWords(topic: Topic): Word[] {
  const out: Word[] = [];
  const seen = new Set<string>();
  const add = (w?: Word) => {
    if (w && !seen.has(w.id)) {
      seen.add(w.id);
      out.push(w);
    }
  };
  for (const id of topic.lessons ?? []) {
    const l = findLesson(id)?.lesson;
    if (l && l.kind !== 'grammar') l.words.forEach(add);
  }
  for (const id of topic.wordIds ?? []) add(findWord(id)?.word);
  return out;
}

export function findTopic(id: string): Topic | undefined {
  return topics.find((t) => t.id === id);
}

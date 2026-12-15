// Tricky German sounds: how to make them, example words and minimal pairs.

export interface SoundDrill {
  id: string;
  /** The letters, e.g. "ü" */
  sound: string;
  title: string;
  /** How to make the sound (mouth, tongue, lips) */
  how: string[];
  examples: { de: string; en: string }[];
  /** Pairs that differ only in this sound, for "which one do you hear?" */
  pairs: { a: { de: string; en: string }; b: { de: string; en: string } }[];
}

export const sounds: SoundDrill[] = [
  {
    id: 'ue', sound: 'ü', title: 'ü: "ee" with round lips',
    how: ['Say a long **"ee"** (as in "see").', 'Keep your tongue exactly there…', '…and round your lips like for **"oo"**. That\'s ü!'],
    examples: [{ de: 'fünf', en: 'five' }, { de: 'Tür', en: 'door' }, { de: 'müde', en: 'tired' }, { de: 'Tschüss', en: 'bye' }, { de: 'Frühstück', en: 'breakfast' }],
    pairs: [
      { a: { de: 'vier', en: 'four' }, b: { de: 'für', en: 'for' } },
      { a: { de: 'Bruder', en: 'brother' }, b: { de: 'Brüder', en: 'brothers' } },
      { a: { de: 'Kuchen', en: 'cake' }, b: { de: 'Küche', en: 'kitchen' } },
      { a: { de: 'spielen', en: 'to play' }, b: { de: 'spülen', en: 'to rinse' } },
    ],
  },
  {
    id: 'oe', sound: 'ö', title: 'ö: "e" with round lips',
    how: ['Say **"e"** as in "bed" (or "ay").', 'Keep the tongue there and round your lips.', 'It sounds a bit like the "u" in British "fur".'],
    examples: [{ de: 'schön', en: 'beautiful' }, { de: 'zwölf', en: 'twelve' }, { de: 'hören', en: 'to hear' }, { de: 'Größe', en: 'size' }, { de: 'Österreich', en: 'Austria' }],
    pairs: [
      { a: { de: 'schon', en: 'already' }, b: { de: 'schön', en: 'beautiful' } },
      { a: { de: 'Tochter', en: 'daughter' }, b: { de: 'Töchter', en: 'daughters' } },
      { a: { de: 'kennen', en: 'to know' }, b: { de: 'können', en: 'can' } },
    ],
  },
  {
    id: 'ae', sound: 'ä', title: 'ä: like "e" in "bed"',
    how: ['ä is simply an open **"e"** like in "bed" or "air".', 'Long ä (Käse) is like the "ai" in "air".', 'It often appears in plurals: Apfel → Äpfel.'],
    examples: [{ de: 'Käse', en: 'cheese' }, { de: 'spät', en: 'late' }, { de: 'Äpfel', en: 'apples' }, { de: 'Mädchen', en: 'girl' }, { de: 'Hände', en: 'hands' }],
    pairs: [
      { a: { de: 'Apfel', en: 'apple' }, b: { de: 'Äpfel', en: 'apples' } },
      { a: { de: 'Vater', en: 'father' }, b: { de: 'Väter', en: 'fathers' } },
      { a: { de: 'Mann', en: 'man' }, b: { de: 'Männer', en: 'men' } },
    ],
  },
  {
    id: 'ach', sound: 'ch (ach)', title: 'ch after a, o, u: the throaty one',
    how: ['After **a, o, u, au**, ch is made at the back of the mouth.', 'Like gently clearing your throat, or the Urdu/Arabic **"kh"** (خ).', 'Never say it like "k" or "tsh".'],
    examples: [{ de: 'acht', en: 'eight' }, { de: 'Nacht', en: 'night' }, { de: 'Buch', en: 'book' }, { de: 'Woche', en: 'week' }, { de: 'Kuchen', en: 'cake' }],
    pairs: [
      { a: { de: 'Nacht', en: 'night' }, b: { de: 'nackt', en: 'naked' } },
      { a: { de: 'Buch', en: 'book' }, b: { de: 'Bücher', en: 'books' } },
    ],
  },
  {
    id: 'ich', sound: 'ch (ich)', title: 'ch after e, i, ü, ö, ä: the soft hiss',
    how: ['After **e, i, ä, ö, ü** and consonants, ch is soft and at the front.', 'Smile slightly and whisper the "h" in "huge".', 'Not "sh" and not "k": ich, nicht, Milch.'],
    examples: [{ de: 'ich', en: 'I' }, { de: 'nicht', en: 'not' }, { de: 'Milch', en: 'milk' }, { de: 'sprechen', en: 'to speak' }, { de: 'Küche', en: 'kitchen' }],
    pairs: [
      { a: { de: 'Koch', en: 'cook' }, b: { de: 'Köche', en: 'cooks' } },
      { a: { de: 'Kirche', en: 'church' }, b: { de: 'Kirsche', en: 'cherry' } },
    ],
  },
  {
    id: 'r', sound: 'r', title: 'r: gargle it, or drop it at the end',
    how: ['At the start of a syllable, make r in the throat, like a soft **gargle**.', 'At the end of a word, r becomes a short **"a"**: Vater ≈ "Fah-ta", hier ≈ "hee-a".', 'A rolled tongue-r (like Urdu ر) is also understood everywhere.'],
    examples: [{ de: 'rot', en: 'red' }, { de: 'drei', en: 'three' }, { de: 'Reis', en: 'rice' }, { de: 'Vater', en: 'father' }, { de: 'hier', en: 'here' }],
    pairs: [
      { a: { de: 'Reis', en: 'rice' }, b: { de: 'Eis', en: 'ice cream' } },
      { a: { de: 'Rat', en: 'advice' }, b: { de: 'Rad', en: 'wheel' } },
    ],
  },
  {
    id: 'z', sound: 'z', title: 'z = "ts"',
    how: ['German z is always **"ts"**, as in "cats".', 'Zimmer = "TSIM-mer", zehn = "tsayn".', 'Same for **tz**: Platz, jetzt.'],
    examples: [{ de: 'zehn', en: 'ten' }, { de: 'Zimmer', en: 'room' }, { de: 'Zug', en: 'train' }, { de: 'Zahn', en: 'tooth' }, { de: 'Platz', en: 'square' }],
    pairs: [
      { a: { de: 'zehn', en: 'ten' }, b: { de: 'sehen', en: 'to see' } },
      { a: { de: 'Zeit', en: 'time' }, b: { de: 'seit', en: 'since' } },
    ],
  },
  {
    id: 'ei-ie', sound: 'ei / ie', title: 'ei = "eye", ie = "ee"',
    how: ['**ei** sounds like English "eye": drei, mein, Reis.', '**ie** sounds like a long "ee": vier, wie, sieben.', 'Trick: say the **second** letter in English: e**i** → "I", i**e** → "E".'],
    examples: [{ de: 'drei', en: 'three' }, { de: 'heißen', en: 'to be called' }, { de: 'vier', en: 'four' }, { de: 'spielen', en: 'to play' }, { de: 'Wiedersehen', en: 'goodbye' }],
    pairs: [
      { a: { de: 'Wien', en: 'Vienna' }, b: { de: 'Wein', en: 'wine' } },
      { a: { de: 'Lied', en: 'song' }, b: { de: 'Leid', en: 'sorrow' } },
      { a: { de: 'Biene', en: 'bee' }, b: { de: 'Beine', en: 'legs' } },
    ],
  },
  {
    id: 'sch', sound: 'sch · sp · st', title: 'sch = "sh", sp/st = "shp/sht"',
    how: ['**sch** = English "sh": Schule, Tasche.', 'At the start of a word, **sp** = "shp" and **st** = "sht".', 'Sprache = "SHPRAH-khe", Stadt = "SHTAT".'],
    examples: [{ de: 'Schule', en: 'school' }, { de: 'Sprache', en: 'language' }, { de: 'Straße', en: 'street' }, { de: 'Stadt', en: 'city' }, { de: 'sprechen', en: 'to speak' }],
    pairs: [
      { a: { de: 'Sprache', en: 'language' }, b: { de: 'Sache', en: 'thing' } },
      { a: { de: 'Stuhl', en: 'chair' }, b: { de: 'Schuh', en: 'shoe' } },
    ],
  },
  {
    id: 'wvj', sound: 'w · v · j', title: 'w = "v", v = "f", j = "y"',
    how: ['**w** sounds like English **v**: Wasser = "VAS-ser".', '**v** usually sounds like **f**: Vater = "FAH-ter", vier = "feer".', '**j** sounds like **y**: ja = "yah", Jahr = "yaar".'],
    examples: [{ de: 'Wasser', en: 'water' }, { de: 'wohnen', en: 'to live' }, { de: 'Vater', en: 'father' }, { de: 'vier', en: 'four' }, { de: 'ja', en: 'yes' }],
    pairs: [
      { a: { de: 'Wein', en: 'wine' }, b: { de: 'fein', en: 'fine' } },
      { a: { de: 'wir', en: 'we' }, b: { de: 'vier', en: 'four' } },
    ],
  },
  {
    id: 'eu', sound: 'eu / äu', title: 'eu and äu = "oy"',
    how: ['Both **eu** and **äu** sound like "oy" in "boy".', 'Deutsch = "DOYTSH", neu = "noy", Häuser = "HOY-zer".'],
    examples: [{ de: 'neu', en: 'new' }, { de: 'heute', en: 'today' }, { de: 'Deutsch', en: 'German' }, { de: 'teuer', en: 'expensive' }, { de: 'Häuser', en: 'houses' }],
    pairs: [
      { a: { de: 'neun', en: 'nine' }, b: { de: 'nein', en: 'no' } },
      { a: { de: 'heute', en: 'today' }, b: { de: 'Haut', en: 'skin' } },
    ],
  },
  {
    id: 's', sound: 's', title: 's before a vowel = "z"',
    how: ['At the start of a word before a vowel, s is voiced like English **"z"**.', 'Sonne = "ZON-ne", sieben = "ZEE-ben", Sie = "zee".', 'ß and ss are always a sharp "s".'],
    examples: [{ de: 'Sonne', en: 'sun' }, { de: 'sieben', en: 'seven' }, { de: 'Saft', en: 'juice' }, { de: 'Suppe', en: 'soup' }, { de: 'heißen', en: 'to be called' }],
    pairs: [
      { a: { de: 'reisen', en: 'to travel' }, b: { de: 'reißen', en: 'to tear' } },
    ],
  },
];

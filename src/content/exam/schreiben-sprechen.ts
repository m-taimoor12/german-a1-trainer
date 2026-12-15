// Schreiben (writing) and Sprechen (speaking) tasks in the style of Goethe A1.

/* ---------------- Schreiben Teil 1: fill in a form ---------------- */
export interface FormTask {
  id: string;
  text: string;
  fields: { label: string; answer: string; accept?: string[] }[];
}

export const formTasks: FormTask[] = [
  {
    id: 's1-1',
    text: 'Ihr Freund Bilal Ahmed möchte einen Deutschkurs machen. Er ist am 12. März 2002 in Karachi geboren und wohnt in der Gartenstraße 5 in 10115 Berlin. Er ist ledig. Er möchte am Abend lernen.',
    fields: [
      { label: 'Familienname', answer: 'Ahmed' },
      { label: 'Geburtsort', answer: 'Karachi' },
      { label: 'Postleitzahl, Wohnort', answer: '10115 Berlin', accept: ['10115, Berlin', 'Berlin 10115'] },
      { label: 'Familienstand', answer: 'ledig' },
      { label: 'Kurszeit (Vormittag / Abend)', answer: 'Abend', accept: ['am Abend', 'abends'] },
    ],
  },
  {
    id: 's1-2',
    text: 'Ihre Freundin Sara Malik und ihr Mann fahren mit dem Zug nach München. Sie fahren am 5. Juni. Sie haben ein Kind (6 Jahre). Sie möchten mit Kreditkarte bezahlen. Saras Telefonnummer ist 0176 445566.',
    fields: [
      { label: 'Name', answer: 'Malik', accept: ['Sara Malik'] },
      { label: 'Reiseziel', answer: 'München' },
      { label: 'Anzahl Erwachsene', answer: '2', accept: ['zwei'] },
      { label: 'Datum', answer: '5. Juni', accept: ['5 juni', '05.06.', '5.6.'] },
      { label: 'Zahlung (bar / Kreditkarte)', answer: 'Kreditkarte' },
    ],
  },
  {
    id: 's1-3',
    text: 'Ihr Kollege Omar Farooq möchte im Sportclub Fit schwimmen. Er ist 27 Jahre alt, kommt aus Pakistan und arbeitet als Ingenieur. Er möchte am Wochenende schwimmen. Seine E-Mail ist omar.f@mail.de.',
    fields: [
      { label: 'Vorname', answer: 'Omar' },
      { label: 'Alter', answer: '27', accept: ['siebenundzwanzig'] },
      { label: 'Herkunftsland', answer: 'Pakistan' },
      { label: 'Beruf', answer: 'Ingenieur' },
      { label: 'Wann? (Woche / Wochenende)', answer: 'Wochenende', accept: ['am Wochenende'] },
    ],
  },
];

/* ---------------- Schreiben Teil 2: short message ---------------- */
export interface EmailTask {
  id: string;
  situation: string;
  formal: boolean;
  /** Each point with words that show the learner wrote about it */
  points: { text: string; keywords: string[] }[];
  model: string;
}

export const emailTasks: EmailTask[] = [
  {
    id: 's2-1', formal: false,
    situation: 'Ihre Freundin Anna hat Sie zu ihrer Geburtstagsparty am Samstag eingeladen. Sie können nicht kommen. Schreiben Sie Anna eine E-Mail.',
    points: [
      { text: 'Danken Sie für die Einladung.', keywords: ['dank', 'einladung'] },
      { text: 'Warum können Sie nicht kommen?', keywords: ['leider', 'kann nicht', 'muss', 'krank', 'arbeit'] },
      { text: 'Machen Sie einen neuen Vorschlag.', keywords: ['sonntag', 'montag', 'nächste', 'zeit', 'treffen', 'kaffee', 'kino'] },
    ],
    model: 'Liebe Anna,\nvielen Dank für die Einladung zu deiner Party. Leider kann ich am Samstag nicht kommen, ich muss arbeiten. Hast du am Sonntag Zeit? Wir können zusammen Kaffee trinken.\nViele Grüße\nAli',
  },
  {
    id: 's2-2', formal: true,
    situation: 'Sie möchten einen Deutschkurs an der Sprachschule "Lingua" machen. Schreiben Sie eine E-Mail an die Schule.',
    points: [
      { text: 'Welchen Kurs möchten Sie machen?', keywords: ['a1', 'deutschkurs', 'kurs'] },
      { text: 'Wann haben Sie Zeit?', keywords: ['abend', 'vormittag', 'nachmittag', 'montag', 'dienstag', 'mittwoch', 'donnerstag', 'freitag', 'samstag', 'wochenende', 'uhr', 'zeit'] },
      { text: 'Fragen Sie nach dem Preis.', keywords: ['preis', 'kostet', 'kosten'] },
    ],
    model: 'Sehr geehrte Damen und Herren,\nich möchte einen Deutschkurs A1 machen. Ich habe nur am Abend Zeit, von Montag bis Donnerstag. Was kostet der Kurs?\nMit freundlichen Grüßen\nAli Khan',
  },
  {
    id: 's2-3', formal: false,
    situation: 'Ihr Freund Max kommt am Wochenende zu Besuch in Ihre Stadt. Schreiben Sie Max eine Nachricht.',
    points: [
      { text: 'Wo treffen Sie sich?', keywords: ['bahnhof', 'café', 'park', 'hause', 'treffen', 'vor dem', 'am '] },
      { text: 'Wann treffen Sie sich?', keywords: ['uhr', 'samstag', 'sonntag', 'freitag', 'morgen', 'abend'] },
      { text: 'Was machen Sie zusammen?', keywords: ['essen', 'kino', 'museum', 'spazieren', 'stadt', 'fußball', 'besuchen', 'gehen'] },
    ],
    model: 'Lieber Max,\nich freue mich auf deinen Besuch! Wir treffen uns am Samstag um zehn Uhr am Bahnhof. Dann gehen wir ins Museum und am Abend essen wir pakistanisch.\nBis Samstag!\nAli',
  },
  {
    id: 's2-4', formal: true,
    situation: 'Sie haben morgen um 10 Uhr einen Termin bei Dr. Lang. Sie können nicht kommen. Schreiben Sie an die Praxis.',
    points: [
      { text: 'Sagen Sie den Termin ab.', keywords: ['termin', 'absagen', 'nicht kommen', 'kann nicht', 'leider'] },
      { text: 'Warum können Sie nicht kommen?', keywords: ['arbeit', 'krank', 'muss', 'kind', 'prüfung', 'weil'] },
      { text: 'Bitten Sie um einen neuen Termin.', keywords: ['neuen termin', 'andere', 'nächste woche', 'wann', 'bitte'] },
    ],
    model: 'Sehr geehrte Damen und Herren,\nleider kann ich morgen um 10 Uhr nicht zum Termin kommen. Ich muss arbeiten. Haben Sie nächste Woche einen neuen Termin für mich?\nMit freundlichen Grüßen\nAli Khan',
  },
];

/* ---------------- Sprechen ---------------- */

/** Teil 1: introduce yourself; each item is checked in what you say. */
export const introPoints: { label: string; prompt: string; keywords: string[] }[] = [
  { label: 'Name', prompt: 'Name?', keywords: ['heiße', 'heisse', 'name ist', 'bin'] },
  { label: 'Alter', prompt: 'Alter?', keywords: ['jahre alt', 'jahre'] },
  { label: 'Land', prompt: 'Land?', keywords: ['komme aus', 'aus'] },
  { label: 'Wohnort', prompt: 'Wohnort?', keywords: ['wohne in', 'wohne', 'lebe in'] },
  { label: 'Sprachen', prompt: 'Sprachen?', keywords: ['spreche', 'sprache'] },
  { label: 'Beruf', prompt: 'Beruf?', keywords: ['student', 'studentin', 'arbeite', 'bin ', 'studiere', 'beruf'] },
  { label: 'Hobby', prompt: 'Hobby?', keywords: ['gern', 'hobby', 'spiele', 'lese', 'mag'] },
];

/** Teil 2: a topic and a word card; the learner asks a question with the word. */
export const questionCards: { topic: string; word: string; example: string; answer: string }[] = [
  { topic: 'Essen und Trinken', word: 'Frühstück', example: 'Was isst du zum Frühstück?', answer: 'Ich esse Brot mit Käse.' },
  { topic: 'Essen und Trinken', word: 'Lieblingsessen', example: 'Was ist dein Lieblingsessen?', answer: 'Mein Lieblingsessen ist Biryani.' },
  { topic: 'Essen und Trinken', word: 'Kaffee', example: 'Trinkst du gern Kaffee?', answer: 'Nein, ich trinke lieber Tee.' },
  { topic: 'Freizeit', word: 'Sport', example: 'Machst du gern Sport?', answer: 'Ja, ich spiele Fußball.' },
  { topic: 'Freizeit', word: 'Wochenende', example: 'Was machst du am Wochenende?', answer: 'Ich besuche meine Familie.' },
  { topic: 'Freizeit', word: 'Kino', example: 'Gehst du oft ins Kino?', answer: 'Nein, nur manchmal.' },
  { topic: 'Wohnen', word: 'Wohnung', example: 'Wie groß ist deine Wohnung?', answer: 'Sie hat drei Zimmer.' },
  { topic: 'Familie', word: 'Geschwister', example: 'Hast du Geschwister?', answer: 'Ja, ich habe einen Bruder.' },
  { topic: 'Arbeit', word: 'Beruf', example: 'Was bist du von Beruf?', answer: 'Ich bin Student.' },
  { topic: 'Reisen', word: 'Zug', example: 'Fährst du gern mit dem Zug?', answer: 'Ja, das ist bequem.' },
];

/** Teil 3: a picture card; the learner makes a polite request. */
export const requestCards: { emoji: string; task: string; keywords: string[][]; example: string }[] = [
  { emoji: '🪟', task: 'Ask someone to open the window.', keywords: [['fenster'], ['öffnen', 'aufmachen', 'auf']], example: 'Können Sie bitte das Fenster öffnen?' },
  { emoji: '🧂', task: 'Ask for the salt at the table.', keywords: [['salz'], ['geben', 'haben', 'bitte']], example: 'Kannst du mir bitte das Salz geben?' },
  { emoji: '🔁', task: 'Ask someone to repeat.', keywords: [['wiederholen', 'noch einmal', 'nochmal']], example: 'Können Sie das bitte wiederholen?' },
  { emoji: '🖊️', task: 'Ask to borrow a pen.', keywords: [['kuli', 'stift', 'kugelschreiber'], ['haben', 'geben', 'bitte']], example: 'Hast du bitte einen Kuli für mich?' },
  { emoji: '🚉', task: 'Ask for the way to the station.', keywords: [['bahnhof'], ['wo', 'wie', 'weg']], example: 'Entschuldigung, wo ist der Bahnhof?' },
  { emoji: '🕐', task: 'Ask what time it is.', keywords: [['spät', 'uhr']], example: 'Entschuldigung, wie spät ist es?' },
  { emoji: '🧾', task: 'Ask for the bill in a café.', keywords: [['rechnung', 'zahlen', 'bezahlen']], example: 'Die Rechnung, bitte!' },
  { emoji: '🐢', task: 'Ask someone to speak more slowly.', keywords: [['langsam', 'langsamer']], example: 'Können Sie bitte langsamer sprechen?' },
];

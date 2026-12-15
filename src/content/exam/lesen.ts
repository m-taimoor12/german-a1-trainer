// Lesen (reading) bank in the style of Goethe A1.
// Teil 1: short emails/letters (true/false) · Teil 2: two ads, choose a or b · Teil 3: signs (true/false)

export interface LesenText {
  id: string;
  title: string;
  text: string;
  statements: { text: string; answer: boolean }[];
}
export interface LesenAds {
  id: string;
  situation: string;
  a: string;
  b: string;
  answer: 'a' | 'b';
}
export interface LesenSign {
  id: string;
  sign: string;
  statement: string;
  answer: boolean;
}

export const lesenTeil1: LesenText[] = [
  {
    id: 'l1-1', title: 'E-Mail',
    text: 'Liebe Maria,\nam Samstag habe ich Geburtstag. Ich möchte mit meinen Freunden grillen. Wir treffen uns um 16 Uhr im Park am See. Kannst du einen Salat mitbringen? Mein Bruder bringt die Getränke.\nViele Grüße\nJulia',
    statements: [
      { text: 'Julia feiert ihren Geburtstag am Samstag.', answer: true },
      { text: 'Die Party ist bei Julia zu Hause.', answer: false },
      { text: 'Maria soll Getränke mitbringen.', answer: false },
    ],
  },
  {
    id: 'l1-2', title: 'Nachricht',
    text: 'Hallo Herr Ahmed,\nleider bin ich heute krank und kann nicht zur Arbeit kommen. Ich war schon beim Arzt. Ich bleibe bis Mittwoch zu Hause. Am Donnerstag bin ich wieder im Büro.\nMit freundlichen Grüßen\nKlaus Becker',
    statements: [
      { text: 'Herr Becker arbeitet heute nicht.', answer: true },
      { text: 'Er geht morgen zum Arzt.', answer: false },
      { text: 'Am Donnerstag arbeitet er wieder.', answer: true },
    ],
  },
  {
    id: 'l1-3', title: 'E-Mail',
    text: 'Hallo Tim,\nich bin jetzt in Wien! Die Stadt ist sehr schön, aber das Wetter ist schlecht. Es regnet jeden Tag. Mein Hotel ist klein, aber das Frühstück ist super. Am Freitag fahre ich mit dem Zug zurück nach Hamburg.\nBis bald!\nLena',
    statements: [
      { text: 'Lena ist in Wien.', answer: true },
      { text: 'Das Wetter ist gut.', answer: false },
      { text: 'Lena fliegt nach Hamburg zurück.', answer: false },
    ],
  },
  {
    id: 'l1-4', title: 'Brief',
    text: 'Liebe Familie Yilmaz,\nwir sind die neuen Nachbarn im zweiten Stock. Am Sonntag um 15 Uhr machen wir ein kleines Fest im Garten. Es gibt Kaffee und Kuchen. Sie und Ihre Kinder sind herzlich eingeladen!\nIhre Familie Schmidt',
    statements: [
      { text: 'Familie Schmidt wohnt im zweiten Stock.', answer: true },
      { text: 'Das Fest ist am Samstag.', answer: false },
      { text: 'Die Kinder dürfen auch kommen.', answer: true },
    ],
  },
  {
    id: 'l1-5', title: 'E-Mail',
    text: 'Sehr geehrte Frau Weber,\nich möchte im März einen Deutschkurs machen. Ich arbeite von Montag bis Freitag bis 17 Uhr. Haben Sie auch Abendkurse oder Kurse am Samstag? Bitte schreiben Sie mir die Preise.\nMit freundlichen Grüßen\nAli Raza',
    statements: [
      { text: 'Herr Raza sucht einen Kurs für März.', answer: true },
      { text: 'Er kann nur am Vormittag lernen.', answer: false },
      { text: 'Er möchte wissen, was der Kurs kostet.', answer: true },
    ],
  },
];

export const lesenTeil2: LesenAds[] = [
  { id: 'l2-1', situation: 'Sie möchten am Wochenende schwimmen gehen.', a: 'Hallenbad Mitte: Mo–Fr 7–21 Uhr. Am Wochenende geschlossen.', b: 'Freizeitbad Sonnental: täglich 9–22 Uhr, auch Samstag und Sonntag.', answer: 'b' },
  { id: 'l2-2', situation: 'Sie suchen eine billige Wohnung für eine Person.', a: '1-Zimmer-Wohnung, 30 m², Küche, Bad, 380 € warm.', b: '4-Zimmer-Wohnung mit Garten, 120 m², 1.650 €.', answer: 'a' },
  { id: 'l2-3', situation: 'Sie möchten Deutsch lernen, aber Sie haben nur abends Zeit.', a: 'Sprachschule Lingua: Intensivkurse Mo–Fr 9–13 Uhr.', b: 'Volkshochschule: Deutschkurse A1, Di und Do 18:30–20:45 Uhr.', answer: 'b' },
  { id: 'l2-4', situation: 'Sie möchten mit dem Zug von Berlin nach Hamburg fahren.', a: 'www.bahn.de: Fahrkarten und Fahrpläne für ganz Deutschland.', b: 'www.flug-billig.de: günstige Flüge nach Europa.', answer: 'a' },
  { id: 'l2-5', situation: 'Ihr Kind ist krank. Es ist Sonntag.', a: 'Kinderarzt Dr. Lang: Mo–Fr 8–12 und 15–18 Uhr.', b: 'Ärztlicher Notdienst: Wochenende und Feiertage, Tel. 116 117.', answer: 'b' },
  { id: 'l2-6', situation: 'Sie möchten ein altes Fahrrad kaufen.', a: 'Fahrradladen Speedy: neue Räder ab 699 €.', b: 'Flohmarkt am Rathaus, Samstag: gebrauchte Fahrräder, Kleidung, Bücher.', answer: 'b' },
  { id: 'l2-7', situation: 'Sie möchten am Abend Pakistanisch essen gehen.', a: 'Restaurant Lahore: Spezialitäten aus Pakistan, täglich 17–23 Uhr.', b: 'Bäckerei Müller: Brot und Kuchen, 6–14 Uhr.', answer: 'a' },
];

export const lesenTeil3: LesenSign[] = [
  { id: 'l3-1', sign: 'Praxis Dr. Krause\nSprechzeiten: Mo, Di, Do 8–12 Uhr\nMittwoch und Freitag geschlossen', statement: 'Sie können am Freitag zum Arzt gehen.', answer: false },
  { id: 'l3-2', sign: 'Bitte nicht rauchen!', statement: 'Hier darf man rauchen.', answer: false },
  { id: 'l3-3', sign: 'Bäckerei Schmidt\nWir haben Urlaub vom 1. bis 15. August.\nAb 16. August sind wir wieder für Sie da.', statement: 'Die Bäckerei ist am 20. August geöffnet.', answer: true },
  { id: 'l3-4', sign: 'Kasse 3 geschlossen. Bitte gehen Sie zu Kasse 1 oder 2.', statement: 'Sie können an Kasse 3 bezahlen.', answer: false },
  { id: 'l3-5', sign: 'Deutschkurs A1: Raum 204 → 2. Stock', statement: 'Der Kurs ist im zweiten Stock.', answer: true },
  { id: 'l3-6', sign: 'Heute frisch: Erdbeeren 500 g nur 1,99 €!', statement: 'Die Erdbeeren kosten heute weniger als 2 €.', answer: true },
  { id: 'l3-7', sign: 'Bibliothek: Bücher bitte bis Samstag zurückbringen.', statement: 'Sie müssen die Bücher bis Samstag abgeben.', answer: true },
  { id: 'l3-8', sign: 'Parken nur für Gäste des Hotels.', statement: 'Alle dürfen hier parken.', answer: false },
];

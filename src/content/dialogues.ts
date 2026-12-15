// Role-play dialogues. The app speaks part A; the learner speaks part B.

export interface DialogueLine {
  who: 'A' | 'B';
  de: string;
  en: string;
}

export interface Dialogue {
  id: string;
  title: string;
  titleEn: string;
  emoji: string;
  /** Who A and B are */
  roles: { A: string; B: string };
  unit: number;
  lines: DialogueLine[];
}

export const dialogues: Dialogue[] = [
  {
    id: 'kennenlernen', title: 'Kennenlernen', titleEn: 'Meeting someone', emoji: '🤝', unit: 1,
    roles: { A: 'Anna', B: 'You' },
    lines: [
      { who: 'A', de: 'Hallo! Ich heiße Anna. Wie heißt du?', en: 'Hi! My name is Anna. What\'s your name?' },
      { who: 'B', de: 'Hallo Anna! Ich heiße Ali.', en: 'Hi Anna! My name is Ali.' },
      { who: 'A', de: 'Woher kommst du, Ali?', en: 'Where are you from, Ali?' },
      { who: 'B', de: 'Ich komme aus Pakistan. Und du?', en: 'I\'m from Pakistan. And you?' },
      { who: 'A', de: 'Ich komme aus Deutschland, aus Berlin. Was machst du hier?', en: 'I\'m from Germany, from Berlin. What are you doing here?' },
      { who: 'B', de: 'Ich lerne Deutsch. Ich bin Student.', en: 'I\'m learning German. I\'m a student.' },
      { who: 'A', de: 'Toll! Freut mich!', en: 'Great! Nice to meet you!' },
      { who: 'B', de: 'Freut mich auch! Tschüss!', en: 'Nice to meet you too! Bye!' },
    ],
  },
  {
    id: 'cafe', title: 'Im Café', titleEn: 'In the café', emoji: '☕', unit: 4,
    roles: { A: 'Waiter', B: 'You' },
    lines: [
      { who: 'A', de: 'Guten Tag! Was möchten Sie?', en: 'Hello! What would you like?' },
      { who: 'B', de: 'Ich möchte einen Tee, bitte.', en: 'I\'d like a tea, please.' },
      { who: 'A', de: 'Gern. Möchten Sie auch etwas essen?', en: 'Sure. Would you like something to eat too?' },
      { who: 'B', de: 'Ja, ich nehme ein Stück Kuchen.', en: 'Yes, I\'ll have a piece of cake.' },
      { who: 'A', de: 'Sehr gern. Sonst noch etwas?', en: 'Very well. Anything else?' },
      { who: 'B', de: 'Nein, danke. Was kostet das?', en: 'No, thanks. How much is that?' },
      { who: 'A', de: 'Das macht sechs Euro fünfzig.', en: 'That\'s six euros fifty.' },
      { who: 'B', de: 'Hier, bitte. Stimmt so!', en: 'Here you are. Keep the change!' },
    ],
  },
  {
    id: 'wohnung', title: 'Die neue Wohnung', titleEn: 'The new flat', emoji: '🏠', unit: 5,
    roles: { A: 'Sara', B: 'You' },
    lines: [
      { who: 'A', de: 'Du hast eine neue Wohnung? Wie ist sie?', en: 'You have a new flat? What is it like?' },
      { who: 'B', de: 'Sie ist klein, aber sehr hell.', en: 'It\'s small but very bright.' },
      { who: 'A', de: 'Wie viele Zimmer hat die Wohnung?', en: 'How many rooms does the flat have?' },
      { who: 'B', de: 'Sie hat zwei Zimmer, eine Küche und ein Bad.', en: 'It has two rooms, a kitchen and a bathroom.' },
      { who: 'A', de: 'Gibt es auch einen Balkon?', en: 'Is there a balcony too?' },
      { who: 'B', de: 'Ja, es gibt einen kleinen Balkon.', en: 'Yes, there is a small balcony.' },
      { who: 'A', de: 'Und ist die Miete teuer?', en: 'And is the rent expensive?' },
      { who: 'B', de: 'Nein, sie ist nicht so teuer.', en: 'No, it isn\'t that expensive.' },
    ],
  },
  {
    id: 'verabredung', title: 'Eine Verabredung', titleEn: 'Making plans', emoji: '🎬', unit: 7,
    roles: { A: 'Max', B: 'You' },
    lines: [
      { who: 'A', de: 'Hast du am Samstag Zeit?', en: 'Are you free on Saturday?' },
      { who: 'B', de: 'Am Samstag muss ich leider arbeiten.', en: 'Unfortunately I have to work on Saturday.' },
      { who: 'A', de: 'Schade! Und am Sonntag?', en: 'Too bad! And on Sunday?' },
      { who: 'B', de: 'Am Sonntag habe ich Zeit. Was wollen wir machen?', en: 'On Sunday I\'m free. What shall we do?' },
      { who: 'A', de: 'Wollen wir ins Kino gehen?', en: 'Shall we go to the cinema?' },
      { who: 'B', de: 'Gute Idee! Um wie viel Uhr?', en: 'Good idea! At what time?' },
      { who: 'A', de: 'Um halb acht vor dem Kino?', en: 'At half past seven in front of the cinema?' },
      { who: 'B', de: 'Super, bis Sonntag!', en: 'Great, see you on Sunday!' },
    ],
  },
  {
    id: 'einkaufen', title: 'Im Kleidungsgeschäft', titleEn: 'Buying clothes', emoji: '🧥', unit: 8,
    roles: { A: 'Shop assistant', B: 'You' },
    lines: [
      { who: 'A', de: 'Guten Tag! Kann ich Ihnen helfen?', en: 'Hello! Can I help you?' },
      { who: 'B', de: 'Ja, bitte. Ich suche eine Jacke.', en: 'Yes, please. I\'m looking for a jacket.' },
      { who: 'A', de: 'Welche Größe haben Sie?', en: 'What size are you?' },
      { who: 'B', de: 'Größe M. Haben Sie die Jacke auch in Blau?', en: 'Size M. Do you also have the jacket in blue?' },
      { who: 'A', de: 'Ja, hier bitte. Möchten Sie sie anprobieren?', en: 'Yes, here you are. Would you like to try it on?' },
      { who: 'B', de: 'Ja, gern. Sie passt gut. Was kostet sie?', en: 'Yes, please. It fits well. How much is it?' },
      { who: 'A', de: 'Sie kostet neunundfünfzig Euro.', en: 'It costs fifty-nine euros.' },
      { who: 'B', de: 'Gut, ich nehme sie. Kann ich mit Karte bezahlen?', en: 'Good, I\'ll take it. Can I pay by card?' },
    ],
  },
  {
    id: 'weg', title: 'Nach dem Weg fragen', titleEn: 'Asking the way', emoji: '🗺️', unit: 9,
    roles: { A: 'Passer-by', B: 'You' },
    lines: [
      { who: 'B', de: 'Entschuldigung, wo ist der Bahnhof?', en: 'Excuse me, where is the station?' },
      { who: 'A', de: 'Gehen Sie hier geradeaus und dann die zweite Straße links.', en: 'Go straight on here and then the second street on the left.' },
      { who: 'B', de: 'Ist das weit?', en: 'Is it far?' },
      { who: 'A', de: 'Nein, nur zehn Minuten zu Fuß.', en: 'No, only ten minutes on foot.' },
      { who: 'B', de: 'Gibt es auch einen Bus?', en: 'Is there also a bus?' },
      { who: 'A', de: 'Ja, der Bus fährt von der Haltestelle dort.', en: 'Yes, the bus leaves from the stop over there.' },
      { who: 'B', de: 'Vielen Dank!', en: 'Thank you very much!' },
      { who: 'A', de: 'Bitte schön! Gute Reise!', en: 'You\'re welcome! Have a good trip!' },
    ],
  },
  {
    id: 'arzt', title: 'Beim Arzt', titleEn: 'At the doctor\'s', emoji: '🩺', unit: 10,
    roles: { A: 'Doctor', B: 'You' },
    lines: [
      { who: 'A', de: 'Guten Morgen! Was fehlt Ihnen?', en: 'Good morning! What\'s wrong?' },
      { who: 'B', de: 'Ich habe Kopfschmerzen und Fieber.', en: 'I have a headache and a temperature.' },
      { who: 'A', de: 'Seit wann haben Sie das?', en: 'Since when have you had that?' },
      { who: 'B', de: 'Seit zwei Tagen. Ich bin sehr müde.', en: 'For two days. I\'m very tired.' },
      { who: 'A', de: 'Sie haben eine Grippe. Bleiben Sie drei Tage im Bett.', en: 'You have the flu. Stay in bed for three days.' },
      { who: 'B', de: 'Muss ich Tabletten nehmen?', en: 'Do I have to take tablets?' },
      { who: 'A', de: 'Ja, nehmen Sie dreimal täglich eine Tablette und trinken Sie viel Wasser.', en: 'Yes, take one tablet three times a day and drink lots of water.' },
      { who: 'B', de: 'Vielen Dank, Frau Doktor!', en: 'Thank you very much, doctor!' },
    ],
  },
  {
    id: 'termin', title: 'Einen Termin machen', titleEn: 'Making an appointment', emoji: '📞', unit: 12,
    roles: { A: 'Receptionist', B: 'You' },
    lines: [
      { who: 'A', de: 'Praxis Dr. Weber, guten Tag!', en: 'Dr Weber\'s surgery, hello!' },
      { who: 'B', de: 'Guten Tag, ich möchte einen Termin machen.', en: 'Hello, I\'d like to make an appointment.' },
      { who: 'A', de: 'Geht es am Dienstag um zehn Uhr?', en: 'Does Tuesday at ten work?' },
      { who: 'B', de: 'Am Dienstag kann ich leider nicht. Geht es auch am Mittwoch?', en: 'Unfortunately I can\'t on Tuesday. Is Wednesday possible?' },
      { who: 'A', de: 'Ja, am Mittwoch um halb drei.', en: 'Yes, on Wednesday at half past two.' },
      { who: 'B', de: 'Das passt mir gut.', en: 'That suits me well.' },
      { who: 'A', de: 'Wie ist Ihr Name, bitte?', en: 'What is your name, please?' },
      { who: 'B', de: 'Mein Name ist Ali Khan. K – H – A – N.', en: 'My name is Ali Khan. K – H – A – N.' },
    ],
  },
];

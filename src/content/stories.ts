// Short A1 reading stories. Every sentence has audio and a translation;
// glossary words can be tapped for their meaning.

export interface Story {
  id: string;
  title: string;
  titleEn: string;
  emoji: string;
  unit: number;
  sentences: { de: string; en: string }[];
  /** Tap-to-translate words (lower case keys) */
  glossary: Record<string, string>;
  questions: { statement: string; answer: boolean }[];
}

export const stories: Story[] = [
  {
    id: 'ali', title: 'Ali in Deutschland', titleEn: 'Ali in Germany', emoji: '✈️', unit: 1,
    sentences: [
      { de: 'Das ist Ali.', en: 'This is Ali.' },
      { de: 'Er kommt aus Pakistan, aus Lahore.', en: 'He comes from Pakistan, from Lahore.' },
      { de: 'Er ist zweiundzwanzig Jahre alt.', en: 'He is twenty-two years old.' },
      { de: 'Jetzt wohnt er in München.', en: 'Now he lives in Munich.' },
      { de: 'Er lernt Deutsch an der Universität.', en: 'He is learning German at the university.' },
      { de: 'Er spricht Urdu, Englisch und ein bisschen Deutsch.', en: 'He speaks Urdu, English and a little German.' },
      { de: 'Am Wochenende telefoniert er mit seiner Familie.', en: 'At the weekend he calls his family.' },
    ],
    glossary: { jetzt: 'now', wohnt: 'lives', lernt: 'learns', spricht: 'speaks', bisschen: 'a little', telefoniert: 'phones', seiner: 'his', familie: 'family', universität: 'university', wochenende: 'weekend', münchen: 'Munich' },
    questions: [
      { statement: 'Ali kommt aus Lahore.', answer: true },
      { statement: 'Ali wohnt in Berlin.', answer: false },
      { statement: 'Ali spricht drei Sprachen.', answer: true },
    ],
  },
  {
    id: 'familie-mueller', title: 'Familie Müller', titleEn: 'The Müller family', emoji: '👨‍👩‍👧‍👦', unit: 3,
    sentences: [
      { de: 'Familie Müller wohnt in Hamburg.', en: 'The Müller family lives in Hamburg.' },
      { de: 'Der Vater heißt Thomas, er ist Lehrer.', en: 'The father is called Thomas, he is a teacher.' },
      { de: 'Die Mutter heißt Julia, sie arbeitet im Krankenhaus.', en: 'The mother is called Julia, she works in the hospital.' },
      { de: 'Sie haben zwei Kinder: Lena ist acht und Paul ist fünf.', en: 'They have two children: Lena is eight and Paul is five.' },
      { de: 'Die Großeltern wohnen auch in Hamburg.', en: 'The grandparents also live in Hamburg.' },
      { de: 'Am Sonntag essen alle zusammen.', en: 'On Sunday everyone eats together.' },
    ],
    glossary: { heißt: 'is called', lehrer: 'teacher', arbeitet: 'works', krankenhaus: 'hospital', kinder: 'children', großeltern: 'grandparents', auch: 'also', alle: 'everyone', zusammen: 'together', essen: 'eat' },
    questions: [
      { statement: 'Thomas ist Arzt.', answer: false },
      { statement: 'Familie Müller hat zwei Kinder.', answer: true },
      { statement: 'Die Großeltern wohnen in Berlin.', answer: false },
    ],
  },
  {
    id: 'fruehstueck', title: 'Sonntagsfrühstück', titleEn: 'Sunday breakfast', emoji: '🥐', unit: 4,
    sentences: [
      { de: 'Am Sonntag frühstückt Sara mit ihrer Freundin.', en: 'On Sunday Sara has breakfast with her friend.' },
      { de: 'Sie gehen in ein Café.', en: 'They go to a café.' },
      { de: 'Sara möchte einen Tee und ein Brötchen mit Käse.', en: 'Sara would like a tea and a bread roll with cheese.' },
      { de: 'Ihre Freundin trinkt keinen Tee, sie nimmt einen Kaffee.', en: 'Her friend doesn\'t drink tea, she has a coffee.' },
      { de: 'Sie essen auch Obst: Äpfel und Bananen.', en: 'They also eat fruit: apples and bananas.' },
      { de: 'Das Frühstück kostet zusammen zwanzig Euro.', en: 'The breakfast costs twenty euros together.' },
    ],
    glossary: { frühstückt: 'has breakfast', freundin: 'friend (f)', möchte: 'would like', brötchen: 'bread roll', käse: 'cheese', trinkt: 'drinks', nimmt: 'takes', obst: 'fruit', äpfel: 'apples', kostet: 'costs', zusammen: 'together' },
    questions: [
      { statement: 'Sara trinkt einen Kaffee.', answer: false },
      { statement: 'Sie frühstücken in einem Café.', answer: true },
      { statement: 'Das Frühstück kostet zwanzig Euro.', answer: true },
    ],
  },
  {
    id: 'montag', title: 'Ein Montag', titleEn: 'A Monday', emoji: '⏰', unit: 6,
    sentences: [
      { de: 'Am Montag steht Paul um sechs Uhr auf.', en: 'On Monday Paul gets up at six o\'clock.' },
      { de: 'Er duscht und frühstückt schnell.', en: 'He showers and has breakfast quickly.' },
      { de: 'Um halb acht fährt er mit dem Bus zur Arbeit.', en: 'At half past seven he takes the bus to work.' },
      { de: 'Er arbeitet von acht bis vier Uhr.', en: 'He works from eight to four o\'clock.' },
      { de: 'Am Nachmittag kauft er im Supermarkt ein.', en: 'In the afternoon he goes shopping in the supermarket.' },
      { de: 'Am Abend kocht er und sieht fern.', en: 'In the evening he cooks and watches TV.' },
      { de: 'Um elf Uhr geht er ins Bett.', en: 'At eleven o\'clock he goes to bed.' },
    ],
    glossary: { steht: 'gets (up)', auf: 'up', duscht: 'showers', schnell: 'quickly', fährt: 'goes (by vehicle)', arbeit: 'work', kauft: 'buys', ein: '(shopping)', kocht: 'cooks', sieht: 'watches', fern: '(TV)', bett: 'bed' },
    questions: [
      { statement: 'Paul steht um sieben Uhr auf.', answer: false },
      { statement: 'Paul fährt mit dem Bus zur Arbeit.', answer: true },
      { statement: 'Am Abend sieht Paul fern.', answer: true },
    ],
  },
  {
    id: 'stadt', title: 'Ein Tag in Berlin', titleEn: 'A day in Berlin', emoji: '🏛️', unit: 9,
    sentences: [
      { de: 'Maria ist zum ersten Mal in Berlin.', en: 'Maria is in Berlin for the first time.' },
      { de: 'Sie kommt mit dem Zug am Hauptbahnhof an.', en: 'She arrives by train at the main station.' },
      { de: 'Zuerst fährt sie mit der U-Bahn zum Hotel.', en: 'First she takes the underground to the hotel.' },
      { de: 'Dann geht sie zu Fuß ins Museum.', en: 'Then she walks to the museum.' },
      { de: 'Am Nachmittag sucht sie die Post, aber sie findet sie nicht.', en: 'In the afternoon she looks for the post office, but she can\'t find it.' },
      { de: 'Ein Mann sagt: „Gehen Sie geradeaus und dann links."', en: 'A man says: "Go straight on and then left."' },
      { de: 'Am Abend ist sie sehr müde, aber glücklich.', en: 'In the evening she is very tired but happy.' },
    ],
    glossary: { mal: 'time', hauptbahnhof: 'main station', kommt: 'arrives', an: '(arrives)', zuerst: 'first', dann: 'then', fuß: 'foot', sucht: 'looks for', findet: 'finds', sagt: 'says', geradeaus: 'straight on', links: 'left', müde: 'tired', glücklich: 'happy' },
    questions: [
      { statement: 'Maria fährt mit dem Zug nach Berlin.', answer: true },
      { statement: 'Sie fährt mit dem Taxi zum Hotel.', answer: false },
      { statement: 'Am Abend ist Maria müde.', answer: true },
    ],
  },
  {
    id: 'krank', title: 'Leon ist krank', titleEn: 'Leon is ill', emoji: '🤒', unit: 10,
    sentences: [
      { de: 'Leon hat seit gestern Halsschmerzen und Husten.', en: 'Leon has had a sore throat and a cough since yesterday.' },
      { de: 'Heute hat er auch Fieber.', en: 'Today he also has a temperature.' },
      { de: 'Er ruft seinen Chef an und sagt: „Ich bin krank."', en: 'He calls his boss and says: "I am ill."' },
      { de: 'Dann geht er zum Arzt.', en: 'Then he goes to the doctor.' },
      { de: 'Die Ärztin sagt: „Bleiben Sie zwei Tage im Bett und trinken Sie viel Tee."', en: 'The doctor says: "Stay in bed for two days and drink a lot of tea."' },
      { de: 'Am Freitag ist Leon wieder gesund.', en: 'On Friday Leon is healthy again.' },
    ],
    glossary: { seit: 'since', gestern: 'yesterday', halsschmerzen: 'sore throat', husten: 'cough', fieber: 'temperature', ruft: 'calls', chef: 'boss', ärztin: 'doctor (f)', bleiben: 'stay', viel: 'a lot of', wieder: 'again', gesund: 'healthy' },
    questions: [
      { statement: 'Leon hat Kopfschmerzen.', answer: false },
      { statement: 'Leon geht zum Arzt.', answer: true },
      { statement: 'Am Freitag ist Leon noch krank.', answer: false },
    ],
  },
  {
    id: 'einladung', title: 'Eine Einladung', titleEn: 'An invitation', emoji: '💌', unit: 12,
    sentences: [
      { de: 'Liebe Sara,', en: 'Dear Sara,' },
      { de: 'am Samstag habe ich Geburtstag und mache eine Party.', en: 'On Saturday it\'s my birthday and I\'m having a party.' },
      { de: 'Die Party beginnt um acht Uhr bei mir zu Hause.', en: 'The party starts at eight o\'clock at my place.' },
      { de: 'Kannst du einen Salat mitbringen?', en: 'Can you bring a salad?' },
      { de: 'Bitte schreib mir bis Donnerstag.', en: 'Please write to me by Thursday.' },
      { de: 'Viele Grüße, Anna', en: 'Best wishes, Anna' },
    ],
    glossary: { liebe: 'dear (f)', geburtstag: 'birthday', mache: 'make/have', beginnt: 'starts', bei: 'at', hause: 'home', mitbringen: 'bring along', schreib: 'write', bis: 'by/until', grüße: 'greetings' },
    questions: [
      { statement: 'Anna hat am Sonntag Geburtstag.', answer: false },
      { statement: 'Die Party ist bei Anna zu Hause.', answer: true },
      { statement: 'Sara soll einen Kuchen mitbringen.', answer: false },
    ],
  },
];

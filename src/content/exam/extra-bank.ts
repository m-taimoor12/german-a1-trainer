// Second batch of exam items (written for Wortweg in the style of Goethe A1).
// Merged with the first batch in src/features/exam/paper.ts, so every attempt
// draws from a bigger pool and retries really get new questions.
import type { HoerenAnnouncement, HoerenDialogue, HoerenMessage } from './hoeren';
import type { LesenAds, LesenSign, LesenText } from './lesen';
import type { EmailTask, FormTask } from './schreiben-sprechen';

/* ======================= Hören ======================= */

export const hoerenTeil1More: HoerenDialogue[] = [
  { id: 'h1-13', lines: [{ who: 'A', de: 'Wie viele Äpfel möchten Sie?' }, { who: 'B', de: 'Ein Kilo, bitte. Und dazu drei Bananen.' }], question: 'Wie viele Bananen kauft die Frau?', options: ['zwei', 'drei', 'ein Kilo'], answer: 1 },
  { id: 'h1-14', lines: [{ who: 'A', de: 'Wann kommt dein Zug in Köln an?' }, { who: 'B', de: 'Um siebzehn Uhr fünfundvierzig.' }], question: 'Wann kommt der Zug an?', options: ['17:45', '17:54', '7:45'], answer: 0 },
  { id: 'h1-15', lines: [{ who: 'A', de: 'Wo ist mein Handy? Ich finde es nicht.' }, { who: 'B', de: 'Es liegt in der Küche, auf dem Tisch.' }], question: 'Wo ist das Handy?', options: ['im Bad', 'in der Küche', 'im Auto'], answer: 1 },
  { id: 'h1-16', lines: [{ who: 'A', de: 'Wie ist das Wetter morgen?' }, { who: 'B', de: 'Morgen schneit es, und es ist sehr kalt.' }], question: 'Wie ist das Wetter morgen?', options: ['Es regnet.', 'Es ist sonnig.', 'Es schneit.'], answer: 2 },
  { id: 'h1-17', lines: [{ who: 'A', de: 'Was machst du beruflich?' }, { who: 'B', de: 'Ich bin Krankenschwester. Ich arbeite im Krankenhaus.' }], question: 'Wo arbeitet die Frau?', options: ['im Krankenhaus', 'in der Schule', 'im Supermarkt'], answer: 0 },
  { id: 'h1-18', lines: [{ who: 'A', de: 'Ich möchte zwei Fahrkarten nach Hamburg.' }, { who: 'B', de: 'Hin und zurück? Das macht achtundsiebzig Euro.' }], question: 'Was kosten die Fahrkarten?', options: ['87 €', '78 €', '68 €'], answer: 1 },
  { id: 'h1-19', lines: [{ who: 'A', de: 'Hast du heute Abend Zeit?' }, { who: 'B', de: 'Heute nicht, aber morgen Abend gern.' }], question: 'Wann hat die Frau Zeit?', options: ['heute Abend', 'morgen Abend', 'am Wochenende'], answer: 1 },
  { id: 'h1-20', lines: [{ who: 'A', de: 'Was hast du am Wochenende gemacht?' }, { who: 'B', de: 'Ich war mit meinem Bruder im Museum.' }], question: 'Wo war der Mann?', options: ['im Kino', 'im Museum', 'im Park'], answer: 1 },
  { id: 'h1-21', lines: [{ who: 'A', de: 'Entschuldigung, wo finde ich die Milch?' }, { who: 'B', de: 'Die Milch ist hinten links, neben dem Käse.' }], question: 'Wo ist die Milch?', options: ['vorne rechts', 'hinten links', 'neben dem Brot'], answer: 1 },
  { id: 'h1-22', lines: [{ who: 'A', de: 'Welche Hausnummer hat das Hotel?' }, { who: 'B', de: 'Hausnummer sechzehn. Das Hotel heißt „Am Park".' }], question: 'Welche Hausnummer?', options: ['60', '16', '6'], answer: 1 },
  { id: 'h1-23', lines: [{ who: 'A', de: 'Wie lange dauert der Kurs?' }, { who: 'B', de: 'Drei Monate, von Januar bis März.' }], question: 'Wie lange dauert der Kurs?', options: ['drei Wochen', 'drei Monate', 'ein Jahr'], answer: 1 },
  { id: 'h1-24', lines: [{ who: 'A', de: 'Möchtest du Fisch oder Hähnchen?' }, { who: 'B', de: 'Hähnchen, bitte. Fisch esse ich nicht so gern.' }], question: 'Was isst der Mann?', options: ['Fisch', 'Hähnchen', 'Salat'], answer: 1 },
];

export const hoerenTeil2More: HoerenAnnouncement[] = [
  { id: 'h2-9', text: 'Sehr geehrte Fahrgäste, der Zug nach Frankfurt fährt heute von Gleis neun, nicht von Gleis drei.', statement: 'Der Zug nach Frankfurt fährt von Gleis neun.', answer: true },
  { id: 'h2-10', text: 'Liebe Kunden, unser Geschäft ist am Samstag nur bis vierzehn Uhr geöffnet.', statement: 'Das Geschäft ist am Samstag den ganzen Tag geöffnet.', answer: false },
  { id: 'h2-11', text: 'Achtung, Achtung! Das kleine Mädchen Lea sucht seine Mutter. Lea wartet an der Kasse fünf.', statement: 'Lea wartet an der Kasse fünf.', answer: true },
  { id: 'h2-12', text: 'Willkommen an Bord. Unser Flug nach Wien dauert eine Stunde und zehn Minuten.', statement: 'Der Flug dauert zwei Stunden.', answer: false },
  { id: 'h2-13', text: 'Heute im Angebot: Tomaten, ein Kilo für nur neunundneunzig Cent.', statement: 'Ein Kilo Tomaten kostet weniger als einen Euro.', answer: true },
  { id: 'h2-14', text: 'Die Bibliothek ist wegen Renovierung bis Montag geschlossen.', statement: 'Die Bibliothek ist heute offen.', answer: false },
  { id: 'h2-15', text: 'Und jetzt das Wetter für morgen: Im Norden scheint die Sonne, im Süden regnet es.', statement: 'Im Süden regnet es morgen.', answer: true },
  { id: 'h2-16', text: 'Der Deutschkurs A1 beginnt heute nicht in Raum zwölf, sondern in Raum zwanzig.', statement: 'Der Kurs ist heute in Raum zwölf.', answer: false },
];

export const hoerenTeil3More: HoerenMessage[] = [
  { id: 'h3-9', text: 'Hallo Herr Ali, hier ist die Bank. Ihre neue Karte ist da. Sie können sie ab Montag abholen.', question: 'Was kann Herr Ali ab Montag machen?', options: ['Geld bezahlen', 'seine Karte abholen', 'eine Wohnung suchen'], answer: 1 },
  { id: 'h3-10', text: 'Hallo Schatz, ich bin im Supermarkt. Wir haben keine Milch mehr. Ich kaufe Milch und Eier. Brauchst du noch etwas?', question: 'Was kauft die Frau?', options: ['Milch und Eier', 'Brot und Butter', 'Käse und Milch'], answer: 0 },
  { id: 'h3-11', text: 'Guten Tag, hier ist Hotel Bergblick. Ihr Zimmer für Freitag ist reserviert. Sie können ab vierzehn Uhr kommen.', question: 'Ab wann ist das Zimmer frei?', options: ['ab 12 Uhr', 'ab 14 Uhr', 'ab 16 Uhr'], answer: 1 },
  { id: 'h3-12', text: 'Hi Lisa, hier ist Jonas. Das Fußballspiel heute fällt aus. Es regnet zu stark. Wir spielen nächsten Samstag.', question: 'Wann ist das Spiel jetzt?', options: ['heute', 'morgen', 'nächsten Samstag'], answer: 2 },
  { id: 'h3-13', text: 'Hallo, hier ist Frau Berger von der Schule. Ihr Sohn hat Fieber. Bitte holen Sie ihn um elf Uhr ab.', question: 'Was soll die Mutter machen?', options: ['den Sohn abholen', 'den Arzt anrufen', 'Tabletten kaufen'], answer: 0 },
  { id: 'h3-14', text: 'Hallo Ali, hier ist Sara. Ich bin schon am Kino, aber du bist nicht da. Ich warte noch zehn Minuten.', question: 'Wo ist Sara?', options: ['zu Hause', 'am Kino', 'am Bahnhof'], answer: 1 },
  { id: 'h3-15', text: 'Guten Tag, hier ist die Autowerkstatt Meyer. Ihr Auto ist fertig. Es kostet zweihundertzwanzig Euro.', question: 'Was kostet die Reparatur?', options: ['120 €', '220 €', '202 €'], answer: 1 },
  { id: 'h3-16', text: 'Hallo Papa, ich habe meinen Schlüssel vergessen. Bist du um sechs zu Hause? Ruf mich bitte zurück.', question: 'Was hat die Tochter vergessen?', options: ['ihr Handy', 'ihre Tasche', 'ihren Schlüssel'], answer: 2 },
];

/* ======================= Lesen ======================= */

export const lesenTeil1More: LesenText[] = [
  {
    id: 'l1-6', title: 'E-Mail',
    text: 'Hallo Ahmed,\nich bin jetzt in meiner neuen Wohnung! Sie hat zwei Zimmer, eine kleine Küche und einen Balkon. Die Miete ist nicht teuer. Am Samstag möchte ich eine kleine Party machen. Hast du Zeit? Bring bitte deine Schwester mit!\nDein Max',
    statements: [
      { text: 'Max hat eine neue Wohnung.', answer: true },
      { text: 'Die Wohnung hat keinen Balkon.', answer: false },
      { text: 'Ahmed soll seine Schwester mitbringen.', answer: true },
    ],
  },
  {
    id: 'l1-7', title: 'Nachricht',
    text: 'Liebe Kursteilnehmer,\nder Deutschkurs am Donnerstag fällt aus. Die Lehrerin ist krank. Wir machen den Unterricht am Freitag um 18 Uhr. Bitte bringen Sie Ihr Buch mit.\nIhre Sprachschule',
    statements: [
      { text: 'Am Donnerstag gibt es keinen Kurs.', answer: true },
      { text: 'Der Kurs ist am Freitag um 8 Uhr.', answer: false },
      { text: 'Die Teilnehmer sollen ihr Buch mitbringen.', answer: true },
    ],
  },
  {
    id: 'l1-8', title: 'E-Mail',
    text: 'Liebe Oma,\nvielen Dank für das schöne Geschenk! Der Pullover ist warm und die Farbe gefällt mir sehr gut. Im Januar komme ich dich besuchen. Ich fahre mit dem Zug und bleibe eine Woche.\nViele Grüße\nDeine Sara',
    statements: [
      { text: 'Sara hat einen Pullover bekommen.', answer: true },
      { text: 'Sara findet die Farbe nicht schön.', answer: false },
      { text: 'Sara fährt im Januar mit dem Auto zur Oma.', answer: false },
    ],
  },
  {
    id: 'l1-9', title: 'Notiz',
    text: 'Hallo Paul,\nich bin beim Arzt und komme um 15 Uhr zurück. Im Kühlschrank ist Suppe. Bitte kauf noch Brot und Milch. Das Geld liegt auf dem Tisch.\nMama',
    statements: [
      { text: 'Die Mutter ist beim Arzt.', answer: true },
      { text: 'Paul soll Suppe kaufen.', answer: false },
      { text: 'Das Geld ist auf dem Tisch.', answer: true },
    ],
  },
  {
    id: 'l1-10', title: 'E-Mail',
    text: 'Sehr geehrter Herr Klein,\nich habe am Montag um 10 Uhr einen Termin bei Ihnen. Leider kann ich nicht kommen, ich muss arbeiten. Haben Sie am Mittwoch oder Donnerstag Zeit? Am Nachmittag ist gut für mich.\nMit freundlichen Grüßen\nFatima Noor',
    statements: [
      { text: 'Frau Noor hat am Montag Zeit.', answer: false },
      { text: 'Sie möchte einen neuen Termin.', answer: true },
      { text: 'Sie möchte am Vormittag kommen.', answer: false },
    ],
  },
];

export const lesenTeil2More: LesenAds[] = [
  { id: 'l2-8', situation: 'Sie möchten einen Computer reparieren lassen.', a: 'PC-Hilfe Schmidt: Reparatur von Computern und Handys, Mo–Sa.', b: 'Elektro-Markt: neue Fernseher und Waschmaschinen im Angebot.', answer: 'a' },
  { id: 'l2-9', situation: 'Sie möchten am Sonntag frühstücken gehen.', a: 'Café Morgenrot: Frühstück jeden Tag 8–13 Uhr, auch sonntags.', b: 'Restaurant Adler: Mittagessen und Abendessen, sonntags geschlossen.', answer: 'a' },
  { id: 'l2-10', situation: 'Sie suchen eine Arbeit am Wochenende.', a: 'Bäckerei sucht Verkäuferin, Samstag und Sonntag, 6–12 Uhr.', b: 'Büro sucht Sekretärin, Montag bis Freitag, Vollzeit.', answer: 'a' },
  { id: 'l2-11', situation: 'Ihre Tochter möchte schwimmen lernen.', a: 'Schwimmkurse für Kinder ab 5 Jahren, dienstags 16 Uhr.', b: 'Aqua-Fitness für Senioren, montags 10 Uhr.', answer: 'a' },
  { id: 'l2-12', situation: 'Sie möchten günstig nach Berlin fahren.', a: 'Fernbus nach Berlin ab 9,99 €.', b: 'Taxi-Service: Fahrten in der ganzen Stadt.', answer: 'a' },
  { id: 'l2-13', situation: 'Sie brauchen am Abend Medikamente.', a: 'Apotheke am Markt: Mo–Fr 8–18 Uhr.', b: 'Apotheken-Notdienst heute: Stern-Apotheke, bis 22 Uhr geöffnet.', answer: 'b' },
  { id: 'l2-14', situation: 'Sie möchten gebrauchte Möbel kaufen.', a: 'Möbelhaus Neu: Sofas und Betten direkt vom Hersteller, alles neu.', b: 'Second-Hand-Laden: Tische, Stühle und Schränke, gebraucht und billig.', answer: 'b' },
];

export const lesenTeil3More: LesenSign[] = [
  { id: 'l3-9', sign: 'Supermarkt Frisch\nÖffnungszeiten: Mo–Sa 7–21 Uhr\nSonntag geschlossen', statement: 'Sie können am Sonntag einkaufen.', answer: false },
  { id: 'l3-10', sign: 'Aufzug außer Betrieb.\nBitte benutzen Sie die Treppe.', statement: 'Sie müssen die Treppe nehmen.', answer: true },
  { id: 'l3-11', sign: 'Hunde bitte draußen warten lassen!', statement: 'Hunde dürfen in das Geschäft.', answer: false },
  { id: 'l3-12', sign: 'Arztpraxis: Bitte melden Sie sich zuerst an der Rezeption an.', statement: 'Sie gehen zuerst zur Rezeption.', answer: true },
  { id: 'l3-13', sign: 'Heute Konzert im Park, 19 Uhr. Eintritt frei!', statement: 'Das Konzert kostet Geld.', answer: false },
  { id: 'l3-14', sign: 'Zimmer frei! Doppelzimmer 70 € pro Nacht mit Frühstück.', statement: 'Das Frühstück ist im Preis.', answer: true },
  { id: 'l3-15', sign: 'Bitte Fahrkarten vor der Fahrt am Automaten kaufen.', statement: 'Sie kaufen die Fahrkarte im Bus.', answer: false },
  { id: 'l3-16', sign: 'Deutschkurs B: Pause von 10:30 bis 10:45 Uhr', statement: 'Die Pause dauert eine Viertelstunde.', answer: true },
];

/* ======================= Schreiben ======================= */

export const formTasksMore: FormTask[] = [
  {
    id: 's1-4',
    text: 'Ihre Schwester Ayesha Khan möchte in der Bibliothek Bücher ausleihen. Sie ist Studentin und wohnt in der Bahnhofstraße 12 in 80331 München. Sie ist am 3. Mai 2004 geboren. Sie liest gern Romane.',
    fields: [
      { label: 'Vorname', answer: 'Ayesha' },
      { label: 'Beruf', answer: 'Studentin', accept: ['Student'] },
      { label: 'Straße, Hausnummer', answer: 'Bahnhofstraße 12', accept: ['Bahnhofstrasse 12'] },
      { label: 'Geburtsdatum', answer: '3. Mai 2004', accept: ['03.05.2004', '3.5.2004'] },
      { label: 'Interessen', answer: 'Romane' },
    ],
  },
  {
    id: 's1-5',
    text: 'Ihr Freund Usman Tariq möchte ein Fahrrad mieten. Er möchte es von Montag bis Mittwoch, also drei Tage. Er bezahlt bar. Seine Handynummer ist 0157 223344. Er braucht auch einen Helm.',
    fields: [
      { label: 'Name', answer: 'Tariq', accept: ['Usman Tariq'] },
      { label: 'Anzahl Tage', answer: '3', accept: ['drei'] },
      { label: 'Zahlung (bar / Karte)', answer: 'bar' },
      { label: 'Telefon', answer: '0157 223344', accept: ['0157223344'] },
      { label: 'Helm (ja / nein)', answer: 'ja' },
    ],
  },
  {
    id: 's1-6',
    text: 'Ihre Kollegin Hina Raza macht einen Kochkurs. Sie isst kein Fleisch. Sie ist verheiratet und hat zwei Kinder. Sie möchte am Samstag kommen. Ihre E-Mail ist hina.r@post.de.',
    fields: [
      { label: 'Familienname', answer: 'Raza' },
      { label: 'Familienstand', answer: 'verheiratet' },
      { label: 'Anzahl Kinder', answer: '2', accept: ['zwei'] },
      { label: 'Kurstag', answer: 'Samstag', accept: ['am Samstag'] },
      { label: 'Essen ohne Fleisch? (ja / nein)', answer: 'ja' },
    ],
  },
];

export const emailTasksMore: EmailTask[] = [
  {
    id: 's2-5', formal: false,
    situation: 'Sie sind krank und können morgen nicht zum Deutschkurs kommen. Schreiben Sie Ihrer Freundin Lena aus dem Kurs.',
    points: [
      { text: 'Warum kommen Sie nicht?', keywords: ['krank', 'fieber', 'kopfschmerzen', 'arzt'] },
      { text: 'Bitten Sie um die Hausaufgaben.', keywords: ['hausaufgabe', 'aufgaben', 'schick', 'schreib'] },
      { text: 'Wann kommen Sie wieder?', keywords: ['montag', 'dienstag', 'mittwoch', 'donnerstag', 'freitag', 'nächste', 'wieder', 'woche'] },
    ],
    model: 'Liebe Lena,\nich bin krank und kann morgen nicht zum Kurs kommen. Ich habe Fieber. Kannst du mir bitte die Hausaufgaben schicken? Am Montag komme ich wieder.\nViele Grüße\nAli',
  },
  {
    id: 's2-6', formal: true,
    situation: 'Sie suchen eine Wohnung. In der Zeitung steht eine Anzeige. Schreiben Sie an den Vermieter, Herrn Wolf.',
    points: [
      { text: 'Sie interessieren sich für die Wohnung.', keywords: ['wohnung', 'interess', 'anzeige'] },
      { text: 'Fragen Sie nach der Miete.', keywords: ['miete', 'kostet', 'kosten', 'preis'] },
      { text: 'Wann können Sie die Wohnung sehen?', keywords: ['sehen', 'besichtig', 'termin', 'zeit', 'montag', 'dienstag', 'samstag', 'uhr'] },
    ],
    model: 'Sehr geehrter Herr Wolf,\nich interessiere mich für Ihre Wohnung. Wie hoch ist die Miete? Kann ich die Wohnung am Samstag um 11 Uhr sehen?\nMit freundlichen Grüßen\nAli Khan',
  },
  {
    id: 's2-7', formal: false,
    situation: 'Sie machen am Wochenende einen Ausflug. Laden Sie Ihren Freund Jonas ein.',
    points: [
      { text: 'Wohin fahren Sie?', keywords: ['see', 'berg', 'stadt', 'park', 'nach', 'museum', 'zoo'] },
      { text: 'Wann fahren Sie?', keywords: ['samstag', 'sonntag', 'uhr', 'morgen', 'früh'] },
      { text: 'Was soll Jonas mitbringen?', keywords: ['mitbringen', 'bring', 'essen', 'getränke', 'jacke', 'wasser'] },
    ],
    model: 'Lieber Jonas,\nam Samstag fahre ich an den See. Möchtest du mitkommen? Wir fahren um neun Uhr mit dem Zug. Bring bitte etwas zu essen mit.\nViele Grüße\nAli',
  },
  {
    id: 's2-8', formal: true,
    situation: 'Sie haben im Internet einen Pullover gekauft. Er ist zu klein. Schreiben Sie an das Geschäft.',
    points: [
      { text: 'Was ist das Problem?', keywords: ['klein', 'groß', 'passt nicht', 'falsch'] },
      { text: 'Was möchten Sie?', keywords: ['umtausch', 'tauschen', 'größe', 'zurück', 'neu', 'geld'] },
      { text: 'Fragen Sie: Wie schicken Sie ihn zurück?', keywords: ['schicken', 'zurück', 'post', 'paket', 'wie'] },
    ],
    model: 'Sehr geehrte Damen und Herren,\nich habe bei Ihnen einen Pullover gekauft. Leider ist er zu klein. Ich möchte ihn gegen Größe L tauschen. Wie kann ich ihn zurückschicken?\nMit freundlichen Grüßen\nAli Khan',
  },
];

/* ======================= Sprechen ======================= */

export const questionCardsMore: { topic: string; word: string; example: string; answer: string }[] = [
  { topic: 'Einkaufen', word: 'Supermarkt', example: 'Gehst du oft in den Supermarkt?', answer: 'Ja, zweimal pro Woche.' },
  { topic: 'Einkaufen', word: 'Kleidung', example: 'Wo kaufst du Kleidung?', answer: 'Im Internet oder in der Stadt.' },
  { topic: 'Einkaufen', word: 'Geld', example: 'Wie viel Geld brauchst du?', answer: 'Ungefähr zwanzig Euro.' },
  { topic: 'Wohnen', word: 'Küche', example: 'Ist deine Küche groß?', answer: 'Nein, sie ist klein.' },
  { topic: 'Wohnen', word: 'Nachbarn', example: 'Sind deine Nachbarn nett?', answer: 'Ja, sehr nett.' },
  { topic: 'Familie', word: 'Kinder', example: 'Hast du Kinder?', answer: 'Nein, ich habe keine Kinder.' },
  { topic: 'Familie', word: 'Eltern', example: 'Wo wohnen deine Eltern?', answer: 'Meine Eltern wohnen in Lahore.' },
  { topic: 'Reisen', word: 'Urlaub', example: 'Wohin fährst du im Urlaub?', answer: 'Ich fahre nach Murree.' },
  { topic: 'Reisen', word: 'Hotel', example: 'Wie war dein Hotel?', answer: 'Es war sehr schön.' },
  { topic: 'Freizeit', word: 'Musik', example: 'Welche Musik hörst du gern?', answer: 'Ich höre gern Pop.' },
  { topic: 'Freizeit', word: 'Bücher', example: 'Liest du gern Bücher?', answer: 'Ja, am Abend.' },
  { topic: 'Arbeit', word: 'Kollegen', example: 'Wie sind deine Kollegen?', answer: 'Sie sind freundlich.' },
  { topic: 'Arbeit', word: 'Feierabend', example: 'Wann hast du Feierabend?', answer: 'Um fünf Uhr.' },
  { topic: 'Gesundheit', word: 'Arzt', example: 'Wann gehst du zum Arzt?', answer: 'Morgen um zehn.' },
];

export const requestCardsMore: { emoji: string; task: string; keywords: string[][]; example: string }[] = [
  { emoji: '💡', task: 'Ask someone to turn on the light.', keywords: [['licht', 'lampe'], ['an', 'anmachen', 'einschalten']], example: 'Kannst du bitte das Licht anmachen?' },
  { emoji: '🚪', task: 'Ask someone to close the door.', keywords: [['tür'], ['zu', 'zumachen', 'schließen']], example: 'Können Sie bitte die Tür schließen?' },
  { emoji: '💧', task: 'Ask for a glass of water.', keywords: [['wasser', 'glas'], ['haben', 'geben', 'bitte']], example: 'Kann ich bitte ein Glas Wasser haben?' },
  { emoji: '📞', task: 'Ask for someone\'s phone number.', keywords: [['nummer', 'telefonnummer', 'handynummer']], example: 'Wie ist bitte Ihre Telefonnummer?' },
  { emoji: '🧭', task: 'Ask for help (you are lost).', keywords: [['helfen', 'hilfe']], example: 'Entschuldigung, können Sie mir bitte helfen?' },
  { emoji: '✍️', task: 'Ask someone to spell their name.', keywords: [['buchstabieren', 'schreibt man']], example: 'Können Sie bitte Ihren Namen buchstabieren?' },
  { emoji: '🎫', task: 'Ask for a ticket to Munich.', keywords: [['fahrkarte', 'ticket'], ['münchen']], example: 'Eine Fahrkarte nach München, bitte.' },
  { emoji: '🪑', task: 'Ask if a seat is free.', keywords: [['frei', 'platz'], ['ist', 'hier']], example: 'Entschuldigung, ist hier noch frei?' },
];

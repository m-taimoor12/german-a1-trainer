// Hören (listening) bank, written for Wortweg in the style of Goethe A1.
// Teil 1: short dialogues (3 options) · Teil 2: announcements (true/false) · Teil 3: phone messages (3 options)

export interface HoerenDialogue {
  id: string;
  lines: { who: 'A' | 'B'; de: string }[];
  question: string;
  options: string[];
  answer: number;
}
export interface HoerenAnnouncement {
  id: string;
  text: string;
  statement: string;
  answer: boolean;
}
export interface HoerenMessage {
  id: string;
  text: string;
  question: string;
  options: string[];
  answer: number;
}

export const hoerenTeil1: HoerenDialogue[] = [
  { id: 'h1-1', lines: [{ who: 'A', de: 'Entschuldigung, wie spät ist es?' }, { who: 'B', de: 'Es ist Viertel nach drei.' }], question: 'Wie spät ist es?', options: ['3:15', '2:45', '3:45'], answer: 0 },
  { id: 'h1-2', lines: [{ who: 'A', de: 'Was kostet der Apfelsaft?' }, { who: 'B', de: 'Der Apfelsaft kostet zwei Euro vierzig.' }], question: 'Was kostet der Saft?', options: ['4,20 €', '2,40 €', '2,14 €'], answer: 1 },
  { id: 'h1-3', lines: [{ who: 'A', de: 'Wann beginnt der Deutschkurs?' }, { who: 'B', de: 'Am Montag um halb neun.' }], question: 'Wann beginnt der Kurs?', options: ['Montag, 9:30', 'Montag, 8:30', 'Mittwoch, 8:30'], answer: 1 },
  { id: 'h1-4', lines: [{ who: 'A', de: 'Wie ist deine Telefonnummer?' }, { who: 'B', de: 'Null eins sieben eins, vier fünf, sechsundachtzig.' }], question: 'Wie ist die Nummer?', options: ['0171 45 86', '0171 54 68', '0117 45 86'], answer: 0 },
  { id: 'h1-5', lines: [{ who: 'A', de: 'Wo ist hier die Apotheke?' }, { who: 'B', de: 'Gehen Sie geradeaus, dann rechts. Neben der Bank.' }], question: 'Wo ist die Apotheke?', options: ['links, neben der Post', 'rechts, neben der Bank', 'geradeaus, neben dem Bahnhof'], answer: 1 },
  { id: 'h1-6', lines: [{ who: 'A', de: 'Was möchtest du trinken? Kaffee?' }, { who: 'B', de: 'Nein danke, keinen Kaffee. Lieber einen Tee mit Milch.' }], question: 'Was trinkt die Frau?', options: ['Kaffee', 'Tee mit Milch', 'Wasser'], answer: 1 },
  { id: 'h1-7', lines: [{ who: 'A', de: 'Wann hast du Geburtstag?' }, { who: 'B', de: 'Am dreizehnten Mai.' }], question: 'Wann ist der Geburtstag?', options: ['30. Mai', '13. Mai', '13. März'], answer: 1 },
  { id: 'h1-8', lines: [{ who: 'A', de: 'Wie kommst du zur Arbeit? Mit dem Auto?' }, { who: 'B', de: 'Nein, ich fahre mit dem Fahrrad. Das ist gesund.' }], question: 'Wie fährt er zur Arbeit?', options: ['mit dem Auto', 'mit dem Bus', 'mit dem Fahrrad'], answer: 2 },
  { id: 'h1-9', lines: [{ who: 'A', de: 'In welchem Stock wohnen Sie?' }, { who: 'B', de: 'Im dritten Stock, links.' }], question: 'Wo wohnt die Frau?', options: ['im 1. Stock', 'im 3. Stock', 'im 4. Stock'], answer: 1 },
  { id: 'h1-10', lines: [{ who: 'A', de: 'Was machst du am Wochenende?' }, { who: 'B', de: 'Am Samstag spiele ich Fußball und am Sonntag besuche ich meine Oma.' }], question: 'Was macht er am Sonntag?', options: ['Er spielt Fußball.', 'Er besucht seine Oma.', 'Er arbeitet.'], answer: 1 },
  { id: 'h1-11', lines: [{ who: 'A', de: 'Wie viel kosten die Schuhe?' }, { who: 'B', de: 'Die Schuhe sind im Angebot. Nur neunundvierzig Euro.' }], question: 'Was kosten die Schuhe?', options: ['94 €', '49 €', '45 €'], answer: 1 },
  { id: 'h1-12', lines: [{ who: 'A', de: 'Wann fährt der nächste Bus nach Hause?' }, { who: 'B', de: 'Um zwanzig nach sechs.' }], question: 'Wann fährt der Bus?', options: ['6:20', '5:40', '6:40'], answer: 0 },
];

export const hoerenTeil2: HoerenAnnouncement[] = [
  { id: 'h2-1', text: 'Achtung am Gleis sieben: Der Zug nach München hat zehn Minuten Verspätung.', statement: 'Der Zug nach München kommt pünktlich.', answer: false },
  { id: 'h2-2', text: 'Liebe Kunden, heute sind alle Jacken im Angebot. Sie kosten nur die Hälfte.', statement: 'Die Jacken sind heute billiger.', answer: true },
  { id: 'h2-3', text: 'Der Supermarkt schließt in fünfzehn Minuten. Bitte gehen Sie zur Kasse.', statement: 'Der Supermarkt schließt bald.', answer: true },
  { id: 'h2-4', text: 'Information für die Fahrgäste: Der Bus Nummer zwölf fährt heute nicht. Nehmen Sie bitte die U-Bahn.', statement: 'Heute fährt der Bus Nummer zwölf.', answer: false },
  { id: 'h2-5', text: 'Herr Schneider, bitte kommen Sie zur Information im Erdgeschoss. Ihre Frau wartet dort.', statement: 'Herr Schneider soll ins Erdgeschoss kommen.', answer: true },
  { id: 'h2-6', text: 'Und nun das Wetter: Morgen regnet es im ganzen Land. Es wird nur zehn Grad warm.', statement: 'Morgen ist es sonnig und warm.', answer: false },
  { id: 'h2-7', text: 'Der Flug nach Istanbul startet heute nicht um vierzehn Uhr, sondern um sechzehn Uhr dreißig.', statement: 'Der Flug startet später.', answer: true },
  { id: 'h2-8', text: 'Liebe Gäste, das Restaurant im ersten Stock ist heute von zwölf bis zweiundzwanzig Uhr geöffnet.', statement: 'Das Restaurant ist im Erdgeschoss.', answer: false },
];

export const hoerenTeil3: HoerenMessage[] = [
  { id: 'h3-1', text: 'Hallo Ali, hier ist Sara. Ich kann heute nicht ins Kino kommen. Ich bin krank. Gehen wir am Freitag? Ruf mich bitte an. Tschüss!', question: 'Wann möchte Sara ins Kino gehen?', options: ['heute', 'am Freitag', 'am Samstag'], answer: 1 },
  { id: 'h3-2', text: 'Guten Tag, hier ist die Praxis Dr. Weber. Ihr Termin am Dienstag geht leider nicht. Können Sie am Mittwoch um zehn Uhr kommen?', question: 'Wann ist der neue Termin?', options: ['Dienstag, 10 Uhr', 'Mittwoch, 10 Uhr', 'Mittwoch, 12 Uhr'], answer: 1 },
  { id: 'h3-3', text: 'Hallo Mama, ich bin es. Ich komme heute später nach Hause, so um acht. Wir lernen noch für die Prüfung. Bis später!', question: 'Wann kommt die Tochter nach Hause?', options: ['um 6 Uhr', 'um 7 Uhr', 'um 8 Uhr'], answer: 2 },
  { id: 'h3-4', text: 'Hi Paul, hier ist Max. Wir treffen uns morgen nicht am Bahnhof, sondern vor dem Museum. Um zwei Uhr. Bis morgen!', question: 'Wo treffen sie sich?', options: ['am Bahnhof', 'vor dem Museum', 'im Café'], answer: 1 },
  { id: 'h3-5', text: 'Guten Tag, hier ist das Möbelhaus Weber. Ihr neues Sofa ist da. Wir bringen es am Donnerstag zwischen neun und zwölf Uhr.', question: 'Wann kommt das Sofa?', options: ['Donnerstagvormittag', 'Donnerstagabend', 'Dienstagvormittag'], answer: 0 },
  { id: 'h3-6', text: 'Hallo Frau Khan, hier ist Ihre Sprachschule. Der Kurs morgen beginnt nicht um neun, sondern erst um elf Uhr. Vielen Dank!', question: 'Wann beginnt der Kurs morgen?', options: ['um 9 Uhr', 'um 10 Uhr', 'um 11 Uhr'], answer: 2 },
  { id: 'h3-7', text: 'Hallo Anna, hier ist Lisa. Ich mache am Samstag eine Party. Kannst du Getränke mitbringen? Ich mache den Salat.', question: 'Was soll Anna mitbringen?', options: ['einen Salat', 'Getränke', 'einen Kuchen'], answer: 1 },
  { id: 'h3-8', text: 'Hallo, hier ist Tom. Mein Handy ist kaputt. Meine neue Nummer ist null eins fünf zwei, dreiunddreißig, siebzehn.', question: 'Wie ist die neue Nummer?', options: ['0152 33 17', '0152 33 70', '0125 33 17'], answer: 0 },
];

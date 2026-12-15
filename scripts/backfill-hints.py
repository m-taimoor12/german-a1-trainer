"""One-off helper: adds `parts` and `memory` to existing words in Units 1-3.

Run from the project root:  python scripts/backfill-hints.py
It inserts the fields right after each word's id and skips words that already have them.
"""
import json
import re
from pathlib import Path

HINTS = {
    # ---- Unit 1 ----
    'u1-hallo': (None, 'Same as English "hello", just shorter.'),
    'u1-guten-morgen': (['Gu', 'ten', 'Mor', 'gen'], '"Morgen" sounds like "morning". Gut = good.'),
    'u1-guten-tag': (['Gu', 'ten', 'Tag'], '"Tag" = day. Think of the old English greeting "good day".'),
    'u1-guten-abend': (['Gu', 'ten', 'A', 'bend'], '"Abend" ≈ "evening": the sun is "a-bending" down.'),
    'u1-gute-nacht': (['Gu', 'te', 'Nacht'], '"Nacht" ≈ "night": n-a-ch-t vs n-i-gh-t.'),
    'u1-tschuess': (None, 'Sounds like a sneeze: "tschüss!" Casual bye to friends.'),
    'u1-auf-wiedersehen': (['Auf', 'Wie', 'der', 'se', 'hen'], 'wieder = again, sehen = see → "see again". Like "au revoir".'),
    'u1-wie-gehts': (None, 'Word by word: "How goes it to you?" (Ihnen = formal you).'),
    'u1-wie-gehts-dir': (None, '"Wie geht\'s?" = "How goes it?" Short and friendly.'),
    'u1-gut-danke': (None, 'gut = good, danke ≈ "thank" (same root).'),
    'u1-danke': (None, '"Danke" and "thank" come from the same old word.'),
    'u1-bitte': (None, 'One word, three jobs: please, you\'re welcome, and "pardon?".'),
    'u1-entschuldigung': (['Ent', 'schul', 'di', 'gung'], '"Schuld" = guilt; "ent-" removes it: un-guilt-ing me = sorry / excuse me.'),
    'u1-ich-heisse': (None, '"heißen" = to be called. Ich heiße … = I am called …'),
    'u1-wie-heissen-sie': (None, 'Formal: Sie + verb ending -en (heißen).'),
    'u1-wie-heisst-du': (None, 'Informal: du + verb ending -st (heißt).'),
    'u1-woher': (None, 'wo (where) + her (from here) = where from?'),
    'u1-ich-komme-aus': (None, '"komme aus" = come out of. I come out of Pakistan.'),
    'u1-wo-wohnen-sie': (None, '"wohnen" sounds like "own": where do you own a home?'),
    'u1-ich-wohne-in': (None, 'wohnen = to live (somewhere). leben = to be alive.'),
    'u1-ich-spreche': (None, '"sprechen" ≈ "speech". Ich spreche = I speak.'),
    'u1-ich-lerne-deutsch': (None, '"lernen" = learn. Almost the same word!'),
    'u1-ich-bin-student': (['Ich', 'bin', 'Stu', 'dent'], 'No "a" in German: Ich bin Student = I am (a) student.'),
    'u1-freut-mich': (None, '"Freude" = joy. "Freut mich" = it pleases me.'),
    'u1-land': (None, 'Land = country, like "England", "Deutsch-land", "Scot-land".'),
    'u1-deutschland': (['Deutsch', 'land'], 'Deutsch (German) + Land (country) = Germany.'),
    'u1-oesterreich': (['Ös', 'ter', 'reich'], 'Öster = east + Reich = realm → the "Eastern realm" = Austria.'),
    'u1-schweiz': (None, 'Die Schweiz: one of the few countries with an article (die).'),
    'u1-pakistan': (['Pa', 'kis', 'tan'], 'Same as English. Say it with a clear "a": Pa-kis-tan.'),
    'u1-sprache': (['Spra', 'che'], 'From "sprechen" (to speak): what you speak = language.'),
    'u1-deutsch': (None, '"Deutsch" sounds like "Dutch", but means German!'),
    'u1-englisch': (['Eng', 'lisch'], 'English with a German "-isch" ending.'),
    'u1-stadt': (None, '"Stadt" ≈ "state" or "-stead" (homestead): a place where people live = city.'),
    'u1-name': (None, 'Same as English "name", said "NAH-meh".'),
    'u1-vorname': (['Vor', 'na', 'me'], 'vor = before + Name → the name before = first name.'),
    'u1-familienname': (['Fa', 'mi', 'li', 'en', 'na', 'me'], 'Familie + Name = family name = surname.'),
    'u1-adresse': (['A', 'dres', 'se'], 'Like English "address", with one d and an "-e" at the end.'),
    'u1-herr': (None, '"Herr" ≈ "sir/Mr". Herr Khan = Mr Khan.'),
    'u1-frau': (None, 'Frau = Mrs/Ms and also "woman". Used for all women, married or not.'),
    # ---- Unit 2 ----
    'u2-null': (None, '"Null" = zero, like "null and void".'),
    'u2-eins': (None, '"eins" ≈ "one" (ei = "eye").'),
    'u2-zwei': (None, '"zwei" ≈ "two" (tsvai). Think: two = zwei both have a w.'),
    'u2-drei': (None, '"drei" ≈ "three", rolled r.'),
    'u2-vier': (None, '"vier" ≈ "four" (v = f).'),
    'u2-fuenf': (None, '"fünf" ≈ "five", with ü.'),
    'u2-sechs': (None, '"sechs" ≈ "six" (said "zex").'),
    'u2-sieben': (['sie', 'ben'], '"sieben" ≈ "seven" (zee-ben).'),
    'u2-acht': (None, '"acht" ≈ "eight", like "Nacht" ≈ "night".'),
    'u2-neun': (None, '"neun" ≈ "nine" (noyn).'),
    'u2-zehn': (None, '"zehn" ≈ "ten" (tsayn). Teen numbers end in -zehn.'),
    'u2-elf': (None, '"elf" ≈ "eleven": an elf is number 11.'),
    'u2-zwoelf': (None, '"zwölf" ≈ "twelve".'),
    'u2-dreizehn': (['drei', 'zehn'], 'drei + zehn = 3 + 10 = 13, like "thir-teen".'),
    'u2-sechzehn': (['sech', 'zehn'], 'sechs loses its s: sech-zehn.'),
    'u2-siebzehn': (['sieb', 'zehn'], 'sieben loses its -en: sieb-zehn.'),
    'u2-zwanzig': (['zwan', 'zig'], '"-zig" = "-ty": zwan-zig = twen-ty.'),
    'u2-dreissig': (['drei', 'ßig'], 'The rebel ten: -ßig instead of -zig.'),
    'u2-vierzig': (['vier', 'zig'], 'vier + zig = four-ty = 40.'),
    'u2-fuenfzig': (['fünf', 'zig'], 'fünf + zig = fif-ty.'),
    'u2-sechzig': (['sech', 'zig'], 'sechs loses its s again: sech-zig.'),
    'u2-siebzig': (['sieb', 'zig'], 'sieben loses -en again: sieb-zig.'),
    'u2-achtzig': (['acht', 'zig'], 'acht + zig = eigh-ty.'),
    'u2-neunzig': (['neun', 'zig'], 'neun + zig = nine-ty.'),
    'u2-hundert': (['hun', 'dert'], '"hundert" ≈ "hundred".'),
    'u2-tausend': (['tau', 'send'], '"tausend" ≈ "thousand".'),
    'u2-wie-alt': (None, 'Literally "How old are you?" Same order as English.'),
    'u2-ich-bin-jahre': (None, 'Ich bin … Jahre alt = I am … years old. Don\'t forget "alt"!'),
    'u2-telefonnummer': (['Te', 'le', 'fon', 'num', 'mer'], 'Telefon + Nummer = telephone number. Long words are just short words glued together.'),
    'u2-wie-ist-nummer': (None, '"Ihre" with capital I = your (formal).'),
    'u2-meine-nummer': (None, 'Say phone numbers digit by digit: null drei null eins …'),
    'u2-was-kostet': (None, '"kosten" ≈ "cost". Was kostet das? = What does that cost?'),
    'u2-das-kostet': (None, 'Price pattern: Das kostet + number + Euro.'),
    'u2-euro': (['Eu', 'ro'], 'eu = "oy" → OY-ro. Like "Deutsch" (DOYTSH).'),
    'u2-cent': (None, 'Same as English, but said "tsent".'),
    'u2-jahr': (None, '"Jahr" ≈ "year" (yaar).'),
    'u2-alter': (['Al', 'ter'], 'From "alt" (old): your "old-ness" = age.'),
    'u2-hausnummer': (['Haus', 'num', 'mer'], 'Haus (house) + Nummer = house number.'),
    'u2-postleitzahl': (['Post', 'leit', 'zahl'], 'Post (mail) + leiten (to guide) + Zahl (number) = the number that guides your mail.'),
    'u2-billig': (['bil', 'lig'], '"billig" sounds like "bill": a small bill = cheap.'),
    'u2-teuer': (['teu', 'er'], '"teuer" (TOY-er): toys are expensive!'),
    # ---- Unit 3 ----
    'u3-familie': (['Fa', 'mi', 'li', 'e'], '"Familie" ≈ "family". Most words ending in -ie are die.'),
    'u3-vater': (['Va', 'ter'], '"Vater" ≈ "father" (v = f).'),
    'u3-mutter': (['Mut', 'ter'], '"Mutter" ≈ "mother".'),
    'u3-eltern': (['El', 'tern'], 'From "alt" (old): the "elders" = parents.'),
    'u3-bruder': (['Bru', 'der'], '"Bruder" ≈ "brother".'),
    'u3-schwester': (['Schwes', 'ter'], '"Schwester" ≈ "sister".'),
    'u3-geschwister': (['Ge', 'schwis', 'ter'], 'Ge- + Schwester = all the brothers and sisters together.'),
    'u3-sohn': (None, '"Sohn" ≈ "son".'),
    'u3-tochter': (['Toch', 'ter'], '"Tochter" ≈ "daughter".'),
    'u3-kind': (None, 'Kind = child, like "kindergarten" (children\'s garden).'),
    'u3-baby': (['Ba', 'by'], 'Same as English. Das Baby: babies are neuter (das).'),
    'u3-grossvater': (['Groß', 'va', 'ter'], 'groß (big/grand) + Vater = grandfather.'),
    'u3-grossmutter': (['Groß', 'mut', 'ter'], 'groß (grand) + Mutter = grandmother.'),
    'u3-grosseltern': (['Groß', 'el', 'tern'], 'groß + Eltern = grandparents (plural only).'),
    'u3-onkel': (['On', 'kel'], '"Onkel" ≈ "uncle".'),
    'u3-tante': (['Tan', 'te'], '"Tante" ≈ "aunt" (and "auntie").'),
    'u3-mann': (None, 'Mann = man and husband: mein Mann = my husband.'),
    'u3-frau-ehefrau': (None, 'Frau = woman and wife: meine Frau = my wife.'),
    'u3-freund': (None, '"Freund" ≈ "friend". mein Freund can also mean boyfriend!'),
    'u3-freundin': (['Freun', 'din'], 'Add -in for a female: Freund → Freundin. Female nouns with -in are always die.'),
    'u3-verheiratet': (['ver', 'hei', 'ra', 'tet'], 'heiraten = to marry → verheiratet = married.'),
    'u3-ledig': (['le', 'dig'], 'Think "led a single life": ledig = single.'),
    'u3-geschieden': (['ge', 'schie', 'den'], 'scheiden = to separate → geschieden = divorced.'),
    'u3-jung': (None, '"jung" ≈ "young" (yung).'),
    'u3-alt': (None, '"alt" ≈ "old" (and "elder").'),
    'u3-das-ist-meine-mutter': (None, 'die Mutter → meine. die-words take meine.'),
    'u3-hast-du-geschwister': (None, 'Question = verb first: Hast du …?'),
    'u3-ich-habe-einen-bruder': (None, 'der Bruder → einen Bruder after "haben".'),
    'u3-keine-kinder': (None, '"kein/keine" = no/not any. keine Kinder = no children.'),
    'u3-sind-sie-verheiratet': (None, 'Yes/no question: verb first (Sind) then Sie.'),
    'u3-ich-bin-ledig': (None, 'ledig = single. Exam answer: "Nein, ich bin ledig."'),
    'u3-meine-eltern-wohnen': (None, 'Eltern is plural → meine Eltern, verb wohnen (-en).'),
    'u3-wie-heisst-dein-vater': (None, 'der Vater → dein Vater (no -e).'),
    'u3-meine-schwester-ist': (None, 'Age pattern: … ist zwölf Jahre alt.'),
}



def ts(s: str) -> str:
    """A TypeScript single-quoted string literal."""
    return "'" + s.replace('\\', '\\\\').replace("'", "\\'") + "'"


root = Path(__file__).resolve().parent.parent / 'src' / 'content' / 'units'
used = set()
for f in ['01-hallo.ts', '02-zahlen.ts', '03-familie.ts']:
    path = root / f
    src = path.read_text(encoding='utf-8')
    for wid, (parts, memory) in HINTS.items():
        pat = re.compile(r"\{ id: '" + re.escape(wid) + r"', (?!parts|memory)")
        if not pat.search(src):
            continue
        extra = ''
        if parts:
            extra += 'parts: [' + ', '.join(ts(p) for p in parts) + '], '
        if memory:
            extra += 'memory: ' + ts(memory) + ', '
        src = pat.sub(lambda m: m.group(0) + extra, src, count=1)
        used.add(wid)
    path.write_text(src, encoding='utf-8')

missing = set(HINTS) - used
print(f'updated {len(used)} words; not found: {sorted(missing)}')

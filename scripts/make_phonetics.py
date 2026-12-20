"""
Writes content/fr/phonetics.json: the IPA pronunciation of every French text the app shows (words,
examples, sentences, filled-in gaps), made with espeak-ng (apt-get install espeak-ng) and tidied for
learners: no stress marks, liaison shown with ‿, "ɥ" in huit / nuit / suis. Entries in OVERRIDES win;
add one whenever a transcription is wrong. Texts that espeak reads as English are listed so they get one.

    python3 scripts/make_phonetics.py
"""
import json, os, re, subprocess, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from make_audio import spoken, texts  # noqa: E402  (same text list and word-list expansion as the audio)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'content', 'fr', 'phonetics.json')

# Checked by hand: whole texts espeak gets wrong.
OVERRIDES = {'enthousiaste': 'ɑ̃tuzjast', "Elle est enthousiaste, c'est chouette !": 'ɛl ɛ ɑ̃tuzjast sɛ ʃwɛt', 'Au subjonctif, le radical de parler est parl-.': 'o sybʒɔ̃ktif lə ʁadikal də paʁle ɛ paʁl', 'bon week-end': 'bɔ̃ wikɛnd', 'à plus': 'a plys', 'Bon week-end !': 'bɔ̃ wikɛnd', 'avant-hier': 'avɑ̃tjɛʁ', 'le bowling': 'lə buliŋ', 'Ce soir, on va au bowling ?': 'sə swaʁ ɔ̃ va o buliŋ', 'le scotch': 'lə skɔtʃ'}

# English loanwords espeak reads in English: respelled so it reads them the French way.
RESPELL = {'rythme': 'ritme', 'planning': 'planigne', 'mail': 'mèle', 'parking': 'parkigne', 'hall': 'ôl', 'wifi': 'ouifi', 'camping': 'campigne', 'football': 'foutbol', 'jean': 'djine', 'shampooing': 'champouin', 'dos': 'dô', "qu'hier": 'kièr', 'e-mail': 'imèle', 'week-end': 'ouikènde', 'foot': 'foute', 'pull': 'pule', 'sport': 'spore', 'tennis': 'ténisse', 'sandwich': 'sandouitch', 'bruns': 'brun', 'stress': 'stresse', 'jury': 'juri', 'toast': 'toste', 'Waterloo': 'Ouatèrlo', 'pressing': 'pressigne', 'authenticité': 'autenticité', 'start-up': 'starteupe', 'INSEE': 'inssé', 'algorithme': 'algoritme', 'algorithmes': 'algoritmes', 'maths': 'mate', 'Berthe': 'Bèrte', 'New York': 'Niou Yorque', 'footing': 'foutigne', 'burn-out': 'beurnaoute', 'Wallonie': 'Ouallonie', "p'tit": 'ptit', 'flash': 'flache', 'sympathiser': 'sympatiser', 'sympathisé': 'sympatisé', 'blues': 'blouze', 'DELF': 'dèlfe', 'leader': 'lideur', 'nénuphars': 'nénufars', 'mea culpa': 'méa coulpa', 'bled': 'blède', 'feedback': 'fidbaque', 'thriller': 'srilleur', 'Lehman Brothers': 'Lémane Brodeurse', 'reporting': 'reportigne', 'leadership': 'lideurchipe', 'scoop': 'scoupe', 'travelling': 'travlingue', 'coworking': 'covorkigne', 'greenwashing': 'grinouachigne', 'crush': 'creuche', 'wesh': 'ouèche', 'wallah': 'ouala', 'hess': 'èsse'}


# Words after which the "z" liaison is required. espeak also links after verbs and plural nouns
# ("je voudrais‿un", "des sacs‿et"), which French speakers don't do, so those are dropped.
Z_LIAISON = {'les', 'des', 'mes', 'tes', 'ses', 'ces', 'nous', 'vous', 'ils', 'elles', 'aux', 'deux', 'trois',
             'six', 'dix', 'chez', 'quels', 'quelles', 'leurs', 'vos', 'nos'}
VOWEL = 'aeiouyɛɔœøɑəɥ'


def ipa(text):
    out = subprocess.run(['espeak-ng', '-v', 'fr', '-q', '--ipa', text], capture_output=True, text=True, check=True).stdout
    out = ' '.join(out.split())
    out = out.replace('ˈ', '').replace('ˌ', '').replace('ː', '').replace('-z ', 'z ')
    words = re.findall(r"[\w'’-]+", text.lower())
    sounds = out.split(' ')
    if len(words) == len(sounds):
        for i in range(len(sounds) - 1):
            src = re.sub(r"^.*['’]", '', words[i]).strip('-')
            if sounds[i].endswith('z') and sounds[i + 1][:1] in VOWEL:
                if src in Z_LIAISON:
                    sounds[i] += '‿'
                elif src.endswith(('s', 'x', 'z')):
                    sounds[i] = sounds[i][:-1]
        out = ' '.join(sounds).replace('‿ ', '‿')
    else:
        out = re.sub(r'z (?=[aeiouyɛɔœøɑə])', 'z‿', out)
    out = out.replace('- ', ' ').replace('-', '')
    out = re.sub(r'y(?=[iɛeaoɔ])', 'ɥ', out)          # yit → ɥit, syi → sɥi
    return out.strip()


def transcribe(text):
    if text in OVERRIDES:
        return OVERRIDES[text]
    if '(' in text and not re.search(r'\w\((\w+)\)', text):
        # Brackets around an aside, "(45 minutes)", "(H/F)": read the words inside.
        return transcribe(text.replace('(', '').replace(')', '').replace('/', ' '))
    if '(' in text:
        # "français(e)" → both forms, each transcribed: "fʁɑ̃sɛ, fʁɑ̃sɛz".
        masc = re.sub(r'\((\w+)\)', '', text)
        fem = re.sub(r'(\w+)\((\w+)\)', lambda m: m[1] + m[2], text)
        return f'{transcribe(masc)}, {transcribe(fem)}'
    say = spoken(text)
    for word, respelt in sorted(RESPELL.items(), key=lambda kv: -len(kv[0])):  # longest first: e-mail before mail
        say = re.sub(rf'\b{word}\b', respelt, say, flags=re.IGNORECASE)
    # French "th" is said "t" (thé, méthane, authentique); espeak takes it for English. Only "th" and "Th":
    # the course has no all-caps French text.
    say = re.sub(r'th', 't', re.sub(r'Th', 'T', say))
    # Keep word-list commas: "grand, grande" → "ɡʁɑ̃, ɡʁɑ̃d".
    return ', '.join(ipa(part) for part in say.split(', ') if part.strip())


def main():
    result, english = {}, []
    for t in texts():
        p = transcribe(t)
        if '(' in p:
            english.append(t)
            p = re.sub(r'\([a-z]+\)', '', p)
        result[t] = p
    with open(OUT, 'w', encoding='utf-8') as f:
        json.dump(result, f, ensure_ascii=False, indent=1)
        f.write('\n')
    print(len(result), 'texts')
    if english:
        print('Read as English, add to OVERRIDES:', english)


if __name__ == '__main__':
    main()

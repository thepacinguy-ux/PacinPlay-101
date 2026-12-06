from pathlib import Path
import re, json

UPLOAD = Path('/home/ubuntu/upload')
OUT = Path('/home/ubuntu/whatsapp-turn-chess/client/src/data/pacinPartyPrompts.ts')

def norm(s):
    return re.sub(r'[^a-z0-9]+', ' ', s.lower()).strip()

def add_unique(out, seen, text, category, difficulty, source):
    text = text.strip().strip('"').strip()
    if not text: return
    key = norm(text)
    if not key or key in seen: return
    seen.add(key)
    out.append({'text': text, 'category': category, 'difficulty': difficulty, 'source': source})

# Headbands: original first fragment, then the operator's 94–500 continuation.
head=[]; seen=set()
for fn in ['pasted_content_5.txt','pasted_content.txt']:
    for raw in (UPLOAD/fn).read_text(encoding='utf-8').splitlines():
        line=raw.strip()
        m=re.search(r'^\d+\.\s+(.+?)\s+[—-]\s+([^,]+),\s*(Easy|Medium|Hard)\s*$', line, re.I)
        if m:
            add_unique(head, seen, m.group(1), m.group(2).strip(), m.group(3).title(), 'operator-headbands')
            continue
        m=re.match(r'^(.+?)\s+\((Animals|Food|Jobs|Movies / Characters|Objects|Sports)\s*[·/]\s*(Easy|Medium|Hard)\)\s*$', line, re.I)
        if m:
            add_unique(head, seen, m.group(1), m.group(2), m.group(3).title(), 'operator-headbands')

# Twenty Questions: category/difficulty headings are inherited by numbered answers.
twenty=[]; seen=set(); category=''; difficulty=''
for raw in (UPLOAD/'pasted_content_4.txt').read_text(encoding='utf-8').splitlines():
    line=raw.strip()
    m=re.match(r'^##\s+(.+?)\s+—\s+\d+', line)
    if m: category=m.group(1).strip(); continue
    m=re.match(r'^###\s+(.+?)\s+[·/]\s+(Easy|Medium|Hard)', line, re.I)
    if m: difficulty=m.group(2).title(); continue
    m=re.match(r'^\d+\.\s+(.+)$', line)
    if m and category and difficulty:
        add_unique(twenty, seen, m.group(1), category, difficulty, 'operator-twenty-questions')

# Draw & Guess source retained in pasted_content_3; preserve its supplied tags.
draw=[]; seen=set()
for raw in (UPLOAD/'pasted_content_3.txt').read_text(encoding='utf-8').splitlines():
    line=raw.strip()
    m=re.match(r'^\d+\.\s+(.+?)\s+[—-]\s+([^,]+),\s*(Easy|Medium|Hard)\s*$', line, re.I)
    if m: add_unique(draw, seen, m.group(1), m.group(2).strip(), m.group(3).title(), 'operator-draw-guess')

# Category Countdown uses only categories present in supplied Headbands prompts.
categories=[]; cseen=set()
for p in head:
    key=norm(p['category'])
    if key not in cseen:
        cseen.add(key); categories.append({'text':p['category'], 'category':'Category', 'difficulty':'Mixed', 'source':'derived-from-operator-headbands'})

payload = {
  'headbands': head,
  'charades': [],
  'twentyQuestions': twenty,
  'drawGuess': draw,
  'categoryCountdown': categories,
}
counts={k:len(v) for k,v in payload.items()}
text='// Generated only from retained operator-provided prompt files. Do not hand-edit or invent replacements.\n'
text+='export type PartyPrompt = { text: string; category: string; difficulty: string; source: string };\n'
text+='export const PACIN_PARTY_PROMPTS = '+json.dumps(payload, ensure_ascii=False, indent=2)+' as const;\n'
text+='export const PACIN_PARTY_COUNTS = '+json.dumps(counts, indent=2)+' as const;\n'
text+='export type PacinPartyMode = keyof typeof PACIN_PARTY_PROMPTS;\n'
OUT.write_text(text, encoding='utf-8')
print(counts)

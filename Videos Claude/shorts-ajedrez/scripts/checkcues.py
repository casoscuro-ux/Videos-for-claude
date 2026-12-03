# python3 scripts/checkcues.py src/ajedrez/scenes.tsx scripts/words_ajedrez.json src/ajedrez/timeline.json
import json, re, sys, unicodedata
src, wj, tj = sys.argv[1:4]
def norm(s):
    s = unicodedata.normalize('NFD', s.lower())
    return re.sub(r'[^a-z0-9]', '', ''.join(c for c in s if unicodedata.category(c) != 'Mn'))
W = [w for w in json.load(open(wj))['words'] if norm(w['w'])]
T = {s['id']: s['start'] for s in json.load(open(tj))['shots']}
bad = 0
for sid, ph in re.findall(r"cue\('(\w+)', '([^']+)'", open(src).read()):
    c = [norm(x) for x in ph.split(' ')]
    hit = [j for j in range(len(W)) if W[j]['s'] >= T[sid] - 0.05 and [norm(w['w']) for w in W[j:j + len(c)]] == c]
    if not hit:
        bad += 1
        near = ' '.join(w['w'] for w in W if T[sid] - 0.05 <= w['s'] < T[sid] + 4)
        print('MISSING', sid, ph, '|', near)
print('bad', bad)

# Prints timeline shots that have no `export const <id>` in src/scenes/s*.tsx (must print []).
import json, re, glob
ids = [s['id'] for s in json.load(open('src/timeline.json'))['shots']]
code = ''.join(open(f).read() for f in glob.glob('src/scenes/s*.tsx'))
ex = set(re.findall(r'export const (S\d\d[bcd]?)\b', code))
print('missing', [i for i in ids if i not in ex])

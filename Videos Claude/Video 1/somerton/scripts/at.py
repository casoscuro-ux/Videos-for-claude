# python3 scripts/at.py S02b:60 S03:100 ... -> global frames
import json,sys
tl=json.load(open('src/timeline.json'))
st={s['id']:round(s['start']*30) for s in tl['shots']}
print(' '.join(str(st[a.split(':')[0]]+int(a.split(':')[1])) for a in sys.argv[1:]))

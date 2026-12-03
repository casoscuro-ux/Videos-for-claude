"""Shot start = first word of its cue phrase in the whisper words -> src/<name>/timeline.json.

Usage: python3 scripts/timeline.py scripts/words_<name>.json scripts/cues_<name>.txt src/<name>/timeline.json
cues file: one shot per line, "ID cue words".
"""
import json, re, sys, unicodedata


def norm(s):
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]", "", s)


words = [w for w in json.load(open(sys.argv[1]))["words"] if norm(w["w"])]
toks = [norm(w["w"]) for w in words]
cues = [l.split(None, 1) for l in open(sys.argv[2]) if l.strip()]
out, i = [], 0
for sid, cue in cues:
    c = [norm(t) for t in cue.split()]
    j = next((j for j in range(i, len(toks)) if toks[j:j + len(c)] == c), None)
    assert j is not None, f"cue not found after word {i}: {sid} {cue!r}"
    out.append({"id": sid, "start": 0.0 if not out else words[j]["s"]})
    i = j + 1
end = words[-1]["e"]
json.dump({"audioEnd": end, "shots": out}, open(sys.argv[3], "w"), indent=1)
for a, b in zip(out, out[1:] + [{"start": end}]):
    print(a["id"], f'{a["start"]:6.2f}', f'{b["start"] - a["start"]:4.1f}s')

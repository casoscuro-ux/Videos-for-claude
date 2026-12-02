"""Find the start time of each shot's cue phrase in the word timestamps -> src/timeline.json.

Usage: python3 scripts/timeline.py words.json src/timeline.json
"""
import json, re, sys, unicodedata

CUES = [
    ("H01", "en 2024 a"), ("H02", "era la última"), ("H03", "una victoria lo"), ("H04", "pero gukesh no"),
    ("H05", "la partida terminó"), ("H06", "gukesh ganó"), ("H07", "y nakamura quedó"), ("H08", "no era la"),
    ("H09", "en 2015"), ("H10", "y en 2023"), ("H11", "pero en otros"), ("H12", "en 2020"),
    ("H13", "en 2022"), ("H14", "y ese octubre"), ("H15", "fisher random"), ("H16", "en abril"),
    ("H17", "perdió dos"), ("H18", "terminó quinto"), ("H19", "carlsen ya"), ("H20", "y en mayo"),
    ("H21", "en la lista"),
]


def norm(s):
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]", "", s)


data = json.load(open(sys.argv[1]))
words = [w for w in data["words"] if norm(w["w"])]
toks = [norm(w["w"]) for w in words]
out, i = [], 0
for sid, cue in CUES:
    c = [norm(t) for t in cue.split()]
    j = next((j for j in range(i, len(toks)) if toks[j:j + len(c)] == c), None)
    assert j is not None, f"cue not found after word {i}: {sid} {cue!r}"
    out.append({"id": sid, "start": words[j]["s"]})
    i = j + 1
end = words[-1]["e"]
json.dump({"audioEnd": end, "shots": out}, open(sys.argv[2], "w"), indent=1)
for a, b in zip(out, out[1:] + [{"start": end}]):
    print(a["id"], f'{a["start"]:7.2f}', f'{b["start"] - a["start"]:5.1f}s')
print("audio end", end)

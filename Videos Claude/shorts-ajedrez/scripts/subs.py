"""Script words (correct spelling) timed with whisper words -> src/subs.json [{w, s, e}] in seconds.

Usage: python3 scripts/subs.py ../Guion_Hikaru.txt scripts/words.json src/subs.json
"""
import json, re, sys, unicodedata, difflib


def norm(s):
    s = unicodedata.normalize("NFD", s.lower())
    return re.sub(r"[^a-z0-9]", "", "".join(c for c in s if unicodedata.category(c) != "Mn"))


script = [w for w in open(sys.argv[1]).read().split() if norm(w)]
ww = [w for w in json.load(open(sys.argv[2]))["words"] if norm(w["w"])]
a, b = [norm(w) for w in script], [norm(w["w"]) for w in ww]
out = [None] * len(script)
for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
    if tag == "equal":
        for k in range(i2 - i1):
            out[i1 + k] = (ww[j1 + k]["s"], ww[j1 + k]["e"])
    elif i2 > i1 and j2 > j1:  # replaced span ("14,5" vs "14" ",5"): spread the whisper span evenly
        s, e = ww[j1]["s"], ww[j2 - 1]["e"]
        for k in range(i2 - i1):
            out[i1 + k] = (s + (e - s) * k / (i2 - i1), s + (e - s) * (k + 1) / (i2 - i1))
assert all(out), [script[i] for i, o in enumerate(out) if not o]
# strip punctuation that reads badly alone, keep accents, ¿¡ and quotes
subs = [{"w": re.sub(r"[.,:;\"]+$", "", w).lstrip("\""), "s": round(o[0], 3), "e": round(o[1], 3)} for w, o in zip(script, out)]
json.dump(subs, open(sys.argv[3], "w"), ensure_ascii=False, indent=0)
print(len(subs), "words;", " ".join(f"{x['w']}@{x['s']:.1f}" for x in subs[60:70]), "…", " ".join(f"{x['w']}@{x['s']:.1f}" for x in subs[-12:]))

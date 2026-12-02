"""Find the start time of each shot's cue phrase in the word timestamps -> src/timeline.json.

Usage: python3 scripts/timeline.py words.json src/timeline.json
"""
import json, re, sys, unicodedata

CUES = [
    ("S01", "al hombre de la playa"), ("S02", "casi una corbata"), ("S03", "la policía buscó"),
    ("S04", "los investigadores pensaron"), ("S05", "para llegar hasta"), ("S06", "cuando una pareja"),
    ("S08", "estaba recostado"), ("S09", "sobre el cuello"),
    ("S10", "no llevaba sombrero"), ("S11", "sus huellas no"), ("S12", "el patólogo john"),
    ("S13", "pero la noche anterior"), ("S14", "una pareja lo vio"), ("S15", "otra lo observó"),
    ("S16", "nadie le vio"), ("S17", "la autopsia no"), ("S18", "aún así los médicos"),
    ("S19", "cleland notó además"), ("S20", "planteó que quizá"), ("S21", "el 14 de enero"),
    ("S22", "alguien la había"), ("S23", "dentro había unas"), ("S24", "como los que usaban"),
    ("S25", "también había un"), ("S26", "no había cartas"), ("S27", "en junio justo"),
    ("S28", "dentro de un bolsillo"), ("S29", "significan"), ("S30", "funcionarios de la"),
    ("S31", "la policía pidió"), ("S32", "en julio un hombre"), ("S33", "faltaban exactamente"),
    ("S34", "y en la contraportada"), ("S35", "las letras nunca"), ("S36", "el número en cambio"),
    ("S37", "era el de una"), ("S38", "ella dijo a"), ("S39", "el detective que"),
    ("S40", "pidió que su"), ("S41", "décadas después su"), ("S42", "thompson también contó"),
    ("S43", "la policía sospechó"), ("S44", "el caso se"), ("S45", "en 2021 la"),
    ("S46", "y en julio de 2022"), ("S47", "habían extraído adn"), ("S48", "y armado un"),
    ("S49", "al final del árbol"), ("S50", "webb había nacido"), ("S51", "y trabajaba como"),
    ("S52", "en 1941 se"), ("S53", "ella contó después"), ("S54", "en 1946 lo"),
    ("S55", "dorothy se había"), ("S56", "la hermana mayor"), ("S57", "y el hijo de ambos"),
    ("S58", "un pariente de"), ("S59", "la policía de australia"), ("S60", "en julio de este"),
    ("S61", "abbott dice estar"), ("S62", "la causa de"), ("S63", "oficialmente el hombre"),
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

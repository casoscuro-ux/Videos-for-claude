# Voice (untouched, uniform gain only) + synthesized pizzicato score + CC0 effects -> out/witty_mix.wav
# usage: python3 scripts/witty_audio.py <ffmpeg>   (needs the cartoon-3d-short and sound-effects skills installed)
import glob, json, re, subprocess, sys
import numpy as np
P = '/root/.claude/plugins/synced/*/'
sys.path.insert(0, glob.glob(P + 'cartoon-3d-short/skills/cartoon-3d-short/templates/audio')[0])
from dsp import SR, rng, st, dbg, pan, integrated, momentary_max, true_peak, write_wav, lp
from instruments import pluck, glock, brass, brush, timpani, pad, cymbal, snare_roll, snare, m2f
from sfx_gen import applause
FF, LIB, DUR = sys.argv[1], glob.glob(P + 'sound-effects/skills/sound-effects/sfx')[0], 1866 / 30
N = int(DUR * SR)
def load(p):
    b = subprocess.run([FF, '-v', 'error', '-i', p, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(b, np.float32).reshape(-1, 2).T.astype(float)
def add(buf, x, t, g=1.0):
    x = st(x); i = max(0, int(t * SR)); n = min(x.shape[1], N - i)
    if n > 0: buf[:, i:i + n] += x[:, :n] * g
voice = np.zeros((2, N)); add(voice, load('public/witty.mp3'), 0)
VL = integrated(voice)
# ---- effects: (file, dB below the voice, times)
starts = [float(m) for m in re.findall(r"id: '\d+ [^']*', s: ([\d.]+)", open('src/witty/shots.ts').read())]
W = ['transition/fs-816262-broomstick-whoosh-3-quiet-okm1', 'transition/fs-786514-swoosh-v2', 'kit/whoosh']
CUES = [(W[i % 3], -13, [s - 0.12]) for i, s in enumerate(starts) if i and s not in (38.34, 51.2)]
CUES += [
    ('impact/kenney-impact-impactpunch-heavy-000', -10, [3.0, 5.6, 26.98, 55.7]),
    ('impact/kenney-sci-lowfrequency-explosion-001', -6, [5.6, 10.86, 55.7]),
    ('impact/kenney-impact-impactsoft-heavy-001', -7, [10.86, 25.2, 31.6, 32.1, 32.46, 23.4, 28.0]),
    ('impact/fs-222517-dramatic-hit', -11, [17.6, 47.1]),
    ('impact/fs745291', -8, [38.4, 38.7]),
    ('kit/pop', -9, [11.5, 11.66, 11.82, 12.85, 12.95, 13.05, 13.15, 13.25, 13.35, 13.45, 13.55, 13.65, 57.94, 58.66]),
    ('kit/click', -11, [9.74 - 0.74 + i * 0.124 for i in range(1, 6)] + [35.5 + 1.5 * (i / 14) ** 0.8 for i in range(14)]),
    ('tick/fs384187', -10, [43.2 + i * 0.25 for i in range(8)]),
    ('ding/fs-571513-soft-notifications-bell-ding-d', -10, [20.25, 42.36, 45.1]),
    ('ding/kenney-interface-confirmation-002', -10, [57.94, 60.4]),
    ('ding/fs-349504-triangle-open-04', -13, [29.3]),
    ('glitch/kenney-interface-glitch-002', -10, [45.84, 46.08]),
    ('riser/kenney-digital-phaserup1', -13, [6.6, 30.3, 54.0]),
    ('riser/fs-685256-riser-sound-effect-short-wav', -13, [36.98 - 2.4, 46.9 - 2.4]),
    ('riser/kenney-digital-powerup1', -12, [48.6]),
    ('pop/fs-258269-mouth-pop', -9, [26.95]),
    ('transition/fs-683096-woosh', -10, [54.3]),
]
fx, cache = np.zeros((2, N)), {}
for f, db, ts in CUES:
    if f not in cache:
        x = load(f'{LIB}/{f}.ogg'); cache[f] = x * dbg(VL - momentary_max(np.pad(x, ((0, 0), (0, SR)))))
    for t in ts: add(fx, cache[f], t, dbg(db))
for i, (t, d) in enumerate([(0.0, 2.0), (28.4, 1.4), (48.6, 1.5), (51.9, 1.9)]):
    x = st(applause(d, rng(40 + i), 30)); add(fx, x * np.linspace(1, 0, x.shape[1]) ** 0.7, t, dbg(VL - 13 - momentary_max(x)))
# ---- score: comic pizzicato, 120 bpm, 2 s bars. (start bar, end bar, mood, chord roots)
mu, r, note = np.zeros((2, N)), rng(7), {}
def play(k, fn, t, g, p=0.0):
    if k not in note: note[k] = fn()
    add(mu, pan(note[k], p), t + r.normal(0, 0.004), g * r.uniform(0.9, 1.05))
def chord(root, minor): return [root + 12, root + (15 if minor else 16), root + 19]
HAPPY, SPY, TENSE = [36, 41, 43, 36], [33, 33, 38, 40], [33, 34, 33, 32]
MEL = {'happy': [24, None, 28, 31, None, 28, 24, None], 'spy': [24, 27, None, 26, 24, None, 23, None], 'tense': [24, None, 25, None, 24, None, 25, None]}
for bar in range(31):
    t0 = bar * 2.0
    if 38 <= t0 < 40: continue  # the lights go out: silence
    mood = 'happy' if t0 < 6 or 20 <= t0 < 38 or 48 <= t0 else 'tense' if 40 <= t0 < 48 else 'spy'
    root = {'happy': HAPPY, 'spy': SPY, 'tense': TENSE}[mood][bar % 4]; mn = mood != 'happy' or root == 33
    for b in range(4):
        t = t0 + b * 0.5
        low = root if b % 2 == 0 else root - 5 + 12 * (mood != 'happy')
        play(('b', low), lambda: pluck(m2f(low), 0.9, r, 0.8, 0.35), t, 0.85)
        if mood == 'happy':
            play(('tu', root), lambda: brass(m2f(root), 0.16, 0.45, r, 'tuba'), t, 0.35 if b % 2 == 0 else 0)
            for j, n in enumerate(chord(root, mn)): play(('c', n), lambda: pluck(m2f(n + 12), 0.6, r, 0.4, 0.6), t + 0.25, 0.28, (j - 1) * 0.4)
            play('br', lambda: brush(0.6, r), t + 0.25, 0.4, 0.25)
        elif mood == 'spy':
            play('br', lambda: brush(0.6, r), t + 0.25, 0.22, 0.25)
    for e, m in enumerate(MEL[mood]):
        if m is None or (bar % 4 == 3 and e > 4): continue
        n = root + m + (12 if mood != 'happy' else 0) - (1 if mn and m == 28 else 0)
        play(('m', n, mood), lambda: glock(m2f(n + 12), 0.5, r, 1.0) if mood == 'happy' else pluck(m2f(n), 0.7, r, 0.7, 0.7), t0 + e * 0.25, 0.2 if mood == 'happy' else 0.5, -0.2)
for t, d, ch in [(6.5, 13.2, [45, 52, 57]), (39.6, 7.2, [45, 52, 58])]: add(mu, pad([m2f(x) for x in ch], d, 0.35, r), t, 0.35)
for t in (28.4, 48.6, 51.9): add(mu, cymbal(0.5, r, 1.6), t, 0.35)
for t in (5.6, 17.6, 46.9): add(mu, timpani(m2f(33), 0.9, r), t, 0.5)
for t, v in snare_roll(47.55, 48.55, 0.1, 0.55, r): add(mu, snare(v, r), t, 0.5)
mu *= dbg(VL - 12 - integrated(mu))
# duck the score 4 dB and the effects 7 dB while the voice speaks; short fade of the bed only at the very end
key = np.zeros(N)
for w in json.load(open('src/witty/subs.json')): key[int(max(0, w['s'] - 0.08) * SR):int((w['e'] + 0.12) * SR)] = 1
mu *= dbg(-4 * lp(key, 3, 1))[None, :]
fx *= dbg(-7 * lp(key, 6, 1))[None, :]
mu[:, -int(0.05 * SR):] *= np.linspace(1, 0, int(0.05 * SR))
mix = voice + fx + mu
tp = true_peak(mix)
g = min(-14.5 - integrated(mix), -1.2 - tp)  # uniform gain, no limiter: the voice keeps its dynamics
print('voice LUFS %.1f fx %.1f music %.1f | mix gain %.1f dB -> LUFS %.1f, true peak %.1f, voice peak alone %.1f' % (VL, integrated(fx), integrated(mu), g, integrated(mix) + g, tp + g, true_peak(voice) + g))
write_wav('out/witty_mix.wav', mix * dbg(g))
# self-check: the voice must stay above the bed on every word, except on purposeful hits
bed, low = fx + mu, []
for w in json.load(open('src/witty/subs.json')):
    a, b = int(w['s'] * SR), int(max(w['e'], w['s'] + 0.12) * SR)
    m = 10 * np.log10((voice[:, a:b] ** 2).mean() / ((bed[:, a:b] ** 2).mean() + 1e-12))
    if m < 5: low.append('%s@%.1f %.1f dB' % (w['w'], w['s'], m))
print('words with less than 5 dB of margin:', low)

# LLAVES (pop-up) — score + paper foley + narration → out/mix.wav. Everything but the voice is synthesized here.
# Usage: $LIB/.venv/bin/python mix.py   (reads events.json and voice/voice.wav from this folder)
import json, os, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
SR = 48000; E = json.load(open('events.json')); DUR = E['dur']; N = int(DUR * SR)
rng = np.random.default_rng(11)
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def noise(n): return rng.standard_normal(n)
def pink(n):
    w = np.fft.rfft(noise(n)); f = np.arange(len(w)); f[0] = 1
    return np.fft.irfft(w / np.sqrt(f), n) * 20
def tt(d): return np.arange(int(d * SR)) / SR
def ex(t, a, r): return np.minimum(1, t / max(a, 1e-4)) * np.exp(-np.maximum(0, t - a) / max(r, 1e-4))
def st(x, pan=0.0): return np.stack([x * np.cos((pan + 1) * np.pi / 4) * 1.414, x * np.sin((pan + 1) * np.pi / 4) * 1.414], 1)
def dbfs(x): return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
IRn = int(1.6 * SR); IR = np.stack([lp(noise(IRn), 6000), lp(noise(IRn), 6000)], 1) * np.exp(-np.arange(IRn) / SR * 4)[:, None]; IR /= np.sqrt((IR ** 2).sum(0))
def verb(x2, wet=.25):
    y = np.stack([fftconvolve(x2[:, 0], IR[:, 0])[:len(x2)], fftconvolve(x2[:, 1], IR[:, 1])[:len(x2)]], 1)
    return x2 * (1 - wet) + y * wet
def put(buf, t, x):
    i = int(t * SR); j = min(N, i + len(x))
    if j > i and i >= 0: buf[i:j] += x[:j - i]

# ---------- instruments ----------
def mbox(f, d=1.4, g=1.):   # music-box tine: a sine with a high inharmonic overtone and a tick
    t = tt(d); x = np.sin(2 * np.pi * f * t) * np.exp(-t * 2.2) + .35 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 9) + .15 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t * 4)
    x[:200] += noise(200) * np.linspace(.3, 0, 200)
    return x * ex(t, .002, d) * g
def glock(f, d=2.0, g=1.):
    t = tt(d); return sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (1.5 + k * 1.2)) / k ** 1.3 for k in (1, 2.76, 5.4)) * ex(t, .001, d) * g
def pizz(f, d=.5, g=1.):    # Karplus–Strong pluck
    n = int(d * SR); p = max(2, int(SR / f)); buf = noise(p) * .5; out = np.zeros(n)
    for i in range(n): out[i] = buf[i % p]; buf[i % p] = .5 * (buf[i % p] + buf[(i + 1) % p]) * .994
    return lp(out, 2500) * ex(tt(d), .002, d * .35) * g
def hz(m): return 440 * 2 ** ((m - 69) / 12)

mus = np.zeros((N, 2)); BEAT = 60 / 84; BAR = 4 * BEAT
def mnote(t, m, g=.16, pan=0, cents=0): put(mus, t, st(mbox(hz(m + cents / 100), 1.6, g), pan))
MOTIF = [74, 77, 81, 79, 76]                 # D5 F5 A5 G5 E5
MOTIF_UP = [74, 78, 81, 83, 86]              # in D major, rising: the end
# 1) the black box (0–7.6): the motif alone
for b in range(3):
    for i, m in enumerate(MOTIF): mnote(b * BAR + i * BEAT / 2 + .24, m, .15, -.2 + i * .1)
# 2) space (7.6–14.3): + pizzicato bass, glockenspiel on "Júpiter"
bass = [50, 50, 46, 45]                      # D3 D3 Bb2 A2
for k in range(int((14.3 - 7.6) / BEAT)):
    t = 7.6 + k * BEAT; put(mus, t, st(pizz(hz(bass[(k // 4) % 4]), .6, .22), .2))
    if k % 2 == 0: mnote(t, MOTIF[(k // 2) % 5], .1, -.3)
for t0 in (10.68,): [put(mus, t0 + i * .12, verb(st(glock(hz(m), 2, .1), .4), .4)) for i, m in enumerate([86, 89, 93])]
# 3) Callisto / keys (14.6–25.4): pizzicato in quarters, eighths from "patas"
prog = [50, 46, 43, 45]                      # Dm Bb Gm A
t = 14.6
while t < 25.4:
    k = int((t - 14.6) / BEAT); root = prog[(k // 4) % 4]
    step = BEAT / 2 if t > 19.88 else BEAT
    put(mus, t, st(pizz(hz(root), .45, .2), -.1)); put(mus, t + .01, st(pizz(hz(root + 7 + 12), .3, .08), .3))
    if step == BEAT and k % 4 == 0: mnote(t, root + 24 + 3, .09, .3)
    t += step
# 4) the shots (25.4–31.96): pizzicato eighths only, cut on "dentro"
t = 25.4
while t < 31.9: put(mus, t, st(pizz(hz(50 if int((t - 25.4) / BEAT) % 2 == 0 else 51), .3, .2), 0)); t += BEAT / 2
# 5) graphite / phone (33.88–46.5): the motif slow and out of tune, no bass
for b in range(5):
    for i, m in enumerate(MOTIF): mnote(33.88 + b * BAR * 1.0 + i * BEAT, m - 12 if i == 4 else m, .11, -.2 + i * .1, cents=-30)
# 6) Juno (48.1–58.8): D major, the motif turned upward; a glockenspiel chord when the book closes
for b in range(4):
    for i, m in enumerate(MOTIF_UP): mnote(48.1 + b * BAR + i * BEAT / 2, m - (12 if b == 0 else 0), .13, -.2 + i * .1)
    put(mus, 48.1 + b * BAR, st(pizz(hz(50), .8, .16), 0))
for i, m in enumerate([74, 78, 81, 86]): put(mus, 56.85 + i * .05, verb(st(glock(hz(m), 2.5, .1), -.3 + i * .2), .45))
mus = verb(mus, .3)
# silences: no music at all
for a, b in [(31.96, 33.88), (46.52, 48.08)]:
    i, j = int(a * SR), int(b * SR); fo = int(.15 * SR); mus[i:i + fo] *= np.linspace(1, 0, fo)[:, None]; mus[i + fo:j] = 0

# ---------- paper foley ----------
sfx = np.zeros((N, 2))
def crinkle(d, g=1., dens=180, lo=1800, hi=9000):
    n = int(d * SR); x = np.zeros(n)
    for _ in range(int(dens * d)):
        i = rng.integers(0, max(1, n - 400)); L = rng.integers(40, 300); seg = noise(L) * np.exp(-np.arange(L) / (L / 4)) * rng.uniform(.3, 1); x[i:i + L] += seg[:n - i]
    return bp(x, lo, hi) * g
def swish(d, g=1., f0=500, f1=3500):
    t = tt(d); n = len(t); x = noise(n); y = np.zeros(n); B = 8
    for k in range(B): a, b = k * n // B, (k + 1) * n // B; fc = f0 + (f1 - f0) * (k + .5) / B; y[a:b] = bp(x, fc * .6, min(fc * 1.6, 20000))[a:b]
    return y * np.sin(np.pi * t / t[-1]) ** 1.5 * g
def snap(g=1., f=700):
    t = tt(.16); return (np.sin(2 * np.pi * np.cumsum(f + (f * .45 - f) * t / .16) / SR) * ex(t, .001, .04) + bp(noise(len(t)), 1200, 5000) * ex(t, .004, .025) * .5) * g
def tap(g=1., f=900):
    t = tt(.12); return (bp(noise(len(t)), f * .6, f * 2.2) * ex(t, .001, .018) + np.sin(2 * np.pi * f * .35 * t) * ex(t, .001, .03) * .6) * g
def blip(f, g=1., d=.06):
    t = tt(d); return lp(np.sign(np.sin(2 * np.pi * f * t)) * .5 + np.sin(2 * np.pi * f * t) * .5, 4500) * ex(t, .003, d * .5) * g
for e in E['ev']:
    t, ty = e['t'], e['type']
    if ty == 'pop': put(sfx, t, st(snap(rng.uniform(.05, .08), rng.uniform(500, 1100)) + np.pad(crinkle(.12, .05), (0, int(.04 * SR))), rng.uniform(-.5, .5)))
    elif ty == 'page': d = e['d'] + .3; put(sfx, t, verb(st(swish(d, .3, 400, 2600) + crinkle(d, .1, 60) * np.sin(np.pi * tt(d) / d)), .25))
    elif ty == 'click': put(sfx, t, st(tap(.2, 2200) + tap(.12, 3000)))
    elif ty == 'thump': q = tt(.6); put(sfx, t, verb(st(np.sin(2 * np.pi * 70 * q) * ex(q, .003, .1) * .4 + lp(noise(len(q)), 700) * ex(q, .002, .04) * .25), .2))
    elif ty == 'whoosh': x = swish(1.2, .2, 300, 1800); put(sfx, t, np.stack([x * np.linspace(1.3, .3, len(x)), x * np.linspace(.3, 1.3, len(x))], 1))
    elif ty == 'tab': put(sfx, t, st(crinkle(e['d'], .12, 90, 600, 4000) * np.sin(np.pi * tt(e['d']) / e['d']), .4))
    elif ty == 'blink': [put(sfx, t + k * .12, st(blip(1400 + k * 200, .05, .04), -.3)) for k in range(3)]
    elif ty == 'legs':
        for k in range(int(e['d'] * 18)): put(sfx, t + k / 18 + rng.uniform(0, .02), st(tap(rng.uniform(.03, .06), rng.uniform(1600, 2600)), rng.uniform(-.6, .2)))
    elif ty == 'flip': put(sfx, t, verb(st(swish(.5, .25, 800, 4000)), .2))
    elif ty == 'slide': put(sfx, t, np.stack([swish(.3, .25, 1500, 5000) * np.linspace(1.2, .5, int(.3 * SR)), swish(.3, .25, 1500, 5000) * np.linspace(.5, 1.2, int(.3 * SR))], 1)); put(sfx, t + .28, st(tap(.2, 700), -.1))
    elif ty == 'tear': d = e['d']; put(sfx, t, verb(st(crinkle(d, .5, 900, 1200, 9000) * np.linspace(1, .3, int(d * SR)), -.1), .15))
    elif ty == 'pencil': d = e['d']; q = tt(d); put(sfx, t, st(bp(noise(len(q)), 2500, 8000) * .05 * (.5 + .5 * (np.sin(2 * np.pi * 5 * q) > 0)) * np.sin(np.pi * q / d) ** .5, .2))
    elif ty == 'buzz': q = tt(.6); put(sfx, t - .3, st(np.sin(2 * np.pi * 170 * q) * (np.sin(2 * np.pi * 4 * q) > 0) * .05 * ex(q, .01, .5), .3))
    elif ty == 'hop': put(sfx, t, st(snap(.06, 1500) * .8, .4))
    elif ty == 'land': put(sfx, t, st(tap(.12, 800), rng.uniform(-.4, .4)))
    elif ty in ('fold', 'foldsmall'):
        n = 4 if ty == 'fold' else 2
        for k in range(n): put(sfx, t + k * .22, st(crinkle(.09, .25, 500, 2500, 10000) * ex(tt(.09), .002, .03), rng.uniform(-.3, .3)))
    elif ty == 'close': q = tt(1); put(sfx, t, verb(st(np.sin(2 * np.pi * 60 * q) * ex(q, .002, .12) * .5 + lp(noise(len(q)), 900) * ex(q, .001, .05) * .4), .3))
    elif ty == 'bubble':
        for k in range(min(e['n'], 8)): put(sfx, t + .12 + k * .06, st(blip(rng.choice([880, 988, 1175, 1318]), .05)))

# ---------- room ----------
amb = np.zeros((N, 2))
amb += np.stack([lp(pink(N), 400), lp(pink(N), 400)], 1) * .004
for k in range(int(DUR)): put(amb, k + .5, st(tap(.035, 2600 if k % 2 else 2300), -.6))   # a clock in the room, louder in the silences
for a, b in [(31.5, 34.3), (46.2, 48.4)]:
    i, j = int(a * SR), int(b * SR); amb[i:j] *= 1 + 1.4 * np.sin(np.linspace(0, np.pi, j - i))[:, None]

# ---------- narration ----------
v, sr = sf.read('voice/voice.wav'); assert sr == SR
if v.ndim > 1: v = v.mean(1)
v = hp(v, 90); v = v[:N] if len(v) >= N else np.pad(v, (0, N - len(v)))
env = np.convolve(np.abs(v), np.ones(int(.01 * SR)) / int(.01 * SR), 'same'); gr = np.minimum(1, (10 ** (-20 / 20) / (env + 1e-6)) ** .4); v = v * gr   # gentle compression above −20 dB
vo = st(v, 0) * .9
# music ducks under the voice
act = np.convolve((np.abs(v) > .02).astype(float), np.ones(int(.3 * SR)) / int(.3 * SR), 'same')
duck = 1 - .55 * np.minimum(1, act * 3)
mix = vo + mus * duck[:, None] * .9 + sfx + amb
pk = np.abs(mix).max(); mix = mix / pk * .95 if pk > .95 else mix
os.makedirs('out', exist_ok=True); sf.write('out/mix.wav', mix.astype(np.float32), SR)
spoken = np.abs(v) > .02
print('peak', round(float(np.abs(mix).max()), 2), 'rms', round(dbfs(mix), 1), '| voice', round(dbfs(vo[spoken]), 1), 'music', round(dbfs(mus * duck[:, None]), 1), 'sfx', round(dbfs(sfx), 1), 'room', round(dbfs(amb), 1))

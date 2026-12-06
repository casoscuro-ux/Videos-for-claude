"""Mix: only what the tape would have recorded → out/mix.wav (48 kHz stereo). No score.
Fluorescent hum (120 Hz in the ship, 100 Hz in the archive), tape hiss, steps (hard floor / carpet), rustles, camcorder clacks,
zoom servo, autofocus ticks, ballast tinks on the blackouts, breathing with a held breath, the narration through a ceiling speaker,
an original two-note chime, the tracking tear, two digital silences, the set-down thump, the rewind.
Timings come from events.json (exported from the page), the same source as the picture.
Run from the library root: .venv/bin/python <project>/mix.py"""
import sys, os, json
HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.environ.get('LIB', '/root/lemo-opuscar'); sys.path.insert(0, LIB)
import numpy as np, soundfile as sf
from scipy.ndimage import uniform_filter1d, maximum_filter1d
from core.audio.sfx import SR, bp, lp, hp, add, limit, compress
from core.audio import sampler as S

rng = np.random.default_rng(41)
E = json.load(open(os.path.join(HERE, 'events.json'))); DUR = E['dur']; EV = E['ev']; N = int(DUR * SR) + SR
ev = lambda ty: [e for e in EV if e['type'] == ty]
one = lambda ty: ev(ty)[0]
tt = np.arange(N) / SR
def nz(n): return rng.standard_normal(n)
def sec(d): return int(round(d * SR))
def env_ar(n, a, r):
    x = np.ones(n); na = min(n, sec(a)); x[:na] = np.linspace(0, 1, na)
    nr = min(n, sec(r)); x[n - nr:] *= np.exp(-np.linspace(0, 5, nr)); return x
def fade(n, fi=.01, fo=.01):
    x = np.ones(n); a, b = min(n, sec(fi)), min(n, sec(fo)); x[:a] = np.linspace(0, 1, a); x[n - b:] *= np.linspace(1, 0, b); return x
def bus(): return np.zeros((N, 2))
def put(b, x, t, g=1., pan=0.):
    if x.ndim == 2:
        i = sec(t); j = min(N, i + len(x))
        if i < N and j > i: b[i:j] += x[:j - i] * g
    else: add(b, x.astype(np.float64), t, g, pan)

TEAR = one('tear'); HUSH = ev('hush'); RW = one('rewind'); TOFF = RW['t']
TREC0 = one('recOn')['t'] + .4
TARCH = TEAR['t'] + .35
FL = [e['t'] + .03 for e in ev('flick')]
def glight(t):
    g = np.ones_like(t)
    for i, f in enumerate(FL):
        d = .12 if i == 0 else .1
        g[(t > f - .03) & (t < f + d)] = .02
        r = (t >= f + d) & (t < f + d + .1); g[r] = np.minimum(g[r], .55 + .45 * np.clip((t[r] - f - d) / .1, 0, 1))
    return g
G = glight(tt)
alive = ((tt > TREC0) & (tt < TOFF)).astype(float)
arch = (tt >= TARCH).astype(float)

# ———— Narration through a ceiling speaker (gentle: it has to stay intelligible) ————
v, vsr = sf.read(os.path.join(HERE, 'voice', 'voice.wav'))
assert vsr == SR
v = v / (np.abs(v).max() + 1e-9)
def speaker(x):
    y = bp(x, 230, 5200, 2)
    y = y + .35 * bp(y, 1100, 1700, 2)
    y = np.tanh(1.6 * y / (np.abs(y).max() + 1e-9)) / np.tanh(1.6)
    y = compress(y, .3, 2.5)
    st = np.stack([y, y], 1)
    wet = S.room(np.pad(st, ((0, sec(1.5)), (0, 0))).astype(np.float32), size=.35, mix=1.0, damp=.6)
    return np.pad(st, ((0, sec(1.5)), (0, 0))) * .85 + wet * .2
pa = bus(); PA = speaker(v); PA /= np.abs(PA).max() + 1e-9; put(pa, PA, 0, .7)
W = json.load(open(os.path.join(HERE, 'voice', 'words.json')))['words']
voice_act = np.zeros(N)
for w in W: voice_act[sec(w['s']):sec(w['e'] + .05)] = 1
# Chime: an original two-note ding through the same speaker; the second one, after the tear, sags flat
def bell(f, d):
    k = sec(d); t = np.arange(k) / SR
    return sum(a * np.sin(2 * np.pi * f * m * t) * np.exp(-t / (d * .35 / m ** .5)) for m, a in [(1, 1), (2.76, .35), (5.4, .12)]) * fade(k, .003, .05)
for e in ev('chime'):
    k = .985 if e.get('flat') else 1.0
    c = np.zeros(sec(1.6)); c[:sec(1.0)] += bell(659.3 * k, 1.0); c[sec(.38):sec(.38) + sec(1.1)] += bell(523.3 * k * (.985 if e.get('flat') else 1), 1.1)
    sc = speaker(c); put(pa, sc * .36 / (np.abs(sc).max() + 1e-9), e['t'])
    voice_act[sec(e['t']):sec(e['t'] + 1.0)] = np.maximum(voice_act[sec(e['t']):sec(e['t'] + 1.0)], .6)

# ———— Fluorescent hum: 120 Hz ship, 100 Hz archive (the archive's hum creeps in under the tear: J-cut) ————
def hum_at(f0):
    wob = 1 + .004 * np.sin(2 * np.pi * .13 * tt) + .002 * np.sin(2 * np.pi * .71 * tt)
    ph = 2 * np.pi * f0 * np.cumsum(wob) / SR
    h = sum(a * np.sin(k * ph + k * 1.3) for k, a in [(1, 1.), (2, .55), (3, .42), (4, .22), (5, .16), (7, .06)])
    bz = bp(np.sign(np.sin(ph)) * .3 + nz(N) * .05, 900, 3200, 2) * .5
    return h * .1 + bz * .05
whine = np.sin(2 * np.pi * 9150 * tt + .3 * np.sin(2 * np.pi * .2 * tt)) * .05
xf = np.clip((tt - (TEAR['t'] + .2)) / .5, 0, 1)
hum_bed = (hum_at(120) * (1 - xf) + hum_at(100) * xf * .9 + whine * .25) * G * alive
for k in range(8):   # a failing tube here and there
    t0 = rng.uniform(3, 55); d = rng.uniform(.4, 1.1); n = sec(d)
    z = bp(nz(n), 1800, 4200, 2) * (rng.random(n // 480 + 1).repeat(480)[:n] > .5) * env_ar(n, .05, .2)
    a = sec(t0); hum_bed[a:a + n] += z * .016
hb = np.stack([hum_bed, np.roll(hum_bed, 37)], 1)
hiss = hp(nz(N), 3500, 2) * .006 * (alive + .5 * (tt >= TOFF))
hs = np.stack([hiss, np.roll(hiss, 91)], 1)

# ———— Foley ————
fx = bus()
for e in ev('step'):
    n = sec(.2); t = np.arange(n) / SR; vv = e['v'] * rng.uniform(.8, 1.1)
    if e['arch']:   # carpet tiles: dull thud
        x = np.sin(2 * np.pi * rng.uniform(62, 84) * t) * np.exp(-t / .045) + lp(nz(n), 320) * np.exp(-t / .05) * 1.4
    else:           # linoleum: heel tap + a little squeak
        x = np.sin(2 * np.pi * rng.uniform(90, 120) * t) * np.exp(-t / .03) + bp(nz(n), 1200, 5000) * np.exp(-t / .012) * .9
        if rng.random() < .35: x += np.sin(2 * np.pi * rng.uniform(2200, 3000) * t) * np.exp(-np.maximum(t - .03, 0) / .02) * (t > .03) * .25
    put(fx, x * vv, e['t'], .3, rng.uniform(-.15, .15))
for e in ev('rustle'):
    d = rng.uniform(.35, .6); n = sec(d)
    x = bp(nz(n), 1500, 6500, 2) * env_ar(n, d * .3, d * .5) * (.5 + .5 * np.abs(uniform_filter1d(nz(n), 300)) * 8)
    put(fx, x * e['v'], e['t'], .07, rng.uniform(-.3, .3))
def clack(n=.08):
    k = sec(n); t = np.arange(k) / SR
    return hp(nz(k), 1500) * np.exp(-t / .006) + np.sin(2 * np.pi * 180 * t) * np.exp(-t / .02) * .8
def motor(d, f0, f1):
    k = sec(d); t = np.arange(k) / SR; f = np.linspace(f0, f1, k); p = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(p) + .4 * np.sin(2 * p) + .2 * np.sin(3 * p)) * env_ar(k, .05, d * .6) * .3 + bp(nz(k), 800, 3000) * .05 * env_ar(k, .05, d * .6)
r0 = one('recOn')['t']; put(fx, clack(), r0, .35); put(fx, motor(.9, 90, 230), r0 + .05, .12)
for e in ev('zoom'):
    k = sec(e['d']); t = np.arange(k) / SR; p = 2 * np.pi * np.cumsum(1350 + 60 * np.sin(2 * np.pi * 11 * t)) / SR
    x = (np.sin(p) + .15 * np.sign(np.sin(p))) * fade(k, .06, .1) + bp(nz(k), 2000, 5000) * .15 * fade(k, .06, .1)
    put(fx, bp(x, 700, 5000), e['t'], .03)
for e in ev('af'):
    for j in range(rng.integers(3, 6)):
        k = sec(.012); c = hp(nz(k), 3000) * np.exp(-np.arange(k) / SR / .002); put(fx, c, e['t'] + j * rng.uniform(.04, .09), .08)
for i, f in enumerate(FL):   # blackout: ballast tink + arc buzz going off and on
    for t0, gg in [(f - .03, .5), (f + .1, .8)]:
        k = sec(.12); t = np.arange(k) / SR
        tink = (np.sin(2 * np.pi * 3150 * t) + .6 * np.sin(2 * np.pi * 4720 * t)) * np.exp(-t / .03)
        zz = bp(np.sign(np.sin(2 * np.pi * 120 * t)) + nz(k) * .3, 1500, 4000) * np.exp(-t / .04)
        put(fx, tink * .15 + zz * .3, t0, .22 * gg)
sd = one('setdown')['t']   # camera set down on a metal shelf
k = sec(.4); t = np.arange(k) / SR
put(fx, np.sin(2 * np.pi * 95 * t) * np.exp(-t / .05) + bp(nz(k), 600, 4000) * np.exp(-t / .02) * .8 + np.sin(2 * np.pi * 1730 * t) * np.exp(-t / .12) * .12, sd, .5)

# ———— Horror: shots, legs, stingers, dropped signal ————
for e in ev('shot'):   # a handgun in a metal corridor: crack + boom + long ringing room
    k = sec(1.6); t = np.arange(k) / SR
    crack = hp(nz(k), 900) * np.exp(-t / .012) * 1.6
    boom = np.sin(2 * np.pi * 55 * t * (1 - .3 * t)) * np.exp(-t / .09) * 1.3
    tail = bp(nz(k), 300, 3500) * np.exp(-t / .35) * .35
    put(fx, crack + boom + tail, e['t'], .9, rng.uniform(-.1, .1))
SH = [e['t'] for e in ev('shot')]
if SH:   # ears ringing after the shots, fading under the run
    a0 = SH[-1]; k = sec(3.2); t = np.arange(k) / SR
    put(fx, np.sin(2 * np.pi * 3900 * t) * np.exp(-t / 1.1) * np.clip(t / .05, 0, 1), a0 + .05, .05)
def tick():   # one brass foot on the floor: a bright metallic click
    k = sec(.05); t = np.arange(k) / SR; f = rng.uniform(2600, 5200)
    return (np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 1.53 * t)) * np.exp(-t / .008) + hp(nz(k), 3000) * np.exp(-t / .003) * .6
for e in ev('scuttle'):   # many legs: fast irregular clicks, a key ring jangling
    n_ = int(e['d'] * 38)
    for j in range(n_): put(fx, tick(), e['t'] + rng.uniform(0, e['d']), .09 * e['v'] * rng.uniform(.5, 1.2), rng.uniform(-.6, .6))
for e in ev('stinger'):   # low hit + a smear of tape noise + a dissonant swell that falls away
    k = sec(2.2); t = np.arange(k) / SR
    hit = np.sin(2 * np.pi * 42 * t) * np.exp(-t / .35) * 1.2 + lp(nz(k), 200) * np.exp(-t / .2) * .8
    sw = sum(np.sin(2 * np.pi * f * t) for f in (311, 329.6, 466)) * np.exp(-t / .5) * .12 * np.clip(t / .02, 0, 1)
    smear = bp(nz(k), 500, 6000) * np.exp(-t / .15) * .4
    put(fx, hit + sw + smear, e['t'], .55 * e['v'], 0)
for e in ev('thud'):   # a body hitting thick glass from outside: low knock + glass ring
    k = sec(1.2); t = np.arange(k) / SR
    knock = lp(nz(k), 400) * np.exp(-t / .05) * 2 + np.sin(2 * np.pi * 70 * t) * np.exp(-t / .12)
    ring = sum(np.sin(2 * np.pi * f * t) * np.exp(-t / d) for f, d in ((1870, .3), (2730, .2), (4410, .12))) * .12
    put(fx, knock + ring, e['t'], .7 * e['v'], -.3)
for e in ev('crunch'):   # a neck turning round: cartilage pops and a grinding creak
    k = sec(e['d'] + .3); t = np.arange(k) / SR
    creak = bp(nz(k), 300, 1400) * (np.sin(2 * np.pi * 23 * t) > .2) * np.exp(-t / (e['d'] + .1)) * .6
    put(fx, creak, e['t'], .5, 0)
    for j in range(7):
        kk = sec(.03); tt = np.arange(kk) / SR
        put(fx, hp(nz(kk), 1500) * np.exp(-tt / .004), e['t'] + rng.uniform(0, e['d'] + .1), .35, rng.uniform(-.2, .2))
for e in ev('blip'):   # a screen coming on: a tick and a short high whine
    k = sec(.25); t = np.arange(k) / SR
    put(fx, (np.sin(2 * np.pi * 7800 * t) * np.exp(-t / .08) * .3 + hp(nz(k), 2000) * np.exp(-t / .006)), e['t'], .25 * e['v'], rng.uniform(-.4, .4))
for e in ev('glitch'):
    k = sec(.1); put(fx, bp(nz(k), 200, 8000) * np.hanning(k), e['t'], .25, 0)
# ———— Breathing: calm, faster after "llaves" and the shots, held, one long exhale after the silence ————
br = bus()
def breath(tin, d_in, d_out, g):
    n1, n2 = sec(d_in), sec(d_out)
    a = bp(nz(n1), 900, 2800, 2) * np.sin(np.linspace(0, np.pi, n1)) ** 1.5
    b = bp(nz(n2), 400, 1900, 2) * np.sin(np.linspace(0, np.pi, n2)) ** 2 * .7
    put(br, a, tin, g); put(br, b, tin + d_in + .08, g)
HOLD = one('breathHold')['t']
t = 1.4
while t < sd - .5:
    if t < 6.3: per, g = 3.8, .014
    elif t < 10: per, g = 1.8, .03
    elif t < 27.4: per, g = 2.8, .018
    elif t < 28.3: per, g = 1.5, .036
    elif t < 31.0: per, g = .62, .06       # running
    elif t < HOLD - .5: per, g = 1.0, .045
    elif t < TEAR['t'] + .7: t = TEAR['t'] + .9; breath(t, .15, 1.4, .04); t += 2.2; continue
    else: per, g = 3.0, .016
    breath(t, per * .3, per * .38, g * 2.2)
    t += per * rng.uniform(.92, 1.08)

# ———— Assembly ————
duck = 1 - .6 * np.clip(uniform_filter1d(maximum_filter1d(voice_act, sec(.3)), sec(.25)), 0, 1)
D = duck[:, None]
mix = hb * .42 * D + hs + fx + br * .9 * D + pa
# Tracking tear: everything chopped + a burst of noise that runs a little over the cut (L-cut)
a, b = sec(TEAR['t']), sec(TEAR['t'] + TEAR['d'] + .2)
gate = uniform_filter1d(np.repeat((rng.random((b - a) // 960 + 1) > .45).astype(float), 960)[:b - a], 48)
mix[a:b] *= gate[:, None]
burst = bp(nz(b - a), 300, 7000) * .12 * np.sin(np.linspace(0, np.pi, b - a)) ** .5 + bp(nz(b - a), 60, 400) * .08
mix[a:b] += np.stack([burst, np.roll(burst, 13)], 1)
# Digital silences (tails included): before the tear and before the last fact
for h in HUSH:
    a, b = sec(h['t']), sec(h['t'] + h['d']); mix[a - sec(.004):a] *= np.linspace(1, 0, sec(.004))[:, None]; mix[a:b] = 0
# First sound after the second silence: every ballast restriking at once, soft
k = sec(.5); t = np.arange(k) / SR
thunk = np.sin(2 * np.pi * 48 * t) * np.exp(-t / .12) + lp(nz(k), 500) * np.exp(-t / .05) * .6 + bp(np.sign(np.sin(2 * np.pi * 100 * t)), 1500, 4000) * np.exp(-t / .08) * .15
put(mix, thunk, HUSH[1]['t'] + HUSH[1]['d'], .3)
# Rewind: the hum and hiss sped up and garbled, motor whine rising, into the first frame's hum (the loop)
a, b = sec(TOFF), min(N, sec(DUR))
n = b - a; t = np.arange(n) / SR
f = np.linspace(400, 2600, n); p = 2 * np.pi * np.cumsum(f) / SR
rw = (bp(nz(n), 1500, 7000) * .5 + np.sin(p) * .2 + np.sin(p * 1.5) * .1) * np.clip(t / .15, 0, 1) * np.clip((DUR - .2 - (TOFF + t)) / .1, 0, 1)
mix[a:b] *= np.clip(1 - t / .12, 0, 1)[:, None]
mix[a:b] += np.stack([rw, np.roll(rw, 23)], 1) * .12
put(mix, clack(), TOFF, .3)
mix = mix[:int(DUR * SR)]
for c in range(2): mix[:, c] = limit(mix[:, c], .95)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
def db(x): return 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-12)
print('mix peak %.3f  rms %.1f dB' % (np.abs(mix).max(), db(mix)))
for name, b_ in [('hum', hb * .42), ('hiss', hs), ('fx', fx), ('breath', br), ('pa', pa)]:
    print('  %-7s %6.1f dB' % (name, db(b_[:int(DUR * SR)])))

"""Narration: the existing recording (Video 6) opened in two places for two real silences, plus a tail.
Writes voice/voice.wav (48 kHz mono) and voice/words.json (word timings moved by the same edit).
Usage: python tools/voice.py <path to Audio_Video_6_Jupiter.mp3>"""
import sys, os, json, subprocess, numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 48000
CUTS = [(32.30, 1.2), (45.70, 0.8)]   # (cut point in the source, seconds of silence inserted)
TAIL = 1.2
def shift(t): return t + sum(d for c, d in CUTS if t >= c)
src = sys.argv[1]
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
y = np.frombuffer(raw, np.float32).astype(np.float64)
parts, a = [], 0
for c, d in CUTS:
    i = int(c * SR); parts += [y[a:i], np.zeros(int(d * SR))]; a = i
parts += [y[a:], np.zeros(int(TAIL * SR))]
out = np.concatenate(parts)
sf.write(os.path.join(HERE, 'voice', 'voice.wav'), out.astype(np.float32), SR)
W = json.load(open(os.path.join(HERE, 'voice', 'words_src.json')))
FIX = {'O': 'Odyssey', '-19': '9'}   # whisper heard "Odyssey 9" as "O -19"
words = [{'w': FIX.get(x['w'], x['w']), 's': round(shift(x['s']), 3), 'e': round(shift(x['e']), 3)} for x in W['words']]
json.dump({'dur': round(len(out) / SR, 3), 'words': words}, open(os.path.join(HERE, 'voice', 'words.json'), 'w'), ensure_ascii=False, indent=0)
print('voice.wav', round(len(out) / SR, 2), 's')

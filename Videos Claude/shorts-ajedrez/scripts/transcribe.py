# python3 scripts/transcribe.py <audio.mp3> <out_words.json>  -> {duration, words:[{w,s,e}]}, Spanish, faster-whisper medium
import json, subprocess, sys
import numpy as np
from faster_whisper import WhisperModel
src, out = sys.argv[1:3]
# decode with ffmpeg (PyAV in this env fails on open())
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-f', 'f32le', '-ac', '1', '-ar', '16000', '-'], capture_output=True, check=True).stdout
audio = np.frombuffer(raw, np.float32)
segs, _ = WhisperModel('medium', device='cpu', compute_type='int8').transcribe(audio, language='es', word_timestamps=True)
words = [{'w': w.word.strip(), 's': round(w.start, 2), 'e': round(w.end, 2)} for s in segs for w in s.words]
json.dump({'duration': round(len(audio) / 16000, 2), 'words': words}, open(out, 'w'), ensure_ascii=False, indent=1)
print(out, len(words), 'words')

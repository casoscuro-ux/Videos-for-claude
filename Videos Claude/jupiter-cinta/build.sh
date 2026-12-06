#!/bin/sh
# LLAVES (cinta) — one command rebuild: sh build.sh   (needs the Lemo-Opuscar library, ffmpeg, and the Video 6 narration)
set -e
LIB=/root/lemo-opuscar
export LIB
HERE=$(cd "$(dirname "$0")" && pwd)
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the library folder"; exit 1; }
PY="$LIB/.venv/bin/python"
sh "$HERE/tools/fonts.sh"                                                   # OFL fonts → fonts/
"$PY" "$HERE/tools/voice.py" "$HERE/../Video 6/Audio_Video_6_Jupiter.mp3"   # narration with two silences → voice/
cd "$LIB"
export LEMO_ANGLE=${LEMO_ANGLE:-swiftshader}                                # no GPU in the cloud container; drop this on a machine with one
node core/render/events.mjs "$HERE" --size 1080x1920
"$PY" "$HERE/mix.py"                                                        # → out/mix.wav
node core/render/video.mjs "$HERE" --fps 30 --workers 4 --size 1080x1920 --out "$HERE/out/video.mp4"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/llaves-cinta.mp4" 30 0
python3 -c "import json;E=json.load(open('$HERE/events.json'));json.dump([{'t0':e['t'],'t1':e['t1'],'text':e['text']} for e in E['ev'] if e['type']=='cap'],open('$HERE/out/cues.json','w'),ensure_ascii=False)"
"$PY" core/render/srt.py "$HERE/out/cues.json" "$HERE/subtitles_es.srt"
node core/render/still.mjs "$HERE" 17.4 --q nosub=1 --size 1080x1920 --prefix p_ --out "$HERE/out"
cp "$HERE/out/p_17.4.jpg" "$HERE/poster.jpg"

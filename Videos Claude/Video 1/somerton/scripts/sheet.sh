#!/usr/bin/env bash
# Render the given frames at 1/3 scale and tile them 3 per row into out/sheet.png
set -e
cd "$(dirname "$0")/.."
npx remotion bundle --out-dir=build --log=error >/dev/null
rm -f out/s_*.png
for f in "$@"; do npx remotion still build Somerton "out/s_$(printf %05d $f).png" --frame="$f" --scale=0.3333 --log=error; done
files=(out/s_*.png); n=${#files[@]}
while (( n % 3 )); do cp "${files[-1]}" "out/s_99999_$n.png"; files+=("out/s_99999_$n.png"); n=$((n+1)); done
inputs=(); for x in "${files[@]}"; do inputs+=(-i "$x"); done
rows=$((n/3)); fc=""
for ((r=0;r<rows;r++)); do fc+="[$((r*3))][$((r*3+1))][$((r*3+2))]hstack=inputs=3[r$r];"; done
for ((r=0;r<rows;r++)); do fc+="[r$r]"; done
if ((rows>1)); then fc+="vstack=inputs=$rows"; else fc="${fc%;}"; fc="${fc%\[r0\]}"; fi
ffmpeg -loglevel error -y "${inputs[@]}" -filter_complex "$fc" out/sheet.png

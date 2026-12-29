#!/bin/bash
# Rigenera le illustrazioni: ./genera.sh [id …]   (serve g++ e Pillow). Senza id le rifà tutte.
cd "$(dirname "$0")"; T=$(mktemp -d); g++ -O3 -march=native -ffast-math -std=c++17 -pthread scene.cpp -o $T/scene || exit 1
mkdir -p ../arte; L="$@"; [ -z "$L" ] && L=$(grep -oP '^(?:// .*)?[gzek]_\w+(?=:\{n:)' ../motore.js)
for id in $L; do $T/scene $T 880 $id && python3 -c "
import sys;from PIL import Image
Image.open('$T/$id.ppm').resize((640,480),Image.LANCZOS).save('../arte/$id.webp',quality=80,method=6)"; rm -f $T/$id.ppm; done; rm -r $T

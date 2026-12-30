#!/bin/sh
# Einmal pro Lauf: Pakete, deutsche KI-Stimmen (Supertonic 3) und Arbeitsordner /home/claude/film fuer den 3D-Stil.
set -e
D=$(cd "$(dirname "$0")" && pwd)
pip install --break-system-packages -q sherpa-onnx==1.13.8 numpy scipy pillow
mkdir -p /home/claude/tts && cd /home/claude/tts
[ -d sherpa-onnx-supertonic-3-tts-int8-2026-05-11 ] || curl -sL https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/sherpa-onnx-supertonic-3-tts-int8-2026-05-11.tar.bz2 | tar xj
mkdir -p /home/claude/film/a && cp "$D"/kino3d/*.* /home/claude/film/ && cp "$D"/kino3d/kulissen/*.js /home/claude/film/
cd /home/claude/film && npm install --silent --no-audit --no-fund

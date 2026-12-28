#!/bin/sh
# Einmal pro Lauf ausfuehren: Pakete und deutsche KI-Stimmen (Supertonic 3) holen.
set -e
pip install --break-system-packages -q sherpa-onnx==1.13.8 cairocffi opencv-python-headless numpy pillow
mkdir -p /home/claude/tts && cd /home/claude/tts
curl -sL https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/sherpa-onnx-supertonic-3-tts-int8-2026-05-11.tar.bz2 | tar xj

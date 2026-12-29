#!/bin/sh
# Instala o que o kit usa em ~/deuclip-venv. ffmpeg, node e playwright já vêm no ambiente.
set -e
[ -x ~/deuclip-venv/bin/python ] || python3 -m venv ~/deuclip-venv
~/deuclip-venv/bin/pip install -q edge-tts numpy soundfile rasterio pillow mgrs mido
[ -f /usr/share/sounds/sf2/FluidR3_GM.sf2 ] || { apt-get update -q; apt-get install -y -q fluidsynth fluid-soundfont-gm; } >/dev/null 2>&1
command -v ffmpeg ffprobe node fluidsynth >/dev/null && echo "pronto: ~/deuclip-venv/bin/python"

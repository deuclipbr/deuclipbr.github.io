#!/bin/sh
# Instala o que o kit usa em ~/deuclip-venv. ffmpeg, node e playwright já vêm no ambiente.
set -e
[ -x ~/deuclip-venv/bin/python ] || python3 -m venv ~/deuclip-venv
~/deuclip-venv/bin/pip install -q edge-tts numpy soundfile rasterio pillow mgrs
command -v ffmpeg ffprobe node >/dev/null && echo "pronto: ~/deuclip-venv/bin/python"

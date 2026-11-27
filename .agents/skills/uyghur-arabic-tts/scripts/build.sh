#!/usr/bin/env bash
set -euo pipefail
echo "[Uyghur-Arabic TTS] Verifying script detection & phonology anchors..."
python3 .agents/skills/uyghur-arabic-tts/scripts/validate.py

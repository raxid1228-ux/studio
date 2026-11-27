#!/usr/bin/env bash
set -euo pipefail
# build.sh — Executes the Uyghur Video Dubbing validation & CLI pipeline
INPUT_VIDEO="${1:-input.mp4}"
OUTPUT_VIDEO="${2:-output_uyghur.mp4}"
VOICE="${3:-Fenrir}"

echo "[Bulaq Dubbing Pipeline] Starting pure Uyghur dubbing for ${INPUT_VIDEO}..."
node .agents/skills/uyghur-video-dubbing/scripts/dub_video.mjs "${INPUT_VIDEO}" "${OUTPUT_VIDEO}" --voice "${VOICE}" --mix dub_only --wav

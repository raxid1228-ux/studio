#!/usr/bin/env bash
set -euo pipefail
echo "[Remotion Studio] Generating programmatic video composition bundle..."
node .agents/skills/remotion-video-production/scripts/convert.js --verify

#!/usr/bin/env bash
set -euo pipefail
echo "[OmniVoice k2-fsa] Verifying zero-shot voice cloning pipeline..."
node .agents/skills/omnivoice-cloning/scripts/convert.js --check

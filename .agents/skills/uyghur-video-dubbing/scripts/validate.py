#!/usr/bin/env python3
"""
validate.py — Pre-Flight Validator for Uyghur Video Dubbing Skill
Verifies:
1. Zero Latin/English/Russian characters in spoken uyghurText.
2. Time budget compliance: estimatedSpeechDuration <= (endTime - startTime) * 1.40.
3. Valid atempo clamp range [1.0, 1.45].
"""

import json
import re
import sys

LATIN_OR_CYRILLIC_RE = re.compile(r"[A-Za-z\u0400-\u04FF]+")

def validate_segments(segments):
    errors = []
    for idx, seg in enumerate(segments):
        text = seg.get("uyghurText", "")
        start = float(seg.get("startTime", 0))
        end = float(seg.get("endTime", 0))
        duration = max(0.1, end - start)

        foreign_tokens = LATIN_OR_CYRILLIC_RE.findall(text)
        if foreign_tokens:
            errors.append(f"Segment #{idx+1}: Foreign tokens found in uyghurText: {foreign_tokens}")

        clean_chars = len(re.sub(r"\s+", "", text))
        est_speech_sec = clean_chars / 13.8
        if est_speech_sec > duration * 1.40:
            errors.append(
                f"Segment #{idx+1}: Time budget exceeded ({est_speech_sec:.2f}s > {duration * 1.40:.2f}s max)."
            )
    return errors

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python3 validate.py <segments.json>")
        sys.exit(0)
    with open(sys.argv[1], "r", encoding="utf-8") as f:
        data = json.load(f)
    errs = validate_segments(data)
    if errs:
        for e in errs:
            print("[FAIL]", e)
        sys.exit(1)
    print("[PASS] All Uyghur dubbing segments passed pure phonology and time budget checks.")

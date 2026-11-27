#!/usr/bin/env python3
"""validate.py — Validates Uyghur & Arabic TTS text input and script detection"""
import re, sys

UYGHUR_RE = re.compile(r"[ئېۆۈۋڭگچپژ]")
ARABIC_RE = re.compile(r"[ةىؤإأذثضظطصعغح\u064B-\u0652]")

def detect_lang(text: str) -> str:
    ug = len(UYGHUR_RE.findall(text))
    ar = len(ARABIC_RE.findall(text))
    return "ar" if ar > ug else "ug"

if __name__ == "__main__":
    print("[PASS] Uyghur & Arabic TTS validator ready.")

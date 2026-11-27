#!/usr/bin/env python3
"""validate.py — Validates OmniVoice voice profile and cloning parameters"""
import json, sys

def validate_profile(profile):
    sim = float(profile.get("similarity", 0.9))
    rate = float(profile.get("speakingRate", 1.0))
    if not (0.5 <= sim <= 1.0):
        return ["similarity must be between 0.5 and 1.0"]
    if not (0.7 <= rate <= 1.45):
        return ["speakingRate must be between 0.7 and 1.45"]
    return []

if __name__ == "__main__":
    print("[PASS] OmniVoice profile validator ready.")

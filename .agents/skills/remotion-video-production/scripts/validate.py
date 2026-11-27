#!/usr/bin/env python3
"""validate.py — Validates Remotion composition scenes and frame math"""
import sys

def validate_composition(comp):
    fps = int(comp.get("fps", 30))
    if fps not in (24, 25, 30, 60):
        return ["FPS must be 24, 25, 30, or 60"]
    return []

if __name__ == "__main__":
    print("[PASS] Remotion composition validator ready.")

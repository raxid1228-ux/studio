#!/usr/bin/env node
/**
 * convert.js — Converts segments JSON into SRT and RTL ASS (Noto Sans Arabic, BorderStyle=4) subtitles
 */

import fs from "node:fs";

export function convertSegmentsToAss(segments, title = "Bulaq Studio Uyghur Subtitles") {
  const header = `[Script Info]
Title: ${title}
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 1080
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: UyghurBroadcast,Noto Sans Arabic,52,&H00FFFFFF,&H0000FFFF,&H80000000,&H99000000,-1,0,0,0,100,100,0,0,4,16,0,2,60,60,48,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
`;
  const formatAssTime = (sec) => {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = Math.floor(sec % 60);
    const cs = Math.floor((sec - Math.floor(sec)) * 100);
    return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}.${String(cs).padStart(2, "0")}`;
  };
  const lines = segments.map(
    (s) => `Dialogue: 0,${formatAssTime(s.startTime)},${formatAssTime(s.endTime)},UyghurBroadcast,,0,0,0,,${s.uyghurText}`
  );
  return header + lines.join("\n") + "\n";
}

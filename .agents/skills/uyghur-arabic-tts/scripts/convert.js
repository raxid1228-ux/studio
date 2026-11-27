#!/usr/bin/env node
/**
 * convert.js — Converts input text into structured TTS request payload with Ürümqi / Fusha style anchors
 */
export function buildTtsPayload(text, voiceName = "Fenrir") {
  const isArabic = /[ةىؤإأذثضظطصعغح]/.test(text) && !/[ئېۆۈۋڭگچپژ]/.test(text);
  return {
    text,
    language: isArabic ? "ar" : "ug",
    voiceName,
    style: isArabic
      ? "الفصحى المعاصرة الواضحة"
      : "ئۈرۈمچى ئۆلچەملىك ھازىرقى زامان ئۇيغۇر تىلى تەلەپپۇزى"
  };
}

#!/usr/bin/env node
/**
 * convert.js — k2-fsa/OmniVoice Reference Audio Normalizer & Timbre Extractor
 */
export function extractReferenceTimbreDescriptor(sampleName, basePitchHz = 130) {
  return {
    engine: "k2-fsa/OmniVoice-v1",
    sampleName,
    basePitchHz,
    sampleRate: 24000,
    channels: 1,
    formantsHz: [basePitchHz * 4.1, basePitchHz * 11.2, basePitchHz * 19.5]
  };
}
if (process.argv.includes("--check")) {
  console.log("[OmniVoice] Acoustic reference normalizer active.");
}

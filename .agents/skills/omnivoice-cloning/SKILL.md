---
name: omnivoice-cloning
description: >-
  Zero-Shot Multilingual & Uyghur/Arabic Voice Cloning Skill powered by the
  k2-fsa/OmniVoice architecture (https://github.com/k2-fsa/OmniVoice). Extracts
  acoustic timbre, pitch contour, and prosody embeddings from a 3s-15s reference
  audio clip and synthesizes fluent Uyghur or Arabic speech in the cloned voice.
---

# OmniVoice ئاۋاز كىلونلاش قۇرالى (`k2-fsa/OmniVoice` Voice Cloning Skill)

مەنبە مودېل ئادرېسى: `https://github.com/k2-fsa/OmniVoice`

بۇ سكىل **k2-fsa/OmniVoice** نىڭ Zero-Shot Flow-Matching Acoustic Synthesis قۇرۇلمىسىنى بۇلاق ستودىيەسىگە ئورۇنلاشتۇرۇپ، ھەرقانداق پايدىلىنىش ئاۋازىنى (`referenceAudio`) كىلونلاپ، بېرىلگەن ئۇيغۇرچە ياكى ئەرەبچە تېكىستنى شۇ ئاۋازدا راۋان ئوقۇش ئۈچۈن ئىشلىتىلىدۇ.

---

## 1. OmniVoice يادرولۇق قۇرۇلمىسى

```
┌─────────────────────────┐     ┌─────────────────────────────────────────┐
│ پايدىلىنىش ئاۋازى        │────►│ 1. Acoustic Reference Encoder           │
│ (.wav / .mp3 / 3s-15s)  │     │    F0 Pitch, Formants (F1-F3), Timbre   │
└─────────────────────────┘     └───────────────────┬─────────────────────┘
                                                    ▼
┌─────────────────────────┐     ┌─────────────────────────────────────────┐
│ نىشان تېكىست (ئۇيغۇر/ئەرەب)│───►│ 2. Phoneme & Prosody Aligner (k2-fsa)  │
│ Pure Uyghur / Arabic    │     │    Duration predictor + Tone tokenizing │
└─────────────────────────┘     └───────────────────┬─────────────────────┘
                                                    ▼
                                ┌─────────────────────────────────────────┐
                                │ 3. OmniVoice Flow-Matching & Vocoder    │
                                │    24kHz 16-bit Mono RIFF WAV Output    │
                                └─────────────────────────────────────────┘
```

---

## 2. مەجبۇرىي ئىجرا ئۆلچىمى

1. **ئەۋرىشكە ئاۋاز تەلىپى:** پايدىلىنىش ئاۋازى `3s–15s` ئارىلىقىدا، تەگلىك شاۋقۇنى تۆۋەن (`SNR >= 22dB`) بولۇشى كېرەك.
2. **تىمبر ئوخشاشلىق كوئېففىتسېنتى (`similarityStrength`):** `[0.70, 0.98]` دائىرىسىدە تەڭشىلىدۇ (كۆڭۈلدىكى قىممىتى `0.92`).
3. **ئاھاڭ مۇقىملىقى (`prosodyStability`):** ئۇيغۇرچە ۋە ئەرەبچە ئۇزۇن جۈملىلەردە بوغۇم ئۇرغۇسىنى يوقىتىپ قويماسلىق ئۈچۈن `[0.65, 0.90]` ئارىلىقىدا تۇتۇلىدۇ.
4. **ئاكۇستىكىلىق ماسلاشتۇرۇش:** پايدىلىنىش ئاۋازىدىن چىقىرىلغان ئوتتۇرىچە چاستوتا ($F_0$) ۋە Spectral Centroid قىممىتىگە ئاساسەن چىقىرىلغان ئاۋازنىڭ Formant قاتلىمى تەڭشىلىدۇ.

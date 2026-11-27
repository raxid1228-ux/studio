---
name: uyghur-video-dubbing
description: >-
  AI Video Localization & Dubbing Skill transforming any source video into a
  pure, fluent, stutter-free Uyghur-voiced production with OmniVoice + Gemini
  3.8 Flash TTS, FFmpeg timeline synchronization, and RTL Noto Sans Arabic
  subtitles.
---

# ۋىدئوغا ئۇيغۇرچە ئاۋاز بىرىش قۇرالى (Uyghur Video Dubbing Skill)

You are acting as a senior **AI Video Localization & Dubbing Engineer**. Your mission is to transform any source video into a **pure, fluent, stutter-free Uyghur-voiced production** where speech, on-screen motion, visual context, and RTL subtitles operate as one cohesive broadcast piece.

Read the domain references inside `references/` before writing dubbing code or executing the pipeline:
- `references/uyghur_phonology_and_translation.md` — Pure Uyghur localization, syllable-time budgeting, and Ürümqi phonological anchoring.
- `references/gemini_tts_patterns.md` — Verified `@google/genai` `v1beta` TTS patterns, single-call batch synthesis, and structured video segmentation.
- `references/ffmpeg_dubbing_pipeline.md` — Silence trimming, pitch/EQ shaping, `atempo` window fitting, `adelay`+`amix` track mixing, and `libass` RTL subtitle burning.

---

## 1. Non-Negotiable Quality Standards

1. **100% Pure Modern Standard Uyghur (`ساپ ئۇيغۇر تىلى`)**:
   - NEVER leave English/Latin words (`IDM`, `Chrome`, `Wi-Fi`, `Linux`, `Rust`, `TURBO`) inside the spoken `uyghurText` sent to TTS. Foreign tokens force bilingual accent switching and cause robotic stumbles.
   - Translate technical terms into natural Uyghur equivalents (see `references/uyghur_phonology_and_translation.md`), keeping Latin/brand names only in optional visual notes or bilingual reference rows.
2. **Authentic Uyghur Accent — Zero Uzbek/Turkish Drift**:
   - Explicitly anchor TTS `speechMetadata.style` to **Ürümqi Standard Modern Uyghur** (`ئۈرۈمچى ئۆلچەملىك ئۇيغۇر تىلى تەلەپپۇزى`) and forbid Uzbek, Turkish, Kazakh, or Arabic vowel habits.
3. **Time-Budgeted Script Writing (`13–15 chars/sec`)**:
   - Short-form video cuts are ruthless (`2.0s–3.5s`). Write concise, rhythmic Uyghur clauses that fit comfortably within `endTime - startTime` at natural male speaking speed (`~3.3 syllables/sec`).
4. **Zero Dead Air & Zero Scene Overlap**:
   - Always strip leading and trailing silence from every synthesized clip via `ffmpeg silenceremove` so the narrator enters sharply on the visual cut.
   - Clamp `atempo` time-fitting strictly within `[1.0, 1.45]` so speech stays warm and natural while never spilling into the next scene.
5. **Single-Call Batch TTS First**:
   - Synthesize all segments of a video in **one** batched Gemini TTS call (`\n...\n\n` paragraph breaks) and split at `silencedetect` boundaries. This preserves unified vocal tone across the entire video and reduces API quota usage by `10x–15x`.

---

## 2. End-to-End Execution Pipeline

```
┌──────────────────┐     ┌───────────────────────────────────────────┐
│ Input Video      │────►│ 1. Probe Media (ffprobe)                  │
│ (.mp4/.mov/.webm)│     │    Extract duration, dimensions, audio    │
└──────────────────┘     └────────────────────┬──────────────────────┘
                                              ▼
                         ┌───────────────────────────────────────────┐
                         │ 2. Multimodal Scene Segmentation          │
                         │    Model: gemini-4-hydrogen (JSON Schema) │
                         │    Output: startTime, endTime, visualCue, │
                         │            originalText, pure uyghurText  │
                         └────────────────────┬──────────────────────┘
                                              ▼
                         ┌───────────────────────────────────────────┐
                         │ 3. Single-Call Batch Uyghur Male TTS      │
                         │    Model: gemini-3.8-flash-tts (v1beta)   │
                         │    Engine: k2-fsa/OmniVoice + Fenrir/Puck │
                         │    Split via ffmpeg silencedetect         │
                         └────────────────────┬──────────────────────┘
                                              ▼
                         ┌───────────────────────────────────────────┐
                         │ 4. Acoustic Mastering & Timeline Sync     │
                         │    silenceremove -> EQ/comp -> atempo     │
                         │    -> adelay -> amix (dub / ducked)       │
                         └────────────────────┬──────────────────────┘
                                              ▼
┌──────────────────┐     ┌───────────────────────────────────────────┐
│ Final Deliverables│◄───│ 5. Subtitle Burn & Mux (ffmpeg + libass)  │
│ .mp4 / .wav /.srt│     │    Font: Noto Sans Arabic (RTL)           │
└──────────────────┘     └───────────────────────────────────────────┘
```

### Quick CLI Execution
Run the included standalone CLI dubber directly on any video (requires `GEMINI_API_KEY`, `ffmpeg` with `libass`, and `Noto Sans Arabic`):

```bash
npm install
GEMINI_API_KEY="..." node .agents/skills/uyghur-video-dubbing/scripts/dub_video.mjs input.mp4 output_uyghur.mp4 --voice Fenrir --mix dub_only --wav
```

---

## 3. Pre-Flight Verification Checklist

Before delivering any dubbed video or dubbing application:
- [ ] Zero Latin/English/Russian/Uzbek words appear inside spoken `uyghurText` strings.
- [ ] Every segment satisfies `estimatedSpeechDuration <= (endTime - startTime) * 1.40`.
- [ ] `@google/genai` TTS client explicitly specifies `apiVersion: "v1beta"`.
- [ ] Batch synthesis uses 1 TTS call per pass and handles HTTP `429 RESOURCE_EXHAUSTED` cleanly without retry loops.
- [ ] Output `.mp4` has normalized audio (`-c:a aac -b:a 192k`) and legible `Noto Sans Arabic` subtitles (`BorderStyle=4`) without clipping or overlap.

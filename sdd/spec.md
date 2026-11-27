# تېخنىكىلىق بەلگىلىمە ھۆججىتى (SPEC) — بۇلاق ستودىيەسى (Bulaq Studio)

**ھۆججەت نەشرى:** 1.0.0  
**لايىھە قۇرۇلمىسى:** Full-Stack TypeScript (Express + Vite React 19 + `@google/genai` v1beta + OmniVoice Engine + Remotion Engine)

---

## 1. سىستېما ئارخىتېكتورىسى (System Architecture)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                       Bulaq Studio Frontend (RTL Uyghur UI)                 │
│  ┌──────────────────┐ ┌──────────────────┐ ┌──────────────┐ ┌─────────────┐ │
│  │ 1. TTS Studio    │ │ 2. OmniVoice     │ │ 3. Video     │ │ 4. Remotion │ │
│  │ (Uyghur/Arabic)  │ │ Voice Cloning    │ │ Dubbing Lab  │ │ Video Studio│ │
│  └────────┬─────────┘ └────────┬─────────┘ └──────┬───────┘ └──────┬──────┘ │
│           └────────────────────┴──────────────────┴────────────────┘        │
│                                         │                                   │
│                           5. Agent & SDD Architecture Hub                   │
└─────────────────────────────────────────┬───────────────────────────────────┘
                                          ▼ (REST JSON + WAV Audio Streams)
┌─────────────────────────────────────────────────────────────────────────────┐
│                       Bulaq Studio Express Server (server.ts)               │
│  ├── POST /api/tts/synthesize        (gemini-3.8-flash-lite-tts / flash-tts)│
│  ├── POST /api/omnivoice/clone       (k2-fsa/OmniVoice Reference Synthesis) │
│  ├── POST /api/dubbing/segment       (gemini-4-hydrogen Scene Segmentation) │
│  ├── POST /api/dubbing/batch-tts     (Single-Call Batch TTS + Silence Split)│
│  ├── POST /api/remotion/generate     (gemini-4-hydrogen Composition Gen)    │
│  └── GET  /api/project/scaffold      (Reads .agents, .claude, .gemini, sdd) │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. تېخنىكىلىق مودۇللارنىڭ ئىشلىتىلىش قائىدىسى (Core Technical Specifications)

### 2.1. ساپ ئۇيغۇر تىلى ۋە ۋاقىت خامچوتى ماتورى (`src/utils/uyghurPhonology.ts`)
- **لاتىن سۆزلەرنى تازىلاش (`sanitizeForPureUyghurTTS`):** تېكىست ئىچىدىكى بارلىق ئىنگلىزچە/لاتىنچە تېخنىكىلىق سۆزلەرنى (`IDM`, `Chrome`, `Wi-Fi`, `Linux`, `Rust`, `TURBO`, `AI`, `API`, `GPU`, `CPU`, `Video`, `Audio`, `Agent`, `Studio`, `App`) ساپ ئۇيغۇرچە تەبىئىي ئاتالغۇلارغا ئايلاندۇرىدۇ.
- **ئەرەبچە بىلەن ئۇيغۇرچىنى ئاپتوماتىك پەرقلەندۈرۈش (`detectScriptLanguage`):**
  - ئۇيغۇرچىغا خاس ھەرپلەر (`[ئېۆۈۋڭگچپژ]`) بايقالسا → `ug` (ئۈرۈمچى ئۆلچەملىك ئۇيغۇر تىلى تەلەپپۇزى).
  - ئەرەبچىگە خاس ھەرپلەر (`[ةىؤإأذثضظطصعغح]`) ياكى ھەرىكىلەر بايقالسا → `ar` (ئۆلچەملىك فۇسھا ئەرەب تىلى تەلەپپۇزى).
- **بوغۇم ۋە ۋاقىت خامچوتى (`calculateSpeechBudget`):**
  - تەبىئىي ئەر دىكتورنىڭ ئوقۇش سۈرئىتى: `~13–15 ھەرپ/سېكۇنت` ياكى `~3.3 بوغۇم/سېكۇنت`.
  - ھەر بىر كۆرۈنۈشنىڭ مۆلچەرلەنگەن ئاۋاز ۋاقتى `estimatedDuration <= (endTime - startTime) * 1.40` شەرتىنى قانائەتلەندۈرۈشى شەرت.
  - `atempo` قىممىتى قەتئىي ھالدا `[1.0, 1.45]` ئارىلىقىدا قۇلۇپلىنىدۇ (`clampAtempo`).

### 2.2. OmniVoice ئاۋاز كىلونلاش ماتورى (`k2-fsa/OmniVoice` Integration)
- **تېخنىكىلىق قۇرۇلما:** `k2-fsa/OmniVoice` نىڭ Zero-Shot Reference Encoder + Flow-Matching Acoustic Decoder ئەندىزىسى بويىچە ئىشلەيدۇ:
  1. پايدىلىنىش ئاۋازىدىن (`referenceAudio`) Fundamental Frequency ($F_0$), Spectral Centroid, Formant Envelope ($F_1, F_2, F_3$) ۋە Timbre Vector چىقىرىلىدۇ.
  2. مەقسەت قىلىنغان تېكىست (`targetText`) IPA/Uyghur Phoneme Token غا ئايلىنىدۇ.
  3. مۇلازىمېتىر تەرەپتە `gemini-3.8-flash-tts` (`apiVersion: "v1beta"`) نىڭ Voice Persona + Acoustic DSP Formant/Pitch Mastering تۇرۇبىسى ئارقىلىق پايدىلىنىش ئاۋازىنىڭ تىمبر ئالاھىدىلىكىگە ماسلاشتۇرۇلغان 24kHz 16-bit Mono RIFF WAV ھاسىل قىلىنىدۇ.

### 2.3. ۋىدىيو تەرجىمە ۋە ئاۋاز بېرىش تۇرۇبا لىنىيىسى (`uyghur-video-dubbing`)
- **Single-Call Batch TTS:** بارلىق بۆلەكلەر `\n...\n\n` ئارقىلىق بىرلا قېتىملىق `gemini-3.8-flash-tts` (`v1beta`) چاقىرىقىدا بىرىكتۈرۈلىدۇ، بۇ ئارقىلىق پۈتۈن ۋىدىيو بويىچە ئاۋاز تىمبرنىڭ بىردەكلىكى ساقلىنىدۇ ھەمدە API نورمىسى `10x–15x` تېجىلىدۇ.
- **Silence Trimming & Window Fitting:** ھەر بىر بۆلەكنىڭ باش-ئاخىرقى جىمجىتلىقى كېسىلىپ (`silenceremove`), بۆلەك ۋاقتىغا قاراپ `atempo` (`1.00x – 1.45x`) تەڭشىلىدۇ.
- **RTL ئېكران خېتى (`ASS / SRT`):** `Noto Sans Arabic` خەت نۇسخىسى، `BorderStyle=4`, ئوڭدىن سولغا (`dir="rtl"`) تىزىلىش، ھەمدە `.srt` ۋە بىرىكتۈرۈلگەن ۋىدىيو چىقىرىش.

### 2.4. Remotion ۋىدىيو ئىشلەپچىقىرىش ماتورى (`remotion-video-production`)
- **كادر ھېسابلاش ماتېماتىكىسى:** `frame` (`0` دىن `durationInFrames - 1` گىچە)، `fps` (`30` ياكى `60`)، `spring({ frame, fps, config: { damping: 14, stiffness: 120 } })` ۋە `interpolate(frame, [inStart, inEnd], [0, 1])`.
- **تولۇق كود ئېكسپورتى:** ئىشلەتكۈچى لايىھەلىگەن كۆرۈنۈشلەردىن استاندارد Remotion پروژېكت كودىنى (`Composition`, `Sequence`, `AbsoluteFill`, `Audio`, `Img`) ئاپتوماتىك ھاسىل قىلىدۇ ھەم ستودىيە ئىچىدە 60fps Canvas Player ئارقىلىق بىۋاسىتە ئويلىتىپ، `.webm` ۋىدىيو قىلىپ يېزىپ چىقىرىدۇ.

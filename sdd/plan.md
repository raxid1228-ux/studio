# ئەمەلگە ئاشۇرۇش پىلانى (Implementation Plan) — بۇلاق ستودىيەسى (Bulaq Studio)

## 1-باسقۇچ: ئورتاق AI Agent ۋە SDD قۇرۇلمىسىنى بەرپا قىلىش
- `.agents/skills/` ئاستىدا تۆت چوڭ يادرولۇق ماھارەت (Skill) فولدېرىنى قۇرۇش:
  1. `uyghur-arabic-tts/` (`SKILL.md`, `scripts/`, `references/`, `assets/`)
  2. `omnivoice-cloning/` (`SKILL.md`, `scripts/`, `references/`, `assets/`)
  3. `uyghur-video-dubbing/` (`SKILL.md`, `scripts/`, `references/`, `assets/`)
  4. `remotion-video-production/` (`SKILL.md`, `scripts/`, `references/`, `assets/`)
- `.claude/`, `.gemini/`, `CLAUDE.md`, `GEMINI.md`, `AGENTS.md`, `.mcp.json` سەپلىمە ھۆججەتلىرىنى يېزىش.
- `sdd/prd.md`, `sdd/spec.md`, `sdd/plan.md`, `sdd/tasks.md` ھۆججەتلىرىنى تولۇقلاش.

## 2-باسقۇچ: يادرولۇق ئۇيغۇر فونوولوگىيەسى، ۋاقىت خامچوتى ۋە ئاۋاز DSP ماتورى
- `src/utils/uyghurPhonology.ts`:
  - ساپ ئۇيغۇر تىلى لۇغىتى ۋە لاتىن سۆزلەرنى تازىلاش فۇنكسىيەسى.
  - ئۇيغۇرچە بىلەن ئەرەبچىنى ئاپتوماتىك پەرقلەندۈرۈش.
  - بوغۇم، ھەرپ سانى، `13–15 chars/sec` خامچوتى ۋە `atempo [1.0, 1.45]` ھېسابلىغۇچ.
  - ASS ۋە SRT خەت ھۆججىتى ھاسىل قىلغۇچ.
  - مەنتىقىلىق بىرلىك سىنىقى (`tests/uyghurPhonology.test.ts`).

## 3-باسقۇچ: مۇلازىمېتىر تەرەپ (`server.ts`) ۋە Gemini v1beta + OmniVoice API
- `@google/genai` (`apiVersion: "v1beta"`) ئارقىلىق ئۇيغۇرچە/ئەرەبچە TTS، OmniVoice ئاۋاز كىلونلاش، كۆپ موداللىق ۋىدىيو تەرجىمىسى ۋە Remotion سېنارىيە ھاسىل قىلىش API لىرى.
- تورسىز ياكى API نورمىسى توشقان ئەھۋالدىمۇ ئۈزۈلۈپ قالماسلىقى ئۈچۈن Formant Vocal Synthesizer WAV ماتورى.
- `/api/project/scaffold` ئارقىلىق بارلىق Agent ۋە SDD ھۆججەتلىرىنى ستودىيە يۈزىگە تەمىنلەش.

## 4-باسقۇچ: بۇلاق ستودىيەسى (Bulaq Studio) كۆرۈنمە يۈزى
- 1440px كەڭلىكتىكى يۇقىرى دەرىجىلىك قېنىق ستودىيە لايىھەسى (`RTL`, `Noto Sans Arabic`, `JetBrains Mono`).
- 5 يادرولۇق بۆلەك:
  1. **ئاۋاز ھاسىل قىلىش (TTS Studio)**
  2. **ئاۋاز كىلونلاش (OmniVoice Cloning)**
  3. **ۋىدىيو تەرجىمە ۋە دۇبلىياژ (Uyghur Video Dubbing Pipeline)**
  4. **Remotion ۋىدىيو ئىشلەپچىقىرىش (Remotion Studio)**
  5. **Agent قۇرۇلمىسى ۋە SDD ھۆججەتلىرى (Agent & SDD Hub)**

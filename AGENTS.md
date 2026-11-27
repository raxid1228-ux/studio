# AGENTS.md — بۇلاق ستودىيەسى (Bulaq Studio) كۆپ خىل AI Agent لار ئورتاق ئۆلچىمى

بۇ ھۆججەت **Claude Code**, **Gemini CLI**, **Cursor**, **Windsurf** ۋە **Bulaq Studio Agent Orchestrator** قاتارلىق بارلىق AI ئەسۋابلىرى ئورتاق ئوقۇيدىغان يادرولۇق قائىدە ۋە قۇرۇلما كۆرسەتمىسىدۇر.

---

## 1. پروژېكت قۇرۇلما قېلىپى (Project Architecture Standard)

```
my-project/                          ← ئانا فولدېر (يىلتىز)
├── .agents/                         ← ئورتاق Agent فولدېرى
│   └── skills/
│       ├── uyghur-arabic-tts/       ← 1-ئىقتىدار: ئۇيغۇرچە/ئەرەبچە ئاۋاز ھاسىل قىلىش سكىلى
│       ├── omnivoice-cloning/       ← 2-ئىقتىدار: k2-fsa/OmniVoice ئاۋاز كىلونلاش سكىلى
│       ├── uyghur-video-dubbing/    ← 3-ئىقتىدار: ۋىدىيو تەرجىمە قىلىش ۋە ئاۋاز بېرىش سكىلى
│       └── remotion-video-production/ ← 4-ئىقتىدار: Remotion ۋىدىيو ئىشلەپچىقىرىش سكىلى
├── .claude/                         ← Claude Code سەپلىمىسى (settings.json, agents/, commands/, skills/)
├── .gemini/                         ← Gemini CLI سەپلىمىسى (settings.json)
├── CLAUDE.md                        ← Claude Code پروژېكت كۆرسەتمىسى
├── GEMINI.md                        ← Gemini CLI پروژېكت كۆرسەتمىسى
├── AGENTS.md                        ← كۆپ خىل AI ئەسۋابلىرى ئورتاق ئۆلچىمى
├── .mcp.json                        ← MCP serverلار سەپلىمىسى
├── sdd/                             ← Spec-Driven Development ھۆججەتلىرى (prd.md, spec.md, plan.md, tasks.md)
├── src/                             ← مەنبە كود
├── assets/                          ← پروژېكت رەسىم، خەت نۇسخىسى ۋە ئۈلگە مەنبەلىرى
└── tests/                           ← بىرلىك سىناق ھۆججەتلىرى (node:test)
```

---

## 2. مەجبۇرىي سۈپەت ئۆلچەملىرى (Non-Negotiable Invariants)

1. **100% ساپ ئۇيغۇر تىلى (`ساپ ئۇيغۇر تىلى`):**
   - TTS ياكى OmniVoice قا ئەۋەتىلىدىغان `uyghurText` ئىچىدە ھەرگىز ئىنگلىزچە/لاتىنچە سۆزلەر (`IDM`, `Chrome`, `Wi-Fi`, `Linux`, `Rust`, `TURBO`, `AI`, `GPU`) قالماسلىقى شەرت.
   - بارلىق تېخنىكىلىق ئاتالغۇلار `.agents/skills/uyghur-video-dubbing/references/uyghur_phonology_and_translation.md` غا ئاساسەن تەبىئىي ئۇيغۇرچىغا ئۆرۈلۈشى كېرەك.
2. **ئۈرۈمچى ئۆلچەملىك تەلەپپۇزى (`Ürümqi Standard Modern Uyghur`):**
   - ئۇيغۇرچە تاۋۇش چىقارغاندا ئۆزبېكچە، تۈركچە ياكى قازاقچە سوزۇق تاۋۇش ئادەتلىرى قەتئىي چەكلىنىدۇ.
   - ئەرەبچە تېكىست بايقالغاندا ئۆلچەملىك فۇسھا ئەرەب تىلى (`الفصحى المعاصرة`) تەلەپپۇزى ئىشلىتىلىدۇ.
3. **ۋاقىت خامچوتى (`13–15 ھەرپ/سېكۇنت`):**
   - ھەر بىر كۆرۈنۈشنىڭ ئۇيغۇرچە تەرجىمىسى `estimatedSpeechDuration <= (endTime - startTime) * 1.40` دائىرىسىدە بولۇشى شەرت.
   - `atempo` قىممىتى `[1.0, 1.45]` ئارىلىقىدا چەكلىنىدۇ.
4. **مۇلازىمېتىر تەرەپ API بىخەتەرلىكى:**
   - `GEMINI_API_KEY` ۋە `@google/genai` پەقەت مۇلازىمېتىر (`server.ts`) تەرەپتىلا ئىشلىتىلىدۇ (`apiVersion: "v1beta"`). تور كۆرگۈچ تەرەپتە ھەرگىز ئاشكارىلانمايدۇ.

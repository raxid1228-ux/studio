# CLAUDE.md — Claude Code ئۈچۈن بۇلاق ستودىيەسى پروژېكت كۆرسەتمىسى

بۇ ھۆججەت Claude Code نىڭ **بۇلاق ستودىيەسى (Bulaq Studio)** پروژېكتىدا كود يېزىش، سكىل ئىجرا قىلىش ۋە ۋىدىيو/ئاۋاز بىر تەرەپ قىلىش قائىدىلىرىنى بەلگىلەيدۇ.

## 1. تېز ئىجرا قىلىنىدىغان بۇيرۇقلار (Commands)
- **تولۇق ستودىيەنى قوزغىتىش:** `npm run dev` (`tsx server.ts` — 3000-پورتتا ئىشلەيدۇ)
- **بىرلىك سىناقلىرىنى ئىجرا قىلىش:** `npx --yes tsx --test tests/uyghurPhonology.test.ts`
- **تىپ تەكشۈرۈش (Lint):** `npm run lint`
- **ئىشلەپچىقىرىش نۇسخىسىنى قۇراشتۇرۇش:** `npm run build`
- **CLI ئارقىلىق ۋىدىيو دۇبلىياژ قىلىش:**
  ```bash
  node .agents/skills/uyghur-video-dubbing/scripts/dub_video.mjs input.mp4 output_uyghur.mp4 --voice Fenrir --mix dub_only --wav
  ```

## 2. Subagent ۋە Slash بۇيرۇقلىرى (`.claude/`)
- `.claude/agents/uyghur-dubbing-engineer.md`: ۋىدىيو تەرجىمە، ساپ ئۇيغۇرچە تەكشۈرۈش ۋە FFmpeg + OmniVoice دۇبلىياژ مۇتەخەسسىسى.
- `.claude/agents/media-director.md`: Remotion ۋىدىيو قۇراشتۇرۇش ۋە ئاۋاز كىلونلاش باشقۇرغۇچىسى.
- `/dub-video`: ۋىدىيونى 5 باسقۇچلۇق ئۇيغۇرچە دۇبلىياژ تۇرۇبا لىنىيىسىدىن ئۆتكۈزۈش.
- `/clone-voice`: `k2-fsa/OmniVoice` ئارقىلىق ئاۋاز ئەۋرىشكىسىنى كىلونلاش.
- `/render-remotion`: Remotion كومپونېنتىدىن ۋىدىيو چىقىرىش.

## 3. كود يېزىش تەلىپى
- ھەرقانداق ئۆزگەرتىشتىن بۇرۇن `sdd/prd.md` ۋە `sdd/spec.md` نى تەكشۈرۈڭ.
- ئاۋاز ۋە دۇبلىياژ كودى يېزىشتىن بۇرۇن `.agents/skills/` ئىچىدىكى مۇناسىۋەتلىك `SKILL.md` ۋە `references/*.md` ھۆججەتلىرىنى چوقۇم ئوقۇڭ.

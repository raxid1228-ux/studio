---
description: Run the 5-stage Uyghur Video Dubbing Pipeline on an input video with pure Uyghur phonology verification and OmniVoice synthesis.
---

تۆۋەندىكى 5 باسقۇچلۇق ئۇيغۇرچە ۋىدىيو دۇبلىياژ تۇرۇبا لىنىيىسىنى ئىجرا قىلىڭ:
1. `.agents/skills/uyghur-video-dubbing/SKILL.md` نى ئوقۇڭ.
2. مەنبە ۋىدىيونى بۆلەكلەرگە ئايرىپ، بارلىق چەتئەلچە/لاتىنچە ئاتالغۇلارنى `100% ساپ ئۇيغۇر تىلى` غا ئۆرۈڭ.
3. `.agents/skills/uyghur-video-dubbing/scripts/validate.py` ئارقىلىق ۋاقىت خامچوتى (`13–15 chars/sec`) ۋە لاتىن ھەرپ چەكلىمىسىنى تەكشۈرۈڭ.
4. `.agents/skills/uyghur-video-dubbing/scripts/dub_video.mjs` ئارقىلىق Single-Call Batch TTS / OmniVoice ئاۋازىنى بىرىكتۈرۈپ، RTL `Noto Sans Arabic` خېتى بىلەن `.mp4`, `.wav`, `.srt` چىقىرىڭ.

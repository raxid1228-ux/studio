---
name: uyghur-arabic-tts
description: >-
  Native Uyghur & Arabic Text-to-Speech Synthesis Skill. Automatically detects
  Uyghur vs. Arabic script, sanitizes foreign Latin terms into pure Modern
  Standard Uyghur, anchors pronunciation to Ürümqi Standard Uyghur or Modern
  Standard Arabic (Fusha), and synthesizes broadcast-grade 24kHz WAV speech.
---

# ئۇيغۇرچە ۋە ئەرەبچە ئۆلچەملىك ئاۋاز ھاسىل قىلىش سكىلى (`uyghur-arabic-tts`)

بۇ سكىل كىرگۈزۈلگەن تېكىستنى ئاپتوماتىك تەكشۈرۈپ:
1. ئەگەر تېكىست **ئۇيغۇرچە** بولسا — چەتئەلچە/لاتىنچە ئاتالغۇلارنى ساپ ئۇيغۇرچىغا ئايلاندۇرۇپ، **ئۈرۈمچى ئۆلچەملىك ھازىرقى زامان ئۇيغۇر تىلى تەلەپپۇزىدا** راۋان ئاۋازغا ئايلاندۇرىدۇ.
2. ئەگەر تېكىست **ئەرەبچە** بولسا — ئەرەب تىلىنىڭ تاشقىل (ھەرىكە) ۋە تاجۋىد/فۇسھا قائىدىسى بويىچە **ئۆلچەملىك راۋان ئەرەبچە ئاۋازغا (`الفصحى المعاصرة`)** ئايلاندۇرىدۇ.

---

## 1. تىل پەرقلەندۈرۈش مەنتىقىسى (Script & Language Detection)

- **ئۇيغۇرچىغا خاس ھەرپلەر:** `ئ، ې، ۆ، ۈ، ۋ، ڭ، گ، چ، پ، ژ` — بۇ ھەرپلەر بايقالغان ھامان تىل `ug` (ئۇيغۇرچە) دەپ بېكىتىلىدۇ.
- **ئەرەبچىگە خاس ھەرپلەر ۋە ھەرىكىلەر:** `ة، ى، ؤ، إ، أ، ذ، ث، ض، ظ، ط، ص، ع، غ، ح` ھەمدە فەتھە، كەسرە، زەممە، سۇكۇن، شەددە (`[\u064B-\u0652]`) بايقالسا تىل `ar` (ئەرەبچە) دەپ بېكىتىلىدۇ.

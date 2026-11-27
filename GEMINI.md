# GEMINI.md — Gemini CLI ئۈچۈن بۇلاق ستودىيەسى پروژېكت كۆرسەتمىسى

بۇ ھۆججەت **Gemini CLI** نىڭ بۇلاق ستودىيەسى (Bulaq Studio) مۇھىتىدا `@google/genai` مودېللىرى، `OmniVoice` ئاۋاز كىلونلاش ۋە `Remotion` ۋىدىيو ئىشلەپچىقىرىش سكىللىرى بىلەن ماسلىشىپ ئىشلەش ئۆلچىمىنى بەلگىلەيدۇ.

## 1. مودېل تاللاش ئۆلچىمى (`@google/genai` >= 3.6.1)
- **كۆرۈنۈش بۆلەكلىرىگە ئايرىش ۋە ساپ ئۇيغۇرچە تەرجىمە:** `gemini-4-hydrogen` (`responseMimeType: "application/json"`, `responseSchema` بىلەن).
- **بىر قېتىمدا تۈركۈملەپ ئاۋاز بىرىكتۈرۈش (Batch TTS & Voice Design):** `gemini-3.8-flash-tts` (`apiVersion: "v1beta"`, `speechMetadata.style` ئۈرۈمچى ئۆلچەملىك تەلەپپۇزىغا باغلانغان).
- **يۇقىرى سۈرئەتلىك ئۆلچەملىك TTS (ئۇيغۇرچە / ئەرەبچە):** `gemini-3.8-flash-lite-tts`.
- **ئاۋازنى تېكىستكە ئايلاندۇرۇش (ASR):** `gemini-3.5-transcribe`.

## 2. مەجبۇرىي تەكشۈرۈش تىزىملىكى
1. `uyghurText` ئىچىدە لاتىنچە/ئىنگلىزچە/رۇسچە/ئۆزبېكچە سۆز يوقلۇقىنى `.agents/skills/uyghur-video-dubbing/scripts/validate.py` ياكى `src/utils/uyghurPhonology.ts` ئارقىلىق جەزملەشتۈرۈش.
2. ھەر بىر بۆلەكنىڭ `estimatedSpeechDuration <= (endTime - startTime) * 1.40` شەرتىگە چۈشۈشىنى تەكشۈرۈش.
3. `@google/genai` چاقىرىقلىرىدا `'User-Agent': 'aistudio-build'` ۋە `apiVersion: 'v1beta'` نى ئىشلىتىش.

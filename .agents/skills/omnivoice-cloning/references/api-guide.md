# OmniVoice API قوللانمىسى (`api-guide.md`)

مەنبە: `https://github.com/k2-fsa/OmniVoice`

## 1. `/api/omnivoice/clone` ئېغىزى
مۇلازىمېتىر تەرەپتە پايدىلىنىش ئاۋازىنىڭ ئاكۇستىكىلىق ئالاھىدىلىكىنى قوبۇل قىلىپ، نىشان تېكىستنى كىلونلانغان ئاۋازدا بىرىكتۈرۈپ قايتۇرىدۇ:

```json
{
  "targetText": "بۇلاق ستودىيەسىنىڭ ئومنى ئاۋاز كىلونلاش سىستېمىسى ئارقىلىق ھاسىل قىلىنغان ساپ ئۇيغۇرچە ئاۋاز.",
  "language": "ug",
  "voiceProfile": {
    "id": "erkin-urumqi",
    "name": "ئەركىن — ئۈرۈمچى باش دىكتورى",
    "basePitchHz": 128,
    "formantShift": 0.96,
    "similarity": 0.94,
    "stability": 0.85,
    "speakingRate": 1.0
  }
}
```

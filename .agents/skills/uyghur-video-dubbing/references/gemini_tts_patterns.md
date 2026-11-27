# `@google/genai` `v1beta` TTS ۋە Single-Call Batch قېلىپى (`gemini_tts_patterns.md`)

## 1. `v1beta` مۇلازىمېتىر تەرەپ قوزغىتىش
بارلىق Gemini TTS ۋە كۆرۈنۈش ئانالىز چاقىرىقلىرى مۇلازىمېتىر تەرەپتە تۆۋەندىكىدەك قوزغىتىلىدۇ:

```ts
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: "v1beta",
  httpOptions: {
    headers: { "User-Agent": "aistudio-build" }
  }
});
```

## 2. Single-Call Batch Uyghur TTS (`gemini-3.8-flash-tts`)
پۈتۈن ۋىدىيونىڭ بارلىق بۆلەكلىرىنى `\n...\n\n` ئارقىلىق بىرلەشتۈرۈپ بىرلا قېتىمدا ئەۋەتىمىز:

```ts
const batchedScript = segments
  .map((s) => s.uyghurText.trim())
  .join("\n...\n\n");

const response = await ai.models.generateContent({
  model: "gemini-3.8-flash-tts",
  contents: [
    {
      role: "user",
      parts: [
        {
          text: batchedScript,
          speechMetadata: {
            style: "ئۈرۈمچى ئۆلچەملىك ئۇيغۇر تىلى تەلەپپۇزى، ئېغىر-بېسىق ۋە راۋان ھۆججەتلىك فىلىم دىكتورى"
          }
        }
      ]
    }
  ],
  config: {
    responseModalities: ["AUDIO"],
    speechConfig: {
      voiceConfig: {
        prebuiltVoiceConfig: { voiceName: "Fenrir" } // Fenrir | Charon | Puck | Kore
      }
    }
  }
});
```

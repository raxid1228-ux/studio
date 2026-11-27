---
name: remotion-video-production
description: >-
  Programmatic Video Production Skill powered by Remotion
  (https://github.com/remotion-dev/remotion). Builds frame-accurate React video
  compositions using useCurrentFrame, useVideoConfig, spring, interpolate,
  Sequence, AbsoluteFill, RTL Noto Sans Arabic typography, and synced audio.
---

# Remotion ۋىدىيو ئىشلەپچىقىرىش قۇرالى (`remotion-dev/remotion` Skill)

مەنبە ئادرېسى: `https://github.com/remotion-dev/remotion`

بۇ سكىل **Remotion** نىڭ يادرولۇق كادر ئاساسىدىكى پروگراممىلىق ۋىدىيو ئىشلەپچىقىرىش ئۆلچىمىنى بۇلاق ستودىيەسىگە ئورۇنلاشتۇرۇپ، خەۋەر، پەن-تېخنىكا چۈشەندۈرۈشى، مائارىپ دەرسلىكى، ھۆججەتلىك فىلىم ۋە قىسقا ۋىدىيولارنى كود ئارقىلىق يۇقىرى سۈپەتتە ئىشلەپچىقىرىدۇ.

---

## 1. Remotion يادرولۇق قانۇنىيەتلىرى (Non-Negotiable Remotion Rules)

1. **بارلىق ھەرىكەتلەر `useCurrentFrame()` بىلەن باشقۇرۇلىدۇ:**
   - ھەرگىز CSS `@keyframes`, `transition-*` ياكى `setTimeout` ئىشلەتمەڭ — ئۇلار كادر بويىچە رېندېر قىلغاندا ماسلاشماي قالىدۇ.
   - بارلىق ئورۇن، چوڭ-كىچىكلىك ۋە سۈزۈكلۈك قىممەتلىرى `spring({ frame, fps, config })` ياكى `interpolate(frame, [start, end], [from, to], { extrapolateRight: "clamp" })` ئارقىلىق ھېسابلىنىشى شەرت.
2. **كۆرۈنۈشلەرنى `<Sequence>` ئارقىلىق بۆلۈش:**
   - ھەر بىر كۆرۈنۈش `<Sequence from={startFrame} durationInFrames={sceneFrames}>` ئىچىدە جايلىشىدۇ، بۇ چاغدا ئىچكى كومپونېنتنىڭ `useCurrentFrame()` قىممىتى `0` دىن باشلىنىدۇ.
3. **RTL ئۇيغۇرچە ۋە ئەرەبچە تىپوگرافىيە:**
   - `<AbsoluteFill style={{ direction: "rtl", fontFamily: "'Noto Sans Arabic', sans-serif" }}>` ئارقىلىق تېكىستلەرنىڭ توغرا ئۇلىنىشىغا كاپالەتلىك قىلىنىدۇ.
4. **ئاۋاز ۋە كۆرۈنۈش ماسلىشىشى:**
   - `OmniVoice` ياكى `Gemini 3.8 Flash TTS` دا ھاسىل قىلىنغان `.wav` ئاۋاز يولى `<Audio src={staticFile(audioTrack)} />` ئارقىلىق كۆرۈنۈشنىڭ `from` كادرىغا دەل باغلىنىدۇ.

---

## 2. ئۆلچەملىك كود قېلىپى (`Composition` & `Sequence`)

```tsx
import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export const BulaqBroadcastComposition: React.FC<{ scenes: SceneItem[] }> = ({ scenes }) => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: '#020617', direction: 'rtl', fontFamily: "'Noto Sans Arabic', sans-serif" }}>
      {scenes.map((scene) => (
        <Sequence key={scene.id} from={scene.startFrame} durationInFrames={scene.durationInFrames}>
          <SceneView scene={scene} fps={fps} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
```

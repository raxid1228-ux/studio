# FFmpeg ئاۋاز بىر تەرەپ قىلىش، `atempo` ماسلاشتۇرۇش ۋە RTL خەت بېسىش (`ffmpeg_dubbing_pipeline.md`)

## 1. جىمجىتلىقنى كېسىش ۋە ئاكۇستىكىلىق پىششىقلاش (`silenceremove` + `EQ/comp`)
ھەر بىر بۆلەك ئاۋازىنىڭ باش-ئاخىرقى بوشلۇقىنى تازىلاپ، دىكتور ئاۋازىنى قېلىنلاشتۇرۇش:

```bash
ffmpeg -y -i raw_segment.wav -af \
  "silenceremove=start_periods=1:start_duration=0.02:start_threshold=-42dB,areverse,silenceremove=start_periods=1:start_duration=0.04:start_threshold=-42dB,areverse,highpass=f=75,equalizer=f=180:width_type=o:width=1.2:g=2.5,acompressor=threshold=-18dB:ratio=3:attack=15:release=180,loudnorm=I=-16:TP=-1.5:LRA=11" \
  cleaned_segment.wav
```

## 2. `atempo [1.0, 1.45]` ۋاقىت كۆزنىكىگە سىغدۇرۇش
ئەگەر تازىلانغان ئاۋاز ئۇزۇنلۇقى $d_{\text{clip}}$ كۆرۈنۈش ۋاقتى $w = \text{endTime} - \text{startTime}$ دىن ئېشىپ كەتسە:
$$\text{ratio} = \min\left(1.45, \max\left(1.0, \frac{d_{\text{clip}}}{w - 0.08}\right)\right)$$

```bash
ffmpeg -y -i cleaned_segment.wav -filter:a "atempo=${ratio}" fitted_segment.wav
```

## 3. `adelay` + `amix` ئارقىلىق پۈتۈن ئاۋاز يولىنى قۇراشتۇرۇش
ھەر بىر بۆلەكنىڭ `startTime` (مىللىسېكۇنت $ms = \lfloor \text{startTime} \times 1000 \rfloor$) نۇقتىسىغا دەل جايلاشتۇرۇش:

```bash
# [0:a] [1:a] ... adelay=${ms}|${ms} -> amix=inputs=N:normalize=0
```

## 4. `libass` ئارقىلىق RTL `Noto Sans Arabic` ئېكران خېتىنى بېسىش
`BorderStyle=4` (قارا سۈزۈك تەگلىك قۇتىسى) بىلەن ئوڭدىن سولغا ئوقۇلىدىغان ئۇيغۇرچە خەت نۇسخىسى:

```bash
ffmpeg -y -i input.mp4 -i dubbed_master.wav \
  -vf "ass=subtitles_ug.ass" \
  -map 0:v:0 -map 1:a:0 \
  -c:v libx264 -preset fast -crf 20 \
  -c:a aac -b:a 192k \
  output_uyghur.mp4
```

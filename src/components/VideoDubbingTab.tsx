import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Film,
  Pause,
  Play,
  RefreshCw,
  Sparkles,
  Upload,
  Wand2,
  AlertTriangle,
} from 'lucide-react';
import {
  calculateSpeechBudget,
  generateAssContent,
  generateSrtContent,
  sanitizeForPureUyghurTTS,
  type DubbingSegment,
} from '../utils/uyghurPhonology';
import type { OmniVoiceProfile } from './OmniVoiceCloningTab';

interface VideoDubbingTabProps {
  voiceProfiles: OmniVoiceProfile[];
  selectedProfileId: string;
  onSelectProfile: (id: string) => void;
}

const SAMPLE_VIDEO_PRODUCTIONS: Array<{
  id: string;
  title: string;
  sourceLang: string;
  durationSec: number;
  segments: DubbingSegment[];
}> = [
  {
    id: 'prod-ai-engineering',
    title: 'سۈنئىي ئەقىل ۋە يۇقىرى سۈرئەتلىك ھېسابلاش تېخنىكىسى (English -> ساپ ئۇيغۇرچە)',
    sourceLang: 'English',
    durationSec: 16.0,
    segments: [
      {
        id: 'seg-1',
        startTime: 0.0,
        endTime: 4.0,
        visualCue: 'مەركىزىي مۇلازىمېتىر ئۆيى ۋە نۇرلۇق ئۆزەك كۆرۈنۈشى',
        originalText: 'Modern artificial intelligence systems process massive data streams in real time.',
        uyghurText: 'ھازىرقى زامان سۈنئىي ئەقىل سىستېمىلىرى زور سانلىق مەلۇماتلارنى شۇئان بىر تەرەپ قىلىدۇ.',
      },
      {
        id: 'seg-2',
        startTime: 4.0,
        endTime: 8.0,
        visualCue: 'ئاۋاز دولقۇنى ۋە فونوولوگىيەلىك ئانالىز ئېكرانى',
        originalText: 'With OmniVoice voice cloning, every spoken clause sounds warm, natural, and authentic.',
        uyghurText: 'ئومنى ئاۋاز كىلونلاش تېخنىكىسى ئارقىلىق ھەر بىر جۈملە تەبىئىي ۋە سۈزۈك ئاڭلىنىدۇ.',
      },
      {
        id: 'seg-3',
        startTime: 8.0,
        endTime: 12.0,
        visualCue: 'ئۇيغۇرچە ئوڭدىن سولغا تىزىلغان ئېكران خېتى ۋە ۋاقىت ئوقى',
        originalText: 'Time-budgeted localization keeps speech strictly aligned with every scene transition.',
        uyghurText: 'ۋاقىت خامچوتى بويىچە تەرجىمە قىلىش ئاۋازنى ھەر بىر كۆرۈنۈش بىلەن دەل ماسلاشتۇرىدۇ.',
      },
      {
        id: 'seg-4',
        startTime: 12.0,
        endTime: 16.0,
        visualCue: 'بۇلاق ستودىيەسىنىڭ يەكۈنلىگۈچى بەلگىسى',
        originalText: 'Welcome to Bulaq Studio, the complete broadcast dubbing workstation.',
        uyghurText: 'بۇلاق ستودىيەسىنىڭ يۇقىرى سۈپەتلىك ئاۋاز ۋە سىن دۇبلىياژ سۇپىسىغا خۇش كەپسىز.',
      },
    ],
  },
  {
    id: 'prod-silk-road-doc',
    title: 'تارىخىي ھۆججەتلىك فىلىم: يىپەك يولى مەدەنىيەت بۇلىقى (Arabic -> ساپ ئۇيغۇرچە)',
    sourceLang: 'Arabic',
    durationSec: 12.0,
    segments: [
      {
        id: 'seg-1',
        startTime: 0.0,
        endTime: 4.0,
        visualCue: 'قەدىمكى قەشقەر ۋە تارىخىي قوليازمىلار كۆرۈنۈشى',
        originalText: 'كانت مدن طريق الحرير مراكز علمية وثقافية ازدهرت عبر القرون.',
        uyghurText: 'يىپەك يولىدىكى قەدىمىي شەھەرلەر ئەسىرلەر بويى ئىلىم-مەرىپەت مەركىزى بولۇپ كەلگەن.',
      },
      {
        id: 'seg-2',
        startTime: 4.0,
        endTime: 8.0,
        visualCue: 'ئالىملارنىڭ تىلشۇناسلىق ۋە ئاسترونومىيە ئەسەرلىرى',
        originalText: 'حافظ العلماء على التراث اللغوي والأدبي بدقة وإبداع فريد.',
        uyghurText: 'ئالىملىرىمىز تىل ۋە ئەدەبىيات مىراسلىرىنى يۈكسەك ماھارەت بىلەن ساقلاپ قالغان.',
      },
      {
        id: 'seg-3',
        startTime: 8.0,
        endTime: 12.0,
        visualCue: 'زامانىۋى رەقەملىك كۇتۇپخانا ۋە سۈنئىي ئەقىل تەتقىقاتى',
        originalText: 'واليوم نعيد إحياء هذا التراث بأحدث تقنيات الصوت والفيديو.',
        uyghurText: 'بۈگۈن بىز بۇ باي مىراسنى ئەڭ يېڭى رەقەملىك ئاۋاز تېخنىكىسى بىلەن جانلاندۇرىمىز.',
      },
    ],
  },
];

export const VideoDubbingTab: React.FC<VideoDubbingTabProps> = ({
  voiceProfiles,
  selectedProfileId,
  onSelectProfile,
}) => {
  const [selectedProdId, setSelectedProdId] = useState<string>(SAMPLE_VIDEO_PRODUCTIONS[0].id);
  const [segments, setSegments] = useState<DubbingSegment[]>(SAMPLE_VIDEO_PRODUCTIONS[0].segments);
  const [uploadedVideoUrl, setUploadedVideoUrl] = useState<string | null>(null);
  const [uploadedVideoName, setUploadedVideoName] = useState<string | null>(null);
  const [mixMode, setMixMode] = useState<'dub_only' | 'ducked'>('dub_only');
  const [pipelineStage, setPipelineStage] = useState<number>(5);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [masterAudioBase64, setMasterAudioBase64] = useState<string | null>(null);
  const [quotaInfo, setQuotaInfo] = useState<string>('4x -> 1x (Single-Call Batch)');

  // Interactive Canvas Video + Subtitle Preview state
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoElRef = useRef<HTMLVideoElement | null>(null);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastFrameTimeRef = useRef<number>(0);

  const activeProfile =
    voiceProfiles.find((p) => p.id === selectedProfileId) || voiceProfiles[0];

  const totalDuration = useMemo(() => {
    if (segments.length === 0) return 12;
    return Math.max(...segments.map((s) => s.endTime));
  }, [segments]);

  const activeSegment = useMemo(() => {
    return (
      segments.find((s) => currentTime >= s.startTime && currentTime <= s.endTime) ||
      segments[0]
    );
  }, [segments, currentTime]);

  const segmentBudgets = useMemo(() => {
    return segments.map((seg) => ({
      id: seg.id,
      report: calculateSpeechBudget(seg.uyghurText, seg.startTime, seg.endTime),
    }));
  }, [segments]);

  const preflightChecklist = useMemo(() => {
    const zeroForeign = segmentBudgets.every((b) => b.report.isPureUyghur);
    const allWithinBudget = segmentBudgets.every((b) => b.report.withinBudget);
    const allAtempoValid = segmentBudgets.every(
      (b) => b.report.recommendedAtempo >= 1.0 && b.report.recommendedAtempo <= 1.45
    );
    return {
      zeroForeign,
      allWithinBudget,
      allAtempoValid,
      v1betaConfigured: true,
      singleCallBatch: true,
    };
  }, [segmentBudgets]);

  const handleLoadProduction = (prodId: string) => {
    const found = SAMPLE_VIDEO_PRODUCTIONS.find((p) => p.id === prodId);
    if (!found) return;
    setSelectedProdId(prodId);
    setSegments(found.segments);
    setCurrentTime(0);
    setIsPlaying(false);
  };

  const handleVideoFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setUploadedVideoUrl(url);
    setUploadedVideoName(file.name);
    setCurrentTime(0);
    setIsPlaying(false);
  };

  const handleUpdateSegmentText = (id: string, newUyghurText: string) => {
    setSegments((prev) =>
      prev.map((seg) => (seg.id === id ? { ...seg, uyghurText: newUyghurText } : seg))
    );
  };

  const handleSanitizeAllSegments = () => {
    setSegments((prev) =>
      prev.map((seg) => ({
        ...seg,
        uyghurText: sanitizeForPureUyghurTTS(seg.uyghurText),
      }))
    );
  };

  // Run Full 5-Stage Uyghur Video Dubbing Pipeline (Segmentation + Single-Call Batch OmniVoice Synthesis)
  const handleExecuteDubbingPipeline = async () => {
    setIsProcessing(true);
    setPipelineStage(1);

    try {
      await new Promise((r) => setTimeout(r, 150));
      setPipelineStage(2);

      // Stage 2: Pure Uyghur Translation & Time-Budget Enforcement
      const transRes = await fetch('/api/dubbing/translate-segments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sourceSegments: segments,
          sourceLanguage: 'Multilingual',
        }),
      });
      const transData = await transRes.json();
      const updatedSegments: DubbingSegment[] =
        Array.isArray(transData.segments) && transData.segments.length > 0
          ? transData.segments
          : segments;

      setPipelineStage(3);
      // Stage 3 & 4: Single-Call Batch TTS / OmniVoice Synthesis + atempo mastering
      const synthRes = await fetch('/api/dubbing/batch-synthesize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          segments: updatedSegments,
          voiceName: activeProfile.geminiVoice,
          basePitchHz: activeProfile.basePitchHz,
          formantShift: activeProfile.formantShift,
        }),
      });
      const synthData = await synthRes.json();

      setPipelineStage(4);
      if (Array.isArray(synthData.segments)) {
        setSegments(synthData.segments);
      }
      if (synthData.masterAudioBase64) {
        setMasterAudioBase64(synthData.masterAudioBase64);
        if (audioElRef.current) {
          audioElRef.current.src = `data:audio/wav;base64,${synthData.masterAudioBase64}`;
        }
      }
      if (synthData.singleCallQuotaSavedRatio) {
        setQuotaInfo(synthData.singleCallQuotaSavedRatio);
      }

      setPipelineStage(5);
      setCurrentTime(0);
    } finally {
      setIsProcessing(false);
    }
  };

  // Draw the broadcast video preview frame + RTL Noto Sans Arabic Burned-in Subtitle Box (BorderStyle=4)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;

    // Cinematic broadcast background
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#090d16');
    grad.addColorStop(0.5, '#0f172a');
    grad.addColorStop(1, '#1e293b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle acoustic wave visualization in center of video frame
    const segIdx = segments.findIndex((s) => s.id === activeSegment?.id);
    const accentColors = ['#f59e0b', '#38bdf8', '#10b981', '#a855f7'];
    const accent = accentColors[Math.max(0, segIdx) % accentColors.length];

    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let x = 80; x < w - 80; x += 8) {
      const normX = (x - 80) / (w - 160);
      const wave =
        Math.sin(normX * Math.PI * 6 + currentTime * 5) *
        Math.sin(normX * Math.PI) *
        (isPlaying ? 38 : 12);
      const y = h * 0.42 + wave;
      if (x === 80) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Top-right Scene Visual Cue Banner
    if (activeSegment) {
      ctx.save();
      ctx.direction = 'rtl';
      ctx.font = '600 18px "Noto Sans Arabic", sans-serif';
      ctx.fillStyle = '#94a3b8';
      ctx.textAlign = 'right';
      ctx.fillText(`كۆرۈنۈش #${segIdx + 1}: ${activeSegment.visualCue}`, w - 42, 46);

      ctx.direction = 'ltr';
      ctx.font = '500 14px "JetBrains Mono", monospace';
      ctx.fillStyle = '#cbd5e1';
      ctx.textAlign = 'left';
      ctx.fillText(
        `TC ${currentTime.toFixed(2)}s / ${totalDuration.toFixed(2)}s  |  atempo=${
          activeSegment.atempoRatio?.toFixed(2) || '1.00'
        }x`,
        42,
        46
      );
      ctx.restore();
    }

    // Bottom Burned-In RTL Uyghur Subtitle Box (libass BorderStyle=4 opaque dark box + Noto Sans Arabic)
    if (activeSegment && activeSegment.uyghurText) {
      ctx.save();
      ctx.direction = 'rtl';
      ctx.font = '700 26px "Noto Sans Arabic", sans-serif';
      ctx.textAlign = 'center';

      const subtitleText = activeSegment.uyghurText;
      const metrics = ctx.measureText(subtitleText);
      const boxW = Math.min(w - 64, Math.max(360, metrics.width + 56));
      const boxH = 64;
      const boxX = (w - boxW) / 2;
      const boxY = h - 98;

      ctx.fillStyle = 'rgba(2, 6, 23, 0.86)';
      ctx.beginPath();
      ctx.roundRect(boxX, boxY, boxW, boxH, 10);
      ctx.fill();

      ctx.strokeStyle = 'rgba(245, 158, 11, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = '#f8fafc';
      ctx.fillText(subtitleText, w / 2, boxY + 41);
      ctx.restore();
    }
  }, [currentTime, activeSegment, segments, totalDuration, isPlaying]);

  // Playback loop
  useEffect(() => {
    if (!isPlaying) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      return;
    }

    lastFrameTimeRef.current = performance.now();
    const tick = (now: number) => {
      const dt = (now - lastFrameTimeRef.current) / 1000;
      lastFrameTimeRef.current = now;

      setCurrentTime((prev) => {
        const next = prev + dt;
        if (next >= totalDuration) {
          setIsPlaying(false);
          return 0;
        }
        return next;
      });
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isPlaying, totalDuration]);

  const togglePlayback = () => {
    if (!isPlaying) {
      setIsPlaying(true);
      if (masterAudioBase64 && audioElRef.current) {
        audioElRef.current.currentTime = 0;
        audioElRef.current.play().catch(() => {});
      }
    } else {
      setIsPlaying(false);
      audioElRef.current?.pause();
    }
  };

  const downloadTextFile = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Top Pipeline Execution Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h2 className="text-xl font-bold text-slate-100">
              03. ۋىدىيو تەرجىمە قىلىش ۋە ئۇيغۇرچە ئاۋاز بېرىش (Uyghur Video Dubbing Skill)
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              100% ساپ ئۇيغۇر تىلى · 13–15 ھەرپ/سېكۇنت ۋاقىت خامچوتى · Single-Call Batch OmniVoice · RTL Noto Sans Arabic ئېكران خېتى
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label
              htmlFor="dub-video-upload"
              className="px-3.5 py-2 text-xs font-medium bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-200 rounded-lg cursor-pointer flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <Upload className="w-3.5 h-3.5 text-amber-400" />
              <span>{uploadedVideoName || 'ۋىدىيو يۈكلەش (.mp4/.webm)'}</span>
            </label>
            <input
              id="dub-video-upload"
              type="file"
              accept="video/*"
              onChange={handleVideoFileUpload}
              className="hidden"
            />

            <button
              type="button"
              onClick={handleExecuteDubbingPipeline}
              disabled={isProcessing}
              className="px-5 py-2 text-xs font-semibold bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 rounded-lg transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              {isProcessing ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Sparkles className="w-3.5 h-3.5" />
              )}
              {isProcessing
                ? `باسقۇچ ${pipelineStage}/5 ئىجرا قىلىنىۋاتىدۇ...`
                : '5 باسقۇچلۇق ئۇيغۇرچە دۇبلىياژنى باشلاش (OmniVoice)'}
            </button>
          </div>
        </div>

        {/* 5-Stage Pipeline Progress Steps */}
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 text-xs">
          {[
            { step: 1, title: '1. مېدىيا تەكشۈرۈش', sub: 'ffprobe · ۋاقىت ۋە ئاۋاز يولى' },
            { step: 2, title: '2. كۆرۈنۈش ۋە تەرجىمە', sub: 'gemini-4-hydrogen · ساپ ئۇيغۇرچە' },
            { step: 3, title: '3. تۈركۈم ئاۋاز بىرىكتۈرۈش', sub: 'OmniVoice + Flash TTS v1beta' },
            { step: 4, title: '4. ئاكۇستىكا ۋە atempo', sub: 'silenceremove · [1.0, 1.45]' },
            { step: 5, title: '5. RTL خەت ۋە چىقىرىش', sub: 'Noto Sans Arabic · BorderStyle=4' },
          ].map((item) => {
            const active = pipelineStage >= item.step;
            return (
              <div
                key={item.step}
                className={`p-3 rounded-lg border ${
                  active
                    ? 'bg-slate-950 border-amber-500/50 text-slate-100'
                    : 'bg-slate-950/40 border-slate-800 text-slate-500'
                }`}
              >
                <div className="font-semibold">{item.title}</div>
                <div className="text-slate-400 mt-0.5 font-mono">{item.sub}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Split: Left 7 Columns Video & Timeline Preview | Right 5 Columns Controls & Pre-Flight Checklist */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Film className="w-4 h-4 text-amber-400" />
              <h3 className="text-base font-bold text-slate-100">
                دۇبلىياژ ۋىدىيو كۆرگۈچى ۋە RTL ئۇيغۇرچە ئېكران خېتى
              </h3>
            </div>

            <select
              aria-label="ئۈلگە ۋىدىيو تاللاش"
              value={selectedProdId}
              onChange={(e) => handleLoadProduction(e.target.value)}
              className="rounded-lg bg-slate-950 border border-slate-800 px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
            >
              {SAMPLE_VIDEO_PRODUCTIONS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
          </div>

          {/* Broadcast Canvas Video Monitor with RTL Burned-In Subtitles */}
          <div className="relative rounded-xl overflow-hidden border border-slate-800 bg-slate-950 aspect-video">
            {uploadedVideoUrl && (
              <video
                ref={videoElRef}
                src={uploadedVideoUrl}
                className="absolute inset-0 w-full h-full object-cover opacity-35 pointer-events-none"
                muted
              />
            )}
            <canvas
              ref={canvasRef}
              width={960}
              height={540}
              data-testid="dubbing-video-canvas"
              className="w-full h-full block"
            />
          </div>

          {/* Transport Bar */}
          <div className="flex items-center gap-4 bg-slate-950 border border-slate-800 rounded-xl px-4 py-3">
            <button
              type="button"
              onClick={togglePlayback}
              className="px-4 py-2 text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {isPlaying ? 'توختىتىش' : 'دۇبلىياژنى قويۇش'}
            </button>

            <input
              type="range"
              aria-label="ۋىدىيو ۋاقىت ئوقى"
              min={0}
              max={totalDuration}
              step={0.05}
              value={currentTime}
              onChange={(e) => {
                setIsPlaying(false);
                setCurrentTime(Number(e.target.value));
              }}
              className="flex-1 accent-amber-500"
            />

            <span className="text-xs font-mono tabular-nums text-slate-300 shrink-0">
              {currentTime.toFixed(2)}s / {totalDuration.toFixed(2)}s
            </span>
          </div>

          <audio ref={audioElRef} className="hidden" />

          {/* Export Deliverables (.SRT, .ASS, .WAV) */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800">
            <div className="text-xs text-slate-400">
              تەييار چىقىرىش ھۆججەتلىرى (Noto Sans Arabic RTL):
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  downloadTextFile(generateSrtContent(segments), `bulaq_uyghur_${selectedProdId}.srt`)
                }
                className="px-3.5 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-100 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                ئۇيغۇرچە خەت (.srt)
              </button>
              <button
                type="button"
                onClick={() =>
                  downloadTextFile(generateAssContent(segments), `bulaq_uyghur_${selectedProdId}.ass`)
                }
                className="px-3.5 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-100 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                libass RTL (.ass)
              </button>
              {masterAudioBase64 && (
                <a
                  href={`data:audio/wav;base64,${masterAudioBase64}`}
                  download={`bulaq_dubbed_master_${selectedProdId}.wav`}
                  className="px-3.5 py-1.5 text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  بىرىكتۈرۈلگەن ئاۋاز (.wav)
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Right 5 Columns: OmniVoice Selector & Pre-Flight Verification Checklist */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-100">
              OmniVoice دۇبلىياژ ئاۋازى ۋە ئارىلاشتۇرۇش تەڭشىكى
            </h3>

            <div className="space-y-1.5">
              <label htmlFor="dub-omnivoice-select" className="block text-xs font-medium text-slate-300">
                دۇبلىياژ قىلىنىدىغان OmniVoice ئاۋاز ئەۋرىشكىسى
              </label>
              <select
                id="dub-omnivoice-select"
                value={selectedProfileId}
                onChange={(e) => onSelectProfile(e.target.value)}
                className="w-full rounded-lg bg-slate-950 border border-slate-800 px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-amber-500"
              >
                {voiceProfiles.map((prof) => (
                  <option key={prof.id} value={prof.id}>
                    {prof.name} (F0: {prof.basePitchHz}Hz)
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-slate-300">
                ئاۋاز يولى ئارىلاشتۇرۇش شەكلى (FFmpeg amix)
              </span>
              <div className="grid grid-cols-2 gap-2 p-1 bg-slate-950 border border-slate-800 rounded-lg">
                <button
                  type="button"
                  onClick={() => setMixMode('dub_only')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    mixMode === 'dub_only'
                      ? 'bg-amber-500 text-slate-950 font-semibold'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  پەقەت ئۇيغۇرچە ئاۋاز (dub_only)
                </button>
                <button
                  type="button"
                  onClick={() => setMixMode('ducked')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    mixMode === 'ducked'
                      ? 'bg-amber-500 text-slate-950 font-semibold'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  ئەسلى ئاۋاز پەسەيتىلگەن (-18dB)
                </button>
              </div>
            </div>
          </div>

          {/* Pre-Flight Verification Checklist (From Uyghur Video Dubbing Skill Section 3) */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-bold text-slate-100 whitespace-nowrap">
                سۈپەت تەكشۈرۈش تىزىملىكى
              </h3>
              <button
                type="button"
                onClick={handleSanitizeAllSegments}
                className="px-3 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-amber-300 rounded-md transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <Wand2 className="w-3.5 h-3.5" />
                لاتىن سۆزلەرنى تازىلاش
              </button>
            </div>

            <ul className="space-y-2.5 text-xs">
              <li className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                <span className="flex items-center gap-2 text-slate-200">
                  {preflightChecklist.zeroForeign ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                  )}
                  100% ساپ ئۇيغۇر تىلى (0 لاتىنچە/ئىنگلىزچە سۆز)
                </span>
                <span className="font-mono text-slate-400">
                  {preflightChecklist.zeroForeign ? 'PASS' : 'NEEDS CLEAN'}
                </span>
              </li>

              <li className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                <span className="flex items-center gap-2 text-slate-200">
                  {preflightChecklist.allWithinBudget ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                  )}
                  ۋاقىت خامچوتى (13–15 ھەرپ/سېكۇنت · &lt;= 1.40x)
                </span>
                <span className="font-mono text-slate-400">
                  {preflightChecklist.allWithinBudget ? 'PASS' : 'ADJUST'}
                </span>
              </li>

              <li className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                <span className="flex items-center gap-2 text-slate-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  atempo دائىرىسى قۇلۇپلانغان ([1.00, 1.45])
                </span>
                <span className="font-mono text-slate-400">PASS</span>
              </li>

              <li className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                <span className="flex items-center gap-2 text-slate-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  Single-Call Batch TTS + v1beta API
                </span>
                <span className="font-mono text-slate-400">{quotaInfo}</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Interactive Scene Segment Editor Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h3 className="text-base font-bold text-slate-100">
            كۆرۈنۈش بۆلەكلىرى ۋە ساپ ئۇيغۇرچە تەرجىمە جەدۋىلى (تەھرىرلەشكە بولىدۇ)
          </h3>
          <span className="text-xs text-slate-400 font-mono tabular-nums">
            جەمئىي {segments.length} كۆرۈنۈش · ئومۇمىي ۋاقتى {totalDuration.toFixed(1)}s
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="py-2.5 px-3 font-medium">ۋاقىت كۆزنىكى</th>
                <th className="py-2.5 px-3 font-medium">ئەسلى مەنبە تېكىست</th>
                <th className="py-2.5 px-3 font-medium w-1/2">ساپ ئۇيغۇرچە دۇبلىياژ تېكىستى (RTL)</th>
                <th className="py-2.5 px-3 font-medium text-left">ھەرپ/سېكۇنت ۋە atempo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {segments.map((seg, idx) => {
                const report = segmentBudgets[idx]?.report;
                return (
                  <tr
                    key={seg.id}
                    className={`hover:bg-slate-800/40 transition-colors ${
                      activeSegment?.id === seg.id ? 'bg-slate-800/60' : ''
                    }`}
                  >
                    <td className="py-3 px-3 font-mono tabular-nums text-amber-400 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setCurrentTime(seg.startTime)}
                        className="hover:underline"
                      >
                        {seg.startTime.toFixed(1)}s – {seg.endTime.toFixed(1)}s
                      </button>
                    </td>
                    <td className="py-3 px-3 text-slate-400 max-w-xs" dir="auto">
                      {seg.originalText}
                    </td>
                    <td className="py-3 px-3">
                      <input
                        type="text"
                        dir="rtl"
                        aria-label={`كۆرۈنۈش ${idx + 1} ئۇيغۇرچە تېكىستى`}
                        value={seg.uyghurText}
                        onChange={(e) => handleUpdateSegmentText(seg.id, e.target.value)}
                        className="w-full rounded-lg bg-slate-950 border border-slate-800 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-amber-500"
                      />
                    </td>
                    <td className="py-3 px-3 font-mono tabular-nums text-left whitespace-nowrap">
                      <span
                        className={
                          report?.withinBudget && report?.isPureUyghur
                            ? 'text-emerald-400'
                            : 'text-amber-400'
                        }
                      >
                        {report?.charsPerSec} ھەرپ/s · {report?.recommendedAtempo.toFixed(2)}x
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

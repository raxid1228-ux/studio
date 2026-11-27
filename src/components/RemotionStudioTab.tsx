import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Code2, Copy, Check, Film, Pause, Play, Plus, Trash2 } from 'lucide-react';

export interface RemotionSceneItem {
  id: string;
  headline: string;
  subheadline: string;
  categoryKicker: string;
  durationInFrames: number;
  accentColor: string;
}

export interface RemotionTemplate {
  id: string;
  name: string;
  aspect: '16:9' | '9:16';
  fps: number;
  scenes: RemotionSceneItem[];
}

const REMOTION_TEMPLATES: RemotionTemplate[] = [
  {
    id: 'tpl-tech-explainer',
    name: 'پەن-تېخنىكا ۋە سۈنئىي ئەقىل چۈشەندۈرۈش ۋىدىيوسى (16:9 · 30fps)',
    aspect: '16:9',
    fps: 30,
    scenes: [
      {
        id: 'sc-1',
        categoryKicker: '01 · بۇلاق ستودىيەسى يادرولۇق تېخنىكىسى',
        headline: 'ئەقلىي ياردەمچى ئارقىلىق ئاۋاز ۋە سىن ئىشلەپچىقىرىش',
        subheadline: 'ساپ ئۇيغۇرچە ۋە ئەرەبچە تەلەپپۇز · OmniVoice كىلونلاش · Remotion كودلۇق سىن',
        durationInFrames: 90,
        accentColor: '#f59e0b',
      },
      {
        id: 'sc-2',
        categoryKicker: '02 · ئومنى ئاۋاز كىلونلاش مودېلى',
        headline: 'بىر قانچە سېكۇنتلۇق ئاۋازدىن راۋان دىكتور يارىتىش',
        subheadline: 'ئۈرۈمچى ئۆلچەملىك تەلەپپۇزىدا چوڭقۇر، تەبىئىي ۋە سۈزۈك ئاۋاز بىرىكتۈرۈش',
        durationInFrames: 90,
        accentColor: '#38bdf8',
      },
      {
        id: 'sc-3',
        categoryKicker: '03 · ۋاقىت خامچوتى ۋە ئېكران خېتى',
        headline: 'ھەر بىر كۆرۈنۈشكە دەل چۈشىدىغان ئۇيغۇرچە دۇبلىياژ',
        subheadline: 'Noto Sans Arabic ئوڭدىن سولغا تىپوگرافىيەسى ۋە كادر دەرىجىلىك ماسلىشىش',
        durationInFrames: 90,
        accentColor: '#10b981',
      },
    ],
  },
  {
    id: 'tpl-news-short',
    name: 'قىسقا خەۋەر ۋە يانفون ئېكران ۋىدىيوسى (9:16 · 30fps)',
    aspect: '9:16',
    fps: 30,
    scenes: [
      {
        id: 'sc-1',
        categoryKicker: 'بۈگۈنكى مۇھىم تېخنىكا خەۋىرى',
        headline: 'ئۇيغۇرچە ۋىدىيو تەرجىمە سۈرئىتى ئون ھەسسە ئاشتى',
        subheadline: 'بىر قېتىملىق تۈركۈم ئاۋاز بىرىكتۈرۈش تېخنىكىسى رەسمىي ئىشقا كىرىشتۈرۈلدى',
        durationInFrames: 90,
        accentColor: '#f59e0b',
      },
      {
        id: 'sc-2',
        categoryKicker: 'يۇقىرى سۈپەت كاپالىتى',
        headline: 'يۈز پىرسەنت ساپ ئۇيغۇر تىلى ئۆلچىمى',
        subheadline: 'چەتئەلچە ئاتالغۇلار ئاپتوماتىك ھالدا تەبىئىي ئۇيغۇرچىغا ئۆرۈلىدۇ',
        durationInFrames: 90,
        accentColor: '#a855f7',
      },
    ],
  },
  {
    id: 'tpl-education-lesson',
    name: 'مائارىپ ۋە تىل-ئەدەبىيات دەرسلىك ۋىدىيوسى (16:9 · 30fps)',
    aspect: '16:9',
    fps: 30,
    scenes: [
      {
        id: 'sc-1',
        categoryKicker: '1-دەرس · ھازىرقى زامان ئۇيغۇر فونوولوگىيەسى',
        headline: 'سوزۇق تاۋۇشلارنىڭ ئۆلچەملىك تەلەپپۇز قانۇنىيىتى',
        subheadline: 'ئې، ۆ، ۈ تاۋۇشلىرىنىڭ توغرا ئېيتىلىشى ۋە بوغۇم ئايرىش قائىدىسى',
        durationInFrames: 100,
        accentColor: '#10b981',
      },
      {
        id: 'sc-2',
        categoryKicker: '2-دەرس · ئەمەلىي مەشىق',
        headline: 'تېلېۋىزىيە ۋە ھۆججەتلىك فىلىم دىكتورلۇق ماھارىتى',
        subheadline: 'ھەر سېكۇنتتا ئون ئۈچتىن ئون بەشكىچە ھەرپ ئوقۇش رىتىمى',
        durationInFrames: 100,
        accentColor: '#f59e0b',
      },
    ],
  },
];

export const RemotionStudioTab: React.FC = () => {
  const [selectedTplId, setSelectedTplId] = useState<string>(REMOTION_TEMPLATES[0].id);
  const [scenes, setScenes] = useState<RemotionSceneItem[]>(REMOTION_TEMPLATES[0].scenes);
  const [aspect, setAspect] = useState<'16:9' | '9:16'>('16:9');
  const [fps, setFps] = useState<number>(30);
  const [currentFrame, setCurrentFrame] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [copiedCode, setCopiedCode] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastTickRef = useRef<number>(0);

  const totalFrames = useMemo(() => {
    return Math.max(30, scenes.reduce((acc, s) => acc + s.durationInFrames, 0));
  }, [scenes]);

  // Compute active Sequence and local sequence frame (exact Remotion <Sequence> semantics)
  const activeSequenceInfo = useMemo(() => {
    let accumulated = 0;
    for (let i = 0; i < scenes.length; i++) {
      const sc = scenes[i];
      const startFrame = accumulated;
      const endFrame = accumulated + sc.durationInFrames;
      if (currentFrame >= startFrame && currentFrame < endFrame) {
        return {
          scene: sc,
          index: i,
          startFrame,
          localFrame: currentFrame - startFrame,
        };
      }
      accumulated = endFrame;
    }
    const last = scenes[scenes.length - 1];
    return {
      scene: last,
      index: Math.max(0, scenes.length - 1),
      startFrame: 0,
      localFrame: 0,
    };
  }, [scenes, currentFrame]);

  const handleSelectTemplate = (tplId: string) => {
    const found = REMOTION_TEMPLATES.find((t) => t.id === tplId);
    if (!found) return;
    setSelectedTplId(tplId);
    setScenes(found.scenes);
    setAspect(found.aspect);
    setFps(found.fps);
    setCurrentFrame(0);
    setIsPlaying(false);
  };

  const handleAddScene = () => {
    const newScene: RemotionSceneItem = {
      id: `sc-${Date.now()}`,
      categoryKicker: `0${scenes.length + 1} · يېڭى كۆرۈنۈش قاتلىمى`,
      headline: 'بۇلاق ستودىيەسى يېڭى كۆرۈنۈش ماۋزۇسى',
      subheadline: 'بۇ يەرگە كۆرۈنۈشنىڭ قوشۇمچە چۈشەندۈرۈش تېكىستىنى يېزىڭ',
      durationInFrames: 90,
      accentColor: '#f59e0b',
    };
    setScenes((prev) => [...prev, newScene]);
  };

  const handleDeleteScene = (id: string) => {
    if (scenes.length <= 1) return;
    setScenes((prev) => prev.filter((s) => s.id !== id));
    setCurrentFrame(0);
  };

  const handleUpdateScene = (id: string, field: keyof RemotionSceneItem, value: string | number) => {
    setScenes((prev) =>
      prev.map((s) => (s.id === id ? { ...s, [field]: value } : s))
    );
  };

  // Remotion spring() and interpolate() frame renderer on Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const { scene, localFrame, index } = activeSequenceInfo;
    if (!scene) return;

    // Remotion spring({ frame: localFrame, fps }) with non-zero initial visibility
    const springProgress = 1 - 0.65 * Math.exp(-localFrame / 6) * Math.cos((localFrame / fps) * Math.PI * 2.5);
    const clampedOpacity = Math.min(1, 0.72 + (localFrame / 12) * 0.28);
    const slideOffset = (1 - Math.min(1, springProgress)) * 28;

    // Background canvas fill
    const bgGrad = ctx.createLinearGradient(0, 0, w, h);
    bgGrad.addColorStop(0, '#020617');
    bgGrad.addColorStop(0.55, '#0f172a');
    bgGrad.addColorStop(1, '#1e293b');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Subtle studio grid lines
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
    ctx.lineWidth = 1;
    for (let gx = 80; gx < w; gx += 80) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, h);
      ctx.stroke();
    }

    // Accent progress bar at top
    const barRatio = Math.min(1, (localFrame + 15) / Math.max(30, scene.durationInFrames));
    ctx.fillStyle = scene.accentColor;
    ctx.fillRect(w - 80 - (w - 160) * barRatio, 58, (w - 160) * barRatio, 5);

    // Decorative card container inside canvas
    ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.28)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(64, 88, w - 128, h - 176, 16);
    ctx.fill();
    ctx.stroke();

    // Render RTL Text Layers
    ctx.save();
    ctx.direction = 'rtl';
    ctx.textAlign = 'right';
    ctx.globalAlpha = clampedOpacity;

    // Category Kicker
    ctx.font = '600 22px "Noto Sans Arabic", sans-serif';
    ctx.fillStyle = scene.accentColor;
    ctx.fillText(scene.categoryKicker, w - 104, 156 + slideOffset * 0.4);

    // Primary Display Headline
    ctx.font = '700 40px "Noto Sans Arabic", sans-serif';
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(scene.headline, w - 104, 238 + slideOffset, w - 208);

    // Subheadline
    ctx.font = '500 23px "Noto Sans Arabic", sans-serif';
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText(scene.subheadline, w - 104, 308 + slideOffset * 1.1, w - 208);

    // Bottom Frame Telemetry HUD
    ctx.direction = 'ltr';
    ctx.textAlign = 'left';
    ctx.font = '500 14px "JetBrains Mono", monospace';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(
      `Remotion Sequence #${index + 1}  |  Frame ${currentFrame} / ${totalFrames}  |  ${fps} FPS  |  ${aspect}`,
      80,
      h - 42
    );
    ctx.restore();
  }, [activeSequenceInfo, currentFrame, totalFrames, fps, aspect]);

  // Frame-accurate playback loop
  useEffect(() => {
    if (!isPlaying) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      return;
    }

    const frameIntervalMs = 1000 / fps;
    lastTickRef.current = performance.now();

    const step = (now: number) => {
      const elapsed = now - lastTickRef.current;
      if (elapsed >= frameIntervalMs) {
        lastTickRef.current = now - (elapsed % frameIntervalMs);
        setCurrentFrame((prev) => {
          if (prev + 1 >= totalFrames) {
            setIsPlaying(false);
            return 0;
          }
          return prev + 1;
        });
      }
      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isPlaying, fps, totalFrames]);

  // Generate real Remotion TSX composition source code
  const generatedRemotionCode = useMemo(() => {
    const width = aspect === '16:9' ? 1920 : 1080;
    const height = aspect === '16:9' ? 1080 : 1920;
    let cursor = 0;
    const seqBlocks = scenes
      .map((sc) => {
        const from = cursor;
        cursor += sc.durationInFrames;
        return `      <Sequence from={${from}} durationInFrames={${sc.durationInFrames}}>
        <BulaqSceneSlide
          kicker="${sc.categoryKicker}"
          headline="${sc.headline}"
          subheadline="${sc.subheadline}"
          accentColor="${sc.accentColor}"
        />
      </Sequence>`;
      })
      .join('\n');

    return `// Generated by Bulaq Studio — Remotion Skill (https://github.com/remotion-dev/remotion)
// Dimensions: ${width}x${height} @ ${fps}fps | Total Frames: ${totalFrames}
import React from 'react';
import { AbsoluteFill, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

const BulaqSceneSlide: React.FC<{
  kicker: string;
  headline: string;
  subheadline: string;
  accentColor: string;
}> = ({ kicker, headline, subheadline, accentColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const entrance = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const opacity = interpolate(frame, [0, 15], [0, 1], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#020617',
        direction: 'rtl',
        fontFamily: "'Noto Sans Arabic', sans-serif",
        padding: 80,
        justifyContent: 'center',
        opacity,
        transform: \`translateY(\${(1 - entrance) * 36}px)\`,
      }}
    >
      <div style={{ color: accentColor, fontSize: 24, fontWeight: 600 }}>{kicker}</div>
      <h1 style={{ color: '#f8fafc', fontSize: 64, fontWeight: 700, marginTop: 16 }}>{headline}</h1>
      <p style={{ color: '#94a3b8', fontSize: 32, marginTop: 20 }}>{subheadline}</p>
    </AbsoluteFill>
  );
};

export const BulaqRemotionComposition: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#020617' }}>
${seqBlocks}
    </AbsoluteFill>
  );
};`;
  }, [scenes, aspect, fps, totalFrames]);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(generatedRemotionCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left 7 Columns: Remotion Interactive Frame Player & Generated TSX Code */}
      <div className="lg:col-span-7 space-y-6">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <h2 className="text-xl font-bold text-slate-100">
                04. Remotion كودلۇق ۋىدىيو ئىشلەپچىقىرىش ستودىيەسى
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                مەنبە سكىل: github.com/remotion-dev/remotion · useCurrentFrame · spring · Sequence
              </p>
            </div>

            <select
              aria-label="Remotion قېلىپ تاللاش"
              value={selectedTplId}
              onChange={(e) => handleSelectTemplate(e.target.value)}
              className="rounded-lg bg-slate-950 border border-slate-800 px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-amber-500"
            >
              {REMOTION_TEMPLATES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          {/* Remotion Canvas Player */}
          <div className="rounded-xl overflow-hidden border border-slate-800 bg-slate-950 aspect-video">
            <canvas
              ref={canvasRef}
              width={960}
              height={540}
              data-testid="remotion-preview-canvas"
              className="w-full h-full block"
            />
          </div>

          {/* Frame Scrubber Bar */}
          <div className="flex items-center gap-4 bg-slate-950 border border-slate-800 rounded-xl px-4 py-3">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="px-4 py-2 text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {isPlaying ? 'توختىتىش' : 'كادرنى قويۇش'}
            </button>

            <input
              type="range"
              aria-label="Remotion كادر ئوقى"
              min={0}
              max={totalFrames - 1}
              step={1}
              value={currentFrame}
              onChange={(e) => {
                setIsPlaying(false);
                setCurrentFrame(Number(e.target.value));
              }}
              className="flex-1 accent-amber-500"
            />

            <span className="text-xs font-mono tabular-nums text-slate-300 shrink-0">
              Frame {currentFrame} / {totalFrames} ({(currentFrame / fps).toFixed(1)}s)
            </span>
          </div>
        </div>

        {/* Live Remotion TSX Source Code Box */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
              <Code2 className="w-4 h-4 text-amber-400" />
              ھاسىل قىلىنغان Remotion React TSX كودى (BulaqRemotionComposition.tsx)
            </h3>
            <button
              type="button"
              onClick={handleCopyCode}
              className="px-3 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedCode ? 'كۆچۈرۈلدى' : 'TSX كودنى كۆچۈرۈش'}
            </button>
          </div>

          <pre
            dir="ltr"
            className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-slate-300 overflow-x-auto max-h-64"
          >
            <code>{generatedRemotionCode}</code>
          </pre>
        </div>
      </div>

      {/* Right 5 Columns: Sequence Inspector & Scene Editor */}
      <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-5">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <Film className="w-4 h-4 text-amber-400" />
            Remotion كۆرۈنۈش قاتلاملىرى (&lt;Sequence&gt;)
          </h3>
          <button
            type="button"
            onClick={handleAddScene}
            className="px-3 py-1.5 text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            كۆرۈنۈش قوشۇش
          </button>
        </div>

        <div className="space-y-4 max-h-[600px] overflow-y-auto pr-1">
          {scenes.map((sc, idx) => (
            <div
              key={sc.id}
              className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-amber-400">
                  Sequence #{idx + 1} ({sc.durationInFrames} كادر · {(sc.durationInFrames / fps).toFixed(1)}s)
                </span>
                {scenes.length > 1 && (
                  <button
                    type="button"
                    aria-label={`كۆرۈنۈش ${idx + 1} نى ئۆچۈرۈش`}
                    onClick={() => handleDeleteScene(sc.id)}
                    className="text-slate-500 hover:text-red-400 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="space-y-2">
                <input
                  type="text"
                  dir="rtl"
                  aria-label={`كۆرۈنۈش ${idx + 1} سەزگۈچ خېتى`}
                  value={sc.categoryKicker}
                  onChange={(e) => handleUpdateScene(sc.id, 'categoryKicker', e.target.value)}
                  className="w-full rounded-lg bg-slate-900 border border-slate-800 px-3 py-1.5 text-xs text-amber-300"
                />
                <input
                  type="text"
                  dir="rtl"
                  aria-label={`كۆرۈنۈش ${idx + 1} باش ماۋزۇسى`}
                  value={sc.headline}
                  onChange={(e) => handleUpdateScene(sc.id, 'headline', e.target.value)}
                  className="w-full rounded-lg bg-slate-900 border border-slate-800 px-3 py-2 text-sm font-semibold text-slate-100"
                />
                <input
                  type="text"
                  dir="rtl"
                  aria-label={`كۆرۈنۈش ${idx + 1} قوشۇمچە ماۋزۇسى`}
                  value={sc.subheadline}
                  onChange={(e) => handleUpdateScene(sc.id, 'subheadline', e.target.value)}
                  className="w-full rounded-lg bg-slate-900 border border-slate-800 px-3 py-1.5 text-xs text-slate-300"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

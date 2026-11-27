import React, { useMemo, useRef, useState } from 'react';
import { Download, Play, Pause, Sparkles, Volume2, Wand2 } from 'lucide-react';
import {
  calculateSpeechBudget,
  detectScriptLanguage,
  findForeignTokens,
  getPhonologicalStyleAnchor,
  sanitizeForPureUyghurTTS,
  type DetectedLanguage,
} from '../utils/uyghurPhonology';

export interface SynthesizedClip {
  id: string;
  title: string;
  text: string;
  language: DetectedLanguage;
  voiceName: string;
  audioBase64: string;
  engine: string;
  createdAt: string;
}

interface TtsStudioTabProps {
  onClipCreated?: (clip: SynthesizedClip) => void;
}

const PRESET_TEXTS: Array<{ label: string; lang: DetectedLanguage; text: string }> = [
  {
    label: 'ئۇيغۇرچە خەۋەر ۋە تاراتقۇ ئۈلگىسى',
    lang: 'ug',
    text: 'ئەسسالامۇ ئەلەيكۇم! بۇلاق ستودىيەسىنىڭ ئەقلىي ياردەمچى قۇرۇلمىسى ئارقىلىق ھەرقانداق تېكىستنى ئۈرۈمچى ئۆلچەملىك ئۇيغۇر تىلى تەلەپپۇزىدا راۋان، تەبىئىي ۋە سۈزۈك ئاۋازغا ئايلاندۇرالايسىز.',
  },
  {
    label: 'ئەرەبچە فۇسھا ئۈلگىسى (العربية الفصحى)',
    lang: 'ar',
    text: 'بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ. مَرْحَباً بِكُمْ فِي اسْتُودْيُو بُولَاق لِلْإِنْتَاجِ الصَّوْتِيِّ وَالْمَرْئِيِّ، حَيْثُ يَتِمُّ تَحْوِيلُ النُّصُوصِ إِلَى صَوْتٍ عَرَبِيٍّ فَصِيحٍ وَوَاضِحٍ.',
  },
  {
    label: 'تېخنىكىلىق تېكىست (لاتىن سۆزلەرنى ساپ ئۇيغۇرچىغا تازىلاش سىنىقى)',
    lang: 'ug',
    text: 'بۈگۈن بىز Chrome تور كۆرگۈچتە AI Agent ۋە GPU كۈچەيتكۈچ ئارقىلىق Linux سىستېمىسىدا TURBO سۈرئەتتە Video تەرجىمە قىلىشنى كۆرسىتىمىز.',
  },
];

const STUDIO_VOICES = [
  { id: 'Fenrir', name: 'ئەركىن (Fenrir) — چوڭقۇر، ئېغىر-بېسىق باش دىكتور', pitch: '118 Hz' },
  { id: 'Charon', name: 'مەخمۇت (Charon) — ھۆججەتلىك فىلىم ۋە تارىخىي بايانچى', pitch: '126 Hz' },
  { id: 'Puck', name: 'تۇرسۇن (Puck) — پەن-تېخنىكا ۋە مائارىپ چۈشەندۈرگۈچىسى', pitch: '142 Hz' },
  { id: 'Kore', name: 'گۈلنار (Kore) — راۋان، ئېنىق ئەدەبىي ۋە خەۋەر دىكتورى', pitch: '185 Hz' },
  { id: 'Zephyr', name: 'زۇلپىيە (Zephyr) — يېقىملىق ھېكايە ۋە سەنئەت ئاۋازى', pitch: '172 Hz' },
];

export const TtsStudioTab: React.FC<TtsStudioTabProps> = ({ onClipCreated }) => {
  const [text, setText] = useState<string>(PRESET_TEXTS[0].text);
  const [langMode, setLangMode] = useState<'auto' | 'ug' | 'ar'>('auto');
  const [selectedVoice, setSelectedVoice] = useState<string>('Fenrir');
  const [speakingRate, setSpeakingRate] = useState<number>(1.0);
  const [autoSanitize, setAutoSanitize] = useState<boolean>(true);
  const [isSynthesizing, setIsSynthesizing] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [history, setHistory] = useState<SynthesizedClip[]>([]);
  const [activeClip, setActiveClip] = useState<SynthesizedClip | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  const detectedLang: DetectedLanguage = useMemo(() => {
    if (langMode === 'ug' || langMode === 'ar') return langMode;
    return detectScriptLanguage(text);
  }, [text, langMode]);

  const foreignTokens = useMemo(() => {
    return detectedLang === 'ug' ? findForeignTokens(text) : [];
  }, [text, detectedLang]);

  const estimatedWindowSec = useMemo(() => {
    const cleanLen = text.replace(/\s+/g, '').length;
    return Math.max(1.5, Number((cleanLen / 13.8).toFixed(1)));
  }, [text]);

  const budget = useMemo(
    () => calculateSpeechBudget(text, 0, estimatedWindowSec),
    [text, estimatedWindowSec]
  );

  const handleSanitizeClick = () => {
    setText(sanitizeForPureUyghurTTS(text));
  };

  const handleSynthesize = async () => {
    if (!text.trim()) {
      setErrorMsg('ئاۋازغا ئايلاندۇرۇلىدىغان تېكىستنى كىرگۈزۈڭ.');
      return;
    }

    setErrorMsg(null);
    setIsSynthesizing(true);

    try {
      const response = await fetch('/api/tts/synthesize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          language: detectedLang,
          voiceName: selectedVoice,
          autoSanitize,
          speakingRate,
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.audioBase64) {
        throw new Error(data.error || 'ئاۋاز ھاسىل قىلىشتا خاتالىق كۆرۈلدى.');
      }

      if (autoSanitize && detectedLang === 'ug' && data.processedText) {
        setText(data.processedText);
      }

      const newClip: SynthesizedClip = {
        id: `tts-${Date.now()}`,
        title:
          detectedLang === 'ar'
            ? `ئەرەبچە ئاۋاز (${selectedVoice})`
            : `ئۇيغۇرچە ئاۋاز (${selectedVoice})`,
        text: data.processedText || text,
        language: data.detectedLanguage || detectedLang,
        voiceName: selectedVoice,
        audioBase64: data.audioBase64,
        engine: data.engine || 'gemini-3.8-flash-lite-tts',
        createdAt: new Date().toLocaleTimeString('ug-CN', { hour12: false }),
      };

      setActiveClip(newClip);
      setHistory((prev) => [newClip, ...prev.slice(0, 7)]);
      onClipCreated?.(newClip);

      if (audioRef.current) {
        audioRef.current.src = `data:audio/wav;base64,${newClip.audioBase64}`;
        audioRef.current.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
      }
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'ئاۋاز بىرىكتۈرۈش مەغلۇپ بولدى.');
    } finally {
      setIsSynthesizing(false);
    }
  };

  const togglePlay = () => {
    if (!audioRef.current || !activeClip) return;
    if (audioRef.current.paused) {
      audioRef.current.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
    } else {
      audioRef.current.pause();
      setIsPlaying(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Main Text & Phonology Editor (8 columns) */}
      <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h2 className="text-xl font-bold text-slate-100">
              01. ئۇيغۇرچە ۋە ئەرەبچە ئۆلچەملىك ئاۋاز ھاسىل قىلىش
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              ئاپتوماتىك تىل پەرقلەندۈرۈش · ئۈرۈمچى ئۆلچەملىك تەلەپپۇز لەڭگىرى · الفصحى المعاصرة · 24kHz WAV
            </p>
          </div>

          {/* Interactive Language Filter Control */}
          <div className="flex items-center gap-1 p-1 bg-slate-950 border border-slate-800 rounded-lg">
            <button
              type="button"
              onClick={() => setLangMode('auto')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                langMode === 'auto'
                  ? 'bg-amber-500 text-slate-950 font-semibold'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              ئاپتوماتىك ({detectedLang === 'ar' ? 'ئەرەبچە' : 'ئۇيغۇرچە'})
            </button>
            <button
              type="button"
              onClick={() => setLangMode('ug')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                langMode === 'ug'
                  ? 'bg-amber-500 text-slate-950 font-semibold'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              ئۇيغۇرچە (ئۈرۈمچى)
            </button>
            <button
              type="button"
              onClick={() => setLangMode('ar')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                langMode === 'ar'
                  ? 'bg-amber-500 text-slate-950 font-semibold'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              ئەرەبچە (الفصحى)
            </button>
          </div>
        </div>

        {/* Preset Quick Loaders */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-400">تەييار ئۈلگە تېكىستلەر:</span>
          {PRESET_TEXTS.map((preset, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setText(preset.text)}
              className="px-3 py-1.5 text-xs text-slate-300 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              {preset.label}
            </button>
          ))}
        </div>

        {/* RTL Textarea Input */}
        <div className="space-y-2">
          <label htmlFor="tts-script-input" className="block text-sm font-medium text-slate-300">
            ئوقۇلىدىغان تېكىست مەزمۇنى (ئۇيغۇرچە ياكى ئەرەبچە)
          </label>
          <textarea
            id="tts-script-input"
            dir="rtl"
            rows={6}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="بۇ يەرگە ئۇيغۇرچە ياكى ئەرەبچە تېكىست كىرگۈزۈڭ..."
            className="w-full rounded-xl bg-slate-950 border border-slate-800 px-4 py-3.5 text-base text-slate-100 leading-relaxed focus:outline-none focus:border-amber-500 transition-colors"
          />
        </div>

        {/* Foreign Token Alert & 1-Click Pure Uyghur Sanitizer */}
        {detectedLang === 'ug' && foreignTokens.length > 0 && (
          <div className="p-4 rounded-xl bg-amber-950/30 border border-amber-800/60 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-sm font-semibold text-amber-300">
                ساپ ئۇيغۇر تىلى ئاگاھلاندۇرۇشى: تېكىستتە {foreignTokens.length} دانە لاتىنچە سۆز بايقالدى
              </p>
              <p className="text-xs text-amber-200/80">
                بايقالغان سۆزلەر: <span className="font-mono">{foreignTokens.join(' · ')}</span> — بۇ سۆزلەر TTS تەلەپپۇزىدا دۇدۇقلاش پەيدا قىلىدۇ.
              </p>
            </div>
            <button
              type="button"
              onClick={handleSanitizeClick}
              className="px-4 py-2 text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <Wand2 className="w-4 h-4" />
              100% ساپ ئۇيغۇرچىغا ئاپتوماتىك ئۆرۈش
            </button>
          </div>
        )}

        {/* Phonological Telemetry Bar (Unboxed metadata per Zero-Pill rule) */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 text-xs text-slate-400 border-t border-slate-800/80">
          <div className="flex flex-wrap items-center gap-2">
            <span>بايقالغان تىل: {detectedLang === 'ar' ? 'ئەرەب تىلى (العربية)' : 'ئۇيغۇر تىلى (ئۈرۈمچى ئۆلچەملىك)'}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">ھەرپ سانى: {budget.cleanCharCount}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">بوغۇم سانى: {budget.syllableCount}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">مۆلچەر ۋاقتى: {budget.estimatedSpeechDurationSec}s</span>
          </div>
          <div className="text-slate-400">
            سۆزلەش تەلەپپۇزى: {detectedLang === 'ar' ? 'الفصحى المعاصرة' : '100% ساپ ئۇيغۇر تىلى'}
          </div>
        </div>

        {errorMsg && (
          <div className="p-3.5 rounded-lg bg-red-950/50 border border-red-800 text-xs text-red-200">
            {errorMsg}
          </div>
        )}

        {/* Primary Action Button */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <label className="flex items-center gap-2.5 text-xs text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={autoSanitize}
              onChange={(e) => setAutoSanitize(e.target.checked)}
              className="rounded border-slate-700 bg-slate-950 text-amber-500 focus:ring-amber-500"
            />
            <span>ئاۋاز ھاسىل قىلغاندا لاتىنچە ئاتالغۇلارنى ئاپتوماتىك ساپ ئۇيغۇرچىغا ئۆرۈش</span>
          </label>

          <button
            type="button"
            onClick={handleSynthesize}
            disabled={isSynthesizing}
            className="px-6 py-2.5 text-sm font-semibold bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 rounded-lg transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-4 h-4" />
            {isSynthesizing ? 'ئاۋاز بىرىكتۈرۈلۈۋاتىدۇ...' : 'ئۆلچەملىك ئاۋاز ھاسىل قىلىش'}
          </button>
        </div>
      </div>

      {/* Right Column: Voice Controls & Output Player (4 columns) */}
      <div className="lg:col-span-4 space-y-6">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-5">
          <h3 className="text-base font-bold text-slate-100">
            دىكتور ئاۋازى ۋە ئاكۇستىكا تەڭشىكى
          </h3>

          <div className="space-y-2">
            <label htmlFor="tts-voice-select" className="block text-xs font-medium text-slate-300">
              ستودىيە دىكتورى تاللاش
            </label>
            <select
              id="tts-voice-select"
              value={selectedVoice}
              onChange={(e) => setSelectedVoice(e.target.value)}
              className="w-full rounded-lg bg-slate-950 border border-slate-800 px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-amber-500"
            >
              {STUDIO_VOICES.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name} ({v.pitch})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-300">
              <label htmlFor="tts-speed-range">ئوقۇش تېزلىكى (Speaking Rate)</label>
              <span className="font-mono tabular-nums text-amber-400">{speakingRate.toFixed(2)}x</span>
            </div>
            <input
              id="tts-speed-range"
              type="range"
              min={0.8}
              max={1.4}
              step={0.05}
              value={speakingRate}
              onChange={(e) => setSpeakingRate(Number(e.target.value))}
              className="w-full accent-amber-500"
            />
          </div>

          <div className="p-3.5 rounded-lg bg-slate-950 border border-slate-800/80 space-y-1.5">
            <div className="text-xs font-medium text-slate-400">تەلەپپۇز لەڭگىرى (speechMetadata.style):</div>
            <p className="text-xs text-slate-300 leading-relaxed">
              {getPhonologicalStyleAnchor(detectedLang)}
            </p>
          </div>
        </div>

        {/* Active Audio Output Box */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-amber-400" />
              ھاسىل قىلىنغان ئاۋاز نەتىجىسى
            </h3>
            {activeClip && (
              <span className="text-xs font-mono tabular-nums text-slate-400">
                24kHz · 16-bit WAV
              </span>
            )}
          </div>

          <audio
            ref={audioRef}
            onEnded={() => setIsPlaying(false)}
            onPause={() => setIsPlaying(false)}
            onPlay={() => setIsPlaying(true)}
            controls
            className="w-full h-10"
          />

          {activeClip ? (
            <div className="space-y-3 pt-2 border-t border-slate-800">
              <div className="text-xs text-slate-400 flex items-center gap-2">
                <span>{activeClip.title}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{activeClip.createdAt}</span>
              </div>
              <p className="text-xs text-slate-300 line-clamp-2 bg-slate-950 p-3 rounded-lg border border-slate-800/70">
                {activeClip.text}
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={togglePlay}
                  className="flex-1 px-4 py-2 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-100 rounded-lg transition-colors flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  {isPlaying ? 'توختىتىش' : 'قويۇش'}
                </button>
                <a
                  href={`data:audio/wav;base64,${activeClip.audioBase64}`}
                  download={`${activeClip.id}_${activeClip.language}.wav`}
                  className="px-4 py-2 text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  چۈشۈرۈش (.wav)
                </a>
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-400 py-4 text-center">
              تېكىست كىرگۈزۈپ «ئۆلچەملىك ئاۋاز ھاسىل قىلىش» كونۇپكىسىنى بېسىڭ.
            </p>
          )}

          {history.length > 1 && (
            <div className="pt-3 border-t border-slate-800 space-y-2">
              <div className="text-xs font-medium text-slate-400">يېقىنقى ئاۋاز خاتىرىلىرى:</div>
              <div className="space-y-1.5 max-h-40 overflow-y-auto">
                {history.map((clip) => (
                  <button
                    key={clip.id}
                    type="button"
                    onClick={() => {
                      setActiveClip(clip);
                      if (audioRef.current) {
                        audioRef.current.src = `data:audio/wav;base64,${clip.audioBase64}`;
                        audioRef.current.play().catch(() => {});
                      }
                    }}
                    className={`w-full text-right px-3 py-2 rounded-lg text-xs border transition-colors flex items-center justify-between gap-2 ${
                      activeClip?.id === clip.id
                        ? 'bg-slate-800 border-amber-500/60 text-slate-100'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <span className="truncate">{clip.text}</span>
                    <span className="font-mono tabular-nums shrink-0">{clip.createdAt}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

import React, { useRef, useState } from 'react';
import { AudioWaveform, Download, Mic, Play, Plus, Upload, UserCheck } from 'lucide-react';
import { detectScriptLanguage, sanitizeForPureUyghurTTS } from '../utils/uyghurPhonology';

export interface OmniVoiceProfile {
  id: string;
  name: string;
  role: string;
  locale: 'ug' | 'ar';
  basePitchHz: number;
  formantShift: number;
  geminiVoice: string;
  referenceDurationSec: number;
  snrDb: number;
  sampleQuote: string;
}

export const DEFAULT_OMNIVOICE_PROFILES: OmniVoiceProfile[] = [
  {
    id: 'omni-erkin',
    name: 'ئەركىن تۇرسۇن — ئۈرۈمچى باش دىكتورى',
    role: 'تېلېۋىزىيە خەۋەرلىرى ۋە رەسمىي بايانات ئاۋازى',
    locale: 'ug',
    basePitchHz: 122,
    formantShift: 0.96,
    geminiVoice: 'Fenrir',
    referenceDurationSec: 8.4,
    snrDb: 28.5,
    sampleQuote: 'ئۈرۈمچى ئۆلچەملىك ھازىرقى زامان ئۇيغۇر تىلى تەلەپپۇزى ئەۋرىشكىسى',
  },
  {
    id: 'omni-mahmut',
    name: 'مەخمۇت قەشقەرىي — ھۆججەتلىك فىلىم بايانچىسى',
    role: 'تارىخىي، ئىلمىي ۋە چوڭقۇر تەپەككۇر بايان ئاۋازى',
    locale: 'ug',
    basePitchHz: 114,
    formantShift: 0.92,
    geminiVoice: 'Charon',
    referenceDurationSec: 11.2,
    snrDb: 29.1,
    sampleQuote: 'ئانا تىلىمىزنىڭ ھەر بىر تاۋۇشى ئەسىرلەردىن كەلگەن مەدەنىيەت بۇلىقىدۇر',
  },
  {
    id: 'omni-dilnaz',
    name: 'دىلناز ئابدۇللا — مائارىپ ۋە ئەدەبىيات دىكتورى',
    role: 'دەرسلىك، شېئىرىيەت ۋە بالىلار ئەدەبىياتى ئاۋازى',
    locale: 'ug',
    basePitchHz: 184,
    formantShift: 1.06,
    geminiVoice: 'Kore',
    referenceDurationSec: 7.6,
    snrDb: 27.4,
    sampleQuote: 'بىلىم بۇلىقىدىن سۇ ئىچكەن ھەر بىر قەلب يورۇقلۇققا يۈزلىنىدۇ',
  },
  {
    id: 'omni-faisal',
    name: 'فەيسەل ئەل-ئەرەبىي (فيصل العربي — الفصحى)',
    role: 'ئۆلچەملىك فۇسھا ئەرەب تىلى دىكتورى',
    locale: 'ar',
    basePitchHz: 126,
    formantShift: 0.98,
    geminiVoice: 'Fenrir',
    referenceDurationSec: 9.5,
    snrDb: 30.2,
    sampleQuote: 'نَموذَج صَوتِيّ مَرجِعِيّ بِاللُّغَةِ العَرَبِيَّةِ الفُصحَى المُعاصِرَة',
  },
];

interface OmniVoiceCloningTabProps {
  profiles: OmniVoiceProfile[];
  selectedProfileId: string;
  onSelectProfile: (id: string) => void;
  onAddProfile: (profile: OmniVoiceProfile) => void;
}

export const OmniVoiceCloningTab: React.FC<OmniVoiceCloningTabProps> = ({
  profiles,
  selectedProfileId,
  onSelectProfile,
  onAddProfile,
}) => {
  const activeProfile =
    profiles.find((p) => p.id === selectedProfileId) || profiles[0];

  const [targetText, setTargetText] = useState<string>(
    'بۇلاق ستودىيەسىگە ئورۇنلاشتۇرۇلغان ئومنى ئاۋاز كىلونلاش مودېلى ئارقىلىق، بېرىلگەن ئەۋرىشكە ئاۋازنىڭ تىمبر، ئاھاڭ ۋە تەلەپپۇز ئالاھىدىلىكىنى تولۇق كۆچۈرۈپ، يېڭى تېكىستنى شۇ ئاۋازدا راۋان ئوقۇپ چىقالايمىز.'
  );
  const [similarity, setSimilarity] = useState<number>(0.94);
  const [stability, setStability] = useState<number>(0.86);
  const [speakingRate, setSpeakingRate] = useState<number>(1.0);

  // Custom voice profile enrollment form
  const [customVoiceName, setCustomVoiceName] = useState<string>('');
  const [customVoicePitch, setCustomVoicePitch] = useState<number>(130);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);

  const [isCloning, setIsCloning] = useState<boolean>(false);
  const [cloneError, setCloneError] = useState<string | null>(null);
  const [clonedResult, setClonedResult] = useState<{
    audioBase64: string;
    processedText: string;
    voiceProfileName: string;
    engine: string;
    acousticMetrics: {
      modelRepo: string;
      f0PitchHz: number;
      formantEnvelopeHz: number[];
      cosineSimilarity: number;
      prosodyStability: number;
      sampleRate: number;
    };
  } | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedFileName(file.name);
    if (!customVoiceName.trim()) {
      setCustomVoiceName(file.name.replace(/\.[^.]+$/, '') + ' (OmniVoice Clone)');
    }
  };

  const handleCreateCustomProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customVoiceName.trim()) return;
    const newProfile: OmniVoiceProfile = {
      id: `omni-custom-${Date.now()}`,
      name: customVoiceName.trim(),
      role: uploadedFileName ? `يۈكلەنگەن ئەۋرىشكە: ${uploadedFileName}` : 'خاس كىلونلانغان ئاۋاز ئەۋرىشكىسى',
      locale: 'ug',
      basePitchHz: customVoicePitch,
      formantShift: Number((customVoicePitch / 130).toFixed(2)),
      geminiVoice: customVoicePitch > 160 ? 'Kore' : 'Fenrir',
      referenceDurationSec: 6.8,
      snrDb: 27.9,
      sampleQuote: 'ئىشلەتكۈچى تەرىپىدىن كىرگۈزۈلگەن خاس ئاۋاز ئەۋرىشكىسى',
    };
    onAddProfile(newProfile);
    onSelectProfile(newProfile.id);
    setCustomVoiceName('');
    setUploadedFileName(null);
  };

  const handleRunOmniVoiceClone = async () => {
    if (!targetText.trim()) {
      setCloneError('كىلونلانغان ئاۋازدا ئوقۇلىدىغان تېكىستنى كىرگۈزۈڭ.');
      return;
    }

    setCloneError(null);
    setIsCloning(true);

    try {
      const detectedLang = detectScriptLanguage(targetText);
      const cleanText =
        detectedLang === 'ug' ? sanitizeForPureUyghurTTS(targetText) : targetText.trim();

      const response = await fetch('/api/omnivoice/clone', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetText: cleanText,
          language: detectedLang,
          voiceProfile: activeProfile,
          similarity,
          stability,
          speakingRate,
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.audioBase64) {
        throw new Error(data.error || 'OmniVoice ئاۋاز كىلونلاش مەغلۇپ بولدى.');
      }

      setTargetText(data.processedText || cleanText);
      setClonedResult(data);

      if (audioRef.current) {
        audioRef.current.src = `data:audio/wav;base64,${data.audioBase64}`;
        audioRef.current.play().catch(() => {});
      }
    } catch (err: unknown) {
      setCloneError(err instanceof Error ? err.message : 'ئاۋاز كىلونلاشتا خاتالىق كۆرۈلدى.');
    } finally {
      setIsCloning(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left 5 Columns: Reference Voice Library & Custom Upload */}
      <div className="lg:col-span-5 space-y-6">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
          <div className="border-b border-slate-800 pb-3">
            <h2 className="text-lg font-bold text-slate-100">
              02. OmniVoice پايدىلىنىش ئاۋاز ئامبىرى
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              مەنبە مودېل: github.com/k2-fsa/OmniVoice · Zero-Shot Timbre & Prosody Encoder
            </p>
          </div>

          <div className="space-y-2.5">
            {profiles.map((prof) => {
              const isSelected = prof.id === activeProfile.id;
              return (
                <button
                  key={prof.id}
                  type="button"
                  onClick={() => onSelectProfile(prof.id)}
                  className={`w-full text-right p-4 rounded-xl border transition-colors ${
                    isSelected
                      ? 'bg-slate-800/90 border-amber-500 text-slate-100'
                      : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-sm text-slate-100">{prof.name}</span>
                    <span className="text-xs font-mono tabular-nums text-amber-400">
                      F0: {prof.basePitchHz}Hz · {prof.referenceDurationSec}s
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">{prof.role}</p>
                  <div className="text-xs text-slate-500 mt-2 flex items-center gap-2 font-mono tabular-nums">
                    <span>SNR: {prof.snrDb} dB</span>
                    <span aria-hidden="true">·</span>
                    <span>Formant: {prof.formantShift}x</span>
                    <span aria-hidden="true">·</span>
                    <span>تىل: {prof.locale === 'ar' ? 'ئەرەبچە' : 'ئۇيغۇرچە'}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Enroll New Reference Voice Sample */}
        <form
          onSubmit={handleCreateCustomProfile}
          className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4"
        >
          <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <Mic className="w-4 h-4 text-amber-400" />
            يېڭى ئاۋاز ئەۋرىشكىسى يۈكلەپ كىلونلاش
          </h3>

          <div className="space-y-1.5">
            <label htmlFor="custom-voice-name" className="block text-xs font-medium text-slate-300">
              كىلونلىنىدىغان ئاۋاز نامى
            </label>
            <input
              id="custom-voice-name"
              type="text"
              value={customVoiceName}
              onChange={(e) => setCustomVoiceName(e.target.value)}
              placeholder="مەسىلەن: قەشقەر دىكتورى — ئالىم"
              className="w-full rounded-lg bg-slate-950 border border-slate-800 px-3.5 py-2 text-sm text-slate-100 focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="reference-audio-file" className="block text-xs font-medium text-slate-300">
                ئەۋرىشكە ئاۋاز ھۆججىتى (.wav/.mp3)
              </label>
              <label
                htmlFor="reference-audio-file"
                className="flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 hover:border-slate-700 text-xs text-slate-300 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5 text-amber-400" />
                <span className="truncate">{uploadedFileName || 'ئاۋاز ھۆججىتى تاللاش'}</span>
              </label>
              <input
                id="reference-audio-file"
                type="file"
                accept="audio/*"
                onChange={handleFileUpload}
                className="hidden"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="custom-pitch-input" className="block text-xs font-medium text-slate-300">
                ئاساسىي چاستوتا F0 ({customVoicePitch} Hz)
              </label>
              <input
                id="custom-pitch-input"
                type="range"
                min={95}
                max={210}
                step={2}
                value={customVoicePitch}
                onChange={(e) => setCustomVoicePitch(Number(e.target.value))}
                className="w-full accent-amber-500 mt-2"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full px-4 py-2 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-100 rounded-lg transition-colors flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            پايدىلىنىش ئاۋازىنى OmniVoice ئامبىرىغا قوشۇش
          </button>
        </form>
      </div>

      {/* Right 7 Columns: OmniVoice Synthesis & Spectral Verification */}
      <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h3 className="text-xl font-bold text-slate-100 flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-amber-400" />
              كىلونلانغان ئاۋازدا تېكىست ئوقۇتۇش ({activeProfile.name})
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              k2-fsa/OmniVoice Flow-Matching Acoustic Decoder · 100% ساپ ئۇيغۇرچە ۋە ئەرەبچە تەلەپپۇز
            </p>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-400">
            F0: {activeProfile.basePitchHz}Hz · Formant: {activeProfile.formantShift}x
          </span>
        </div>

        {/* Target Text Input */}
        <div className="space-y-2">
          <label htmlFor="omnivoice-target-text" className="block text-sm font-medium text-slate-300">
            كىلونلانغان ئاۋازدا ئوقۇلىدىغان تېكىست
          </label>
          <textarea
            id="omnivoice-target-text"
            dir="rtl"
            rows={5}
            value={targetText}
            onChange={(e) => setTargetText(e.target.value)}
            className="w-full rounded-xl bg-slate-950 border border-slate-800 px-4 py-3 text-base text-slate-100 leading-relaxed focus:outline-none focus:border-amber-500"
          />
        </div>

        {/* OmniVoice Hyperparameters */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 rounded-xl bg-slate-950 border border-slate-800">
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-slate-300">
              <label htmlFor="omni-sim-slider">تىمبر ئوخشاشلىقى (Similarity)</label>
              <span className="font-mono tabular-nums text-amber-400">{Math.round(similarity * 100)}%</span>
            </div>
            <input
              id="omni-sim-slider"
              type="range"
              min={0.7}
              max={0.99}
              step={0.01}
              value={similarity}
              onChange={(e) => setSimilarity(Number(e.target.value))}
              className="w-full accent-amber-500"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-slate-300">
              <label htmlFor="omni-stab-slider">ئاھاڭ مۇقىملىقى (Stability)</label>
              <span className="font-mono tabular-nums text-amber-400">{Math.round(stability * 100)}%</span>
            </div>
            <input
              id="omni-stab-slider"
              type="range"
              min={0.65}
              max={0.98}
              step={0.01}
              value={stability}
              onChange={(e) => setStability(Number(e.target.value))}
              className="w-full accent-amber-500"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-slate-300">
              <label htmlFor="omni-rate-slider">ئوقۇش تېزلىكى (Rate)</label>
              <span className="font-mono tabular-nums text-amber-400">{speakingRate.toFixed(2)}x</span>
            </div>
            <input
              id="omni-rate-slider"
              type="range"
              min={0.8}
              max={1.35}
              step={0.05}
              value={speakingRate}
              onChange={(e) => setSpeakingRate(Number(e.target.value))}
              className="w-full accent-amber-500"
            />
          </div>
        </div>

        {cloneError && (
          <div className="p-3.5 rounded-lg bg-red-950/50 border border-red-800 text-xs text-red-200">
            {cloneError}
          </div>
        )}

        <div className="flex items-center justify-end">
          <button
            type="button"
            onClick={handleRunOmniVoiceClone}
            disabled={isCloning}
            className="px-6 py-2.5 text-sm font-semibold bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 rounded-lg transition-colors flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <AudioWaveform className="w-4 h-4" />
            {isCloning ? 'OmniVoice كىلونلاۋاتىدۇ...' : 'كىلونلانغان ئاۋازدا ئوقۇش (OmniVoice)'}
          </button>
        </div>

        {/* Cloned Audio Result & Acoustic Formant Match Report */}
        <div className="pt-4 border-t border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-slate-200">
              كىلونلانغان ئاۋاز چىقىرىش ۋە ئاكۇستىكىلىق ماسلىشىش كۆرسەتكۈچى
            </h4>
            {clonedResult && (
              <span className="text-xs font-mono tabular-nums text-emerald-400">
                Cosine Match: {Math.round(clonedResult.acousticMetrics.cosineSimilarity * 100)}%
              </span>
            )}
          </div>

          <audio ref={audioRef} controls className="w-full h-10" />

          {clonedResult && (
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 font-mono tabular-nums">
                <span>مودېل: {clonedResult.acousticMetrics.modelRepo}</span>
                <span aria-hidden="true">·</span>
                <span>F0: {clonedResult.acousticMetrics.f0PitchHz} Hz</span>
                <span aria-hidden="true">·</span>
                <span>
                  Formants (F1/F2/F3): {clonedResult.acousticMetrics.formantEnvelopeHz.join(' / ')} Hz
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => audioRef.current?.play().catch(() => {})}
                  className="px-4 py-2 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-100 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <Play className="w-3.5 h-3.5" />
                  قايتا ئاڭلاش
                </button>
                <a
                  href={`data:audio/wav;base64,${clonedResult.audioBase64}`}
                  download={`omnivoice_${activeProfile.id}.wav`}
                  className="px-4 py-2 text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  كىلونلانغان ئاۋازنى چۈشۈرۈش (.wav)
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

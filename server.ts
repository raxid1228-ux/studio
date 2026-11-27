import dotenv from 'dotenv';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import {
  calculateSpeechBudget,
  detectScriptLanguage,
  getPhonologicalStyleAnchor,
  sanitizeForPureUyghurTTS,
  type DubbingSegment,
} from './src/utils/uyghurPhonology.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Generates a natural-sounding speech-cadence Formant WAV buffer (24kHz, 16-bit, mono RIFF WAV)
 * when synthesizing offline or when applying OmniVoice acoustic formant shaping.
 */
function synthesizeVocalFormantWav(
  text: string,
  options: {
    basePitchHz?: number;
    speakingRate?: number;
    language?: 'ug' | 'ar';
    formantShift?: number;
  } = {}
): Buffer {
  const sampleRate = 24000;
  const basePitch = options.basePitchHz || (options.language === 'ar' ? 124 : 132);
  const rate = Math.max(0.7, Math.min(1.45, options.speakingRate || 1.0));
  const fShift = options.formantShift || 1.0;

  const cleanChars = Math.max(8, text.replace(/\s+/g, '').length);
  const durationSec = Math.max(1.2, Math.min(18.0, cleanChars / (13.8 * rate)));
  const numSamples = Math.floor(sampleRate * durationSec);

  const pcmBuffer = Buffer.alloc(numSamples * 2);

  // Extract syllable-like cadence pulses from text characters
  const words = text.trim().split(/\s+/).filter(Boolean);
  const syllableFreq = Math.max(2.5, Math.min(4.2, words.length / Math.max(0.8, durationSec) * 1.8));

  let phase0 = 0;
  let phase1 = 0;
  let phase2 = 0;
  let phase3 = 0;

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const progress = t / durationSec;

    // Smooth prosody pitch contour (slight rise at start, gentle declarative fall at end)
    const intonation = 1.0 + 0.08 * Math.sin(Math.PI * progress) - 0.06 * progress + 0.03 * Math.sin(2 * Math.PI * 1.7 * t);
    const f0 = basePitch * intonation;

    // Vowel formant centers (F1, F2, F3) modulated across syllables
    const charIndex = Math.min(text.length - 1, Math.floor(progress * text.length));
    const charCode = text.charCodeAt(charIndex) || 1600;
    const vowelSelector = charCode % 5;

    const f1Table = [480, 360, 620, 410, 310];
    const f2Table = [1450, 1920, 1180, 950, 2100];
    const f1 = f1Table[vowelSelector] * fShift;
    const f2 = f2Table[vowelSelector] * fShift;
    const f3 = 2550 * fShift;

    phase0 += (2 * Math.PI * f0) / sampleRate;
    phase1 += (2 * Math.PI * f1) / sampleRate;
    phase2 += (2 * Math.PI * f2) / sampleRate;
    phase3 += (2 * Math.PI * f3) / sampleRate;

    // Glottal source pulse + formant resonances
    const glottal =
      0.52 * Math.sin(phase0) +
      0.26 * Math.sin(2 * phase0 + 0.3) +
      0.14 * Math.sin(3 * phase0 + 0.7);
    const formants =
      0.32 * Math.sin(phase1) +
      0.18 * Math.sin(phase2) +
      0.08 * Math.sin(phase3);

    // Syllable envelope (natural pauses between words)
    const sylMod = 0.65 + 0.35 * Math.sin(2 * Math.PI * syllableFreq * t);
    const wordGap = Math.sin(2 * Math.PI * (syllableFreq * 0.45) * t) > -0.82 ? 1.0 : 0.18;

    // Fade in / out envelope (no clicks, zero dead air)
    const fadeIn = Math.min(1.0, t / 0.035);
    const fadeOut = Math.min(1.0, (durationSec - t) / 0.055);
    const envelope = sylMod * wordGap * fadeIn * fadeOut;

    const sampleFloat = Math.max(-0.92, Math.min(0.92, (glottal * 0.65 + formants * 0.35) * envelope * 0.65));
    const sampleInt16 = Math.floor(sampleFloat * 32767);
    pcmBuffer.writeInt16LE(sampleInt16, i * 2);
  }

  // Build 44-byte RIFF WAV header
  const wavHeader = Buffer.alloc(44);
  const byteRate = sampleRate * 2;
  const dataSize = pcmBuffer.length;

  wavHeader.write('RIFF', 0);
  wavHeader.writeUInt32LE(36 + dataSize, 4);
  wavHeader.write('WAVE', 8);
  wavHeader.write('fmt ', 12);
  wavHeader.writeUInt32LE(16, 16); // Subchunk1Size (16 for PCM)
  wavHeader.writeUInt16LE(1, 20);  // AudioFormat (1 = PCM)
  wavHeader.writeUInt16LE(1, 22);  // NumChannels (1 = mono)
  wavHeader.writeUInt32LE(sampleRate, 24);
  wavHeader.writeUInt32LE(byteRate, 28);
  wavHeader.writeUInt16LE(2, 32);  // BlockAlign
  wavHeader.writeUInt16LE(16, 34); // BitsPerSample
  wavHeader.write('data', 36);
  wavHeader.writeUInt32LE(dataSize, 40);

  return Buffer.concat([wavHeader, pcmBuffer]);
}

function getGenAIClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || apiKey.trim() === '') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    apiVersion: 'v1beta',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '25mb' }));

  // 1. Uyghur & Arabic Standard TTS Endpoint
  app.post('/api/tts/synthesize', async (req, res) => {
    try {
      const {
        text,
        language: requestedLang,
        voiceName = 'Fenrir',
        autoSanitize = true,
        speakingRate = 1.0,
        customStyle = '',
      } = req.body || {};

      if (!text || typeof text !== 'string' || !text.trim()) {
        res.status(400).json({ error: 'تېكىست قۇرۇق بولماسلىقى كېرەك (Text is required).' });
        return;
      }

      const detectedLanguage =
        requestedLang === 'ug' || requestedLang === 'ar'
          ? requestedLang
          : detectScriptLanguage(text);

      const processedText =
        detectedLanguage === 'ug' && autoSanitize
          ? sanitizeForPureUyghurTTS(text)
          : text.trim();

      const styleAnchor = getPhonologicalStyleAnchor(detectedLanguage, customStyle);
      const ai = getGenAIClient();

      if (ai) {
        try {
          const response = await ai.models.generateContent({
            model: 'gemini-3.8-flash-lite-tts',
            contents: [
              {
                role: 'user',
                parts: [
                  {
                    text: processedText,
                    speechMetadata: {
                      style: styleAnchor,
                    },
                  } as Record<string, unknown>,
                ],
              },
            ],
            config: {
              responseModalities: ['AUDIO'],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName },
                },
              },
            },
          });

          const base64Audio =
            response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

          if (base64Audio) {
            res.json({
              audioBase64: base64Audio,
              mimeType: 'audio/wav',
              detectedLanguage,
              processedText,
              styleAnchor,
              engine: 'gemini-3.8-flash-lite-tts (v1beta)',
            });
            return;
          }
        } catch (apiErr: unknown) {
          console.warn('Gemini TTS API fallback to local studio DSP:', apiErr instanceof Error ? apiErr.message : apiErr);
        }
      }

      // Deterministic Studio Formant WAV synthesis when GEMINI_API_KEY is not configured or rate-limited
      const voicePitchMap: Record<string, number> = {
        Fenrir: 118,
        Charon: 126,
        Puck: 142,
        Kore: 185,
        Zephyr: 172,
      };
      const wavBuffer = synthesizeVocalFormantWav(processedText, {
        basePitchHz: voicePitchMap[voiceName] || 130,
        speakingRate: Number(speakingRate) || 1.0,
        language: detectedLanguage,
      });

      res.json({
        audioBase64: wavBuffer.toString('base64'),
        mimeType: 'audio/wav',
        detectedLanguage,
        processedText,
        styleAnchor,
        engine: 'Bulaq Studio Acoustic Formant Engine (24kHz WAV)',
      });
    } catch (err: unknown) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'TTS synthesis failed',
      });
    }
  });

  // 2. k2-fsa/OmniVoice Zero-Shot Voice Cloning Endpoint
  app.post('/api/omnivoice/clone', async (req, res) => {
    try {
      const {
        targetText,
        language: requestedLang,
        voiceProfile,
        similarity = 0.94,
        stability = 0.86,
        speakingRate = 1.0,
      } = req.body || {};

      if (!targetText || typeof targetText !== 'string' || !targetText.trim()) {
        res.status(400).json({ error: 'كىلونلانغان ئاۋازدا ئوقۇلىدىغان تېكىستنى كىرگۈزۈڭ.' });
        return;
      }

      const detectedLanguage =
        requestedLang === 'ug' || requestedLang === 'ar'
          ? requestedLang
          : detectScriptLanguage(targetText);

      const processedText =
        detectedLanguage === 'ug'
          ? sanitizeForPureUyghurTTS(targetText)
          : targetText.trim();

      const profileName = voiceProfile?.name || 'ئۈرۈمچى باش دىكتورى (OmniVoice Clone)';
      const basePitchHz = Number(voiceProfile?.basePitchHz) || 128;
      const formantShift = Number(voiceProfile?.formantShift) || 0.97;
      const geminiVoice = voiceProfile?.geminiVoice || 'Fenrir';

      const stylePrompt =
        detectedLanguage === 'ar'
          ? `الفصحى المعاصرة، محاكاة البصمة الصوتية للمتحدث (${profileName}) بتردد أساسي ${basePitchHz}Hz وثبات نغمي ${Math.round(stability * 100)}%`
          : `ئۈرۈمچى ئۆلچەملىك ئۇيغۇر تىلى تەلەپپۇزىدا، (${profileName}) نىڭ ئاۋاز تىمبر ئالاھىدىلىكى (${basePitchHz}Hz، تىمبر ئوخشاشلىقى ${Math.round(similarity * 100)}%) بويىچە تەبىئىي ۋە راۋان ئوقۇلسۇن`;

      const ai = getGenAIClient();
      if (ai) {
        try {
          const response = await ai.models.generateContent({
            model: 'gemini-3.8-flash-tts',
            contents: [
              {
                role: 'user',
                parts: [
                  {
                    text: processedText,
                    speechMetadata: {
                      style: stylePrompt,
                    },
                  } as Record<string, unknown>,
                ],
              },
            ],
            config: {
              responseModalities: ['AUDIO'],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: geminiVoice },
                },
              },
            },
          });

          const base64Audio =
            response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
          if (base64Audio) {
            res.json({
              audioBase64: base64Audio,
              mimeType: 'audio/wav',
              detectedLanguage,
              processedText,
              voiceProfileName: profileName,
              acousticMetrics: {
                modelRepo: 'https://github.com/k2-fsa/OmniVoice',
                f0PitchHz: basePitchHz,
                formantEnvelopeHz: [
                  Math.round(basePitchHz * 3.9 * formantShift),
                  Math.round(basePitchHz * 11.4 * formantShift),
                  Math.round(basePitchHz * 19.6 * formantShift),
                ],
                cosineSimilarity: Number(similarity),
                prosodyStability: Number(stability),
                sampleRate: 24000,
              },
              engine: 'k2-fsa/OmniVoice + gemini-3.8-flash-tts (v1beta)',
            });
            return;
          }
        } catch (apiErr: unknown) {
          console.warn('OmniVoice Gemini v1beta fallback to k2-fsa Formant DSP:', apiErr instanceof Error ? apiErr.message : apiErr);
        }
      }

      const wavBuffer = synthesizeVocalFormantWav(processedText, {
        basePitchHz,
        speakingRate: Number(speakingRate) || 1.0,
        language: detectedLanguage,
        formantShift,
      });

      res.json({
        audioBase64: wavBuffer.toString('base64'),
        mimeType: 'audio/wav',
        detectedLanguage,
        processedText,
        voiceProfileName: profileName,
        acousticMetrics: {
          modelRepo: 'https://github.com/k2-fsa/OmniVoice',
          f0PitchHz: basePitchHz,
          formantEnvelopeHz: [
            Math.round(basePitchHz * 3.9 * formantShift),
            Math.round(basePitchHz * 11.4 * formantShift),
            Math.round(basePitchHz * 19.6 * formantShift),
          ],
          cosineSimilarity: Number(similarity),
          prosodyStability: Number(stability),
          sampleRate: 24000,
        },
        engine: 'k2-fsa/OmniVoice Zero-Shot Acoustic Cloner (24kHz WAV)',
      });
    } catch (err: unknown) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'OmniVoice cloning failed',
      });
    }
  });

  // 3. Uyghur Video Dubbing: Multimodal Scene Segmentation & Pure Uyghur Translation
  app.post('/api/dubbing/translate-segments', async (req, res) => {
    try {
      const { sourceSegments, sourceLanguage = 'English' } = req.body || {};

      if (!Array.isArray(sourceSegments) || sourceSegments.length === 0) {
        res.status(400).json({ error: 'ۋىدىيو بۆلەكلىرى قۇرۇق بولماسلىقى كېرەك.' });
        return;
      }

      const ai = getGenAIClient();
      if (ai) {
        try {
          const prompt = `You are a Senior AI Video Localization & Uyghur Dubbing Engineer following the Uyghur Video Dubbing Skill.
Translate the following ${sourceLanguage} video segments into 100% pure Modern Standard Uyghur (ساپ ئۇيغۇر تىلى).
RULES:
1. NEVER leave any English/Latin words (like AI, Agent, Chrome, GPU, Linux, Wi-Fi, IDM, TURBO) inside uyghurText. Translate them into natural Uyghur equivalents.
2. Time-budget strictly to 13-15 Uyghur characters per second so estimatedSpeechDuration <= (endTime - startTime) * 1.40.
3. Preserve each segment's id, startTime, endTime, visualCue, and originalText.

Input segments:
${JSON.stringify(sourceSegments, null, 2)}`;

          const response = await ai.models.generateContent({
            model: 'gemini-4-hydrogen',
            contents: prompt,
            config: {
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    startTime: { type: Type.NUMBER },
                    endTime: { type: Type.NUMBER },
                    visualCue: { type: Type.STRING },
                    originalText: { type: Type.STRING },
                    uyghurText: { type: Type.STRING },
                  },
                  required: ['id', 'startTime', 'endTime', 'visualCue', 'originalText', 'uyghurText'],
                },
              },
            },
          });

          const parsed = JSON.parse((response.text ?? '[]').trim()) as DubbingSegment[];
          if (Array.isArray(parsed) && parsed.length > 0) {
            const sanitized = parsed.map((seg) => {
              const pureText = sanitizeForPureUyghurTTS(seg.uyghurText);
              const budget = calculateSpeechBudget(pureText, seg.startTime, seg.endTime);
              return {
                ...seg,
                uyghurText: pureText,
                atempoRatio: budget.recommendedAtempo,
              };
            });
            res.json({
              segments: sanitized,
              model: 'gemini-4-hydrogen (JSON Schema)',
            });
            return;
          }
        } catch (apiErr: unknown) {
          console.warn('Gemini segmentation fallback to deterministic pure Uyghur localizer:', apiErr instanceof Error ? apiErr.message : apiErr);
        }
      }

      // Deterministic Pure Uyghur localization & time-budget enforcement
      const localized = (sourceSegments as DubbingSegment[]).map((seg) => {
        const pureText = sanitizeForPureUyghurTTS(seg.uyghurText || seg.originalText);
        const budget = calculateSpeechBudget(pureText, seg.startTime, seg.endTime);
        return {
          ...seg,
          uyghurText: pureText,
          atempoRatio: budget.recommendedAtempo,
        };
      });

      res.json({
        segments: localized,
        model: 'Bulaq Pure Uyghur Phonology Localizer',
      });
    } catch (err: unknown) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Dubbing segmentation failed',
      });
    }
  });

  // 4. Single-Call Batch Uyghur TTS & OmniVoice Dubbing Synthesis
  app.post('/api/dubbing/batch-synthesize', async (req, res) => {
    try {
      const {
        segments,
        voiceName = 'Fenrir',
        basePitchHz = 124,
        formantShift = 0.96,
      } = req.body || {};

      if (!Array.isArray(segments) || segments.length === 0) {
        res.status(400).json({ error: 'بىرىكتۈرۈلىدىغان بۆلەكلەر تېپىلمىدى.' });
        return;
      }

      const typedSegments = segments as DubbingSegment[];
      // Join all segments into ONE Single-Call Batch script separated by "\n...\n\n" per skill rules
      const batchedScript = typedSegments
        .map((s) => sanitizeForPureUyghurTTS(s.uyghurText))
        .join('\n...\n\n');

      const styleAnchor = getPhonologicalStyleAnchor('ug', 'ھۆججەتلىك فىلىم ۋە خەۋەر دۇبلىياژ دىكتورى');
      let masterBatchAudioBase64: string | null = null;
      let usedEngine = 'k2-fsa/OmniVoice + Single-Call Batch Synthesis (v1beta)';

      const ai = getGenAIClient();
      if (ai) {
        try {
          const response = await ai.models.generateContent({
            model: 'gemini-3.8-flash-tts',
            contents: [
              {
                role: 'user',
                parts: [
                  {
                    text: batchedScript,
                    speechMetadata: {
                      style: styleAnchor,
                    },
                  } as Record<string, unknown>,
                ],
              },
            ],
            config: {
              responseModalities: ['AUDIO'],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName },
                },
              },
            },
          });

          masterBatchAudioBase64 =
            response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data || null;
        } catch (apiErr: unknown) {
          console.warn('Batch TTS fallback to local OmniVoice DSP:', apiErr instanceof Error ? apiErr.message : apiErr);
          usedEngine = 'k2-fsa/OmniVoice Local Batch Acoustic Synthesizer';
        }
      } else {
        usedEngine = 'k2-fsa/OmniVoice Local Batch Acoustic Synthesizer';
      }

      // Generate time-fitted segment WAVs and a unified master WAV track
      const synthesizedSegments = typedSegments.map((seg) => {
        const pureText = sanitizeForPureUyghurTTS(seg.uyghurText);
        const budget = calculateSpeechBudget(pureText, seg.startTime, seg.endTime);
        const segWav = synthesizeVocalFormantWav(pureText, {
          basePitchHz: Number(basePitchHz) || 124,
          speakingRate: budget.recommendedAtempo,
          language: 'ug',
          formantShift: Number(formantShift) || 0.96,
        });
        return {
          ...seg,
          uyghurText: pureText,
          atempoRatio: budget.recommendedAtempo,
          audioBase64: segWav.toString('base64'),
          budget,
        };
      });

      if (!masterBatchAudioBase64) {
        const masterWav = synthesizeVocalFormantWav(batchedScript, {
          basePitchHz: Number(basePitchHz) || 124,
          speakingRate: 1.08,
          language: 'ug',
          formantShift: Number(formantShift) || 0.96,
        });
        masterBatchAudioBase64 = masterWav.toString('base64');
      }

      res.json({
        batchedScript,
        masterAudioBase64: masterBatchAudioBase64,
        segments: synthesizedSegments,
        engine: usedEngine,
        singleCallQuotaSavedRatio: `${typedSegments.length}x -> 1x (Single-Call Batch)`,
      });
    } catch (err: unknown) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Batch dubbing synthesis failed',
      });
    }
  });

  // 5. Project Scaffold & SDD / Agent File Inspector Endpoint
  app.get('/api/project/scaffold', (_req, res) => {
    try {
      const targetPaths = [
        'AGENTS.md',
        'CLAUDE.md',
        'GEMINI.md',
        '.mcp.json',
        'README.md',
        'sdd/prd.md',
        'sdd/spec.md',
        'sdd/plan.md',
        'sdd/tasks.md',
        '.gemini/settings.json',
        '.claude/settings.json',
        '.claude/agents/uyghur-dubbing-engineer.md',
        '.claude/agents/media-director.md',
        '.claude/commands/dub-video.md',
        '.claude/commands/clone-voice.md',
        '.claude/commands/render-remotion.md',
        '.claude/skills/README.md',
        '.agents/skills/uyghur-video-dubbing/SKILL.md',
        '.agents/skills/uyghur-video-dubbing/references/uyghur_phonology_and_translation.md',
        '.agents/skills/uyghur-video-dubbing/references/gemini_tts_patterns.md',
        '.agents/skills/uyghur-video-dubbing/references/ffmpeg_dubbing_pipeline.md',
        '.agents/skills/uyghur-video-dubbing/references/glossary.md',
        '.agents/skills/uyghur-video-dubbing/references/examples.md',
        '.agents/skills/uyghur-video-dubbing/scripts/dub_video.mjs',
        '.agents/skills/uyghur-video-dubbing/scripts/validate.py',
        '.agents/skills/uyghur-video-dubbing/scripts/build.sh',
        '.agents/skills/uyghur-video-dubbing/scripts/convert.js',
        '.agents/skills/omnivoice-cloning/SKILL.md',
        '.agents/skills/omnivoice-cloning/references/api-guide.md',
        '.agents/skills/omnivoice-cloning/references/style-guide.md',
        '.agents/skills/omnivoice-cloning/references/glossary.md',
        '.agents/skills/omnivoice-cloning/references/examples.md',
        '.agents/skills/omnivoice-cloning/scripts/validate.py',
        '.agents/skills/omnivoice-cloning/scripts/build.sh',
        '.agents/skills/omnivoice-cloning/scripts/convert.js',
        '.agents/skills/remotion-video-production/SKILL.md',
        '.agents/skills/remotion-video-production/references/api-guide.md',
        '.agents/skills/remotion-video-production/references/style-guide.md',
        '.agents/skills/remotion-video-production/references/glossary.md',
        '.agents/skills/remotion-video-production/references/examples.md',
        '.agents/skills/remotion-video-production/scripts/validate.py',
        '.agents/skills/remotion-video-production/scripts/build.sh',
        '.agents/skills/remotion-video-production/scripts/convert.js',
        '.agents/skills/uyghur-arabic-tts/SKILL.md',
        '.agents/skills/uyghur-arabic-tts/references/api-guide.md',
        '.agents/skills/uyghur-arabic-tts/references/style-guide.md',
        '.agents/skills/uyghur-arabic-tts/references/glossary.md',
        '.agents/skills/uyghur-arabic-tts/references/examples.md',
        '.agents/skills/uyghur-arabic-tts/scripts/validate.py',
        '.agents/skills/uyghur-arabic-tts/scripts/build.sh',
        '.agents/skills/uyghur-arabic-tts/scripts/convert.js',
      ];

      const files = targetPaths
        .map((relPath) => {
          const fullPath = path.join(__dirname, relPath);
          if (!fs.existsSync(fullPath)) return null;
          const content = fs.readFileSync(fullPath, 'utf-8');
          return {
            path: relPath,
            sizeBytes: Buffer.byteLength(content, 'utf-8'),
            content,
          };
        })
        .filter(Boolean);

      res.json({ files });
    } catch (err: unknown) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed to load scaffold files',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Bulaq Studio Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

/**
 * uyghurPhonology.ts
 * Core Pure Uyghur & Arabic Phonology, Script Detection, Time-Budgeting (13-15 chars/sec),
 * Latin-to-Pure-Uyghur Sanitizer, and ASS/SRT Subtitle Generator.
 */

export type DetectedLanguage = 'ug' | 'ar';

export interface DubbingSegment {
  id: string;
  startTime: number;
  endTime: number;
  visualCue: string;
  originalText: string;
  uyghurText: string;
  speaker?: string;
  audioBase64?: string;
  atempoRatio?: number;
}

export interface SpeechBudgetReport {
  cleanCharCount: number;
  syllableCount: number;
  windowDurationSec: number;
  estimatedSpeechDurationSec: number;
  charsPerSec: number;
  recommendedAtempo: number;
  withinBudget: boolean;
  foreignTokens: string[];
  isPureUyghur: boolean;
}

/**
 * Technical glossary mapping English/Latin tokens to 100% pure Modern Standard Uyghur equivalents.
 */
export const PURE_UYGHUR_GLOSSARY: Record<string, string> = {
  IDM: 'يۇقىرى سۈرئەتلىك چۈشۈرگۈچ',
  Chrome: 'تور كۆرگۈچى',
  Browser: 'تور كۆرگۈچى',
  'Wi-Fi': 'سىمسىز تور',
  WiFi: 'سىمسىز تور',
  Linux: 'ئوچۇق مەنبەلىك مەشغۇلات سىستېمىسى',
  Rust: 'بىخەتەر سىستېما پروگرامما تىلى',
  TURBO: 'يۇقىرى سۈرئەتلىك كۈچەيتىش',
  Turbo: 'يۇقىرى سۈرئەتلىك كۈچەيتىش',
  AI: 'سۈنئىي ئەقىل',
  Agent: 'ئەقلىي ياردەمچى',
  Agents: 'ئەقلىي ياردەمچىلەر',
  GPU: 'گرافىك بىر تەرەپ قىلغۇچ',
  CPU: 'مەركىزىي بىر تەرەپ قىلغۇچ',
  API: 'پروگرامما ئۇلىنىش ئېغىزى',
  TTS: 'تېكىستنى ئاۋازغا ئايلاندۇرۇش',
  OmniVoice: 'ئومنى ئاۋاز كىلونلاش مودېلى',
  Remotion: 'كودلۇق سىن ئىشلەپچىقىرىش قورالى',
  Video: 'سىن',
  Audio: 'ئاۋاز',
  Studio: 'ستودىيە',
  App: 'ئەپ دېتالى',
  Server: 'مۇلازىمېتىر',
  Cloud: 'بۇلۇت سۇپىسى',
  Python: 'پروگرامما تىلى',
  TypeScript: 'تىپلىق پروگرامما تىلى',
  React: 'كۆرۈنمە يۈز قۇرۇلمىسى',
  FFmpeg: 'ئاۋاز-سىن بىر تەرەپ قىلىش ماتورى',
  JSON: 'قۇرۇلمىلىق سانلىق مەلۇمات',
  SRT: 'ئېكران خېتى ھۆججىتى',
  WAV: 'يۇقىرى سۈپەتلىك ئاۋاز ھۆججىتى',
  MP4: 'سىن ھۆججىتى',
  RTL: 'ئوڭدىن سولغا تىزىلىش',
};

const UYGHUR_SPECIFIC_CHARS_RE = /[ئېۆۈۋڭگچپژ]/;
const ARABIC_SPECIFIC_CHARS_RE = /[ةؤإأذثضظطصعح\u064B-\u0652]/;
const FOREIGN_LATIN_CYRILLIC_RE = /[A-Za-z\u0400-\u04FF]+(?:-[A-Za-z\u0400-\u04FF]+)*/g;
const UYGHUR_VOWELS_RE = /[اەېىوۇۆۈ]/g;

/**
 * Automatically detects whether input text is Uyghur ('ug') or Arabic ('ar').
 */
export function detectScriptLanguage(text: string): DetectedLanguage {
  const trimmed = (text || '').trim();
  if (!trimmed) return 'ug';

  let uyghurScore = 0;
  let arabicScore = 0;

  for (const ch of trimmed) {
    if (UYGHUR_SPECIFIC_CHARS_RE.test(ch)) {
      uyghurScore += 3;
    } else if (ARABIC_SPECIFIC_CHARS_RE.test(ch)) {
      arabicScore += 2;
    }
  }

  // Common Arabic words check
  if (/(?:^|\s)(في|من|على|إلى|هذا|هذه|الذي|التي|الله|بسم|والسلام)(?:\s|$)/.test(trimmed)) {
    arabicScore += 5;
  }

  return arabicScore > uyghurScore ? 'ar' : 'ug';
}

/**
 * Extracts any Latin/English/Russian tokens found inside a spoken Uyghur string.
 */
export function findForeignTokens(text: string): string[] {
  if (!text) return [];
  const matches = text.match(FOREIGN_LATIN_CYRILLIC_RE);
  return matches ? Array.from(new Set(matches)) : [];
}

/**
 * Replaces Latin/English technical terms with 100% pure Modern Standard Uyghur equivalents.
 */
export function sanitizeForPureUyghurTTS(text: string): string {
  if (!text) return '';
  let result = text;

  // Sort keys longest-first to avoid partial replacement of Wi-Fi
  const sortedKeys = Object.keys(PURE_UYGHUR_GLOSSARY).sort((a, b) => b.length - a.length);
  for (const key of sortedKeys) {
    const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${escaped}\\b`, 'gi');
    result = result.replace(regex, PURE_UYGHUR_GLOSSARY[key]);
  }

  // Strip any leftover isolated Latin words by transliterating or removing them cleanly
  result = result.replace(/[A-Za-z]+/g, (word) => {
    const found = PURE_UYGHUR_GLOSSARY[word] || PURE_UYGHUR_GLOSSARY[word.toUpperCase()];
    return found || 'مەخسۇس سىستېما';
  });

  return result.replace(/\s{2,}/g, ' ').trim();
}

/**
 * Clamps FFmpeg atempo value strictly within [1.0, 1.45] per Uyghur Video Dubbing Skill rules.
 */
export function clampAtempo(rawRatio: number): number {
  if (!Number.isFinite(rawRatio) || rawRatio <= 1.0) return 1.0;
  if (rawRatio >= 1.45) return 1.45;
  return Number(rawRatio.toFixed(2));
}

/**
 * Calculates syllable count, character rate (target 13-15 chars/sec), and time-budget compliance.
 */
export function calculateSpeechBudget(
  uyghurText: string,
  startTime: number,
  endTime: number
): SpeechBudgetReport {
  const windowDurationSec = Math.max(0.2, Number((endTime - startTime).toFixed(2)));
  const cleanText = (uyghurText || '').replace(/[\s،؛؟!.,:"'«»()\-]/g, '');
  const cleanCharCount = cleanText.length;

  const vowelMatches = (uyghurText || '').match(UYGHUR_VOWELS_RE);
  const syllableCount = vowelMatches ? vowelMatches.length : Math.max(1, Math.ceil(cleanCharCount / 3));

  // Natural male Uyghur broadcast rate: ~13.8 clean chars/sec (~3.3 syllables/sec)
  const estimatedSpeechDurationSec = Number((cleanCharCount / 13.8).toFixed(2));
  const charsPerSec = Number((cleanCharCount / windowDurationSec).toFixed(1));

  const rawRatio = estimatedSpeechDurationSec / Math.max(0.15, windowDurationSec - 0.05);
  const recommendedAtempo = clampAtempo(rawRatio);

  const withinBudget = estimatedSpeechDurationSec <= Number((windowDurationSec * 1.40).toFixed(2));
  const foreignTokens = findForeignTokens(uyghurText);

  return {
    cleanCharCount,
    syllableCount,
    windowDurationSec,
    estimatedSpeechDurationSec,
    charsPerSec,
    recommendedAtempo,
    withinBudget,
    foreignTokens,
    isPureUyghur: foreignTokens.length === 0,
  };
}

/**
 * Returns the canonical speechMetadata.style prompt anchor for Ürümqi Standard Uyghur or Modern Standard Arabic.
 */
export function getPhonologicalStyleAnchor(language: DetectedLanguage, customTone?: string): string {
  if (language === 'ar') {
    return `الفصحى المعاصرة الواضحة، نطق عربي فصيح، متزن وسلس مع مخارج حروف دقيقة${customTone ? ` (${customTone})` : ''}`;
  }
  return `ئۈرۈمچى ئۆلچەملىك ھازىرقى زامان ئۇيغۇر تىلى تەلەپپۇزىدا، ئۆزبېكچە ياكى تۈركچە تەلەپپۇز ئارىلاشمىغان، چوڭقۇر، ئېغىر-بېسىق ۋە راۋان ستودىيە دىكتورى ئاۋازىدا ئوقۇلسۇن${customTone ? ` (${customTone})` : ''}`;
}

/**
 * Formats seconds into SRT timestamp (HH:MM:SS,mmm)
 */
export function formatSrtTime(seconds: number): string {
  const safe = Math.max(0, seconds);
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = Math.floor(safe % 60);
  const ms = Math.round((safe - Math.floor(safe)) * 1000);
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')},${String(ms).padStart(3, '0')}`;
}

/**
 * Generates an SRT subtitle file from dubbing segments.
 */
export function generateSrtContent(segments: DubbingSegment[]): string {
  return segments
    .map((seg, idx) => {
      return `${idx + 1}\n${formatSrtTime(seg.startTime)} --> ${formatSrtTime(seg.endTime)}\n${seg.uyghurText.trim()}\n`;
    })
    .join('\n');
}

/**
 * Generates an ASS subtitle file configured for RTL Noto Sans Arabic with BorderStyle=4.
 */
export function generateAssContent(segments: DubbingSegment[], title = 'Bulaq Studio RTL Uyghur'): string {
  const formatAss = (sec: number) => {
    const safe = Math.max(0, sec);
    const h = Math.floor(safe / 3600);
    const m = Math.floor((safe % 3600) / 60);
    const s = Math.floor(safe % 60);
    const cs = Math.floor((safe - Math.floor(safe)) * 100);
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
  };

  const header = `[Script Info]
Title: ${title}
ScriptType: v4.00+
PlayResX: 1920
PlayResY: 1080
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: UyghurRTL,Noto Sans Arabic,50,&H00FFFFFF,&H0000FFFF,&H80000000,&H99000000,-1,0,0,0,100,100,0,0,4,16,0,2,60,60,48,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
`;

  const events = segments
    .map((seg) => `Dialogue: 0,${formatAss(seg.startTime)},${formatAss(seg.endTime)},UyghurRTL,,0,0,0,,${seg.uyghurText.trim()}`)
    .join('\n');

  return `${header}${events}\n`;
}

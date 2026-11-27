import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateSpeechBudget,
  clampAtempo,
  detectScriptLanguage,
  findForeignTokens,
  formatSrtTime,
  generateAssContent,
  generateSrtContent,
  getPhonologicalStyleAnchor,
  sanitizeForPureUyghurTTS,
} from '../src/utils/uyghurPhonology';

test('detectScriptLanguage accurately distinguishes Uyghur and Arabic scripts', () => {
  const uyghurSample = 'ئەسسالامۇ ئەلەيكۇم! بۇلاق ستودىيەسى يۇقىرى سۈپەتلىك ئاۋاز ھاسىل قىلىدۇ.';
  const arabicSample = 'بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ، هَذَا نَصٌّ عَرَبِيٌّ فَصِيحٌ فِي اسْتُودْيُو بُولَاق.';

  assert.equal(detectScriptLanguage(uyghurSample), 'ug');
  assert.equal(detectScriptLanguage(arabicSample), 'ar');
});

test('sanitizeForPureUyghurTTS removes all Latin tokens and converts to pure Uyghur', () => {
  const raw = 'بىز Chrome تور كۆرگۈچتە AI Agent ۋە Linux بىلەن TURBO سۈرئەتتە ئىشلەيمىز.';
  const beforeTokens = findForeignTokens(raw);
  assert.equal(beforeTokens.length, 5);

  const sanitized = sanitizeForPureUyghurTTS(raw);
  const afterTokens = findForeignTokens(sanitized);
  assert.equal(afterTokens.length, 0);
  assert.ok(sanitized.includes('تور كۆرگۈچى'));
  assert.ok(sanitized.includes('سۈنئىي ئەقىل'));
});

test('clampAtempo enforces [1.0, 1.45] bounds per Uyghur Video Dubbing Skill', () => {
  assert.equal(clampAtempo(0.85), 1.0);
  assert.equal(clampAtempo(1.22), 1.22);
  assert.equal(clampAtempo(1.75), 1.45);
});

test('calculateSpeechBudget verifies 13-15 chars/sec budget and pure Uyghur flag', () => {
  const pureSegText = 'بۇ يېڭى ئەۋلاد سۈنئىي ئەقىل ستودىيەسى ناھايىتى تېز ئىشلەيدۇ.';
  const report = calculateSpeechBudget(pureSegText, 0.0, 4.0);
  assert.equal(report.isPureUyghur, true);
  assert.equal(report.withinBudget, true);
  assert.ok(report.recommendedAtempo >= 1.0 && report.recommendedAtempo <= 1.45);
});

test('generateSrtContent and generateAssContent produce valid RTL subtitle markup', () => {
  const segments = [
    {
      id: 'seg-1',
      startTime: 0,
      endTime: 3.5,
      visualCue: 'ئېكران بېشى',
      originalText: 'Welcome to Bulaq Studio',
      uyghurText: 'بۇلاق ستودىيەسىگە خۇش كەپسىز',
    },
  ];
  const srt = generateSrtContent(segments);
  const ass = generateAssContent(segments);

  assert.equal(formatSrtTime(3.5), '00:00:03,500');
  assert.ok(srt.includes('00:00:00,000 --> 00:00:03,500'));
  assert.ok(ass.includes('Noto Sans Arabic'));
  assert.ok(ass.includes('BorderStyle, Outline'));
});

test('getPhonologicalStyleAnchor returns Ürümqi Standard Uyghur or Fusha Arabic anchor', () => {
  assert.ok(getPhonologicalStyleAnchor('ug').includes('ئۈرۈمچى'));
  assert.ok(getPhonologicalStyleAnchor('ar').includes('الفصحى'));
});

import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createHighlightRecommendations,
  normalizeSemanticHighlights,
  parseFfmpegSignals,
  snapClipToSilence,
} from './shorts-analysis.cjs';

test('parses scene timestamps and closed or trailing silence ranges', () => {
  const signals = parseFfmpegSignals(
    'pts_time:1.250\nsilence_start: 2.000\nsilence_end: 3.200\npts_time:4.500\nsilence_start: 5.000',
    8,
  );

  assert.deepEqual(signals.sceneChanges, [1.25, 4.5]);
  assert.deepEqual(signals.silenceRanges, [
    { start: 2, end: 3.2 },
    { start: 5, end: 8 },
  ]);
});

test('snaps clip boundaries to nearby silence while preserving at least 80% of its duration', () => {
  assert.deepEqual(
    snapClipToSilence(22, 67, [{ start: 20, end: 24 }, { start: 65, end: 68 }]),
    { start: 24, end: 65 },
  );
  assert.deepEqual(
    snapClipToSilence(0, 10, [{ start: 0.2, end: 0.8 }, { start: 9.2, end: 9.8 }]),
    { start: 0.8, end: 9.2 },
  );
  assert.deepEqual(
    snapClipToSilence(0, 10, [{ start: 10.8, end: 12 }], 20),
    { start: 0, end: 10.8 },
  );
});

test('marks recommendations whose boundaries were aligned to nearby silence', () => {
  const clips = createHighlightRecommendations(
    180,
    [{ start: 20, end: 24 }],
    [35, 40, 45],
    true,
  );

  assert.equal(clips[0].startTime, 24);
  assert.match(clips[0].highlightSummary, /무음 구간에 맞춰 경계 조정/);
});

test('validates semantic highlights, clamps scores, and removes overlapping duplicates', () => {
  const clips = normalizeSemanticHighlights(
    [
      { startTime: 0, endTime: 30, title: 'Strong hook', reason: 'Clear reveal', score: 110 },
      { startTime: 5, endTime: 28, title: 'Duplicate', reason: 'Same moment', score: 90 },
      { startTime: 50, endTime: 70, title: 'Useful tip', reason: 'Practical takeaway', score: 80 },
      { startTime: -1, endTime: 20, title: 'Invalid start', reason: 'Out of bounds', score: 95 },
      { startTime: 80, endTime: 90, title: 'Missing reason', score: 70 },
    ],
    100,
  );

  assert.equal(clips.length, 2);
  assert.equal(clips[0].score, 100);
  assert.equal(clips[0].title, 'Strong hook');
  assert.equal(clips[1].startTime, 50);
});

test('ranks high-activity windows and removes overlapping recommendations', () => {
  const clips = createHighlightRecommendations(
    180,
    [{ start: 0, end: 15 }, { start: 70, end: 95 }, { start: 71, end: 92 }],
    [35, 40, 45, 80, 84, 86, 130, 133],
    true,
  );

  assert.equal(clips.length, 3);
  assert.equal(clips[0].startTime, 22);
  assert.match(clips[0].highlightSummary, /소리 활동/);
  assert.match(clips[0].highlightSummary, /장면 전환/);
  assert.ok(clips.every((clip) => clip.score >= 0 && clip.score <= 100));
  for (let i = 0; i < clips.length; i++) {
    for (let j = i + 1; j < clips.length; j++) {
      const overlap = Math.max(0, Math.min(clips[i].endTime, clips[j].endTime) - Math.max(clips[i].startTime, clips[j].startTime));
      assert.ok(overlap / Math.min(clips[i].duration, clips[j].duration) < 0.5);
    }
  }
});

test('ranks silent videos only by detected scene changes', () => {
  const clips = createHighlightRecommendations(120, [], [40, 42, 44], false);

  assert.equal(clips[0].startTime, 0);
  assert.match(clips[0].highlightSummary, /장면 전환 3회/);
  assert.doesNotMatch(clips[0].highlightSummary, /소리 활동/);
});

test('returns a single zero-score recommendation when no activity is detected', () => {
  const clips = createHighlightRecommendations(20, [{ start: 0, end: 20 }], [], true);

  assert.equal(clips.length, 1);
  assert.equal(clips[0].score, 0);
  assert.equal(clips[0].duration, 10);
});

test('returns no recommendations for invalid durations', () => {
  assert.deepEqual(createHighlightRecommendations(Number.NaN, [], [], false), []);
  assert.deepEqual(createHighlightRecommendations(0, [], [], false), []);
});

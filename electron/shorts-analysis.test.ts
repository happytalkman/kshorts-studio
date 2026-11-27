import assert from 'node:assert/strict';
import test from 'node:test';
import { createHighlightRecommendations, parseFfmpegSignals } from './shorts-analysis.cjs';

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

import type { LongToShortsClip } from '../src/types';

export interface TimeRange {
  start: number;
  end: number;
}

export interface FfmpegSignals {
  sceneChanges: number[];
  silenceRanges: TimeRange[];
}

export function normalizeSemanticHighlights(items: unknown, totalDuration: number): LongToShortsClip[] {
  if (!Array.isArray(items) || !Number.isFinite(totalDuration) || totalDuration <= 0) return [];

  const candidates = items
    .map((item): LongToShortsClip | null => {
      if (!item || typeof item !== 'object') return null;
      const value = item as Record<string, unknown>;
      const startTime = Number(value.startTime);
      const endTime = Number(value.endTime);
      const title = typeof value.title === 'string' ? value.title.trim().slice(0, 120) : '';
      const highlightSummary = typeof value.reason === 'string' ? value.reason.trim().slice(0, 280) : '';
      const score = Number(value.score);
      const duration = endTime - startTime;

      if (
        !Number.isFinite(startTime) ||
        !Number.isFinite(endTime) ||
        !Number.isFinite(score) ||
        startTime < 0 ||
        endTime > totalDuration ||
        duration < Math.min(8, totalDuration) ||
        duration > 45 ||
        !title ||
        !highlightSummary
      ) {
        return null;
      }

      return {
        startTime,
        endTime,
        duration,
        title,
        highlightSummary,
        score: Math.round(Math.max(0, Math.min(100, score))),
      };
    })
    .filter((candidate): candidate is LongToShortsClip => candidate !== null)
    .sort((a, b) => b.score - a.score || a.startTime - b.startTime);

  const selected: LongToShortsClip[] = [];
  for (const candidate of candidates) {
    const overlaps = selected.some((existing) => {
      const overlap = Math.max(0, Math.min(candidate.endTime, existing.endTime) - Math.max(candidate.startTime, existing.startTime));
      return overlap / Math.min(candidate.duration, existing.duration) > 0.5;
    });
    if (overlaps) continue;
    selected.push(candidate);
    if (selected.length === 3) break;
  }

  return selected;
}

interface ClipCandidate extends LongToShortsClip {
  soundActivity: number;
  sceneChanges: number;
  adjustedBoundaries: boolean;
}

export function parseFfmpegSignals(log: string, totalDuration: number): FfmpegSignals {
  const sceneChanges = Array.from(log.matchAll(/pts_time:([0-9]+(?:\.[0-9]+)?)/g))
    .map((match) => Number(match[1]))
    .filter((time) => Number.isFinite(time) && time >= 0 && time <= totalDuration);
  const silenceRanges: TimeRange[] = [];
  let silenceStart: number | null = null;

  for (const match of log.matchAll(/silence_(start|end):\s*(-?[0-9]+(?:\.[0-9]+)?)/g)) {
    const time = Math.max(0, Math.min(totalDuration, Number(match[2])));
    if (match[1] === 'start') {
      silenceStart = time;
    } else {
      silenceRanges.push({ start: silenceStart ?? 0, end: time });
      silenceStart = null;
    }
  }
  if (silenceStart !== null) {
    silenceRanges.push({ start: silenceStart, end: totalDuration });
  }

  return { sceneChanges, silenceRanges };
}

function mergeRanges(ranges: TimeRange[], duration: number): TimeRange[] {
  const sorted = ranges
    .map(({ start, end }) => ({
      start: Math.max(0, Math.min(duration, start)),
      end: Math.max(0, Math.min(duration, end)),
    }))
    .filter(({ start, end }) => Number.isFinite(start) && Number.isFinite(end) && end > start)
    .sort((a, b) => a.start - b.start);

  return sorted.reduce<TimeRange[]>((merged, range) => {
    const previous = merged[merged.length - 1];
    if (previous && range.start <= previous.end) {
      previous.end = Math.max(previous.end, range.end);
    } else {
      merged.push({ ...range });
    }
    return merged;
  }, []);
}

function overlapDuration(start: number, end: number, ranges: TimeRange[]): number {
  return ranges.reduce(
    (total, range) => total + Math.max(0, Math.min(end, range.end) - Math.max(start, range.start)),
    0,
  );
}

export function snapClipToSilence(
  startTime: number,
  endTime: number,
  silenceRanges: TimeRange[],
  videoDuration: number = endTime,
): TimeRange {
  const duration = endTime - startTime;
  if (!Number.isFinite(duration) || duration <= 0) return { start: startTime, end: endTime };

  const tolerance = Math.min(2.5, duration * 0.1);
  const minimumDuration = duration * 0.8;
  const maximumTime = Number.isFinite(videoDuration) ? Math.max(endTime, videoDuration) : endTime;
  const silences = mergeRanges(silenceRanges, maximumTime);
  const closestBoundary = (boundaries: number[], target: number, isValid: (value: number) => boolean) =>
    boundaries
      .filter((value) => Math.abs(value - target) <= tolerance && isValid(value))
      .sort((a, b) => Math.abs(a - target) - Math.abs(b - target))[0] ?? target;

  const start = closestBoundary(
    silences.map((range) => range.end),
    startTime,
    (value) => endTime - value >= minimumDuration,
  );
  const end = closestBoundary(
    silences.map((range) => range.start),
    endTime,
    (value) => value - start >= minimumDuration,
  );

  return { start, end };
}

function overlapRatio(a: ClipCandidate, b: ClipCandidate): number {
  const overlap = Math.max(0, Math.min(a.endTime, b.endTime) - Math.max(a.startTime, b.startTime));
  return overlap / Math.min(a.duration, b.duration);
}

export function createHighlightRecommendations(
  totalDuration: number,
  silenceRanges: TimeRange[],
  sceneChanges: number[],
  hasAudio: boolean,
): LongToShortsClip[] {
  if (!Number.isFinite(totalDuration) || totalDuration <= 0) return [];

  const clipDuration = Math.min(45, totalDuration, Math.max(10, Math.floor(totalDuration * 0.4)));
  const lastStart = Math.max(0, totalDuration - clipDuration);
  const step = Math.max(5, Math.floor(clipDuration / 2));
  const starts: number[] = [0];

  for (let start = step; start < lastStart; start += step) {
    starts.push(start);
  }
  if (lastStart > 0 && starts[starts.length - 1] !== lastStart) {
    starts.push(lastStart);
  }

  const mergedSilence = mergeRanges(silenceRanges, totalDuration);
  const validSceneChanges = sceneChanges.filter(
    (time) => Number.isFinite(time) && time >= 0 && time <= totalDuration,
  );
  const candidates: ClipCandidate[] = starts.map((startTime) => {
    const rawEndTime = Math.min(totalDuration, startTime + clipDuration);
    const { start: alignedStart, end: endTime } = hasAudio
      ? snapClipToSilence(startTime, rawEndTime, mergedSilence, totalDuration)
      : { start: startTime, end: rawEndTime };
    const adjustedBoundaries = alignedStart !== startTime || endTime !== rawEndTime;
    startTime = alignedStart;
    const duration = endTime - startTime;
    const soundActivity = hasAudio
      ? Math.max(0, 1 - overlapDuration(startTime, endTime, mergedSilence) / duration)
      : 0;
    const sceneCount = validSceneChanges.filter((time) => time >= startTime && time < endTime).length;

    return {
      startTime,
      endTime,
      duration,
      title: '',
      highlightSummary: '',
      score: 0,
      soundActivity,
      sceneChanges: sceneCount,
      adjustedBoundaries,
    };
  });

  const maxSoundActivity = Math.max(...candidates.map((candidate) => candidate.soundActivity), 0);
  const maxSceneChanges = Math.max(...candidates.map((candidate) => candidate.sceneChanges), 0);

  for (const candidate of candidates) {
    const soundScore = maxSoundActivity > 0 ? candidate.soundActivity / maxSoundActivity : 0;
    const sceneScore = maxSceneChanges > 0 ? candidate.sceneChanges / maxSceneChanges : 0;
    const score = hasAudio && maxSceneChanges > 0
      ? soundScore * 70 + sceneScore * 30
      : hasAudio
        ? soundScore * 100
        : sceneScore * 100;

    candidate.score = Math.round(score);
    candidate.title = candidate.score === 0
      ? '⚠️ 분석 신호 부족 · 직접 확인 권장'
      : candidate.score >= 70
        ? '⚡ 활동도가 높은 추천 구간'
        : '🎬 쇼츠 추천 구간';
    candidate.highlightSummary = [
      hasAudio ? `소리 활동 ${Math.round(candidate.soundActivity * 100)}%` : null,
      `장면 전환 ${candidate.sceneChanges}회`,
      candidate.adjustedBoundaries ? '무음 구간에 맞춰 경계 조정' : null,
      '영상 신호 기반 추천',
    ].filter(Boolean).join(' · ');
  }

  const ranked = candidates.sort(
    (a, b) => b.score - a.score
      || b.sceneChanges - a.sceneChanges
      || b.soundActivity - a.soundActivity
      || a.startTime - b.startTime,
  );
  const hasActivity = ranked.some((candidate) => candidate.soundActivity > 0 || candidate.sceneChanges > 0);
  const selected: ClipCandidate[] = [];

  for (const candidate of ranked) {
    if (selected.some((existing) => overlapRatio(candidate, existing) >= 0.5)) continue;
    selected.push(candidate);
    if (selected.length === (hasActivity ? 3 : 1)) break;
  }

  return selected.map(({ startTime, endTime, duration, title, highlightSummary, score }) => ({
    startTime,
    endTime,
    duration,
    title,
    highlightSummary,
    score,
  }));
}

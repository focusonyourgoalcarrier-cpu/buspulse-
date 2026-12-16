import { describe, expect, it } from 'vitest';
import { SIMULATOR_PRESETS } from '../data/campusData';
import type { TripHistory } from '../types/transit';
import { calculateETA, DEFAULT_SEGMENT_LENGTHS } from './etaEngine';

const handbookHistory: TripHistory = {
  morning: {
    0: [3.2, 3.5, 3.3],
    1: [4, 4, 4],
    2: [2, 2, 2],
    3: [3.5, 3.8, 3.7],
  },
  afternoon: {
    0: [2.8, 3.0, 2.9],
    1: [3.4, 3.6, 3.5],
    2: [3.2, 3.4, 3.3],
    3: [2.9, 3.1, 3.0],
  },
  evening: {
    0: [3.1, 3.2], // < 3 trips -> fallback
    1: [],
    2: [],
    3: [],
  },
};

describe('calculateETA — Refined Approach B with Approach A Fallback', () => {
  it('1. Normal case: segment=1, fraction_done=0.5, stop=3, morning, live_ratio=1.2 -> 5 minutes', () => {
    const result = calculateETA({
      segment: 1,
      fraction_done: 0.5,
      stop: 3,
      time_bucket: 'morning',
      history: handbookHistory,
      segment_lengths: [...DEFAULT_SEGMENT_LENGTHS],
      live_ratio: 1.2,
    });

    expect(result.status).toBe('eta');
    if (result.status === 'eta') {
      // (0.5 * 4 + 2) * 1.2 = 4.8 -> 5
      expect(result.rawTotal).toBeCloseTo(4.0, 5);
      expect(result.minutes).toBe(5);
      expect(result.usedFallback).toBe(false);
      expect(result.segmentBreakdown).toHaveLength(2);
      expect(result.segmentBreakdown.every((s) => s.method === 'approach_b')).toBe(true);
    }
  });

  it('2. Boundary case: segment=2, fraction_done=0, stop=2 -> 0 minutes', () => {
    const result = calculateETA({
      segment: 2,
      fraction_done: 0,
      stop: 2,
      time_bucket: 'morning',
      history: handbookHistory,
      live_ratio: 1.0,
    });

    expect(result.status).toBe('arriving');
    if (result.status === 'arriving') {
      expect(result.minutes).toBe(0);
      expect(result.message).toBe('0 minutes');
    }
  });

  it('3. No-Action case: segment=3, fraction_done=0.2, stop=1 -> Bus has already passed this stop', () => {
    const result = calculateETA({
      segment: 3,
      fraction_done: 0.2,
      stop: 1,
      time_bucket: 'morning',
      history: handbookHistory,
      live_ratio: 1.0,
    });

    expect(result.status).toBe('passed');
    if (result.status === 'passed') {
      expect(result.message).toBe('Bus has already passed this stop');
    }
  });

  it('4. Edge Case (No History): evening sparse data (1200m remaining at 333.33 m/min, live_ratio=1.0) -> 4 minutes via Approach A fallback', () => {
    const result = calculateETA({
      segment: 1,
      fraction_done: 0.5,
      stop: 3,
      time_bucket: 'evening',
      history: handbookHistory,
      // Remaining distance: 0.5 * 800m + 1.0 * 800m = 1200m -> 1200 / 333.3333 = 3.6 -> 4 min
      segment_lengths: [800, 800, 800, 800],
      live_ratio: 1.0,
    });

    expect(result.status).toBe('eta');
    if (result.status === 'eta') {
      expect(result.minutes).toBe(4);
      expect(result.minutes).not.toBe(0);
      expect(result.usedFallback).toBe(true);
      expect(result.segmentBreakdown.every((s) => s.method === 'fallback_a')).toBe(true);
    }
  });

  it('Edge case: default segment lengths [1000, 1200, 1200, 1000] with no history falls back cleanly without returning 0', () => {
    const result = calculateETA({
      segment: 1,
      fraction_done: 0.5,
      stop: 3,
      time_bucket: 'evening',
      history: handbookHistory,
      live_ratio: 1.0,
    });

    expect(result.status).toBe('eta');
    if (result.status === 'eta') {
      // 0.5 * 1200 + 1200 = 1800m -> 1800 / 333.3333 = 5.4 -> 5 min
      expect(result.minutes).toBe(5);
      expect(result.usedFallback).toBe(true);
      expect(result.baselineApproachA.remainingMeters).toBe(1800);
    }
  });

  it('Edge case: bus on the same segment as stop with fraction_done > 0 has already passed', () => {
    const result = calculateETA({
      segment: 2,
      fraction_done: 0.05,
      stop: 2,
      time_bucket: 'afternoon',
      history: handbookHistory,
      live_ratio: 1.0,
    });

    expect(result.status).toBe('passed');
    if (result.status === 'passed') {
      expect(result.message).toBe('Bus has already passed this stop');
    }
  });

  it('Edge case: mixed segment history uses Approach B on >=3 trips and Fallback A on <3 trips', () => {
    const mixedHistory: TripHistory = {
      morning: {
        0: [3, 3, 3],
        1: [4, 4, 4], // 3 trips -> Approach B (avg 4)
        2: [2.5, 2.5], // 2 trips -> Fallback A (1200 / 333.3333 = 3.6)
        3: [3, 3, 3],
      },
      afternoon: { 0: [], 1: [], 2: [], 3: [] },
      evening: { 0: [], 1: [], 2: [], 3: [] },
    };

    const result = calculateETA({
      segment: 1,
      fraction_done: 0.5,
      stop: 3,
      time_bucket: 'morning',
      history: mixedHistory,
      live_ratio: 1.0,
    });

    expect(result.status).toBe('eta');
    if (result.status === 'eta') {
      expect(result.usedFallback).toBe(true);
      expect(result.segmentBreakdown[0].method).toBe('approach_b');
      expect(result.segmentBreakdown[1].method).toBe('fallback_a');
      // 0.5 * 4 + 3.6 = 5.6 -> 6
      expect(result.minutes).toBe(6);
    }
  });

  it('verifies all 4 SIMULATOR_PRESETS match handbook expected outputs', () => {
    const presetOutputs = SIMULATOR_PRESETS.map((preset) => {
      const activeHistory: TripHistory = {
        morning: {
          0: Array(preset.tripCounts[0]).fill(3.5),
          1: Array(preset.tripCounts[1]).fill(4),
          2: Array(preset.tripCounts[2]).fill(2),
          3: Array(preset.tripCounts[3]).fill(3.6),
        },
        afternoon: { 0: [], 1: [], 2: [], 3: [] },
        evening: {
          0: Array(preset.tripCounts[0]).fill(3.1),
          1: Array(preset.tripCounts[1]).fill(3.5),
          2: Array(preset.tripCounts[2]).fill(3.0),
          3: Array(preset.tripCounts[3]).fill(3.2),
        },
      };

      const res = calculateETA({
        segment: preset.segment,
        fraction_done: preset.fraction_done,
        stop: preset.stop,
        time_bucket: preset.time_bucket,
        history: activeHistory,
        segment_lengths: preset.segment_lengths,
        live_ratio: preset.live_ratio,
      });

      return { id: preset.id, res };
    });

    const [normal, boundary, noAction, edge] = presetOutputs;
    expect(normal.res.status).toBe('eta');
    if (normal.res.status === 'eta') expect(normal.res.minutes).toBe(5);

    expect(boundary.res.status).toBe('arriving');
    if (boundary.res.status === 'arriving') expect(boundary.res.minutes).toBe(0);

    expect(noAction.res.status).toBe('passed');
    if (noAction.res.status === 'passed') {
      expect(noAction.res.message).toBe('Bus has already passed this stop');
    }

    expect(edge.res.status).toBe('eta');
    if (edge.res.status === 'eta') {
      expect(edge.res.minutes).toBe(4);
      expect(edge.res.usedFallback).toBe(true);
    }
  });
});

import type {
  BaselineApproachA,
  ETAInput,
  ETAResult,
  SegmentBreakdownItem,
} from '../types/transit';

/** Fixed reference bus speed: 20 km/h = 333.33 m/min (exact divisor 333.3333) */
export const FIXED_SPEED_M_PER_MIN = 333.33;
export const FIXED_SPEED_DIVISOR = 333.3333;

/** Default lengths (meters) for fixed campus Segments 0..3 */
export const DEFAULT_SEGMENT_LENGTHS: readonly number[] = [1000, 1200, 1200, 1000];

/** Minimum historical trips required per segment+bucket before Approach B activates */
export const MIN_TRIPS_FOR_APPROACH_B = 3;

/**
 * Refined Approach B with Approach A Fallback ETA Estimator.
 *
 * Computes expected arrival time (in minutes) for a campus bus at segment `i`
 * with `fraction_done` progress towards a waiting student at `stop`.
 */
export function calculateETA(input: ETAInput): ETAResult {
  const {
    segment,
    fraction_done,
    stop,
    time_bucket,
    history,
    segment_lengths = DEFAULT_SEGMENT_LENGTHS as number[],
    live_ratio,
  } = input;

  // 1. Bus already passed the waiting stop
  if (stop < segment || (stop === segment && fraction_done > 0)) {
    return {
      status: 'passed',
      message: 'Bus has already passed this stop',
      usedFallback: false,
      segmentBreakdown: [],
      baselineApproachA: null,
    };
  }

  // 2. Bus is right at the waiting stop (start of segment === stop)
  if (stop === segment && fraction_done === 0) {
    return {
      status: 'arriving',
      minutes: 0,
      message: '0 minutes',
      usedFallback: false,
      segmentBreakdown: [],
      baselineApproachA: {
        minutes: 0,
        rawMinutes: 0,
        remainingMeters: 0,
      },
    };
  }

  // 3. Accumulate expected time across remaining segments [segment .. stop - 1]
  let total = 0;
  let baselineRawTotal = 0;
  let totalRemainingMeters = 0;
  let usedFallback = false;
  const segmentBreakdown: SegmentBreakdownItem[] = [];

  for (let s = segment; s < stop; s++) {
    const share = s === segment ? 1 - fraction_done : 1;
    const lengthMeters = segment_lengths[s] ?? DEFAULT_SEGMENT_LENGTHS[s] ?? 1000;
    const remainingMeters = share * lengthMeters;
    const baselineMinutes = remainingMeters / FIXED_SPEED_DIVISOR;

    const pastTrips = history[time_bucket]?.[s] ?? [];

    let fullSegmentMinutes: number;
    let weightedMinutes: number;
    let method: 'approach_b' | 'fallback_a';

    if (pastTrips.length >= MIN_TRIPS_FOR_APPROACH_B) {
      const sum = pastTrips.reduce((acc, val) => acc + val, 0);
      fullSegmentMinutes = sum / pastTrips.length;
      weightedMinutes = share * fullSegmentMinutes;
      method = 'approach_b';
    } else {
      fullSegmentMinutes = lengthMeters / FIXED_SPEED_DIVISOR;
      weightedMinutes = share * fullSegmentMinutes;
      method = 'fallback_a';
      usedFallback = true;
    }

    total += weightedMinutes;
    baselineRawTotal += baselineMinutes;
    totalRemainingMeters += remainingMeters;

    segmentBreakdown.push({
      segmentIndex: s,
      fromStopIndex: s,
      toStopIndex: s + 1,
      share,
      lengthMeters,
      remainingMeters,
      tripCount: pastTrips.length,
      method,
      fullSegmentMinutes,
      weightedMinutes,
      baselineMinutes,
    });
  }

  // 4. Scale by live_ratio from the last completed segment and round
  const minutes = Math.round(total * live_ratio);

  const baselineApproachA: BaselineApproachA = {
    minutes: Math.round(baselineRawTotal),
    rawMinutes: baselineRawTotal,
    remainingMeters: totalRemainingMeters,
  };

  return {
    status: 'eta',
    minutes,
    rawTotal: total,
    usedFallback,
    segmentBreakdown,
    baselineApproachA,
  };
}

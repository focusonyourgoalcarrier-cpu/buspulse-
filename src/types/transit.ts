export type TimeBucket = 'morning' | 'afternoon' | 'evening';

export type SegmentMethod = 'approach_b' | 'fallback_a';

export type TripHistory = Record<TimeBucket, Record<number, number[]>>;

export interface ETAInput {
  /** Current segment index the bus is on (0..3) */
  segment: number;
  /** Fraction of current segment already covered (0.0..1.0) */
  fraction_done: number;
  /** Student's waiting stop index (0..4) */
  stop: number;
  /** Time-of-day traffic bucket */
  time_bucket: TimeBucket;
  /** Historical trip durations in minutes mapped by [time_bucket][segment] */
  history: TripHistory;
  /** Length of each segment in meters (default: [1000, 1200, 1200, 1000]) */
  segment_lengths?: number[];
  /** Scaling factor from last completed segment (e.g., 1.0 on time, 1.2 running 20% slower) */
  live_ratio: number;
}

export interface SegmentBreakdownItem {
  segmentIndex: number;
  fromStopIndex: number;
  toStopIndex: number;
  share: number;
  lengthMeters: number;
  remainingMeters: number;
  tripCount: number;
  method: SegmentMethod;
  /** Average historical time (Approach B) or fixed-speed segment time (Fallback A) before share */
  fullSegmentMinutes: number;
  /** Share-weighted unscaled minutes contributed by this segment */
  weightedMinutes: number;
  /** Fixed-speed baseline minutes for this segment's remaining distance */
  baselineMinutes: number;
}

export interface BaselineApproachA {
  minutes: number;
  rawMinutes: number;
  remainingMeters: number;
}

export type ETAResult =
  | {
      status: 'passed';
      message: string;
      usedFallback: false;
      segmentBreakdown: SegmentBreakdownItem[];
      baselineApproachA: null;
    }
  | {
      status: 'arriving';
      minutes: 0;
      message: string;
      usedFallback: false;
      segmentBreakdown: SegmentBreakdownItem[];
      baselineApproachA: BaselineApproachA;
    }
  | {
      status: 'eta';
      minutes: number;
      rawTotal: number;
      usedFallback: boolean;
      segmentBreakdown: SegmentBreakdownItem[];
      baselineApproachA: BaselineApproachA;
    };

export interface CampusStop {
  index: number;
  code: string;
  name: string;
  shortName: string;
  landmark: string;
}

export interface SimulatedBus {
  id: string;
  label: string;
  routeLabel: string;
  segment: number;
  fraction_done: number;
  live_ratio: number;
  /** Speed factor used solely by the UI simulation loop to advance buses */
  simAdvancePerSec: number;
}

export interface SimulatorPreset {
  id: string;
  name: string;
  badge: string;
  expectedSummary: string;
  description: string;
  segment: number;
  fraction_done: number;
  stop: number;
  time_bucket: TimeBucket;
  live_ratio: number;
  segment_lengths: number[];
  tripCounts: [number, number, number, number];
}

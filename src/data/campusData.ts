import type {
  CampusStop,
  SimulatedBus,
  SimulatorPreset,
  TimeBucket,
  TripHistory,
} from '../types/transit';

export const CAMPUS_STOPS: CampusStop[] = [
  {
    index: 0,
    code: 'S0',
    name: 'Campus Bus Bay',
    shortName: 'Bus Bay',
    landmark: 'Origin Terminal · Parking Zone',
  },
  {
    index: 1,
    code: 'S1',
    name: 'Main Gate',
    shortName: 'Main Gate',
    landmark: 'FET Security Arch · North Entry',
  },
  {
    index: 2,
    code: 'S2',
    name: 'Academic Block A',
    shortName: 'Acad Block A',
    landmark: 'Central Plaza · Lecture Halls',
  },
  {
    index: 3,
    code: 'S3',
    name: 'Engineering Block',
    shortName: 'Engg Block',
    landmark: 'CSE & Innovation Labs',
  },
  {
    index: 4,
    code: 'S4',
    name: 'Hostel Junction',
    shortName: 'Hostel Jct',
    landmark: 'South Residence Corridor',
  },
];

export const STUDENT_WAITING_STOPS = CAMPUS_STOPS.filter((s) => s.index >= 1);

export const TIME_BUCKET_OPTIONS: {
  id: TimeBucket;
  label: string;
  sublabel: string;
}[] = [
  {
    id: 'morning',
    label: 'Morning Peak',
    sublabel: '8:00–10:30 AM · Full History',
  },
  {
    id: 'afternoon',
    label: 'Afternoon',
    sublabel: '12:00–3:30 PM · Steady Trips',
  },
  {
    id: 'evening',
    label: 'Evening — Sparse Data',
    sublabel: '5:00–7:30 PM · <3 Trips (Fallback)',
  },
];

/**
 * Sample trip history (minutes per segment) calibrated to match the
 * handbook examples and sparse evening fallback behavior.
 */
export const SAMPLE_HISTORY: TripHistory = {
  morning: {
    0: [3.4, 3.6, 3.5],
    1: [4, 4, 4],
    2: [2, 2, 2],
    3: [3.5, 3.8, 3.7],
  },
  afternoon: {
    0: [2.8, 3.0, 2.9],
    1: [3.4, 3.6, 3.5],
    2: [3.1, 3.3, 3.2],
    3: [2.9, 3.1, 3.0],
  },
  evening: {
    0: [3.1, 3.2], // 2 trips (< 3 -> triggers Approach A fallback)
    1: [3.5],      // 1 trip  (< 3 -> triggers Approach A fallback)
    2: [],         // 0 trips (< 3 -> triggers Approach A fallback)
    3: [],         // 0 trips (< 3 -> triggers Approach A fallback)
  },
};

export const INITIAL_SIMULATED_BUSES: SimulatedBus[] = [
  {
    id: 'BUS-01',
    label: 'Shuttle A',
    routeLabel: 'Campus Loop · Gate → Hostel',
    segment: 0,
    fraction_done: 0.45,
    live_ratio: 1.15,
    simAdvancePerSec: 0.032,
  },
  {
    id: 'BUS-02',
    label: 'Shuttle B',
    routeLabel: 'Campus Loop · Gate → Hostel',
    segment: 1,
    fraction_done: 0.5,
    live_ratio: 1.2,
    simAdvancePerSec: 0.026,
  },
  {
    id: 'BUS-03',
    label: 'Shuttle C',
    routeLabel: 'Campus Loop · Gate → Hostel',
    segment: 2,
    fraction_done: 0.8,
    live_ratio: 0.95,
    simAdvancePerSec: 0.036,
  },
];

export const SIMULATOR_PRESETS: SimulatorPreset[] = [
  {
    id: 'normal',
    name: '1. Normal Case',
    badge: '5 min',
    expectedSummary: '5 minutes',
    description:
      'Bus halfway through Segment 1, student at Stop 3, Morning Peak (≥3 trips), running 20% slower (live_ratio = 1.2).',
    segment: 1,
    fraction_done: 0.5,
    stop: 3,
    time_bucket: 'morning',
    live_ratio: 1.2,
    segment_lengths: [1000, 1200, 1200, 1000],
    tripCounts: [3, 3, 3, 3],
  },
  {
    id: 'boundary',
    name: '2. Boundary Case',
    badge: '0 min',
    expectedSummary: '0 minutes',
    description:
      'Bus exactly at the start of Segment 2 (fraction_done = 0) while student waits at Stop 2.',
    segment: 2,
    fraction_done: 0,
    stop: 2,
    time_bucket: 'morning',
    live_ratio: 1.0,
    segment_lengths: [1000, 1200, 1200, 1000],
    tripCounts: [3, 3, 3, 3],
  },
  {
    id: 'no-action',
    name: '3. No-Action Case',
    badge: 'Passed',
    expectedSummary: 'Bus has already passed this stop',
    description:
      'Bus is on Segment 3 (fraction_done = 0.2), while the student is waiting earlier at Stop 1.',
    segment: 3,
    fraction_done: 0.2,
    stop: 1,
    time_bucket: 'morning',
    live_ratio: 1.0,
    segment_lengths: [1000, 1200, 1200, 1000],
    tripCounts: [3, 3, 3, 3],
  },
  {
    id: 'edge-fallback',
    name: '4. Edge Case (No History)',
    badge: '4 min',
    expectedSummary: '4 minutes (Fallback A)',
    description:
      'Evening bucket with 0 past trips and 1200m remaining (0.5×800m + 800m) at 333.33 m/min, live_ratio = 1.0.',
    segment: 1,
    fraction_done: 0.5,
    stop: 3,
    time_bucket: 'evening',
    live_ratio: 1.0,
    segment_lengths: [800, 800, 800, 800],
    tripCounts: [0, 0, 0, 0],
  },
];

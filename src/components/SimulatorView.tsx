import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FlaskConical,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { CAMPUS_STOPS, SIMULATOR_PRESETS, TIME_BUCKET_OPTIONS } from '../data/campusData';
import type { TimeBucket, TripHistory } from '../types/transit';
import { calculateETA, DEFAULT_SEGMENT_LENGTHS } from '../utils/etaEngine';
import { RouteDiagramSVG } from './RouteDiagramSVG';

const BASE_DURATIONS: Record<TimeBucket, [number[], number[], number[], number[]]> = {
  morning: [
    [3.5, 3.5, 3.5, 3.5, 3.5],
    [4, 4, 4, 4, 4],
    [2, 2, 2, 2, 2],
    [3.6, 3.6, 3.6, 3.6, 3.6],
  ],
  afternoon: [
    [2.9, 2.9, 2.9, 2.9, 2.9],
    [3.5, 3.5, 3.5, 3.5, 3.5],
    [3.2, 3.2, 3.2, 3.2, 3.2],
    [3.0, 3.0, 3.0, 3.0, 3.0],
  ],
  evening: [
    [3.1, 3.2, 3.1, 3.2, 3.1],
    [3.5, 3.6, 3.5, 3.6, 3.5],
    [3.0, 3.1, 3.0, 3.1, 3.0],
    [3.2, 3.3, 3.2, 3.3, 3.2],
  ],
};

function buildHistoryFromCounts(
  bucket: TimeBucket,
  tripCounts: [number, number, number, number],
): TripHistory {
  const emptyBucket = { 0: [], 1: [], 2: [], 3: [] };
  const activeBucket: Record<number, number[]> = {
    0: BASE_DURATIONS[bucket][0].slice(0, tripCounts[0]),
    1: BASE_DURATIONS[bucket][1].slice(0, tripCounts[1]),
    2: BASE_DURATIONS[bucket][2].slice(0, tripCounts[2]),
    3: BASE_DURATIONS[bucket][3].slice(0, tripCounts[3]),
  };

  return {
    morning: bucket === 'morning' ? activeBucket : emptyBucket,
    afternoon: bucket === 'afternoon' ? activeBucket : emptyBucket,
    evening: bucket === 'evening' ? activeBucket : emptyBucket,
  };
}

export function SimulatorView() {
  const [activePresetId, setActivePresetId] = useState<string>('normal');
  const [segment, setSegment] = useState<number>(1);
  const [fractionDone, setFractionDone] = useState<number>(0.5);
  const [stop, setStop] = useState<number>(3);
  const [timeBucket, setTimeBucket] = useState<TimeBucket>('morning');
  const [liveRatio, setLiveRatio] = useState<number>(1.2);
  const [segmentLengths, setSegmentLengths] = useState<number[]>([...DEFAULT_SEGMENT_LENGTHS]);
  const [tripCounts, setTripCounts] = useState<[number, number, number, number]>([3, 3, 3, 3]);

  const history = buildHistoryFromCounts(timeBucket, tripCounts);

  const result = calculateETA({
    segment,
    fraction_done: fractionDone,
    stop,
    time_bucket: timeBucket,
    history,
    segment_lengths: segmentLengths,
    live_ratio: liveRatio,
  });

  function applyPreset(presetId: string) {
    const preset = SIMULATOR_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setActivePresetId(preset.id);
    setSegment(preset.segment);
    setFractionDone(preset.fraction_done);
    setStop(preset.stop);
    setTimeBucket(preset.time_bucket);
    setLiveRatio(preset.live_ratio);
    setSegmentLengths([...preset.segment_lengths]);
    setTripCounts([...preset.tripCounts]);
  }

  function updateTripCount(segIndex: number, count: number) {
    setActivePresetId('custom');
    setTripCounts((prev) => {
      const next: [number, number, number, number] = [...prev];
      next[segIndex] = count;
      return next;
    });
  }

  const etaBadgeLabel =
    result.status === 'passed'
      ? 'Passed'
      : result.status === 'arriving'
        ? '0 min'
        : `${result.minutes} min`;

  return (
    <div className="space-y-5">
      {/* 1-Click Test Case Presets */}
      <section
        aria-label="Handbook test case presets"
        className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <FlaskConical className="h-4.5 w-4.5 text-[#0F4C5C]" aria-hidden="true" />
            <h2 className="text-base font-bold text-slate-900">
              1-Click Handbook Test Case Presets
            </h2>
          </div>
          <span className="text-xs font-medium text-slate-500">
            Verifies all 4 required CA3 cases live
          </span>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {SIMULATOR_PRESETS.map((preset) => {
            const isSelected = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset.id)}
                className={`flex flex-col justify-between rounded-xl border p-3.5 text-left transition-all ${
                  isSelected
                    ? 'border-[#0F4C5C] bg-[#0F4C5C] text-white shadow-sm'
                    : 'border-slate-200 bg-slate-50/70 text-slate-800 hover:border-slate-300 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold">{preset.name}</span>
                  <span
                    className={`font-mono-num shrink-0 rounded-full px-2 py-0.5 text-xs font-bold ${
                      isSelected
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-white text-[#0F4C5C] ring-1 ring-slate-200'
                    }`}
                  >
                    {preset.badge}
                  </span>
                </div>
                <p
                  className={`mt-1.5 text-xs leading-relaxed ${
                    isSelected ? 'text-teal-100' : 'text-slate-600'
                  }`}
                >
                  {preset.description}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Interactive Inputs + Output Result */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Controls Panel */}
        <section
          aria-label="Algorithm input parameters"
          className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 lg:col-span-7"
        >
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-4.5 w-4.5 text-[#0F4C5C]" aria-hidden="true" />
              <h2 className="text-base font-bold text-slate-900">Algorithm Parameters</h2>
            </div>

            <button
              type="button"
              onClick={() => {
                setActivePresetId('custom');
                setSegmentLengths((prev) =>
                  prev[0] === 800 ? [...DEFAULT_SEGMENT_LENGTHS] : [800, 800, 800, 800],
                );
              }}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              Lengths: {segmentLengths.join('/')}m
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {/* Segment i */}
            <div>
              <label
                htmlFor="sim-segment"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600"
              >
                Current Segment (<code>i</code>)
              </label>
              <select
                id="sim-segment"
                value={segment}
                onChange={(e) => {
                  setActivePresetId('custom');
                  setSegment(Number(e.target.value));
                }}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:border-[#0F4C5C] focus:outline-none"
              >
                {[0, 1, 2, 3].map((s) => (
                  <option key={s} value={s}>
                    Segment {s} (Stop {s} → Stop {s + 1})
                  </option>
                ))}
              </select>
            </div>

            {/* Stop j */}
            <div>
              <label
                htmlFor="sim-stop"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600"
              >
                Student Waiting Stop (<code>j</code>)
              </label>
              <select
                id="sim-stop"
                value={stop}
                onChange={(e) => {
                  setActivePresetId('custom');
                  setStop(Number(e.target.value));
                }}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900 focus:border-[#0F4C5C] focus:outline-none"
              >
                {CAMPUS_STOPS.map((st) => (
                  <option key={st.index} value={st.index}>
                    Stop {st.index}: {st.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Fraction done */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="sim-fraction"
                  className="text-xs font-bold uppercase tracking-wider text-slate-600"
                >
                  Fraction Done (<code>f</code>)
                </label>
                <span className="font-mono-num text-xs font-bold text-[#0F4C5C]">
                  {fractionDone.toFixed(2)} ({Math.round(fractionDone * 100)}%)
                </span>
              </div>
              <input
                id="sim-fraction"
                type="range"
                min={0}
                max={0.95}
                step={0.05}
                value={fractionDone}
                onChange={(e) => {
                  setActivePresetId('custom');
                  setFractionDone(Number(e.target.value));
                }}
                className="w-full accent-[#0F4C5C]"
              />
            </div>

            {/* Live ratio */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="sim-ratio"
                  className="text-xs font-bold uppercase tracking-wider text-slate-600"
                >
                  Live Ratio
                </label>
                <span className="font-mono-num text-xs font-bold text-[#0F4C5C]">
                  {liveRatio.toFixed(2)}×
                </span>
              </div>
              <input
                id="sim-ratio"
                type="range"
                min={0.7}
                max={1.6}
                step={0.05}
                value={liveRatio}
                onChange={(e) => {
                  setActivePresetId('custom');
                  setLiveRatio(Number(e.target.value));
                }}
                className="w-full accent-[#0F4C5C]"
              />
            </div>
          </div>

          {/* Time Bucket */}
          <div className="mt-4">
            <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
              Time Bucket
            </span>
            <div className="grid grid-cols-3 gap-2">
              {TIME_BUCKET_OPTIONS.map((tb) => (
                <button
                  key={tb.id}
                  type="button"
                  onClick={() => {
                    setActivePresetId('custom');
                    setTimeBucket(tb.id);
                    if (tb.id === 'evening') {
                      setTripCounts([2, 0, 0, 0]);
                    } else {
                      setTripCounts([3, 3, 3, 3]);
                    }
                  }}
                  className={`rounded-xl border px-2.5 py-2 text-xs font-bold transition-colors ${
                    timeBucket === tb.id
                      ? 'border-[#0F4C5C] bg-[#0F4C5C] text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {tb.id === 'morning'
                    ? 'Morning'
                    : tb.id === 'afternoon'
                      ? 'Afternoon'
                      : 'Evening'}
                </button>
              ))}
            </div>
          </div>

          {/* Per-Segment Past Trip Counts */}
          <div className="mt-4 border-t border-slate-100 pt-4">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Past Trip Count per Segment (&ge;3 = Approach B, &lt;3 = Fallback A)
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {[0, 1, 2, 3].map((segIdx) => {
                const count = tripCounts[segIdx];
                const isApproachB = count >= 3;
                return (
                  <div
                    key={segIdx}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-2.5"
                  >
                    <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                      <span>Seg {segIdx}</span>
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] ${
                          isApproachB
                            ? 'bg-[#0F4C5C]/12 text-[#0F4C5C]'
                            : 'bg-amber-100 text-amber-900'
                        }`}
                      >
                        {isApproachB ? 'App. B' : 'Fallback A'}
                      </span>
                    </div>
                    <input
                      aria-label={`Past trips for segment ${segIdx}`}
                      type="range"
                      min={0}
                      max={5}
                      step={1}
                      value={count}
                      onChange={(e) => updateTripCount(segIdx, Number(e.target.value))}
                      className="mt-2 w-full accent-[#0F4C5C]"
                    />
                    <div className="font-mono-num mt-0.5 text-center text-xs font-semibold text-slate-600">
                      {count} {count === 1 ? 'trip' : 'trips'}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Computed Output Card + Mini Route Preview */}
        <section
          aria-label="Computed ETA output"
          className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 lg:col-span-5"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Algorithm Output
              </span>
              {result.status === 'eta' && (
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                    result.usedFallback
                      ? 'bg-amber-100 text-amber-900'
                      : 'bg-[#0F4C5C]/10 text-[#0F4C5C]'
                  }`}
                >
                  {result.usedFallback ? (
                    <>
                      <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                      <span>Approach A Fallback</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      <span>Refined Approach B</span>
                    </>
                  )}
                </span>
              )}
            </div>

            <div className="my-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
              {result.status === 'passed' ? (
                <div>
                  <div
                    data-testid="sim-eta-output"
                    className="text-xl font-extrabold text-slate-800"
                  >
                    {result.message}
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    Condition triggered: <code>stop ({stop}) &lt; segment ({segment})</code> or{' '}
                    <code>stop === segment &amp;&amp; fraction_done &gt; 0</code>.
                  </p>
                </div>
              ) : result.status === 'arriving' ? (
                <div>
                  <div
                    data-testid="sim-eta-output"
                    className="font-mono-num text-4xl font-extrabold text-amber-600"
                  >
                    0 minutes
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    Boundary condition: <code>stop ({stop}) === segment ({segment})</code> and{' '}
                    <code>fraction_done = 0</code>.
                  </p>
                </div>
              ) : (
                <div>
                  <div className="flex flex-wrap items-baseline gap-2.5">
                    <span
                      data-testid="sim-eta-output"
                      className="font-mono-num text-4xl font-extrabold text-[#0F4C5C]"
                    >
                      {result.minutes} min
                    </span>
                    <span className="font-mono-num text-xs font-semibold text-slate-500">
                      round({result.rawTotal.toFixed(2)} × {liveRatio.toFixed(2)} ={' '}
                      {(result.rawTotal * liveRatio).toFixed(2)})
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-1 border-t border-slate-200 pt-2.5 text-xs">
                    <span className="text-slate-600">Fixed 20 km/h Baseline (Approach A):</span>
                    <span className="font-mono-num font-bold text-slate-800">
                      {result.baselineApproachA.minutes} min (
                      {result.baselineApproachA.rawMinutes.toFixed(2)} min ·{' '}
                      {Math.round(result.baselineApproachA.remainingMeters)}m)
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          <RouteDiagramSVG
            selectedStop={stop}
            segmentLengths={segmentLengths}
            buses={[
              {
                id: 'SIM-BUS',
                label: 'Sim Bus',
                segment,
                fraction_done: fractionDone,
                status: result.status,
                etaLabel: etaBadgeLabel,
              },
            ]}
          />
        </section>
      </div>

      {/* Step-by-Step Segment Trace Table */}
      <section
        aria-label="Segment trace table"
        className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4.5 w-4.5 text-amber-500" aria-hidden="true" />
            <h2 className="text-base font-bold text-slate-900">Step-by-Step Trace Table</h2>
          </div>
          <span className="text-xs text-slate-500">
            Loops <code>s = {segment} .. {Math.max(segment, stop - 1)}</code>
          </span>
        </div>

        {result.segmentBreakdown.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center text-sm text-slate-600">
            No segment loop executed — terminated early with status{' '}
            <span className="font-bold text-slate-900">&ldquo;{result.status}&rdquo;</span> (
            {result.status !== 'eta' ? result.message : `${result.minutes} min`}).
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-600">
                  <th className="px-3 py-2.5">Segment</th>
                  <th className="px-3 py-2.5">Share</th>
                  <th className="px-3 py-2.5">Length / Rem.</th>
                  <th className="px-3 py-2.5">Past Trips</th>
                  <th className="px-3 py-2.5">Method</th>
                  <th className="px-3 py-2.5 text-right">Full Seg (min)</th>
                  <th className="px-3 py-2.5 text-right">Subtotal (min)</th>
                  <th className="px-3 py-2.5 text-right">Baseline A (min)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {result.segmentBreakdown.map((row) => (
                  <tr key={row.segmentIndex} className="hover:bg-slate-50/70">
                    <td className="px-3 py-2.5 font-semibold text-slate-900">
                      Seg {row.segmentIndex}{' '}
                      <span className="text-xs font-normal text-slate-500">
                        (S{row.fromStopIndex}→S{row.toStopIndex})
                      </span>
                    </td>
                    <td className="font-mono-num px-3 py-2.5 text-slate-700">
                      {row.share.toFixed(2)}
                    </td>
                    <td className="font-mono-num px-3 py-2.5 text-slate-700">
                      {row.lengthMeters}m / {Math.round(row.remainingMeters)}m
                    </td>
                    <td className="font-mono-num px-3 py-2.5 text-slate-700">{row.tripCount}</td>
                    <td className="px-3 py-2.5">
                      {row.method === 'approach_b' ? (
                        <span className="inline-flex rounded-full bg-[#0F4C5C]/10 px-2 py-0.5 text-xs font-bold text-[#0F4C5C]">
                          Approach B
                        </span>
                      ) : (
                        <span className="inline-flex rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-900">
                          Fallback A
                        </span>
                      )}
                    </td>
                    <td className="font-mono-num px-3 py-2.5 text-right text-slate-700">
                      {row.fullSegmentMinutes.toFixed(2)}
                    </td>
                    <td className="font-mono-num px-3 py-2.5 text-right font-bold text-slate-900">
                      {row.weightedMinutes.toFixed(2)}
                    </td>
                    <td className="font-mono-num px-3 py-2.5 text-right text-slate-500">
                      {row.baselineMinutes.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
              {result.status === 'eta' && (
                <tfoot className="border-t-2 border-slate-200 bg-slate-50/80 text-xs font-bold text-slate-800">
                  <tr>
                    <td colSpan={6} className="px-3 py-2 text-right uppercase text-slate-500">
                      Unscaled Subtotal (<code>rawTotal</code>)
                    </td>
                    <td className="font-mono-num px-3 py-2 text-right text-slate-900">
                      {result.rawTotal.toFixed(2)} min
                    </td>
                    <td className="font-mono-num px-3 py-2 text-right text-slate-600">
                      {result.baselineApproachA.rawMinutes.toFixed(2)} min
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={6} className="px-3 py-2 text-right uppercase text-slate-500">
                      Live Ratio Scaling (<code>&times; {liveRatio.toFixed(2)}</code>) &rarr; Rounded Final ETA
                    </td>
                    <td className="font-mono-num px-3 py-2 text-right text-sm text-[#0F4C5C]">
                      {result.minutes} min
                    </td>
                    <td className="font-mono-num px-3 py-2 text-right text-slate-700">
                      {result.baselineApproachA.minutes} min
                    </td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        )}
      </section>

      {/* Approach A vs. Approach B Comparison Table */}
      <section
        aria-label="Approach A versus Approach B comparison"
        className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
      >
        <h2 className="mb-3 text-base font-bold text-slate-900">
          Approach A vs. Approach B Comparison
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-600">
                <th className="w-40 px-3.5 py-2.5">Dimension</th>
                <th className="px-3.5 py-2.5">Approach A (Fixed-Speed Baseline)</th>
                <th className="px-3.5 py-2.5 text-[#0F4C5C]">
                  Approach B (Refined + Fallback A)
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              <tr>
                <th className="px-3.5 py-3 font-bold text-slate-900">Core Logic</th>
                <td className="px-3.5 py-3">
                  Divides remaining segment distance by a constant 20 km/h (<code>333.33 m/min</code>).
                </td>
                <td className="px-3.5 py-3 font-medium text-slate-900">
                  Averages historical trips per time bucket &amp; segment (&ge;3 trips), falls
                  back to 20 km/h if sparse, and scales total by <code>live_ratio</code>.
                </td>
              </tr>
              <tr>
                <th className="px-3.5 py-3 font-bold text-slate-900">Inputs</th>
                <td className="px-3.5 py-3">
                  <code>segment</code>, <code>fraction_done</code>, <code>stop</code>,{' '}
                  <code>segment_lengths</code>, fixed <code>333.33 m/min</code>.
                </td>
                <td className="px-3.5 py-3">
                  All Approach A inputs plus <code>time_bucket</code>,{' '}
                  <code>history[bucket][seg]</code>, and <code>live_ratio</code>.
                </td>
              </tr>
              <tr>
                <th className="px-3.5 py-3 font-bold text-slate-900">Strength for WHO</th>
                <td className="px-3.5 py-3">
                  Works on Day 1 with zero history; gives students a consistent baseline estimate.
                </td>
                <td className="px-3.5 py-3">
                  Reflects real campus peak slowdowns &amp; current trip delay so students decide
                  confidently whether to wait.
                </td>
              </tr>
              <tr>
                <th className="px-3.5 py-3 font-bold text-slate-900">Weakness</th>
                <td className="px-3.5 py-3">
                  Ignores morning gate congestion, dwell times, and real-time delays (
                  <code>live_ratio</code>).
                </td>
                <td className="px-3.5 py-3">
                  Requires &ge;3 historical trips per bucket/segment and relies on segment
                  completion to refresh <code>live_ratio</code>.
                </td>
              </tr>
              <tr>
                <th className="px-3.5 py-3 font-bold text-slate-900">Recommendation</th>
                <td className="px-3.5 py-3">
                  Retain strictly as the automatic per-segment safety fallback (&lt;3 trips).
                </td>
                <td className="px-3.5 py-3 font-semibold text-[#0F4C5C]">
                  Primary production estimator for BusPulse across all campus corridors.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

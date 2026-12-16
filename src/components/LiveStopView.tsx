import {
  AlertTriangle,
  Bus,
  Clock,
  Info,
  MapPin,
  Pause,
  Play,
  RotateCcw,
  TrendingUp,
} from 'lucide-react';
import {
  CAMPUS_STOPS,
  SAMPLE_HISTORY,
  STUDENT_WAITING_STOPS,
  TIME_BUCKET_OPTIONS,
} from '../data/campusData';
import type { SimulatedBus, TimeBucket } from '../types/transit';
import { calculateETA, DEFAULT_SEGMENT_LENGTHS } from '../utils/etaEngine';
import { RouteDiagramSVG, type DiagramBusMarker } from './RouteDiagramSVG';

interface LiveStopViewProps {
  selectedStop: number;
  onSelectStop: (stopIndex: number) => void;
  timeBucket: TimeBucket;
  onSelectTimeBucket: (bucket: TimeBucket) => void;
  buses: SimulatedBus[];
  isSimulating: boolean;
  onToggleSimulation: () => void;
  onResetSimulation: () => void;
}

export function LiveStopView({
  selectedStop,
  onSelectStop,
  timeBucket,
  onSelectTimeBucket,
  buses,
  isSimulating,
  onToggleSimulation,
  onResetSimulation,
}: LiveStopViewProps) {
  const activeStopInfo =
    CAMPUS_STOPS.find((s) => s.index === selectedStop) ?? STUDENT_WAITING_STOPS[2];
  const segmentLengths = [...DEFAULT_SEGMENT_LENGTHS];

  const busComputations = buses.map((bus) => {
    const result = calculateETA({
      segment: bus.segment,
      fraction_done: bus.fraction_done,
      stop: selectedStop,
      time_bucket: timeBucket,
      history: SAMPLE_HISTORY,
      segment_lengths: segmentLengths,
      live_ratio: bus.live_ratio,
    });
    return { bus, result };
  });

  const diagramBuses: DiagramBusMarker[] = busComputations.map(({ bus, result }) => ({
    id: bus.id,
    label: bus.label,
    segment: bus.segment,
    fraction_done: bus.fraction_done,
    status: result.status,
    etaLabel:
      result.status === 'passed'
        ? 'Passed'
        : result.status === 'arriving'
          ? '0 min'
          : `${result.minutes} min`,
  }));

  return (
    <div className="space-y-5">
      {/* Subtle prototype disclaimer banner */}
      <div className="flex items-start gap-3 rounded-xl border border-amber-200/80 bg-amber-50/70 px-4 py-3 text-sm text-amber-950">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
        <p className="leading-snug">
          Prototype simulation using sample trip history — not yet connected to live campus bus GPS.
        </p>
      </div>

      {/* Student Stop & Time Bucket Controls */}
      <section
        aria-label="Stop and time window selection"
        className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
      >
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Waiting Stop Selector */}
          <div className="lg:col-span-7">
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                <MapPin className="h-3.5 w-3.5 text-[#0F4C5C]" aria-hidden="true" />
                <span>Your Waiting Stop</span>
              </label>
              <span className="text-xs font-medium text-slate-500">
                {activeStopInfo.landmark}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {STUDENT_WAITING_STOPS.map((stop) => {
                const isSelected = stop.index === selectedStop;
                return (
                  <button
                    key={stop.code}
                    type="button"
                    onClick={() => onSelectStop(stop.index)}
                    className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition-all ${
                      isSelected
                        ? 'border-[#0F4C5C] bg-[#0F4C5C] text-white shadow-sm'
                        : 'border-slate-200 bg-slate-50/70 text-slate-800 hover:border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="truncate text-sm font-bold">
                        Stop {stop.index}: {stop.name}
                      </div>
                      <div
                        className={`truncate text-xs ${
                          isSelected ? 'text-teal-100' : 'text-slate-500'
                        }`}
                      >
                        {stop.landmark}
                      </div>
                    </div>
                    <span
                      className={`ml-2 shrink-0 rounded-md px-2 py-0.5 text-xs font-bold ${
                        isSelected
                          ? 'bg-amber-400 text-slate-950'
                          : 'bg-white text-slate-600 ring-1 ring-slate-200'
                      }`}
                    >
                      {stop.code}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Time Bucket Selector */}
          <div className="lg:col-span-5">
            <div className="mb-2.5 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
              <Clock className="h-3.5 w-3.5 text-[#0F4C5C]" aria-hidden="true" />
              <span>Service Time Bucket</span>
            </div>

            <div className="space-y-2">
              {TIME_BUCKET_OPTIONS.map((bucket) => {
                const isSelected = bucket.id === timeBucket;
                return (
                  <button
                    key={bucket.id}
                    type="button"
                    onClick={() => onSelectTimeBucket(bucket.id)}
                    className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition-all ${
                      isSelected
                        ? 'border-[#0F4C5C] bg-[#0F4C5C]/8 ring-1 ring-[#0F4C5C]'
                        : 'border-slate-200 bg-slate-50/70 hover:border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-bold text-slate-900">{bucket.label}</div>
                      <div className="text-xs text-slate-500">{bucket.sublabel}</div>
                    </div>
                    {bucket.id === 'evening' && (
                      <span className="ml-2 shrink-0 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                        Fallback
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Interactive SVG Route Corridor */}
      <section
        aria-label="Campus route simulation"
        className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Live Campus Route Corridor (Stops 0–4)
            </h2>
            <p className="text-xs text-slate-500">
              Click any stop marker (1–4) or watch shuttles advance along Segments 0–3.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleSimulation}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                isSimulating
                  ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                  : 'bg-[#0F4C5C] text-white hover:bg-[#0c3d4a]'
              }`}
            >
              {isSimulating ? (
                <>
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Pause Sim</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Play Sim</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onResetSimulation}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        <RouteDiagramSVG
          selectedStop={selectedStop}
          segmentLengths={segmentLengths}
          buses={diagramBuses}
          onSelectStop={onSelectStop}
        />
      </section>

      {/* Arrival Cards */}
      <section aria-label="Estimated bus arrivals">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-900">
            Arrivals at Stop {selectedStop}: {activeStopInfo.name}
          </h2>
          <span className="text-xs font-medium text-slate-500">
            Sorted by route sequence · Fixed speed baseline = 20 km/h (333.33 m/min)
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {busComputations.map(({ bus, result }) => {
            const isPassed = result.status === 'passed';
            const isArriving = result.status === 'arriving';
            const usedFallback = result.status === 'eta' && result.usedFallback;

            const deltaMinutes =
              result.status === 'eta'
                ? result.minutes - result.baselineApproachA.minutes
                : 0;

            return (
              <article
                key={bus.id}
                className={`flex flex-col justify-between rounded-2xl border p-4 shadow-sm transition-all sm:p-5 ${
                  isPassed
                    ? 'border-slate-200 bg-slate-50/90 opacity-85'
                    : isArriving
                      ? 'border-amber-300 bg-amber-50/40 ring-1 ring-amber-200'
                      : 'border-slate-200 bg-white'
                }`}
              >
                <div>
                  {/* Card Top Header */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                          isPassed
                            ? 'bg-slate-200 text-slate-600'
                            : 'bg-[#0F4C5C]/10 text-[#0F4C5C]'
                        }`}
                      >
                        <Bus className="h-4.5 w-4.5" aria-hidden="true" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">{bus.label}</h3>
                        <p className="text-xs text-slate-500">
                          Seg {bus.segment} · {Math.round(bus.fraction_done * 100)}% complete
                        </p>
                      </div>
                    </div>

                    <span className="font-mono-num rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                      {bus.live_ratio.toFixed(2)}× live
                    </span>
                  </div>

                  {/* Primary ETA Display */}
                  <div className="my-4">
                    {isPassed ? (
                      <div className="rounded-xl bg-slate-200/70 px-3.5 py-3 text-slate-700">
                        <p className="text-sm font-bold">{result.message}</p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          Currently ahead on Segment {bus.segment}
                        </p>
                      </div>
                    ) : isArriving ? (
                      <div className="flex flex-wrap items-baseline gap-2">
                        <span className="font-mono-num text-4xl font-extrabold tracking-tight text-amber-600">
                          0 min
                        </span>
                        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-900">
                          Arriving now
                        </span>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-baseline gap-2">
                        <span className="font-mono-num text-4xl font-extrabold tracking-tight text-[#0F4C5C]">
                          {result.minutes} min
                        </span>
                        <span className="font-mono-num text-xs font-medium text-slate-500">
                          (raw {(result.rawTotal * bus.live_ratio).toFixed(2)} min)
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Method Badge & Baseline Comparison */}
                <div className="space-y-2 border-t border-slate-100 pt-3">
                  {result.status === 'eta' && (
                    <>
                      <div className="flex items-center gap-1.5">
                        {usedFallback ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-900">
                            <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Approach A Fallback (&lt;3 trips)</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0F4C5C]/10 px-2.5 py-1 text-xs font-bold text-[#0F4C5C]">
                            <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Approach B (Past Trips + Live Ratio)</span>
                          </span>
                        )}
                      </div>

                      <div className="flex items-center justify-between text-xs text-slate-600">
                        <span>Fixed 20 km/h baseline:</span>
                        <span className="font-mono-num font-semibold text-slate-800">
                          {result.baselineApproachA.minutes} min
                          {deltaMinutes !== 0 && (
                            <span
                              className={`ml-1.5 ${
                                deltaMinutes > 0 ? 'text-amber-700' : 'text-teal-700'
                              }`}
                            >
                              ({deltaMinutes > 0 ? `+${deltaMinutes}` : deltaMinutes} min)
                            </span>
                          )}
                        </span>
                      </div>
                    </>
                  )}

                  {result.status === 'arriving' && (
                    <div className="text-xs font-semibold text-amber-800">
                      Boundary check: Bus at start of Segment {bus.segment} (f = 0)
                    </div>
                  )}

                  {result.status === 'passed' && (
                    <div className="text-xs font-medium text-slate-500">
                      No-action state: Wait for the next shuttle behind Stop {selectedStop}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}

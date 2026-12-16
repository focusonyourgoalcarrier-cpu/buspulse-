import { CAMPUS_STOPS } from '../data/campusData';

export interface DiagramBusMarker {
  id: string;
  label: string;
  segment: number;
  fraction_done: number;
  status: 'eta' | 'arriving' | 'passed';
  etaLabel: string;
}

interface RouteDiagramSVGProps {
  selectedStop: number;
  segmentLengths: number[];
  buses: DiagramBusMarker[];
  onSelectStop?: (stopIndex: number) => void;
}

const STOP_X = [60, 190, 320, 450, 580];
const TRACK_Y = 92;

export function RouteDiagramSVG({
  selectedStop,
  segmentLengths,
  buses,
  onSelectStop,
}: RouteDiagramSVGProps) {
  return (
    <div className="w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-50/70 p-2.5 sm:p-4">
      <svg
        viewBox="0 0 640 184"
        className="h-auto w-full select-none"
        role="img"
        aria-label="Campus bus route diagram showing stops 0 to 4, segments 0 to 3, and live bus positions"
      >
        {/* Segment tracks & labels */}
        {[0, 1, 2, 3].map((segIdx) => {
          const x1 = STOP_X[segIdx];
          const x2 = STOP_X[segIdx + 1];
          const midX = (x1 + x2) / 2;
          const isAheadOfSelected = segIdx < selectedStop;

          return (
            <g key={`seg-${segIdx}`}>
              {/* Base track */}
              <line
                x1={x1}
                y1={TRACK_Y}
                x2={x2}
                y2={TRACK_Y}
                stroke={isAheadOfSelected ? '#0F4C5C' : '#CBD5E1'}
                strokeWidth={8}
                strokeLinecap="round"
                strokeOpacity={isAheadOfSelected ? 0.25 : 0.7}
              />
              {/* Center dashed transit guide */}
              <line
                x1={x1}
                y1={TRACK_Y}
                x2={x2}
                y2={TRACK_Y}
                stroke={isAheadOfSelected ? '#0F4C5C' : '#94A3B8'}
                strokeWidth={2}
                strokeDasharray="6 6"
              />
              {/* Segment pill */}
              <rect
                x={midX - 45}
                y={TRACK_Y + 14}
                width={90}
                height={20}
                rx={10}
                fill="#FFFFFF"
                stroke="#E2E8F0"
              />
              <text
                x={midX}
                y={TRACK_Y + 27.5}
                textAnchor="middle"
                className="fill-slate-600 text-[10.5px] font-semibold"
              >
                Seg {segIdx} · {segmentLengths[segIdx] ?? 1000}m
              </text>
            </g>
          );
        })}

        {/* Stop nodes (0..4) */}
        {CAMPUS_STOPS.map((stop) => {
          const x = STOP_X[stop.index];
          const isSelected = stop.index === selectedStop;
          const isSelectable = Boolean(onSelectStop) && stop.index >= 1;

          return (
            <g
              key={stop.code}
              onClick={() => isSelectable && onSelectStop?.(stop.index)}
              className={isSelectable ? 'cursor-pointer' : undefined}
            >
              {isSelected && (
                <>
                  <circle
                    cx={x}
                    cy={TRACK_Y}
                    r={18}
                    fill="#F59E0B"
                    fillOpacity={0.2}
                  />
                  <rect
                    x={x - 30}
                    y={14}
                    width={60}
                    height={19}
                    rx={9.5}
                    fill="#F59E0B"
                  />
                  <text
                    x={x}
                    y={27}
                    textAnchor="middle"
                    className="fill-slate-950 text-[10px] font-bold"
                  >
                    YOUR STOP
                  </text>
                </>
              )}

              <circle
                cx={x}
                cy={TRACK_Y}
                r={isSelected ? 11 : 9}
                fill={isSelected ? '#F59E0B' : stop.index === 0 ? '#0F4C5C' : '#FFFFFF'}
                stroke={isSelected ? '#B45309' : '#0F4C5C'}
                strokeWidth={3}
              />

              <text
                x={x}
                y={TRACK_Y + 4}
                textAnchor="middle"
                className={`text-[9px] font-bold ${
                  isSelected
                    ? 'fill-slate-950'
                    : stop.index === 0
                      ? 'fill-white'
                      : 'fill-[#0F4C5C]'
                }`}
              >
                {stop.index}
              </text>

              <text
                x={x}
                y={146}
                textAnchor="middle"
                className={`text-[11.5px] font-bold ${
                  isSelected ? 'fill-[#0F4C5C]' : 'fill-slate-800'
                }`}
              >
                {stop.shortName}
              </text>
              <text
                x={x}
                y={162}
                textAnchor="middle"
                className="fill-slate-500 text-[10px] font-medium"
              >
                Stop {stop.index}
              </text>
            </g>
          );
        })}

        {/* Bus markers positioned along segments */}
        {buses.map((bus, idx) => {
          const clampedSeg = Math.max(0, Math.min(3, bus.segment));
          const xStart = STOP_X[clampedSeg];
          const xEnd = STOP_X[clampedSeg + 1];
          const xPos = xStart + (xEnd - xStart) * Math.max(0, Math.min(1, bus.fraction_done));
          // Vertical stagger slightly only if buses are very close
          const yOffset = idx % 2 === 0 ? -24 : -42;
          const badgeFill =
            bus.status === 'passed'
              ? '#64748B'
              : bus.status === 'arriving'
                ? '#D97706'
                : '#0F4C5C';

          return (
            <g
              key={bus.id}
              transform={`translate(${xPos}, ${TRACK_Y})`}
              style={{ transition: 'transform 280ms linear' }}
            >
              {/* Connector stem */}
              <line
                x1={0}
                y1={-6}
                x2={0}
                y2={yOffset + 12}
                stroke={badgeFill}
                strokeWidth={2}
              />
              {/* Bus dot on track */}
              <circle cx={0} cy={0} r={5.5} fill={badgeFill} stroke="#FFFFFF" strokeWidth={2} />

              {/* Bus pill */}
              <rect
                x={-44}
                y={yOffset - 11}
                width={88}
                height={22}
                rx={6}
                fill={badgeFill}
              />
              <text
                x={0}
                y={yOffset + 3.5}
                textAnchor="middle"
                className="fill-white text-[10px] font-bold"
              >
                {bus.label} · {bus.etaLabel}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

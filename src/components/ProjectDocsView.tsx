import {
  AlertCircle,
  Ban,
  Compass,
  GraduationCap,
  HeartHandshake,
  MapPin,
  ShieldAlert,
  Users,
} from 'lucide-react';

const PROBLEM_ELEMENTS = [
  {
    tag: 'WHO',
    title: 'Campus Commuting Students',
    icon: Users,
    body: 'Undergraduate and postgraduate students at Jain (Deemed-to-be University), Faculty of Engineering and Technology (FET) waiting at fixed campus bus stops for intra-campus shuttles.',
  },
  {
    tag: 'WHAT',
    title: 'Segment-Aware Arrival-Time Estimation',
    icon: Compass,
    body: 'Estimates remaining minutes to a selected campus stop using historical segment trip averages (≥3 trips per time bucket) scaled by live pace, with automatic fallback to fixed 20 km/h speed when data is sparse.',
  },
  {
    tag: 'WHERE / WHEN',
    title: 'Fixed Campus Corridor (Stops 0–4)',
    icon: MapPin,
    body: 'Across Stops 0–4 (Campus Bus Bay, Main Gate, Academic Block A, Engineering Block, Hostel Junction) during Morning Peak, Afternoon, and Evening service buckets.',
  },
  {
    tag: 'WHY IT MATTERS',
    title: 'Eliminates Blind Waiting Decisions',
    icon: HeartHandshake,
    body: 'Knowing whether a bus is 2 minutes away, 12 minutes away, or has already passed lets students decide immediately whether to wait at the stop or walk / choose another option.',
  },
  {
    tag: 'BOUNDARY STATEMENT',
    title: 'Strict Single-Purpose Scope',
    icon: Ban,
    body: 'BusPulse estimates arrival times on fixed campus routes only. It deliberately excludes ticketing, payments, route/timetable editing, external routes, seat occupancy, and driver ratings.',
  },
];

const KNOWN_LIMITATIONS = [
  {
    number: '01',
    title: 'Not yet tested on real bus GPS/trip data',
    detail:
      'All live simulation buses and time-bucket averages currently use calibrated sample datasets rather than live campus GPS telemetry.',
  },
  {
    number: '02',
    title: 'Segments with <3 trips fall back to 20 km/h',
    detail:
      'When a segment has fewer than 3 historical trips in the active time bucket (such as sparse evening service), the estimator falls back to fixed-speed Approach A (333.33 m/min).',
  },
  {
    number: '03',
    title: 'live_ratio updates only on completed segments',
    detail:
      'Mid-segment slowdowns or sudden stops are not reflected in live_ratio until the shuttle completes the current segment and records its segment ratio.',
  },
  {
    number: '04',
    title: 'Assumes bus position is already map-matched to a segment',
    detail:
      'The ETA engine requires clean (segment, fraction_done) inputs and does not perform raw GPS latitude/longitude snap-to-route map matching.',
  },
];

const TEAM_MEMBERS = [
  {
    name: 'Nissi Raj',
    usn: '26BTRGA116',
    role: 'Problem Framing & ETA Algorithm Design',
  },
  {
    name: 'Piyush Kumar',
    usn: '26BTRGA117',
    role: 'Simulation Engine, Testing & UI Engineering',
  },
  {
    name: 'Team Member 3',
    usn: '25ESCS01 Cohort',
    role: 'Documentation, Edge-Case Validation & CA3 Demo',
  },
];

export function ProjectDocsView() {
  return (
    <div className="space-y-6">
      {/* 5-Element Problem Framing */}
      <section
        aria-label="Five-element problem framing"
        className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              5-Element Problem Framing
            </h2>
            <p className="text-xs text-slate-500">
              Course 25ESCS01 (B.Tech CSE) · Engineering Problem Formulation &amp; Scope Boundaries
            </p>
          </div>
          <span className="rounded-full bg-[#0F4C5C]/10 px-3 py-1 text-xs font-bold text-[#0F4C5C]">
            CA3 Documentation Hub
          </span>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {PROBLEM_ELEMENTS.map((item) => {
            const Icon = item.icon;
            const isBoundary = item.tag === 'BOUNDARY STATEMENT';
            return (
              <article
                key={item.tag}
                className={`rounded-xl border p-4 ${
                  isBoundary
                    ? 'border-amber-200 bg-amber-50/50 sm:col-span-2 lg:col-span-2'
                    : 'border-slate-200 bg-slate-50/60'
                }`}
              >
                <div className="mb-2 flex items-center gap-2">
                  <span
                    className={`inline-flex h-7 w-7 items-center justify-center rounded-lg ${
                      isBoundary
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-[#0F4C5C] text-white'
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span
                    className={`text-xs font-extrabold tracking-wider ${
                      isBoundary ? 'text-amber-900' : 'text-[#0F4C5C]'
                    }`}
                  >
                    {item.tag}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{item.body}</p>
              </article>
            );
          })}
        </div>
      </section>

      {/* Known Limitations */}
      <section
        aria-label="Known system limitations"
        className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"
      >
        <div className="mb-4 flex items-center gap-2">
          <ShieldAlert className="h-5 w-5 text-amber-600" aria-hidden="true" />
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">Known Limitations</h2>
            <p className="text-xs text-slate-500">
              Transparent engineering constraints documented for CA3 evaluation
            </p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {KNOWN_LIMITATIONS.map((lim) => (
            <div
              key={lim.number}
              className="flex gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4"
            >
              <span className="font-mono-num flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-xs font-extrabold text-amber-900">
                {lim.number}
              </span>
              <div>
                <h3 className="text-sm font-bold text-slate-900">{lim.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">{lim.detail}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#0F4C5C]" aria-hidden="true" />
          <p>
            Negative Scope Enforcement: BusPulse intentionally omits ticketing/wallets, route or
            timetable editors, off-campus routes, crowding/seat metrics, and driver scoring.
          </p>
        </div>
      </section>

      {/* Team Credits */}
      <section
        aria-label="Team and institution credits"
        className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F4C5C] text-white">
              <GraduationCap className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                Jain (Deemed-to-be University) — Faculty of Engineering and Technology
              </h2>
              <p className="text-xs text-slate-500">
                B.Tech CSE · Course 25ESCS01 · BusPulse Project Team
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          {TEAM_MEMBERS.map((member) => (
            <div
              key={member.name}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
            >
              <div className="text-sm font-bold text-slate-900">{member.name}</div>
              <div className="font-mono-num mt-0.5 text-xs font-semibold text-[#0F4C5C]">
                {member.usn}
              </div>
              <div className="mt-1.5 text-xs text-slate-600">{member.role}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

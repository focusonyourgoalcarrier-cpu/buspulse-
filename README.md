# BusPulse — Campus Bus Arrival-Time Estimator

**Jain (Deemed-to-be University), Faculty of Engineering and Technology**  
Course `25ESCS01` (B.Tech CSE)

BusPulse estimates remaining minutes until the next campus bus arrives at fixed campus stops (`Stops 0–4` across `Segments 0–3`), helping students decide whether to wait at a stop or choose another way.

## ETA Algorithm (`src/utils/etaEngine.ts`)

Implements **Refined Approach B with Approach A Fallback**:

1. **Passed Check**: If `stop < segment` or (`stop === segment && fraction_done > 0`), returns `"Bus has already passed this stop"`.
2. **Boundary Check**: If `stop === segment && fraction_done === 0`, returns `0 minutes`.
3. **Per-Segment Accumulation (`s = segment .. stop - 1`)**:
   - `share = (s === segment) ? (1 - fraction_done) : 1`
   - If `history[time_bucket][s].length >= 3`: averages historical trip durations (**Approach B**).
   - Else (`< 3` trips): falls back to fixed 20 km/h speed (`333.33 m/min`, **Approach A Fallback**).
4. **Live Scaling**: Multiplies accumulated subtotal by `live_ratio` and rounds to the nearest minute.

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS, Lucide Icons
- **Testing**: Vitest (`src/utils/etaEngine.test.ts`)

## Scripts

```bash
npm install
npm test       # Run Vitest unit tests
npm run build  # Type-check and build production bundle
npm run dev    # Start local development server
```

## Team

- **Nissi Raj** (`26BTRGA116`)
- **Piyush Kumar** (`26BTRGA117`)
- **Team Member 3** (`25ESCS01` Cohort)

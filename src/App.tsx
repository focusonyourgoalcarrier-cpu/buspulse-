import { useEffect, useState } from 'react';
import { LiveStopView } from './components/LiveStopView';
import { Navbar, type AppView } from './components/Navbar';
import { ProjectDocsView } from './components/ProjectDocsView';
import { SimulatorView } from './components/SimulatorView';
import { INITIAL_SIMULATED_BUSES } from './data/campusData';
import type { SimulatedBus, TimeBucket } from './types/transit';

function advanceBusPosition(bus: SimulatedBus, deltaFraction: number): SimulatedBus {
  let nextSeg = bus.segment;
  let nextFrac = bus.fraction_done + deltaFraction;

  while (nextFrac >= 1) {
    nextFrac -= 1;
    nextSeg += 1;
    if (nextSeg > 3) {
      nextSeg = 0;
    }
  }

  return {
    ...bus,
    segment: nextSeg,
    fraction_done: Number(nextFrac.toFixed(4)),
  };
}

export function App() {
  const [activeView, setActiveView] = useState<AppView>('live');
  const [selectedStop, setSelectedStop] = useState<number>(3);
  const [timeBucket, setTimeBucket] = useState<TimeBucket>('morning');
  const [buses, setBuses] = useState<SimulatedBus[]>(() =>
    INITIAL_SIMULATED_BUSES.map((b) => ({ ...b })),
  );
  const [isSimulating, setIsSimulating] = useState<boolean>(true);

  useEffect(() => {
    if (!isSimulating) return;

    const timerId = window.setInterval(() => {
      setBuses((prev) =>
        prev.map((bus) => advanceBusPosition(bus, bus.simAdvancePerSec * 0.4)),
      );
    }, 400);

    return () => window.clearInterval(timerId);
  }, [isSimulating]);

  function handleResetSimulation() {
    setBuses(INITIAL_SIMULATED_BUSES.map((b) => ({ ...b })));
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20 text-slate-900 md:pb-10">
      <Navbar activeView={activeView} onChangeView={setActiveView} />

      <main className="mx-auto max-w-6xl px-4 py-5 sm:px-6 sm:py-6">
        {activeView === 'live' && (
          <LiveStopView
            selectedStop={selectedStop}
            onSelectStop={setSelectedStop}
            timeBucket={timeBucket}
            onSelectTimeBucket={setTimeBucket}
            buses={buses}
            isSimulating={isSimulating}
            onToggleSimulation={() => setIsSimulating((prev) => !prev)}
            onResetSimulation={handleResetSimulation}
          />
        )}

        {activeView === 'simulator' && <SimulatorView />}

        {activeView === 'docs' && <ProjectDocsView />}
      </main>
    </div>
  );
}

export default App;

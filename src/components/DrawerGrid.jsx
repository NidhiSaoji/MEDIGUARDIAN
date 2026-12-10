import { Cpu, Play, Plus } from 'lucide-react';
import StatusBadge from './StatusBadge';
import { formatTime12h } from '../data/dummyData';

export default function DrawerGrid({
  drawerMappings,
  medicines,
  mode = 'owner',
  highlightedDrawer = null,
  onAddToDrawer,
  onSimulateDispense,
}) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {drawerMappings.map((drawer) => {
        const assigned = medicines.filter(
          (med) => med.drawerNumber === drawer.drawerNumber
        );
        const actionable = assigned.find(
          (med) => med.status === 'ready' || med.status === 'scheduled'
        );
        const hasReady = assigned.some((med) => med.status === 'ready');
        const isHighlighted =
          highlightedDrawer === drawer.drawerNumber ||
          (mode === 'patient' && hasReady);

        return (
          <div
            key={drawer.drawerNumber}
            className={`flex flex-col justify-between rounded-2xl border bg-white p-4 shadow-card transition ${
              isHighlighted
                ? 'border-teal-400 ring-2 ring-teal-200/80'
                : 'border-sky-100 hover:border-sky-200'
            }`}
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-teal-500 to-sky-600 font-display text-sm font-bold text-white">
                      {drawer.drawerNumber}
                    </span>
                    <h3 className="font-display text-base font-bold text-slate-900">
                      Drawer {drawer.drawerNumber}
                    </h3>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {drawer.compartmentLabel}
                  </p>
                </div>

                {/* Predefined Servo Mapping Pill */}
                <span className="inline-flex items-center gap-1 rounded-lg bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-800 ring-1 ring-inset ring-sky-200">
                  <Cpu className="h-3.5 w-3.5 text-teal-600" />
                  {drawer.servoId} · {drawer.gpioPin}
                </span>
              </div>

              {isHighlighted && mode === 'patient' && (
                <div className="mt-3 rounded-lg bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-800 ring-1 ring-inset ring-teal-200">
                  Active Compartment — Collect from Drawer {drawer.drawerNumber}
                </div>
              )}

              <div className="mt-3.5 space-y-2">
                {assigned.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-sky-200 bg-sky-50/40 px-3 py-3 text-center text-xs text-slate-500">
                    No medicine assigned
                  </p>
                ) : (
                  assigned.map((med) => (
                    <div
                      key={med.id}
                      className="flex items-center justify-between gap-2 rounded-xl bg-sky-50/60 px-3 py-2 ring-1 ring-sky-100"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-800">
                          {med.medicineName}
                        </p>
                        <p className="text-xs text-slate-500">
                          {formatTime12h(med.scheduledTime)} · {med.dosage}
                        </p>
                      </div>
                      <StatusBadge status={med.status} />
                    </div>
                  ))
                )}
              </div>
            </div>

            {mode === 'owner' && (
              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-sky-100 pt-3">
                <button
                  type="button"
                  onClick={() => onAddToDrawer?.(drawer.drawerNumber)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-sky-200 bg-white px-3 py-1.5 text-xs font-semibold text-sky-800 transition hover:bg-sky-50"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Assign Med
                </button>
                <button
                  type="button"
                  disabled={!actionable}
                  onClick={() => onSimulateDispense?.(drawer.drawerNumber)}
                  title={
                    actionable
                      ? `Simulate ${drawer.servoId} step for ${actionable.medicineName}`
                      : 'No scheduled or ready dose in this drawer'
                  }
                  className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    actionable
                      ? 'bg-teal-600 text-white hover:bg-teal-700'
                      : 'cursor-not-allowed bg-slate-100 text-slate-400'
                  }`}
                >
                  <Play className="h-3.5 w-3.5" />
                  {actionable?.status === 'ready'
                    ? 'Mark Dispensed'
                    : 'Simulate Ready'}
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

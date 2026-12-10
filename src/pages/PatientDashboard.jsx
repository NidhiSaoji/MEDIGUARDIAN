import { useMemo, useState } from 'react';
import {
  AlertCircle,
  BellRing,
  Box,
  CalendarDays,
  CheckCircle2,
  Clock,
  Pill,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import StatusBadge from '../components/StatusBadge';
import DrawerGrid from '../components/DrawerGrid';
import { useMediGuardian } from '../context/MediGuardianContext';
import { STATUS_META, formatTime12h } from '../data/dummyData';

export default function PatientDashboard() {
  const {
    medicines,
    drawerMappings,
    updateMedicineStatus,
    currentUser,
  } = useMediGuardian();

  const [statusFilter, setStatusFilter] = useState('all');

  const statusCounts = useMemo(() => {
    return {
      all: medicines.length,
      scheduled: medicines.filter((m) => m.status === 'scheduled').length,
      ready: medicines.filter((m) => m.status === 'ready').length,
      dispensed: medicines.filter((m) => m.status === 'dispensed').length,
      missed: medicines.filter((m) => m.status === 'missed').length,
    };
  }, [medicines]);

  // Prioritize any dose currently "ready" to collect, otherwise the earliest "scheduled" dose
  const nextUpcomingMedicine = useMemo(() => {
    const readyDose = medicines.find((m) => m.status === 'ready');
    if (readyDose) return readyDose;
    return medicines.find((m) => m.status === 'scheduled') || null;
  }, [medicines]);

  const filteredMedicines = useMemo(() => {
    if (statusFilter === 'all') return medicines;
    return medicines.filter((m) => m.status === statusFilter);
  }, [medicines, statusFilter]);

  const todayFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="min-h-screen bg-sky-50/60">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Patient Greeting Header */}
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-semibold text-teal-700 ring-1 ring-inset ring-teal-200">
              <CalendarDays className="h-3.5 w-3.5" />
              {todayFormatted}
            </div>
            <h1 className="mt-2 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
              {currentUser?.role === 'user'
                ? `Welcome, ${currentUser.name.split(' (')[0]}`
                : "Patient's Daily Medicine Schedule"}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Track your scheduled medicines, see which drawer to open, and
              check dispensing status.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-2xl border border-sky-100 bg-white px-4 py-2.5 shadow-sm">
            <CheckCircle2 className="h-5 w-5 text-teal-600" />
            <div className="text-xs">
              <p className="font-bold text-slate-900">
                {statusCounts.dispensed} of {statusCounts.all} Taken
              </p>
              <p className="text-slate-500">Today&apos;s Progress</p>
            </div>
          </div>
        </div>

        {/* Next Upcoming Medicine Hero Card */}
        <section className="mt-6">
          {nextUpcomingMedicine ? (
            <div className="overflow-hidden rounded-3xl border border-teal-200 bg-gradient-to-br from-teal-600 via-teal-700 to-sky-700 p-6 text-white shadow-card sm:p-8">
              <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white backdrop-blur-sm">
                      {nextUpcomingMedicine.status === 'ready' ? (
                        <>
                          <BellRing className="h-3.5 w-3.5" />
                          Ready to Collect Now
                        </>
                      ) : (
                        <>
                          <Clock className="h-3.5 w-3.5" />
                          Next Upcoming Medicine
                        </>
                      )}
                    </span>
                    <StatusBadge
                      status={nextUpcomingMedicine.status}
                      size="sm"
                    />
                  </div>

                  <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
                    {nextUpcomingMedicine.medicineName}
                  </h2>

                  <div className="flex flex-wrap items-center gap-4 text-sm text-sky-50">
                    <span className="inline-flex items-center gap-1.5 font-semibold">
                      <Clock className="h-4 w-4 text-teal-200" />
                      {formatTime12h(nextUpcomingMedicine.scheduledTime)}
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-semibold">
                      <Pill className="h-4 w-4 text-teal-200" />
                      {nextUpcomingMedicine.dosage}
                    </span>
                    <span>· {nextUpcomingMedicine.frequency}</span>
                  </div>

                  {nextUpcomingMedicine.notes && (
                    <p className="text-sm text-teal-100">
                      Instruction: {nextUpcomingMedicine.notes}
                    </p>
                  )}
                </div>

                <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center lg:flex-col lg:items-end">
                  <div className="flex items-center gap-3 rounded-2xl bg-white px-5 py-3.5 text-slate-900 shadow-md">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-600 font-display text-xl font-extrabold text-white">
                      {nextUpcomingMedicine.drawerNumber}
                    </div>
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-sky-700">
                        Collect From
                      </p>
                      <p className="font-display text-lg font-extrabold text-slate-900">
                        Drawer {nextUpcomingMedicine.drawerNumber}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      updateMedicineStatus(
                        nextUpcomingMedicine.id,
                        'dispensed'
                      )
                    }
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-white/15 px-4 py-2.5 text-sm font-semibold text-white ring-1 ring-inset ring-white/30 transition hover:bg-white/25"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Mark as Dispensed / Taken
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-3xl border border-teal-200 bg-white p-6 text-center shadow-card sm:p-8">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-600">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h2 className="mt-3 font-display text-xl font-bold text-slate-900">
                No Upcoming Medicines Remaining
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                All scheduled doses for today are either dispensed or marked
                missed.
              </p>
            </div>
          )}
        </section>

        {/* Status Summary & Filter Pills */}
        <section className="mt-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Today&apos;s Medicine Schedule
            </h2>

            <div className="flex flex-wrap gap-2">
              {[
                { key: 'all', label: 'All' },
                { key: 'scheduled', label: STATUS_META.scheduled.label },
                { key: 'ready', label: STATUS_META.ready.label },
                { key: 'dispensed', label: STATUS_META.dispensed.label },
                { key: 'missed', label: STATUS_META.missed.label },
              ].map((tab) => {
                const active = statusFilter === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setStatusFilter(tab.key)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'bg-teal-600 text-white shadow-sm'
                        : 'border border-sky-200 bg-white text-slate-700 hover:bg-sky-50'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                        active
                          ? 'bg-white/20 text-white'
                          : 'bg-sky-100 text-sky-800'
                      }`}
                    >
                      {statusCounts[tab.key]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Schedule Cards */}
          {filteredMedicines.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-sky-100 bg-white p-10 text-center shadow-card">
              <p className="text-sm font-medium text-slate-600">
                No medicines with &ldquo;{statusFilter}&rdquo; status today.
              </p>
              <button
                type="button"
                onClick={() => setStatusFilter('all')}
                className="mt-3 rounded-xl bg-sky-50 px-4 py-2 text-xs font-semibold text-sky-800 hover:bg-sky-100"
              >
                Show All Medicines
              </button>
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              {filteredMedicines.map((med) => {
                const isReady = med.status === 'ready';
                const isMissed = med.status === 'missed';

                return (
                  <div
                    key={med.id}
                    className={`flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-card transition ${
                      isReady
                        ? 'border-teal-400 ring-2 ring-teal-200/70'
                        : isMissed
                          ? 'border-rose-200'
                          : 'border-sky-100'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div
                            className={`flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl font-display ${
                              isReady
                                ? 'bg-teal-600 text-white'
                                : 'bg-sky-50 text-sky-800 ring-1 ring-sky-200'
                            }`}
                          >
                            <span className="text-[10px] font-semibold uppercase leading-none opacity-80">
                              Drw
                            </span>
                            <span className="text-lg font-extrabold leading-tight">
                              {med.drawerNumber}
                            </span>
                          </div>
                          <div>
                            <h3 className="font-display text-lg font-bold text-slate-900">
                              {med.medicineName}
                            </h3>
                            <p className="text-xs font-medium text-slate-600">
                              {med.dosage} · {med.frequency}
                            </p>
                          </div>
                        </div>

                        <StatusBadge status={med.status} />
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl bg-sky-50/70 px-3.5 py-2.5 text-xs text-slate-700">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900">
                          <Clock className="h-4 w-4 text-teal-600" />
                          {formatTime12h(med.scheduledTime)}
                        </span>
                        <span className="text-slate-300">|</span>
                        <span className="inline-flex items-center gap-1.5 font-semibold text-teal-800">
                          <Box className="h-4 w-4 text-teal-600" />
                          Drawer {med.drawerNumber}
                        </span>
                      </div>

                      {med.notes && (
                        <p className="mt-2.5 text-xs text-slate-500">
                          {med.notes}
                        </p>
                      )}
                    </div>

                    {(med.status === 'ready' ||
                      med.status === 'scheduled' ||
                      med.status === 'missed') && (
                      <div className="mt-4 flex items-center justify-between gap-2 border-t border-sky-100 pt-3">
                        {isMissed ? (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-rose-600">
                            <AlertCircle className="h-3.5 w-3.5" />
                            Consult caretaker before late dose
                          </span>
                        ) : (
                          <span className="text-xs text-slate-500">
                            {isReady
                              ? 'Compartment unlocked for pickup'
                              : 'Waiting for scheduled time'}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            updateMedicineStatus(med.id, 'dispensed')
                          }
                          className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                            isReady
                              ? 'bg-teal-600 text-white hover:bg-teal-700'
                              : 'border border-sky-200 bg-white text-sky-800 hover:bg-sky-50'
                          }`}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Mark Dispensed
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Visual Smart Box Drawer Locator */}
        <section className="mt-8">
          <div className="mb-4">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Smart Box Drawer Locator
            </h2>
            <p className="text-xs text-slate-600">
              Highlighted drawers indicate compartments with doses ready or
              scheduled next.
            </p>
          </div>
          <DrawerGrid
            drawerMappings={drawerMappings}
            medicines={medicines}
            mode="patient"
            highlightedDrawer={nextUpcomingMedicine?.drawerNumber ?? null}
          />
        </section>
      </main>
    </div>
  );
}

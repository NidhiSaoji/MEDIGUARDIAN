import { useLocation } from 'react-router-dom';
import { AlarmClock, BellRing, Box, CheckCircle2, Clock, Pill, X } from 'lucide-react';
import { useMediGuardian } from '../context/MediGuardianContext';
import { formatTime12h, getServoForDrawer } from '../data/dummyData';

export default function ReminderModal() {
  const location = useLocation();
  const {
    activeReminder,
    reminderQueueCount,
    confirmReminderDispensed,
    snoozeReminder,
    dismissReminder,
  } = useMediGuardian();

  // Keep the login screen clean; show the interactive popup on dashboards
  if (!activeReminder || location.pathname === '/login') {
    return null;
  }

  const { medicine, isSnoozeWake } = activeReminder;
  const servo = getServoForDrawer(medicine.drawerNumber);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-sm"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="reminder-modal-title"
    >
      <div className="w-full max-w-lg overflow-hidden rounded-3xl border border-teal-200 bg-white shadow-2xl">
        {/* Top alert banner */}
        <div className="flex items-center justify-between bg-gradient-to-r from-teal-600 to-sky-600 px-6 py-4 text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm">
              <BellRing className="h-5 w-5 animate-bounce" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-teal-100">
                {isSnoozeWake ? 'Snoozed Reminder' : 'Scheduled Dose Alert'}
              </p>
              <h2
                id="reminder-modal-title"
                className="font-display text-lg font-extrabold"
              >
                Time to Take Your Medicine
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={() => dismissReminder(medicine.id)}
            className="rounded-lg p-1.5 text-white/80 transition hover:bg-white/15 hover:text-white"
            aria-label="Dismiss reminder"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6">
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-sky-100 bg-sky-50/70 p-4 sm:flex-row sm:items-center">
            <div>
              <h3 className="font-display text-2xl font-extrabold text-slate-900">
                {medicine.medicineName}
              </h3>
              <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-600">
                <span className="inline-flex items-center gap-1">
                  <Pill className="h-3.5 w-3.5 text-teal-600" />
                  {medicine.dosage}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-teal-600" />
                  {formatTime12h(medicine.scheduledTime)}
                </span>
              </div>
              {medicine.notes && (
                <p className="mt-2 text-xs text-slate-600">
                  Instruction: {medicine.notes}
                </p>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-3 rounded-2xl bg-white px-4 py-3 ring-1 ring-teal-200">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-600 font-display text-xl font-extrabold text-white">
                {medicine.drawerNumber}
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-sky-700">
                  Open Compartment
                </p>
                <p className="font-display text-base font-extrabold text-slate-900">
                  Drawer {medicine.drawerNumber}
                </p>
                <p className="text-[11px] font-medium text-slate-500">
                  {servo.servoId} · {servo.gpioPin}
                </p>
              </div>
            </div>
          </div>

          {reminderQueueCount > 1 && (
            <p className="mt-3 text-center text-xs font-semibold text-sky-700">
              +{reminderQueueCount - 1} more scheduled reminder
              {reminderQueueCount - 1 > 1 ? 's' : ''} waiting
            </p>
          )}

          {/* Action Buttons */}
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={() => confirmReminderDispensed(medicine.id)}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700"
            >
              <CheckCircle2 className="h-4 w-4" />
              Mark Dispensed
            </button>
            <button
              type="button"
              onClick={() => snoozeReminder(medicine.id, 5)}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm font-semibold text-sky-800 transition hover:bg-sky-100"
            >
              <AlarmClock className="h-4 w-4 text-teal-600" />
              Snooze 5m
            </button>
            <button
              type="button"
              onClick={() => dismissReminder(medicine.id)}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              <Box className="h-4 w-4" />
              Dismiss
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { AlertTriangle, Cpu, X } from 'lucide-react';
import {
  DOSAGE_OPTIONS,
  DRAWER_SERVO_MAPPINGS,
  FREQUENCY_OPTIONS,
  STATUS_META,
  getServoForDrawer,
} from '../data/dummyData';

const CUSTOM_DOSAGE_VALUE = '__custom__';

export default function MedicineFormModal({
  isOpen,
  onClose,
  onSubmit,
  initialMedicine = null,
  defaultDrawer = 1,
  existingMedicines = [],
}) {
  const isEditing = Boolean(initialMedicine);

  const [medicineName, setMedicineName] = useState('');
  const [dosagePreset, setDosagePreset] = useState(DOSAGE_OPTIONS[1]);
  const [customDosage, setCustomDosage] = useState('');
  const [scheduledTime, setScheduledTime] = useState('09:00');
  const [frequency, setFrequency] = useState(FREQUENCY_OPTIONS[0]);
  const [drawerNumber, setDrawerNumber] = useState(defaultDrawer);
  const [status, setStatus] = useState('scheduled');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (initialMedicine) {
      setMedicineName(initialMedicine.medicineName || '');
      const matchesPreset = DOSAGE_OPTIONS.includes(initialMedicine.dosage);
      if (matchesPreset) {
        setDosagePreset(initialMedicine.dosage);
        setCustomDosage('');
      } else {
        setDosagePreset(CUSTOM_DOSAGE_VALUE);
        setCustomDosage(initialMedicine.dosage || '');
      }
      setScheduledTime(initialMedicine.scheduledTime || '09:00');
      setFrequency(initialMedicine.frequency || FREQUENCY_OPTIONS[0]);
      setDrawerNumber(Number(initialMedicine.drawerNumber) || 1);
      setStatus(initialMedicine.status || 'scheduled');
      setNotes(initialMedicine.notes || '');
    } else {
      setMedicineName('');
      setDosagePreset(DOSAGE_OPTIONS[1]);
      setCustomDosage('');
      setScheduledTime('09:00');
      setFrequency(FREQUENCY_OPTIONS[0]);
      setDrawerNumber(Number(defaultDrawer) || 1);
      setStatus('scheduled');
      setNotes('');
    }
  }, [isOpen, initialMedicine, defaultDrawer]);

  if (!isOpen) return null;

  const selectedServo = getServoForDrawer(drawerNumber);
  const finalDosage =
    dosagePreset === CUSTOM_DOSAGE_VALUE ? customDosage.trim() : dosagePreset;

  const conflictMed = existingMedicines.find(
    (m) =>
      m.id !== initialMedicine?.id &&
      m.drawerNumber === Number(drawerNumber) &&
      m.scheduledTime === scheduledTime
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!medicineName.trim()) {
      setError('Please enter a medicine name.');
      return;
    }
    if (!finalDosage) {
      setError('Please select or enter a dosage.');
      return;
    }
    if (!scheduledTime) {
      setError('Please select a scheduled time.');
      return;
    }

    onSubmit({
      medicineName: medicineName.trim(),
      dosage: finalDosage,
      scheduledTime,
      frequency,
      drawerNumber: Number(drawerNumber),
      status,
      notes: notes.trim(),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="medicine-modal-title"
    >
      <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-sky-100 bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-sky-100 pb-4">
          <div>
            <h2
              id="medicine-modal-title"
              className="font-display text-xl font-bold text-slate-900"
            >
              {isEditing ? 'Edit Medicine Schedule' : 'Add New Medicine'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Assign dosage, dispensing time, and smart box drawer mapping
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-sky-50 hover:text-slate-700"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-700">
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="med-name"
              className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              Medicine Name *
            </label>
            <input
              id="med-name"
              type="text"
              value={medicineName}
              onChange={(e) => setMedicineName(e.target.value)}
              placeholder="e.g., Metformin HCl"
              className="mt-1.5 w-full rounded-xl border border-sky-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="med-dosage"
                className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
              >
                Dosage *
              </label>
              <select
                id="med-dosage"
                value={dosagePreset}
                onChange={(e) => setDosagePreset(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-sky-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
              >
                {DOSAGE_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
                <option value={CUSTOM_DOSAGE_VALUE}>Custom dosage...</option>
              </select>
              {dosagePreset === CUSTOM_DOSAGE_VALUE && (
                <input
                  type="text"
                  value={customDosage}
                  onChange={(e) => setCustomDosage(e.target.value)}
                  placeholder="Enter custom dosage (e.g., 75 mg)"
                  className="mt-2 w-full rounded-xl border border-sky-200 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
                />
              )}
            </div>

            <div>
              <label
                htmlFor="med-time"
                className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
              >
                Scheduled Time *
              </label>
              <input
                id="med-time"
                type="time"
                value={scheduledTime}
                onChange={(e) => setScheduledTime(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-sky-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="med-frequency"
                className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
              >
                Frequency
              </label>
              <select
                id="med-frequency"
                value={frequency}
                onChange={(e) => setFrequency(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-sky-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
              >
                {FREQUENCY_OPTIONS.map((freq) => (
                  <option key={freq} value={freq}>
                    {freq}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="med-status"
                className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
              >
                Dispensing Status
              </label>
              <select
                id="med-status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-sky-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
              >
                {Object.values(STATUS_META).map((item) => (
                  <option key={item.key} value={item.key}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Drawer selector */}
          <div>
            <span className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Select Drawer Number *
            </span>
            <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-6">
              {DRAWER_SERVO_MAPPINGS.map((d) => {
                const selected = Number(drawerNumber) === d.drawerNumber;
                return (
                  <button
                    key={d.drawerNumber}
                    type="button"
                    onClick={() => setDrawerNumber(d.drawerNumber)}
                    className={`rounded-xl border px-3 py-2 text-center transition ${
                      selected
                        ? 'border-teal-600 bg-teal-600 text-white shadow-sm'
                        : 'border-sky-200 bg-sky-50/50 text-slate-700 hover:border-teal-300 hover:bg-sky-50'
                    }`}
                  >
                    <span className="block text-xs font-bold">
                      Drawer {d.drawerNumber}
                    </span>
                    <span
                      className={`block text-[10px] ${
                        selected ? 'text-teal-100' : 'text-slate-500'
                      }`}
                    >
                      {d.servoId}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Live Predefined Servo Mapping Preview */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-teal-200 bg-gradient-to-r from-teal-50 to-sky-50 px-4 py-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-teal-600 shadow-sm ring-1 ring-teal-100">
                  <Cpu className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-700">
                    Predefined Servo Motor Mapping
                  </p>
                  <p className="text-xs text-slate-600">
                    Drawer {selectedServo.drawerNumber} →{' '}
                    <span className="font-bold text-teal-700">
                      {selectedServo.servoId}
                    </span>{' '}
                    ({selectedServo.gpioPin} · Angle {selectedServo.openAngle})
                  </p>
                </div>
              </div>
              <span className="rounded-md bg-white px-2.5 py-1 text-[11px] font-semibold text-sky-700 ring-1 ring-sky-200">
                {selectedServo.compartmentLabel}
              </span>
            </div>

            {conflictMed && (
              <div className="mt-2 flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
                <span>
                  Note: <strong>{conflictMed.medicineName}</strong> is also
                  scheduled in Drawer {drawerNumber} at {scheduledTime}.
                </span>
              </div>
            )}
          </div>

          <div>
            <label
              htmlFor="med-notes"
              className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              Instructions / Notes (Optional)
            </label>
            <input
              id="med-notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., Take after breakfast with water"
              className="mt-1.5 w-full rounded-xl border border-sky-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20"
            />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-sky-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-sky-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-sky-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700"
            >
              {isEditing ? 'Save Changes' : 'Add Medicine'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

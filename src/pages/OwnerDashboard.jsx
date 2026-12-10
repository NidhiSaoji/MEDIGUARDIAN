import { useMemo, useState } from 'react';
import {
  Box,
  CheckCircle2,
  Clock,
  Cpu,
  Edit3,
  Pill,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import DrawerGrid from '../components/DrawerGrid';
import MedicineFormModal from '../components/MedicineFormModal';
import ConfirmDialog from '../components/ConfirmDialog';
import { useMediGuardian } from '../context/MediGuardianContext';
import { STATUS_META, formatTime12h } from '../data/dummyData';

export default function OwnerDashboard() {
  const {
    medicines,
    drawerMappings,
    getServoForDrawer,
    addMedicine,
    updateMedicine,
    deleteMedicine,
    updateMedicineStatus,
    simulateDrawerDispense,
    resetDemoData,
  } = useMediGuardian();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [drawerFilter, setDrawerFilter] = useState('all');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMedicine, setEditingMedicine] = useState(null);
  const [defaultDrawer, setDefaultDrawer] = useState(1);

  const [medicineToDelete, setMedicineToDelete] = useState(null);

  const stats = useMemo(() => {
    const activeDrawers = new Set(medicines.map((m) => m.drawerNumber)).size;
    const dispensedCount = medicines.filter((m) => m.status === 'dispensed').length;
    const pendingCount = medicines.filter(
      (m) => m.status === 'scheduled' || m.status === 'ready'
    ).length;
    const missedCount = medicines.filter((m) => m.status === 'missed').length;

    return {
      total: medicines.length,
      activeDrawers,
      dispensedCount,
      pendingCount,
      missedCount,
    };
  }, [medicines]);

  const filteredMedicines = useMemo(() => {
    return medicines.filter((med) => {
      const matchesSearch =
        med.medicineName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (med.notes || '').toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus =
        statusFilter === 'all' || med.status === statusFilter;
      const matchesDrawer =
        drawerFilter === 'all' ||
        med.drawerNumber === Number(drawerFilter);
      return matchesSearch && matchesStatus && matchesDrawer;
    });
  }, [medicines, searchQuery, statusFilter, drawerFilter]);

  const openAddModal = (drawerNum = 1) => {
    setEditingMedicine(null);
    setDefaultDrawer(drawerNum);
    setIsModalOpen(true);
  };

  const openEditModal = (medicine) => {
    setEditingMedicine(medicine);
    setDefaultDrawer(medicine.drawerNumber);
    setIsModalOpen(true);
  };

  const handleSaveMedicine = (formData) => {
    if (editingMedicine) {
      updateMedicine(editingMedicine.id, formData);
    } else {
      addMedicine(formData);
    }
  };

  return (
    <div className="min-h-screen bg-sky-50/60">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700 ring-1 ring-inset ring-teal-200">
                Owner / Caretaker Console
              </span>
              <span className="rounded-full bg-sky-100/80 px-3 py-1 text-xs font-medium text-sky-800">
                Local Sync Active (Patient View Updated Live)
              </span>
            </div>
            <h1 className="mt-2 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Medicine Schedule &amp; Drawer Management
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Configure medicine dosages, dispensing schedules, and verify each
              drawer&apos;s predefined servo motor channel.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={resetDemoData}
              className="inline-flex items-center gap-2 rounded-xl border border-sky-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-sky-50"
            >
              <RotateCcw className="h-4 w-4 text-sky-600" />
              Reset Demo Data
            </button>
            <button
              type="button"
              onClick={() => openAddModal(1)}
              className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700"
            >
              <Plus className="h-4 w-4" />
              Add Medicine
            </button>
          </div>
        </div>

        {/* Summary KPI Cards */}
        <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            icon={Pill}
            label="Total Medicines"
            value={stats.total}
            sublabel="Configured in daily schedule"
            tone="teal"
          />
          <StatCard
            icon={Box}
            label="Active Drawers"
            value={`${stats.activeDrawers} / ${drawerMappings.length}`}
            sublabel="Drawers with assigned doses"
            tone="sky"
          />
          <StatCard
            icon={Clock}
            label="Upcoming / Ready"
            value={stats.pendingCount}
            sublabel="Awaiting or ready for pickup"
            tone="sky"
          />
          <StatCard
            icon={CheckCircle2}
            label="Dispensed Today"
            value={stats.dispensedCount}
            sublabel={
              stats.missedCount > 0
                ? `${stats.missedCount} missed dose alert`
                : 'No missed doses'
            }
            tone={stats.missedCount > 0 ? 'rose' : 'emerald'}
          />
        </section>

        {/* Medicine Schedule Management */}
        <section className="mt-8 rounded-2xl border border-sky-100 bg-white p-5 shadow-card sm:p-6">
          <div className="flex flex-col justify-between gap-4 border-b border-sky-100 pb-5 lg:flex-row lg:items-center">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Configured Medicine Schedules
              </h2>
              <p className="text-xs text-slate-500">
                Add, edit, delete, or update dispensing status. Changes reflect
                immediately on the Patient Dashboard.
              </p>
            </div>

            {/* Search & Filters */}
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search medicine..."
                  className="w-full rounded-xl border border-sky-200 bg-sky-50/40 py-2 pl-9 pr-3 text-sm text-slate-800 outline-none transition focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/20 sm:w-52"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter by status"
                className="rounded-xl border border-sky-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-teal-500"
              >
                <option value="all">All Statuses</option>
                {Object.values(STATUS_META).map((s) => (
                  <option key={s.key} value={s.key}>
                    {s.label}
                  </option>
                ))}
              </select>

              <select
                value={drawerFilter}
                onChange={(e) => setDrawerFilter(e.target.value)}
                aria-label="Filter by drawer"
                className="rounded-xl border border-sky-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-teal-500"
              >
                <option value="all">All Drawers</option>
                {drawerMappings.map((d) => (
                  <option key={d.drawerNumber} value={d.drawerNumber}>
                    Drawer {d.drawerNumber} ({d.servoId})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {filteredMedicines.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm font-medium text-slate-600">
                No medicines match your current filters.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('all');
                  setDrawerFilter('all');
                }}
                className="mt-3 rounded-xl border border-sky-200 bg-sky-50 px-4 py-2 text-xs font-semibold text-sky-800 hover:bg-sky-100"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="mt-4 hidden overflow-x-auto md:block">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="border-b border-sky-100 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      <th className="py-3 pr-4">Medicine</th>
                      <th className="px-4 py-3">Dosage</th>
                      <th className="px-4 py-3">Time &amp; Frequency</th>
                      <th className="px-4 py-3">Drawer &amp; Servo Mapping</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="py-3 pl-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-sky-100/80 text-sm">
                    {filteredMedicines.map((med) => {
                      const servo = getServoForDrawer(med.drawerNumber);
                      return (
                        <tr
                          key={med.id}
                          className="transition hover:bg-sky-50/50"
                        >
                          <td className="py-3.5 pr-4">
                            <p className="font-semibold text-slate-900">
                              {med.medicineName}
                            </p>
                            {med.notes && (
                              <p className="mt-0.5 text-xs text-slate-500">
                                {med.notes}
                              </p>
                            )}
                          </td>
                          <td className="px-4 py-3.5 font-medium text-slate-700">
                            {med.dosage}
                          </td>
                          <td className="px-4 py-3.5">
                            <p className="font-semibold text-slate-900">
                              {formatTime12h(med.scheduledTime)}
                            </p>
                            <p className="text-xs text-slate-500">
                              {med.frequency}
                            </p>
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="inline-flex flex-col gap-1">
                              <span className="inline-flex w-fit items-center gap-1.5 rounded-lg bg-teal-50 px-2.5 py-0.5 text-xs font-bold text-teal-800 ring-1 ring-inset ring-teal-200">
                                Drawer {med.drawerNumber}
                              </span>
                              <span className="inline-flex items-center gap-1 text-xs font-medium text-sky-700">
                                <Cpu className="h-3.5 w-3.5 text-teal-600" />
                                {servo.servoId} ({servo.gpioPin})
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="flex flex-col items-start gap-1.5">
                              <StatusBadge status={med.status} />
                              <select
                                value={med.status}
                                onChange={(e) =>
                                  updateMedicineStatus(med.id, e.target.value)
                                }
                                aria-label={`Change status for ${med.medicineName}`}
                                className="rounded-lg border border-sky-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600 outline-none focus:border-teal-500"
                              >
                                {Object.values(STATUS_META).map((s) => (
                                  <option key={s.key} value={s.key}>
                                    Set: {s.label}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </td>
                          <td className="py-3.5 pl-4 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => openEditModal(med)}
                                className="inline-flex items-center gap-1 rounded-lg border border-sky-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-sky-800 transition hover:bg-sky-50"
                              >
                                <Edit3 className="h-3.5 w-3.5" />
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => setMedicineToDelete(med)}
                                className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-50"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card List */}
              <div className="mt-4 space-y-3 md:hidden">
                {filteredMedicines.map((med) => {
                  const servo = getServoForDrawer(med.drawerNumber);
                  return (
                    <div
                      key={med.id}
                      className="rounded-2xl border border-sky-100 bg-sky-50/40 p-4"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-semibold text-slate-900">
                            {med.medicineName}
                          </h3>
                          <p className="text-xs text-slate-600">
                            {med.dosage} · {med.frequency}
                          </p>
                        </div>
                        <StatusBadge status={med.status} />
                      </div>

                      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                        <span className="rounded-lg bg-white px-2.5 py-1 font-semibold text-slate-800 ring-1 ring-sky-200">
                          {formatTime12h(med.scheduledTime)}
                        </span>
                        <span className="rounded-lg bg-teal-50 px-2.5 py-1 font-semibold text-teal-800 ring-1 ring-teal-200">
                          Drawer {med.drawerNumber}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-lg bg-sky-50 px-2.5 py-1 font-medium text-sky-800 ring-1 ring-sky-200">
                          <Cpu className="h-3 w-3 text-teal-600" />
                          {servo.servoId} · {servo.gpioPin}
                        </span>
                      </div>

                      {med.notes && (
                        <p className="mt-2 text-xs text-slate-500">
                          {med.notes}
                        </p>
                      )}

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-sky-100 pt-3">
                        <select
                          value={med.status}
                          onChange={(e) =>
                            updateMedicineStatus(med.id, e.target.value)
                          }
                          aria-label={`Change status for ${med.medicineName}`}
                          className="rounded-lg border border-sky-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700"
                        >
                          {Object.values(STATUS_META).map((s) => (
                            <option key={s.key} value={s.key}>
                              Status: {s.label}
                            </option>
                          ))}
                        </select>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(med)}
                            className="inline-flex items-center gap-1 rounded-lg border border-sky-200 bg-white px-3 py-1.5 text-xs font-semibold text-sky-800"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setMedicineToDelete(med)}
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-semibold text-rose-700"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </section>

        {/* Smart Box Drawer & Servo Motor Mapping */}
        <section className="mt-8">
          <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Drawer &amp; Servo Motor Mapping
              </h2>
              <p className="text-xs text-slate-600">
                Each drawer is mapped to a dedicated ESP32 servo channel
                (simulated locally for frontend preview).
              </p>
            </div>
          </div>

          <DrawerGrid
            drawerMappings={drawerMappings}
            medicines={medicines}
            mode="owner"
            onAddToDrawer={(drawerNum) => openAddModal(drawerNum)}
            onSimulateDispense={(drawerNum) =>
              simulateDrawerDispense(drawerNum)
            }
          />
        </section>
      </main>

      <MedicineFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSaveMedicine}
        initialMedicine={editingMedicine}
        defaultDrawer={defaultDrawer}
        existingMedicines={medicines}
      />

      <ConfirmDialog
        isOpen={Boolean(medicineToDelete)}
        title="Delete Medicine"
        message={
          medicineToDelete
            ? `Remove "${medicineToDelete.medicineName}" (${formatTime12h(
                medicineToDelete.scheduledTime
              )}, Drawer ${medicineToDelete.drawerNumber}) from the schedule?`
            : ''
        }
        confirmLabel="Delete Medicine"
        onConfirm={() => {
          if (medicineToDelete) {
            deleteMedicine(medicineToDelete.id);
          }
          setMedicineToDelete(null);
        }}
        onCancel={() => setMedicineToDelete(null)}
      />
    </div>
  );
}

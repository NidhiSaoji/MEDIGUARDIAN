export default function StatCard({ icon: Icon, label, value, sublabel, tone = 'teal' }) {
  const toneClasses = {
    teal: 'bg-teal-50 text-teal-600 ring-teal-100',
    sky: 'bg-sky-50 text-sky-600 ring-sky-100',
    emerald: 'bg-emerald-50 text-emerald-600 ring-emerald-100',
    rose: 'bg-rose-50 text-rose-600 ring-rose-100',
  };

  return (
    <div className="rounded-2xl border border-sky-100 bg-white p-5 shadow-card transition hover:border-teal-200">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {label}
          </p>
          <p className="mt-2 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            {value}
          </p>
          {sublabel && (
            <p className="mt-1 text-xs text-slate-500">{sublabel}</p>
          )}
        </div>
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ${
            toneClasses[tone] || toneClasses.teal
          }`}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}

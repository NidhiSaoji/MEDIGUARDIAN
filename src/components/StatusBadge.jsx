import { AlertCircle, BellRing, CheckCircle2, Clock } from 'lucide-react';

const STATUS_STYLES = {
  scheduled: {
    label: 'Scheduled',
    classes: 'bg-sky-50 text-sky-700 ring-sky-200',
    Icon: Clock,
  },
  ready: {
    label: 'Ready',
    classes: 'bg-teal-50 text-teal-700 ring-teal-300',
    Icon: BellRing,
  },
  dispensed: {
    label: 'Dispensed',
    classes: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    Icon: CheckCircle2,
  },
  missed: {
    label: 'Missed',
    classes: 'bg-rose-50 text-rose-700 ring-rose-200',
    Icon: AlertCircle,
  },
};

export default function StatusBadge({ status, size = 'sm' }) {
  const config = STATUS_STYLES[status] || STATUS_STYLES.scheduled;
  const { Icon } = config;
  const sizeClasses =
    size === 'lg'
      ? 'px-3.5 py-1.5 text-sm gap-2'
      : 'px-2.5 py-1 text-xs gap-1.5';

  return (
    <span
      className={`inline-flex items-center rounded-full font-semibold ring-1 ring-inset ${config.classes} ${sizeClasses}`}
    >
      {status === 'ready' ? (
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal-400 opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-teal-600" />
        </span>
      ) : (
        <Icon className={size === 'lg' ? 'h-4 w-4' : 'h-3.5 w-3.5'} />
      )}
      {config.label}
    </span>
  );
}

import { AlertCircle, CheckCircle2, Info, TriangleAlert } from 'lucide-react';

const STYLES = {
  error: {
    container: 'border-red-200 bg-red-50 text-red-800',
    Icon: AlertCircle,
  },
  success: {
    container: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    Icon: CheckCircle2,
  },
  warning: {
    container: 'border-amber-200 bg-amber-50 text-amber-900',
    Icon: TriangleAlert,
  },
  info: {
    container: 'border-sky-200 bg-sky-50 text-sky-900',
    Icon: Info,
  },
};

export function Alert({ variant = 'info', title, children, className = '' }) {
  const { container, Icon } = STYLES[variant] ?? STYLES.info;

  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={`flex gap-3 rounded-lg border p-3.5 text-sm ${container} ${className}`.trim()}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <div className="space-y-0.5">
        {title ? <p className="font-semibold">{title}</p> : null}
        <div>{children}</div>
      </div>
    </div>
  );
}

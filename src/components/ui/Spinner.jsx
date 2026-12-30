export function Spinner({ label = 'Loading...', className = '' }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`inline-flex items-center gap-2 text-sm text-slate-600 ${className}`.trim()}
    >
      <span
        aria-hidden="true"
        className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-brand-700"
      />
      <span>{label}</span>
    </div>
  );
}

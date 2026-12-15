import { cn } from '@/lib/utils';

/** Circular progress ring (value 0–1). */
export function ProgressRing({
  value,
  size = 88,
  stroke = 8,
  className,
  trackClass = 'stroke-ink-100 dark:stroke-ink-800',
  barClass = 'stroke-gold-500',
  children,
  label,
}: {
  value: number;
  size?: number;
  stroke?: number;
  className?: string;
  trackClass?: string;
  barClass?: string;
  children?: React.ReactNode;
  label?: string;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.min(1, Math.max(0, value));
  return (
    <div
      className={cn('relative inline-grid place-items-center', className)}
      style={{ width: size, height: size }}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(v * 100)}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} className={trackClass} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - v)}
          className={cn(barClass, 'transition-[stroke-dashoffset] duration-700 ease-out')}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">{children}</div>
    </div>
  );
}

/** Horizontal progress bar (value 0–1). */
export function ProgressBar({ value, className, barClass = 'bg-gold-500', label }: {
  value: number;
  className?: string;
  barClass?: string;
  label?: string;
}) {
  const v = Math.min(1, Math.max(0, value));
  return (
    <div
      className={cn('h-2 overflow-hidden rounded-full bg-ink-100 dark:bg-ink-800', className)}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(v * 100)}
    >
      <div className={cn('h-full rounded-full transition-[width] duration-500 ease-out', barClass)} style={{ width: `${v * 100}%` }} />
    </div>
  );
}

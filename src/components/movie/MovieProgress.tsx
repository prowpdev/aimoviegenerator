import { cn } from '../../utils/cn';

interface MovieProgressProps {
  progress: number;
  label?: string;
  showPercent?: boolean;
  className?: string;
}

export function MovieProgress({
  progress,
  label,
  showPercent = true,
  className,
}: MovieProgressProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(progress)));

  return (
    <div className={cn('space-y-1.5', className)}>
      {(label || showPercent) && (
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="truncate text-ink-muted">{label || 'Production progress'}</span>
          {showPercent && (
            <span className="font-mono tabular-nums text-ink shrink-0">{clamped}%</span>
          )}
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-1.5 w-full overflow-hidden rounded-full bg-surface-secondary"
      >
        <div
          className="h-full rounded-full bg-accent transition-[width] duration-300"
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}

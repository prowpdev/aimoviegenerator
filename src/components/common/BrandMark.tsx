import { cn } from '../../utils/cn';

interface BrandMarkProps {
  compact?: boolean;
  className?: string;
}

export function BrandMark({ compact = false, className }: BrandMarkProps) {
  return (
    <span className={cn('inline-flex items-center gap-2.5 whitespace-nowrap shrink-0', className)}>
      <span
        aria-hidden="true"
        className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-accent-fg shrink-0"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="5" width="18" height="14" rx="2.5" />
          <path d="M10 9.5L15 12L10 14.5V9.5Z" fill="currentColor" stroke="none" />
        </svg>
      </span>
      {!compact && (
        <span className="font-display text-[15px] font-bold tracking-tight text-ink">
          AI Movie Studio
        </span>
      )}
    </span>
  );
}

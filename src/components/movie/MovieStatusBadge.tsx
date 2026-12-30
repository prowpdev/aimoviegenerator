import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileEdit,
  Film,
  Loader2,
} from 'lucide-react';
import type { MovieStatus, SceneStatus } from '../../types';
import { cn } from '../../utils/cn';

const MOVIE_STATUS_META: Record<
  MovieStatus,
  { label: string; colorClass: string; Icon: typeof CheckCircle2; spin?: boolean }
> = {
  draft: {
    label: 'Draft',
    colorClass: 'text-ink-muted',
    Icon: FileEdit,
  },
  queued: {
    label: 'Queued',
    colorClass: 'text-ink-muted',
    Icon: Clock,
  },
  generating: {
    label: 'Generating',
    colorClass: 'text-accent',
    Icon: Loader2,
    spin: true,
  },
  rendering: {
    label: 'Rendering',
    colorClass: 'text-warning',
    Icon: Film,
  },
  completed: {
    label: 'Completed',
    colorClass: 'text-success',
    Icon: CheckCircle2,
  },
  failed: {
    label: 'Failed',
    colorClass: 'text-danger',
    Icon: AlertTriangle,
  },
};

export function MovieStatusBadge({
  status,
  className,
}: {
  status: MovieStatus;
  className?: string;
}) {
  const meta = MOVIE_STATUS_META[status];
  const Icon = meta.Icon;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap shrink-0',
        meta.colorClass,
        className,
      )}
    >
      <Icon
        className={cn('h-3.5 w-3.5 shrink-0', meta.spin && 'animate-spin')}
        aria-hidden="true"
      />
      <span>{meta.label}</span>
    </span>
  );
}

const SCENE_STATUS_META: Record<
  SceneStatus,
  { label: string; colorClass: string; Icon: typeof CheckCircle2; spin?: boolean }
> = {
  pending: { label: 'Pending', colorClass: 'text-ink-muted', Icon: Clock },
  generating: { label: 'Generating', colorClass: 'text-accent', Icon: Loader2, spin: true },
  completed: { label: 'Completed', colorClass: 'text-success', Icon: CheckCircle2 },
  failed: { label: 'Failed', colorClass: 'text-danger', Icon: AlertTriangle },
};

export function SceneStatusBadge({
  status,
  className,
}: {
  status: SceneStatus;
  className?: string;
}) {
  const meta = SCENE_STATUS_META[status];
  const Icon = meta.Icon;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap shrink-0',
        meta.colorClass,
        className,
      )}
    >
      <Icon
        className={cn('h-3.5 w-3.5 shrink-0', meta.spin && 'animate-spin')}
        aria-hidden="true"
      />
      <span>{meta.label}</span>
    </span>
  );
}

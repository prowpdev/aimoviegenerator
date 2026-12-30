import type { MovieDuration, QualityTier } from '../types';

export function formatShortDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatRelativeTime(isoDate: string): string {
  const now = Date.now();
  const then = new Date(isoDate).getTime();
  if (Number.isNaN(then)) return isoDate;
  const diffMin = Math.floor((now - then) / 60000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${diffDay}d ago`;
  return formatShortDate(isoDate);
}

export function formatDurationSeconds(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function durationLabelToMinutes(duration: MovieDuration): number {
  const parsed = Number.parseInt(duration, 10);
  return Number.isNaN(parsed) ? 3 : parsed;
}

export function getPlaceholderEstimateMeta(duration: MovieDuration, quality: QualityTier) {
  const mins = durationLabelToMinutes(duration);
  const qualityFactor = quality === 'Ultra' ? 2 : quality === 'High' ? 1.4 : 1;
  return {
    sceneRange: `${Math.max(4, mins * 2)}–${Math.max(6, mins * 3)}`,
    durationNote: mins <= 1 ? 'Fast preview queue' : mins <= 5 ? 'Standard render queue' : 'Extended render queue',
    relativeCost: Math.round(qualityFactor * mins * 10) / 10,
  };
}

export function formatNumber(val: number): string {
  return new Intl.NumberFormat('en-US').format(val);
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

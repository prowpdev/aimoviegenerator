import { cn } from '../../utils/cn';

export function YouTubeIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={cn('h-4 w-4 shrink-0', className)}
      fill="none"
      aria-hidden="true"
    >
      <rect x="2" y="5" width="20" height="14" rx="4" fill="#DC2626" />
      <path d="M10 9L15.5 12L10 15V9Z" fill="#FFFFFF" />
    </svg>
  );
}

export function FacebookReelsIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={cn('h-4 w-4 shrink-0', className)}
      fill="none"
      aria-hidden="true"
    >
      <rect x="2" y="2" width="20" height="20" rx="5" fill="#1877F2" />
      <path
        d="M13.5 19V12.8H15.6L15.9 10.4H13.5V8.9C13.5 8.2 13.7 7.7 14.7 7.7H16V5.5C15.8 5.5 15 5.4 14.1 5.4C12.2 5.4 10.9 6.6 10.9 8.7V10.4H8.8V12.8H10.9V19H13.5Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

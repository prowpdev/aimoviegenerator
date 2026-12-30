import { Film } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { cn } from '../../utils/cn';

interface MovieThumbnailProps {
  src: string;
  alt: string;
  aspectClass?: string;
  className?: string;
  overlay?: ReactNode;
}

export function MovieThumbnail({
  src,
  alt,
  aspectClass = 'aspect-video',
  className,
  overlay,
}: MovieThumbnailProps) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={cn(
        'relative w-full overflow-hidden bg-surface-secondary',
        aspectClass,
        className,
      )}
    >
      {failed || !src ? (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-surface-secondary via-surface to-surface-secondary px-4 text-center text-ink-muted">
          <Film className="h-6 w-6 opacity-60" aria-hidden="true" />
          <span className="line-clamp-1 text-xs font-medium">{alt}</span>
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      )}
      {overlay}
    </div>
  );
}

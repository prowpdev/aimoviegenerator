import type { MovieProject } from '../../types';
import { Skeleton } from '../common/Feedback';
import { MovieCard } from './MovieCard';

interface MovieGridProps {
  movies: MovieProject[];
  variant?: 'grid' | 'list';
  onDelete?: (movie: MovieProject) => void;
}

export function MovieGrid({ movies, variant = 'grid', onDelete }: MovieGridProps) {
  if (variant === 'list') {
    return (
      <div className="space-y-3">
        {movies.map((movie) => (
          <MovieCard key={movie.id} movie={movie} variant="list" onDelete={onDelete} />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {movies.map((movie) => (
        <MovieCard key={movie.id} movie={movie} variant="grid" onDelete={onDelete} />
      ))}
    </div>
  );
}

export function MovieGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="overflow-hidden rounded-xl border border-hairline bg-surface"
        >
          <Skeleton className="aspect-video w-full rounded-none" />
          <div className="p-4 space-y-3">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-3 w-1/2" />
            <div className="pt-2 flex justify-between">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-3 w-16" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

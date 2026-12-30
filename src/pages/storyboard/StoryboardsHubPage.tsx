import { ArrowRight, Plus } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../../components/common/Button';
import { EmptyState, ErrorState } from '../../components/common/Feedback';
import { MovieGridSkeleton } from '../../components/movie/MovieGrid';
import { MovieStatusBadge } from '../../components/movie/MovieStatusBadge';
import { MovieThumbnail } from '../../components/movie/MovieThumbnail';
import { useMoviesQuery } from '../../hooks/useMovies';

export function StoryboardsHubPage() {
  const { data: movies, isLoading, isError, refetch } = useMoviesQuery();
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ink">
            Storyboards
          </h1>
          <p className="text-sm text-ink-muted">
            Select any movie project to review, reorder, or regenerate its scenes.
          </p>
        </div>
        <Button onClick={() => navigate('/movies/create')} className="w-full sm:w-auto">
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Create New Movie</span>
        </Button>
      </div>

      {isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : isLoading ? (
        <MovieGridSkeleton count={6} />
      ) : (movies || []).length === 0 ? (
        <EmptyState
          title="No storyboards yet"
          description="Your movie studio is waiting. Start with a story and create your first movie."
          action={<Button onClick={() => navigate('/movies/create')}>Create New Movie</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {(movies || []).map((movie) => (
            <Link
              key={movie.id}
              to={`/movies/${movie.id}/storyboard`}
              className="group flex flex-col overflow-hidden rounded-xl border border-hairline bg-surface transition-colors hover:border-accent/60"
            >
              <MovieThumbnail src={movie.thumbnailUrl} alt={movie.title} />
              <div className="p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="truncate font-display text-base font-semibold text-ink group-hover:text-accent transition-colors">
                    {movie.title}
                  </h2>
                  <MovieStatusBadge status={movie.status} />
                </div>
                <div className="flex items-center justify-between text-xs text-ink-muted">
                  <span className="tabular-nums">
                    {movie.estimatedScenes} scenes · {movie.duration}
                  </span>
                  <span className="inline-flex items-center gap-1 font-medium text-accent">
                    Edit
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

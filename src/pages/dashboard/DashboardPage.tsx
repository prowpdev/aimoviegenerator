import { ArrowRight, Plus } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '../../components/common/Button';
import {
  ConfirmationDialog,
  EmptyState,
  ErrorState,
  Skeleton,
} from '../../components/common/Feedback';
import { MovieGrid, MovieGridSkeleton } from '../../components/movie/MovieGrid';
import { MovieProgress } from '../../components/movie/MovieProgress';
import { MovieStatusBadge } from '../../components/movie/MovieStatusBadge';
import { MovieThumbnail } from '../../components/movie/MovieThumbnail';
import { useDeleteMovie, useMoviesQuery } from '../../hooks/useMovies';
import { MOVIE_TEMPLATES } from '../../services/mockData';
import { useAuthStore } from '../../stores/authStore';
import { useMovieStore } from '../../stores/movieStore';
import type { MovieProject, MovieTemplate } from '../../types';
import { formatNumber } from '../../utils/format';

export function DashboardPage() {
  const user = useAuthStore((s) => s.user);
  const updateWizardDraft = useMovieStore((s) => s.updateWizardDraft);
  const setWizardStep = useMovieStore((s) => s.setWizardStep);
  const navigate = useNavigate();

  const { data: movies, isLoading, isError, refetch } = useMoviesQuery();
  const deleteMutation = useDeleteMovie();
  const [movieToDelete, setMovieToDelete] = useState<MovieProject | null>(null);

  const list = movies || [];
  const completed = list.filter((m) => m.status === 'completed');
  const processing = list.filter(
    (m) => m.status === 'queued' || m.status === 'generating' || m.status === 'rendering',
  );
  const recentProjects = list.slice(0, 6);
  const quickTemplates = MOVIE_TEMPLATES.slice(0, 4);

  const handleUseTemplate = (tpl: MovieTemplate) => {
    updateWizardDraft({
      title: tpl.title,
      summary: tpl.storyPrompt,
      characterHints: tpl.characterHints,
      genre: tpl.genre,
      visualStyle: tpl.visualStyle,
      duration: tpl.duration,
      aspectRatio: tpl.aspectRatio,
      voice: tpl.suggestedVoice,
    });
    setWizardStep(1);
    navigate('/movies/create');
  };

  const handleConfirmDelete = async () => {
    if (!movieToDelete) return;
    try {
      await deleteMutation.mutateAsync(movieToDelete.id);
      toast.success(`Deleted "${movieToDelete.title}".`);
      setMovieToDelete(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to delete project.');
    }
  };

  return (
    <div className="space-y-10">
      {/* Greeting & Primary CTA */}
      <section className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ink">
            Welcome back{user?.name ? `, ${user.name.split(' ')[0]}` : ''}!
          </h1>
          <p className="text-sm sm:text-base text-ink-muted">
            Ready to bring your next story to life?
          </p>
        </div>
        <Button size="lg" onClick={() => navigate('/movies/create')} className="w-full sm:w-auto">
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Create New Movie</span>
        </Button>
      </section>

      {/* Statistics strip — single flat row with subtle hairline dividers */}
      <section
        aria-label="Studio statistics"
        className="grid grid-cols-2 lg:grid-cols-4 overflow-hidden rounded-xl border border-hairline bg-surface divide-x divide-y lg:divide-y-0 divide-hairline"
      >
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="p-5 space-y-2">
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="h-7 w-16" />
            </div>
          ))
        ) : (
          <>
            <div className="p-5">
              <p className="text-xs font-medium text-ink-muted">Total Movies</p>
              <p className="mt-2 font-display text-2xl font-bold tabular-nums text-ink">
                {formatNumber(list.length)}
              </p>
            </div>
            <div className="p-5">
              <p className="text-xs font-medium text-ink-muted">Completed Movies</p>
              <p className="mt-2 font-display text-2xl font-bold tabular-nums text-ink">
                {formatNumber(completed.length)}
              </p>
            </div>
            <div className="p-5">
              <p className="text-xs font-medium text-ink-muted">Processing Movies</p>
              <p className="mt-2 font-display text-2xl font-bold tabular-nums text-ink">
                {formatNumber(processing.length)}
              </p>
            </div>
            <div className="p-5">
              <p className="text-xs font-medium text-ink-muted">Available Credits</p>
              <p className="mt-2 font-display text-2xl font-bold tabular-nums text-accent">
                {formatNumber(user?.creditsAvailable ?? 0)}
              </p>
            </div>
          </>
        )}
      </section>

      {isError ? (
        <ErrorState
          title="Could not load studio projects"
          description="Check your connection or retry loading your workspace."
          onRetry={() => refetch()}
        />
      ) : (
        <>
          {/* Currently Generating */}
          {processing.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-display text-lg font-semibold text-ink">
                  Currently Generating
                </h2>
                <Link
                  to="/movies?status=generating"
                  className="inline-flex items-center gap-1 text-sm font-medium text-ink-muted hover:text-ink whitespace-nowrap"
                >
                  <span>View queue</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {processing.map((movie) => (
                  <Link
                    key={movie.id}
                    to={`/movies/${movie.id}`}
                    className="group flex flex-col sm:flex-row items-stretch gap-4 rounded-xl border border-hairline bg-surface p-4 transition-colors hover:border-ink-muted/40"
                  >
                    <div className="w-full sm:w-36 shrink-0 overflow-hidden rounded-lg">
                      <MovieThumbnail src={movie.thumbnailUrl} alt={movie.title} />
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="truncate font-display text-base font-semibold text-ink group-hover:text-accent transition-colors">
                            {movie.title}
                          </h3>
                          <MovieStatusBadge status={movie.status} />
                        </div>
                        <p className="mt-0.5 text-xs text-ink-muted">
                          {movie.genre} · {movie.duration} · {movie.quality}
                        </p>
                      </div>
                      <MovieProgress progress={movie.progress} label={movie.currentStage} />
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Recent Projects */}
          <section className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-lg font-semibold text-ink">Recent Projects</h2>
              {list.length > 0 && (
                <Link
                  to="/movies"
                  className="inline-flex items-center gap-1 text-sm font-medium text-ink-muted hover:text-ink whitespace-nowrap"
                >
                  <span>All movies</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              )}
            </div>

            {isLoading ? (
              <MovieGridSkeleton count={3} />
            ) : recentProjects.length === 0 ? (
              <EmptyState
                title="Your movie studio is waiting"
                description="Your movie studio is waiting. Start with a story and create your first movie."
                action={
                  <Button onClick={() => navigate('/movies/create')}>
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>Create New Movie</span>
                  </Button>
                }
              />
            ) : (
              <MovieGrid movies={recentProjects} onDelete={setMovieToDelete} />
            )}
          </section>

          {/* Recently Completed */}
          {completed.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-display text-lg font-semibold text-ink">
                  Recently Completed
                </h2>
                <Link
                  to="/movies?status=completed"
                  className="inline-flex items-center gap-1 text-sm font-medium text-ink-muted hover:text-ink whitespace-nowrap"
                >
                  <span>Browse completed</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {completed.slice(0, 2).map((movie) => (
                  <Link
                    key={movie.id}
                    to={`/movies/${movie.id}/editor`}
                    className="group flex flex-col sm:flex-row gap-4 rounded-xl border border-hairline bg-surface p-3.5 transition-colors hover:border-ink-muted/40"
                  >
                    <div className="w-full sm:w-44 shrink-0 overflow-hidden rounded-lg">
                      <MovieThumbnail src={movie.thumbnailUrl} alt={movie.title} />
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5 gap-2">
                      <div>
                        <h3 className="truncate font-display text-base font-semibold text-ink group-hover:text-accent transition-colors">
                          {movie.title}
                        </h3>
                        <p className="mt-1 text-xs text-ink-muted">
                          {movie.genre} · {movie.duration} · {movie.outputResolution || movie.quality}
                        </p>
                        <p className="mt-2 line-clamp-2 text-sm text-ink-muted">
                          {movie.summary}
                        </p>
                      </div>
                      <span className="text-xs font-medium text-accent">
                        Watch & open editor
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Quick Start Templates */}
          <section className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-lg font-semibold text-ink">
                Quick Start Templates
              </h2>
              <Link
                to="/templates"
                className="inline-flex items-center gap-1 text-sm font-medium text-ink-muted hover:text-ink whitespace-nowrap"
              >
                <span>All templates</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {quickTemplates.map((tpl) => (
                <div
                  key={tpl.id}
                  className="group flex flex-col overflow-hidden rounded-xl border border-hairline bg-surface"
                >
                  <MovieThumbnail src={tpl.thumbnailUrl} alt={tpl.title} />
                  <div className="flex flex-1 flex-col p-4">
                    <h3 className="font-display text-sm font-semibold text-ink">
                      {tpl.title}
                    </h3>
                    <p className="mt-1 text-xs text-ink-muted">
                      {tpl.genre} · {tpl.duration} · {tpl.aspectRatio.split(' ')[0]}
                    </p>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-ink-muted">
                      {tpl.description}
                    </p>
                    <div className="mt-auto pt-4">
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full"
                        onClick={() => handleUseTemplate(tpl)}
                      >
                        Use template
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </>
      )}

      <ConfirmationDialog
        open={Boolean(movieToDelete)}
        onClose={() => setMovieToDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Delete movie project?"
        description={
          movieToDelete
            ? `"${movieToDelete.title}" and its associated scenes and media assets will be permanently removed.`
            : ''
        }
        confirmLabel="Delete project"
        destructive
        loading={deleteMutation.isPending}
      />
    </div>
  );
}

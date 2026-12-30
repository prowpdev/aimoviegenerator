import { LayoutGrid, List, Plus, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '../../components/common/Button';
import {
  ConfirmationDialog,
  EmptyState,
  ErrorState,
} from '../../components/common/Feedback';
import { Input, Select } from '../../components/common/FormControls';
import { MovieGrid, MovieGridSkeleton } from '../../components/movie/MovieGrid';
import { useDeleteMovie, useMoviesQuery } from '../../hooks/useMovies';
import type { MovieGenre, MovieProject, MovieStatus } from '../../types';
import { cn } from '../../utils/cn';
import { MOVIE_GENRES } from '../../utils/options';

const PAGE_SIZE = 6;

const STATUS_OPTIONS: Array<{ value: MovieStatus | 'all'; label: string }> = [
  { value: 'all', label: 'All statuses' },
  { value: 'draft', label: 'Draft' },
  { value: 'queued', label: 'Queued' },
  { value: 'generating', label: 'Generating' },
  { value: 'rendering', label: 'Rendering' },
  { value: 'completed', label: 'Completed' },
  { value: 'failed', label: 'Failed' },
];

export function MoviesLibraryPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<MovieStatus | 'all'>(
    (searchParams.get('status') as MovieStatus | null) || 'all',
  );
  const [genreFilter, setGenreFilter] = useState<MovieGenre | 'all'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'title'>('newest');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [page, setPage] = useState(1);
  const [movieToDelete, setMovieToDelete] = useState<MovieProject | null>(null);

  const { data: movies, isLoading, isError, refetch } = useMoviesQuery();
  const deleteMutation = useDeleteMovie();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = (movies || []).filter((movie) => {
      if (statusFilter !== 'all' && movie.status !== statusFilter) return false;
      if (genreFilter !== 'all' && movie.genre !== genreFilter) return false;
      if (
        q &&
        !movie.title.toLowerCase().includes(q) &&
        !movie.summary.toLowerCase().includes(q) &&
        !movie.genre.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      const timeA = new Date(a.createdAt).getTime();
      const timeB = new Date(b.createdAt).getTime();
      return sortBy === 'oldest' ? timeA - timeB : timeB - timeA;
    });
  }, [movies, query, statusFilter, genreFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const handleStatusChange = (value: MovieStatus | 'all') => {
    setStatusFilter(value);
    setPage(1);
    const next = new URLSearchParams(searchParams);
    if (value === 'all') next.delete('status');
    else next.set('status', value);
    setSearchParams(next, { replace: true });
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
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ink">
            My Movies
          </h1>
          <p className="text-sm text-ink-muted">
            Manage drafts, active productions, and completed films.
          </p>
        </div>
        <Button onClick={() => navigate('/movies/create')} className="w-full sm:w-auto">
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Create New Movie</span>
        </Button>
      </div>

      {/* Filter toolbar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row">
          <div className="relative flex-1 max-w-md">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
              aria-hidden="true"
            />
            <Input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search titles, summaries, or genres..."
              className="pl-9"
              aria-label="Search movies"
            />
          </div>
          <div className="grid grid-cols-2 sm:flex gap-2.5">
            <Select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => handleStatusChange(e.target.value as MovieStatus | 'all')}
              className="sm:w-40"
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </Select>
            <Select
              aria-label="Filter by genre"
              value={genreFilter}
              onChange={(e) => {
                setGenreFilter(e.target.value as MovieGenre | 'all');
                setPage(1);
              }}
              className="sm:w-40"
            >
              <option value="all">All genres</option>
              {MOVIE_GENRES.map((genre) => (
                <option key={genre} value={genre}>
                  {genre}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-2.5">
          <Select
            aria-label="Sort movies"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'newest' | 'oldest' | 'title')}
            className="w-36"
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="title">Title A–Z</option>
          </Select>

          <div
            className="inline-flex items-center rounded-lg border border-hairline bg-surface p-0.5 shrink-0"
            role="group"
            aria-label="View layout"
          >
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              aria-pressed={viewMode === 'grid'}
              className={cn(
                'flex h-9 w-9 items-center justify-center rounded-md transition-colors cursor-pointer',
                viewMode === 'grid'
                  ? 'bg-surface-secondary text-ink'
                  : 'text-ink-muted hover:text-ink',
              )}
            >
              <LayoutGrid className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="List view"
              aria-pressed={viewMode === 'list'}
              className={cn(
                'flex h-9 w-9 items-center justify-center rounded-md transition-colors cursor-pointer',
                viewMode === 'list'
                  ? 'bg-surface-secondary text-ink'
                  : 'text-ink-muted hover:text-ink',
              )}
            >
              <List className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Results */}
      {isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : isLoading ? (
        <MovieGridSkeleton count={6} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title={(movies || []).length === 0 ? 'No movies yet' : 'No matching movies'}
          description={
            (movies || []).length === 0
              ? 'Your movie studio is waiting. Start with a story and create your first movie.'
              : 'Try adjusting your search query or status filters.'
          }
          action={
            (movies || []).length === 0 ? (
              <Button onClick={() => navigate('/movies/create')}>Create New Movie</Button>
            ) : (
              <Button
                variant="outline"
                onClick={() => {
                  setQuery('');
                  handleStatusChange('all');
                  setGenreFilter('all');
                }}
              >
                Clear filters
              </Button>
            )
          }
        />
      ) : (
        <>
          <p className="text-xs text-ink-muted tabular-nums">
            Showing {paginated.length} of {filtered.length}{' '}
            {filtered.length === 1 ? 'movie' : 'movies'}
          </p>
          <MovieGrid movies={paginated} variant={viewMode} onDelete={setMovieToDelete} />

          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-hairline pt-5">
              <span className="text-xs text-ink-muted tabular-nums">
                Page {safePage} of {totalPages}
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </>
      )}

      <ConfirmationDialog
        open={Boolean(movieToDelete)}
        onClose={() => setMovieToDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Delete movie project?"
        description={
          movieToDelete
            ? `"${movieToDelete.title}" will be permanently removed from your library.`
            : ''
        }
        confirmLabel="Delete project"
        destructive
        loading={deleteMutation.isPending}
      />
    </div>
  );
}

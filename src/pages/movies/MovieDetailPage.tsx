import {
  Download,
  Edit3,
  Film,
  LayoutGrid,
  Play,
  RefreshCw,
  StopCircle,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '../../components/common/Button';
import {
  ConfirmationDialog,
  Dialog,
  EmptyState,
  ErrorState,
  LoadingSpinner,
} from '../../components/common/Feedback';
import { Field, Input, Textarea } from '../../components/common/FormControls';
import { Tabs } from '../../components/common/Tabs';
import { MovieProgress } from '../../components/movie/MovieProgress';
import { MovieStatusBadge, SceneStatusBadge } from '../../components/movie/MovieStatusBadge';
import { MovieThumbnail } from '../../components/movie/MovieThumbnail';
import {
  useCancelMovieGeneration,
  useDeleteMovie,
  useMovieAssetsQuery,
  useMovieQuery,
  useMovieScenesQuery,
  useSceneMutations,
  useStartMovieGeneration,
  useUpdateMovie,
} from '../../hooks/useMovies';
import { formatDurationSeconds, formatShortDate } from '../../utils/format';

type DetailTab = 'overview' | 'script' | 'characters' | 'storyboard' | 'assets' | 'activity';

export function MovieDetailPage() {
  const { movieId } = useParams<{ movieId: string }>();
  const navigate = useNavigate();

  const [tab, setTab] = useState<DetailTab>('overview');
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editSummary, setEditSummary] = useState('');

  const { data: movie, isLoading, isError, refetch } = useMovieQuery(movieId);
  const { data: scenes } = useMovieScenesQuery(movieId);
  const { data: assets } = useMovieAssetsQuery(movieId);

  const updateMovie = useUpdateMovie(movieId || '');
  const startGen = useStartMovieGeneration(movieId || '');
  const cancelGen = useCancelMovieGeneration(movieId || '');
  const deleteMovie = useDeleteMovie();
  const { regenerateScene } = useSceneMutations(movieId || '');

  if (isLoading) return <LoadingSpinner label="Loading movie project..." />;
  if (isError || !movie) {
    return (
      <ErrorState
        title="Movie project not found"
        description="This project may have been deleted or failed to load."
        onRetry={() => refetch()}
      />
    );
  }

  const sceneList = scenes || [];
  const assetList = assets || [];
  const failedScenes = sceneList.filter((s) => s.status === 'failed');
  const isActive =
    movie.status === 'queued' || movie.status === 'generating' || movie.status === 'rendering';

  const openEditDialog = () => {
    setEditTitle(movie.title);
    setEditSummary(movie.summary);
    setEditOpen(true);
  };

  const handleSaveEdit = async () => {
    if (!editTitle.trim()) {
      toast.error('Please enter a project title.');
      return;
    }
    try {
      await updateMovie.mutateAsync({
        title: editTitle.trim(),
        summary: editSummary.trim(),
      });
      toast.success('Project details updated.');
      setEditOpen(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to save changes.');
    }
  };

  const handleRegenerateFailed = async () => {
    if (failedScenes.length === 0) return;
    try {
      await Promise.all(failedScenes.map((s) => regenerateScene.mutateAsync(s.id)));
      toast.success(`Regenerated ${failedScenes.length} failed scene(s).`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Regeneration failed.');
    }
  };

  const handleRetryGeneration = async () => {
    try {
      await startGen.mutateAsync();
      toast.success('Production restarted.');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to restart generation.');
    }
  };

  const handleCancelGeneration = async () => {
    try {
      await cancelGen.mutateAsync();
      toast.info('Generation canceled.');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to cancel generation.');
    }
  };

  const handleDelete = async () => {
    try {
      await deleteMovie.mutateAsync(movie.id);
      toast.success(`Deleted "${movie.title}".`);
      navigate('/movies', { replace: true });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to delete movie.');
    }
  };

  const handleDownloadMovie = () => {
    toast.success(`Preparing MP4 export for "${movie.title}" (${movie.outputResolution || movie.quality}).`);
  };

  return (
    <div className="space-y-8">
      {/* Hero project header */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
        <div className="lg:col-span-5 overflow-hidden rounded-xl border border-hairline bg-surface">
          <MovieThumbnail
            src={movie.thumbnailUrl}
            alt={movie.title}
            aspectClass="aspect-video lg:h-full"
            overlay={
              movie.status === 'completed' ? (
                <Link
                  to={`/movies/${movie.id}/editor`}
                  className="absolute inset-0 flex items-center justify-center bg-black/25 transition-colors hover:bg-black/40"
                  aria-label={`Play ${movie.title} in editor`}
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/95 text-zinc-900 shadow-lg">
                    <Play className="h-5 w-5 ml-0.5 fill-current" aria-hidden="true" />
                  </span>
                </Link>
              ) : null
            }
          />
        </div>

        <div className="lg:col-span-7 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-ink-muted">
              <MovieStatusBadge status={movie.status} />
              <span aria-hidden="true">·</span>
              <span>{movie.genre}</span>
              <span aria-hidden="true">·</span>
              <span>{movie.duration}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{formatShortDate(movie.createdAt)}</span>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ink">
              {movie.title}
            </h1>

            <p className="text-sm sm:text-[15px] leading-relaxed text-ink-muted max-w-2xl">
              {movie.summary}
            </p>
          </div>

          <div className="space-y-5">
            {(isActive || movie.progress > 0) && (
              <MovieProgress
                progress={movie.progress}
                label={movie.currentStage}
              />
            )}

            <div className="flex flex-wrap items-center gap-2.5">
              {movie.status === 'completed' && (
                <>
                  <Button onClick={handleDownloadMovie}>
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>Download MP4</span>
                  </Button>
                  <Button variant="outline" onClick={() => navigate(`/movies/${movie.id}/editor`)}>
                    <Film className="h-4 w-4" aria-hidden="true" />
                    <span>Open Editor</span>
                  </Button>
                </>
              )}

              {(movie.status === 'draft' || movie.status === 'failed') && (
                <Button onClick={handleRetryGeneration} loading={startGen.isPending}>
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  <span>{movie.status === 'failed' ? 'Retry generation' : 'Start production'}</span>
                </Button>
              )}

              {isActive && (
                <Button
                  variant="outline"
                  onClick={handleCancelGeneration}
                  loading={cancelGen.isPending}
                >
                  <StopCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Cancel generation</span>
                </Button>
              )}

              {failedScenes.length > 0 && (
                <Button
                  variant="secondary"
                  onClick={handleRegenerateFailed}
                  loading={regenerateScene.isPending}
                >
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  <span>Regenerate failed ({failedScenes.length})</span>
                </Button>
              )}

              <Button
                variant="outline"
                onClick={() => navigate(`/movies/${movie.id}/storyboard`)}
              >
                <LayoutGrid className="h-4 w-4" aria-hidden="true" />
                <span>Storyboard</span>
              </Button>

              <Button variant="ghost" onClick={openEditDialog}>
                <Edit3 className="h-4 w-4" aria-hidden="true" />
                <span>Edit</span>
              </Button>

              <Button
                variant="ghost"
                onClick={() => setDeleteOpen(true)}
                className="text-danger hover:bg-danger/10 hover:text-danger"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                <span>Delete</span>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Tabs */}
      <Tabs<DetailTab>
        activeId={tab}
        onChange={setTab}
        items={[
          { id: 'overview', label: 'Overview' },
          { id: 'script', label: 'Script', count: movie.script.length },
          { id: 'characters', label: 'Characters', count: movie.characters.length },
          { id: 'storyboard', label: 'Storyboard', count: sceneList.length },
          { id: 'assets', label: 'Media Assets', count: assetList.length },
          { id: 'activity', label: 'Activity', count: movie.activity.length },
        ]}
      />

      {/* Tab panels */}
      <section>
        {tab === 'overview' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2 rounded-xl border border-hairline bg-surface p-6 space-y-4">
              <h2 className="font-display text-base font-semibold text-ink">Production brief</h2>
              <p className="text-sm leading-relaxed text-ink-muted whitespace-pre-line">
                {movie.summary}
              </p>
              {movie.characterHints && (
                <div className="border-t border-hairline pt-4">
                  <p className="text-xs font-medium text-ink">Character & plot hints</p>
                  <p className="mt-1 text-sm text-ink-muted">{movie.characterHints}</p>
                </div>
              )}
            </div>

            <div className="rounded-xl border border-hairline bg-surface p-6">
              <h2 className="font-display text-base font-semibold text-ink mb-4">
                Specifications
              </h2>
              <dl className="divide-y divide-hairline text-sm">
                {[
                  ['Visual style', movie.visualStyle],
                  ['Aspect ratio', movie.aspectRatio],
                  ['Language', movie.language],
                  ['Voice casting', movie.voice],
                  ['Quality tier', movie.quality],
                  ['Scenes', String(sceneList.length || movie.estimatedScenes)],
                  ['Export', movie.outputResolution || 'Pending render'],
                ].map(([label, value]) => (
                  <div key={label} className="flex items-center justify-between gap-4 py-2.5">
                    <dt className="text-ink-muted">{label}</dt>
                    <dd className="font-medium text-ink text-right tabular-nums">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        )}

        {tab === 'script' && (
          <div className="space-y-4">
            {movie.script.length === 0 ? (
              <EmptyState
                title="No screenplay generated yet"
                description="Start production to generate the formatted screenplay and character dialogue."
              />
            ) : (
              <div className="rounded-xl border border-hairline bg-surface divide-y divide-hairline">
                {movie.script.map((section) => (
                  <div key={section.id} className="p-6 space-y-3">
                    <p className="font-mono text-xs font-semibold tracking-wide text-ink-muted">
                      Scene {section.sceneNumber} · {section.slugline}
                    </p>
                    <p className="text-sm leading-relaxed text-ink max-w-3xl">
                      {section.action}
                    </p>
                    <div className="space-y-3 pt-2 pl-4 sm:pl-10 max-w-2xl">
                      {section.dialogue.map((d, idx) => (
                        <div key={idx} className="space-y-0.5">
                          <p className="font-mono text-xs font-semibold text-accent">
                            {d.speaker}
                            {d.direction ? ` (${d.direction})` : ''}
                          </p>
                          <p className="text-sm text-ink leading-relaxed">{d.line}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'characters' && (
          <div>
            {movie.characters.length === 0 ? (
              <EmptyState
                title="No character profiles yet"
                description="Characters and voice casting notes will appear here after script generation."
              />
            ) : (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {movie.characters.map((char) => (
                  <div
                    key={char.id}
                    className="flex flex-col sm:flex-row gap-4 rounded-xl border border-hairline bg-surface p-4"
                  >
                    <div className="w-full sm:w-32 shrink-0 overflow-hidden rounded-lg">
                      <MovieThumbnail
                        src={char.referenceUrl || movie.thumbnailUrl}
                        alt={char.name}
                        aspectClass="aspect-video sm:aspect-square"
                      />
                    </div>
                    <div className="space-y-1.5 min-w-0">
                      <h3 className="font-display text-base font-semibold text-ink">
                        {char.name}
                      </h3>
                      <p className="text-xs font-medium text-accent">{char.role}</p>
                      <p className="text-sm text-ink-muted leading-relaxed">{char.description}</p>
                      <p className="pt-1 text-xs text-ink-muted">
                        <span className="font-medium text-ink">Voice:</span> {char.voiceStyle}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'storyboard' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <p className="text-sm text-ink-muted">
                Review individual scene frames or open the full storyboard editor to reorder and edit.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate(`/movies/${movie.id}/storyboard`)}
              >
                Open Storyboard
              </Button>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {sceneList.map((scene) => (
                <div
                  key={scene.id}
                  className="overflow-hidden rounded-xl border border-hairline bg-surface"
                >
                  <MovieThumbnail src={scene.thumbnailUrl} alt={scene.title} />
                  <div className="p-4 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs text-ink-muted tabular-nums">
                        Scene {scene.sceneNumber} · {formatDurationSeconds(scene.durationSec)}
                      </span>
                      <SceneStatusBadge status={scene.status} />
                    </div>
                    <h3 className="font-display text-sm font-semibold text-ink">
                      {scene.title}
                    </h3>
                    <p className="line-clamp-2 text-xs text-ink-muted leading-relaxed">
                      {scene.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'assets' && (
          <div>
            {assetList.length === 0 ? (
              <EmptyState
                title="No assets generated yet"
                description="Your generated assets will appear here once rendering completes."
              />
            ) : (
              <div className="overflow-x-auto rounded-xl border border-hairline bg-surface">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-hairline text-xs text-ink-muted">
                    <tr>
                      <th className="px-4 py-3 font-medium">Asset</th>
                      <th className="px-4 py-3 font-medium">Type</th>
                      <th className="px-4 py-3 font-medium">Format</th>
                      <th className="px-4 py-3 font-medium text-right">Size</th>
                      <th className="px-4 py-3 font-medium text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-hairline">
                    {assetList.map((asset) => (
                      <tr key={asset.id} className="hover:bg-surface-secondary/50 transition-colors">
                        <td className="px-4 py-3 font-medium text-ink">{asset.name}</td>
                        <td className="px-4 py-3 capitalize text-ink-muted">{asset.category}</td>
                        <td className="px-4 py-3 font-mono text-xs text-ink-muted">{asset.format}</td>
                        <td className="px-4 py-3 text-right font-mono text-xs tabular-nums text-ink-muted">
                          {asset.sizeLabel}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => toast.success(`Download queued for ${asset.name}.`)}
                          >
                            Download
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {tab === 'activity' && (
          <div className="rounded-xl border border-hairline bg-surface divide-y divide-hairline">
            {movie.activity.map((entry) => (
              <div
                key={entry.id}
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 px-5 py-4"
              >
                <div>
                  <p className="text-sm font-medium text-ink">{entry.label}</p>
                  <p className="text-xs text-ink-muted mt-0.5">{entry.detail}</p>
                </div>
                <span className="font-mono text-xs tabular-nums text-ink-muted whitespace-nowrap">
                  {formatShortDate(entry.timestamp)}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Edit Dialog */}
      <Dialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit project details"
        description="Update the working title and story summary for this movie."
      >
        <div className="space-y-4">
          <Field label="Movie title" htmlFor="edit-movie-title">
            <Input
              id="edit-movie-title"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
            />
          </Field>
          <Field label="Story summary" htmlFor="edit-movie-summary">
            <Textarea
              id="edit-movie-summary"
              rows={5}
              value={editSummary}
              onChange={(e) => setEditSummary(e.target.value)}
            />
          </Field>
          <div className="flex justify-end gap-2.5 pt-2">
            <Button variant="outline" onClick={() => setEditOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveEdit} loading={updateMovie.isPending}>
              Save changes
            </Button>
          </div>
        </div>
      </Dialog>

      <ConfirmationDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
        title="Delete movie project?"
        description={`"${movie.title}" and all generated scenes will be permanently removed.`}
        confirmLabel="Delete project"
        destructive
        loading={deleteMovie.isPending}
      />
    </div>
  );
}

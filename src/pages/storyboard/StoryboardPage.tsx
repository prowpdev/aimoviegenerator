import {
  ArrowDown,
  ArrowUp,
  Edit3,
  Film,
  Play,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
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
import { SceneStatusBadge } from '../../components/movie/MovieStatusBadge';
import { MovieThumbnail } from '../../components/movie/MovieThumbnail';
import {
  useMovieQuery,
  useMovieScenesQuery,
  useSceneMutations,
} from '../../hooks/useMovies';
import type { MovieScene } from '../../types';
import { formatDurationSeconds } from '../../utils/format';

export function StoryboardPage() {
  const { movieId } = useParams<{ movieId: string }>();
  const navigate = useNavigate();

  const { data: movie, isLoading: movieLoading } = useMovieQuery(movieId);
  const { data: scenes, isLoading: scenesLoading, isError, refetch } = useMovieScenesQuery(movieId);
  const { updateScene, regenerateScene, addScene, deleteScene, reorderScenes } =
    useSceneMutations(movieId || '');

  const [editingScene, setEditingScene] = useState<MovieScene | null>(null);
  const [previewScene, setPreviewScene] = useState<MovieScene | null>(null);
  const [sceneToDelete, setSceneToDelete] = useState<MovieScene | null>(null);
  const [addOpen, setAddOpen] = useState(false);

  const [draftTitle, setDraftTitle] = useState('');
  const [draftDesc, setDraftDesc] = useState('');
  const [draftDialogue, setDraftDialogue] = useState('');
  const [draftPrompt, setDraftPrompt] = useState('');
  const [draftDuration, setDraftDuration] = useState(20);

  if (movieLoading || scenesLoading) {
    return <LoadingSpinner label="Loading storyboard..." />;
  }
  if (isError || !movie) {
    return <ErrorState onRetry={() => refetch()} />;
  }

  const sceneList = scenes || [];
  const totalSec = sceneList.reduce((acc, s) => acc + s.durationSec, 0);

  const openEditor = (scene: MovieScene) => {
    setEditingScene(scene);
    setDraftTitle(scene.title);
    setDraftDesc(scene.description);
    setDraftDialogue(scene.dialogue);
    setDraftPrompt(scene.visualPrompt);
    setDraftDuration(scene.durationSec);
  };

  const handleSaveScene = async () => {
    if (!editingScene) return;
    try {
      await updateScene.mutateAsync({
        sceneId: editingScene.id,
        patch: {
          title: draftTitle.trim() || editingScene.title,
          description: draftDesc.trim(),
          dialogue: draftDialogue.trim(),
          visualPrompt: draftPrompt.trim(),
          durationSec: Math.max(5, Math.min(180, Number(draftDuration) || 20)),
        },
      });
      toast.success(`Updated Scene ${editingScene.sceneNumber}.`);
      setEditingScene(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to save scene.');
    }
  };

  const handleAddScene = async () => {
    if (!draftTitle.trim()) {
      toast.error('Enter a scene title.');
      return;
    }
    try {
      await addScene.mutateAsync({
        title: draftTitle.trim(),
        description: draftDesc.trim() || 'New story beat added to the storyboard sequence.',
        dialogue: draftDialogue.trim(),
        visualPrompt: draftPrompt.trim() || `${movie.visualStyle}, ${movie.genre.toLowerCase()} lighting.`,
        durationSec: Math.max(5, Math.min(180, Number(draftDuration) || 20)),
        status: 'pending',
        thumbnailUrl: movie.thumbnailUrl,
        audioLabel: 'Voiceover queued',
        subtitleText: draftDialogue.trim().slice(0, 64),
      });
      toast.success('Added new scene.');
      setAddOpen(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to add scene.');
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= sceneList.length) return;
    const ids = sceneList.map((s) => s.id);
    const [moved] = ids.splice(index, 1);
    ids.splice(target, 0, moved);
    try {
      await reorderScenes.mutateAsync(ids);
      toast.success('Reordered storyboard scenes.');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not reorder scenes.');
    }
  };

  const handleRegenerate = async (scene: MovieScene) => {
    try {
      await regenerateScene.mutateAsync(scene.id);
      toast.success(`Regenerated Scene ${scene.sceneNumber}.`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Regeneration failed.');
    }
  };

  const handleDelete = async () => {
    if (!sceneToDelete) return;
    try {
      await deleteScene.mutateAsync(sceneToDelete.id);
      toast.success(`Removed "${sceneToDelete.title}".`);
      setSceneToDelete(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to remove scene.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ink">
            Storyboard
          </h1>
          <p className="text-sm text-ink-muted">
            {movie.title} · <span className="tabular-nums">{sceneList.length} scenes</span> ·{' '}
            <span className="tabular-nums">{formatDurationSeconds(totalSec)} total</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="outline"
            onClick={() => {
              setDraftTitle('');
              setDraftDesc('');
              setDraftDialogue('');
              setDraftPrompt('');
              setDraftDuration(20);
              setAddOpen(true);
            }}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add scene</span>
          </Button>
          <Button onClick={() => navigate(`/movies/${movie.id}/editor`)}>
            <Film className="h-4 w-4" aria-hidden="true" />
            <span>Open Editor</span>
          </Button>
        </div>
      </div>

      {sceneList.length === 0 ? (
        <EmptyState
          title="No scenes yet"
          description="Add a scene manually or start movie generation to create the full storyboard automatically."
          action={
            <Button onClick={() => setAddOpen(true)}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add first scene</span>
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {sceneList.map((scene, index) => (
            <article
              key={scene.id}
              className="group flex flex-col overflow-hidden rounded-xl border border-hairline bg-surface"
            >
              <button
                type="button"
                onClick={() => setPreviewScene(scene)}
                className="relative block text-left cursor-pointer"
                aria-label={`Preview Scene ${scene.sceneNumber}: ${scene.title}`}
              >
                <MovieThumbnail
                  src={scene.thumbnailUrl}
                  alt={scene.title}
                  overlay={
                    <div className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition-all duration-200 group-hover:bg-black/30 group-hover:opacity-100">
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-zinc-900 shadow">
                        <Play className="h-4 w-4 ml-0.5 fill-current" aria-hidden="true" />
                      </span>
                    </div>
                  }
                />
              </button>

              <div className="flex flex-1 flex-col p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-medium text-ink-muted tabular-nums">
                    Scene {String(scene.sceneNumber).padStart(2, '0')} ·{' '}
                    {formatDurationSeconds(scene.durationSec)}
                  </span>
                  <SceneStatusBadge status={scene.status} />
                </div>

                <div>
                  <h2 className="font-display text-base font-semibold text-ink">
                    {scene.title}
                  </h2>
                  <p className="mt-1 text-sm text-ink-muted leading-relaxed line-clamp-2">
                    {scene.description}
                  </p>
                </div>

                {scene.dialogue && (
                  <p className="text-xs italic text-ink/90 line-clamp-2">
                    “{scene.dialogue}”
                  </p>
                )}

                <div className="mt-auto border-t border-hairline pt-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      disabled={index === 0 || reorderScenes.isPending}
                      onClick={() => handleMove(index, -1)}
                      aria-label={`Move scene ${scene.sceneNumber} earlier`}
                    >
                      <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      disabled={index === sceneList.length - 1 || reorderScenes.isPending}
                      onClick={() => handleMove(index, 1)}
                      aria-label={`Move scene ${scene.sceneNumber} later`}
                    >
                      <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                  </div>

                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openEditor(scene)}
                    >
                      <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Edit</span>
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => handleRegenerate(scene)}
                      aria-label={`Regenerate scene ${scene.sceneNumber}`}
                    >
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-danger hover:bg-danger/10 hover:text-danger"
                      onClick={() => setSceneToDelete(scene)}
                      aria-label={`Delete scene ${scene.sceneNumber}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Edit scene dialog */}
      <Dialog
        open={Boolean(editingScene)}
        onClose={() => setEditingScene(null)}
        title={editingScene ? `Edit Scene ${editingScene.sceneNumber}` : 'Edit Scene'}
        description="Update description, dialogue, visual prompt, or timing."
      >
        <div className="space-y-4">
          <Field label="Title" htmlFor="scene-title">
            <Input
              id="scene-title"
              value={draftTitle}
              onChange={(e) => setDraftTitle(e.target.value)}
            />
          </Field>
          <Field label="Description" htmlFor="scene-desc">
            <Textarea
              id="scene-desc"
              rows={3}
              value={draftDesc}
              onChange={(e) => setDraftDesc(e.target.value)}
            />
          </Field>
          <Field label="Dialogue / Narration" htmlFor="scene-dialogue">
            <Textarea
              id="scene-dialogue"
              rows={2}
              value={draftDialogue}
              onChange={(e) => setDraftDialogue(e.target.value)}
            />
          </Field>
          <Field label="Visual prompt" htmlFor="scene-prompt">
            <Textarea
              id="scene-prompt"
              rows={2}
              value={draftPrompt}
              onChange={(e) => setDraftPrompt(e.target.value)}
            />
          </Field>
          <Field label="Duration (seconds)" htmlFor="scene-duration">
            <Input
              id="scene-duration"
              type="number"
              min={5}
              max={180}
              value={draftDuration}
              onChange={(e) => setDraftDuration(Number(e.target.value))}
            />
          </Field>
          <div className="flex justify-end gap-2.5 pt-2">
            <Button variant="outline" onClick={() => setEditingScene(null)}>
              Cancel
            </Button>
            <Button onClick={handleSaveScene} loading={updateScene.isPending}>
              Save scene
            </Button>
          </div>
        </div>
      </Dialog>

      {/* Add scene dialog */}
      <Dialog
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add storyboard scene"
        description="Insert a new scene at the end of this movie sequence."
      >
        <div className="space-y-4">
          <Field label="Title" htmlFor="new-scene-title">
            <Input
              id="new-scene-title"
              value={draftTitle}
              onChange={(e) => setDraftTitle(e.target.value)}
              placeholder="e.g., Harbor Reflections"
            />
          </Field>
          <Field label="Description" htmlFor="new-scene-desc">
            <Textarea
              id="new-scene-desc"
              rows={3}
              value={draftDesc}
              onChange={(e) => setDraftDesc(e.target.value)}
            />
          </Field>
          <Field label="Dialogue / Narration" htmlFor="new-scene-dialogue">
            <Textarea
              id="new-scene-dialogue"
              rows={2}
              value={draftDialogue}
              onChange={(e) => setDraftDialogue(e.target.value)}
            />
          </Field>
          <Field label="Duration (seconds)" htmlFor="new-scene-dur">
            <Input
              id="new-scene-dur"
              type="number"
              min={5}
              max={180}
              value={draftDuration}
              onChange={(e) => setDraftDuration(Number(e.target.value))}
            />
          </Field>
          <div className="flex justify-end gap-2.5 pt-2">
            <Button variant="outline" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddScene} loading={addScene.isPending}>
              Add scene
            </Button>
          </div>
        </div>
      </Dialog>

      {/* Scene preview dialog */}
      <Dialog
        open={Boolean(previewScene)}
        onClose={() => setPreviewScene(null)}
        title={previewScene ? `Scene ${previewScene.sceneNumber}: ${previewScene.title}` : ''}
        maxWidthClass="max-w-2xl"
      >
        {previewScene && (
          <div className="space-y-4">
            <div className="overflow-hidden rounded-lg border border-hairline">
              <MovieThumbnail src={previewScene.thumbnailUrl} alt={previewScene.title} />
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-muted">
              <SceneStatusBadge status={previewScene.status} />
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{formatDurationSeconds(previewScene.durationSec)}</span>
              <span aria-hidden="true">·</span>
              <span>{previewScene.audioLabel}</span>
            </div>
            <p className="text-sm text-ink leading-relaxed">{previewScene.description}</p>
            {previewScene.dialogue && (
              <p className="text-sm italic text-ink-muted">“{previewScene.dialogue}”</p>
            )}
            <p className="text-xs text-ink-muted border-t border-hairline pt-3">
              <span className="font-medium text-ink">Visual prompt:</span>{' '}
              {previewScene.visualPrompt}
            </p>
          </div>
        )}
      </Dialog>

      <ConfirmationDialog
        open={Boolean(sceneToDelete)}
        onClose={() => setSceneToDelete(null)}
        onConfirm={handleDelete}
        title="Remove scene?"
        description={
          sceneToDelete
            ? `Scene ${sceneToDelete.sceneNumber} ("${sceneToDelete.title}") will be removed from this storyboard.`
            : ''
        }
        confirmLabel="Remove scene"
        destructive
        loading={deleteScene.isPending}
      />
    </div>
  );
}

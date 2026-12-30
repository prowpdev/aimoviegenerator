import {
  Captions,
  Download,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '../../components/common/Button';
import { Dialog, ErrorState, LoadingSpinner } from '../../components/common/Feedback';
import { Field, Select } from '../../components/common/FormControls';
import { useMovieQuery, useMovieScenesQuery } from '../../hooks/useMovies';
import { useMovieStore } from '../../stores/movieStore';
import { cn } from '../../utils/cn';
import { formatDurationSeconds } from '../../utils/format';

export function MovieEditorPage() {
  const { movieId } = useParams<{ movieId: string }>();
  const { data: movie, isLoading: movieLoading } = useMovieQuery(movieId);
  const { data: scenes, isLoading: scenesLoading, isError, refetch } = useMovieScenesQuery(movieId);

  const editor = useMovieStore((s) => s.editor);
  const setEditorState = useMovieStore((s) => s.setEditorState);
  const [exportOpen, setExportOpen] = useState(false);
  const [exportResolution, setExportResolution] = useState('2560 × 1440 (2K)');
  const [exporting, setExporting] = useState(false);

  const sceneList = scenes || [];

  const timeline = useMemo(() => {
    let cursor = 0;
    return sceneList.map((scene) => {
      const start = cursor;
      cursor += scene.durationSec;
      return { scene, start, end: cursor };
    });
  }, [sceneList]);

  const totalDuration = timeline.length > 0 ? timeline[timeline.length - 1].end : 0;

  const activeEntry =
    timeline.find(
      (entry) => editor.playheadSec >= entry.start && editor.playheadSec < entry.end,
    ) || timeline[0];

  useEffect(() => {
    if (!editor.isPlaying || totalDuration <= 0) return undefined;
    const interval = window.setInterval(() => {
      const current = useMovieStore.getState().editor.playheadSec;
      const next = current + 0.5;
      if (next >= totalDuration) {
        setEditorState({ isPlaying: false, playheadSec: 0 });
      } else {
        setEditorState({ playheadSec: next });
      }
    }, 500);
    return () => window.clearInterval(interval);
  }, [editor.isPlaying, totalDuration, setEditorState]);

  if (movieLoading || scenesLoading) {
    return <LoadingSpinner label="Preparing movie editor..." />;
  }
  if (isError || !movie) {
    return <ErrorState onRetry={() => refetch()} />;
  }

  const jumpToScene = (index: number) => {
    const entry = timeline[index];
    if (!entry) return;
    setEditorState({
      currentSceneId: entry.scene.id,
      playheadSec: entry.start,
    });
  };

  const activeIndex = Math.max(
    0,
    timeline.findIndex((e) => e.scene.id === activeEntry?.scene.id),
  );

  const handleExport = () => {
    setExporting(true);
    window.setTimeout(() => {
      setExporting(false);
      setExportOpen(false);
      toast.success(`Export started for "${movie.title}" (${exportResolution} MP4).`);
    }, 700);
  };

  const pxPerSecond = 6 * editor.zoom;

  return (
    <div className="space-y-6">
      {/* Top toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="truncate font-display text-xl sm:text-2xl font-bold tracking-tight text-ink">
            {movie.title}
          </h1>
          <p className="text-xs text-ink-muted tabular-nums">
            Editor · {sceneList.length} scenes · {formatDurationSeconds(totalDuration)} total
          </p>
        </div>
        <Button onClick={() => setExportOpen(true)} className="w-full sm:w-auto">
          <Download className="h-4 w-4" aria-hidden="true" />
          <span>Export Movie</span>
        </Button>
      </div>

      {/* Preview stage */}
      <div className="overflow-hidden rounded-xl border border-hairline bg-zinc-950">
        <div className="relative mx-auto aspect-video max-h-[460px] w-full overflow-hidden bg-black">
          {activeEntry ? (
            <img
              src={activeEntry.scene.thumbnailUrl}
              alt={activeEntry.scene.title}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover transition-opacity duration-300"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-zinc-400">
              No scenes available to preview.
            </div>
          )}

          {activeEntry && editor.showSubtitles && activeEntry.scene.subtitleText && (
            <div className="pointer-events-none absolute inset-x-0 bottom-5 flex justify-center px-4">
              <p className="max-w-xl rounded-md bg-black/75 px-3.5 py-1.5 text-center text-xs sm:text-sm font-medium text-white backdrop-blur-xs">
                {activeEntry.scene.subtitleText}
              </p>
            </div>
          )}
        </div>

        {/* Transport controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-800 bg-zinc-900 px-4 py-3 text-zinc-100">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => jumpToScene(Math.max(0, activeIndex - 1))}
              aria-label="Previous scene"
              className="flex h-9 w-9 items-center justify-center rounded-lg hover:bg-zinc-800 cursor-pointer"
            >
              <SkipBack className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setEditorState({ isPlaying: !editor.isPlaying })}
              aria-label={editor.isPlaying ? 'Pause preview' : 'Play preview'}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-zinc-950 hover:bg-zinc-200 cursor-pointer"
            >
              {editor.isPlaying ? (
                <Pause className="h-4 w-4 fill-current" aria-hidden="true" />
              ) : (
                <Play className="h-4 w-4 ml-0.5 fill-current" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={() => jumpToScene(Math.min(timeline.length - 1, activeIndex + 1))}
              aria-label="Next scene"
              className="flex h-9 w-9 items-center justify-center rounded-lg hover:bg-zinc-800 cursor-pointer"
            >
              <SkipForward className="h-4 w-4" aria-hidden="true" />
            </button>
            <span className="ml-2 font-mono text-xs tabular-nums text-zinc-300">
              {formatDurationSeconds(editor.playheadSec)} / {formatDurationSeconds(totalDuration)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setEditorState({ showSubtitles: !editor.showSubtitles })}
              aria-label="Toggle subtitles"
              aria-pressed={editor.showSubtitles}
              className={cn(
                'flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition-colors cursor-pointer',
                editor.showSubtitles
                  ? 'bg-zinc-700 text-white'
                  : 'text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100',
              )}
            >
              <Captions className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Subtitles</span>
            </button>
            <button
              type="button"
              onClick={() => setEditorState({ muted: !editor.muted })}
              aria-label={editor.muted ? 'Unmute audio' : 'Mute audio'}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-300 hover:bg-zinc-800 cursor-pointer"
            >
              {editor.muted ? (
                <VolumeX className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Volume2 className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Desktop Timeline */}
      <div className="hidden md:block rounded-xl border border-hairline bg-surface overflow-hidden">
        <div className="flex items-center justify-between border-b border-hairline px-4 py-2.5">
          <p className="text-xs font-medium text-ink">
            Timeline · {activeEntry ? `Scene ${activeEntry.scene.sceneNumber}: ${activeEntry.scene.title}` : 'Empty'}
          </p>
          <div className="flex items-center gap-1.5">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => setEditorState({ zoom: Math.max(0.6, +(editor.zoom - 0.2).toFixed(1)) })}
              aria-label="Zoom out timeline"
            >
              <ZoomOut className="h-4 w-4" aria-hidden="true" />
            </Button>
            <span className="w-12 text-center font-mono text-xs tabular-nums text-ink-muted">
              {Math.round(editor.zoom * 100)}%
            </span>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => setEditorState({ zoom: Math.min(2, +(editor.zoom + 0.2).toFixed(1)) })}
              aria-label="Zoom in timeline"
            >
              <ZoomIn className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </div>

        <div className="overflow-x-auto studio-scroll p-4 space-y-2.5">
          {/* Video Track */}
          <div className="flex items-center gap-3">
            <span className="w-20 shrink-0 text-xs font-medium text-ink-muted">Video</span>
            <div className="relative flex gap-1.5 min-w-max">
              {timeline.map((entry, idx) => {
                const selected = entry.scene.id === activeEntry?.scene.id;
                const widthPx = Math.max(96, entry.scene.durationSec * pxPerSecond);
                return (
                  <button
                    key={entry.scene.id}
                    type="button"
                    onClick={() => jumpToScene(idx)}
                    style={{ width: widthPx }}
                    className={cn(
                      'relative h-14 overflow-hidden rounded-lg border text-left transition-colors cursor-pointer shrink-0',
                      selected
                        ? 'border-accent ring-1 ring-accent'
                        : 'border-hairline hover:border-ink-muted',
                    )}
                  >
                    <img
                      src={entry.scene.thumbnailUrl}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover opacity-80"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent p-1.5 flex flex-col justify-end">
                      <span className="truncate text-[11px] font-medium text-white">
                        {entry.scene.sceneNumber}. {entry.scene.title}
                      </span>
                      <span className="font-mono text-[10px] text-white/80 tabular-nums">
                        {formatDurationSeconds(entry.scene.durationSec)}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Audio Track */}
          <div className="flex items-center gap-3">
            <span className="w-20 shrink-0 text-xs font-medium text-ink-muted">Audio</span>
            <div className="flex gap-1.5 min-w-max">
              {timeline.map((entry) => (
                <div
                  key={`aud-${entry.scene.id}`}
                  style={{ width: Math.max(96, entry.scene.durationSec * pxPerSecond) }}
                  className="flex h-9 items-center rounded-lg border border-hairline bg-surface-secondary px-2.5 shrink-0"
                >
                  <span className="truncate text-[11px] text-ink-muted">
                    {entry.scene.audioLabel}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Subtitle Track */}
          <div className="flex items-center gap-3">
            <span className="w-20 shrink-0 text-xs font-medium text-ink-muted">Subtitles</span>
            <div className="flex gap-1.5 min-w-max">
              {timeline.map((entry) => (
                <div
                  key={`sub-${entry.scene.id}`}
                  style={{ width: Math.max(96, entry.scene.durationSec * pxPerSecond) }}
                  className="flex h-8 items-center rounded-lg border border-hairline bg-accent-soft/40 px-2.5 shrink-0"
                >
                  <span className="truncate text-[11px] text-ink">
                    {entry.scene.subtitleText || '—'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Simplified Mobile Scene List */}
      <div className="md:hidden space-y-3">
        <h2 className="font-display text-sm font-semibold text-ink">Scenes in timeline</h2>
        <div className="space-y-2">
          {timeline.map((entry, idx) => {
            const selected = entry.scene.id === activeEntry?.scene.id;
            return (
              <button
                key={entry.scene.id}
                type="button"
                onClick={() => jumpToScene(idx)}
                className={cn(
                  'flex w-full items-center gap-3 rounded-xl border p-2.5 text-left cursor-pointer',
                  selected
                    ? 'border-accent bg-accent-soft/40'
                    : 'border-hairline bg-surface',
                )}
              >
                <img
                  src={entry.scene.thumbnailUrl}
                  alt={entry.scene.title}
                  referrerPolicy="no-referrer"
                  className="h-12 w-20 rounded-md object-cover shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink">
                    {entry.scene.sceneNumber}. {entry.scene.title}
                  </p>
                  <p className="font-mono text-xs text-ink-muted tabular-nums">
                    {formatDurationSeconds(entry.scene.durationSec)} · {entry.scene.audioLabel}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Export Dialog */}
      <Dialog
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        title="Export final movie"
        description="Render your edited sequence as a downloadable MP4 file."
        maxWidthClass="max-w-md"
      >
        <div className="space-y-4">
          <Field label="Output resolution" htmlFor="export-res">
            <Select
              id="export-res"
              value={exportResolution}
              onChange={(e) => setExportResolution(e.target.value)}
            >
              <option value="1920 × 1080 (HD)">1920 × 1080 (1080p HD)</option>
              <option value="2560 × 1440 (2K)">2560 × 1440 (2K QHD)</option>
              <option value="3840 × 2160 (4K)">3840 × 2160 (4K Master)</option>
            </Select>
          </Field>
          <p className="text-xs text-ink-muted">
            Subtitles are {editor.showSubtitles ? 'included' : 'excluded'} based on your preview toggle.
          </p>
          <div className="flex justify-end gap-2.5 pt-2">
            <Button variant="outline" onClick={() => setExportOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleExport} loading={exporting}>
              Start export
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}

import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Clock,
  Edit3,
  FolderInput,
  Loader2,
  MoreHorizontal,
  Play,
  Send,
  Trash2,
} from 'lucide-react';
import type { PublishRecord, UploadedVideo, VideoCollection } from '../../types/uploads';
import { cn } from '../../utils/cn';
import { formatDurationSeconds, formatShortDate } from '../../utils/format';
import { formatFileSize, getOrientationLabel } from '../../utils/videoMeta';
import { Button } from '../common/Button';
import { Dropdown, DropdownItem } from '../common/Dropdown';
import { MovieThumbnail } from '../movie/MovieThumbnail';
import { FacebookReelsIcon, YouTubeIcon } from './PlatformIcons';

interface UploadedVideoCardProps {
  video: UploadedVideo;
  collectionName?: string;
  collections: VideoCollection[];
  selected: boolean;
  selectionMode: boolean;
  variant?: 'grid' | 'list';
  onToggleSelect: (id: string) => void;
  onPreview: (video: UploadedVideo) => void;
  onPublish: (video: UploadedVideo) => void;
  onEdit: (video: UploadedVideo) => void;
  onMove: (video: UploadedVideo, collectionId: string) => void;
  onDelete: (video: UploadedVideo) => void;
}

function PublishStatusInline({ record }: { record: PublishRecord }) {
  const isYt = record.platform === 'youtube';
  const label = isYt ? (record.isShort ? 'YT Short' : 'YouTube') : 'FB Reel';

  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-ink-muted whitespace-nowrap">
      {isYt ? <YouTubeIcon className="h-3.5 w-3.5" /> : <FacebookReelsIcon className="h-3.5 w-3.5" />}
      <span className="font-medium text-ink">{label}</span>
      {record.status === 'published' && (
        <CheckCircle2 className="h-3.5 w-3.5 text-success shrink-0" aria-label="Published" />
      )}
      {record.status === 'scheduled' && (
        <Clock className="h-3.5 w-3.5 text-warning shrink-0" aria-label="Scheduled" />
      )}
      {(record.status === 'uploading' || record.status === 'queued') && (
        <span className="inline-flex items-center gap-1 text-accent tabular-nums">
          <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
          {record.progress}%
        </span>
      )}
      {record.status === 'failed' && (
        <AlertTriangle className="h-3.5 w-3.5 text-danger shrink-0" aria-label="Failed" />
      )}
    </span>
  );
}

export function UploadedVideoCard({
  video,
  collectionName,
  collections,
  selected,
  selectionMode,
  variant = 'grid',
  onToggleSelect,
  onPreview,
  onPublish,
  onEdit,
  onMove,
  onDelete,
}: UploadedVideoCardProps) {
  const activeUpload = video.publishRecords.find(
    (r) => r.status === 'uploading' || r.status === 'queued',
  );

  const menu = (
    <Dropdown
      align="right"
      menuClassName="min-w-[216px]"
      trigger={({ toggle, open }) => (
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Actions for ${video.title}`}
          aria-expanded={open}
          onClick={(e) => {
            e.stopPropagation();
            toggle();
          }}
          className="h-9 w-9 text-ink-muted hover:text-ink"
        >
          <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
        </Button>
      )}
    >
      {({ close }) => (
        <div>
          <DropdownItem
            onClick={() => {
              close();
              onPreview(video);
            }}
          >
            <Play className="h-4 w-4 text-ink-muted" aria-hidden="true" />
            <span>Play preview</span>
          </DropdownItem>
          <DropdownItem
            onClick={() => {
              close();
              onPublish(video);
            }}
          >
            <Send className="h-4 w-4 text-ink-muted" aria-hidden="true" />
            <span>Push to YouTube / Reels</span>
          </DropdownItem>
          <DropdownItem
            onClick={() => {
              close();
              onEdit(video);
            }}
          >
            <Edit3 className="h-4 w-4 text-ink-muted" aria-hidden="true" />
            <span>Edit details</span>
          </DropdownItem>
          {collections.length > 1 && (
            <>
              <div className="my-1 border-t border-hairline" />
              <p className="px-3 py-1 text-[11px] font-medium text-ink-muted flex items-center gap-1.5">
                <FolderInput className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Move to folder</span>
              </p>
              {collections
                .filter((c) => c.id !== video.collectionId)
                .slice(0, 5)
                .map((col) => (
                  <DropdownItem
                    key={col.id}
                    className="pl-8 text-xs"
                    onClick={() => {
                      close();
                      onMove(video, col.id);
                    }}
                  >
                    <span className="truncate">{col.name}</span>
                  </DropdownItem>
                ))}
            </>
          )}
          <div className="my-1 border-t border-hairline" />
          <DropdownItem
            danger
            onClick={() => {
              close();
              onDelete(video);
            }}
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>Delete video</span>
          </DropdownItem>
        </div>
      )}
    </Dropdown>
  );

  const checkbox = (
    <button
      type="button"
      role="checkbox"
      aria-checked={selected}
      aria-label={`Select ${video.title}`}
      onClick={(e) => {
        e.stopPropagation();
        onToggleSelect(video.id);
      }}
      className={cn(
        'flex h-7 w-7 items-center justify-center rounded-md border transition-colors cursor-pointer shrink-0',
        selected
          ? 'border-accent bg-accent text-accent-fg'
          : 'border-white/70 bg-black/45 text-transparent hover:border-white',
      )}
    >
      <Check className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
    </button>
  );

  if (variant === 'list') {
    return (
      <article
        className={cn(
          'flex flex-col sm:flex-row sm:items-center gap-3.5 rounded-xl border bg-surface p-3.5 transition-colors',
          selected ? 'border-accent bg-accent-soft/20' : 'border-hairline hover:border-ink-muted/40',
        )}
      >
        <div className="flex items-center gap-3 sm:w-44 shrink-0">
          <button
            type="button"
            role="checkbox"
            aria-checked={selected}
            aria-label={`Select ${video.title}`}
            onClick={() => onToggleSelect(video.id)}
            className={cn(
              'flex h-6 w-6 items-center justify-center rounded-md border transition-colors cursor-pointer shrink-0',
              selected
                ? 'border-accent bg-accent text-accent-fg'
                : 'border-hairline bg-surface text-transparent hover:border-ink-muted',
            )}
          >
            <Check className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onPreview(video)}
            className="relative flex-1 overflow-hidden rounded-lg cursor-pointer"
            aria-label={`Preview ${video.title}`}
          >
            <MovieThumbnail src={video.thumbnailUrl} alt={video.title} />
          </button>
        </div>

        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex items-start justify-between gap-2">
            <button
              type="button"
              onClick={() => onPreview(video)}
              className="truncate text-left font-display text-[15px] font-semibold text-ink hover:text-accent cursor-pointer"
            >
              {video.title}
            </button>
            <div className="flex items-center gap-1 shrink-0">
              <Button variant="outline" size="sm" onClick={() => onPublish(video)}>
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Publish</span>
              </Button>
              {menu}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-ink-muted">
            <span>{getOrientationLabel(video.orientation)}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums font-mono">
              {video.durationSec > 0 ? formatDurationSeconds(video.durationSec) : '0:00'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{formatFileSize(video.fileSizeBytes)}</span>
            {collectionName && (
              <>
                <span aria-hidden="true">·</span>
                <span>{collectionName}</span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{formatShortDate(video.createdAt)}</span>
          </div>

          {video.publishRecords.length > 0 && (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-0.5">
              {video.publishRecords.map((rec) => (
                <PublishStatusInline key={rec.id} record={rec} />
              ))}
            </div>
          )}
        </div>
      </article>
    );
  }

  return (
    <article
      className={cn(
        'group flex flex-col overflow-hidden rounded-xl border bg-surface transition-colors',
        selected ? 'border-accent ring-1 ring-accent/40' : 'border-hairline hover:border-ink-muted/40',
      )}
    >
      <div className="relative">
        <button
          type="button"
          onClick={() => (selectionMode ? onToggleSelect(video.id) : onPreview(video))}
          className="block w-full text-left cursor-pointer"
          aria-label={selectionMode ? `Select ${video.title}` : `Preview ${video.title}`}
        >
          <MovieThumbnail
            src={video.thumbnailUrl}
            alt={video.title}
            overlay={
              <>
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20" />
                <div className="absolute bottom-2.5 right-2.5 rounded bg-black/75 px-1.5 py-0.5 font-mono text-[11px] font-medium tabular-nums text-white">
                  {video.durationSec > 0 ? formatDurationSeconds(video.durationSec) : '0:00'}
                </div>
                {!selectionMode && (
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/95 text-zinc-900 shadow-md">
                      <Play className="h-4 w-4 ml-0.5 fill-current" aria-hidden="true" />
                    </span>
                  </div>
                )}
              </>
            }
          />
        </button>

        <div
          className={cn(
            'absolute left-2.5 top-2.5 z-10 transition-opacity duration-150',
            selected || selectionMode
              ? 'opacity-100'
              : 'opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus-within:opacity-100',
          )}
        >
          {checkbox}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <button
            type="button"
            onClick={() => onPreview(video)}
            className="line-clamp-1 text-left font-display text-[15px] font-semibold text-ink hover:text-accent transition-colors cursor-pointer"
          >
            {video.title}
          </button>
          <div className="-mr-2 -mt-1.5 shrink-0">{menu}</div>
        </div>

        <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-ink-muted">
          <span>{getOrientationLabel(video.orientation).split(' ')[0]}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono">{video.format}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{formatFileSize(video.fileSizeBytes)}</span>
          {collectionName && (
            <>
              <span aria-hidden="true">·</span>
              <span className="truncate max-w-[130px]">{collectionName}</span>
            </>
          )}
        </div>

        {activeUpload && (
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-surface-secondary">
            <div
              className="h-full rounded-full bg-accent transition-[width] duration-300"
              style={{ width: `${activeUpload.progress}%` }}
            />
          </div>
        )}

        <div className="mt-auto pt-3.5 flex items-center justify-between gap-2 border-t border-hairline/70">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 min-w-0">
            {video.publishRecords.length === 0 ? (
              <span className="text-xs text-ink-muted">Not published</span>
            ) : (
              video.publishRecords.map((rec) => (
                <PublishStatusInline key={rec.id} record={rec} />
              ))
            )}
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPublish(video)}
            className="shrink-0"
          >
            <Send className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Push</span>
          </Button>
        </div>
      </div>
    </article>
  );
}

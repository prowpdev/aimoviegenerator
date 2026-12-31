import { Send } from 'lucide-react';
import type { UploadedVideo } from '../../types/uploads';
import { cn } from '../../utils/cn';
import { formatDurationSeconds, formatShortDate } from '../../utils/format';
import { formatFileSize, getOrientationLabel } from '../../utils/videoMeta';
import { Button } from '../common/Button';
import { Dialog } from '../common/Feedback';
import { MovieThumbnail } from '../movie/MovieThumbnail';

interface VideoPreviewModalProps {
  video: UploadedVideo | null;
  onClose: () => void;
  onPublish: (video: UploadedVideo) => void;
}

export function VideoPreviewModal({ video, onClose, onPublish }: VideoPreviewModalProps) {
  return (
    <Dialog
      open={Boolean(video)}
      onClose={onClose}
      title={video?.title || 'Video preview'}
      maxWidthClass={video?.orientation === 'portrait' ? 'max-w-md' : 'max-w-2xl'}
    >
      {video && (
        <div className="space-y-4">
          <div
            className={cn(
              'mx-auto overflow-hidden rounded-xl border border-hairline bg-black',
              video.orientation === 'portrait' ? 'max-w-[290px]' : 'w-full',
            )}
          >
            {video.videoUrl ? (
              <video
                src={video.videoUrl}
                poster={video.thumbnailUrl || undefined}
                controls
                playsInline
                className={cn(
                  'w-full object-contain bg-black',
                  video.orientation === 'portrait' ? 'aspect-[9/16]' : 'aspect-video',
                )}
              />
            ) : (
              <MovieThumbnail
                src={video.thumbnailUrl}
                alt={video.title}
                aspectClass={video.orientation === 'portrait' ? 'aspect-[9/16]' : 'aspect-video'}
              />
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-muted">
            <span>{getOrientationLabel(video.orientation)}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {video.durationSec > 0 ? formatDurationSeconds(video.durationSec) : '0:00'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">{video.format}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{formatFileSize(video.fileSizeBytes)}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{formatShortDate(video.createdAt)}</span>
          </div>

          {video.description && (
            <p className="text-sm text-ink-muted leading-relaxed">{video.description}</p>
          )}

          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-2">
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
            <Button
              onClick={() => {
                onClose();
                onPublish(video);
              }}
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>Push to YouTube / Reels</span>
            </Button>
          </div>
        </div>
      )}
    </Dialog>
  );
}

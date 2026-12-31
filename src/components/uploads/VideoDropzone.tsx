import { Loader2, Upload } from 'lucide-react';
import { useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { toast } from 'sonner';
import type { UploadedVideo } from '../../types/uploads';
import { cn } from '../../utils/cn';
import { cleanFileTitle, extractVideoMetadata } from '../../utils/videoMeta';
import { Button } from '../common/Button';

interface VideoDropzoneProps {
  defaultCollectionId: string;
  onVideoReady: (
    video: Omit<UploadedVideo, 'id' | 'createdAt' | 'updatedAt' | 'publishRecords'>,
  ) => Promise<void>;
  compact?: boolean;
}

export function VideoDropzone({
  defaultCollectionId,
  onVideoReady,
  compact = false,
}: VideoDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [processingCount, setProcessingCount] = useState(0);

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;

    const validFiles = Array.from(fileList).filter(
      (f) => f.type.startsWith('video/') || /\.(mp4|mov|webm|mkv|m4v|avi)$/i.test(f.name),
    );

    if (validFiles.length === 0) {
      toast.error('Please select video files (MP4, MOV, WebM, or M4V).');
      return;
    }

    setProcessingCount((c) => c + validFiles.length);

    for (const file of validFiles) {
      try {
        const objectUrl = URL.createObjectURL(file);
        const meta = await extractVideoMetadata(file, objectUrl);

        await onVideoReady({
          title: cleanFileTitle(file.name) || 'Untitled video',
          description: '',
          fileName: file.name,
          fileSizeBytes: file.size,
          durationSec: meta.durationSec,
          width: meta.width,
          height: meta.height,
          orientation: meta.orientation,
          format: meta.format,
          thumbnailUrl: meta.thumbnailUrl,
          videoUrl: objectUrl,
          isLocalObjectUrl: true,
          collectionId: defaultCollectionId,
          tags: meta.orientation === 'portrait' ? ['vertical', 'reels'] : ['video'],
        });
        toast.success(`Uploaded "${cleanFileTitle(file.name)}".`);
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : `Failed to process ${file.name}.`,
        );
      } finally {
        setProcessingCount((c) => Math.max(0, c - 1));
      }
    }

    if (inputRef.current) inputRef.current.value = '';
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    void handleFiles(e.dataTransfer.files);
  };

  const onChange = (e: ChangeEvent<HTMLInputElement>) => {
    void handleFiles(e.target.files);
  };

  const isBusy = processingCount > 0;

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={onDrop}
      className={cn(
        'relative rounded-xl border-2 border-dashed transition-colors duration-150',
        isDragging
          ? 'border-accent bg-accent-soft/50'
          : 'border-hairline bg-surface hover:border-ink-muted/50',
        compact ? 'p-4' : 'px-5 py-8 sm:py-10',
      )}
    >
      <input
        ref={inputRef}
        type="file"
        accept="video/*,.mp4,.mov,.webm,.m4v"
        multiple
        onChange={onChange}
        className="sr-only"
        aria-label="Upload video files"
      />

      {compact ? (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-soft text-accent shrink-0">
              {isBusy ? (
                <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
              ) : (
                <Upload className="h-5 w-5" aria-hidden="true" />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-ink">
                {isBusy
                  ? `Processing ${processingCount} video${processingCount > 1 ? 's' : ''}...`
                  : 'Drop videos here or tap to upload'}
              </p>
              <p className="text-xs text-ink-muted">
                MP4, MOV, WebM · Vertical 9:16 or widescreen 16:9
              </p>
            </div>
          </div>
          <Button
            onClick={() => inputRef.current?.click()}
            disabled={isBusy}
            className="w-full sm:w-auto"
          >
            Choose videos
          </Button>
        </div>
      ) : (
        <div className="flex flex-col items-center text-center">
          <div className="mb-3.5 flex h-12 w-12 items-center justify-center rounded-xl bg-accent-soft text-accent">
            {isBusy ? (
              <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
            ) : (
              <Upload className="h-6 w-6" aria-hidden="true" />
            )}
          </div>
          <h2 className="font-display text-base font-semibold text-ink">
            {isBusy
              ? `Reading metadata for ${processingCount} video${processingCount > 1 ? 's' : ''}...`
              : 'Upload existing videos'}
          </h2>
          <p className="mt-1 max-w-md text-sm text-ink-muted">
            Tap to pick from your phone or drag and drop MP4, MOV, or WebM clips. Orientation and duration are detected automatically.
          </p>
          <Button
            size="lg"
            onClick={() => inputRef.current?.click()}
            disabled={isBusy}
            className="mt-5 w-full sm:w-auto"
          >
            <Upload className="h-4 w-4" aria-hidden="true" />
            <span>Select video files</span>
          </Button>
        </div>
      )}
    </div>
  );
}

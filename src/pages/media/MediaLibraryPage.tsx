import { Download, Eye, Film, Image as ImageIcon, Music, Search, Trash2, User as UserIcon } from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '../../components/common/Button';
import {
  ConfirmationDialog,
  Dialog,
  EmptyState,
  ErrorState,
  Skeleton,
} from '../../components/common/Feedback';
import { Input } from '../../components/common/FormControls';
import { Tabs } from '../../components/common/Tabs';
import { MovieThumbnail } from '../../components/movie/MovieThumbnail';
import { useAllAssetsQuery, useDeleteAsset } from '../../hooks/useMovies';
import type { MediaAsset, MediaCategory } from '../../types';
import { formatDurationSeconds, formatShortDate } from '../../utils/format';

type FilterTab = 'all' | MediaCategory;

const CATEGORY_LABELS: Record<MediaCategory, string> = {
  image: 'Image',
  video: 'Video',
  audio: 'Audio',
  character: 'Character',
  generated: 'Generated',
};

export function MediaLibraryPage() {
  const { data: assets, isLoading, isError, refetch } = useAllAssetsQuery();
  const deleteAsset = useDeleteAsset();

  const [category, setCategory] = useState<FilterTab>('all');
  const [query, setQuery] = useState('');
  const [previewAsset, setPreviewAsset] = useState<MediaAsset | null>(null);
  const [assetToDelete, setAssetToDelete] = useState<MediaAsset | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (assets || []).filter((asset) => {
      if (category !== 'all' && asset.category !== category) return false;
      if (
        q &&
        !asset.name.toLowerCase().includes(q) &&
        !asset.movieTitle.toLowerCase().includes(q) &&
        !asset.format.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [assets, category, query]);

  const handleConfirmDelete = async () => {
    if (!assetToDelete) return;
    try {
      await deleteAsset.mutateAsync(assetToDelete.id);
      toast.success(`Deleted ${assetToDelete.name}.`);
      setAssetToDelete(null);
      if (previewAsset?.id === assetToDelete.id) setPreviewAsset(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to delete asset.');
    }
  };

  const renderCategoryIcon = (cat: MediaCategory) => {
    if (cat === 'video') return <Film className="h-3.5 w-3.5" aria-hidden="true" />;
    if (cat === 'audio') return <Music className="h-3.5 w-3.5" aria-hidden="true" />;
    if (cat === 'character') return <UserIcon className="h-3.5 w-3.5" aria-hidden="true" />;
    return <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />;
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ink">
          Media Library
        </h1>
        <p className="text-sm text-ink-muted">
          Browse, preview, download, and manage generated images, clips, audio stems, and character references.
        </p>
      </div>

      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <Tabs<FilterTab>
          variant="segmented"
          activeId={category}
          onChange={setCategory}
          items={[
            { id: 'all', label: 'All' },
            { id: 'image', label: 'Images' },
            { id: 'video', label: 'Videos' },
            { id: 'audio', label: 'Audio' },
            { id: 'character', label: 'Characters' },
            { id: 'generated', label: 'Generated' },
          ]}
        />

        <div className="relative w-full lg:w-72">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search assets..."
            className="pl-9"
            aria-label="Search media assets"
          />
        </div>
      </div>

      {isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="overflow-hidden rounded-xl border border-hairline bg-surface">
              <Skeleton className="aspect-video w-full rounded-none" />
              <div className="p-4 space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No media assets found"
          description="Your generated assets will appear here."
          action={
            query || category !== 'all' ? (
              <Button
                variant="outline"
                onClick={() => {
                  setQuery('');
                  setCategory('all');
                }}
              >
                Clear filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((asset) => (
            <article
              key={asset.id}
              className="group flex flex-col overflow-hidden rounded-xl border border-hairline bg-surface"
            >
              <button
                type="button"
                onClick={() => setPreviewAsset(asset)}
                className="block text-left cursor-pointer"
                aria-label={`Preview ${asset.name}`}
              >
                <MovieThumbnail src={asset.thumbnailUrl} alt={asset.name} />
              </button>
              <div className="flex flex-1 flex-col p-4 space-y-2">
                <h2 className="truncate text-sm font-semibold text-ink">{asset.name}</h2>
                <div className="flex items-center gap-1.5 text-xs text-ink-muted">
                  {renderCategoryIcon(asset.category)}
                  <span>{CATEGORY_LABELS[asset.category]}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono">{asset.format}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{asset.sizeLabel}</span>
                </div>
                <p className="truncate text-xs text-ink-muted">{asset.movieTitle}</p>

                <div className="mt-auto flex items-center justify-between border-t border-hairline pt-3">
                  <Button variant="ghost" size="sm" onClick={() => setPreviewAsset(asset)}>
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Details</span>
                  </Button>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => toast.success(`Download queued for ${asset.name}.`)}
                      aria-label={`Download ${asset.name}`}
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-danger hover:bg-danger/10 hover:text-danger"
                      onClick={() => setAssetToDelete(asset)}
                      aria-label={`Delete ${asset.name}`}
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

      {/* Asset detail dialog */}
      <Dialog
        open={Boolean(previewAsset)}
        onClose={() => setPreviewAsset(null)}
        title={previewAsset?.name || 'Asset details'}
        maxWidthClass="max-w-xl"
      >
        {previewAsset && (
          <div className="space-y-4">
            <div className="overflow-hidden rounded-lg border border-hairline">
              <MovieThumbnail src={previewAsset.thumbnailUrl} alt={previewAsset.name} />
            </div>
            <dl className="divide-y divide-hairline text-sm">
              {[
                ['Project', previewAsset.movieTitle],
                ['Category', CATEGORY_LABELS[previewAsset.category]],
                ['Format', previewAsset.format],
                ['File size', previewAsset.sizeLabel],
                ['Dimensions', previewAsset.dimensions || 'Audio stem'],
                [
                  'Duration',
                  previewAsset.durationSec
                    ? formatDurationSeconds(previewAsset.durationSec)
                    : 'Still frame',
                ],
                ['Created', formatShortDate(previewAsset.createdAt)],
              ].map(([label, val]) => (
                <div key={label} className="flex items-center justify-between py-2.5">
                  <dt className="text-ink-muted">{label}</dt>
                  <dd className="font-medium text-ink tabular-nums">{val}</dd>
                </div>
              ))}
            </dl>
            <div className="flex justify-end gap-2.5 pt-2">
              <Button
                variant="outline"
                onClick={() => toast.success(`Download queued for ${previewAsset.name}.`)}
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Download</span>
              </Button>
              <Button
                variant="danger"
                onClick={() => setAssetToDelete(previewAsset)}
              >
                Delete
              </Button>
            </div>
          </div>
        )}
      </Dialog>

      <ConfirmationDialog
        open={Boolean(assetToDelete)}
        onClose={() => setAssetToDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Delete media asset?"
        description={
          assetToDelete ? `"${assetToDelete.name}" will be permanently removed.` : ''
        }
        confirmLabel="Delete asset"
        destructive
        loading={deleteAsset.isPending}
      />
    </div>
  );
}

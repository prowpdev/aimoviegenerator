import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  FolderPlus,
  LayoutGrid,
  Link2,
  List,
  Loader2,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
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
import { Field, Input, Select, Textarea } from '../../components/common/FormControls';
import { Tabs } from '../../components/common/Tabs';
import { MovieProgress } from '../../components/movie/MovieProgress';
import { FacebookReelsIcon, YouTubeIcon } from '../../components/uploads/PlatformIcons';
import { PublishSheet } from '../../components/uploads/PublishSheet';
import { SocialAccountsDialog } from '../../components/uploads/SocialAccountsDialog';
import { UploadedVideoCard } from '../../components/uploads/UploadedVideoCard';
import { VideoDropzone } from '../../components/uploads/VideoDropzone';
import { VideoPreviewModal } from '../../components/uploads/VideoPreviewModal';
import {
  useCollectionsQuery,
  useSocialAccountsQuery,
  useUploadedVideosQuery,
  useUploadMutations,
} from '../../hooks/useUploads';
import type {
  PublishVideoRequest,
  UploadedVideo,
  VideoCollection,
  VideoOrientation,
} from '../../types/uploads';
import { cn } from '../../utils/cn';
import { formatShortDate } from '../../utils/format';
import { formatFileSize } from '../../utils/videoMeta';

type PageTab = 'library' | 'queue';
type SortOption = 'newest' | 'oldest' | 'title' | 'duration' | 'size';

export function UploadsPage() {
  const { data: videos, isLoading, isError, refetch } = useUploadedVideosQuery();
  const { data: collections } = useCollectionsQuery();
  const { data: accounts } = useSocialAccountsQuery();
  const mutations = useUploadMutations();

  const [tab, setTab] = useState<PageTab>('library');
  const [selectedCollection, setSelectedCollection] = useState<string>('all');
  const [orientationFilter, setOrientationFilter] = useState<VideoOrientation | 'all'>('all');
  const [publishFilter, setPublishFilter] = useState<'all' | 'published' | 'scheduled' | 'unpublished' | 'failed'>('all');
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [previewVideo, setPreviewVideo] = useState<UploadedVideo | null>(null);
  const [publishVideo, setPublishVideo] = useState<UploadedVideo | null>(null);
  const [editingVideo, setEditingVideo] = useState<UploadedVideo | null>(null);
  const [videosToDelete, setVideosToDelete] = useState<UploadedVideo[]>([]);
  const [accountsOpen, setAccountsOpen] = useState(false);

  const [folderDialogOpen, setFolderDialogOpen] = useState(false);
  const [editingFolder, setEditingFolder] = useState<VideoCollection | null>(null);
  const [folderName, setFolderName] = useState('');
  const [folderToDelete, setFolderToDelete] = useState<VideoCollection | null>(null);

  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editCollectionId, setEditCollectionId] = useState('');
  const [editTags, setEditTags] = useState('');

  const [bulkMoveTarget, setBulkMoveTarget] = useState('');

  const videoList = videos || [];
  const collectionList = collections || [];
  const accountList = accounts || [];

  const collectionMap = useMemo(
    () => new Map(collectionList.map((c) => [c.id, c.name])),
    [collectionList],
  );

  const allPublishJobs = useMemo(() => {
    return videoList
      .flatMap((v) => v.publishRecords.map((record) => ({ video: v, record })))
      .sort(
        (a, b) =>
          new Date(b.record.updatedAt).getTime() - new Date(a.record.updatedAt).getTime(),
      );
  }, [videoList]);

  const totalStorageBytes = useMemo(
    () => videoList.reduce((acc, v) => acc + v.fileSizeBytes, 0),
    [videoList],
  );
  const publishedCount = allPublishJobs.filter((j) => j.record.status === 'published').length;
  const activeOrScheduledCount = allPublishJobs.filter(
    (j) =>
      j.record.status === 'uploading' ||
      j.record.status === 'queued' ||
      j.record.status === 'scheduled',
  ).length;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = videoList.filter((v) => {
      if (selectedCollection !== 'all' && v.collectionId !== selectedCollection) return false;
      if (orientationFilter !== 'all' && v.orientation !== orientationFilter) return false;
      if (publishFilter !== 'all') {
        const hasStatus = (s: string) => v.publishRecords.some((r) => r.status === s);
        if (publishFilter === 'unpublished' && v.publishRecords.length > 0) return false;
        if (publishFilter !== 'unpublished' && !hasStatus(publishFilter)) return false;
      }
      if (
        q &&
        !v.title.toLowerCase().includes(q) &&
        !v.description.toLowerCase().includes(q) &&
        !v.fileName.toLowerCase().includes(q) &&
        !v.tags.some((t) => t.toLowerCase().includes(q))
      ) {
        return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      if (sortBy === 'duration') return b.durationSec - a.durationSec;
      if (sortBy === 'size') return b.fileSizeBytes - a.fileSizeBytes;
      const tA = new Date(a.createdAt).getTime();
      const tB = new Date(b.createdAt).getTime();
      return sortBy === 'oldest' ? tA - tB : tB - tA;
    });
  }, [videoList, selectedCollection, orientationFilter, publishFilter, query, sortBy]);

  const defaultUploadCollection =
    selectedCollection !== 'all'
      ? selectedCollection
      : collectionList[0]?.id || 'col_raw_archive';

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const openEditDialog = (video: UploadedVideo) => {
    setEditingVideo(video);
    setEditTitle(video.title);
    setEditDesc(video.description);
    setEditCollectionId(video.collectionId);
    setEditTags(video.tags.join(', '));
  };

  const handleSaveEdit = async () => {
    if (!editingVideo || !editTitle.trim()) {
      toast.error('Please enter a video title.');
      return;
    }
    try {
      await mutations.updateVideo.mutateAsync({
        videoId: editingVideo.id,
        patch: {
          title: editTitle.trim(),
          description: editDesc.trim(),
          collectionId: editCollectionId,
          tags: editTags
            .split(',')
            .map((t) => t.trim().replace(/^#/, ''))
            .filter(Boolean),
        },
      });
      toast.success('Video details updated.');
      setEditingVideo(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to save video.');
    }
  };

  const handleMoveSingle = async (video: UploadedVideo, collectionId: string) => {
    try {
      await mutations.moveVideos.mutateAsync({ videoIds: [video.id], collectionId });
      toast.success(`Moved "${video.title}" to ${collectionMap.get(collectionId) || 'folder'}.`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to move video.');
    }
  };

  const handleBulkMove = async (targetId: string) => {
    if (!targetId || selectedIds.length === 0) return;
    try {
      await mutations.moveVideos.mutateAsync({ videoIds: selectedIds, collectionId: targetId });
      toast.success(`Moved ${selectedIds.length} video(s) to ${collectionMap.get(targetId) || 'folder'}.`);
      setSelectedIds([]);
      setBulkMoveTarget('');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to move videos.');
    }
  };

  const handleConfirmDeleteVideos = async () => {
    if (videosToDelete.length === 0) return;
    const ids = videosToDelete.map((v) => v.id);
    try {
      await mutations.deleteVideos.mutateAsync(ids);
      setSelectedIds((prev) => prev.filter((id) => !ids.includes(id)));
      toast.success(
        ids.length === 1
          ? `Deleted "${videosToDelete[0].title}".`
          : `Deleted ${ids.length} videos.`,
      );
      setVideosToDelete([]);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to delete video(s).');
    }
  };

  const handleSaveFolder = async () => {
    if (!folderName.trim()) {
      toast.error('Enter a folder name.');
      return;
    }
    try {
      if (editingFolder) {
        await mutations.renameCollection.mutateAsync({
          id: editingFolder.id,
          name: folderName.trim(),
        });
        toast.success(`Renamed folder to "${folderName.trim()}".`);
      } else {
        const created = await mutations.createCollection.mutateAsync({
          name: folderName.trim(),
        });
        setSelectedCollection(created.id);
        toast.success(`Created folder "${created.name}".`);
      }
      setFolderDialogOpen(false);
      setEditingFolder(null);
      setFolderName('');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to save folder.');
    }
  };

  const handleConfirmDeleteFolder = async () => {
    if (!folderToDelete) return;
    try {
      await mutations.deleteCollection.mutateAsync(folderToDelete.id);
      if (selectedCollection === folderToDelete.id) setSelectedCollection('all');
      toast.success(`Deleted folder "${folderToDelete.name}".`);
      setFolderToDelete(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to delete folder.');
    }
  };

  const handlePublishSubmit = async (req: PublishVideoRequest) => {
    await mutations.publishVideo.mutateAsync(req);
    const targets = [
      req.youtube ? (req.youtube.isShort ? 'YouTube Shorts' : 'YouTube') : null,
      req.facebookReels ? 'Facebook Reels' : null,
    ].filter(Boolean);
    const isScheduled = Boolean(req.youtube?.scheduledFor || req.facebookReels?.scheduledFor);
    toast.success(
      isScheduled
        ? `Scheduled for ${targets.join(' & ')}.`
        : `Pushing to ${targets.join(' & ')}. Track progress in Publishing Queue.`,
    );
  };

  const handleRetryJob = async (videoId: string, recordId: string) => {
    try {
      await mutations.retryPublish.mutateAsync({ videoId, recordId });
      toast.success('Retrying upload...');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Retry failed.');
    }
  };

  const connectedCount = accountList.filter((a) => a.connected).length;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ink">
            Video Uploads
          </h1>
          <p className="text-sm text-ink-muted">
            Upload existing videos, organize them into folders, and push directly to YouTube or Facebook Reels.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="outline"
            onClick={() => setAccountsOpen(true)}
            className="flex-1 sm:flex-none"
          >
            <Link2 className="h-4 w-4" aria-hidden="true" />
            <span>Channels ({connectedCount}/2)</span>
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              setEditingFolder(null);
              setFolderName('');
              setFolderDialogOpen(true);
            }}
            className="flex-1 sm:flex-none"
          >
            <FolderPlus className="h-4 w-4" aria-hidden="true" />
            <span>New folder</span>
          </Button>
        </div>
      </section>

      {/* Upload Dropzone */}
      <VideoDropzone
        compact={videoList.length > 0}
        defaultCollectionId={defaultUploadCollection}
        onVideoReady={async (input) => {
          await mutations.createVideo.mutateAsync(input);
        }}
      />

      {/* Compact Stats Strip */}
      <section
        aria-label="Upload summary"
        className="grid grid-cols-2 lg:grid-cols-4 overflow-hidden rounded-xl border border-hairline bg-surface divide-x divide-y lg:divide-y-0 divide-hairline"
      >
        <div className="p-4 sm:p-5">
          <p className="text-xs font-medium text-ink-muted">Uploaded videos</p>
          <p className="mt-1.5 font-display text-xl sm:text-2xl font-bold tabular-nums text-ink">
            {videoList.length}
          </p>
        </div>
        <div className="p-4 sm:p-5">
          <p className="text-xs font-medium text-ink-muted">Total size</p>
          <p className="mt-1.5 font-display text-xl sm:text-2xl font-bold tabular-nums text-ink">
            {formatFileSize(totalStorageBytes)}
          </p>
        </div>
        <div className="p-4 sm:p-5">
          <p className="text-xs font-medium text-ink-muted">Published posts</p>
          <p className="mt-1.5 font-display text-xl sm:text-2xl font-bold tabular-nums text-success">
            {publishedCount}
          </p>
        </div>
        <div className="p-4 sm:p-5">
          <p className="text-xs font-medium text-ink-muted">Scheduled & active</p>
          <p className="mt-1.5 font-display text-xl sm:text-2xl font-bold tabular-nums text-accent">
            {activeOrScheduledCount}
          </p>
        </div>
      </section>

      {/* Main View Tabs */}
      <Tabs<PageTab>
        activeId={tab}
        onChange={setTab}
        items={[
          { id: 'library', label: 'Uploaded Videos', count: videoList.length },
          { id: 'queue', label: 'Publishing Queue', count: allPublishJobs.length },
        ]}
      />

      {tab === 'library' ? (
        <div className="space-y-5">
          {/* Folder / Collection horizontal strip */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 studio-scroll -mx-4 px-4 sm:mx-0 sm:px-0">
            <button
              type="button"
              onClick={() => setSelectedCollection('all')}
              className={cn(
                'min-h-[40px] sm:min-h-[36px] rounded-lg border px-3.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer',
                selectedCollection === 'all'
                  ? 'border-accent bg-accent-soft text-accent'
                  : 'border-hairline bg-surface text-ink-muted hover:text-ink',
              )}
            >
              All videos ({videoList.length})
            </button>

            {collectionList.map((col) => {
              const count = videoList.filter((v) => v.collectionId === col.id).length;
              const active = selectedCollection === col.id;
              return (
                <div key={col.id} className="inline-flex items-center shrink-0">
                  <button
                    type="button"
                    onClick={() => setSelectedCollection(col.id)}
                    className={cn(
                      'min-h-[40px] sm:min-h-[36px] rounded-lg border px-3.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer',
                      active
                        ? 'border-accent bg-accent-soft text-accent'
                        : 'border-hairline bg-surface text-ink-muted hover:text-ink',
                    )}
                  >
                    {col.name} ({count})
                  </button>
                </div>
              );
            })}

            {selectedCollection !== 'all' && collectionList.length > 1 && (
              <div className="inline-flex items-center gap-1 pl-1 shrink-0">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    const col = collectionList.find((c) => c.id === selectedCollection);
                    if (!col) return;
                    setEditingFolder(col);
                    setFolderName(col.name);
                    setFolderDialogOpen(true);
                  }}
                >
                  Rename
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-danger hover:bg-danger/10 hover:text-danger"
                  onClick={() => {
                    const col = collectionList.find((c) => c.id === selectedCollection);
                    if (col) setFolderToDelete(col);
                  }}
                >
                  Remove
                </Button>
              </div>
            )}
          </div>

          {/* Search & Filters */}
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-1 flex-col gap-2.5 sm:flex-row">
              <div className="relative flex-1 max-w-md">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
                  aria-hidden="true"
                />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search uploaded videos or tags..."
                  className="pl-9"
                  aria-label="Search uploaded videos"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:flex">
                <Select
                  aria-label="Filter by format"
                  value={orientationFilter}
                  onChange={(e) =>
                    setOrientationFilter(e.target.value as VideoOrientation | 'all')
                  }
                  className="sm:w-36"
                >
                  <option value="all">All formats</option>
                  <option value="portrait">9:16 Portrait</option>
                  <option value="landscape">16:9 Landscape</option>
                  <option value="square">1:1 Square</option>
                </Select>

                <Select
                  aria-label="Filter by publish status"
                  value={publishFilter}
                  onChange={(e) =>
                    setPublishFilter(
                      e.target.value as 'all' | 'published' | 'scheduled' | 'unpublished' | 'failed',
                    )
                  }
                  className="sm:w-40"
                >
                  <option value="all">Any status</option>
                  <option value="unpublished">Not published</option>
                  <option value="published">Published</option>
                  <option value="scheduled">Scheduled</option>
                  <option value="failed">Failed</option>
                </Select>
              </div>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-2.5">
              <Select
                aria-label="Sort videos"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="w-36"
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
                <option value="title">Title A–Z</option>
                <option value="duration">Longest first</option>
                <option value="size">Largest first</option>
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

          {/* Videos List/Grid */}
          {isError ? (
            <ErrorState onRetry={() => refetch()} />
          ) : isLoading ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="overflow-hidden rounded-xl border border-hairline bg-surface">
                  <Skeleton className="aspect-video w-full rounded-none" />
                  <div className="p-4 space-y-2.5">
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <EmptyState
              title="No videos found"
              description={
                query || orientationFilter !== 'all' || publishFilter !== 'all'
                  ? 'Try adjusting your search or filter selections.'
                  : 'Upload your first video above to organize it and publish to YouTube or Facebook Reels.'
              }
              action={
                query || orientationFilter !== 'all' || publishFilter !== 'all' ? (
                  <Button
                    variant="outline"
                    onClick={() => {
                      setQuery('');
                      setOrientationFilter('all');
                      setPublishFilter('all');
                    }}
                  >
                    Clear filters
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <div
              className={
                viewMode === 'list'
                  ? 'space-y-3'
                  : 'grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3'
              }
            >
              {filtered.map((video) => (
                <UploadedVideoCard
                  key={video.id}
                  video={video}
                  collectionName={collectionMap.get(video.collectionId)}
                  collections={collectionList}
                  selected={selectedIds.includes(video.id)}
                  selectionMode={selectedIds.length > 0}
                  variant={viewMode}
                  onToggleSelect={toggleSelect}
                  onPreview={setPreviewVideo}
                  onPublish={setPublishVideo}
                  onEdit={openEditDialog}
                  onMove={handleMoveSingle}
                  onDelete={(v) => setVideosToDelete([v])}
                />
              ))}
            </div>
          )}
        </div>
      ) : (
        /* Publishing Queue Tab */
        <div className="space-y-4">
          {allPublishJobs.length === 0 ? (
            <EmptyState
              title="No publishing activity yet"
              description="Click Push on any uploaded video to post or schedule it to YouTube or Facebook Reels."
              action={
                <Button variant="outline" onClick={() => setTab('library')}>
                  Go to Uploaded Videos
                </Button>
              }
            />
          ) : (
            <div className="rounded-xl border border-hairline bg-surface divide-y divide-hairline">
              {allPublishJobs.map(({ video, record }) => {
                const isYt = record.platform === 'youtube';
                return (
                  <div
                    key={record.id}
                    className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 sm:p-5"
                  >
                    <div className="flex items-start gap-3.5 min-w-0 flex-1">
                      <div className="pt-0.5 shrink-0">
                        {isYt ? (
                          <YouTubeIcon className="h-6 w-6" />
                        ) : (
                          <FacebookReelsIcon className="h-6 w-6" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <p className="truncate font-display text-sm font-semibold text-ink">
                            {record.title || video.title}
                          </p>
                          <span className="text-xs text-ink-muted">
                            {isYt
                              ? record.isShort
                                ? 'YouTube Shorts'
                                : 'YouTube'
                              : 'Facebook Reels'}
                          </span>
                        </div>
                        <p className="text-xs text-ink-muted">
                          {record.visibility} ·{' '}
                          {record.scheduledFor
                            ? `Scheduled ${record.scheduledFor.replace('T', ' ')}`
                            : formatShortDate(record.updatedAt)}
                        </p>

                        {(record.status === 'uploading' || record.status === 'queued') && (
                          <MovieProgress
                            progress={record.progress}
                            label="Uploading to platform..."
                            className="max-w-sm pt-1"
                          />
                        )}

                        {record.errorMessage && (
                          <p className="text-xs text-danger">{record.errorMessage}</p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                      {record.status === 'published' && (
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-success">
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                          <span>Published</span>
                        </span>
                      )}
                      {record.status === 'scheduled' && (
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-warning">
                          <Clock className="h-4 w-4" aria-hidden="true" />
                          <span>Scheduled</span>
                        </span>
                      )}
                      {(record.status === 'uploading' || record.status === 'queued') && (
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-accent">
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                          <span>Uploading</span>
                        </span>
                      )}
                      {record.status === 'failed' && (
                        <div className="flex items-center gap-2.5">
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-danger">
                            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                            <span>Failed</span>
                          </span>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleRetryJob(video.id, record.id)}
                          >
                            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Retry</span>
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Sticky Multi-Select Action Bar */}
      {selectedIds.length > 0 && (
        <div className="fixed inset-x-4 bottom-16 lg:bottom-6 z-30 mx-auto max-w-2xl rounded-xl border border-hairline bg-surface p-3 shadow-xl flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-ink tabular-nums px-1">
              {selectedIds.length} selected
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSelectedIds([])}
              className="px-2 text-ink-muted"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear</span>
            </Button>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Select
              aria-label="Move selected videos to folder"
              value={bulkMoveTarget}
              onChange={(e) => {
                const target = e.target.value;
                setBulkMoveTarget(target);
                void handleBulkMove(target);
              }}
              className="min-h-[36px] py-1.5 text-xs w-40"
            >
              <option value="">Move to folder...</option>
              {collectionList.map((col) => (
                <option key={col.id} value={col.id}>
                  {col.name}
                </option>
              ))}
            </Select>

            <Button
              variant="danger"
              size="sm"
              onClick={() =>
                setVideosToDelete(videoList.filter((v) => selectedIds.includes(v.id)))
              }
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Delete</span>
            </Button>
          </div>
        </div>
      )}

      {/* Publish Sheet */}
      <PublishSheet
        open={Boolean(publishVideo)}
        video={publishVideo}
        accounts={accountList}
        onClose={() => setPublishVideo(null)}
        onSubmit={handlePublishSubmit}
        onOpenAccounts={() => setAccountsOpen(true)}
      />

      {/* Preview Modal */}
      <VideoPreviewModal
        video={previewVideo}
        onClose={() => setPreviewVideo(null)}
        onPublish={setPublishVideo}
      />

      {/* Social Accounts Dialog */}
      <SocialAccountsDialog
        open={accountsOpen}
        accounts={accountList}
        busy={mutations.toggleSocialAccount.isPending}
        onClose={() => setAccountsOpen(false)}
        onToggle={async (platform) => {
          await mutations.toggleSocialAccount.mutateAsync(platform);
        }}
      />

      {/* Edit Video Dialog */}
      <Dialog
        open={Boolean(editingVideo)}
        onClose={() => setEditingVideo(null)}
        title="Edit video details"
        description="Update title, folder assignment, description, and organization tags."
      >
        <div className="space-y-4">
          <Field label="Title" htmlFor="edit-vid-title">
            <Input
              id="edit-vid-title"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
            />
          </Field>
          <Field label="Folder" htmlFor="edit-vid-col">
            <Select
              id="edit-vid-col"
              value={editCollectionId}
              onChange={(e) => setEditCollectionId(e.target.value)}
            >
              {collectionList.map((col) => (
                <option key={col.id} value={col.id}>
                  {col.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Description" htmlFor="edit-vid-desc">
            <Textarea
              id="edit-vid-desc"
              rows={3}
              value={editDesc}
              onChange={(e) => setEditDesc(e.target.value)}
            />
          </Field>
          <Field label="Tags" htmlFor="edit-vid-tags" hint="Comma-separated tags for search and publishing.">
            <Input
              id="edit-vid-tags"
              value={editTags}
              onChange={(e) => setEditTags(e.target.value)}
              placeholder="reels, teaser, finalcut"
            />
          </Field>
          <div className="flex justify-end gap-2.5 pt-2">
            <Button variant="outline" onClick={() => setEditingVideo(null)}>
              Cancel
            </Button>
            <Button onClick={handleSaveEdit} loading={mutations.updateVideo.isPending}>
              Save changes
            </Button>
          </div>
        </div>
      </Dialog>

      {/* Folder Create/Rename Dialog */}
      <Dialog
        open={folderDialogOpen}
        onClose={() => {
          setFolderDialogOpen(false);
          setEditingFolder(null);
        }}
        title={editingFolder ? 'Rename folder' : 'Create new folder'}
        description="Group uploaded videos by campaign, platform, or project."
        maxWidthClass="max-w-md"
      >
        <div className="space-y-4">
          <Field label="Folder name" htmlFor="folder-name-input">
            <Input
              id="folder-name-input"
              value={folderName}
              onChange={(e) => setFolderName(e.target.value)}
              placeholder="e.g., January Reels Batch"
              autoFocus
            />
          </Field>
          <div className="flex justify-end gap-2.5 pt-2">
            <Button
              variant="outline"
              onClick={() => {
                setFolderDialogOpen(false);
                setEditingFolder(null);
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSaveFolder}
              loading={
                mutations.createCollection.isPending || mutations.renameCollection.isPending
              }
            >
              {editingFolder ? 'Save name' : 'Create folder'}
            </Button>
          </div>
        </div>
      </Dialog>

      {/* Delete Video(s) Confirm */}
      <ConfirmationDialog
        open={videosToDelete.length > 0}
        onClose={() => setVideosToDelete([])}
        onConfirm={handleConfirmDeleteVideos}
        title={
          videosToDelete.length === 1
            ? 'Delete uploaded video?'
            : `Delete ${videosToDelete.length} uploaded videos?`
        }
        description={
          videosToDelete.length === 1
            ? `"${videosToDelete[0].title}" will be permanently removed from your uploads.`
            : 'The selected videos will be permanently removed from your uploads.'
        }
        confirmLabel={videosToDelete.length === 1 ? 'Delete video' : 'Delete videos'}
        destructive
        loading={mutations.deleteVideos.isPending}
      />

      {/* Delete Folder Confirm */}
      <ConfirmationDialog
        open={Boolean(folderToDelete)}
        onClose={() => setFolderToDelete(null)}
        onConfirm={handleConfirmDeleteFolder}
        title="Remove folder?"
        description={
          folderToDelete
            ? `Videos inside "${folderToDelete.name}" will be moved safely to another folder.`
            : ''
        }
        confirmLabel="Remove folder"
        destructive
        loading={mutations.deleteCollection.isPending}
      />
    </div>
  );
}

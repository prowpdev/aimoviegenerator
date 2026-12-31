import { AlertCircle, Check, Calendar, Send, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import type {
  ConnectedSocialAccount,
  PublishVideoRequest,
  UploadedVideo,
} from '../../types/uploads';
import { cn } from '../../utils/cn';
import { formatDurationSeconds } from '../../utils/format';
import { getOrientationLabel } from '../../utils/videoMeta';
import { Button } from '../common/Button';
import { Field, Input, Select, Textarea } from '../common/FormControls';
import { MovieThumbnail } from '../movie/MovieThumbnail';
import { FacebookReelsIcon, YouTubeIcon } from './PlatformIcons';

interface PublishSheetProps {
  open: boolean;
  video: UploadedVideo | null;
  accounts: ConnectedSocialAccount[];
  onClose: () => void;
  onSubmit: (request: PublishVideoRequest) => Promise<void>;
  onOpenAccounts: () => void;
}

export function PublishSheet({
  open,
  video,
  accounts,
  onClose,
  onSubmit,
  onOpenAccounts,
}: PublishSheetProps) {
  const [enableYouTube, setEnableYouTube] = useState(true);
  const [enableReels, setEnableReels] = useState(false);

  const [ytTitle, setYtTitle] = useState('');
  const [ytDescription, setYtDescription] = useState('');
  const [ytVisibility, setYtVisibility] = useState<'Public' | 'Unlisted' | 'Private'>('Public');
  const [ytCategory, setYtCategory] = useState('Film & Animation');
  const [ytTags, setYtTags] = useState('');
  const [ytIsShort, setYtIsShort] = useState(false);
  const [ytMadeForKids, setYtMadeForKids] = useState(false);

  const [fbCaption, setFbCaption] = useState('');
  const [fbAudience, setFbAudience] = useState<'Public' | 'Friends' | 'Only me'>('Public');
  const [fbAllowRemix, setFbAllowRemix] = useState(true);

  const [scheduleEnabled, setScheduleEnabled] = useState(false);
  const [scheduledFor, setScheduledFor] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const ytAccount = accounts.find((a) => a.platform === 'youtube');
  const fbAccount = accounts.find((a) => a.platform === 'facebook_reels');

  useEffect(() => {
    if (!open || !video) return;
    const isVerticalShort = video.orientation === 'portrait' && video.durationSec <= 60;
    setEnableYouTube(Boolean(ytAccount?.connected ?? true));
    setEnableReels(isVerticalShort && Boolean(fbAccount?.connected ?? true));
    setYtTitle(video.title.slice(0, 100));
    setYtDescription(video.description || '');
    setYtVisibility('Public');
    setYtCategory('Film & Animation');
    setYtTags(video.tags.join(', '));
    setYtIsShort(isVerticalShort);
    setYtMadeForKids(false);
    setFbCaption(
      [
        video.title,
        video.description,
        video.tags.length > 0 ? video.tags.map((t) => `#${t.replace(/^#/, '')}`).join(' ') : '#reels',
      ]
        .filter(Boolean)
        .join('\n\n')
        .slice(0, 2200),
    );
    setFbAudience('Public');
    setFbAllowRemix(true);
    setScheduleEnabled(false);
    setScheduledFor('');
  }, [open, video, ytAccount?.connected, fbAccount?.connected]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open || !video) return null;

  const isPortrait = video.orientation === 'portrait';
  const durationFitsShort = video.durationSec === 0 || video.durationSec <= 60;
  const durationFitsReel = video.durationSec === 0 || video.durationSec <= 90;
  const canSubmit = enableYouTube || enableReels;

  const appendHashtag = (tag: string) => {
    setFbCaption((prev) => (prev.includes(tag) ? prev : `${prev.trim()} ${tag}`.trim()));
  };

  const handlePublish = async () => {
    if (!canSubmit) {
      toast.error('Select at least one destination (YouTube or Facebook Reels).');
      return;
    }
    if (enableYouTube && !ytAccount?.connected) {
      toast.error('Connect a YouTube channel before publishing.');
      return;
    }
    if (enableReels && !fbAccount?.connected) {
      toast.error('Connect a Facebook Page before publishing Reels.');
      return;
    }
    if (enableYouTube && !ytTitle.trim()) {
      toast.error('Enter a YouTube video title.');
      return;
    }
    if (scheduleEnabled && !scheduledFor) {
      toast.error('Choose a date and time for scheduled publishing.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        videoId: video.id,
        youtube: enableYouTube
          ? {
              title: ytTitle.trim(),
              description: ytDescription.trim(),
              visibility: ytVisibility,
              category: ytCategory,
              tags: ytTags
                .split(',')
                .map((t) => t.trim())
                .filter(Boolean),
              isShort: ytIsShort,
              madeForKids: ytMadeForKids,
              scheduledFor: scheduleEnabled ? scheduledFor : undefined,
            }
          : undefined,
        facebookReels: enableReels
          ? {
              pageName: fbAccount?.displayName || 'Studio Page',
              caption: fbCaption.trim(),
              audience: fbAudience,
              allowRemix: fbAllowRemix,
              scheduledFor: scheduleEnabled ? scheduledFor : undefined,
            }
          : undefined,
      });
      onClose();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to start publish job.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="publish-sheet-title"
    >
      <button
        type="button"
        aria-label="Close publish drawer"
        onClick={onClose}
        className="absolute inset-0 bg-black/55 backdrop-blur-[2px]"
      />

      <div className="relative z-10 flex w-full max-w-2xl flex-col rounded-t-2xl sm:rounded-2xl border border-hairline bg-surface shadow-2xl max-h-[92vh]">
        {/* Mobile grab handle */}
        <div className="flex justify-center pt-2.5 sm:hidden" aria-hidden="true">
          <div className="h-1 w-10 rounded-full bg-hairline" />
        </div>

        {/* Sticky header */}
        <div className="flex items-start justify-between gap-4 border-b border-hairline px-5 py-4 shrink-0">
          <div className="min-w-0">
            <h2 id="publish-sheet-title" className="font-display text-lg font-semibold text-ink">
              Publish video
            </h2>
            <p className="mt-0.5 truncate text-xs text-ink-muted">
              Push directly to YouTube and Facebook Reels
            </p>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close">
            <X className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto studio-scroll px-5 py-5 space-y-6">
          {/* Selected video summary */}
          <div className="flex items-center gap-3.5 rounded-xl border border-hairline bg-surface-secondary/50 p-3">
            <div className="w-24 sm:w-28 shrink-0 overflow-hidden rounded-lg">
              <MovieThumbnail src={video.thumbnailUrl} alt={video.title} />
            </div>
            <div className="min-w-0 flex-1 space-y-1">
              <p className="truncate text-sm font-semibold text-ink">{video.title}</p>
              <p className="text-xs text-ink-muted tabular-nums">
                {getOrientationLabel(video.orientation)} ·{' '}
                {video.durationSec > 0 ? formatDurationSeconds(video.durationSec) : '0:00'} ·{' '}
                {video.format}
              </p>
            </div>
          </div>

          {/* Destination selector */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-medium text-ink">Select destinations</p>
              <button
                type="button"
                onClick={onOpenAccounts}
                className="text-xs font-medium text-accent hover:underline cursor-pointer"
              >
                Manage accounts
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                aria-pressed={enableYouTube}
                onClick={() => setEnableYouTube((v) => !v)}
                className={cn(
                  'flex items-center gap-3 rounded-xl border p-3.5 text-left transition-colors cursor-pointer min-h-[60px]',
                  enableYouTube
                    ? 'border-accent bg-accent-soft/50'
                    : 'border-hairline bg-surface hover:border-ink-muted/50',
                )}
              >
                <YouTubeIcon className="h-6 w-6" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-ink">YouTube</p>
                  <p className="truncate text-xs text-ink-muted">
                    {ytAccount?.connected ? ytAccount.handle : 'Not connected'}
                  </p>
                </div>
                <span
                  className={cn(
                    'flex h-5 w-5 items-center justify-center rounded-full border shrink-0',
                    enableYouTube
                      ? 'border-accent bg-accent text-accent-fg'
                      : 'border-hairline text-transparent',
                  )}
                >
                  <Check className="h-3 w-3 stroke-[3]" aria-hidden="true" />
                </span>
              </button>

              <button
                type="button"
                aria-pressed={enableReels}
                onClick={() => setEnableReels((v) => !v)}
                className={cn(
                  'flex items-center gap-3 rounded-xl border p-3.5 text-left transition-colors cursor-pointer min-h-[60px]',
                  enableReels
                    ? 'border-accent bg-accent-soft/50'
                    : 'border-hairline bg-surface hover:border-ink-muted/50',
                )}
              >
                <FacebookReelsIcon className="h-6 w-6" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-ink">Facebook Reels</p>
                  <p className="truncate text-xs text-ink-muted">
                    {fbAccount?.connected ? fbAccount.displayName : 'Not connected'}
                  </p>
                </div>
                <span
                  className={cn(
                    'flex h-5 w-5 items-center justify-center rounded-full border shrink-0',
                    enableReels
                      ? 'border-accent bg-accent text-accent-fg'
                      : 'border-hairline text-transparent',
                  )}
                >
                  <Check className="h-3 w-3 stroke-[3]" aria-hidden="true" />
                </span>
              </button>
            </div>
          </div>

          {/* YouTube details */}
          {enableYouTube && (
            <section className="space-y-4 border-t border-hairline pt-5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 text-sm font-semibold text-ink">
                  <YouTubeIcon />
                  <span>YouTube details</span>
                </h3>
                <label className="flex items-center gap-2 text-xs font-medium text-ink-muted cursor-pointer">
                  <input
                    type="checkbox"
                    checked={ytIsShort}
                    onChange={(e) => setYtIsShort(e.target.checked)}
                    className="h-4 w-4 rounded border-hairline accent-accent"
                  />
                  <span>Publish as Short</span>
                </label>
              </div>

              {ytIsShort && (!isPortrait || !durationFitsShort) && (
                <p className="flex items-start gap-2 rounded-lg bg-warning/10 px-3 py-2 text-xs text-warning">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    YouTube Shorts work best with 9:16 vertical videos up to 60 seconds. Your clip is{' '}
                    {getOrientationLabel(video.orientation)} ({formatDurationSeconds(video.durationSec)}).
                  </span>
                </p>
              )}

              <Field
                label="Title"
                htmlFor="yt-title"
                rightSlot={
                  <span className="font-mono text-xs tabular-nums text-ink-muted">
                    {ytTitle.length}/100
                  </span>
                }
              >
                <Input
                  id="yt-title"
                  value={ytTitle}
                  onChange={(e) => setYtTitle(e.target.value.slice(0, 100))}
                  placeholder="Give your video a clear title"
                />
              </Field>

              <Field label="Description" htmlFor="yt-desc">
                <Textarea
                  id="yt-desc"
                  rows={3}
                  value={ytDescription}
                  onChange={(e) => setYtDescription(e.target.value)}
                  placeholder="Add context, credits, or links..."
                />
              </Field>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Visibility" htmlFor="yt-vis">
                  <Select
                    id="yt-vis"
                    value={ytVisibility}
                    onChange={(e) =>
                      setYtVisibility(e.target.value as 'Public' | 'Unlisted' | 'Private')
                    }
                  >
                    <option value="Public">Public</option>
                    <option value="Unlisted">Unlisted</option>
                    <option value="Private">Private</option>
                  </Select>
                </Field>

                <Field label="Category" htmlFor="yt-cat">
                  <Select
                    id="yt-cat"
                    value={ytCategory}
                    onChange={(e) => setYtCategory(e.target.value)}
                  >
                    <option value="Film & Animation">Film & Animation</option>
                    <option value="Entertainment">Entertainment</option>
                    <option value="Education">Education</option>
                    <option value="People & Blogs">People & Blogs</option>
                    <option value="Science & Technology">Science & Technology</option>
                  </Select>
                </Field>
              </div>

              <Field
                label="Tags"
                htmlFor="yt-tags"
                hint="Separate tags with commas."
              >
                <Input
                  id="yt-tags"
                  value={ytTags}
                  onChange={(e) => setYtTags(e.target.value)}
                  placeholder="shortfilm, cinema, filmmaking"
                />
              </Field>

              <label className="flex items-center gap-2.5 text-sm text-ink-muted cursor-pointer">
                <input
                  type="checkbox"
                  checked={ytMadeForKids}
                  onChange={(e) => setYtMadeForKids(e.target.checked)}
                  className="h-4 w-4 rounded border-hairline accent-accent"
                />
                <span>This video is made for kids</span>
              </label>
            </section>
          )}

          {/* Facebook Reels details */}
          {enableReels && (
            <section className="space-y-4 border-t border-hairline pt-5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 text-sm font-semibold text-ink">
                  <FacebookReelsIcon />
                  <span>Facebook Reels details</span>
                </h3>
                <span className="text-xs text-ink-muted truncate">
                  {fbAccount?.displayName || 'No page linked'}
                </span>
              </div>

              {(!isPortrait || !durationFitsReel) && (
                <p className="flex items-start gap-2 rounded-lg bg-warning/10 px-3 py-2 text-xs text-warning">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    Facebook Reels are optimized for 9:16 vertical videos up to 90 seconds. Your clip is{' '}
                    {getOrientationLabel(video.orientation)} ({formatDurationSeconds(video.durationSec)}).
                  </span>
                </p>
              )}

              <Field
                label="Caption"
                htmlFor="fb-caption"
                rightSlot={
                  <span className="font-mono text-xs tabular-nums text-ink-muted">
                    {fbCaption.length}/2200
                  </span>
                }
              >
                <Textarea
                  id="fb-caption"
                  rows={3}
                  value={fbCaption}
                  onChange={(e) => setFbCaption(e.target.value.slice(0, 2200))}
                  placeholder="Write a hook for your Reel..."
                />
              </Field>

              <div className="flex flex-wrap gap-2">
                {['#reels', '#shortfilm', '#filmmaking', '#cinematic', '#viral'].map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => appendHashtag(tag)}
                    className="rounded-lg border border-hairline bg-surface-secondary px-2.5 py-1 text-xs font-medium text-ink-muted hover:text-ink transition-colors cursor-pointer min-h-[32px]"
                  >
                    + {tag}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                <Field label="Audience" htmlFor="fb-audience">
                  <Select
                    id="fb-audience"
                    value={fbAudience}
                    onChange={(e) =>
                      setFbAudience(e.target.value as 'Public' | 'Friends' | 'Only me')
                    }
                  >
                    <option value="Public">Public</option>
                    <option value="Friends">Friends</option>
                    <option value="Only me">Only me</option>
                  </Select>
                </Field>

                <label className="flex items-center gap-2.5 text-sm text-ink-muted cursor-pointer min-h-[40px]">
                  <input
                    type="checkbox"
                    checked={fbAllowRemix}
                    onChange={(e) => setFbAllowRemix(e.target.checked)}
                    className="h-4 w-4 rounded border-hairline accent-accent"
                  />
                  <span>Allow remixing</span>
                </label>
              </div>
            </section>
          )}

          {/* Scheduling */}
          {canSubmit && (
            <section className="space-y-3 border-t border-hairline pt-5">
              <label className="flex items-center justify-between gap-3 cursor-pointer">
                <span className="flex items-center gap-2 text-sm font-medium text-ink">
                  <Calendar className="h-4 w-4 text-ink-muted" aria-hidden="true" />
                  <span>Schedule for later</span>
                </span>
                <input
                  type="checkbox"
                  checked={scheduleEnabled}
                  onChange={(e) => setScheduleEnabled(e.target.checked)}
                  className="h-4 w-4 rounded border-hairline accent-accent"
                />
              </label>
              {scheduleEnabled && (
                <Field label="Publish date & time" htmlFor="publish-schedule">
                  <Input
                    id="publish-schedule"
                    type="datetime-local"
                    value={scheduledFor}
                    onChange={(e) => setScheduledFor(e.target.value)}
                  />
                </Field>
              )}
              <p className="text-xs text-ink-muted">
                Preview mode simulates publishing progress locally until YouTube and Meta API credentials are configured on your backend.
              </p>
            </section>
          )}
        </div>

        {/* Sticky action footer */}
        <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2.5 border-t border-hairline bg-surface px-5 py-4 shrink-0 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <Button variant="outline" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button
            size="lg"
            onClick={handlePublish}
            loading={submitting}
            disabled={!canSubmit}
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>
              {scheduleEnabled
                ? 'Schedule post'
                : enableYouTube && enableReels
                  ? 'Push to YouTube & Reels'
                  : enableYouTube
                    ? 'Push to YouTube'
                    : enableReels
                      ? 'Push to Facebook Reels'
                      : 'Select destination'}
            </span>
          </Button>
        </div>
      </div>
    </div>
  );
}

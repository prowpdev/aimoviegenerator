import { toast } from 'sonner';
import type { ConnectedSocialAccount, SocialPlatform } from '../../types/uploads';
import { Button } from '../common/Button';
import { Dialog } from '../common/Feedback';
import { FacebookReelsIcon, YouTubeIcon } from './PlatformIcons';

interface SocialAccountsDialogProps {
  open: boolean;
  accounts: ConnectedSocialAccount[];
  busy: boolean;
  onClose: () => void;
  onToggle: (platform: SocialPlatform) => Promise<void>;
}

export function SocialAccountsDialog({
  open,
  accounts,
  busy,
  onClose,
  onToggle,
}: SocialAccountsDialogProps) {
  const handleToggle = async (acc: ConnectedSocialAccount) => {
    try {
      await onToggle(acc.platform);
      toast.success(
        acc.connected
          ? `Disconnected ${acc.platform === 'youtube' ? 'YouTube' : 'Facebook Reels'}.`
          : `Connected ${acc.platform === 'youtube' ? 'YouTube' : 'Facebook Reels'} (preview mode).`,
      );
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to update connection.');
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Connected destinations"
      description="Manage the YouTube channel and Facebook Page linked to your studio."
      maxWidthClass="max-w-lg"
    >
      <div className="space-y-4">
        <div className="divide-y divide-hairline rounded-xl border border-hairline bg-surface">
          {accounts.map((acc) => {
            const isYt = acc.platform === 'youtube';
            return (
              <div
                key={acc.platform}
                className="flex items-center justify-between gap-4 p-4"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {isYt ? <YouTubeIcon className="h-7 w-7" /> : <FacebookReelsIcon className="h-7 w-7" />}
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-ink">
                      {isYt ? 'YouTube' : 'Facebook Reels'}
                    </p>
                    <p className="truncate text-xs text-ink-muted">
                      {acc.connected ? `${acc.displayName} · ${acc.handle}` : 'Not connected'}
                    </p>
                  </div>
                </div>
                <Button
                  variant={acc.connected ? 'outline' : 'primary'}
                  size="sm"
                  disabled={busy}
                  onClick={() => handleToggle(acc)}
                >
                  {acc.connected ? 'Disconnect' : 'Connect'}
                </Button>
              </div>
            );
          })}
        </div>

        <p className="text-xs text-ink-muted leading-relaxed">
          Preview connections are active locally so you can test uploading, scheduling, and retry flows right away. Live OAuth publishing connects automatically once YouTube Data API and Meta Graph API endpoints are enabled on your backend.
        </p>

        <div className="flex justify-end pt-1">
          <Button variant="outline" onClick={onClose}>
            Done
          </Button>
        </div>
      </div>
    </Dialog>
  );
}

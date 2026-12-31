import { Bell, Menu } from 'lucide-react';
import { useMemo } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useMovieStore } from '../../stores/movieStore';
import { formatRelativeTime } from '../../utils/format';
import { BrandMark } from '../common/BrandMark';
import { Button } from '../common/Button';
import { Dropdown } from '../common/Dropdown';
import { Breadcrumbs, type BreadcrumbItem } from './Breadcrumbs';
import { ThemeToggle } from './ThemeToggle';
import { UserMenu } from './UserMenu';

function useHeaderBreadcrumbs(): BreadcrumbItem[] {
  const { pathname } = useLocation();

  return useMemo(() => {
    const parts = pathname.split('/').filter(Boolean);
    if (parts.length === 0 || (parts.length === 1 && parts[0] === 'dashboard')) {
      return [{ label: 'Dashboard' }];
    }
    if (parts[0] === 'movies' && parts[1] === 'create') {
      return [{ label: 'Movies', to: '/movies' }, { label: 'Create Movie' }];
    }
    if (parts[0] === 'movies' && parts[1] && parts[2] === 'storyboard') {
      return [
        { label: 'Movies', to: '/movies' },
        { label: 'Project', to: `/movies/${parts[1]}` },
        { label: 'Storyboard' },
      ];
    }
    if (parts[0] === 'movies' && parts[1] && parts[2] === 'editor') {
      return [
        { label: 'Movies', to: '/movies' },
        { label: 'Project', to: `/movies/${parts[1]}` },
        { label: 'Editor' },
      ];
    }
    if (parts[0] === 'movies' && parts[1]) {
      return [{ label: 'Movies', to: '/movies' }, { label: 'Project Details' }];
    }

    const titles: Record<string, string> = {
      movies: 'My Movies',
      storyboards: 'Storyboards',
      uploads: 'Video Uploads',
      media: 'Media Library',
      templates: 'Templates',
      usage: 'Usage & Credits',
      settings: 'Settings',
      help: 'Help & Support',
    };
    return [{ label: titles[parts[0]] || 'Studio' }];
  }, [pathname]);
}

export function Header() {
  const setMobileDrawerOpen = useMovieStore((state) => state.setMobileDrawerOpen);
  const notifications = useMovieStore((state) => state.notifications);
  const markNotificationRead = useMovieStore((state) => state.markNotificationRead);
  const markAllNotificationsRead = useMovieStore((state) => state.markAllNotificationsRead);
  const breadcrumbs = useHeaderBreadcrumbs();
  const navigate = useNavigate();

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <header className="sticky top-0 z-30 flex h-14 lg:h-16 items-center justify-between gap-4 border-b border-hairline bg-surface/95 backdrop-blur-md px-4 lg:px-8 shrink-0">
      {/* Left zone: mobile menu + compact logo OR desktop breadcrumbs */}
      <div className="flex items-center gap-3 min-w-0">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setMobileDrawerOpen(true)}
          aria-label="Open navigation menu"
          className="lg:hidden -ml-1.5 text-ink"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </Button>

        <Link to="/dashboard" className="lg:hidden shrink-0">
          <BrandMark />
        </Link>

        <Breadcrumbs items={breadcrumbs} className="hidden lg:flex" />
      </div>

      {/* Right zone: notifications, theme toggle, user menu */}
      <div className="flex items-center gap-1.5 shrink-0">
        <Dropdown
          align="right"
          menuClassName="w-[320px] max-w-[90vw] p-0 overflow-hidden"
          trigger={({ toggle, open }) => (
            <Button
              variant="ghost"
              size="icon"
              onClick={toggle}
              aria-label="Notifications"
              aria-expanded={open}
              className="relative text-ink-muted hover:text-ink"
            >
              <Bell className="h-[18px] w-[18px]" aria-hidden="true" />
              {unreadCount > 0 && (
                <span
                  aria-label={`${unreadCount} unread notifications`}
                  className="absolute right-2 top-2 h-2 w-2 rounded-full bg-accent"
                />
              )}
            </Button>
          )}
        >
          {({ close }) => (
            <div>
              <div className="flex items-center justify-between border-b border-hairline px-4 py-3">
                <span className="text-sm font-semibold text-ink">Notifications</span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="text-xs font-medium text-accent hover:underline cursor-pointer"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-[320px] overflow-y-auto studio-scroll divide-y divide-hairline">
                {notifications.length === 0 ? (
                  <p className="px-4 py-8 text-center text-sm text-ink-muted">
                    No notifications yet.
                  </p>
                ) : (
                  notifications.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        markNotificationRead(item.id);
                        close();
                        if (item.movieId) navigate(`/movies/${item.movieId}`);
                      }}
                      className="flex w-full flex-col items-start gap-1 px-4 py-3 text-left transition-colors hover:bg-surface-secondary cursor-pointer"
                    >
                      <div className="flex w-full items-center justify-between gap-2">
                        <span className="text-sm font-medium text-ink">{item.title}</span>
                        <span className="text-[11px] text-ink-muted tabular-nums whitespace-nowrap">
                          {formatRelativeTime(item.createdAt)}
                        </span>
                      </div>
                      <p className="text-xs text-ink-muted leading-relaxed">{item.message}</p>
                      {!item.read && (
                        <span className="text-[11px] font-medium text-accent">Unread</span>
                      )}
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </Dropdown>

        <ThemeToggle />

        <div className="lg:hidden">
          <UserMenu compact align="right" />
        </div>
        <div className="hidden lg:block pl-1">
          <UserMenu align="right" compact />
        </div>
      </div>
    </header>
  );
}

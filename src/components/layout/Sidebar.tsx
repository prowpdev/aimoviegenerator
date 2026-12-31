import {
  CreditCard,
  Film,
  FolderOpen,
  HelpCircle,
  LayoutDashboard,
  LayoutGrid,
  LayoutTemplate,
  PanelLeftClose,
  PanelLeftOpen,
  PlusSquare,
  Settings,
  Upload,
  X,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useMovieStore } from '../../stores/movieStore';
import { cn } from '../../utils/cn';
import { BrandMark } from '../common/BrandMark';
import { Button } from '../common/Button';
import { UserMenu } from './UserMenu';

export const STUDIO_NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', Icon: LayoutDashboard, end: true },
  { to: '/movies/create', label: 'Create Movie', Icon: PlusSquare, end: true },
  { to: '/movies', label: 'My Movies', Icon: Film, end: true },
  { to: '/storyboards', label: 'Storyboards', Icon: LayoutGrid, end: true },
  { to: '/uploads', label: 'Uploads', Icon: Upload, end: true },
  { to: '/media', label: 'Media Library', Icon: FolderOpen, end: true },
  { to: '/templates', label: 'Templates', Icon: LayoutTemplate, end: true },
  { to: '/usage', label: 'Usage & Credits', Icon: CreditCard, end: true },
  { to: '/settings', label: 'Settings', Icon: Settings, end: true },
  { to: '/help', label: 'Help & Support', Icon: HelpCircle, end: true },
];

export function Sidebar() {
  const collapsed = useMovieStore((state) => state.sidebarCollapsed);
  const toggleSidebar = useMovieStore((state) => state.toggleSidebar);

  return (
    <aside
      aria-label="Studio navigation"
      className={cn(
        'hidden lg:flex flex-col shrink-0 border-r border-hairline bg-surface transition-[width] duration-200 sticky top-0 h-screen',
        collapsed ? 'w-[72px]' : 'w-[248px]',
      )}
    >
      <div
        className={cn(
          'flex h-16 items-center border-b border-hairline px-4 shrink-0',
          collapsed ? 'justify-center' : 'justify-between',
        )}
      >
        <NavLink to="/dashboard" aria-label="AI Movie Studio home">
          <BrandMark compact={collapsed} />
        </NavLink>
        {!collapsed && (
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleSidebar}
            aria-label="Collapse sidebar"
            className="h-8 w-8 text-ink-muted"
          >
            <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
          </Button>
        )}
      </div>

      {collapsed && (
        <div className="flex justify-center pt-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleSidebar}
            aria-label="Expand sidebar"
            className="h-8 w-8 text-ink-muted"
          >
            <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      )}

      <nav className="flex-1 overflow-y-auto studio-scroll px-3 py-4 space-y-1">
        {STUDIO_NAV_ITEMS.map(({ to, label, Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            title={collapsed ? label : undefined}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150 min-h-[40px] whitespace-nowrap',
                collapsed && 'justify-center px-0',
                isActive
                  ? 'bg-accent-soft text-accent'
                  : 'text-ink-muted hover:bg-surface-secondary hover:text-ink',
              )
            }
          >
            <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
            {!collapsed && <span className="truncate">{label}</span>}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-hairline p-3 shrink-0">
        <UserMenu
          compact={collapsed}
          align="left"
          triggerClassName={cn('w-full', collapsed && 'justify-center')}
        />
      </div>
    </aside>
  );
}

export function MobileDrawer() {
  const open = useMovieStore((state) => state.mobileDrawerOpen);
  const setOpen = useMovieStore((state) => state.setMobileDrawerOpen);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
      <button
        type="button"
        aria-label="Close navigation menu"
        onClick={() => setOpen(false)}
        className="absolute inset-0 bg-black/50 backdrop-blur-[2px]"
      />
      <aside className="relative z-10 flex h-full w-[276px] max-w-[85vw] flex-col border-r border-hairline bg-surface shadow-xl">
        <div className="flex h-14 items-center justify-between border-b border-hairline px-4">
          <NavLink to="/dashboard" onClick={() => setOpen(false)}>
            <BrandMark />
          </NavLink>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </Button>
        </div>

        <nav className="flex-1 overflow-y-auto studio-scroll px-3 py-4 space-y-1">
          {STUDIO_NAV_ITEMS.map(({ to, label, Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium min-h-[44px] transition-colors duration-150',
                  isActive
                    ? 'bg-accent-soft text-accent'
                    : 'text-ink-muted hover:bg-surface-secondary hover:text-ink',
                )
              }
            >
              <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-hairline p-3">
          <UserMenu align="left" triggerClassName="w-full" />
        </div>
      </aside>
    </div>
  );
}

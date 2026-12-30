import { Film, FolderOpen, LayoutDashboard, PlusSquare } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { cn } from '../../utils/cn';

const MOBILE_ITEMS = [
  { to: '/dashboard', label: 'Home', Icon: LayoutDashboard },
  { to: '/movies', label: 'Movies', Icon: Film },
  { to: '/movies/create', label: 'Create', Icon: PlusSquare },
  { to: '/media', label: 'Media', Icon: FolderOpen },
];

export function MobileNavigation() {
  return (
    <nav
      aria-label="Primary mobile navigation"
      className="fixed inset-x-0 bottom-0 z-30 flex h-14 items-center justify-around border-t border-hairline bg-surface/95 backdrop-blur-md lg:hidden"
    >
      {MOBILE_ITEMS.map(({ to, label, Icon }) => (
        <NavLink
          key={to}
          to={to}
          end
          className={({ isActive }) =>
            cn(
              'flex flex-col items-center justify-center gap-0.5 px-3 min-w-[64px] min-h-[44px] text-[11px] font-medium transition-colors',
              isActive ? 'text-accent' : 'text-ink-muted',
            )
          }
        >
          <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
          <span className="whitespace-nowrap">{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}

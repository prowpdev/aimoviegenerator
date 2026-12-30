import { CreditCard, LogOut, Settings, User as UserIcon } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useAuthStore } from '../../stores/authStore';
import { cn } from '../../utils/cn';
import { getInitials } from '../../utils/format';
import { Dropdown, DropdownItem } from '../common/Dropdown';

interface UserMenuProps {
  compact?: boolean;
  align?: 'left' | 'right';
  triggerClassName?: string;
}

export function UserMenu({ compact = false, align = 'right', triggerClassName }: UserMenuProps) {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();
  const [imgFailed, setImgFailed] = useState(false);

  if (!user) return null;

  const handleLogout = () => {
    logout();
    toast.success('Signed out of AI Movie Studio.');
    navigate('/login', { replace: true });
  };

  return (
    <Dropdown
      align={align}
      menuClassName="min-w-[230px]"
      trigger={({ toggle, open }) => (
        <button
          type="button"
          onClick={toggle}
          aria-expanded={open}
          aria-label="Open profile menu"
          className={cn(
            'flex items-center gap-2.5 rounded-lg p-1.5 text-left transition-colors duration-150 hover:bg-surface-secondary cursor-pointer max-w-full min-h-[40px]',
            triggerClassName,
          )}
        >
          {imgFailed || !user.avatarUrl ? (
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent-soft text-xs font-semibold text-accent shrink-0">
              {getInitials(user.name)}
            </span>
          ) : (
            <img
              src={user.avatarUrl}
              alt={user.name}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-8 w-8 rounded-full object-cover shrink-0 border border-hairline"
            />
          )}
          {!compact && (
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-medium text-ink leading-tight">
                {user.name}
              </div>
              <div className="truncate text-xs text-ink-muted leading-tight mt-0.5">
                {user.plan} plan
              </div>
            </div>
          )}
        </button>
      )}
    >
      {({ close }) => (
        <div>
          <div className="px-3 py-2 border-b border-hairline mb-1">
            <p className="truncate text-sm font-medium text-ink">{user.name}</p>
            <p className="truncate text-xs text-ink-muted">{user.email}</p>
          </div>
          <DropdownItem
            onClick={() => {
              close();
              navigate('/settings');
            }}
          >
            <UserIcon className="h-4 w-4 text-ink-muted shrink-0" aria-hidden="true" />
            <span>Profile & Account</span>
          </DropdownItem>
          <DropdownItem
            onClick={() => {
              close();
              navigate('/usage');
            }}
          >
            <CreditCard className="h-4 w-4 text-ink-muted shrink-0" aria-hidden="true" />
            <span>Usage & Credits</span>
          </DropdownItem>
          <DropdownItem
            onClick={() => {
              close();
              navigate('/settings?tab=appearance');
            }}
          >
            <Settings className="h-4 w-4 text-ink-muted shrink-0" aria-hidden="true" />
            <span>Settings</span>
          </DropdownItem>
          <div className="my-1 border-t border-hairline" />
          <DropdownItem
            danger
            onClick={() => {
              close();
              handleLogout();
            }}
          >
            <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Sign out</span>
          </DropdownItem>
        </div>
      )}
    </Dropdown>
  );
}

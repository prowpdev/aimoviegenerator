import { Check, Monitor, Moon, Sun } from 'lucide-react';
import { useThemeStore } from '../../stores/themeStore';
import type { ThemeMode } from '../../types';
import { cn } from '../../utils/cn';
import { Button } from '../common/Button';
import { Dropdown, DropdownItem } from '../common/Dropdown';

const OPTIONS: Array<{ mode: ThemeMode; label: string; Icon: typeof Sun }> = [
  { mode: 'light', label: 'Light', Icon: Sun },
  { mode: 'dark', label: 'Dark', Icon: Moon },
  { mode: 'system', label: 'System', Icon: Monitor },
];

export function ThemeToggle() {
  const theme = useThemeStore((state) => state.theme);
  const resolvedTheme = useThemeStore((state) => state.resolvedTheme);
  const setTheme = useThemeStore((state) => state.setTheme);

  const ActiveIcon = resolvedTheme === 'dark' ? Moon : Sun;

  return (
    <Dropdown
      align="right"
      menuClassName="min-w-[148px]"
      trigger={({ toggle, open }) => (
        <Button
          variant="ghost"
          size="icon"
          onClick={toggle}
          aria-label="Toggle color theme"
          aria-expanded={open}
          className="text-ink-muted hover:text-ink"
        >
          <ActiveIcon className="h-[18px] w-[18px]" aria-hidden="true" />
        </Button>
      )}
    >
      {({ close }) => (
        <div className="space-y-0.5">
          {OPTIONS.map(({ mode, label, Icon }) => {
            const active = theme === mode;
            return (
              <DropdownItem
                key={mode}
                onClick={() => {
                  setTheme(mode);
                  close();
                }}
                className={cn(active && 'text-accent font-medium')}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="flex-1">{label}</span>
                {active && <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
              </DropdownItem>
            );
          })}
        </div>
      )}
    </Dropdown>
  );
}

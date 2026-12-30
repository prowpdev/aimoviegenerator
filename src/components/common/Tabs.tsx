import { cn } from '../../utils/cn';

export interface TabItem<T extends string> {
  id: T;
  label: string;
  count?: number;
}

interface TabsProps<T extends string> {
  items: Array<TabItem<T>>;
  activeId: T;
  onChange: (id: T) => void;
  variant?: 'underline' | 'segmented';
  className?: string;
}

export function Tabs<T extends string>({
  items,
  activeId,
  onChange,
  variant = 'underline',
  className,
}: TabsProps<T>) {
  if (variant === 'segmented') {
    return (
      <div
        role="tablist"
        className={cn(
          'inline-flex items-center gap-1 rounded-lg bg-surface-secondary p-1 overflow-x-auto max-w-full studio-scroll',
          className,
        )}
      >
        {items.map((item) => {
          const active = item.id === activeId;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChange(item.id)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer min-h-[34px]',
                active
                  ? 'bg-surface text-ink shadow-xs'
                  : 'text-ink-muted hover:text-ink',
              )}
            >
              <span>{item.label}</span>
              {typeof item.count === 'number' && (
                <span className="tabular-nums text-[11px] opacity-70">{item.count}</span>
              )}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      role="tablist"
      className={cn(
        'flex items-center gap-6 border-b border-hairline overflow-x-auto studio-scroll',
        className,
      )}
    >
      {items.map((item) => {
        const active = item.id === activeId;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.id)}
            className={cn(
              'relative inline-flex items-center gap-1.5 pb-3 pt-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer min-h-[40px]',
              active ? 'text-ink' : 'text-ink-muted hover:text-ink',
            )}
          >
            <span>{item.label}</span>
            {typeof item.count === 'number' && (
              <span className="tabular-nums text-xs text-ink-muted">{item.count}</span>
            )}
            {active && (
              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-accent"
              />
            )}
          </button>
        );
      })}
    </div>
  );
}

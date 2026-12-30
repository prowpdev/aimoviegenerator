import { useEffect, type ReactNode } from 'react';
import { useThemeStore } from '../../stores/themeStore';

function applyThemeToRoot(resolved: 'light' | 'dark') {
  const root = document.documentElement;
  if (resolved === 'dark') {
    root.classList.add('dark');
    root.style.colorScheme = 'dark';
  } else {
    root.classList.remove('dark');
    root.style.colorScheme = 'light';
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const theme = useThemeStore((state) => state.theme);
  const setResolvedTheme = useThemeStore((state) => state.setResolvedTheme);

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');

    const sync = () => {
      const resolved: 'light' | 'dark' =
        theme === 'system' ? (media.matches ? 'dark' : 'light') : theme;
      applyThemeToRoot(resolved);
      setResolvedTheme(resolved);
    };

    sync();

    if (theme === 'system') {
      media.addEventListener('change', sync);
      return () => media.removeEventListener('change', sync);
    }
    return undefined;
  }, [theme, setResolvedTheme]);

  return <>{children}</>;
}

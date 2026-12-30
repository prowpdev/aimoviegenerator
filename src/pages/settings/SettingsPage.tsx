import { Check, Monitor, Moon, Sun } from 'lucide-react';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '../../components/common/Button';
import { Field, Input, Select } from '../../components/common/FormControls';
import { Tabs } from '../../components/common/Tabs';
import { API_BASE_URL, USE_MOCK_API } from '../../services/api';
import { useAuthStore } from '../../stores/authStore';
import { useThemeStore } from '../../stores/themeStore';
import type { ThemeMode } from '../../types';
import { cn } from '../../utils/cn';

type SettingsTab =
  | 'profile'
  | 'account'
  | 'appearance'
  | 'notifications'
  | 'security'
  | 'api';

const THEME_CHOICES: Array<{
  mode: ThemeMode;
  label: string;
  description: string;
  Icon: typeof Sun;
}> = [
  { mode: 'light', label: 'Light', description: 'Bright neutral canvas for daytime work', Icon: Sun },
  { mode: 'dark', label: 'Dark', description: 'Deep charcoal workspace for viewing footage', Icon: Moon },
  { mode: 'system', label: 'System', description: 'Automatically match your device preference', Icon: Monitor },
];

export function SettingsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = (searchParams.get('tab') as SettingsTab | null) || 'profile';
  const [tab, setTab] = useState<SettingsTab>(initialTab);

  const user = useAuthStore((s) => s.user);
  const updateUser = useAuthStore((s) => s.updateUser);
  const theme = useThemeStore((s) => s.theme);
  const setTheme = useThemeStore((s) => s.setTheme);

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [defaultLang, setDefaultLang] = useState('English');
  const [defaultQuality, setDefaultQuality] = useState('High');

  const [notifyComplete, setNotifyComplete] = useState(true);
  const [notifyFailures, setNotifyFailures] = useState(true);
  const [notifyDigest, setNotifyDigest] = useState(false);

  const handleTabChange = (next: SettingsTab) => {
    setTab(next);
    const params = new URLSearchParams(searchParams);
    params.set('tab', next);
    setSearchParams(params, { replace: true });
  };

  const saveProfile = () => {
    if (!name.trim()) {
      toast.error('Display name cannot be empty.');
      return;
    }
    updateUser({ name: name.trim(), email: email.trim() || user?.email });
    toast.success('Profile preferences saved.');
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div className="space-y-1">
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ink">
          Settings
        </h1>
        <p className="text-sm text-ink-muted">
          Manage your profile, workspace defaults, theme preference, and connection settings.
        </p>
      </div>

      <Tabs<SettingsTab>
        activeId={tab}
        onChange={handleTabChange}
        items={[
          { id: 'profile', label: 'Profile' },
          { id: 'account', label: 'Account' },
          { id: 'appearance', label: 'Appearance' },
          { id: 'notifications', label: 'Notifications' },
          { id: 'security', label: 'Security' },
          { id: 'api', label: 'API preferences' },
        ]}
      />

      <div className="rounded-xl border border-hairline bg-surface p-5 sm:p-7">
        {tab === 'profile' && (
          <div className="space-y-5 max-w-lg">
            <h2 className="font-display text-base font-semibold text-ink">Profile details</h2>
            <Field label="Full name" htmlFor="set-name">
              <Input id="set-name" value={name} onChange={(e) => setName(e.target.value)} />
            </Field>
            <Field label="Email address" htmlFor="set-email">
              <Input
                id="set-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </Field>
            <Button onClick={saveProfile}>Save profile</Button>
          </div>
        )}

        {tab === 'account' && (
          <div className="space-y-5 max-w-lg">
            <h2 className="font-display text-base font-semibold text-ink">Production defaults</h2>
            <Field label="Default movie language" htmlFor="set-lang">
              <Select
                id="set-lang"
                value={defaultLang}
                onChange={(e) => setDefaultLang(e.target.value)}
              >
                <option>English</option>
                <option>Filipino</option>
                <option>Taglish</option>
                <option>Japanese</option>
                <option>Spanish</option>
              </Select>
            </Field>
            <Field label="Default export quality" htmlFor="set-qual">
              <Select
                id="set-qual"
                value={defaultQuality}
                onChange={(e) => setDefaultQuality(e.target.value)}
              >
                <option>Standard</option>
                <option>High</option>
                <option>Ultra</option>
              </Select>
            </Field>
            <Button onClick={() => toast.success('Account defaults updated.')}>
              Save defaults
            </Button>
          </div>
        )}

        {tab === 'appearance' && (
          <div className="space-y-5">
            <div>
              <h2 className="font-display text-base font-semibold text-ink">Theme preference</h2>
              <p className="mt-1 text-sm text-ink-muted">
                Choose how AI Movie Studio looks across your devices. Your preference is saved automatically.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {THEME_CHOICES.map(({ mode, label, description, Icon }) => {
                const active = theme === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setTheme(mode);
                      toast.success(`Theme switched to ${label}.`);
                    }}
                    className={cn(
                      'flex flex-col items-start gap-2 rounded-xl border p-4 text-left transition-colors cursor-pointer',
                      active
                        ? 'border-accent bg-accent-soft/60'
                        : 'border-hairline bg-surface hover:border-ink-muted/50',
                    )}
                  >
                    <div className="flex w-full items-center justify-between">
                      <Icon
                        className={cn('h-5 w-5', active ? 'text-accent' : 'text-ink-muted')}
                        aria-hidden="true"
                      />
                      {active && <Check className="h-4 w-4 text-accent" aria-hidden="true" />}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-ink">{label}</p>
                      <p className="mt-0.5 text-xs text-ink-muted leading-relaxed">
                        {description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'notifications' && (
          <div className="space-y-5 max-w-lg">
            <h2 className="font-display text-base font-semibold text-ink">
              Notification preferences
            </h2>
            <div className="divide-y divide-hairline">
              {[
                {
                  label: 'Render completed alerts',
                  description: 'Notify when a movie finishes encoding and is ready to watch.',
                  checked: notifyComplete,
                  onChange: setNotifyComplete,
                },
                {
                  label: 'Failed scene warnings',
                  description: 'Alert immediately if any scene synthesis requires a retry.',
                  checked: notifyFailures,
                  onChange: setNotifyFailures,
                },
                {
                  label: 'Weekly studio summary',
                  description: 'Digest of completed movies and credit usage.',
                  checked: notifyDigest,
                  onChange: setNotifyDigest,
                },
              ].map((item) => (
                <label
                  key={item.label}
                  className="flex items-start justify-between gap-4 py-4 cursor-pointer"
                >
                  <div>
                    <p className="text-sm font-medium text-ink">{item.label}</p>
                    <p className="text-xs text-ink-muted mt-0.5">{item.description}</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={item.checked}
                    onChange={(e) => item.onChange(e.target.checked)}
                    className="mt-1 h-4 w-4 rounded border-hairline accent-accent shrink-0"
                  />
                </label>
              ))}
            </div>
            <Button onClick={() => toast.success('Notification settings saved.')}>
              Save preferences
            </Button>
          </div>
        )}

        {tab === 'security' && (
          <div className="space-y-5 max-w-lg">
            <h2 className="font-display text-base font-semibold text-ink">Security & sessions</h2>
            <p className="text-sm text-ink-muted leading-relaxed">
              Authentication tokens are handled via Axios interceptors. Sensitive credentials and passwords are never stored in browser storage.
            </p>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <Button
                variant="outline"
                onClick={() => toast.success('Password reset instructions queued.')}
              >
                Send password reset email
              </Button>
            </div>
          </div>
        )}

        {tab === 'api' && (
          <div className="space-y-5 max-w-xl">
            <h2 className="font-display text-base font-semibold text-ink">
              Backend API configuration
            </h2>
            <p className="text-sm text-ink-muted leading-relaxed">
              Environment endpoints are configured externally through your deployment variables. API keys remain strictly on the server side.
            </p>
            <dl className="divide-y divide-hairline text-sm">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 py-3">
                <dt className="text-ink-muted">Configured base URL</dt>
                <dd className="font-mono text-xs text-ink break-all">{API_BASE_URL}</dd>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 py-3">
                <dt className="text-ink-muted">Service mode</dt>
                <dd className="font-medium text-ink">
                  {USE_MOCK_API
                    ? 'Development mock service (active)'
                    : 'Live Axios backend integration'}
                </dd>
              </div>
            </dl>
          </div>
        )}
      </div>
    </div>
  );
}

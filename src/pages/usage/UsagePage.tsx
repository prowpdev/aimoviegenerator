import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { toast } from 'sonner';
import { Button } from '../../components/common/Button';
import { MovieProgress } from '../../components/movie/MovieProgress';
import { useMoviesQuery } from '../../hooks/useMovies';
import { TRANSACTION_HISTORY, USAGE_SERIES } from '../../services/mockData';
import { useAuthStore } from '../../stores/authStore';
import { formatNumber, formatShortDate } from '../../utils/format';

export function UsagePage() {
  const user = useAuthStore((s) => s.user);
  const { data: movies } = useMoviesQuery();

  const available = user?.creditsAvailable ?? 0;
  const used = user?.creditsUsed ?? 0;
  const monthly = user?.monthlyCredits ?? 1000;
  const usedPercent = monthly > 0 ? Math.min(100, (used / monthly) * 100) : 0;

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ink">
            Usage & Credits
          </h1>
          <p className="text-sm text-ink-muted">
            Preview usage ledger. Connect your billing API to display live invoice data.
          </p>
        </div>
        <Button
          onClick={() =>
            toast.info('Plan upgrades will connect to your billing portal once enabled.')
          }
          className="w-full sm:w-auto"
        >
          Upgrade plan
        </Button>
      </div>

      {/* Credit KPI summary */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-hairline bg-surface p-5">
          <p className="text-xs font-medium text-ink-muted">Available Credits</p>
          <p className="mt-2 font-display text-3xl font-bold tabular-nums text-accent">
            {formatNumber(available)}
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            Of {formatNumber(monthly)} monthly allowance
          </p>
        </div>

        <div className="rounded-xl border border-hairline bg-surface p-5">
          <p className="text-xs font-medium text-ink-muted">Used Credits</p>
          <p className="mt-2 font-display text-3xl font-bold tabular-nums text-ink">
            {formatNumber(used)}
          </p>
          <MovieProgress progress={usedPercent} label="Cycle usage" className="mt-3" />
        </div>

        <div className="rounded-xl border border-hairline bg-surface p-5 flex flex-col justify-between">
          <div>
            <p className="text-xs font-medium text-ink-muted">Subscription Plan</p>
            <p className="mt-2 font-display text-2xl font-bold text-ink">
              {user?.plan || 'Starter'}
            </p>
          </div>
          <p className="mt-2 text-xs text-ink-muted">
            Demo workspace allowance (billing not connected)
          </p>
        </div>
      </section>

      {/* Usage chart */}
      <section className="rounded-xl border border-hairline bg-surface p-5 sm:p-6 space-y-4">
        <div>
          <h2 className="font-display text-base font-semibold text-ink">
            Credit consumption trend
          </h2>
          <p className="text-xs text-ink-muted">Sample daily credit activity for layout preview</p>
        </div>

        <div className="h-[260px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={USAGE_SERIES} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-default)" vertical={false} />
              <XAxis
                dataKey="date"
                stroke="var(--text-secondary)"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="var(--text-secondary)"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                cursor={{ fill: 'var(--bg-surface-secondary)' }}
                contentStyle={{
                  backgroundColor: 'var(--bg-surface)',
                  border: '1px solid var(--border-default)',
                  borderRadius: '8px',
                  color: 'var(--text-primary)',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="credits" name="Credits" fill="var(--accent)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Generation history + Transaction history */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-hairline bg-surface overflow-hidden">
          <div className="border-b border-hairline px-5 py-4">
            <h2 className="font-display text-base font-semibold text-ink">Generation history</h2>
          </div>
          <div className="divide-y divide-hairline">
            {(movies || []).slice(0, 5).map((movie) => (
              <div key={movie.id} className="flex items-center justify-between gap-4 px-5 py-3.5 text-sm">
                <div className="min-w-0">
                  <p className="truncate font-medium text-ink">{movie.title}</p>
                  <p className="text-xs text-ink-muted">
                    {movie.duration} · {movie.quality} · {formatShortDate(movie.createdAt)}
                  </p>
                </div>
                <span className="font-mono text-xs tabular-nums text-ink-muted shrink-0">
                  {movie.estimatedCredits} credits
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-hairline bg-surface overflow-hidden">
          <div className="border-b border-hairline px-5 py-4">
            <h2 className="font-display text-base font-semibold text-ink">
              Transaction history (sample)
            </h2>
          </div>
          <div className="divide-y divide-hairline">
            {TRANSACTION_HISTORY.map((tx) => (
              <div key={tx.id} className="flex items-center justify-between gap-4 px-5 py-3.5 text-sm">
                <div className="min-w-0">
                  <p className="truncate font-medium text-ink">{tx.description}</p>
                  <p className="text-xs text-ink-muted">
                    {formatShortDate(tx.date)} · {tx.status}
                  </p>
                </div>
                <span
                  className={`font-mono text-xs font-medium tabular-nums shrink-0 ${
                    tx.creditsDelta > 0 ? 'text-success' : 'text-ink'
                  }`}
                >
                  {tx.creditsDelta > 0 ? `+${tx.creditsDelta}` : tx.creditsDelta}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

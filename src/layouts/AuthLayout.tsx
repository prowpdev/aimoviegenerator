import { Link, Outlet } from 'react-router-dom';
import { BrandMark } from '../components/common/BrandMark';
import { ThemeToggle } from '../components/layout/ThemeToggle';
import { STUDIO_ASSETS } from '../utils/assets';

export function AuthLayout() {
  return (
    <div className="min-h-screen bg-canvas text-ink grid lg:grid-cols-2">
      {/* Form column */}
      <div className="flex flex-col px-5 py-6 sm:px-10 lg:px-14">
        <div className="flex items-center justify-between">
          <Link to="/login" aria-label="AI Movie Studio">
            <BrandMark />
          </Link>
          <ThemeToggle />
        </div>

        <main className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-[420px]">
            <Outlet />
          </div>
        </main>

        <footer className="text-xs text-ink-muted">
          AI Movie Studio · Story-to-cinema workspace
        </footer>
      </div>

      {/* Editorial cinematic preview column (desktop) */}
      <div className="relative hidden lg:flex flex-col justify-end overflow-hidden bg-zinc-950 p-12 text-white">
        <img
          src={STUDIO_ASSETS.lighthouse}
          alt="Cinematic still of a stone lighthouse at blue hour"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover opacity-85"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/15"
        />
        <div className="relative z-10 max-w-md space-y-3">
          <p className="text-xs font-medium tracking-wide text-white/75">
            The Last Lighthouse · 2K Master Export
          </p>
          <h2 className="font-display text-3xl font-semibold leading-tight text-white">
            Write the story. Let the studio assemble every scene.
          </h2>
          <p className="text-sm leading-relaxed text-white/80">
            Screenplay, character profiles, storyboard framing, voice casting, and final timeline editing in one quiet workspace.
          </p>
        </div>
      </div>
    </div>
  );
}

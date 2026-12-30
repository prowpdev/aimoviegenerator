import { Eye, Film, LayoutGrid, MoreHorizontal, Play, Trash2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import type { MovieProject } from '../../types';
import { cn } from '../../utils/cn';
import { formatShortDate } from '../../utils/format';
import { Button } from '../common/Button';
import { Dropdown, DropdownItem } from '../common/Dropdown';
import { MovieProgress } from './MovieProgress';
import { MovieStatusBadge } from './MovieStatusBadge';
import { MovieThumbnail } from './MovieThumbnail';

interface MovieCardProps {
  movie: MovieProject;
  onDelete?: (movie: MovieProject) => void;
  variant?: 'grid' | 'list';
}

export function MovieCard({ movie, onDelete, variant = 'grid' }: MovieCardProps) {
  const navigate = useNavigate();
  const isActive = movie.status === 'generating' || movie.status === 'rendering' || movie.status === 'queued';

  const menu = (
    <Dropdown
      align="right"
      trigger={({ toggle, open }) => (
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Actions for ${movie.title}`}
          aria-expanded={open}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggle();
          }}
          className="h-8 w-8 text-ink-muted hover:text-ink"
        >
          <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
        </Button>
      )}
    >
      {({ close }) => (
        <div>
          <DropdownItem
            onClick={() => {
              close();
              navigate(`/movies/${movie.id}`);
            }}
          >
            <Eye className="h-4 w-4 text-ink-muted" aria-hidden="true" />
            <span>Open project</span>
          </DropdownItem>
          <DropdownItem
            onClick={() => {
              close();
              navigate(`/movies/${movie.id}/storyboard`);
            }}
          >
            <LayoutGrid className="h-4 w-4 text-ink-muted" aria-hidden="true" />
            <span>Storyboard</span>
          </DropdownItem>
          <DropdownItem
            onClick={() => {
              close();
              navigate(`/movies/${movie.id}/editor`);
            }}
          >
            <Film className="h-4 w-4 text-ink-muted" aria-hidden="true" />
            <span>Open editor</span>
          </DropdownItem>
          {onDelete && (
            <>
              <div className="my-1 border-t border-hairline" />
              <DropdownItem
                danger
                onClick={() => {
                  close();
                  onDelete(movie);
                }}
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                <span>Delete project</span>
              </DropdownItem>
            </>
          )}
        </div>
      )}
    </Dropdown>
  );

  if (variant === 'list') {
    return (
      <article className="group flex flex-col sm:flex-row sm:items-center gap-4 rounded-xl border border-hairline bg-surface p-3.5 transition-colors hover:border-ink-muted/40">
        <Link to={`/movies/${movie.id}`} className="w-full sm:w-40 shrink-0 overflow-hidden rounded-lg">
          <MovieThumbnail src={movie.thumbnailUrl} alt={movie.title} />
        </Link>
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex items-start justify-between gap-2">
            <Link
              to={`/movies/${movie.id}`}
              className="truncate font-display text-base font-semibold text-ink hover:text-accent transition-colors"
            >
              {movie.title}
            </Link>
            <div className="flex items-center gap-2 shrink-0">
              <MovieStatusBadge status={movie.status} />
              {menu}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-ink-muted">
            <span>{movie.genre}</span>
            <span aria-hidden="true">·</span>
            <span>{movie.duration}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{formatShortDate(movie.createdAt)}</span>
            <span aria-hidden="true">·</span>
            <span>{movie.aspectRatio.split(' ')[0]}</span>
          </div>
          {isActive ? (
            <MovieProgress progress={movie.progress} label={movie.currentStage} className="pt-1 max-w-md" />
          ) : (
            <p className="line-clamp-1 text-sm text-ink-muted">{movie.summary}</p>
          )}
        </div>
      </article>
    );
  }

  return (
    <article
      className={cn(
        'group flex flex-col overflow-hidden rounded-xl border border-hairline bg-surface transition-colors hover:border-ink-muted/40',
      )}
    >
      <Link to={`/movies/${movie.id}`} className="relative block">
        <MovieThumbnail
          src={movie.thumbnailUrl}
          alt={movie.title}
          overlay={
            movie.status === 'completed' ? (
              <div className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition-all duration-200 group-hover:bg-black/30 group-hover:opacity-100">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-zinc-900 shadow-md">
                  <Play className="h-4 w-4 ml-0.5 fill-current" aria-hidden="true" />
                </span>
              </div>
            ) : null
          }
        />
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <Link
            to={`/movies/${movie.id}`}
            className="line-clamp-1 font-display text-[15px] font-semibold text-ink hover:text-accent transition-colors"
          >
            {movie.title}
          </Link>
          <div className="-mr-1.5 -mt-1 shrink-0">{menu}</div>
        </div>

        <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-ink-muted">
          <span>{movie.genre}</span>
          <span aria-hidden="true">·</span>
          <span>{movie.duration}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{formatShortDate(movie.createdAt)}</span>
        </div>

        <div className="mt-auto pt-4">
          {isActive ? (
            <MovieProgress progress={movie.progress} label={movie.currentStage} />
          ) : (
            <div className="flex items-center justify-between gap-2">
              <MovieStatusBadge status={movie.status} />
              <span className="text-xs text-ink-muted tabular-nums">
                {movie.estimatedScenes} scenes
              </span>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

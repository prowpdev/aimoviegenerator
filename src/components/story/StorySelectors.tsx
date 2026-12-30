import { X } from 'lucide-react';
import type {
  AspectRatio,
  MovieDuration,
  MovieGenre,
  MovieLanguage,
  QualityTier,
  VisualStyle,
  VoiceOption,
} from '../../types';
import { cn } from '../../utils/cn';
import {
  ASPECT_RATIOS,
  EXAMPLE_STORY_PROMPTS,
  MOVIE_DURATIONS,
  MOVIE_GENRES,
  MOVIE_LANGUAGES,
  QUALITY_TIERS,
  VISUAL_STYLES,
  VOICE_OPTIONS,
} from '../../utils/options';
import { Button } from '../common/Button';
import { Field, Input, Textarea } from '../common/FormControls';

export const STORY_MAX_CHARS = 2500;
export const STORY_MIN_CHARS = 25;

interface StoryInputProps {
  title: string;
  summary: string;
  characterHints: string;
  summaryError?: string;
  onChange: (patch: { title?: string; summary?: string; characterHints?: string }) => void;
  onClear: () => void;
}

export function StoryInput({
  title,
  summary,
  characterHints,
  summaryError,
  onChange,
  onClear,
}: StoryInputProps) {
  return (
    <div className="space-y-6">
      <Field
        label="Story title (optional)"
        htmlFor="story-title"
        hint="Leave blank to let the studio generate a working title."
      >
        <Input
          id="story-title"
          value={title}
          onChange={(e) => onChange({ title: e.target.value })}
          placeholder="e.g., Signal from Point Barrow"
          maxLength={120}
        />
      </Field>

      <Field
        label="Story summary"
        htmlFor="story-summary"
        error={summaryError}
        hint="Include the setting, main conflict, and mood you want the movie to convey."
        rightSlot={
          <div className="flex items-center gap-3">
            <span
              className={cn(
                'font-mono text-xs tabular-nums',
                summary.length > STORY_MAX_CHARS ? 'text-danger' : 'text-ink-muted',
              )}
            >
              {summary.length}/{STORY_MAX_CHARS}
            </span>
            {(summary || title || characterHints) && (
              <Button variant="ghost" size="sm" onClick={onClear} className="h-7 px-2 text-xs">
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Clear</span>
              </Button>
            )}
          </div>
        }
      >
        <Textarea
          id="story-summary"
          rows={7}
          value={summary}
          onChange={(e) => onChange({ summary: e.target.value.slice(0, STORY_MAX_CHARS) })}
          placeholder="Describe your story idea from beginning to end. For example: During a quiet winter night, a coastal radio archivist receives a calm broadcast from thirty hours in the future..."
          className="text-[15px] min-h-[168px]"
        />
      </Field>

      <Field
        label="Character and plot hints (optional)"
        htmlFor="story-hints"
        hint="Names, relationships, or turning points you want kept intact."
      >
        <Input
          id="story-hints"
          value={characterHints}
          onChange={(e) => onChange({ characterHints: e.target.value })}
          placeholder="e.g., Elena (observant archivist); Marcus (harbor engineer)"
        />
      </Field>
    </div>
  );
}

export function StoryPromptExamples({
  onSelect,
}: {
  onSelect: (example: (typeof EXAMPLE_STORY_PROMPTS)[number]) => void;
}) {
  return (
    <div className="space-y-3">
      <p className="text-sm font-medium text-ink">Try an example story prompt</p>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {EXAMPLE_STORY_PROMPTS.map((example) => (
          <button
            key={example.title}
            type="button"
            onClick={() => onSelect(example)}
            className="flex flex-col items-start gap-1.5 rounded-xl border border-hairline bg-surface p-4 text-left transition-colors hover:border-accent/60 hover:bg-surface-secondary/50 cursor-pointer"
          >
            <div className="flex w-full items-center justify-between gap-2">
              <span className="font-display text-sm font-semibold text-ink">
                {example.title}
              </span>
              <span className="text-xs text-ink-muted shrink-0">{example.genre}</span>
            </div>
            <p className="line-clamp-2 text-xs leading-relaxed text-ink-muted">
              {example.summary}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
}

export function GenreSelector({
  value,
  onChange,
}: {
  value: MovieGenre;
  onChange: (genre: MovieGenre) => void;
}) {
  return (
    <div className="space-y-2.5">
      <label className="text-sm font-medium text-ink block">Genre</label>
      <div className="flex flex-wrap gap-2">
        {MOVIE_GENRES.map((genre) => {
          const active = value === genre;
          return (
            <button
              key={genre}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(genre)}
              className={cn(
                'min-h-[40px] sm:min-h-[36px] rounded-lg border px-3.5 py-1.5 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap',
                active
                  ? 'border-accent bg-accent-soft text-accent'
                  : 'border-hairline bg-surface text-ink-muted hover:text-ink hover:border-ink-muted/50',
              )}
            >
              {genre}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function StyleSelector({
  value,
  onChange,
}: {
  value: VisualStyle;
  onChange: (style: VisualStyle) => void;
}) {
  return (
    <div className="space-y-2.5">
      <label className="text-sm font-medium text-ink block">Visual style</label>
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {VISUAL_STYLES.map((style) => {
          const active = value === style.value;
          return (
            <button
              key={style.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(style.value)}
              className={cn(
                'flex flex-col items-start gap-1 rounded-xl border p-3.5 text-left transition-colors cursor-pointer',
                active
                  ? 'border-accent bg-accent-soft/60'
                  : 'border-hairline bg-surface hover:border-ink-muted/50',
              )}
            >
              <span className={cn('text-sm font-semibold', active ? 'text-accent' : 'text-ink')}>
                {style.value}
              </span>
              <span className="text-xs text-ink-muted leading-relaxed">{style.description}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function DurationSelector({
  value,
  onChange,
}: {
  value: MovieDuration;
  onChange: (duration: MovieDuration) => void;
}) {
  return (
    <div className="space-y-2.5">
      <label className="text-sm font-medium text-ink block">Duration</label>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
        {MOVIE_DURATIONS.map((item) => {
          const active = value === item.value;
          return (
            <button
              key={item.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(item.value)}
              className={cn(
                'flex flex-col items-start gap-0.5 rounded-xl border px-3.5 py-3 text-left transition-colors cursor-pointer',
                active
                  ? 'border-accent bg-accent-soft/60'
                  : 'border-hairline bg-surface hover:border-ink-muted/50',
              )}
            >
              <span className={cn('text-sm font-semibold tabular-nums', active ? 'text-accent' : 'text-ink')}>
                {item.value}
              </span>
              <span className="text-[11px] text-ink-muted">{item.note}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function AspectRatioSelector({
  value,
  onChange,
}: {
  value: AspectRatio;
  onChange: (ratio: AspectRatio) => void;
}) {
  return (
    <div className="space-y-2.5">
      <label className="text-sm font-medium text-ink block">Aspect ratio</label>
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {ASPECT_RATIOS.map((item) => {
          const active = value === item.value;
          return (
            <button
              key={item.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(item.value)}
              className={cn(
                'flex items-center gap-3 rounded-xl border p-3.5 text-left transition-colors cursor-pointer',
                active
                  ? 'border-accent bg-accent-soft/60'
                  : 'border-hairline bg-surface hover:border-ink-muted/50',
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  'flex items-center justify-center rounded border-2 shrink-0',
                  active ? 'border-accent' : 'border-ink-muted/50',
                  item.value.startsWith('16:9')
                    ? 'h-6 w-10'
                    : item.value.startsWith('9:16')
                      ? 'h-9 w-5'
                      : 'h-7 w-7',
                )}
              />
              <div className="min-w-0">
                <p className={cn('text-sm font-semibold', active ? 'text-accent' : 'text-ink')}>
                  {item.value}
                </p>
                <p className="text-xs text-ink-muted">{item.bestFor}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function LanguageSelector({
  value,
  onChange,
}: {
  value: MovieLanguage;
  onChange: (lang: MovieLanguage) => void;
}) {
  return (
    <div className="space-y-2.5">
      <label className="text-sm font-medium text-ink block">Language</label>
      <div className="flex flex-wrap gap-2">
        {MOVIE_LANGUAGES.map((lang) => {
          const active = value === lang;
          return (
            <button
              key={lang}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(lang)}
              className={cn(
                'min-h-[40px] sm:min-h-[36px] rounded-lg border px-3.5 py-1.5 text-sm font-medium transition-colors cursor-pointer',
                active
                  ? 'border-accent bg-accent-soft text-accent'
                  : 'border-hairline bg-surface text-ink-muted hover:text-ink hover:border-ink-muted/50',
              )}
            >
              {lang}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function VoiceSelector({
  value,
  onChange,
}: {
  value: VoiceOption;
  onChange: (voice: VoiceOption) => void;
}) {
  return (
    <div className="space-y-2.5">
      <label className="text-sm font-medium text-ink block">Voice casting</label>
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {VOICE_OPTIONS.map((item) => {
          const active = value === item.value;
          return (
            <button
              key={item.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(item.value)}
              className={cn(
                'flex flex-col items-start gap-0.5 rounded-xl border p-3.5 text-left transition-colors cursor-pointer',
                active
                  ? 'border-accent bg-accent-soft/60'
                  : 'border-hairline bg-surface hover:border-ink-muted/50',
              )}
            >
              <span className={cn('text-sm font-semibold', active ? 'text-accent' : 'text-ink')}>
                {item.value}
              </span>
              <span className="text-xs text-ink-muted">{item.description}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function QualitySelector({
  value,
  onChange,
}: {
  value: QualityTier;
  onChange: (quality: QualityTier) => void;
}) {
  return (
    <div className="space-y-2.5">
      <label className="text-sm font-medium text-ink block">Output quality</label>
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {QUALITY_TIERS.map((item) => {
          const active = value === item.value;
          return (
            <button
              key={item.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(item.value)}
              className={cn(
                'flex flex-col items-start gap-1 rounded-xl border p-3.5 text-left transition-colors cursor-pointer',
                active
                  ? 'border-accent bg-accent-soft/60'
                  : 'border-hairline bg-surface hover:border-ink-muted/50',
              )}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span className={cn('text-sm font-semibold', active ? 'text-accent' : 'text-ink')}>
                  {item.value}
                </span>
                <span className="font-mono text-[11px] text-ink-muted">{item.resolution}</span>
              </div>
              <span className="text-xs text-ink-muted leading-relaxed">{item.description}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

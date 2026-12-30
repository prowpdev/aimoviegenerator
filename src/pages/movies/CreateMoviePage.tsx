import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, Film } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '../../components/common/Button';
import { ConfirmationDialog } from '../../components/common/Feedback';
import {
  AspectRatioSelector,
  DurationSelector,
  GenreSelector,
  LanguageSelector,
  QualitySelector,
  STORY_MIN_CHARS,
  StoryInput,
  StoryPromptExamples,
  StyleSelector,
  VoiceSelector,
} from '../../components/story/StorySelectors';
import { useCreateAndGenerateMovie, useEstimateQuery } from '../../hooks/useMovies';
import { useMovieStore } from '../../stores/movieStore';
import { cn } from '../../utils/cn';

const STEPS = [
  { number: 1 as const, label: 'Story input' },
  { number: 2 as const, label: 'Configuration' },
  { number: 3 as const, label: 'Review & generate' },
];

export function CreateMoviePage() {
  const step = useMovieStore((s) => s.wizardStep);
  const draft = useMovieStore((s) => s.wizardDraft);
  const setStep = useMovieStore((s) => s.setWizardStep);
  const updateDraft = useMovieStore((s) => s.updateWizardDraft);
  const resetWizard = useMovieStore((s) => s.resetWizard);
  const navigate = useNavigate();

  const [summaryError, setSummaryError] = useState<string | undefined>();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const { data: estimate, isLoading: estimating } = useEstimateQuery(
    draft.duration,
    draft.quality,
  );
  const createAndGenerate = useCreateAndGenerateMovie();

  const goToNextFromStep1 = () => {
    const trimmed = draft.summary.trim();
    if (trimmed.length < STORY_MIN_CHARS) {
      setSummaryError(
        `Write at least ${STORY_MIN_CHARS} characters so our AI has enough context to craft your movie.`,
      );
      return;
    }
    setSummaryError(undefined);
    setStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLaunchGeneration = async () => {
    try {
      const movie = await createAndGenerate.mutateAsync(draft);
      setConfirmOpen(false);
      resetWizard();
      toast.success(`Production started for "${movie.title}".`);
      navigate(`/movies/${movie.id}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to start generation.');
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      {/* Step progress indicator */}
      <nav aria-label="Movie creation steps" className="border-b border-hairline pb-5">
        <ol className="flex items-center justify-between gap-2 sm:gap-6">
          {STEPS.map((item) => {
            const done = step > item.number;
            const current = step === item.number;
            return (
              <li key={item.number} className="flex flex-1 items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  onClick={() => {
                    if (item.number < step || (item.number === 2 && draft.summary.trim().length >= STORY_MIN_CHARS)) {
                      setStep(item.number);
                    }
                  }}
                  className={cn(
                    'flex items-center gap-2.5 text-left min-w-0 cursor-pointer disabled:cursor-default',
                  )}
                >
                  <span
                    className={cn(
                      'flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold tabular-nums shrink-0 transition-colors',
                      current
                        ? 'bg-accent text-accent-fg'
                        : done
                          ? 'bg-success text-white'
                          : 'bg-surface-secondary text-ink-muted',
                    )}
                  >
                    {done ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : item.number}
                  </span>
                  <span
                    className={cn(
                      'truncate text-sm font-medium',
                      current ? 'text-ink' : 'text-ink-muted hidden sm:inline',
                    )}
                  >
                    {item.label}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      {/* Step content */}
      <motion.div
        key={step}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18 }}
      >
        {step === 1 && (
          <div className="space-y-8">
            <div className="space-y-1.5">
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ink">
                What story do you want to tell?
              </h1>
              <p className="text-sm sm:text-base text-ink-muted">
                Describe your idea. Our AI will handle the storytelling and production.
              </p>
            </div>

            <div className="rounded-xl border border-hairline bg-surface p-5 sm:p-7">
              <StoryInput
                title={draft.title}
                summary={draft.summary}
                characterHints={draft.characterHints || ''}
                summaryError={summaryError}
                onChange={(patch) => {
                  if (patch.summary !== undefined && summaryError) {
                    setSummaryError(undefined);
                  }
                  updateDraft(patch);
                }}
                onClear={() => {
                  updateDraft({ title: '', summary: '', characterHints: '' });
                  setSummaryError(undefined);
                }}
              />
            </div>

            <StoryPromptExamples
              onSelect={(example) => {
                updateDraft({
                  title: example.title,
                  summary: example.summary,
                  characterHints: example.characterHints,
                  genre: example.genre,
                  visualStyle: example.style,
                });
                setSummaryError(undefined);
                toast.success(`Loaded "${example.title}" prompt.`);
              }}
            />

            <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 pt-2">
              <Button variant="ghost" onClick={() => navigate('/dashboard')}>
                Cancel
              </Button>
              <Button size="lg" onClick={goToNextFromStep1}>
                <span>Continue to configuration</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-8">
            <div className="space-y-1.5">
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ink">
                Configure your movie
              </h1>
              <p className="text-sm sm:text-base text-ink-muted">
                Set the visual style, pacing, language, and audio profile for this production.
              </p>
            </div>

            <div className="rounded-xl border border-hairline bg-surface p-5 sm:p-7 space-y-8">
              <GenreSelector
                value={draft.genre}
                onChange={(genre) => updateDraft({ genre })}
              />
              <div className="border-t border-hairline pt-7">
                <StyleSelector
                  value={draft.visualStyle}
                  onChange={(visualStyle) => updateDraft({ visualStyle })}
                />
              </div>
              <div className="border-t border-hairline pt-7">
                <DurationSelector
                  value={draft.duration}
                  onChange={(duration) => updateDraft({ duration })}
                />
              </div>
              <div className="border-t border-hairline pt-7">
                <AspectRatioSelector
                  value={draft.aspectRatio}
                  onChange={(aspectRatio) => updateDraft({ aspectRatio })}
                />
              </div>
              <div className="border-t border-hairline pt-7 space-y-7">
                <LanguageSelector
                  value={draft.language}
                  onChange={(language) => updateDraft({ language })}
                />
                <VoiceSelector
                  value={draft.voice}
                  onChange={(voice) => updateDraft({ voice })}
                />
                <QualitySelector
                  value={draft.quality}
                  onChange={(quality) => updateDraft({ quality })}
                />
              </div>
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 pt-2">
              <Button variant="outline" size="lg" onClick={() => setStep(1)}>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Back to story</span>
              </Button>
              <Button
                size="lg"
                onClick={() => {
                  setStep(3);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                <span>Review settings</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-8">
            <div className="space-y-1.5">
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ink">
                Review production settings
              </h1>
              <p className="text-sm sm:text-base text-ink-muted">
                Confirm your story and configuration before launching generation.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              {/* Story & config summary */}
              <div className="lg:col-span-2 rounded-xl border border-hairline bg-surface p-5 sm:p-6 space-y-6">
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="font-display text-lg font-semibold text-ink">
                      {draft.title.trim() || `Untitled ${draft.genre} Project`}
                    </h2>
                    <Button variant="ghost" size="sm" onClick={() => setStep(1)}>
                      Edit story
                    </Button>
                  </div>
                  <p className="text-sm leading-relaxed text-ink-muted whitespace-pre-line">
                    {draft.summary}
                  </p>
                  {draft.characterHints && (
                    <p className="text-xs text-ink-muted pt-1">
                      <span className="font-medium text-ink">Characters & notes:</span>{' '}
                      {draft.characterHints}
                    </p>
                  )}
                </div>

                <div className="border-t border-hairline pt-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-ink">Selected configuration</h3>
                    <Button variant="ghost" size="sm" onClick={() => setStep(2)}>
                      Edit settings
                    </Button>
                  </div>
                  <dl className="grid grid-cols-2 gap-x-6 gap-y-4 text-sm sm:grid-cols-3">
                    <div>
                      <dt className="text-xs text-ink-muted">Genre</dt>
                      <dd className="mt-0.5 font-medium text-ink">{draft.genre}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-ink-muted">Visual style</dt>
                      <dd className="mt-0.5 font-medium text-ink">{draft.visualStyle}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-ink-muted">Duration</dt>
                      <dd className="mt-0.5 font-medium text-ink">{draft.duration}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-ink-muted">Aspect ratio</dt>
                      <dd className="mt-0.5 font-medium text-ink">{draft.aspectRatio}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-ink-muted">Language</dt>
                      <dd className="mt-0.5 font-medium text-ink">{draft.language}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-ink-muted">Voice</dt>
                      <dd className="mt-0.5 font-medium text-ink">{draft.voice}</dd>
                    </div>
                  </dl>
                </div>
              </div>

              {/* Production estimates panel */}
              <div className="rounded-xl border border-hairline bg-surface p-5 sm:p-6 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <div>
                    <h3 className="font-display text-base font-semibold text-ink">
                      Production estimate
                    </h3>
                    <p className="mt-1 text-xs text-ink-muted">
                      {estimate?.isApiProvided
                        ? 'Live estimate returned by your production API.'
                        : 'Preview estimate shown until live backend quotes are connected.'}
                    </p>
                  </div>

                  <dl className="divide-y divide-hairline text-sm">
                    <div className="flex items-center justify-between py-2.5">
                      <dt className="text-ink-muted">Estimated scenes</dt>
                      <dd className="font-mono tabular-nums font-medium text-ink">
                        {estimating ? '—' : estimate?.estimatedScenes ?? 'TBD'}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between py-2.5">
                      <dt className="text-ink-muted">Generation time</dt>
                      <dd className="text-right font-medium text-ink">
                        {estimating ? '—' : estimate?.estimatedTimeLabel ?? 'TBD'}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between py-2.5">
                      <dt className="text-ink-muted">Credit usage</dt>
                      <dd className="font-mono tabular-nums font-medium text-ink">
                        {estimating ? '—' : estimate?.estimatedCredits ?? 'TBD'}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between py-2.5">
                      <dt className="text-ink-muted">Video quality</dt>
                      <dd className="font-medium text-ink">{draft.quality}</dd>
                    </div>
                    <div className="flex items-center justify-between py-2.5">
                      <dt className="text-ink-muted">Aspect ratio</dt>
                      <dd className="font-medium text-ink">{draft.aspectRatio.split(' ')[0]}</dd>
                    </div>
                  </dl>
                </div>

                <Button
                  size="lg"
                  className="w-full"
                  onClick={() => setConfirmOpen(true)}
                  loading={createAndGenerate.isPending}
                >
                  <Film className="h-4 w-4" aria-hidden="true" />
                  <span>Generate My Movie</span>
                </Button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <Button variant="outline" size="lg" onClick={() => setStep(2)}>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Back to configuration</span>
              </Button>
            </div>
          </div>
        )}
      </motion.div>

      <ConfirmationDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleLaunchGeneration}
        title="Start movie generation?"
        description={`This will queue "${draft.title.trim() || `Untitled ${draft.genre} Project`}" (${draft.duration}, ${draft.quality}) for screenplay, character, storyboard, audio, and video generation.`}
        confirmLabel="Start generation"
        loading={createAndGenerate.isPending}
      />
    </div>
  );
}

import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/Feedback';
import { Tabs } from '../../components/common/Tabs';
import { MovieThumbnail } from '../../components/movie/MovieThumbnail';
import { MOVIE_TEMPLATES } from '../../services/mockData';
import { useMovieStore } from '../../stores/movieStore';
import type { MovieTemplate } from '../../types';

type TemplateCategory = 'all' | MovieTemplate['category'];

const CATEGORY_TABS: Array<{ id: TemplateCategory; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'Short films', label: 'Short films' },
  { id: 'Movie trailers', label: 'Trailers' },
  { id: 'Horror stories', label: 'Horror' },
  { id: 'Romantic stories', label: 'Romance' },
  { id: 'Science-fiction stories', label: 'Sci-Fi' },
  { id: 'Animated stories', label: 'Animated' },
  { id: 'Documentaries', label: 'Documentaries' },
  { id: 'Social media videos', label: 'Social' },
];

export function TemplatesPage() {
  const [category, setCategory] = useState<TemplateCategory>('all');
  const updateWizardDraft = useMovieStore((s) => s.updateWizardDraft);
  const setWizardStep = useMovieStore((s) => s.setWizardStep);
  const navigate = useNavigate();

  const filtered = useMemo(() => {
    if (category === 'all') return MOVIE_TEMPLATES;
    return MOVIE_TEMPLATES.filter((t) => t.category === category);
  }, [category]);

  const handleUseTemplate = (tpl: MovieTemplate) => {
    updateWizardDraft({
      title: tpl.title,
      summary: tpl.storyPrompt,
      characterHints: tpl.characterHints,
      genre: tpl.genre,
      visualStyle: tpl.visualStyle,
      duration: tpl.duration,
      aspectRatio: tpl.aspectRatio,
      voice: tpl.suggestedVoice,
    });
    setWizardStep(1);
    toast.success(`Loaded "${tpl.title}" template.`);
    navigate('/movies/create');
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ink">
          Templates
        </h1>
        <p className="text-sm text-ink-muted">
          Start faster with curated story frameworks, pacing presets, and visual styles.
        </p>
      </div>

      <Tabs<TemplateCategory>
        variant="segmented"
        activeId={category}
        onChange={setCategory}
        items={CATEGORY_TABS}
      />

      {filtered.length === 0 ? (
        <EmptyState
          title="No templates in this category"
          description="Explore templates to get started."
          action={
            <Button variant="outline" onClick={() => setCategory('all')}>
              View all templates
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((tpl) => (
            <article
              key={tpl.id}
              className="group flex flex-col overflow-hidden rounded-xl border border-hairline bg-surface"
            >
              <MovieThumbnail src={tpl.thumbnailUrl} alt={tpl.title} />
              <div className="flex flex-1 flex-col p-4 space-y-2">
                <p className="text-xs text-ink-muted">
                  {tpl.genre} · {tpl.duration} · {tpl.aspectRatio.split(' ')[0]}
                </p>
                <h2 className="font-display text-base font-semibold text-ink">
                  {tpl.title}
                </h2>
                <p className="text-sm text-ink-muted leading-relaxed line-clamp-3">
                  {tpl.description}
                </p>
                <div className="mt-auto pt-4">
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => handleUseTemplate(tpl)}
                  >
                    Use template
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

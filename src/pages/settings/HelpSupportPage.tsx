import { Link } from 'react-router-dom';
import { Button } from '../../components/common/Button';

const FAQ_ITEMS = [
  {
    q: 'How does story-to-movie generation work?',
    a: 'Enter a clear story summary, select your genre, visual style, duration, aspect ratio, language, voice casting, and output quality, then confirm generation. The studio creates the screenplay, character profiles, storyboard scenes, audio stems, and final video timeline automatically.',
  },
  {
    q: 'Can I edit individual scenes after generation starts?',
    a: 'Yes. Open any project’s Storyboard tab or click Storyboard to edit descriptions, dialogue, visual prompts, reorder scenes, add or remove beats, and regenerate individual scenes without restarting the whole movie.',
  },
  {
    q: 'What happens if a scene fails to render?',
    a: 'Projects display a Regenerate failed action whenever a scene needs another pass. Completed scenes stay intact so you never lose finished frames.',
  },
  {
    q: 'How are Light, Dark, and System themes handled?',
    a: 'Use the sun/moon icon in the top header or visit Settings → Appearance. First-time visitors inherit their operating system preference automatically.',
  },
];

export function HelpSupportPage() {
  return (
    <div className="max-w-3xl space-y-8">
      <div className="space-y-1">
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ink">
          Help & Support
        </h1>
        <p className="text-sm text-ink-muted">
          Quick answers for creating, editing, and exporting projects in AI Movie Studio.
        </p>
      </div>

      <section className="rounded-xl border border-hairline bg-surface divide-y divide-hairline">
        {FAQ_ITEMS.map((item) => (
          <div key={item.q} className="p-5 sm:p-6 space-y-2">
            <h2 className="font-display text-base font-semibold text-ink">{item.q}</h2>
            <p className="text-sm leading-relaxed text-ink-muted">{item.a}</p>
          </div>
        ))}
      </section>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-xl border border-hairline bg-surface p-6">
        <div>
          <h3 className="font-display text-base font-semibold text-ink">
            Ready to start a new film?
          </h3>
          <p className="mt-1 text-sm text-ink-muted">
            Jump straight into the guided creation wizard or browse a starter template.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5 shrink-0">
          <Link to="/templates">
            <Button variant="outline">Browse templates</Button>
          </Link>
          <Link to="/movies/create">
            <Button>Create New Movie</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

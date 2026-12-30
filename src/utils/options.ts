import type {
  AspectRatio,
  MovieDuration,
  MovieGenre,
  MovieLanguage,
  QualityTier,
  VisualStyle,
  VoiceOption,
} from '../types';

export const MOVIE_GENRES: MovieGenre[] = [
  'Action',
  'Adventure',
  'Animation',
  'Comedy',
  'Documentary',
  'Drama',
  'Fantasy',
  'Horror',
  'Romance',
  'Science Fiction',
  'Thriller',
];

export const VISUAL_STYLES: Array<{ value: VisualStyle; description: string }> = [
  { value: 'Cinematic Realistic', description: 'Anamorphic lighting, natural textures, film grain' },
  { value: '3D Animation', description: 'Stylized volumetric shading and expressive motion' },
  { value: 'Anime', description: 'Painterly backgrounds with crisp hand-drawn lines' },
  { value: 'Cartoon', description: 'Bold silhouettes, vibrant cel-shaded framing' },
  { value: 'Documentary', description: 'Handheld framing with authentic ambient light' },
  { value: 'Vintage Film', description: 'Soft halation, 16mm grain, classic color tone' },
  { value: 'Fantasy Cinematic', description: 'Atmospheric depth, mythic scale, rich highlights' },
];

export const MOVIE_DURATIONS: Array<{ value: MovieDuration; note: string }> = [
  { value: '1 minute', note: 'Teaser or social reel' },
  { value: '3 minutes', note: 'Short narrative piece' },
  { value: '5 minutes', note: 'Festival-style short' },
  { value: '10 minutes', note: 'Multi-act chapter' },
  { value: '20 minutes', note: 'Extended episode' },
];

export const ASPECT_RATIOS: Array<{ value: AspectRatio; ratio: string; bestFor: string }> = [
  { value: '16:9 Landscape', ratio: '16 / 9', bestFor: 'YouTube, cinema & web' },
  { value: '9:16 Portrait', ratio: '9 / 16', bestFor: 'Reels, Shorts & TikTok' },
  { value: '1:1 Square', ratio: '1 / 1', bestFor: 'Feeds & editorial cards' },
];

export const MOVIE_LANGUAGES: MovieLanguage[] = [
  'English',
  'Filipino',
  'Taglish',
  'Japanese',
  'Spanish',
];

export const VOICE_OPTIONS: Array<{ value: VoiceOption; description: string }> = [
  { value: 'Male', description: 'Grounded lead narration and tone' },
  { value: 'Female', description: 'Warm, expressive lead voice' },
  { value: 'Multiple characters', description: 'Distinct voice casting per character' },
  { value: 'Narrator only', description: 'Storyteller voiceover across all scenes' },
];

export const QUALITY_TIERS: Array<{ value: QualityTier; resolution: string; description: string }> = [
  { value: 'Standard', resolution: '1080p HD', description: 'Balanced draft speed and crisp clarity' },
  { value: 'High', resolution: '2K QHD', description: 'Refined motion continuity and lighting' },
  { value: 'Ultra', resolution: '4K Master', description: 'Maximum detail for final release exports' },
];

export const EXAMPLE_STORY_PROMPTS: Array<{
  title: string;
  genre: MovieGenre;
  style: VisualStyle;
  summary: string;
  characterHints: string;
}> = [
  {
    title: 'Signal from Point Barrow',
    genre: 'Science Fiction',
    style: 'Cinematic Realistic',
    summary:
      'During the longest night of winter, a lone radio archivist in a coastal observatory intercepts a calm voice broadcasting from thirty hours in the future, warning her to shut down the station harbor beacon before a geomagnetic storm arrives.',
    characterHints: 'Elena (patient, observant archivist); Marcus (skeptical harbor engineer)',
  },
  {
    title: 'Rain Over Gion Lane',
    genre: 'Romance',
    style: 'Vintage Film',
    summary:
      'Two former bookbinders who parted ways seven summers ago unexpectedly take shelter beneath the eaves of a tiny Kyoto tea house during a monsoon, discovering each kept an unfinished page from the other’s notebook.',
    characterHints: 'Hana (quiet restorer); Kenji (traveling photographer)',
  },
  {
    title: 'The Brass Cloudmaker',
    genre: 'Animation',
    style: '3D Animation',
    summary:
      'In a mountain valley suffering a year-long drought, a resourceful young apprentice builds a creaky wooden airship to tow the last stubborn raincloud home from beyond the peaks.',
    characterHints: 'Milo (determined tinkerer); Pip (curious pocket owl)',
  },
  {
    title: 'Platform Nine at Dusk',
    genre: 'Thriller',
    style: 'Cinematic Realistic',
    summary:
      'An overnight sleeper train stops unexpectedly on a fog-bound viaduct. When a violinist opens his compartment door, he notices every clock inside the dining car has stopped at 11:42 PM—and one passenger is missing.',
    characterHints: 'David (composed violinist); Inspector Reyes (methodical investigator)',
  },
];

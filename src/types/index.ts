export type ThemeMode = 'light' | 'dark' | 'system';

export type MovieStatus =
  | 'draft'
  | 'queued'
  | 'generating'
  | 'rendering'
  | 'completed'
  | 'failed';

export type SceneStatus =
  | 'pending'
  | 'generating'
  | 'completed'
  | 'failed';

export type MovieGenre =
  | 'Action'
  | 'Adventure'
  | 'Animation'
  | 'Comedy'
  | 'Documentary'
  | 'Drama'
  | 'Fantasy'
  | 'Horror'
  | 'Romance'
  | 'Science Fiction'
  | 'Thriller';

export type VisualStyle =
  | 'Cinematic Realistic'
  | '3D Animation'
  | 'Anime'
  | 'Cartoon'
  | 'Documentary'
  | 'Vintage Film'
  | 'Fantasy Cinematic';

export type MovieDuration = '1 minute' | '3 minutes' | '5 minutes' | '10 minutes' | '20 minutes';

export type AspectRatio = '16:9 Landscape' | '9:16 Portrait' | '1:1 Square';

export type MovieLanguage = 'English' | 'Filipino' | 'Taglish' | 'Japanese' | 'Spanish';

export type VoiceOption = 'Male' | 'Female' | 'Multiple characters' | 'Narrator only';

export type QualityTier = 'Standard' | 'High' | 'Ultra';

export type MediaCategory = 'image' | 'video' | 'audio' | 'character' | 'generated';

export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  plan: 'Starter' | 'Creator' | 'Studio';
  creditsAvailable: number;
  creditsUsed: number;
  monthlyCredits: number;
  createdAt: string;
}

export interface CharacterProfile {
  id: string;
  name: string;
  role: string;
  description: string;
  voiceStyle: string;
  appearancePrompt: string;
  referenceUrl?: string;
}

export interface ScriptSection {
  id: string;
  sceneNumber: number;
  slugline: string;
  action: string;
  dialogue: Array<{
    speaker: string;
    line: string;
    direction?: string;
  }>;
}

export interface MovieScene {
  id: string;
  movieId: string;
  sceneNumber: number;
  title: string;
  description: string;
  dialogue: string;
  visualPrompt: string;
  durationSec: number;
  status: SceneStatus;
  thumbnailUrl: string;
  audioLabel: string;
  subtitleText: string;
  cameraMove?: string;
}

export interface MediaAsset {
  id: string;
  movieId: string;
  movieTitle: string;
  name: string;
  category: MediaCategory;
  format: string;
  sizeLabel: string;
  durationSec?: number;
  dimensions?: string;
  thumbnailUrl: string;
  createdAt: string;
}

export interface ActivityEntry {
  id: string;
  timestamp: string;
  label: string;
  detail: string;
  stage: 'script' | 'characters' | 'storyboard' | 'render' | 'audio' | 'export' | 'system';
}

export interface MovieProject {
  id: string;
  title: string;
  summary: string;
  characterHints?: string;
  genre: MovieGenre;
  visualStyle: VisualStyle;
  duration: MovieDuration;
  durationMinutes: number;
  aspectRatio: AspectRatio;
  language: MovieLanguage;
  voice: VoiceOption;
  quality: QualityTier;
  status: MovieStatus;
  progress: number;
  currentStage: string;
  thumbnailUrl: string;
  estimatedScenes: number;
  estimatedCredits: number;
  createdAt: string;
  updatedAt: string;
  characters: CharacterProfile[];
  script: ScriptSection[];
  activity: ActivityEntry[];
  outputResolution?: string;
  outputSizeMb?: number;
}

export interface MovieTemplate {
  id: string;
  title: string;
  category:
    | 'Short films'
    | 'Movie trailers'
    | 'Horror stories'
    | 'Romantic stories'
    | 'Science-fiction stories'
    | 'Animated stories'
    | 'Documentaries'
    | 'Social media videos';
  genre: MovieGenre;
  visualStyle: VisualStyle;
  duration: MovieDuration;
  aspectRatio: AspectRatio;
  description: string;
  storyPrompt: string;
  characterHints: string;
  thumbnailUrl: string;
  suggestedVoice: VoiceOption;
}

export interface CreateMoviePayload {
  title: string;
  summary: string;
  characterHints?: string;
  genre: MovieGenre;
  visualStyle: VisualStyle;
  duration: MovieDuration;
  aspectRatio: AspectRatio;
  language: MovieLanguage;
  voice: VoiceOption;
  quality: QualityTier;
}

export interface ProductionEstimate {
  estimatedScenes: number;
  estimatedTimeLabel: string;
  estimatedCredits: number;
  isApiProvided: boolean;
}

export interface MovieStatusResponse {
  id: string;
  status: MovieStatus;
  progress: number;
  currentStage: string;
  updatedAt: string;
}

export interface UsagePoint {
  date: string;
  credits: number;
  renders: number;
}

export interface TransactionRecord {
  id: string;
  date: string;
  description: string;
  amount: string;
  creditsDelta: number;
  status: 'Settled' | 'Pending';
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
  movieId?: string;
}

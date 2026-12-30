import type {
  CreateMoviePayload,
  MediaAsset,
  MovieProject,
  MovieScene,
  MovieStatusResponse,
  ProductionEstimate,
} from '../types';
import { GENRE_THUMBNAIL_MAP, STUDIO_ASSETS } from '../utils/assets';
import { durationLabelToMinutes } from '../utils/format';
import { INITIAL_MEDIA_ASSETS, INITIAL_MOVIES, INITIAL_SCENES } from './mockData';

const delay = (ms = 260) => new Promise((resolve) => setTimeout(resolve, ms));

let moviesStore: MovieProject[] = structuredClone(INITIAL_MOVIES);
let scenesStore: Record<string, MovieScene[]> = structuredClone(INITIAL_SCENES);
let mediaStore: MediaAsset[] = structuredClone(INITIAL_MEDIA_ASSETS);

const generationIntervals = new Map<string, number>();

function clearMovieTimer(movieId: string) {
  const existing = generationIntervals.get(movieId);
  if (existing !== undefined) {
    window.clearInterval(existing);
    generationIntervals.delete(movieId);
  }
}

function buildGeneratedScenes(movie: MovieProject): MovieScene[] {
  const count = Math.max(4, Math.min(8, Math.round(movie.durationMinutes * 1.5) + 2));
  const thumb = GENRE_THUMBNAIL_MAP[movie.genre] || STUDIO_ASSETS.lighthouse;
  const altThumbs = [
    thumb,
    STUDIO_ASSETS.lighthouse,
    STUDIO_ASSETS.orbital,
    STUDIO_ASSETS.kyoto,
    STUDIO_ASSETS.clockwork,
    STUDIO_ASSETS.express,
  ];
  const titles = [
    'Opening Establishing Frame',
    'Introduction & Atmosphere',
    'Rising Tension Beat',
    'Quiet Turning Point',
    'Climax Sequence',
    'Aftermath & Reflection',
    'Closing Horizon',
    'End Title Tail',
  ];
  const moves = ['Slow aerial push-in', 'Tracking dolly', 'Locked wide frame', 'Subtle rack focus', 'Gentle crane pull-back'];

  return Array.from({ length: count }, (_, idx) => {
    const num = idx + 1;
    const isComplete = movie.status === 'completed';
    const isFailed = movie.status === 'failed' && idx === count - 1;
    return {
      id: `scn_${movie.id}_${num}`,
      movieId: movie.id,
      sceneNumber: num,
      title: titles[idx % titles.length],
      description: `Beat ${num} of "${movie.title}": visual translation of the story summary in ${movie.visualStyle.toLowerCase()} framing.`,
      dialogue:
        idx === 0
          ? movie.summary.split('.')[0]?.trim() || 'Every story starts with a quiet first frame.'
          : `Scene ${num} voice line calibrated for ${movie.voice.toLowerCase()} casting in ${movie.language}.`,
      visualPrompt: `${movie.visualStyle}, ${movie.genre.toLowerCase()} lighting, ${movie.aspectRatio}, scene ${num} frame.`,
      durationSec: Math.max(12, Math.round((movie.durationMinutes * 60) / count)),
      status: isComplete ? 'completed' : isFailed ? 'failed' : idx === 0 ? 'completed' : 'generating',
      thumbnailUrl: altThumbs[idx % altThumbs.length],
      audioLabel: `${movie.voice} + ambient score`,
      subtitleText:
        idx === 0
          ? movie.summary.split('.')[0]?.trim().slice(0, 64) || 'Every story begins quietly.'
          : `Sequence ${num} dialogue line.`,
      cameraMove: moves[idx % moves.length],
    };
  });
}

function buildGeneratedScriptAndChars(movie: MovieProject) {
  const hintNames = (movie.characterHints || '')
    .split(/[;,]/)
    .map((s) => s.trim().split('(')[0]?.trim())
    .filter(Boolean);
  const leadName = hintNames[0] || 'Lead Character';
  const secondName = hintNames[1] || 'Supporting Voice';

  const characters = [
    {
      id: `chr_${movie.id}_1`,
      name: leadName,
      role: 'Lead Character',
      description: `Central perspective guiding the narrative arc of "${movie.title}".`,
      voiceStyle: movie.voice === 'Female' ? 'Expressive alto' : 'Grounded baritone',
      appearancePrompt: `${leadName}, ${movie.visualStyle.toLowerCase()} character reference frame.`,
      referenceUrl: movie.thumbnailUrl,
    },
    ...(movie.voice === 'Multiple characters' || hintNames.length > 1
      ? [
          {
            id: `chr_${movie.id}_2`,
            name: secondName,
            role: 'Co-lead',
            description: `Counterpoint character developed from your story summary and notes.`,
            voiceStyle: 'Balanced mid-register, natural cadence',
            appearancePrompt: `${secondName}, ${movie.visualStyle.toLowerCase()} portrait lighting.`,
            referenceUrl: movie.thumbnailUrl,
          },
        ]
      : []),
  ];

  const script = [
    {
      id: `scr_${movie.id}_1`,
      sceneNumber: 1,
      slugline: `EXT. OPENING LOCATION — ${movie.genre.toUpperCase()}`,
      action: movie.summary,
      dialogue: [
        {
          speaker: leadName.toUpperCase(),
          line: 'We only notice the quiet right before everything shifts.',
        },
      ],
    },
    {
      id: `scr_${movie.id}_2`,
      sceneNumber: 2,
      slugline: 'INT. TURNING POINT — EVENING',
      action: `Visual atmosphere intensifies with ${movie.visualStyle.toLowerCase()} lighting cues and ambient score swell.`,
      dialogue: [
        {
          speaker: secondName.toUpperCase(),
          line: 'If we wait for calm weather, we will never leave the harbor.',
        },
      ],
    },
  ];

  return { characters, script };
}

function startSimulatedProgress(movieId: string) {
  clearMovieTimer(movieId);
  const timer = window.setInterval(() => {
    const movie = moviesStore.find((m) => m.id === movieId);
    if (!movie || movie.status === 'completed' || movie.status === 'failed' || movie.status === 'draft') {
      clearMovieTimer(movieId);
      return;
    }

    const nextProgress = Math.min(100, movie.progress + 12);
    let nextStatus: MovieProject['status'] = movie.status;
    let nextStage = movie.currentStage;

    if (nextProgress < 30) {
      nextStatus = 'queued';
      nextStage = 'Drafting screenplay & characters';
    } else if (nextProgress < 75) {
      nextStatus = 'generating';
      nextStage = 'Generating storyboard scenes & voiceover';
    } else if (nextProgress < 100) {
      nextStatus = 'rendering';
      nextStage = 'Compositing timeline & stereo audio';
    } else {
      nextStatus = 'completed';
      nextStage = 'Master export ready';
    }

    movie.progress = nextProgress;
    movie.status = nextStatus;
    movie.currentStage = nextStage;
    movie.updatedAt = new Date().toISOString();

    const scenes = scenesStore[movieId];
    if (scenes) {
      scenes.forEach((scene, i) => {
        const threshold = ((i + 1) / scenes.length) * 100;
        if (nextProgress >= threshold || nextStatus === 'completed') {
          scene.status = 'completed';
        } else if (nextProgress >= threshold - 25) {
          scene.status = 'generating';
        } else {
          scene.status = 'pending';
        }
      });
    }

    if (nextStatus === 'completed') {
      movie.outputResolution =
        movie.quality === 'Ultra'
          ? '3840 × 2160 (4K)'
          : movie.quality === 'High'
            ? '2560 × 1440 (2K)'
            : '1920 × 1080 (HD)';
      movie.outputSizeMb = movie.durationMinutes * 52;
      movie.activity.unshift({
        id: `act_${Date.now()}`,
        timestamp: new Date().toISOString(),
        label: 'Movie export finalized',
        detail: `Completed final render in ${movie.outputResolution}.`,
        stage: 'export',
      });
      clearMovieTimer(movieId);
    }
  }, 2200);

  generationIntervals.set(movieId, timer);
}

export const mockBackend = {
  async listMovies(): Promise<MovieProject[]> {
    await delay(280);
    return structuredClone(moviesStore).sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    );
  },

  async getMovie(movieId: string): Promise<MovieProject> {
    await delay(200);
    const found = moviesStore.find((m) => m.id === movieId);
    if (!found) throw new Error('Movie project not found.');
    return structuredClone(found);
  },

  async estimateProduction(payload: Pick<CreateMoviePayload, 'duration' | 'quality'>): Promise<ProductionEstimate> {
    await delay(140);
    const mins = durationLabelToMinutes(payload.duration);
    const multiplier = payload.quality === 'Ultra' ? 2 : payload.quality === 'High' ? 1.4 : 1;
    return {
      estimatedScenes: Math.max(4, Math.min(24, mins * 2 + 1)),
      estimatedTimeLabel: 'Pending backend queue',
      estimatedCredits: Math.round(mins * 10 * multiplier),
      isApiProvided: false,
    };
  },

  async createMovie(payload: CreateMoviePayload): Promise<MovieProject> {
    await delay(350);
    const mins = durationLabelToMinutes(payload.duration);
    const multiplier = payload.quality === 'Ultra' ? 2 : payload.quality === 'High' ? 1.4 : 1;
    const id = `mov_${Date.now()}`;
    const now = new Date().toISOString();
    const movie: MovieProject = {
      id,
      title: payload.title.trim() || `Untitled ${payload.genre} Project`,
      summary: payload.summary.trim(),
      characterHints: payload.characterHints?.trim(),
      genre: payload.genre,
      visualStyle: payload.visualStyle,
      duration: payload.duration,
      durationMinutes: mins,
      aspectRatio: payload.aspectRatio,
      language: payload.language,
      voice: payload.voice,
      quality: payload.quality,
      status: 'draft',
      progress: 0,
      currentStage: 'Prepared for production',
      thumbnailUrl: GENRE_THUMBNAIL_MAP[payload.genre] || STUDIO_ASSETS.lighthouse,
      estimatedScenes: Math.max(4, mins * 2 + 1),
      estimatedCredits: Math.round(mins * 10 * multiplier),
      createdAt: now,
      updatedAt: now,
      characters: [],
      script: [],
      activity: [
        {
          id: `act_${Date.now()}`,
          timestamp: now,
          label: 'Project created',
          detail: 'Saved story summary and production settings.',
          stage: 'system',
        },
      ],
    };

    const generated = buildGeneratedScriptAndChars(movie);
    movie.characters = generated.characters;
    movie.script = generated.script;

    moviesStore = [movie, ...moviesStore];
    scenesStore[id] = buildGeneratedScenes(movie);
    return structuredClone(movie);
  },

  async updateMovie(movieId: string, patch: Partial<MovieProject>): Promise<MovieProject> {
    await delay(220);
    const idx = moviesStore.findIndex((m) => m.id === movieId);
    if (idx === -1) throw new Error('Movie project not found.');
    moviesStore[idx] = {
      ...moviesStore[idx],
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    return structuredClone(moviesStore[idx]);
  },

  async deleteMovie(movieId: string): Promise<void> {
    await delay(220);
    clearMovieTimer(movieId);
    moviesStore = moviesStore.filter((m) => m.id !== movieId);
    delete scenesStore[movieId];
    mediaStore = mediaStore.filter((a) => a.movieId !== movieId);
  },

  async startGeneration(movieId: string): Promise<MovieProject> {
    await delay(260);
    const movie = moviesStore.find((m) => m.id === movieId);
    if (!movie) throw new Error('Movie project not found.');
    movie.status = 'queued';
    movie.progress = 12;
    movie.currentStage = 'Drafting screenplay & characters';
    movie.updatedAt = new Date().toISOString();
    movie.activity.unshift({
      id: `act_${Date.now()}`,
      timestamp: movie.updatedAt,
      label: 'Production started',
      detail: 'Queued screenplay, voice casting, and storyboard generation.',
      stage: 'script',
    });

    if (!scenesStore[movieId] || scenesStore[movieId].length === 0) {
      scenesStore[movieId] = buildGeneratedScenes(movie);
    }

    startSimulatedProgress(movieId);
    return structuredClone(movie);
  },

  async cancelGeneration(movieId: string): Promise<MovieProject> {
    await delay(180);
    clearMovieTimer(movieId);
    const movie = moviesStore.find((m) => m.id === movieId);
    if (!movie) throw new Error('Movie project not found.');
    movie.status = 'draft';
    movie.currentStage = 'Generation canceled by user';
    movie.updatedAt = new Date().toISOString();
    movie.activity.unshift({
      id: `act_${Date.now()}`,
      timestamp: movie.updatedAt,
      label: 'Generation canceled',
      detail: 'Stopped active render jobs. Existing frames were kept.',
      stage: 'system',
    });
    return structuredClone(movie);
  },

  async getMovieStatus(movieId: string): Promise<MovieStatusResponse> {
    await delay(120);
    const movie = moviesStore.find((m) => m.id === movieId);
    if (!movie) throw new Error('Movie project not found.');
    return {
      id: movie.id,
      status: movie.status,
      progress: movie.progress,
      currentStage: movie.currentStage,
      updatedAt: movie.updatedAt,
    };
  },

  async getMovieScenes(movieId: string): Promise<MovieScene[]> {
    await delay(180);
    if (!scenesStore[movieId]) {
      const movie = moviesStore.find((m) => m.id === movieId);
      if (movie) {
        scenesStore[movieId] = buildGeneratedScenes(movie);
      } else {
        scenesStore[movieId] = [];
      }
    }
    return structuredClone(scenesStore[movieId]);
  },

  async updateScene(sceneId: string, patch: Partial<MovieScene>): Promise<MovieScene> {
    await delay(180);
    for (const movieId of Object.keys(scenesStore)) {
      const idx = scenesStore[movieId].findIndex((s) => s.id === sceneId);
      if (idx !== -1) {
        scenesStore[movieId][idx] = { ...scenesStore[movieId][idx], ...patch };
        return structuredClone(scenesStore[movieId][idx]);
      }
    }
    throw new Error('Scene not found.');
  },

  async addScene(movieId: string, scene: Omit<MovieScene, 'id' | 'movieId' | 'sceneNumber'>): Promise<MovieScene> {
    await delay(180);
    const existing = scenesStore[movieId] || [];
    const created: MovieScene = {
      ...scene,
      id: `scn_${Date.now()}`,
      movieId,
      sceneNumber: existing.length + 1,
    };
    scenesStore[movieId] = [...existing, created];
    return structuredClone(created);
  },

  async deleteScene(movieId: string, sceneId: string): Promise<void> {
    await delay(160);
    const list = (scenesStore[movieId] || [])
      .filter((s) => s.id !== sceneId)
      .map((s, idx) => ({ ...s, sceneNumber: idx + 1 }));
    scenesStore[movieId] = list;
  },

  async reorderScenes(movieId: string, orderedIds: string[]): Promise<MovieScene[]> {
    await delay(140);
    const current = scenesStore[movieId] || [];
    const byId = new Map(current.map((s) => [s.id, s]));
    const next: MovieScene[] = orderedIds
      .map((id) => byId.get(id))
      .filter((s): s is MovieScene => Boolean(s))
      .map((s, idx) => ({ ...s, sceneNumber: idx + 1 }));
    scenesStore[movieId] = next;
    return structuredClone(next);
  },

  async regenerateScene(sceneId: string): Promise<MovieScene> {
    await delay(420);
    for (const movieId of Object.keys(scenesStore)) {
      const idx = scenesStore[movieId].findIndex((s) => s.id === sceneId);
      if (idx !== -1) {
        scenesStore[movieId][idx] = {
          ...scenesStore[movieId][idx],
          status: 'completed',
          audioLabel: 'Regenerated audio + score',
        };
        return structuredClone(scenesStore[movieId][idx]);
      }
    }
    throw new Error('Scene not found.');
  },

  async getMovieAssets(movieId: string): Promise<MediaAsset[]> {
    await delay(180);
    return structuredClone(mediaStore.filter((a) => a.movieId === movieId));
  },

  async listAllAssets(): Promise<MediaAsset[]> {
    await delay(200);
    return structuredClone(mediaStore);
  },

  async deleteAsset(assetId: string): Promise<void> {
    await delay(160);
    mediaStore = mediaStore.filter((a) => a.id !== assetId);
  },
};

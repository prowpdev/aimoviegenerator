import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { movieService } from '../services/movieService';
import { sceneService } from '../services/sceneService';
import { useAuthStore } from '../stores/authStore';
import { useMovieStore } from '../stores/movieStore';
import type { CreateMoviePayload, MovieProject, MovieScene } from '../types';

export const movieKeys = {
  all: ['movies'] as const,
  detail: (id: string) => ['movies', id] as const,
  scenes: (id: string) => ['movies', id, 'scenes'] as const,
  assets: (id: string) => ['movies', id, 'assets'] as const,
  allAssets: ['assets'] as const,
  estimate: (duration: string, quality: string) => ['estimate', duration, quality] as const,
};

export function useMoviesQuery() {
  return useQuery({
    queryKey: movieKeys.all,
    queryFn: () => movieService.listMovies(),
    refetchInterval: (query) => {
      const list = query.state.data;
      if (!list) return false;
      const hasActive = list.some(
        (m) => m.status === 'queued' || m.status === 'generating' || m.status === 'rendering',
      );
      return hasActive ? 2500 : false;
    },
  });
}

export function useMovieQuery(movieId: string | undefined) {
  return useQuery({
    queryKey: movieKeys.detail(movieId || ''),
    queryFn: () => movieService.getMovie(movieId || ''),
    enabled: Boolean(movieId),
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      if (status === 'queued' || status === 'generating' || status === 'rendering') {
        return 2200;
      }
      return false;
    },
  });
}

export function useMovieScenesQuery(movieId: string | undefined) {
  return useQuery({
    queryKey: movieKeys.scenes(movieId || ''),
    queryFn: () => sceneService.listScenes(movieId || ''),
    enabled: Boolean(movieId),
  });
}

export function useMovieAssetsQuery(movieId: string | undefined) {
  return useQuery({
    queryKey: movieKeys.assets(movieId || ''),
    queryFn: () => movieService.getAssets(movieId || ''),
    enabled: Boolean(movieId),
  });
}

export function useAllAssetsQuery() {
  return useQuery({
    queryKey: movieKeys.allAssets,
    queryFn: () => movieService.listAllAssets(),
  });
}

export function useEstimateQuery(duration: CreateMoviePayload['duration'], quality: CreateMoviePayload['quality']) {
  return useQuery({
    queryKey: movieKeys.estimate(duration, quality),
    queryFn: () => movieService.getEstimate({ duration, quality }),
  });
}

export function useCreateAndGenerateMovie() {
  const qc = useQueryClient();
  const deductCredits = useAuthStore((s) => s.deductCredits);
  const addNotification = useMovieStore((s) => s.addNotification);

  return useMutation({
    mutationFn: async (payload: CreateMoviePayload) => {
      const created = await movieService.createMovie(payload);
      const started = await movieService.startGeneration(created.id);
      return started;
    },
    onSuccess: (movie) => {
      deductCredits(movie.estimatedCredits);
      addNotification({
        title: 'Production started',
        message: `${movie.title} is now queued for screenplay and storyboard generation.`,
        movieId: movie.id,
      });
      qc.invalidateQueries({ queryKey: movieKeys.all });
      qc.setQueryData(movieKeys.detail(movie.id), movie);
    },
  });
}

export function useDeleteMovie() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (movieId: string) => movieService.deleteMovie(movieId),
    onSuccess: (_, movieId) => {
      qc.setQueryData<MovieProject[]>(movieKeys.all, (prev) =>
        prev ? prev.filter((m) => m.id !== movieId) : prev,
      );
      qc.removeQueries({ queryKey: movieKeys.detail(movieId) });
      qc.invalidateQueries({ queryKey: movieKeys.allAssets });
    },
  });
}

export function useUpdateMovie(movieId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (patch: Partial<MovieProject>) => movieService.updateMovie(movieId, patch),
    onSuccess: (updated) => {
      qc.setQueryData(movieKeys.detail(movieId), updated);
      qc.invalidateQueries({ queryKey: movieKeys.all });
    },
  });
}

export function useStartMovieGeneration(movieId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => movieService.startGeneration(movieId),
    onSuccess: (updated) => {
      qc.setQueryData(movieKeys.detail(movieId), updated);
      qc.invalidateQueries({ queryKey: movieKeys.all });
    },
  });
}

export function useCancelMovieGeneration(movieId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => movieService.cancelGeneration(movieId),
    onSuccess: (updated) => {
      qc.setQueryData(movieKeys.detail(movieId), updated);
      qc.invalidateQueries({ queryKey: movieKeys.all });
    },
  });
}

export function useSceneMutations(movieId: string) {
  const qc = useQueryClient();

  const updateScene = useMutation({
    mutationFn: ({ sceneId, patch }: { sceneId: string; patch: Partial<MovieScene> }) =>
      sceneService.updateScene(sceneId, patch),
    onSuccess: (updated) => {
      qc.setQueryData<MovieScene[]>(movieKeys.scenes(movieId), (prev) =>
        prev ? prev.map((s) => (s.id === updated.id ? updated : s)) : [updated],
      );
    },
  });

  const regenerateScene = useMutation({
    mutationFn: (sceneId: string) => sceneService.regenerateScene(sceneId),
    onSuccess: (updated) => {
      qc.setQueryData<MovieScene[]>(movieKeys.scenes(movieId), (prev) =>
        prev ? prev.map((s) => (s.id === updated.id ? updated : s)) : [updated],
      );
    },
  });

  const addScene = useMutation({
    mutationFn: (scene: Omit<MovieScene, 'id' | 'movieId' | 'sceneNumber'>) =>
      sceneService.addScene(movieId, scene),
    onSuccess: (created) => {
      qc.setQueryData<MovieScene[]>(movieKeys.scenes(movieId), (prev) =>
        prev ? [...prev, created] : [created],
      );
    },
  });

  const deleteScene = useMutation({
    mutationFn: (sceneId: string) => sceneService.deleteScene(movieId, sceneId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: movieKeys.scenes(movieId) });
    },
  });

  const reorderScenes = useMutation({
    mutationFn: (orderedIds: string[]) => sceneService.reorderScenes(movieId, orderedIds),
    onSuccess: (next) => {
      qc.setQueryData(movieKeys.scenes(movieId), next);
    },
  });

  return { updateScene, regenerateScene, addScene, deleteScene, reorderScenes };
}

export function useDeleteAsset() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (assetId: string) => movieService.deleteAsset(assetId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: movieKeys.allAssets });
    },
  });
}

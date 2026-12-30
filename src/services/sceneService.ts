import type { MovieScene } from '../types';
import { apiClient, USE_MOCK_API } from './api';
import { mockBackend } from './mockBackend';

export const sceneService = {
  async listScenes(movieId: string): Promise<MovieScene[]> {
    if (USE_MOCK_API) return mockBackend.getMovieScenes(movieId);
    const { data } = await apiClient.get<MovieScene[]>(`/movies/${movieId}/scenes`);
    return data;
  },

  async updateScene(sceneId: string, patch: Partial<MovieScene>): Promise<MovieScene> {
    if (USE_MOCK_API) return mockBackend.updateScene(sceneId, patch);
    const { data } = await apiClient.put<MovieScene>(`/scenes/${sceneId}`, patch);
    return data;
  },

  async regenerateScene(sceneId: string): Promise<MovieScene> {
    if (USE_MOCK_API) return mockBackend.regenerateScene(sceneId);
    const { data } = await apiClient.post<MovieScene>(`/scenes/${sceneId}/regenerate`);
    return data;
  },

  async addScene(
    movieId: string,
    scene: Omit<MovieScene, 'id' | 'movieId' | 'sceneNumber'>,
  ): Promise<MovieScene> {
    if (USE_MOCK_API) return mockBackend.addScene(movieId, scene);
    const { data } = await apiClient.post<MovieScene>(`/movies/${movieId}/scenes`, scene);
    return data;
  },

  async deleteScene(movieId: string, sceneId: string): Promise<void> {
    if (USE_MOCK_API) return mockBackend.deleteScene(movieId, sceneId);
    await apiClient.delete(`/scenes/${sceneId}`);
  },

  async reorderScenes(movieId: string, orderedIds: string[]): Promise<MovieScene[]> {
    if (USE_MOCK_API) return mockBackend.reorderScenes(movieId, orderedIds);
    const { data } = await apiClient.put<MovieScene[]>(`/movies/${movieId}/scenes/reorder`, {
      sceneIds: orderedIds,
    });
    return data;
  },
};

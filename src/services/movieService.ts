import type {
  CreateMoviePayload,
  MediaAsset,
  MovieProject,
  MovieStatusResponse,
  ProductionEstimate,
} from '../types';
import { apiClient, USE_MOCK_API } from './api';
import { mockBackend } from './mockBackend';

export const movieService = {
  async listMovies(): Promise<MovieProject[]> {
    if (USE_MOCK_API) return mockBackend.listMovies();
    const { data } = await apiClient.get<MovieProject[]>('/movies');
    return data;
  },

  async getMovie(movieId: string): Promise<MovieProject> {
    if (USE_MOCK_API) return mockBackend.getMovie(movieId);
    const { data } = await apiClient.get<MovieProject>(`/movies/${movieId}`);
    return data;
  },

  async createMovie(payload: CreateMoviePayload): Promise<MovieProject> {
    if (USE_MOCK_API) return mockBackend.createMovie(payload);
    const { data } = await apiClient.post<MovieProject>('/movies/create', payload);
    return data;
  },

  async updateMovie(movieId: string, patch: Partial<MovieProject>): Promise<MovieProject> {
    if (USE_MOCK_API) return mockBackend.updateMovie(movieId, patch);
    const { data } = await apiClient.put<MovieProject>(`/movies/${movieId}`, patch);
    return data;
  },

  async deleteMovie(movieId: string): Promise<void> {
    if (USE_MOCK_API) return mockBackend.deleteMovie(movieId);
    await apiClient.delete(`/movies/${movieId}`);
  },

  async startGeneration(movieId: string): Promise<MovieProject> {
    if (USE_MOCK_API) return mockBackend.startGeneration(movieId);
    const { data } = await apiClient.post<MovieProject>(`/movies/${movieId}/generate`);
    return data;
  },

  async cancelGeneration(movieId: string): Promise<MovieProject> {
    if (USE_MOCK_API) return mockBackend.cancelGeneration(movieId);
    const { data } = await apiClient.post<MovieProject>(`/movies/${movieId}/cancel`);
    return data;
  },

  async getStatus(movieId: string): Promise<MovieStatusResponse> {
    if (USE_MOCK_API) return mockBackend.getMovieStatus(movieId);
    const { data } = await apiClient.get<MovieStatusResponse>(`/movies/${movieId}/status`);
    return data;
  },

  async getAssets(movieId: string): Promise<MediaAsset[]> {
    if (USE_MOCK_API) return mockBackend.getMovieAssets(movieId);
    const { data } = await apiClient.get<MediaAsset[]>(`/movies/${movieId}/assets`);
    return data;
  },

  async listAllAssets(): Promise<MediaAsset[]> {
    if (USE_MOCK_API) return mockBackend.listAllAssets();
    const { data } = await apiClient.get<MediaAsset[]>('/assets');
    return data;
  },

  async deleteAsset(assetId: string): Promise<void> {
    if (USE_MOCK_API) return mockBackend.deleteAsset(assetId);
    await apiClient.delete(`/assets/${assetId}`);
  },

  async getEstimate(payload: Pick<CreateMoviePayload, 'duration' | 'quality'>): Promise<ProductionEstimate> {
    if (USE_MOCK_API) return mockBackend.estimateProduction(payload);
    const { data } = await apiClient.post<ProductionEstimate>('/movies/estimate', payload);
    return data;
  },
};

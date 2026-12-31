import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { uploadService } from '../services/uploadService';
import type {
  PublishVideoRequest,
  SocialPlatform,
  UploadedVideo,
} from '../types/uploads';

export const uploadKeys = {
  videos: ['uploaded-videos'] as const,
  collections: ['upload-collections'] as const,
  accounts: ['social-accounts'] as const,
};

export function useUploadedVideosQuery() {
  return useQuery({
    queryKey: uploadKeys.videos,
    queryFn: () => uploadService.listVideos(),
    refetchInterval: (query) => {
      const data = query.state.data;
      if (!data) return false;
      const active = data.some((v) =>
        v.publishRecords.some((r) => r.status === 'uploading' || r.status === 'queued'),
      );
      return active ? 1000 : false;
    },
  });
}

export function useCollectionsQuery() {
  return useQuery({
    queryKey: uploadKeys.collections,
    queryFn: () => uploadService.listCollections(),
  });
}

export function useSocialAccountsQuery() {
  return useQuery({
    queryKey: uploadKeys.accounts,
    queryFn: () => uploadService.listSocialAccounts(),
  });
}

export function useUploadMutations() {
  const qc = useQueryClient();

  const createVideo = useMutation({
    mutationFn: (input: Omit<UploadedVideo, 'id' | 'createdAt' | 'updatedAt' | 'publishRecords'>) =>
      uploadService.createVideo(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: uploadKeys.videos }),
  });

  const updateVideo = useMutation({
    mutationFn: ({
      videoId,
      patch,
    }: {
      videoId: string;
      patch: Partial<Pick<UploadedVideo, 'title' | 'description' | 'collectionId' | 'tags'>>;
    }) => uploadService.updateVideo(videoId, patch),
    onSuccess: () => qc.invalidateQueries({ queryKey: uploadKeys.videos }),
  });

  const moveVideos = useMutation({
    mutationFn: ({ videoIds, collectionId }: { videoIds: string[]; collectionId: string }) =>
      uploadService.moveVideosToCollection(videoIds, collectionId),
    onSuccess: () => qc.invalidateQueries({ queryKey: uploadKeys.videos }),
  });

  const deleteVideos = useMutation({
    mutationFn: (videoIds: string[]) => uploadService.deleteVideos(videoIds),
    onSuccess: () => qc.invalidateQueries({ queryKey: uploadKeys.videos }),
  });

  const createCollection = useMutation({
    mutationFn: ({ name, description }: { name: string; description?: string }) =>
      uploadService.createCollection(name, description),
    onSuccess: () => qc.invalidateQueries({ queryKey: uploadKeys.collections }),
  });

  const renameCollection = useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) =>
      uploadService.renameCollection(id, name),
    onSuccess: () => qc.invalidateQueries({ queryKey: uploadKeys.collections }),
  });

  const deleteCollection = useMutation({
    mutationFn: (id: string) => uploadService.deleteCollection(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: uploadKeys.collections });
      qc.invalidateQueries({ queryKey: uploadKeys.videos });
    },
  });

  const publishVideo = useMutation({
    mutationFn: (req: PublishVideoRequest) => uploadService.publishVideo(req),
    onSuccess: () => qc.invalidateQueries({ queryKey: uploadKeys.videos }),
  });

  const retryPublish = useMutation({
    mutationFn: ({ videoId, recordId }: { videoId: string; recordId: string }) =>
      uploadService.retryPublishRecord(videoId, recordId),
    onSuccess: () => qc.invalidateQueries({ queryKey: uploadKeys.videos }),
  });

  const toggleSocialAccount = useMutation({
    mutationFn: (platform: SocialPlatform) => uploadService.toggleSocialAccount(platform),
    onSuccess: () => qc.invalidateQueries({ queryKey: uploadKeys.accounts }),
  });

  return {
    createVideo,
    updateVideo,
    moveVideos,
    deleteVideos,
    createCollection,
    renameCollection,
    deleteCollection,
    publishVideo,
    retryPublish,
    toggleSocialAccount,
  };
}

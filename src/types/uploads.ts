export type SocialPlatform = 'youtube' | 'facebook_reels';

export type PublishStatus =
  | 'uploading'
  | 'queued'
  | 'scheduled'
  | 'published'
  | 'failed';

export type VideoOrientation = 'landscape' | 'portrait' | 'square';

export interface VideoCollection {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
}

export interface ConnectedSocialAccount {
  platform: SocialPlatform;
  connected: boolean;
  displayName: string;
  handle: string;
  followersLabel?: string;
  connectedAt?: string;
}

export interface PublishRecord {
  id: string;
  videoId: string;
  platform: SocialPlatform;
  status: PublishStatus;
  progress: number;
  title: string;
  caption: string;
  visibility: string;
  scheduledFor?: string;
  publishedAt?: string;
  externalUrl?: string;
  isShort?: boolean;
  errorMessage?: string;
  updatedAt: string;
}

export interface UploadedVideo {
  id: string;
  title: string;
  description: string;
  fileName: string;
  fileSizeBytes: number;
  durationSec: number;
  width: number;
  height: number;
  orientation: VideoOrientation;
  format: string;
  thumbnailUrl: string;
  videoUrl?: string;
  isLocalObjectUrl?: boolean;
  collectionId: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  publishRecords: PublishRecord[];
}

export interface YouTubePublishPayload {
  title: string;
  description: string;
  visibility: 'Public' | 'Unlisted' | 'Private';
  category: string;
  tags: string[];
  isShort: boolean;
  madeForKids: boolean;
  scheduledFor?: string;
}

export interface FacebookReelsPublishPayload {
  pageName: string;
  caption: string;
  audience: 'Public' | 'Friends' | 'Only me';
  allowRemix: boolean;
  scheduledFor?: string;
}

export interface PublishVideoRequest {
  videoId: string;
  youtube?: YouTubePublishPayload;
  facebookReels?: FacebookReelsPublishPayload;
}

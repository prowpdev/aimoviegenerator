import type {
  ConnectedSocialAccount,
  PublishRecord,
  PublishVideoRequest,
  SocialPlatform,
  UploadedVideo,
  VideoCollection,
} from '../types/uploads';
import { STUDIO_ASSETS } from '../utils/assets';
import { apiClient, USE_MOCK_API } from './api';

const delay = (ms = 220) => new Promise((resolve) => setTimeout(resolve, ms));

const INITIAL_COLLECTIONS: VideoCollection[] = [
  {
    id: 'col_all_reels',
    name: 'Social Reels & Shorts',
    description: 'Vertical 9:16 cuts ready for Facebook Reels and YouTube Shorts.',
    createdAt: '2026-12-18T09:00:00Z',
  },
  {
    id: 'col_youtube_main',
    name: 'YouTube Exports',
    description: 'Widescreen final cuts and behind-the-scenes edits.',
    createdAt: '2026-12-20T14:30:00Z',
  },
  {
    id: 'col_raw_archive',
    name: 'Raw Cuts & Drafts',
    description: 'Uploaded footage waiting for review or scheduling.',
    createdAt: '2026-12-24T11:15:00Z',
  },
];

const INITIAL_ACCOUNTS: ConnectedSocialAccount[] = [
  {
    platform: 'youtube',
    connected: true,
    displayName: 'Maya Chen Films',
    handle: '@mayachenfilms',
    followersLabel: 'Ready in preview mode',
    connectedAt: '2026-12-12T10:00:00Z',
  },
  {
    platform: 'facebook_reels',
    connected: true,
    displayName: 'Studio Reels Page',
    handle: 'facebook.com/studioreelspage',
    followersLabel: 'Ready in preview mode',
    connectedAt: '2026-12-14T16:20:00Z',
  },
];

const INITIAL_UPLOADED_VIDEOS: UploadedVideo[] = [
  {
    id: 'upl_1',
    title: 'North Head Lighthouse — Final Cut',
    description: 'Full 16:9 master export ready for YouTube premiere with stereo dialogue mix.',
    fileName: 'lighthouse-final-master.mp4',
    fileSizeBytes: 284 * 1024 * 1024,
    durationSec: 150,
    width: 2560,
    height: 1440,
    orientation: 'landscape',
    format: 'MP4',
    thumbnailUrl: STUDIO_ASSETS.lighthouse,
    collectionId: 'col_youtube_main',
    tags: ['shortfilm', 'drama', 'lighthouse'],
    createdAt: '2026-12-29T16:40:00Z',
    updatedAt: '2026-12-30T14:20:00Z',
    publishRecords: [
      {
        id: 'pub_101',
        videoId: 'upl_1',
        platform: 'youtube',
        status: 'published',
        progress: 100,
        title: 'The Last Lighthouse | Short Film (2K)',
        caption: 'Full 16:9 master export ready for YouTube premiere.',
        visibility: 'Public',
        publishedAt: '2026-12-30T14:20:00Z',
        externalUrl: 'https://www.youtube.com/watch?v=example',
        isShort: false,
        updatedAt: '2026-12-30T14:20:00Z',
      },
    ],
  },
  {
    id: 'upl_2',
    title: 'Kyoto Rain Walk — Vertical Reel',
    description: 'Lantern-lit alley loop trimmed for mobile feeds and atmospheric reels.',
    fileName: 'kyoto-lanterns-reel.mp4',
    fileSizeBytes: 38 * 1024 * 1024,
    durationSec: 42,
    width: 1080,
    height: 1920,
    orientation: 'portrait',
    format: 'MP4',
    thumbnailUrl: STUDIO_ASSETS.kyoto,
    collectionId: 'col_all_reels',
    tags: ['kyoto', 'reels', 'cinematography'],
    createdAt: '2026-12-28T19:05:00Z',
    updatedAt: '2026-12-29T11:30:00Z',
    publishRecords: [
      {
        id: 'pub_102',
        videoId: 'upl_2',
        platform: 'facebook_reels',
        status: 'scheduled',
        progress: 100,
        title: 'Rain Over Gion Lane',
        caption: 'Evening rain under paper lanterns in Kyoto. #cinematography #reels',
        visibility: 'Public',
        scheduledFor: '2026-12-31T18:00',
        updatedAt: '2026-12-29T11:30:00Z',
      },
    ],
  },
  {
    id: 'upl_3',
    title: 'Orbital Deck Teaser Clip',
    description: 'Fast 35-second teaser slice featuring crescent Earth and ring station reveal.',
    fileName: 'orbital-teaser-vertical.mov',
    fileSizeBytes: 64 * 1024 * 1024,
    durationSec: 35,
    width: 1080,
    height: 1920,
    orientation: 'portrait',
    format: 'MOV',
    thumbnailUrl: STUDIO_ASSETS.orbital,
    collectionId: 'col_all_reels',
    tags: ['scifi', 'shorts', 'teaser'],
    createdAt: '2026-12-30T10:15:00Z',
    updatedAt: '2026-12-30T10:15:00Z',
    publishRecords: [],
  },
  {
    id: 'upl_4',
    title: 'Viaduct Midnight Express B-Roll',
    description: 'Atmospheric night train footage pulled for grading and sound design check.',
    fileName: 'viaduct-broll-raw.mp4',
    fileSizeBytes: 112 * 1024 * 1024,
    durationSec: 78,
    width: 1920,
    height: 1080,
    orientation: 'landscape',
    format: 'MP4',
    thumbnailUrl: STUDIO_ASSETS.express,
    collectionId: 'col_raw_archive',
    tags: ['thriller', 'broll'],
    createdAt: '2026-12-26T22:12:00Z',
    updatedAt: '2026-12-27T08:05:00Z',
    publishRecords: [
      {
        id: 'pub_103',
        videoId: 'upl_4',
        platform: 'youtube',
        status: 'failed',
        progress: 45,
        title: 'Viaduct Midnight Express — Teaser',
        caption: 'First assembly teaser.',
        visibility: 'Unlisted',
        errorMessage: 'Upload interrupted during processing. Retry to push again.',
        updatedAt: '2026-12-27T08:05:00Z',
      },
    ],
  },
  {
    id: 'upl_5',
    title: 'Alpine Airship Intro Sequence',
    description: 'Golden-hour 3D animation opening cut ready for multi-platform publishing.',
    fileName: 'clockwork-valley-intro.mp4',
    fileSizeBytes: 91 * 1024 * 1024,
    durationSec: 54,
    width: 1080,
    height: 1080,
    orientation: 'square',
    format: 'MP4',
    thumbnailUrl: STUDIO_ASSETS.clockwork,
    collectionId: 'col_youtube_main',
    tags: ['animation', 'fantasy', 'intro'],
    createdAt: '2026-12-25T15:30:00Z',
    updatedAt: '2026-12-25T15:30:00Z',
    publishRecords: [],
  },
];

let collectionsStore: VideoCollection[] = structuredClone(INITIAL_COLLECTIONS);
let videosStore: UploadedVideo[] = structuredClone(INITIAL_UPLOADED_VIDEOS);
let accountsStore: ConnectedSocialAccount[] = structuredClone(INITIAL_ACCOUNTS);

const publishTimers = new Map<string, number>();

function runSimulatedPublish(videoId: string, recordId: string) {
  const existing = publishTimers.get(recordId);
  if (existing !== undefined) window.clearInterval(existing);

  const timer = window.setInterval(() => {
    const video = videosStore.find((v) => v.id === videoId);
    const rec = video?.publishRecords.find((r) => r.id === recordId);
    if (!video || !rec || rec.status === 'published' || rec.status === 'scheduled' || rec.status === 'failed') {
      window.clearInterval(timer);
      publishTimers.delete(recordId);
      return;
    }

    const next = Math.min(100, rec.progress + 28);
    rec.progress = next;
    rec.updatedAt = new Date().toISOString();

    if (next < 100) {
      rec.status = 'uploading';
    } else if (rec.scheduledFor) {
      rec.status = 'scheduled';
      window.clearInterval(timer);
      publishTimers.delete(recordId);
    } else {
      rec.status = 'published';
      rec.publishedAt = new Date().toISOString();
      rec.externalUrl =
        rec.platform === 'youtube'
          ? 'https://www.youtube.com/watch?v=example'
          : 'https://www.facebook.com/reel/example';
      window.clearInterval(timer);
      publishTimers.delete(recordId);
    }

    video.updatedAt = new Date().toISOString();
  }, 900);

  publishTimers.set(recordId, timer);
}

export const uploadService = {
  async listVideos(): Promise<UploadedVideo[]> {
    if (!USE_MOCK_API) {
      const { data } = await apiClient.get<UploadedVideo[]>('/uploads/videos');
      return data;
    }
    await delay(180);
    return structuredClone(videosStore).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  },

  async listCollections(): Promise<VideoCollection[]> {
    if (!USE_MOCK_API) {
      const { data } = await apiClient.get<VideoCollection[]>('/uploads/collections');
      return data;
    }
    await delay(120);
    return structuredClone(collectionsStore);
  },

  async listSocialAccounts(): Promise<ConnectedSocialAccount[]> {
    if (!USE_MOCK_API) {
      const { data } = await apiClient.get<ConnectedSocialAccount[]>('/social/accounts');
      return data;
    }
    await delay(120);
    return structuredClone(accountsStore);
  },

  async toggleSocialAccount(platform: SocialPlatform): Promise<ConnectedSocialAccount> {
    if (!USE_MOCK_API) {
      const { data } = await apiClient.post<ConnectedSocialAccount>(`/social/accounts/${platform}/toggle`);
      return data;
    }
    await delay(200);
    const acc = accountsStore.find((a) => a.platform === platform);
    if (!acc) throw new Error('Account not found.');
    acc.connected = !acc.connected;
    acc.connectedAt = acc.connected ? new Date().toISOString() : undefined;
    return structuredClone(acc);
  },

  async createVideo(
    input: Omit<UploadedVideo, 'id' | 'createdAt' | 'updatedAt' | 'publishRecords'>,
  ): Promise<UploadedVideo> {
    if (!USE_MOCK_API) {
      const { data } = await apiClient.post<UploadedVideo>('/uploads/videos', input);
      return data;
    }
    await delay(200);
    const now = new Date().toISOString();
    const created: UploadedVideo = {
      ...input,
      id: `upl_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      createdAt: now,
      updatedAt: now,
      publishRecords: [],
    };
    videosStore = [created, ...videosStore];
    return structuredClone(created);
  },

  async updateVideo(
    videoId: string,
    patch: Partial<Pick<UploadedVideo, 'title' | 'description' | 'collectionId' | 'tags'>>,
  ): Promise<UploadedVideo> {
    if (!USE_MOCK_API) {
      const { data } = await apiClient.put<UploadedVideo>(`/uploads/videos/${videoId}`, patch);
      return data;
    }
    await delay(160);
    const idx = videosStore.findIndex((v) => v.id === videoId);
    if (idx === -1) throw new Error('Video not found.');
    videosStore[idx] = {
      ...videosStore[idx],
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    return structuredClone(videosStore[idx]);
  },

  async moveVideosToCollection(videoIds: string[], collectionId: string): Promise<void> {
    if (!USE_MOCK_API) {
      await apiClient.post('/uploads/videos/move', { videoIds, collectionId });
      return;
    }
    await delay(160);
    const idSet = new Set(videoIds);
    const now = new Date().toISOString();
    videosStore = videosStore.map((v) =>
      idSet.has(v.id) ? { ...v, collectionId, updatedAt: now } : v,
    );
  },

  async deleteVideos(videoIds: string[]): Promise<void> {
    if (!USE_MOCK_API) {
      await apiClient.post('/uploads/videos/delete-batch', { videoIds });
      return;
    }
    await delay(180);
    const idSet = new Set(videoIds);
    videosStore.forEach((v) => {
      if (idSet.has(v.id) && v.videoUrl && v.isLocalObjectUrl) {
        URL.revokeObjectURL(v.videoUrl);
      }
      if (idSet.has(v.id)) {
        v.publishRecords.forEach((r) => {
          const t = publishTimers.get(r.id);
          if (t !== undefined) {
            window.clearInterval(t);
            publishTimers.delete(r.id);
          }
        });
      }
    });
    videosStore = videosStore.filter((v) => !idSet.has(v.id));
  },

  async createCollection(name: string, description?: string): Promise<VideoCollection> {
    if (!USE_MOCK_API) {
      const { data } = await apiClient.post<VideoCollection>('/uploads/collections', {
        name,
        description,
      });
      return data;
    }
    await delay(160);
    const created: VideoCollection = {
      id: `col_${Date.now()}`,
      name: name.trim(),
      description: description?.trim(),
      createdAt: new Date().toISOString(),
    };
    collectionsStore = [...collectionsStore, created];
    return structuredClone(created);
  },

  async renameCollection(collectionId: string, name: string): Promise<VideoCollection> {
    if (!USE_MOCK_API) {
      const { data } = await apiClient.put<VideoCollection>(`/uploads/collections/${collectionId}`, {
        name,
      });
      return data;
    }
    await delay(140);
    const col = collectionsStore.find((c) => c.id === collectionId);
    if (!col) throw new Error('Collection not found.');
    col.name = name.trim();
    return structuredClone(col);
  },

  async deleteCollection(collectionId: string): Promise<void> {
    if (!USE_MOCK_API) {
      await apiClient.delete(`/uploads/collections/${collectionId}`);
      return;
    }
    await delay(160);
    collectionsStore = collectionsStore.filter((c) => c.id !== collectionId);
    const fallbackId = collectionsStore[0]?.id || 'col_raw_archive';
    videosStore = videosStore.map((v) =>
      v.collectionId === collectionId ? { ...v, collectionId: fallbackId } : v,
    );
  },

  async publishVideo(req: PublishVideoRequest): Promise<PublishRecord[]> {
    if (!USE_MOCK_API) {
      const { data } = await apiClient.post<PublishRecord[]>('/social/publish', req);
      return data;
    }
    await delay(220);
    const video = videosStore.find((v) => v.id === req.videoId);
    if (!video) throw new Error('Video not found.');

    const created: PublishRecord[] = [];
    const now = new Date().toISOString();

    if (req.youtube) {
      const rec: PublishRecord = {
        id: `pub_${Date.now()}_yt`,
        videoId: video.id,
        platform: 'youtube',
        status: 'uploading',
        progress: 14,
        title: req.youtube.title,
        caption: req.youtube.description,
        visibility: req.youtube.visibility,
        isShort: req.youtube.isShort,
        scheduledFor: req.youtube.scheduledFor || undefined,
        updatedAt: now,
      };
      video.publishRecords = [rec, ...video.publishRecords.filter((r) => r.platform !== 'youtube')];
      created.push(rec);
      runSimulatedPublish(video.id, rec.id);
    }

    if (req.facebookReels) {
      const rec: PublishRecord = {
        id: `pub_${Date.now()}_fb`,
        videoId: video.id,
        platform: 'facebook_reels',
        status: 'uploading',
        progress: 18,
        title: video.title,
        caption: req.facebookReels.caption,
        visibility: req.facebookReels.audience,
        scheduledFor: req.facebookReels.scheduledFor || undefined,
        updatedAt: now,
      };
      video.publishRecords = [
        rec,
        ...video.publishRecords.filter((r) => r.platform !== 'facebook_reels'),
      ];
      created.push(rec);
      runSimulatedPublish(video.id, rec.id);
    }

    video.updatedAt = now;
    return structuredClone(created);
  },

  async retryPublishRecord(videoId: string, recordId: string): Promise<PublishRecord> {
    if (!USE_MOCK_API) {
      const { data } = await apiClient.post<PublishRecord>(
        `/social/publish/${recordId}/retry`,
      );
      return data;
    }
    await delay(180);
    const video = videosStore.find((v) => v.id === videoId);
    const rec = video?.publishRecords.find((r) => r.id === recordId);
    if (!video || !rec) throw new Error('Publish job not found.');
    rec.status = 'uploading';
    rec.progress = 20;
    rec.errorMessage = undefined;
    rec.updatedAt = new Date().toISOString();
    runSimulatedPublish(video.id, rec.id);
    return structuredClone(rec);
  },
};

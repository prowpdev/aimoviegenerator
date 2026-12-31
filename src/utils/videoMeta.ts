import type { VideoOrientation } from '../types/uploads';

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  let val = bytes;
  let unit = 0;
  while (val >= 1024 && unit < units.length - 1) {
    val /= 1024;
    unit += 1;
  }
  return `${val >= 100 || unit === 0 ? val.toFixed(0) : val.toFixed(1)} ${units[unit]}`;
}

export function getOrientation(width: number, height: number): VideoOrientation {
  if (!width || !height) return 'landscape';
  const ratio = width / height;
  if (ratio < 0.85) return 'portrait';
  if (ratio > 1.15) return 'landscape';
  return 'square';
}

export function getOrientationLabel(orientation: VideoOrientation): string {
  if (orientation === 'portrait') return '9:16 Portrait';
  if (orientation === 'square') return '1:1 Square';
  return '16:9 Landscape';
}

export function getAspectRatioClass(orientation: VideoOrientation): string {
  if (orientation === 'portrait') return 'aspect-[9/16]';
  if (orientation === 'square') return 'aspect-square';
  return 'aspect-video';
}

export interface ExtractedVideoMeta {
  durationSec: number;
  width: number;
  height: number;
  orientation: VideoOrientation;
  thumbnailUrl: string;
  format: string;
}

/**
 * Reads duration, natural resolution, and captures a first-frame thumbnail
 * directly in the browser using HTML5 video + canvas.
 */
export function extractVideoMetadata(
  file: File,
  objectUrl: string,
): Promise<ExtractedVideoMeta> {
  const ext = file.name.split('.').pop()?.toUpperCase() || 'MP4';

  return new Promise((resolve) => {
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.muted = true;
    video.playsInline = true;
    video.src = objectUrl;

    let settled = false;
    const finish = (meta: ExtractedVideoMeta) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      video.removeAttribute('src');
      video.load();
      resolve(meta);
    };

    const timer = window.setTimeout(() => {
      finish({
        durationSec: 0,
        width: 1920,
        height: 1080,
        orientation: 'landscape',
        thumbnailUrl: '',
        format: ext,
      });
    }, 4000);

    video.onloadedmetadata = () => {
      const durationSec = Number.isFinite(video.duration) ? Math.round(video.duration) : 0;
      const width = video.videoWidth || 1920;
      const height = video.videoHeight || 1080;
      const orientation = getOrientation(width, height);

      // Seek briefly past frame 0 so black fade-ins don't yield a blank thumbnail
      const seekTarget = durationSec > 1 ? Math.min(1, durationSec * 0.1) : 0;
      video.currentTime = seekTarget;

      video.onseeked = () => {
        let thumbnailUrl = '';
        try {
          const canvas = document.createElement('canvas');
          const maxDim = 720;
          const scale = Math.min(1, maxDim / Math.max(width, height));
          canvas.width = Math.max(1, Math.round(width * scale));
          canvas.height = Math.max(1, Math.round(height * scale));
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            thumbnailUrl = canvas.toDataURL('image/jpeg', 0.82);
          }
        } catch {
          thumbnailUrl = '';
        }

        finish({
          durationSec,
          width,
          height,
          orientation,
          thumbnailUrl,
          format: ext,
        });
      };

      video.onerror = () => {
        finish({
          durationSec,
          width,
          height,
          orientation,
          thumbnailUrl: '',
          format: ext,
        });
      };
    };

    video.onerror = () => {
      finish({
        durationSec: 0,
        width: 1920,
        height: 1080,
        orientation: 'landscape',
        thumbnailUrl: '',
        format: ext,
      });
    };
  });
}

export function cleanFileTitle(fileName: string): string {
  return fileName
    .replace(/\.[^/.]+$/, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

import { OfflineTrackRecord } from '../types';

const AUDIO_CACHE_NAME = 'alquran-offline-audio-v1';
const META_STORAGE_KEY = 'alquran_offline_tracks_v1';

export function padSurah3(num: number): string {
  return String(num).padStart(3, '0');
}

export function buildSurahAudioUrl(server: string, surahNumber: number): string {
  const base = server.endsWith('/') ? server : `${server}/`;
  return `${base}${padSurah3(surahNumber)}.mp3`;
}

export function buildShatibiyyahAudioUrl(archiveId: string, filename: string): string {
  return `https://archive.org/download/${encodeURIComponent(archiveId)}/${encodeURIComponent(filename)}`;
}

export function isSurahAvailableForReciter(surahList: string, surahNumber: number): boolean {
  if (!surahList) return true;
  const parts = surahList.split(',').map((s) => Number(s.trim()));
  return parts.includes(surahNumber);
}

export function getOfflineRecords(): Record<string, OfflineTrackRecord> {
  try {
    const raw = localStorage.getItem(META_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveOfflineRecords(records: Record<string, OfflineTrackRecord>): void {
  try {
    localStorage.setItem(META_STORAGE_KEY, JSON.stringify(records));
  } catch {
    // Ignore quota warnings
  }
}

export function getTotalOfflineBytes(): number {
  const records = getOfflineRecords();
  return Object.values(records).reduce((sum, r) => sum + (r.sizeBytes || 0), 0);
}

export function formatBytes(bytes: number): string {
  if (bytes <= 0) return '0 MB';
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

export async function isTrackDownloaded(key: string): Promise<boolean> {
  const records = getOfflineRecords();
  return Boolean(records[key]);
}

export async function getPlayableAudioSrc(key: string, remoteUrl: string): Promise<string> {
  if (typeof caches !== 'undefined') {
    try {
      const cache = await caches.open(AUDIO_CACHE_NAME);
      const cached = await cache.match(remoteUrl);
      if (cached) {
        const blob = await cached.blob();
        return URL.createObjectURL(blob);
      }
    } catch {
      // Fallback to remote URL
    }
  }
  return remoteUrl;
}

export async function downloadTrackOffline(
  record: Omit<OfflineTrackRecord, 'sizeBytes' | 'downloadedAt'>,
  onProgress?: (pct: number) => void
): Promise<OfflineTrackRecord> {
  if (typeof caches === 'undefined') {
    throw new Error('Offline caching is not supported in this browser.');
  }

  const response = await fetch(record.url, { mode: 'cors' });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  const contentLength = Number(response.headers.get('content-length') || 0);
  let blob: Blob;

  if (response.body && contentLength > 0 && onProgress) {
    const reader = response.body.getReader();
    const chunks: Uint8Array[] = [];
    let received = 0;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        chunks.push(value);
        received += value.length;
        onProgress(Math.min(99, Math.round((received / contentLength) * 100)));
      }
    }
    const merged = new Uint8Array(received);
    let offset = 0;
    for (const chunk of chunks) {
      merged.set(chunk, offset);
      offset += chunk.length;
    }
    blob = new Blob([merged], { type: response.headers.get('content-type') || 'audio/mpeg' });
  } else {
    blob = await response.blob();
  }

  const cache = await caches.open(AUDIO_CACHE_NAME);
  await cache.put(
    record.url,
    new Response(blob, {
      status: 200,
      headers: {
        'Content-Type': blob.type || 'audio/mpeg',
        'Content-Length': String(blob.size),
      },
    })
  );

  const saved: OfflineTrackRecord = {
    ...record,
    sizeBytes: blob.size,
    downloadedAt: Date.now(),
  };

  const all = getOfflineRecords();
  all[record.key] = saved;
  saveOfflineRecords(all);
  onProgress?.(100);
  return saved;
}

export async function removeOfflineTrack(key: string): Promise<void> {
  const all = getOfflineRecords();
  const target = all[key];
  if (!target) return;
  if (typeof caches !== 'undefined') {
    try {
      const cache = await caches.open(AUDIO_CACHE_NAME);
      await cache.delete(target.url);
    } catch {
      // Ignore cache delete errors
    }
  }
  delete all[key];
  saveOfflineRecords(all);
}

export async function clearAllOfflineTracks(): Promise<void> {
  if (typeof caches !== 'undefined') {
    try {
      await caches.delete(AUDIO_CACHE_NAME);
    } catch {
      // Ignore
    }
  }
  saveOfflineRecords({});
}

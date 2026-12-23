import { OfflineTrackRecord } from '../types';

const AUDIO_CACHE_NAME = 'alquran-offline-audio-v1';
const META_STORAGE_KEY = 'alquran_offline_tracks_v1';
const RANGE_CHUNK_COUNT = 4; // 4 parallel TCP streams per large MP3 file
const MIN_RANGE_BYTES = 512 * 1024; // 512 KB threshold for multi-segment download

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

export async function getPlayableAudioSrc(_key: string, remoteUrl: string): Promise<string> {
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

async function fetchWithRetry(
  url: string,
  init: RequestInit,
  retries = 2
): Promise<Response> {
  let lastErr: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, init);
      if (res.ok) return res;
      if (res.status >= 400 && res.status < 500 && res.status !== 429) {
        throw new Error(`HTTP ${res.status}`);
      }
      lastErr = new Error(`HTTP ${res.status}`);
    } catch (err) {
      lastErr = err;
    }
    if (attempt < retries) {
      await new Promise((r) => setTimeout(r, 350 * (attempt + 1)));
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error('Download failed');
}

/**
 * Turbo multi-connection HTTP Range download:
 * Splits files >= 512 KB into 4 parallel range segments when server supports Accept-Ranges: bytes.
 * Falls back transparently to single-stream fetch with live progress & retries.
 */
async function fetchAudioBlobTurbo(
  url: string,
  onProgress?: (pct: number) => void
): Promise<Blob> {
  // Fast HEAD probe to check size & Range support
  let totalSize = 0;
  let supportsRanges = false;
  let contentType = 'audio/mpeg';

  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 4500);
    const head = await fetch(url, {
      method: 'HEAD',
      mode: 'cors',
      signal: controller.signal,
    });
    window.clearTimeout(timer);
    if (head.ok) {
      totalSize = Number(head.headers.get('content-length') || 0);
      const acceptRanges = (head.headers.get('accept-ranges') || '').toLowerCase();
      supportsRanges = acceptRanges.includes('bytes');
      contentType = head.headers.get('content-type') || 'audio/mpeg';
    }
  } catch {
    // HEAD blocked or slow — continue with standard fetch below
  }

  // Multi-segment parallel download for fast speeds on mobile networks
  if (supportsRanges && totalSize >= MIN_RANGE_BYTES) {
    try {
      const partSize = Math.ceil(totalSize / RANGE_CHUNK_COUNT);
      const loadedPerPart = new Array<number>(RANGE_CHUNK_COUNT).fill(0);

      const reportProgress = () => {
        if (!onProgress) return;
        const sum = loadedPerPart.reduce((a, b) => a + b, 0);
        onProgress(Math.min(99, Math.max(1, Math.round((sum / totalSize) * 100))));
      };

      const segmentPromises = Array.from({ length: RANGE_CHUNK_COUNT }, async (_, idx) => {
        const start = idx * partSize;
        if (start >= totalSize) return new Uint8Array(0);
        const end = Math.min(totalSize - 1, start + partSize - 1);

        const res = await fetchWithRetry(url, {
          mode: 'cors',
          headers: { Range: `bytes=${start}-${end}` },
        });
        if (res.status !== 206 && res.status !== 200) {
          throw new Error(`Range HTTP ${res.status}`);
        }
        // If server ignored Range and returned full 200 on first part, abort multi-range fallback
        if (idx > 0 && res.status === 200) {
          throw new Error('Server returned full body instead of 206');
        }

        if (res.body && onProgress) {
          const reader = res.body.getReader();
          const chunks: Uint8Array[] = [];
          let received = 0;
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            if (value) {
              chunks.push(value);
              received += value.length;
              loadedPerPart[idx] = received;
              reportProgress();
            }
          }
          const merged = new Uint8Array(received);
          let off = 0;
          for (const ch of chunks) {
            merged.set(ch, off);
            off += ch.length;
          }
          return merged;
        }

        const buf = new Uint8Array(await res.arrayBuffer());
        loadedPerPart[idx] = buf.length;
        reportProgress();
        return buf;
      });

      const parts = await Promise.all(segmentPromises);
      const totalBytes = parts.reduce((sum, p) => sum + p.length, 0);
      if (totalBytes === totalSize) {
        return new Blob(parts, { type: contentType });
      }
    } catch {
      // Fall back cleanly to single-stream download below
    }
  }

  // Fallback: single-stream CORS fetch with retry & live progress
  const response = await fetchWithRetry(url, { mode: 'cors' });
  const contentLength = Number(response.headers.get('content-length') || totalSize || 0);
  const type = response.headers.get('content-type') || contentType || 'audio/mpeg';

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
        onProgress(Math.min(99, Math.max(1, Math.round((received / contentLength) * 100))));
      }
    }
    const merged = new Uint8Array(received);
    let offset = 0;
    for (const chunk of chunks) {
      merged.set(chunk, offset);
      offset += chunk.length;
    }
    return new Blob([merged], { type });
  }

  const blob = await response.blob();
  return new Blob([blob], { type: blob.type || type });
}

export async function downloadTrackOffline(
  record: Omit<OfflineTrackRecord, 'sizeBytes' | 'downloadedAt'>,
  onProgress?: (pct: number) => void
): Promise<OfflineTrackRecord> {
  if (typeof caches === 'undefined') {
    throw new Error('Offline caching is not supported in this browser.');
  }

  const blob = await fetchAudioBlobTurbo(record.url, onProgress);
  if (blob.size < 1024) {
    throw new Error('Downloaded audio file appears empty');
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

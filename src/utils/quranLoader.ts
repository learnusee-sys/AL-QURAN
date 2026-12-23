import { AyahItem } from '../types';
import fallbackRaw from '../data/surahFallback.json';

interface FallbackEntry {
  uthmani: AyahItem[];
  tajweed: Array<{ numberInSurah: number; text: string }>;
}

const FALLBACK_DATA = fallbackRaw as Record<string, FallbackEntry>;
const CACHE_PREFIX = 'alquran_text_v1_';

export async function loadSurahAyahs(surahNumber: number): Promise<{ ayahs: AyahItem[]; source: 'live' | 'cache' | 'bundled' }> {
  const cacheKey = `${CACHE_PREFIX}${surahNumber}`;

  // 1. Check localStorage cache for instant zero-latency offline reading
  try {
    const cached = localStorage.getItem(cacheKey);
    if (cached) {
      const parsed = JSON.parse(cached) as AyahItem[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return { ayahs: parsed, source: 'cache' };
      }
    }
  } catch {
    // Continue to network fetch
  }

  // 2. Fetch both authentic Uthmani + Tajweed editions from api.alquran.cloud
  try {
    const [uRes, tRes] = await Promise.all([
      fetch(`https://api.alquran.cloud/v1/surah/${surahNumber}/quran-uthmani`),
      fetch(`https://api.alquran.cloud/v1/surah/${surahNumber}/quran-tajweed`),
    ]);
    if (uRes.ok) {
      const uJson = await uRes.json();
      const tJson = tRes.ok ? await tRes.json() : null;
      const tMap = new Map<number, string>();
      if (tJson?.data?.ayahs) {
        for (const ta of tJson.data.ayahs) {
          tMap.set(ta.numberInSurah, ta.text);
        }
      }
      const ayahs: AyahItem[] = (uJson.data?.ayahs || []).map((a: Record<string, unknown>) => ({
        numberInSurah: Number(a.numberInSurah),
        text: String(a.text || ''),
        tajweedText: tMap.get(Number(a.numberInSurah)),
        page: Number(a.page || 1),
        juz: Number(a.juz || 1),
        hizbQuarter: Number(a.hizbQuarter || 1),
      }));

      if (ayahs.length > 0) {
        try {
          localStorage.setItem(cacheKey, JSON.stringify(ayahs));
        } catch {
          // Ignore storage quota full on huge surahs
        }
        return { ayahs, source: 'live' };
      }
    }
  } catch {
    // Fall through to bundled offline fallback
  }

  // 3. Use bundled fallback if available
  const fb = FALLBACK_DATA[String(surahNumber)];
  if (fb) {
    const tMap = new Map(fb.tajweed.map((t) => [t.numberInSurah, t.text]));
    const ayahs: AyahItem[] = fb.uthmani.map((u) => ({
      ...u,
      tajweedText: tMap.get(u.numberInSurah),
    }));
    return { ayahs, source: 'bundled' };
  }

  throw new Error('تعذر تحميل السورة حالياً. يرجى التحقق من الاتصال بالإنترنت.');
}

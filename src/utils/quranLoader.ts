import { AyahItem } from '../types';
import fallbackRaw from '../data/surahFallback.json';

interface FallbackEntry {
  uthmani: AyahItem[];
  tajweed: Array<{ numberInSurah: number; text: string }>;
}

// Compact tuple format stored in public/data/quran-full.json:
// [numberInSurah, page, juz, uthmaniText, tajweedText]
type CompactAyah = [number, number, number, string, string];
type FullQuranPayload = CompactAyah[][];

const FALLBACK_DATA = fallbackRaw as Record<string, FallbackEntry>;
const FULL_QURAN_URL = 'data/quran-full.json';
const TEXT_CACHE_NAME = 'alquran-text-offline-v1';

let memoryFullQuran: FullQuranPayload | null = null;
let inflightLoad: Promise<FullQuranPayload | null> | null = null;

// Universal Basmalah stripper matching api.alquran.cloud Uthmani & Tajweed variants
const BASMALAH_PLAIN_RE =
  /^\uFEFF?\s*بِسْمِ\s+[ٱا]لل[\u064B-\u065F\u0670]*هِ\s+[ٱا]لر[\u064B-\u065F\u0670]*حْمَ[\u0640\u064B-\u065F\u0670]*نِ\s+[ٱا]لر[\u064B-\u065F\u0670]*حِيمِ\s*/;

export function stripLeadingBasmalah(
  text: string,
  surahNumber: number,
  isTajweed: boolean
): string {
  const cleanBom = text.replace(/^\uFEFF+/, '').trimStart();
  if (surahNumber === 1 || surahNumber === 9) return cleanBom;

  if (isTajweed) {
    const looksLikeBasmalah =
      cleanBom.startsWith('بِسْمِ') ||
      cleanBom.startsWith('بِ[') ||
      (/^\s*بِ/.test(cleanBom) && cleanBom.slice(0, 120).includes('حِيمِ'));
    if (looksLikeBasmalah) {
      const m = cleanBom.match(
        /^.{1,220}?ر[\u064B-\u065F\u0670]*ح[\u064B-\u065F\u0670]*ي[\u064B-\u065F\u0670]*مِ\s*/
      );
      if (m) {
        const rest = cleanBom.slice(m[0].length).trim();
        if (rest.length > 0) return rest;
      }
    }
    return cleanBom;
  }

  const stripped = cleanBom.replace(BASMALAH_PLAIN_RE, '').trim();
  return stripped.length > 0 ? stripped : cleanBom;
}

/**
 * Loads the complete 114-surah / 604-page Quran (both Uthmani & full Tajweed markup)
 * from the bundled offline asset once into memory + Cache Storage.
 * Zero internet required on first launch or afterwards.
 */
export async function preloadFullQuran(): Promise<FullQuranPayload | null> {
  if (memoryFullQuran) return memoryFullQuran;
  if (inflightLoad) return inflightLoad;

  inflightLoad = (async () => {
    try {
      // 1. Check Cache Storage first for instant offline hit
      if (typeof caches !== 'undefined') {
        try {
          const cache = await caches.open(TEXT_CACHE_NAME);
          const cached = await cache.match(FULL_QURAN_URL);
          if (cached) {
            const parsed = (await cached.json()) as FullQuranPayload;
            if (Array.isArray(parsed) && parsed.length === 114) {
              memoryFullQuran = parsed;
              return parsed;
            }
          }
        } catch {
          // Continue to local asset fetch
        }
      }

      // 2. Fetch bundled local JSON asset (packaged inside app & precached by SW)
      const res = await fetch(FULL_QURAN_URL);
      if (res.ok) {
        // Store clone in Cache Storage so it stays permanently available offline
        if (typeof caches !== 'undefined') {
          try {
            const clone = res.clone();
            const cache = await caches.open(TEXT_CACHE_NAME);
            await cache.put(FULL_QURAN_URL, clone);
          } catch {
            // Ignore cache quota warning
          }
        }
        const parsed = (await res.json()) as FullQuranPayload;
        if (Array.isArray(parsed) && parsed.length === 114) {
          memoryFullQuran = parsed;
          return parsed;
        }
      }
    } catch {
      // Fall through to fallback
    } finally {
      inflightLoad = null;
    }
    return null;
  })();

  return inflightLoad;
}

export async function loadSurahAyahs(
  surahNumber: number
): Promise<{ ayahs: AyahItem[]; source: 'offline' | 'live' | 'bundled' }> {
  const full = await preloadFullQuran();
  if (full && full[surahNumber - 1]) {
    const ayahs: AyahItem[] = full[surahNumber - 1].map(([num, page, juz, ut, tt]) => ({
      numberInSurah: num,
      page,
      juz,
      text: num === 1 ? stripLeadingBasmalah(ut, surahNumber, false) : ut,
      tajweedText: tt
        ? num === 1
          ? stripLeadingBasmalah(tt, surahNumber, true)
          : tt
        : undefined,
    }));
    return { ayahs, source: 'offline' };
  }

  // Fallback to live API only if bundled file could not be read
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
          tMap.set(ta.numberInSurah, String(ta.text || ''));
        }
      }
      const ayahs: AyahItem[] = (uJson.data?.ayahs || []).map((a: Record<string, unknown>) => {
        const num = Number(a.numberInSurah);
        const rawU = String(a.text || '');
        const rawT = tMap.get(num);
        return {
          numberInSurah: num,
          text:
            num === 1
              ? stripLeadingBasmalah(rawU, surahNumber, false)
              : rawU.replace(/^\uFEFF+/, ''),
          tajweedText: rawT
            ? num === 1
              ? stripLeadingBasmalah(rawT, surahNumber, true)
              : rawT.replace(/^\uFEFF+/, '')
            : undefined,
          page: Number(a.page || 1),
          juz: Number(a.juz || 1),
          hizbQuarter: Number(a.hizbQuarter || 1),
        };
      });
      if (ayahs.length > 0) return { ayahs, source: 'live' };
    }
  } catch {
    // Fall through to small bundled fallback
  }

  const fb = FALLBACK_DATA[String(surahNumber)];
  if (fb) {
    const tMap = new Map(fb.tajweed.map((t) => [t.numberInSurah, t.text]));
    const ayahs: AyahItem[] = fb.uthmani.map((u) => {
      const rawT = tMap.get(u.numberInSurah);
      return {
        ...u,
        text:
          u.numberInSurah === 1
            ? stripLeadingBasmalah(u.text, surahNumber, false)
            : u.text.replace(/^\uFEFF+/, ''),
        tajweedText: rawT
          ? u.numberInSurah === 1
            ? stripLeadingBasmalah(rawT, surahNumber, true)
            : rawT.replace(/^\uFEFF+/, '')
          : undefined,
      };
    });
    return { ayahs, source: 'bundled' };
  }

  throw new Error('تعذر تحميل السورة حالياً.');
}

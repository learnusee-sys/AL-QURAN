import { AyahItem } from '../types';
import fallbackRaw from '../data/surahFallback.json';

interface FallbackEntry {
  uthmani: AyahItem[];
  tajweed: Array<{ numberInSurah: number; text: string }>;
}

const FALLBACK_DATA = fallbackRaw as Record<string, FallbackEntry>;
const CACHE_PREFIX = 'alquran_text_v2_';

// Universal Basmalah stripper matching api.alquran.cloud Uthmani & Tajweed variants
// (with/without UTF-8 BOM, tatweel \u0640, alef wasla \u0671, dagger alef \u0670, or shaddah ordering)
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
    // Only strip if the opening genuinely starts with Basmalah markup/letters
    const looksLikeBasmalah =
      cleanBom.startsWith('بِسْمِ') ||
      cleanBom.startsWith('بِ[') ||
      /^\s*بِ/.test(cleanBom) && cleanBom.slice(0, 120).includes('حِيمِ');
    if (looksLikeBasmalah) {
      const m = cleanBom.match(/^.{1,220}?ر[\u064B-\u065F\u0670]*ح[\u064B-\u065F\u0670]*ي[\u064B-\u065F\u0670]*مِ\s*/);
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

export async function loadSurahAyahs(
  surahNumber: number
): Promise<{ ayahs: AyahItem[]; source: 'live' | 'cache' | 'bundled' }> {
  const cacheKey = `${CACHE_PREFIX}${surahNumber}`;

  // 1. Check localStorage cache (only reuse if tajweedText is present for accurate Tajweed)
  try {
    const cached = localStorage.getItem(cacheKey);
    if (cached) {
      const parsed = JSON.parse(cached) as AyahItem[];
      if (
        Array.isArray(parsed) &&
        parsed.length > 0 &&
        parsed[0].tajweedText
      ) {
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
          tMap.set(ta.numberInSurah, String(ta.text || ''));
        }
      }
      const ayahs: AyahItem[] = (uJson.data?.ayahs || []).map((a: Record<string, unknown>) => {
        const num = Number(a.numberInSurah);
        const rawU = String(a.text || '');
        const rawT = tMap.get(num);
        return {
          numberInSurah: num,
          text: num === 1 ? stripLeadingBasmalah(rawU, surahNumber, false) : rawU.replace(/^\uFEFF+/, ''),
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

  throw new Error('تعذر تحميل السورة حالياً. يرجى التحقق من الاتصال بالإنترنت.');
}

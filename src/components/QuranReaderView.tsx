import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Loader2,
  Minus,
  Palette,
  Play,
  Plus,
  Check,
  Bookmark,
  SunMoon,
} from 'lucide-react';
import {
  AppSettings,
  AyahItem,
  MushafThemeId,
  RiwayahInfo,
  ReciterInfo,
  SurahInfo,
} from '../types';
import { Translations } from '../i18n';
import { loadSurahAyahs } from '../utils/quranLoader';
import { renderTajweedText, TAJWEED_LEGEND } from '../utils/tajweedParser';
import { SurahCalligraphy } from './SurahCalligraphy';
import surahDataRaw from '../data/surahList.json';

interface QuranReaderViewProps {
  surahNumber: number;
  onChangeSurah: (surahNumber: number) => void;
  onBack: () => void;
  selectedRiwayah: RiwayahInfo;
  selectedReciter: ReciterInfo;
  onPlaySurah: (surahNumber: number) => void;
  onDownloadSurah: (surahNumber: number) => void;
  downloadingPct: number | null;
  isDownloaded: boolean;
  onUpdateProgress: (surahNumber: number, page: number, ayahNumber: number) => void;
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  t: Translations;
}

const SURAHS = surahDataRaw as SurahInfo[];
const toArabicDigits = (num: number) =>
  String(num).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);

const MUSHAF_THEME_STYLES: Record<
  MushafThemeId,
  { sheet: string; text: string; accent: string; banner: string; marker: string }
> = {
  cream: {
    sheet: 'bg-[#fcf8ec] border-[#006B1B]/25',
    text: 'text-[#152414]',
    accent: 'text-[#004d14]',
    banner: 'from-[#e9f9ee] via-[#d7f5e1] to-[#e9f9ee] border-[#006B1B]/30',
    marker: 'border-[#006B1B]/45 bg-[#eefbf1] text-[#005717]',
  },
  white: {
    sheet: 'bg-white border-emerald-200',
    text: 'text-[#0d1f11]',
    accent: 'text-[#004d14]',
    banner: 'from-[#f0fdf4] via-[#dcfce7] to-[#f0fdf4] border-emerald-300',
    marker: 'border-[#006B1B]/35 bg-[#f0fdf4] text-[#006B1B]',
  },
  mint: {
    sheet: 'bg-[#ecfdf2] border-[#006B1B]/25',
    text: 'text-[#0a2a12]',
    accent: 'text-[#004d14]',
    banner: 'from-[#d7fae2] via-[#c2f6d3] to-[#d7fae2] border-[#006B1B]/30',
    marker: 'border-[#006B1B]/40 bg-white/80 text-[#004d14]',
  },
  night: {
    sheet: 'bg-[#0b1f13] border-emerald-700/60',
    text: 'text-[#eefcf2]',
    accent: 'text-[#86efac]',
    banner: 'from-[#0f2d1b] via-[#133822] to-[#0f2d1b] border-emerald-600/50',
    marker: 'border-emerald-400/50 bg-[#143923] text-[#86efac]',
  },
};

export const QuranReaderView: React.FC<QuranReaderViewProps> = ({
  surahNumber,
  onChangeSurah,
  onBack,
  selectedRiwayah,
  selectedReciter,
  onPlaySurah,
  onDownloadSurah,
  downloadingPct,
  isDownloaded,
  onUpdateProgress,
  settings,
  onUpdateSettings,
  t,
}) => {
  const [ayahs, setAyahs] = useState<AyahItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showLegend, setShowLegend] = useState(false);

  const surah = useMemo(
    () => SURAHS.find((s) => s.number === surahNumber) || SURAHS[0],
    [surahNumber]
  );

  const theme = MUSHAF_THEME_STYLES[settings.mushafTheme] || MUSHAF_THEME_STYLES.cream;
  const fontClass =
    settings.quranFont === 'amiri'
      ? 'font-quran-amiri'
      : settings.quranFont === 'scheherazade'
      ? 'font-quran-scheherazade'
      : 'font-quran-kfgqpc';

  // Screen Wake Lock while reading Quran
  useEffect(() => {
    if (!settings.keepScreenAwake) return;
    let wakeLock: { release: () => Promise<void> } | null = null;
    const nav = navigator as Navigator & {
      wakeLock?: { request: (type: 'screen') => Promise<{ release: () => Promise<void> }> };
    };
    nav.wakeLock
      ?.request('screen')
      .then((lock) => {
        wakeLock = lock;
      })
      .catch(() => {});
    return () => {
      wakeLock?.release().catch(() => {});
    };
  }, [settings.keepScreenAwake]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    loadSurahAyahs(surahNumber)
      .then((res) => {
        if (!active) return;
        setAyahs(res.ayahs);
        if (res.ayahs.length > 0) {
          onUpdateProgress(surahNumber, res.ayahs[0].page || 1, 1);
        }
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'تعذر تحميل السورة');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [surahNumber, onUpdateProgress]);

  const cycleTheme = () => {
    const order: MushafThemeId[] = ['cream', 'white', 'mint', 'night'];
    const next = order[(order.indexOf(settings.mushafTheme) + 1) % order.length];
    onUpdateSettings({ mushafTheme: next });
  };

  // Cleanly strip leading Basmalah from ayah 1 (except Fatihah & Tawbah)
  const stripBasmalah = (text: string, isTajweed: boolean) => {
    if (surahNumber === 1 || surahNumber === 9) return text;
    if (isTajweed) {
      return text.replace(/^.*?ٱ?\[?[a-z:0-9\[]*ل?\]?رَّحِيمِ\s*/, '').trim() || text;
    }
    return text
      .replace(/^بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ\s*/, '')
      .replace(/^بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ\s*/, '')
      .replace(/^بسم الله الرحمن الرحيم\s*/, '')
      .trim();
  };

  return (
    <div className="min-h-dvh app-mint-canvas pb-36">
      {/* Compact Sticky Reader Bar */}
      <header className="sticky top-0 z-30 surah-header-canvas/95 backdrop-blur-md border-b border-white/60 shadow-sm pt-safe">
        <div className="mx-auto max-w-4xl px-3 sm:px-5 py-2 flex items-center justify-between gap-2">
          <button
            onClick={onBack}
            className="flex h-10 w-10 items-center justify-center rounded-full text-[#004d14] hover:bg-white/50 transition active:scale-95 shrink-0"
            aria-label="رجوع"
          >
            <ChevronRight className={`h-6 w-6 ${t.dir === 'ltr' ? 'rotate-180' : ''}`} strokeWidth={2.6} />
          </button>

          <div className="text-center min-w-0 flex flex-col items-center">
            <SurahCalligraphy
              surahNumber={surah.number}
              label={surah.name}
              className="text-[#004d14]"
              heightClass="h-8 sm:h-10"
            />
            <p className="text-[11px] font-bold text-[#006B1B] truncate max-w-[210px] sm:max-w-sm">
              {selectedReciter.nameAr} · {selectedRiwayah.rawiAr}
            </p>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={() => onPlaySurah(surahNumber)}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-[#006B1B] text-white shadow hover:bg-[#004d14] transition active:scale-95"
              title={selectedReciter.nameAr}
              aria-label="تشغيل التلاوة"
            >
              <Play className="h-4 w-4 fill-current" />
            </button>
            <button
              onClick={() => onDownloadSurah(surahNumber)}
              disabled={downloadingPct !== null || isDownloaded}
              className={`flex h-10 w-10 items-center justify-center rounded-full transition active:scale-95 ${
                isDownloaded
                  ? 'bg-white text-[#006B1B] ring-2 ring-[#006B1B]/30'
                  : 'bg-white/75 text-[#004d14] hover:bg-white'
              }`}
              title={isDownloaded ? 'Offline ✓' : 'Download'}
              aria-label="تحميل السورة"
            >
              {downloadingPct !== null ? (
                <span className="text-[10px] font-extrabold font-latin tabular-nums">
                  {downloadingPct}%
                </span>
              ) : isDownloaded ? (
                <Check className="h-4 w-4" strokeWidth={2.8} />
              ) : (
                <Download className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Clean Reader Controls */}
        <div className="mx-auto max-w-4xl px-3 sm:px-5 pb-2 flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => onUpdateSettings({ tajweedEnabled: !settings.tajweedEnabled })}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-bold transition ${
                settings.tajweedEnabled
                  ? 'bg-[#006B1B] text-white shadow-sm'
                  : 'bg-white/75 text-[#004d14]'
              }`}
            >
              <Palette className="h-3.5 w-3.5" />
              <span>التجويد</span>
            </button>

            <button
              onClick={cycleTheme}
              className="inline-flex items-center gap-1 rounded-full bg-white/75 px-2.5 py-1.5 font-bold text-[#004d14] hover:bg-white transition"
              title={t.mushafTheme}
            >
              <SunMoon className="h-3.5 w-3.5" />
            </button>

            {settings.tajweedEnabled && (
              <button
                onClick={() => setShowLegend((v) => !v)}
                className="rounded-full bg-white/70 px-2.5 py-1.5 font-bold text-[#004d14] hover:bg-white transition"
              >
                الألوان
              </button>
            )}
          </div>

          <div className="flex items-center gap-1 rounded-full bg-white/75 px-1.5 py-0.5">
            <button
              onClick={() =>
                onUpdateSettings({ fontSize: Math.max(20, settings.fontSize - 2) })
              }
              className="flex h-7 w-7 items-center justify-center rounded-full text-[#004d14] hover:bg-emerald-100"
              aria-label="تصغير الخط"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="font-latin text-xs font-extrabold text-[#006B1B] w-7 text-center tabular-nums">
              {settings.fontSize}
            </span>
            <button
              onClick={() =>
                onUpdateSettings({ fontSize: Math.min(48, settings.fontSize + 2) })
              }
              className="flex h-7 w-7 items-center justify-center rounded-full text-[#004d14] hover:bg-emerald-100"
              aria-label="تكبير الخط"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {showLegend && settings.tajweedEnabled && (
          <div className="mx-auto max-w-4xl px-4 pb-2.5">
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 rounded-2xl bg-white/90 px-3 py-2 text-xs font-bold text-slate-700 shadow-sm">
              {TAJWEED_LEGEND.map((item) => (
                <span key={item.labelEn} className="inline-flex items-center gap-1.5">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span>{item.labelAr}</span>
                </span>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* Authentic Mushaf Page Sheet (NO verse audio tracing here — strictly Shatibiyyah only!) */}
      <main className="mx-auto max-w-4xl px-2.5 sm:px-6 pt-4">
        <div
          className={`rounded-[26px] border-2 shadow-[0_14px_38px_rgba(0,77,20,0.12)] px-4 sm:px-10 py-6 sm:py-10 transition-colors ${theme.sheet}`}
        >
          {/* Ornate Thuluth Surah Banner matching the user's exact calligraphy */}
          <div
            className={`mb-6 rounded-2xl border bg-gradient-to-r py-4 px-5 text-center shadow-inner flex flex-col items-center ${theme.banner}`}
          >
            <SurahCalligraphy
              surahNumber={surah.number}
              label={surah.name}
              className={theme.accent}
              heightClass="h-12 sm:h-16"
            />
            <p className={`mt-1.5 text-xs font-bold opacity-85 ${theme.accent}`}>
              {surah.englishName} · {surah.englishNameTranslation} · {surah.numberOfAyahs} آية
            </p>
          </div>

          {/* Basmalah in Official KFGQPC Uthmanic Hafs Script */}
          {surahNumber !== 1 && surahNumber !== 9 && (
            <p
              className={`mb-7 text-center ${fontClass} text-2xl sm:text-3xl select-text ${theme.accent}`}
              dir="rtl"
            >
              بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ
            </p>
          )}

          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 text-[#006B1B]">
              <Loader2 className="h-9 w-9 animate-spin" />
              <p className="mt-3 text-sm font-bold">جاري تحميل المصحف بالرسم العثماني الأصلي...</p>
            </div>
          ) : error ? (
            <div className="py-16 text-center">
              <p className="text-sm font-bold text-red-700">{error}</p>
              <button
                onClick={() => onChangeSurah(surahNumber)}
                className="mt-4 rounded-full bg-[#006B1B] px-5 py-2 text-xs font-bold text-white"
              >
                إعادة المحاولة
              </button>
            </div>
          ) : (
            <div
              className={`${fontClass} text-justify leading-[2.45] sm:leading-[2.65] ${theme.text}`}
              style={{ fontSize: `${settings.fontSize}px`, textAlignLast: 'center' }}
              dir="rtl"
            >
              {ayahs.map((ayah) => {
                const useTajweed = settings.tajweedEnabled && Boolean(ayah.tajweedText);
                const rawText =
                  ayah.numberInSurah === 1 && surahNumber !== 1 && surahNumber !== 9
                    ? stripBasmalah(useTajweed ? ayah.tajweedText! : ayah.text, useTajweed)
                    : useTajweed
                    ? ayah.tajweedText!
                    : ayah.text;

                return (
                  <span
                    key={ayah.numberInSurah}
                    className="inline"
                    onClick={() =>
                      onUpdateProgress(surahNumber, ayah.page || 1, ayah.numberInSurah)
                    }
                  >
                    {useTajweed ? renderTajweedText(rawText) : rawText}{' '}
                    <span
                      className={`inline-flex items-center justify-center align-middle mx-1.5 h-8 min-w-[2.1rem] px-1.5 rounded-full border font-bold ${theme.marker}`}
                      style={{
                        fontSize: `${Math.max(12, Math.round(settings.fontSize * 0.45))}px`,
                        fontFamily: '"Amiri", serif',
                      }}
                      title={`الآية ${ayah.numberInSurah}`}
                    >
                      {toArabicDigits(ayah.numberInSurah)}
                    </span>{' '}
                  </span>
                );
              })}
            </div>
          )}

          {!loading && ayahs.length > 0 && (
            <div className={`mt-8 pt-4 border-t border-emerald-500/20 flex items-center justify-between gap-2 text-xs font-bold ${theme.accent}`}>
              <span className="inline-flex items-center gap-1.5">
                <Bookmark className="h-4 w-4" />
                اضغط على أي آية لحفظ موضع القراءة
              </span>
              <span>
                صفحة {ayahs[0]?.page || 1} · جزء {ayahs[0]?.juz || 1}
              </span>
            </div>
          )}
        </div>

        {/* Prev / Next Surah */}
        <div className="mt-4 flex items-center justify-between gap-3">
          <button
            onClick={() => surahNumber > 1 && onChangeSurah(surahNumber - 1)}
            disabled={surahNumber <= 1}
            className="flex-1 flex items-center justify-center gap-2 rounded-full bg-white/90 py-3 px-4 text-sm font-extrabold text-[#004d14] shadow-sm disabled:opacity-40 hover:bg-white transition"
          >
            <ChevronRight className={`h-4 w-4 ${t.dir === 'ltr' ? 'rotate-180' : ''}`} />
            <span>{t.prevSurah}</span>
          </button>
          <button
            onClick={() => surahNumber < 114 && onChangeSurah(surahNumber + 1)}
            disabled={surahNumber >= 114}
            className="flex-1 flex items-center justify-center gap-2 rounded-full bg-[#006B1B] py-3 px-4 text-sm font-extrabold text-white shadow-sm disabled:opacity-40 hover:bg-[#004d14] transition"
          >
            <span>{t.nextSurah}</span>
            <ChevronLeft className={`h-4 w-4 ${t.dir === 'ltr' ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </main>
    </div>
  );
};

import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Headphones,
  Loader2,
  Minus,
  Palette,
  Play,
  Plus,
  Check,
  Bookmark,
  Search,
  SunMoon,
  X,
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
import { isSurahAvailableForReciter } from '../utils/offlineAudio';
import { renderTajweedText, TAJWEED_LEGEND } from '../utils/tajweedParser';
import { SurahCalligraphy } from './SurahCalligraphy';
import { BismillahCalligraphy } from './BismillahCalligraphy';
import surahDataRaw from '../data/surahList.json';

interface QuranReaderViewProps {
  surahNumber: number;
  onChangeSurah: (surahNumber: number) => void;
  onBack: () => void;
  riwayat: RiwayahInfo[];
  selectedRiwayah: RiwayahInfo;
  onSelectRiwayah: (r: RiwayahInfo) => void;
  selectedReciter: ReciterInfo;
  onSelectReciter: (rec: ReciterInfo) => void;
  onPlaySurah: (surahNumber: number) => void;
  onDownloadSurah: (surahNumber: number) => void;
  downloadingPct: number | null;
  isDownloaded: boolean;
  offlineKeys: Set<string>;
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
  { sheet: string; text: string; accent: string; banner: string; marker: string; legendBg: string }
> = {
  cream: {
    sheet: 'bg-[#fcf8ec] border-[#006B1B]/25',
    text: 'text-[#152414]',
    accent: 'text-[#004d14]',
    banner: 'from-[#e9f9ee] via-[#d7f5e1] to-[#e9f9ee] border-[#006B1B]/30',
    marker: 'border-[#006B1B]/45 bg-[#eefbf1] text-[#005717]',
    legendBg: 'bg-white/95 border-emerald-200/80 text-[#0c2d13]',
  },
  white: {
    sheet: 'bg-white border-emerald-200',
    text: 'text-[#0d1f11]',
    accent: 'text-[#004d14]',
    banner: 'from-[#f0fdf4] via-[#dcfce7] to-[#f0fdf4] border-emerald-300',
    marker: 'border-[#006B1B]/35 bg-[#f0fdf4] text-[#006B1B]',
    legendBg: 'bg-[#f8fdfa] border-emerald-200 text-[#0c2d13]',
  },
  mint: {
    sheet: 'bg-[#ecfdf2] border-[#006B1B]/25',
    text: 'text-[#0a2a12]',
    accent: 'text-[#004d14]',
    banner: 'from-[#d7fae2] via-[#c2f6d3] to-[#d7fae2] border-[#006B1B]/30',
    marker: 'border-[#006B1B]/40 bg-white/80 text-[#004d14]',
    legendBg: 'bg-white/92 border-emerald-200 text-[#0c2d13]',
  },
  night: {
    sheet: 'mushaf-night bg-[#0b1f13] border-emerald-700/60',
    text: 'text-[#eefcf2]',
    accent: 'text-[#86efac]',
    banner: 'from-[#0f2d1b] via-[#133822] to-[#0f2d1b] border-emerald-600/50',
    marker: 'border-emerald-400/50 bg-[#143923] text-[#86efac]',
    legendBg: 'bg-[#102b1b] border-emerald-700/60 text-[#dcfce7]',
  },
};

export const QuranReaderView: React.FC<QuranReaderViewProps> = ({
  surahNumber,
  onChangeSurah,
  onBack,
  riwayat,
  selectedRiwayah,
  onSelectRiwayah,
  selectedReciter,
  onSelectReciter,
  onPlaySurah,
  onDownloadSurah,
  downloadingPct,
  isDownloaded,
  offlineKeys,
  onUpdateProgress,
  settings,
  onUpdateSettings,
  t,
}) => {
  const [ayahs, setAyahs] = useState<AyahItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showLegend, setShowLegend] = useState(false);
  const [showReciterPicker, setShowReciterPicker] = useState(false);
  const [reciterSearch, setReciterSearch] = useState('');
  const [retryKey, setRetryKey] = useState(0);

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
  }, [surahNumber, retryKey, onUpdateProgress]);

  const cycleTheme = () => {
    const order: MushafThemeId[] = ['cream', 'white', 'mint', 'night'];
    const next = order[(order.indexOf(settings.mushafTheme) + 1) % order.length];
    onUpdateSettings({ mushafTheme: next });
  };

  // Cleanly strip leading Basmalah from ayah 1 (except Fatihah & Tawbah)
  const stripBasmalah = (text: string, isTajweed: boolean) => {
    if (surahNumber === 1 || surahNumber === 9) return text;
    if (isTajweed) {
      const m = text.match(/^.{1,190}?رَّحِيمِ\s*/);
      if (m && (text.startsWith('بِ') || text.startsWith('['))) {
        return text.slice(m[0].length).trim() || text;
      }
      return text;
    }
    return text
      .replace(/^بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ\s*/, '')
      .replace(/^بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ\s*/, '')
      .replace(/^بسم الله الرحمن الرحيم\s*/, '')
      .trim();
  };

  const getLegendLabel = (item: (typeof TAJWEED_LEGEND)[number]) => {
    if (settings.language === 'ar') return item.labelAr;
    if (settings.language === 'ha') return item.labelHa;
    if (settings.language === 'fr') return item.labelFr;
    return item.labelEn;
  };

  const filteredReciters = useMemo(() => {
    const q = reciterSearch.trim().toLowerCase();
    if (!q) return selectedRiwayah.reciters;
    return selectedRiwayah.reciters.filter(
      (r) => r.nameAr.includes(q) || r.nameEn.toLowerCase().includes(q)
    );
  }, [selectedRiwayah.reciters, reciterSearch]);

  const surahAvailableForCurrentReciter = isSurahAvailableForReciter(
    selectedReciter.surahList,
    surahNumber
  );

  const reciterPickerTitle =
    settings.language === 'ar'
      ? 'اختر القارئ والرواية'
      : settings.language === 'ha'
      ? 'Zaɓi Makaranci da Riwayah'
      : settings.language === 'fr'
      ? 'Choisir récitateur & riwayah'
      : 'Choose Reciter & Riwayah';

  return (
    <div className="min-h-dvh app-mint-canvas pb-36">
      {/* Compact Sticky Reader Bar */}
      <header className="sticky top-0 z-30 surah-header-canvas/95 backdrop-blur-md border-b border-white/60 shadow-sm pt-safe">
        <div className="mx-auto max-w-4xl px-3 sm:px-5 py-2 flex items-center justify-between gap-2">
          <button
            onClick={onBack}
            className="flex h-10 w-10 items-center justify-center rounded-full text-[#004d14] hover:bg-white/50 transition active:scale-95 shrink-0"
            aria-label={t.backLabel}
          >
            <ChevronRight className={`h-6 w-6 ${t.dir === 'ltr' ? 'rotate-180' : ''}`} strokeWidth={2.6} />
          </button>

          {/* Surah Title + Tappable Reciter Switcher Pill */}
          <div className="text-center min-w-0 flex flex-col items-center">
            <SurahCalligraphy
              surahNumber={surah.number}
              label={surah.name}
              className="text-[#004d14]"
              heightClass="h-8 sm:h-10"
            />
            <button
              onClick={() => setShowReciterPicker(true)}
              className="mt-0.5 inline-flex items-center gap-1 rounded-full bg-white/75 hover:bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#006B1B] shadow-sm border border-[#006B1B]/15 transition active:scale-95 max-w-[230px] sm:max-w-sm"
              aria-label={reciterPickerTitle}
            >
              <Headphones className="h-3 w-3 shrink-0" />
              <span className="truncate">
                {settings.language === 'ar' ? selectedReciter.nameAr : selectedReciter.nameEn} ·{' '}
                {settings.language === 'ar' ? selectedRiwayah.rawiAr : selectedRiwayah.nameEn}
              </span>
              <ChevronDown className="h-3 w-3 shrink-0" />
            </button>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={() => onPlaySurah(surahNumber)}
              disabled={!surahAvailableForCurrentReciter}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-[#006B1B] text-white shadow hover:bg-[#004d14] transition active:scale-95 disabled:opacity-40"
              title={selectedReciter.nameAr}
              aria-label={t.playLabel}
            >
              <Play className="h-4 w-4 fill-current" />
            </button>
            <button
              onClick={() => onDownloadSurah(surahNumber)}
              disabled={!surahAvailableForCurrentReciter || downloadingPct !== null || isDownloaded}
              className={`flex h-10 w-10 items-center justify-center rounded-full transition active:scale-95 disabled:opacity-50 ${
                isDownloaded
                  ? 'bg-white text-[#006B1B] ring-2 ring-[#006B1B]/30'
                  : 'bg-white/75 text-[#004d14] hover:bg-white'
              }`}
              title={isDownloaded ? t.savedLabel : t.downloadLabel}
              aria-label={t.downloadLabel}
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
              <span>{t.tajweedLabel}</span>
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
                className={`rounded-full px-2.5 py-1.5 font-bold transition ${
                  showLegend
                    ? 'bg-[#004d14] text-white'
                    : 'bg-white/75 text-[#004d14] hover:bg-white'
                }`}
              >
                {t.colorsLabel}
              </button>
            )}
          </div>

          <div className="flex items-center gap-1 rounded-full bg-white/75 px-1.5 py-0.5">
            <button
              onClick={() =>
                onUpdateSettings({ fontSize: Math.max(20, settings.fontSize - 2) })
              }
              className="flex h-7 w-7 items-center justify-center rounded-full text-[#004d14] hover:bg-emerald-100"
              aria-label="Decrease font size"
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
              aria-label="Increase font size"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Organized Dar Al-Ma'rifah Tajweed Rule Guide Grid */}
        {showLegend && settings.tajweedEnabled && (
          <div className="mx-auto max-w-4xl px-3 sm:px-5 pb-3">
            <div className={`rounded-2xl border p-3 shadow-md ${theme.legendBg}`}>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                {TAJWEED_LEGEND.map((item) => (
                  <div
                    key={item.key}
                    className="flex items-center justify-between gap-2 rounded-xl bg-black/[0.03] px-2.5 py-1.5 border border-black/[0.05]"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`h-3 w-3 rounded-full shrink-0 ring-2 ring-white/60 ${item.swatchClass}`}
                      />
                      <span className="text-[11px] font-bold truncate">
                        {getLegendLabel(item)}
                      </span>
                    </div>
                    <span
                      dir="rtl"
                      className="font-quran-amiri text-sm shrink-0 leading-none"
                      style={{ color: item.color }}
                    >
                      {item.example.split(' / ')[0]}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Authentic Mushaf Page Sheet */}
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
              {surah.englishName} · {surah.englishNameTranslation} · {surah.numberOfAyahs} {t.ayahWord}
            </p>
          </div>

          {/* Complete Classical Thuluth Bismillah Calligraphy */}
          {surahNumber !== 1 && surahNumber !== 9 && (
            <div className="mb-7 flex justify-center">
              <BismillahCalligraphy
                className={theme.accent}
                heightClass="h-9 sm:h-12"
              />
            </div>
          )}

          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 text-[#006B1B]">
              <Loader2 className="h-9 w-9 animate-spin" />
              <p className="mt-3 text-sm font-bold">{t.loadingSurah}</p>
            </div>
          ) : error ? (
            <div className="py-16 text-center">
              <p className="text-sm font-bold text-red-700">{error}</p>
              <button
                onClick={() => setRetryKey((k) => k + 1)}
                className="mt-4 rounded-full bg-[#006B1B] px-5 py-2 text-xs font-bold text-white"
              >
                {t.retryLabel}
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
                      title={`${t.ayahWord} ${ayah.numberInSurah}`}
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
                {t.tapAyahBookmark}
              </span>
              <span>
                {t.pageWord} {ayahs[0]?.page || 1} · {t.juzWord} {ayahs[0]?.juz || 1}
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

      {/* In-Page Reciter & Riwayah Picker Bottom Sheet */}
      {showReciterPicker && (
        <div
          className="fixed inset-0 z-[85] flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-sm p-0 sm:p-4"
          onClick={() => setShowReciterPicker(false)}
        >
          <div
            className="w-full max-w-lg rounded-t-[28px] sm:rounded-[28px] bg-white p-5 shadow-2xl max-h-[85dvh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div className="flex items-center gap-2 text-[#004d14]">
                <Headphones className="h-5 w-5 text-[#006B1B]" />
                <h3 className="text-base sm:text-lg font-extrabold">{reciterPickerTitle}</h3>
              </div>
              <button
                onClick={() => setShowReciterPicker(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200"
                aria-label={t.closeLabel}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Riwayat Horizontal Selector */}
            <div className="mt-3 flex gap-1.5 overflow-x-auto pb-2 shrink-0">
              {riwayat.map((rw) => {
                const active = rw.id === selectedRiwayah.id;
                return (
                  <button
                    key={rw.id}
                    onClick={() => {
                      onSelectRiwayah(rw);
                      if (rw.reciters[0]) onSelectReciter(rw.reciters[0]);
                    }}
                    className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-extrabold border transition whitespace-nowrap ${
                      active
                        ? 'bg-[#006B1B] text-white border-[#004d14] shadow-sm'
                        : 'bg-[#f0fdf4] text-[#004d14] border-emerald-200/80 hover:bg-[#dcfce7]'
                    }`}
                  >
                    {rw.number}. {settings.language === 'ar' ? rw.rawiAr : rw.nameEn} ({rw.reciters.length})
                  </button>
                );
              })}
            </div>

            {/* Search Reciters */}
            <div className="relative mt-1 mb-2.5 shrink-0">
              <Search
                className={`absolute ${
                  t.dir === 'rtl' ? 'right-3.5' : 'left-3.5'
                } top-1/2 -translate-y-1/2 h-4 w-4 text-emerald-700/60`}
              />
              <input
                type="text"
                value={reciterSearch}
                onChange={(e) => setReciterSearch(e.target.value)}
                placeholder={reciterPickerTitle}
                className={`w-full rounded-full bg-[#f0fdf4] border border-emerald-200/70 py-2 ${
                  t.dir === 'rtl' ? 'pr-10 pl-4' : 'pl-10 pr-4'
                } text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#006B1B]/30`}
              />
            </div>

            {/* Reciters List */}
            <div className="overflow-y-auto divide-y divide-gray-100 -mx-1 px-1">
              {filteredReciters.map((rec) => {
                const active = rec.id === selectedReciter.id;
                const avail = isSurahAvailableForReciter(rec.surahList, surahNumber);
                const key = `${selectedRiwayah.id}:${rec.id}:${String(surahNumber).padStart(3, '0')}`;
                const saved = offlineKeys.has(key);

                return (
                  <button
                    key={rec.id}
                    onClick={() => {
                      onSelectReciter(rec);
                      setShowReciterPicker(false);
                    }}
                    className={`w-full flex items-center justify-between gap-3 px-3 py-3 text-start rounded-xl transition ${
                      active ? 'bg-[#ecfdf2]' : 'hover:bg-[#f7fef9]'
                    } ${!avail ? 'opacity-50' : ''}`}
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold text-[#004d14] truncate">
                        {settings.language === 'ar' ? rec.nameAr : rec.nameEn}
                      </p>
                      <p className="text-[11px] font-semibold text-slate-500 truncate">
                        {settings.language === 'ar' ? rec.nameEn : rec.nameAr} · {rec.surahTotal}{' '}
                        {t.surahWord}
                        {saved && ` · ${t.savedLabel} ✓`}
                        {!avail && ` · ${t.unavailableForReciter}`}
                      </p>
                    </div>
                    {active && (
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#006B1B] text-white">
                        <Check className="h-4 w-4" strokeWidth={2.8} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

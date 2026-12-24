import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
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
  Search,
  SunMoon,
  Trash2,
  X,
} from 'lucide-react';
import {
  AppSettings,
  AyahItem,
  BookmarkItem,
  MushafThemeId,
  RiwayahInfo,
  ReciterInfo,
  SurahInfo,
} from '../types';
import { Translations } from '../i18n';
import { loadSurahAyahs, stripLeadingBasmalah } from '../utils/quranLoader';
import { isSurahAvailableForReciter } from '../utils/offlineAudio';
import { renderTajweedText } from '../utils/tajweedParser';
import { SurahCalligraphy } from './SurahCalligraphy';
import { BismillahCalligraphy } from './BismillahCalligraphy';
import surahDataRaw from '../data/surahList.json';

interface QuranReaderViewProps {
  surahNumber: number;
  initialPage?: number | 'last' | null;
  onChangeSurah: (surahNumber: number, targetPage?: number | 'last' | null) => void;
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
  bookmarks: BookmarkItem[];
  onToggleBookmark: (surahNumber: number, page: number, ayahNumber: number) => void;
  onOpenBookmark: (surahNumber: number, page: number) => void;
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  t: Translations;
}

const SURAHS = surahDataRaw as SurahInfo[];
const toArabicDigits = (num: number) =>
  String(num).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);

interface MushafPageGroup {
  page: number;
  juz: number;
  ayahs: AyahItem[];
}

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
    sheet: 'mushaf-night bg-[#0b1f13] border-emerald-700/60',
    text: 'text-[#eefcf2]',
    accent: 'text-[#86efac]',
    banner: 'from-[#0f2d1b] via-[#133822] to-[#0f2d1b] border-emerald-600/50',
    marker: 'border-emerald-400/50 bg-[#143923] text-[#86efac]',
  },
};

export const QuranReaderView: React.FC<QuranReaderViewProps> = ({
  surahNumber,
  initialPage = null,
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
  bookmarks,
  onToggleBookmark,
  onOpenBookmark,
  settings,
  onUpdateSettings,
  t,
}) => {
  const [ayahs, setAyahs] = useState<AyahItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pageIdx, setPageIdx] = useState(0);
  const [showReciterPicker, setShowReciterPicker] = useState(false);
  const [showBookmarksSheet, setShowBookmarksSheet] = useState(false);
  const [reciterSearch, setReciterSearch] = useState('');
  const [retryKey, setRetryKey] = useState(0);

  // Smooth touch/pointer swipe state for turning pages naturally without buttons
  const [dragX, setDragX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [turnAnimDir, setTurnAnimDir] = useState<'next' | 'prev' | null>(null);
  const swipeStartRef = useRef<{ x: number; y: number; locked: 'h' | 'v' | null } | null>(null);

  const surah = useMemo(
    () => SURAHS.find((s) => s.number === surahNumber) || SURAHS[0],
    [surahNumber]
  );

  const theme = MUSHAF_THEME_STYLES[settings.mushafTheme] || MUSHAF_THEME_STYLES.cream;
  const fontClass =
    settings.quranFont === 'scheherazade'
      ? 'font-quran-scheherazade'
      : 'font-quran-amiri';

  // Keep Screen Wake Lock active while reading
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

  // Load full surah instantaneously from offline bundled Quran JSON
  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    loadSurahAyahs(surahNumber)
      .then((res) => {
        if (!active) return;
        setAyahs(res.ayahs);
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
  }, [surahNumber, retryKey]);

  // Group this surah's ayahs into real Mushaf pages (no endless scrolling!)
  const pageGroups = useMemo<MushafPageGroup[]>(() => {
    if (ayahs.length === 0) return [];
    const groups: MushafPageGroup[] = [];
    for (const a of ayahs) {
      const p = a.page || 1;
      const last = groups[groups.length - 1];
      if (!last || last.page !== p) {
        groups.push({ page: p, juz: a.juz || 1, ayahs: [a] });
      } else {
        last.ayahs.push(a);
      }
    }
    return groups;
  }, [ayahs]);

  // Resolve initial page cleanly when opening a Surah from a Bookmark, Home shortcut, Page tab, or cross-surah swipe
  useEffect(() => {
    if (pageGroups.length === 0) return;
    if (initialPage === 'last') {
      setPageIdx(pageGroups.length - 1);
      return;
    }
    if (typeof initialPage === 'number' && initialPage > 0) {
      const found = pageGroups.findIndex((g) => g.page === initialPage);
      setPageIdx(found >= 0 ? found : 0);
      return;
    }
    setPageIdx(0);
  }, [surahNumber, pageGroups, initialPage]);

  const currentGroup = pageGroups[pageIdx] || pageGroups[0] || null;

  // Automatically record reading progress whenever the visible page changes
  useEffect(() => {
    if (!currentGroup || currentGroup.ayahs.length === 0) return;
    const firstAyah = currentGroup.ayahs[0].numberInSurah;
    onUpdateProgress(surahNumber, currentGroup.page, firstAyah);
  }, [surahNumber, currentGroup?.page, onUpdateProgress]);

  const goToNextPage = useCallback(() => {
    if (pageGroups.length === 0) return;
    if (pageIdx < pageGroups.length - 1) {
      setTurnAnimDir('next');
      setPageIdx((i) => i + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (surahNumber < 114) {
      setTurnAnimDir('next');
      onChangeSurah(surahNumber + 1, null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [pageIdx, pageGroups.length, surahNumber, onChangeSurah]);

  const goToPrevPage = useCallback(() => {
    if (pageGroups.length === 0) return;
    if (pageIdx > 0) {
      setTurnAnimDir('prev');
      setPageIdx((i) => i - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (surahNumber > 1) {
      setTurnAnimDir('prev');
      onChangeSurah(surahNumber - 1, 'last');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [pageIdx, pageGroups.length, surahNumber, onChangeSurah]);

  // Clear short slide animation flag
  useEffect(() => {
    if (!turnAnimDir) return;
    const id = window.setTimeout(() => setTurnAnimDir(null), 260);
    return () => window.clearTimeout(id);
  }, [turnAnimDir]);

  // Keyboard arrow navigation (RTL Mushaf: ArrowLeft = Next, ArrowRight = Prev)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (showReciterPicker || showBookmarksSheet) return;
      if (e.key === 'ArrowLeft') goToNextPage();
      else if (e.key === 'ArrowRight') goToPrevPage();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goToNextPage, goToPrevPage, showReciterPicker, showBookmarksSheet]);

  // Touch swipe handlers (RTL Mushaf: drag RIGHT -> next page, drag LEFT -> prev page)
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length !== 1) return;
    const touch = e.touches[0];
    swipeStartRef.current = { x: touch.clientX, y: touch.clientY, locked: null };
    setIsDragging(true);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    const start = swipeStartRef.current;
    if (!start || e.touches.length !== 1) return;
    const touch = e.touches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;

    if (!start.locked) {
      if (Math.abs(dx) > 10 || Math.abs(dy) > 10) {
        start.locked = Math.abs(dx) > Math.abs(dy) ? 'h' : 'v';
      } else {
        return;
      }
    }

    if (start.locked === 'h') {
      // Dampen smoothly at book edges
      const atStart = pageIdx === 0 && surahNumber === 1 && dx < 0;
      const atEnd = pageIdx === pageGroups.length - 1 && surahNumber === 114 && dx > 0;
      setDragX(atStart || atEnd ? dx * 0.25 : Math.max(-140, Math.min(140, dx)));
    }
  };

  const handleTouchEnd = () => {
    const start = swipeStartRef.current;
    swipeStartRef.current = null;
    setIsDragging(false);

    if (start?.locked === 'h') {
      if (dragX > 52) {
        goToNextPage();
      } else if (dragX < -52) {
        goToPrevPage();
      }
    }
    setDragX(0);
  };

  // Mouse drag support so desktop users can also swipe/pull pages cleanly
  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    swipeStartRef.current = { x: e.clientX, y: e.clientY, locked: null };
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    const start = swipeStartRef.current;
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (!start.locked) {
      if (Math.abs(dx) > 10 || Math.abs(dy) > 10) {
        start.locked = Math.abs(dx) > Math.abs(dy) ? 'h' : 'v';
      } else {
        return;
      }
    }
    if (start.locked === 'h') {
      setDragX(Math.max(-140, Math.min(140, dx)));
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    handleTouchEnd();
  };

  const cycleTheme = () => {
    const order: MushafThemeId[] = ['cream', 'white', 'mint', 'night'];
    const next = order[(order.indexOf(settings.mushafTheme) + 1) % order.length];
    onUpdateSettings({ mushafTheme: next });
  };

  const bookmarkedIds = useMemo(() => new Set(bookmarks.map((b) => b.id)), [bookmarks]);

  const currentPageHasBookmark = useMemo(() => {
    if (!currentGroup) return false;
    return currentGroup.ayahs.some((a) => bookmarkedIds.has(`${surahNumber}:${a.numberInSurah}`));
  }, [currentGroup, bookmarkedIds, surahNumber]);

  const handleBookmarkPageButton = () => {
    if (!currentGroup || currentGroup.ayahs.length === 0) return;
    const first = currentGroup.ayahs[0];
    onToggleBookmark(surahNumber, currentGroup.page, first.numberInSurah);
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

  const bookmarksTitle =
    settings.language === 'ar'
      ? 'العلامات المرجعية'
      : settings.language === 'ha'
      ? 'Alamomin Tsaya'
      : settings.language === 'fr'
      ? 'Marque-pages'
      : 'Bookmarks';

  const swipeHintText =
    settings.language === 'ar'
      ? 'اسحب يميناً أو يساراً لتقليب الصفحات'
      : settings.language === 'ha'
      ? 'Ja zuwa dama ko hagu don juya shafi'
      : settings.language === 'fr'
      ? 'Glissez pour tourner la page'
      : 'Swipe right or left to turn pages';

  const noBookmarksText =
    settings.language === 'ar'
      ? 'لا توجد علامات محفوظة بعد — اضغط على أي آية لحفظها'
      : settings.language === 'ha'
      ? 'Babu alamar tsaya har yanzu — danna kowace aya don ajiyewa'
      : settings.language === 'fr'
      ? 'Aucun marque-page — touchez un verset pour le sauvegarder'
      : 'No bookmarks yet — tap any ayah to save it';

  const isFirstPageOfSurah = pageIdx === 0;
  const canGoPrev = pageIdx > 0 || surahNumber > 1;
  const canGoNext = pageIdx < pageGroups.length - 1 || surahNumber < 114;

  const surahByNum = useMemo(() => {
    const m = new Map<number, SurahInfo>();
    for (const s of SURAHS) m.set(s.number, s);
    return m;
  }, []);

  const animClass =
    turnAnimDir === 'next'
      ? 'mushaf-turn-next'
      : turnAnimDir === 'prev'
      ? 'mushaf-turn-prev'
      : '';

  return (
    <div className="min-h-dvh app-mint-canvas pb-32 select-none">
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
              className="mt-0.5 inline-flex items-center gap-1 rounded-full bg-white/75 hover:bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#006B1B] shadow-sm border border-[#006B1B]/15 transition active:scale-95 max-w-[220px] sm:max-w-sm"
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

        {/* Clean Reader Controls — pure Tajweed toggle (NO legend box, NO extra buttons) */}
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
              className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/75 text-[#004d14] hover:bg-white transition"
              title={t.mushafTheme}
              aria-label={t.mushafTheme}
            >
              <SunMoon className="h-4 w-4" />
            </button>

            <button
              onClick={handleBookmarkPageButton}
              className={`inline-flex h-8 w-8 items-center justify-center rounded-full transition ${
                currentPageHasBookmark
                  ? 'bg-[#006B1B] text-white shadow-sm'
                  : 'bg-white/75 text-[#004d14] hover:bg-white'
              }`}
              title={bookmarksTitle}
              aria-label={bookmarksTitle}
            >
              <Bookmark className={`h-4 w-4 ${currentPageHasBookmark ? 'fill-current' : ''}`} />
            </button>

            {bookmarks.length > 0 && (
              <button
                onClick={() => setShowBookmarksSheet(true)}
                className="inline-flex items-center gap-1 rounded-full bg-white/75 px-2.5 py-1.5 font-extrabold text-[#006B1B] hover:bg-white transition font-latin tabular-nums"
                aria-label={bookmarksTitle}
              >
                <span>{bookmarks.length}</span>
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
      </header>

      {/* Single Swipeable Mushaf Page */}
      <main
        className="mx-auto max-w-4xl px-2.5 sm:px-6 pt-3 overflow-x-hidden touch-pan-y"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
      >
        <div
          className={`rounded-[26px] border-2 shadow-[0_14px_38px_rgba(0,77,20,0.12)] px-4 sm:px-10 py-5 sm:py-8 min-h-[68dvh] flex flex-col justify-between transition-colors ${theme.sheet} ${animClass}`}
          style={{
            transform: dragX !== 0 ? `translateX(${dragX}px)` : undefined,
            transition: isDragging
              ? 'none'
              : 'transform 240ms cubic-bezier(0.22, 1, 0.36, 1), background-color 200ms',
          }}
        >
          <div>
            {/* Show ornate Surah banner & Bismillah ONLY on the first page of a Surah */}
            {isFirstPageOfSurah && (
              <>
                <div
                  className={`mb-5 rounded-2xl border bg-gradient-to-r py-3.5 px-4 text-center shadow-inner flex flex-col items-center ${theme.banner}`}
                >
                  <SurahCalligraphy
                    surahNumber={surah.number}
                    label={surah.name}
                    className={theme.accent}
                    heightClass="h-11 sm:h-14"
                  />
                  <p className={`mt-1 text-xs font-bold opacity-85 ${theme.accent}`}>
                    {surah.englishName} · {surah.englishNameTranslation} · {surah.numberOfAyahs}{' '}
                    {t.ayahWord}
                  </p>
                </div>

                {surahNumber !== 1 && surahNumber !== 9 && (
                  <div className="mb-6 flex justify-center">
                    <BismillahCalligraphy
                      className={theme.accent}
                      heightClass="h-8 sm:h-11"
                    />
                  </div>
                )}
              </>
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
            ) : currentGroup ? (
              <div
                className={`${fontClass} text-justify leading-[2.45] sm:leading-[2.65] select-text ${theme.text}`}
                style={{ fontSize: `${settings.fontSize}px`, textAlignLast: 'center' }}
                dir="rtl"
              >
                {currentGroup.ayahs.map((ayah) => {
                  const useTajweed = settings.tajweedEnabled && Boolean(ayah.tajweedText);
                  const rawText =
                    ayah.numberInSurah === 1 && surahNumber !== 1 && surahNumber !== 9
                      ? stripLeadingBasmalah(
                          useTajweed ? ayah.tajweedText! : ayah.text,
                          surahNumber,
                          useTajweed
                        )
                      : useTajweed
                      ? ayah.tajweedText!
                      : ayah.text;

                  const isBookmarked = bookmarkedIds.has(`${surahNumber}:${ayah.numberInSurah}`);

                  return (
                    <span
                      key={ayah.numberInSurah}
                      className={`inline cursor-pointer rounded-md transition-colors ${
                        isBookmarked ? 'bg-emerald-500/18' : ''
                      }`}
                      onClick={(e) => {
                        if (Math.abs(dragX) > 6) {
                          e.preventDefault();
                          return;
                        }
                        onToggleBookmark(surahNumber, currentGroup.page, ayah.numberInSurah);
                      }}
                    >
                      {useTajweed ? renderTajweedText(rawText) : rawText}{' '}
                      <span
                        className={`inline-flex items-center justify-center align-middle mx-1 h-7 min-w-[2rem] px-1.5 rounded-full border font-bold ${
                          isBookmarked
                            ? 'bg-[#006B1B] border-[#004d14] text-white'
                            : theme.marker
                        }`}
                        style={{
                          fontSize: `${Math.max(12, Math.round(settings.fontSize * 0.44))}px`,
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
            ) : null}
          </div>

          {/* Subtle Mushaf Page Footer (page X of 604 + swipe hint + gentle arrows) */}
          {!loading && currentGroup && (
            <div className={`mt-6 pt-3 border-t border-emerald-500/20 flex items-center justify-between gap-2 text-xs font-bold ${theme.accent}`}>
              <button
                onClick={goToPrevPage}
                disabled={!canGoPrev}
                className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-emerald-500/15 disabled:opacity-30 transition"
                aria-label="Previous page"
              >
                <ChevronRight className="h-5 w-5" />
              </button>

              <div className="text-center min-w-0">
                <p className="font-extrabold tabular-nums">
                  {t.pageWord} <span className="font-latin">{currentGroup.page}</span> / 604 ·{' '}
                  {t.juzWord} <span className="font-latin">{currentGroup.juz}</span>
                </p>
                <p className="text-[10px] opacity-70 truncate mt-0.5">{swipeHintText}</p>
              </div>

              <button
                onClick={goToNextPage}
                disabled={!canGoNext}
                className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-emerald-500/15 disabled:opacity-30 transition"
                aria-label="Next page"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            </div>
          )}
        </div>
      </main>

      {/* Saved Bookmarks Sheet */}
      {showBookmarksSheet && (
        <div
          className="fixed inset-0 z-[85] flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-sm p-0 sm:p-4"
          onClick={() => setShowBookmarksSheet(false)}
        >
          <div
            className="w-full max-w-md rounded-t-[28px] sm:rounded-[28px] bg-white p-5 shadow-2xl max-h-[75dvh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div className="flex items-center gap-2 text-[#004d14]">
                <Bookmark className="h-5 w-5 text-[#006B1B] fill-[#006B1B]" />
                <h3 className="text-base sm:text-lg font-extrabold">{bookmarksTitle}</h3>
              </div>
              <button
                onClick={() => setShowBookmarksSheet(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200"
                aria-label={t.closeLabel}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {bookmarks.length === 0 ? (
              <p className="py-10 text-center text-sm font-semibold text-slate-500">
                {noBookmarksText}
              </p>
            ) : (
              <div className="overflow-y-auto divide-y divide-gray-100 mt-1">
                {bookmarks.map((bm) => {
                  const info = surahByNum.get(bm.surahNumber);
                  return (
                    <div
                      key={bm.id}
                      className="flex items-center justify-between gap-3 py-3"
                    >
                      <button
                        onClick={() => {
                          onOpenBookmark(bm.surahNumber, bm.page);
                          setShowBookmarksSheet(false);
                        }}
                        className="flex-1 flex items-center justify-between gap-3 text-start rounded-xl px-2 py-1 hover:bg-[#f0fdf4] transition min-w-0"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-extrabold text-[#004d14] truncate">
                            {info?.englishName || `Surah ${bm.surahNumber}`} · {t.pageWord} {bm.page}
                          </p>
                          <p className="text-xs font-semibold text-slate-500">
                            {t.ayahWord} {bm.ayahNumber}
                          </p>
                        </div>
                        <SurahCalligraphy
                          surahNumber={bm.surahNumber}
                          label={info?.name}
                          className="text-[#004d14] shrink-0"
                          heightClass="h-7"
                        />
                      </button>
                      <button
                        onClick={() => onToggleBookmark(bm.surahNumber, bm.page, bm.ayahNumber)}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-red-600 hover:bg-red-50 transition"
                        aria-label="Remove bookmark"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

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

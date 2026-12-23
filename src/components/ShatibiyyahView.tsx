import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpenText,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Loader2,
  Minus,
  Pause,
  Play,
  Plus,
  Radio,
  Search,
  SkipBack,
  SkipForward,
  UserCheck,
} from 'lucide-react';
import { AudioTrack, ShatibiyyahChapter, ShatibiyyahReciter } from '../types';
import { Translations } from '../i18n';
import { buildShatibiyyahAudioUrl } from '../utils/offlineAudio';
import shatibiyyahRaw from '../data/shatibiyyah.json';
import shRecitersRaw from '../data/shatibiyyahReciters.json';

interface ShatibiyyahViewProps {
  onBack: () => void;
  currentTrack: AudioTrack | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  onPlayTrack: (track: AudioTrack, initialSeekFraction?: number) => void;
  onSeekToFraction: (fraction: number) => void;
  offlineKeys: Set<string>;
  downloadProgress: Record<string, number>;
  onDownloadTrack: (track: AudioTrack) => void;
  defaultAutoTrace?: boolean;
  registerAutoAdvance?: (fn: (() => void) | null) => void;
  t: Translations;
}

const CHAPTERS = shatibiyyahRaw as ShatibiyyahChapter[];
const RECITERS = shRecitersRaw as ShatibiyyahReciter[];

// Uniform Bahr at-Tawil meter indexing — every bayt of Ash-Shatibiyyah shares identical prosodic meter
// (verified live against Sheikh Mishary's recording: ~10.9-11.0s per verse across chapters).
const CHAPTER_STARTS: number[] = [];
let globalVerseTotal = 0;

for (const ch of CHAPTERS) {
  CHAPTER_STARTS.push(globalVerseTotal);
  globalVerseTotal += ch.verses.length;
}

const CH77_VERSES = CHAPTERS[76]?.verses.length || 26;
const CH78_VERSES = CHAPTERS[77]?.verses.length || 14;
const COMBINED_TAIL_TOTAL = CH77_VERSES + CH78_VERSES;

function getReciterMode(rec: ShatibiyyahReciter): 'per-chapter' | 'continuous' | 'excerpt' {
  if (rec.mode) return rec.mode;
  return rec.tracks.length >= 9 ? 'per-chapter' : 'continuous';
}

function getContinuousTrackSpan(rec: ShatibiyyahReciter, trackIdx: number): { start: number; end: number } {
  const n = Math.max(1, rec.tracks.length);
  const start = (trackIdx / n) * globalVerseTotal;
  const end = trackIdx === n - 1 ? globalVerseTotal : ((trackIdx + 1) / n) * globalVerseTotal;
  return { start, end: Math.max(start + 1, end) };
}

function findGlobalVerseByIndex(globalIdx: number): { chIdx: number; verseIdx: number } {
  const clamped = Math.max(0, Math.min(globalVerseTotal - 1, Math.floor(globalIdx)));
  for (let chIdx = CHAPTERS.length - 1; chIdx >= 0; chIdx--) {
    if (clamped >= CHAPTER_STARTS[chIdx]) {
      return { chIdx, verseIdx: clamped - CHAPTER_STARTS[chIdx] };
    }
  }
  return { chIdx: 0, verseIdx: 0 };
}

export const ShatibiyyahView: React.FC<ShatibiyyahViewProps> = ({
  onBack,
  currentTrack,
  isPlaying,
  currentTime,
  duration,
  onPlayTrack,
  onSeekToFraction,
  offlineKeys,
  downloadProgress,
  onDownloadTrack,
  defaultAutoTrace = true,
  registerAutoAdvance,
  t,
}) => {
  const [selectedReciterId, setSelectedReciterId] = useState<string>(RECITERS[0].id);
  const [chapterIndex, setChapterIndex] = useState(0);
  const [search, setSearch] = useState('');
  const [showChapterList, setShowChapterList] = useState(false);
  const [autoTraceEnabled, setAutoTraceEnabled] = useState(defaultAutoTrace);
  // Per-chapter sync offset in seconds (negative = delay trace past spoken title intro)
  const [syncOffsetSec, setSyncOffsetSec] = useState(0);
  const verseRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const lastScrolledRef = useRef<string | null>(null);

  useEffect(() => {
    setAutoTraceEnabled(defaultAutoTrace);
  }, [defaultAutoTrace]);

  const selectedReciter = useMemo(
    () => RECITERS.find((r) => r.id === selectedReciterId) || RECITERS[0],
    [selectedReciterId]
  );

  const reciterMode = getReciterMode(selectedReciter);
  const chapterOffset = selectedReciter.chapterOffset ?? 0;
  const maxChapters =
    reciterMode === 'per-chapter'
      ? Math.min(CHAPTERS.length, selectedReciter.maxChapters ?? Math.max(0, selectedReciter.tracks.length - chapterOffset))
      : reciterMode === 'continuous'
      ? CHAPTERS.length
      : 0;

  const currentChapter = CHAPTERS[chapterIndex] || CHAPTERS[0];
  const isChapterAvailable =
    reciterMode === 'continuous' || (reciterMode === 'per-chapter' && chapterIndex < maxChapters);

  const getTrackInfoForChapter = useCallback(
    (chIdx: number, rec: ShatibiyyahReciter): { track: AudioTrack; trackIdx: number; available: boolean } => {
      const ch = CHAPTERS[chIdx] || CHAPTERS[0];
      const mode = getReciterMode(rec);
      const offset = rec.chapterOffset ?? 0;

      if (mode === 'per-chapter') {
        const isCombinedTail = Boolean(rec.combinedLastTrack) && (chIdx === 76 || chIdx === 77);
        const effectiveChIdx = isCombinedTail ? 76 : chIdx;
        const trackIdx = effectiveChIdx + offset;
        const limit = rec.maxChapters ?? Math.max(0, rec.tracks.length - offset);
        const valid = chIdx < limit && trackIdx >= 0 && trackIdx < rec.tracks.length;
        const filename = rec.tracks[Math.min(Math.max(0, trackIdx), rec.tracks.length - 1)];
        return {
          trackIdx,
          available: valid,
          track: {
            key: isCombinedTail
              ? `shatibiyyah:${rec.id}:ch:77-78`
              : `shatibiyyah:${rec.id}:ch:${ch.id}`,
            type: 'shatibiyyah',
            titleAr: isCombinedTail ? `${CHAPTERS[76].title} + ${CHAPTERS[77].title}` : ch.title,
            subtitleAr: `${t.navShatibiyyah} · ${rec.nameAr}`,
            url: buildShatibiyyahAudioUrl(rec.archiveId, filename),
            chapterId: ch.id,
            reciterId: rec.id,
          },
        };
      }

      if (mode === 'excerpt') {
        const trackIdx = Math.min(chIdx, rec.tracks.length - 1);
        const filename = rec.tracks[Math.max(0, trackIdx)];
        return {
          trackIdx,
          available: true,
          track: {
            key: `shatibiyyah:${rec.id}:excerpt:${trackIdx + 1}`,
            type: 'shatibiyyah',
            titleAr: `${rec.nameAr} (${trackIdx + 1}/${rec.tracks.length})`,
            subtitleAr: t.navShatibiyyah,
            url: buildShatibiyyahAudioUrl(rec.archiveId, filename),
            chapterId: ch.id,
            reciterId: rec.id,
          },
        };
      }

      // Continuous full-matn recording (1 or 4 parts covering all 1,173 verses)
      const gIdx = CHAPTER_STARTS[chIdx] || 0;
      const trackIdx = Math.min(
        rec.tracks.length - 1,
        Math.floor((gIdx / globalVerseTotal) * rec.tracks.length)
      );
      const filename = rec.tracks[Math.max(0, trackIdx)];
      return {
        trackIdx,
        available: true,
        track: {
          key: `shatibiyyah:${rec.id}:part:${trackIdx + 1}`,
          type: 'shatibiyyah',
          titleAr: `${t.navShatibiyyah} (${trackIdx + 1}/${rec.tracks.length})`,
          subtitleAr: `${rec.nameAr} · ${ch.title}`,
          url: buildShatibiyyahAudioUrl(rec.archiveId, filename),
          chapterId: ch.id,
          reciterId: rec.id,
        },
      };
    },
    [t.navShatibiyyah]
  );

  const { track: chapterTrack, trackIdx: currentTrackIdx, available: trackAvailable } = useMemo(
    () => getTrackInfoForChapter(chapterIndex, selectedReciter),
    [chapterIndex, selectedReciter, getTrackInfoForChapter]
  );

  const isThisAudioActive =
    currentTrack?.type === 'shatibiyyah' &&
    currentTrack?.reciterId === selectedReciter.id &&
    (reciterMode === 'per-chapter'
      ? currentTrack?.key === chapterTrack.key
      : currentTrack?.url === chapterTrack.url);

  const isDownloaded = offlineKeys.has(chapterTrack.key);
  const dlPct = downloadProgress[chapterTrack.key];

  // Reset scroll guard when chapter or reciter changes
  useEffect(() => {
    lastScrolledRef.current = null;
  }, [chapterIndex, selectedReciterId]);

  // Register auto-advance handler for seamless chapter-to-chapter playback
  useEffect(() => {
    if (!registerAutoAdvance) return;
    registerAutoAdvance(() => {
      if (reciterMode !== 'per-chapter') return;
      if (selectedReciter.combinedLastTrack && chapterIndex >= 76) return;
      const nextIdx = chapterIndex + 1;
      if (nextIdx < maxChapters) {
        const nextInfo = getTrackInfoForChapter(nextIdx, selectedReciter);
        if (nextInfo.available) {
          setChapterIndex(nextIdx);
          onPlayTrack(nextInfo.track, 0);
        }
      }
    });
    return () => registerAutoAdvance(null);
  }, [registerAutoAdvance, reciterMode, chapterIndex, maxChapters, getTrackInfoForChapter, selectedReciter, onPlayTrack]);

  // Compute exact fraction for tapping a verse inside the current chapter
  const getSeekFractionForVerse = useCallback(
    (chIdx: number, vIdx: number): number => {
      const chLen = CHAPTERS[chIdx]?.verses.length || 1;
      if (reciterMode === 'per-chapter') {
        const isCombinedTail = Boolean(selectedReciter.combinedLastTrack) && (chIdx === 76 || chIdx === 77);
        const baseFrac = isCombinedTail
          ? ((chIdx === 77 ? CH77_VERSES : 0) + vIdx) / COMBINED_TAIL_TOTAL
          : vIdx / chLen;
        if (Number.isFinite(duration) && duration > 0 && syncOffsetSec !== 0) {
          return Math.max(0, Math.min(0.995, (baseFrac * duration - syncOffsetSec) / duration));
        }
        return Math.max(0, Math.min(0.995, baseFrac));
      }
      if (reciterMode === 'continuous') {
        const gIdx = (CHAPTER_STARTS[chIdx] || 0) + vIdx;
        const trIdx = Math.min(
          selectedReciter.tracks.length - 1,
          Math.floor((gIdx / globalVerseTotal) * selectedReciter.tracks.length)
        );
        const { start, end } = getContinuousTrackSpan(selectedReciter, trIdx);
        return Math.max(0, Math.min(0.995, (gIdx - start) / Math.max(1, end - start)));
      }
      return 0;
    },
    [reciterMode, selectedReciter, duration, syncOffsetSec]
  );

  // LIVE VERSE-BY-VERSE TRACING (strictly ONLY for Ash-Shatibiyyah!)
  const tracedPosition = useMemo((): { chIdx: number; verseIdx: number } | null => {
    if (
      !autoTraceEnabled ||
      !isThisAudioActive ||
      !Number.isFinite(duration) ||
      duration <= 0 ||
      reciterMode === 'excerpt'
    ) {
      return null;
    }
    const adjustedTime = Math.max(0, Math.min(duration - 0.05, currentTime + syncOffsetSec));
    const progressFrac = Math.max(0, Math.min(0.9999, adjustedTime / duration));
    if (reciterMode === 'per-chapter') {
      const isCombinedTail = Boolean(selectedReciter.combinedLastTrack) && (chapterIndex === 76 || chapterIndex === 77);
      if (isCombinedTail) {
        const localGlobal = Math.floor(progressFrac * COMBINED_TAIL_TOTAL);
        if (localGlobal < CH77_VERSES) {
          return { chIdx: 76, verseIdx: localGlobal };
        }
        return { chIdx: 77, verseIdx: Math.min(CH78_VERSES - 1, localGlobal - CH77_VERSES) };
      }
      const chLen = CHAPTERS[chapterIndex]?.verses.length || 1;
      const vIdx = Math.min(chLen - 1, Math.floor(progressFrac * chLen));
      return { chIdx: chapterIndex, verseIdx: vIdx };
    }
    const { start, end } = getContinuousTrackSpan(selectedReciter, currentTrackIdx);
    const targetGlobal = start + progressFrac * (end - start);
    return findGlobalVerseByIndex(targetGlobal);
  }, [
    autoTraceEnabled,
    isThisAudioActive,
    duration,
    currentTime,
    syncOffsetSec,
    reciterMode,
    chapterIndex,
    selectedReciter,
    currentTrackIdx,
  ]);

  // Automatically flip displayed chapter for continuous recordings OR combined ch77+ch78 tail track
  useEffect(() => {
    if (!autoTraceEnabled || !isPlaying || !tracedPosition) return;
    const isCombinedTail =
      reciterMode === 'per-chapter' &&
      Boolean(selectedReciter.combinedLastTrack) &&
      (chapterIndex === 76 || chapterIndex === 77);
    if ((reciterMode === 'continuous' || isCombinedTail) && tracedPosition.chIdx !== chapterIndex) {
      setChapterIndex(tracedPosition.chIdx);
    }
  }, [autoTraceEnabled, reciterMode, selectedReciter, isPlaying, tracedPosition, chapterIndex]);

  const activeVerseIdx =
    tracedPosition && tracedPosition.chIdx === chapterIndex ? tracedPosition.verseIdx : -1;

  // Scroll only once per verse transition so user can still scroll freely
  useEffect(() => {
    if (!autoTraceEnabled || activeVerseIdx < 0) return;
    const verse = currentChapter.verses[activeVerseIdx];
    if (!verse) return;
    const scrollKey = `${currentChapter.id}:${verse.n}`;
    if (lastScrolledRef.current === scrollKey) return;
    lastScrolledRef.current = scrollKey;
    verseRefs.current[scrollKey]?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    });
  }, [activeVerseIdx, autoTraceEnabled, currentChapter]);

  const jumpToVerse = (vIdx: number) => {
    if (reciterMode === 'excerpt' || !trackAvailable) return;
    const safeIdx = Math.max(0, Math.min(currentChapter.verses.length - 1, vIdx));
    const frac = getSeekFractionForVerse(chapterIndex, safeIdx);
    lastScrolledRef.current = null;
    if (!isThisAudioActive) {
      onPlayTrack(chapterTrack, frac);
    } else {
      onSeekToFraction(frac);
    }
  };

  const handlePlayChapterToggle = () => {
    if (!trackAvailable) return;
    if (isThisAudioActive) {
      onPlayTrack(chapterTrack);
    } else {
      const isCombinedCh78 = Boolean(selectedReciter.combinedLastTrack) && chapterIndex === 77;
      const startFrac =
        reciterMode === 'continuous' || isCombinedCh78
          ? getSeekFractionForVerse(chapterIndex, 0)
          : 0;
      onPlayTrack(chapterTrack, startFrac);
    }
  };

  const filteredChapters = useMemo(() => {
    const q = search.trim();
    if (!q) return CHAPTERS;
    return CHAPTERS.filter(
      (c) =>
        c.title.includes(q) ||
        c.verses.some((v) => v.a.includes(q) || v.b.includes(q) || String(v.n) === q)
    );
  }, [search]);

  const activeVerseObj = activeVerseIdx >= 0 ? currentChapter.verses[activeVerseIdx] : null;
  const progressPct = isThisAudioActive && duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div className="min-h-dvh app-mint-canvas pb-36">
      {/* Header */}
      <header className="surah-header-canvas pt-safe px-4 sm:px-6 pb-4 shadow-sm">
        <div className="mx-auto max-w-5xl">
          <div className="flex items-center justify-between py-2">
            <button
              onClick={onBack}
              className="flex h-10 w-10 items-center justify-center rounded-full text-[#004d14] hover:bg-white/40 transition"
              aria-label={t.backLabel}
            >
              <ChevronRight
                className={`h-6 w-6 ${t.dir === 'ltr' ? 'rotate-180' : ''}`}
                strokeWidth={2.6}
              />
            </button>
            <div className="text-center min-w-0 px-2">
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#004d14] truncate">
                {t.shatibiyyahPageTitle}
              </h1>
              <p className="text-xs font-bold text-[#006B1B] truncate">
                {t.shatibiyyahPageSub}
              </p>
            </div>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/50 text-[#006B1B]">
              <BookOpenText className="h-5 w-5" />
            </div>
          </div>

          {/* 7 Authentic Shatibiyyah Reciters */}
          <div className="mt-2">
            <div className="flex items-center gap-1.5 mb-2 text-xs font-extrabold text-[#004d14]">
              <UserCheck className="h-4 w-4 text-[#006B1B]" />
              <span>{t.chooseShReciter}</span>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1.5">
              {RECITERS.map((rec) => {
                const active = rec.id === selectedReciter.id;
                return (
                  <button
                    key={rec.id}
                    onClick={() => {
                      setSelectedReciterId(rec.id);
                      setSyncOffsetSec(0);
                    }}
                    className={`shrink-0 rounded-2xl px-3.5 py-2 text-start border transition min-w-[155px] ${
                      active
                        ? 'hero-emerald-card text-white border-[#004d14] shadow-md'
                        : 'bg-white/85 text-[#004d14] border-white hover:bg-white'
                    }`}
                  >
                    <p className="text-xs sm:text-sm font-extrabold truncate">{rec.nameAr}</p>
                    <p
                      className={`text-[10px] font-semibold truncate ${
                        active ? 'text-emerald-100' : 'text-[#006B1B]'
                      }`}
                    >
                      {rec.style}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 sm:px-6 pt-4 space-y-4">
        {/* Chapter Controls + Auto-Tracing Toggle + Play/Download */}
        <section className="rounded-[24px] bg-white/92 p-4 shadow-sm border border-white flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <button
              onClick={() => setShowChapterList((v) => !v)}
              className="inline-flex items-center gap-2 rounded-full bg-[#ecfdf2] border border-[#006B1B]/20 px-4 py-2 text-xs sm:text-sm font-extrabold text-[#004d14] hover:bg-[#dcfce7] transition max-w-full"
            >
              <span className="truncate">
                {t.chapterLabel} {currentChapter.id} {t.ofWord} {CHAPTERS.length}: {currentChapter.title}
              </span>
            </button>

            <div className="flex items-center gap-2 flex-wrap">
              {reciterMode !== 'excerpt' && (
                <button
                  onClick={() => setAutoTraceEnabled((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-bold transition ${
                    autoTraceEnabled
                      ? 'bg-emerald-100 text-[#006B1B] ring-1 ring-[#006B1B]/30'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  <Radio className="h-3.5 w-3.5" />
                  <span>{autoTraceEnabled ? t.tracingOn : t.tracingOff}</span>
                </button>
              )}

              <button
                onClick={() => trackAvailable && !isDownloaded && onDownloadTrack(chapterTrack)}
                disabled={!trackAvailable || isDownloaded || dlPct !== undefined}
                className={`flex h-9 px-3 items-center gap-1 rounded-full text-xs font-bold transition disabled:opacity-45 ${
                  isDownloaded
                    ? 'bg-[#dcfce7] text-[#006B1B]'
                    : 'bg-slate-100 text-slate-700 hover:bg-emerald-100'
                }`}
                title={t.downloadChapterTitle}
              >
                {dlPct !== undefined ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span className="font-latin">{dlPct}%</span>
                  </>
                ) : isDownloaded ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>{t.savedLabel}</span>
                  </>
                ) : (
                  <>
                    <Download className="h-3.5 w-3.5" />
                    <span>{t.downloadLabel}</span>
                  </>
                )}
              </button>

              <button
                onClick={handlePlayChapterToggle}
                disabled={!trackAvailable}
                className="flex h-10 items-center gap-2 rounded-full bg-[#006B1B] px-4 text-xs sm:text-sm font-bold text-white shadow hover:bg-[#004d14] transition active:scale-95 disabled:opacity-45"
              >
                {isThisAudioActive && isPlaying ? (
                  <>
                    <Pause className="h-4 w-4 fill-current" />
                    <span>{t.stopLabel}</span>
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4 fill-current" />
                    <span>{t.playChapter}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Unavailable Chapter Banner + One-Tap Switch to Hashem Abu Nour (78/78) */}
          {!isChapterAvailable && reciterMode === 'per-chapter' && (
            <div className="rounded-2xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-amber-900">
              <span className="inline-flex items-center gap-1.5">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{t.unavailableForReciter} ({selectedReciter.nameAr})</span>
              </span>
              <button
                onClick={() => setSelectedReciterId('hashem-abu-nour')}
                className="rounded-full bg-[#006B1B] px-3 py-1 text-[11px] font-extrabold text-white hover:bg-[#004d14] transition"
              >
                الشيخ هاشم أبو نور (78/78)
              </button>
            </div>
          )}

          {/* Excerpt Reciter Notice */}
          {reciterMode === 'excerpt' && (
            <div className="rounded-2xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-amber-900">
              <span className="inline-flex items-center gap-1.5">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{selectedReciter.style} — {selectedReciter.nameAr}</span>
              </span>
              <button
                onClick={() => setSelectedReciterId('mishary-alafasy')}
                className="rounded-full bg-[#006B1B] px-3 py-1 text-[11px] font-extrabold text-white hover:bg-[#004d14] transition"
              >
                الشيخ مشاري العفاسي (78/78)
              </button>
            </div>
          )}

          {/* Live Tracing Bar with Quick Verse Stepper & Sync Nudge */}
          {autoTraceEnabled && reciterMode !== 'excerpt' && isChapterAvailable && (
            <div className="rounded-2xl bg-[#f0fdf4] border border-emerald-200/80 px-3.5 py-2.5 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2 flex-wrap text-xs font-bold text-[#004d14]">
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      isThisAudioActive && isPlaying ? 'bg-[#006B1B] animate-pulse' : 'bg-emerald-400'
                    }`}
                  />
                  {activeVerseObj ? (
                    <span>
                      {t.verseLabel} <span className="font-latin tabular-nums">{activeVerseObj.n}</span>{' '}
                      ({activeVerseIdx + 1}/{currentChapter.verses.length})
                    </span>
                  ) : (
                    <span>{reciterMode === 'per-chapter' ? t.tapVerseHint : t.multiChapterNote}</span>
                  )}
                </span>

                <div className="flex items-center gap-2 shrink-0">
                  {/* Fine Sync Calibration (-1s / +1s) */}
                  <div className="flex items-center gap-1 rounded-full bg-white px-1.5 py-0.5 border border-emerald-200/70">
                    <button
                      onClick={() => setSyncOffsetSec((s) => Math.max(-30, s - 1))}
                      className="flex h-6 w-6 items-center justify-center rounded-full text-[#006B1B] hover:bg-emerald-100"
                      title="Delay trace -1s"
                      aria-label="Delay trace 1 second"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <button
                      onClick={() => setSyncOffsetSec(0)}
                      className="font-latin text-[10px] font-extrabold text-[#004d14] min-w-[2.2rem] text-center tabular-nums"
                      title="Reset sync offset"
                    >
                      {syncOffsetSec > 0 ? `+${syncOffsetSec}s` : `${syncOffsetSec}s`}
                    </button>
                    <button
                      onClick={() => setSyncOffsetSec((s) => Math.min(30, s + 1))}
                      className="flex h-6 w-6 items-center justify-center rounded-full text-[#006B1B] hover:bg-emerald-100"
                      title="Advance trace +1s"
                      aria-label="Advance trace 1 second"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>

                  {/* Prev / Next Verse */}
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => jumpToVerse((activeVerseIdx >= 0 ? activeVerseIdx : 0) - 1)}
                      disabled={activeVerseIdx <= 0}
                      className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#006B1B] shadow-sm disabled:opacity-40 hover:bg-[#dcfce7] transition"
                      aria-label={t.prevChapter}
                    >
                      <SkipBack className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => jumpToVerse((activeVerseIdx >= 0 ? activeVerseIdx : -1) + 1)}
                      disabled={activeVerseIdx >= currentChapter.verses.length - 1}
                      className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#006B1B] shadow-sm disabled:opacity-40 hover:bg-[#dcfce7] transition"
                      aria-label={t.nextChapter}
                    >
                      <SkipForward className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
              <div className="h-1.5 w-full rounded-full bg-emerald-200/70 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#006B1B] transition-[width] duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          )}

          {/* Expandable Chapters Drawer */}
          {showChapterList && (
            <div className="pt-2 border-t border-emerald-100">
              <div className="relative mb-2">
                <Search
                  className={`absolute ${
                    t.dir === 'rtl' ? 'right-3' : 'left-3'
                  } top-1/2 -translate-y-1/2 h-4 w-4 text-emerald-700/60`}
                />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={t.searchShPlaceholder}
                  className={`w-full rounded-full bg-[#f0fdf4] py-2 ${
                    t.dir === 'rtl' ? 'pr-9 pl-4' : 'pl-9 pr-4'
                  } text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#006B1B]/30`}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1.5 max-h-64 overflow-y-auto">
                {filteredChapters.map((ch) => {
                  const realIdx = CHAPTERS.findIndex((x) => x.id === ch.id);
                  const active = realIdx === chapterIndex;
                  const chAvail =
                    reciterMode === 'continuous' || (reciterMode === 'per-chapter' && realIdx < maxChapters);
                  return (
                    <button
                      key={ch.id}
                      onClick={() => {
                        setChapterIndex(realIdx);
                        setShowChapterList(false);
                      }}
                      className={`rounded-xl px-3 py-2 text-start text-xs font-bold transition ${
                        active
                          ? 'bg-[#006B1B] text-white'
                          : chAvail
                          ? 'bg-[#f4fdf7] text-[#004d14] hover:bg-[#dcfce7]'
                          : 'bg-slate-50 text-slate-400 hover:bg-slate-100'
                      }`}
                    >
                      {ch.id}. {ch.title} ({ch.verses.length})
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* Complete Verses Sheet WITH LIVE TRACING */}
        <section className="rounded-[28px] bg-[#fffef8] border-2 border-[#006B1B]/18 shadow-[0_14px_38px_rgba(0,77,20,0.1)] p-4 sm:p-8">
          <div className="text-center pb-5 mb-5 border-b border-emerald-100">
            <h2 className="font-surah-calligraphy text-3xl sm:text-4xl font-bold text-[#004d14]">
              {currentChapter.title}
            </h2>
            <p className="mt-1 text-xs font-bold text-[#006B1B]">
              {t.tapVerseHint}
            </p>
          </div>

          <div className="space-y-3" dir="rtl">
            {currentChapter.verses.map((v, idx) => {
              const isHighlighted = idx === activeVerseIdx;
              const vKey = `${currentChapter.id}:${v.n}`;
              return (
                <div
                  key={v.n}
                  ref={(el) => {
                    verseRefs.current[vKey] = el;
                  }}
                  onClick={() => jumpToVerse(idx)}
                  className={`cursor-pointer rounded-2xl px-4 py-3.5 transition-all duration-300 border ${
                    isHighlighted
                      ? 'bg-[#d9fce4] border-[#006B1B] shadow-[0_6px_20px_rgba(0,107,27,0.2)] scale-[1.012]'
                      : 'bg-white border-emerald-100/70 hover:bg-[#f4fdf7]'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <span
                      className={`mt-1 relative flex h-8 min-w-[2.25rem] px-1.5 shrink-0 items-center justify-center rounded-full font-latin text-xs font-extrabold tabular-nums transition ${
                        isHighlighted
                          ? 'bg-[#006B1B] text-white shadow'
                          : 'bg-[#ecfdf2] text-[#006B1B]'
                      }`}
                    >
                      {isHighlighted && isPlaying && (
                        <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-300 ring-2 ring-white animate-pulse" />
                      )}
                      {v.n}
                    </span>

                    <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-1 font-matn text-xl sm:text-2xl font-medium text-[#0c2d13]">
                      <p className={isHighlighted ? 'text-[#004d14] font-bold' : ''}>{v.a}</p>
                      {v.b && (
                        <p className={`md:text-left ${isHighlighted ? 'text-[#004d14] font-bold' : ''}`}>
                          {v.b}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Prev / Next Chapter */}
        <div className="flex items-center justify-between gap-3">
          <button
            onClick={() => chapterIndex > 0 && setChapterIndex((i) => i - 1)}
            disabled={chapterIndex <= 0}
            className="flex-1 flex items-center justify-center gap-2 rounded-full bg-white py-3 text-sm font-extrabold text-[#004d14] shadow-sm disabled:opacity-40"
          >
            <ChevronRight className={`h-4 w-4 ${t.dir === 'ltr' ? 'rotate-180' : ''}`} />
            <span>{t.prevChapter}</span>
          </button>
          <button
            onClick={() => chapterIndex < CHAPTERS.length - 1 && setChapterIndex((i) => i + 1)}
            disabled={chapterIndex >= CHAPTERS.length - 1}
            className="flex-1 flex items-center justify-center gap-2 rounded-full bg-[#006B1B] py-3 text-sm font-extrabold text-white shadow-sm disabled:opacity-40"
          >
            <span>{t.nextChapter}</span>
            <ChevronLeft className={`h-4 w-4 ${t.dir === 'ltr' ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </main>
    </div>
  );
};

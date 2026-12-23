import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpenText,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Loader2,
  Pause,
  Play,
  Radio,
  Search,
  UserCheck,
} from 'lucide-react';
import { AudioTrack, ShatibiyyahChapter, ShatibiyyahReciter } from '../types';
import { buildShatibiyyahAudioUrl } from '../utils/offlineAudio';
import shatibiyyahRaw from '../data/shatibiyyah.json';
import shRecitersRaw from '../data/shatibiyyahReciters.json';

interface ShatibiyyahViewProps {
  onBack: () => void;
  currentTrack: AudioTrack | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  onPlayTrack: (track: AudioTrack) => void;
  onSeekToFraction: (fraction: number) => void;
  offlineKeys: Set<string>;
  downloadProgress: Record<string, number>;
  onDownloadTrack: (track: AudioTrack) => void;
  defaultAutoTrace?: boolean;
}

const CHAPTERS = shatibiyyahRaw as ShatibiyyahChapter[];
const RECITERS = shRecitersRaw as ShatibiyyahReciter[];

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
}) => {
  const [selectedReciterId, setSelectedReciterId] = useState<string>(RECITERS[0].id);
  const [chapterIndex, setChapterIndex] = useState(0);
  const [search, setSearch] = useState('');
  const [showChapterList, setShowChapterList] = useState(false);
  const [autoTraceEnabled, setAutoTraceEnabled] = useState(defaultAutoTrace);
  const verseRefs = useRef<Record<number, HTMLDivElement | null>>({});

  useEffect(() => {
    setAutoTraceEnabled(defaultAutoTrace);
  }, [defaultAutoTrace]);

  const selectedReciter = useMemo(
    () => RECITERS.find((r) => r.id === selectedReciterId) || RECITERS[0],
    [selectedReciterId]
  );

  const currentChapter = CHAPTERS[chapterIndex] || CHAPTERS[0];

  const getTrackForChapter = (chIdx: number, rec: ShatibiyyahReciter): AudioTrack => {
    const ch = CHAPTERS[chIdx] || CHAPTERS[0];
    // Map chapter index smoothly to the reciter's available track list
    const mappedIdx =
      rec.tracks.length >= CHAPTERS.length - 2
        ? Math.min(chIdx, rec.tracks.length - 1)
        : Math.min(
            Math.floor((chIdx / CHAPTERS.length) * rec.tracks.length),
            rec.tracks.length - 1
          );
    const filename = rec.tracks[Math.max(0, mappedIdx)];
    return {
      key: `shatibiyyah:${rec.id}:${ch.id}`,
      type: 'shatibiyyah',
      titleAr: ch.title,
      subtitleAr: `متن الشاطبية · ${rec.nameAr}`,
      url: buildShatibiyyahAudioUrl(rec.archiveId, filename),
      chapterId: ch.id,
      reciterId: rec.id,
    };
  };

  const chapterTrack = getTrackForChapter(chapterIndex, selectedReciter);
  const isThisChapterActive =
    currentTrack?.type === 'shatibiyyah' &&
    currentTrack?.chapterId === currentChapter.id &&
    currentTrack?.reciterId === selectedReciter.id;

  const isDownloaded = offlineKeys.has(chapterTrack.key);
  const dlPct = downloadProgress[chapterTrack.key];

  // LIVE VERSE-BY-VERSE TRACING (strictly ONLY for Ash-Shatibiyyah, NOT Quran!)
  const activeVerseIdx = useMemo(() => {
    if (!autoTraceEnabled || !isThisChapterActive || duration <= 0) return -1;
    const fraction = Math.max(0, Math.min(0.999, currentTime / duration));
    return Math.floor(fraction * currentChapter.verses.length);
  }, [autoTraceEnabled, isThisChapterActive, currentTime, duration, currentChapter.verses.length]);

  useEffect(() => {
    if (activeVerseIdx >= 0 && autoTraceEnabled) {
      const verse = currentChapter.verses[activeVerseIdx];
      if (verse && verseRefs.current[verse.n]) {
        verseRefs.current[verse.n]?.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
      }
    }
  }, [activeVerseIdx, autoTraceEnabled, currentChapter.verses]);

  const filteredChapters = useMemo(() => {
    const q = search.trim();
    if (!q) return CHAPTERS;
    return CHAPTERS.filter(
      (c) =>
        c.title.includes(q) ||
        c.verses.some((v) => v.a.includes(q) || v.b.includes(q) || String(v.n) === q)
    );
  }, [search]);

  return (
    <div className="min-h-dvh app-mint-canvas pb-36">
      {/* Header */}
      <header className="surah-header-canvas pt-safe px-4 sm:px-6 pb-4 shadow-sm">
        <div className="mx-auto max-w-5xl">
          <div className="flex items-center justify-between py-2">
            <button
              onClick={onBack}
              className="flex h-10 w-10 items-center justify-center rounded-full text-[#004d14] hover:bg-white/40 transition"
              aria-label="رجوع"
            >
              <ChevronRight className="h-6 w-6" strokeWidth={2.6} />
            </button>
            <div className="text-center">
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#004d14]">
                متن الشاطبية كاملاً
              </h1>
              <p className="text-xs font-bold text-[#006B1B]">
                حرز الأماني ووجه التهاني · ١١٧٣ بيتاً · ٧ قراء مع تتبع مباشر
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/50 text-[#006B1B]">
              <BookOpenText className="h-5 w-5" />
            </div>
          </div>

          {/* 7 Authentic Shatibiyyah Reciters */}
          <div className="mt-2">
            <div className="flex items-center gap-1.5 mb-2 text-xs font-extrabold text-[#004d14]">
              <UserCheck className="h-4 w-4 text-[#006B1B]" />
              <span>اختر قارئ متن الشاطبية (٧ قراء معتمدين)</span>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1.5">
              {RECITERS.map((rec) => {
                const active = rec.id === selectedReciter.id;
                return (
                  <button
                    key={rec.id}
                    onClick={() => setSelectedReciterId(rec.id)}
                    className={`shrink-0 rounded-2xl px-3.5 py-2 text-right border transition min-w-[155px] ${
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
              className="inline-flex items-center gap-2 rounded-full bg-[#ecfdf2] border border-[#006B1B]/20 px-4 py-2 text-xs sm:text-sm font-extrabold text-[#004d14] hover:bg-[#dcfce7] transition"
            >
              <span>
                الباب {currentChapter.id} من {CHAPTERS.length}: {currentChapter.title}
              </span>
            </button>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setAutoTraceEnabled((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-bold transition ${
                  autoTraceEnabled
                    ? 'bg-emerald-100 text-[#006B1B] ring-1 ring-[#006B1B]/30'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                <Radio className="h-3.5 w-3.5" />
                <span>{autoTraceEnabled ? 'تتبع الأبيات: مفعّل' : 'تتبع الأبيات: متوقف'}</span>
              </button>

              <button
                onClick={() => !isDownloaded && onDownloadTrack(chapterTrack)}
                disabled={isDownloaded || dlPct !== undefined}
                className={`flex h-9 px-3 items-center gap-1 rounded-full text-xs font-bold transition ${
                  isDownloaded
                    ? 'bg-[#dcfce7] text-[#006B1B]'
                    : 'bg-slate-100 text-slate-700 hover:bg-emerald-100'
                }`}
                title="تحميل هذا الباب أوفلاين"
              >
                {dlPct !== undefined ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span className="font-latin">{dlPct}%</span>
                  </>
                ) : isDownloaded ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>محفوظ</span>
                  </>
                ) : (
                  <>
                    <Download className="h-3.5 w-3.5" />
                    <span>تحميل</span>
                  </>
                )}
              </button>

              <button
                onClick={() => onPlayTrack(chapterTrack)}
                className="flex h-10 items-center gap-2 rounded-full bg-[#006B1B] px-4 text-xs sm:text-sm font-bold text-white shadow hover:bg-[#004d14] transition active:scale-95"
              >
                {isThisChapterActive && isPlaying ? (
                  <>
                    <Pause className="h-4 w-4 fill-current" />
                    <span>إيقاف</span>
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4 fill-current" />
                    <span>تشغيل الباب</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Expandable Chapters Drawer */}
          {showChapterList && (
            <div className="pt-2 border-t border-emerald-100">
              <div className="relative mb-2">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-emerald-700/60" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="ابحث عن باب أو بيت في متن الشاطبية..."
                  className="w-full rounded-full bg-[#f0fdf4] py-2 pr-9 pl-4 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#006B1B]/30"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1.5 max-h-64 overflow-y-auto">
                {filteredChapters.map((ch) => {
                  const realIdx = CHAPTERS.findIndex((x) => x.id === ch.id);
                  const active = realIdx === chapterIndex;
                  return (
                    <button
                      key={ch.id}
                      onClick={() => {
                        setChapterIndex(realIdx);
                        setShowChapterList(false);
                      }}
                      className={`rounded-xl px-3 py-2 text-right text-xs font-bold transition ${
                        active
                          ? 'bg-[#006B1B] text-white'
                          : 'bg-[#f4fdf7] text-[#004d14] hover:bg-[#dcfce7]'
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
              اضغط على أي بيت للانتقال المباشر إليه أثناء القراءة · تتبع الأبيات المباشر مفعّل للشاطبية
            </p>
          </div>

          <div className="space-y-3">
            {currentChapter.verses.map((v, idx) => {
              const isHighlighted = idx === activeVerseIdx;
              return (
                <div
                  key={v.n}
                  ref={(el) => {
                    verseRefs.current[v.n] = el;
                  }}
                  onClick={() => {
                    if (!isThisChapterActive) {
                      onPlayTrack(chapterTrack);
                    }
                    const frac = idx / Math.max(1, currentChapter.verses.length);
                    onSeekToFraction(frac);
                  }}
                  className={`cursor-pointer rounded-2xl px-4 py-3.5 transition-all duration-300 border ${
                    isHighlighted
                      ? 'bg-[#d9fce4] border-[#006B1B] shadow-[0_6px_20px_rgba(0,107,27,0.2)] scale-[1.015]'
                      : 'bg-white border-emerald-100/70 hover:bg-[#f4fdf7]'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <span
                      className={`mt-1 flex h-8 min-w-[2.25rem] px-1.5 shrink-0 items-center justify-center rounded-full font-latin text-xs font-extrabold tabular-nums transition ${
                        isHighlighted
                          ? 'bg-[#006B1B] text-white shadow'
                          : 'bg-[#ecfdf2] text-[#006B1B]'
                      }`}
                    >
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
            <ChevronRight className="h-4 w-4" />
            <span>الباب السابق</span>
          </button>
          <button
            onClick={() => chapterIndex < CHAPTERS.length - 1 && setChapterIndex((i) => i + 1)}
            disabled={chapterIndex >= CHAPTERS.length - 1}
            className="flex-1 flex items-center justify-center gap-2 rounded-full bg-[#006B1B] py-3 text-sm font-extrabold text-white shadow-sm disabled:opacity-40"
          >
            <span>الباب التالي</span>
            <ChevronLeft className="h-4 w-4" />
          </button>
        </div>
      </main>
    </div>
  );
};

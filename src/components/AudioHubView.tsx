import React, { useMemo, useState } from 'react';
import {
  Check,
  ChevronRight,
  Download,
  Headphones,
  Loader2,
  Pause,
  Play,
  Search,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { AppLanguage, AudioTrack, ReciterInfo, RiwayahInfo, SurahInfo } from '../types';
import { Translations } from '../i18n';
import {
  buildSurahAudioUrl,
  isSurahAvailableForReciter,
} from '../utils/offlineAudio';
import surahDataRaw from '../data/surahList.json';
import { SurahCalligraphy } from './SurahCalligraphy';

interface AudioHubViewProps {
  onBack: () => void;
  riwayat: RiwayahInfo[];
  selectedRiwayah: RiwayahInfo;
  onSelectRiwayah: (r: RiwayahInfo) => void;
  selectedReciter: ReciterInfo;
  onSelectReciter: (rec: ReciterInfo) => void;
  currentTrack: AudioTrack | null;
  isPlaying: boolean;
  onPlayTrack: (track: AudioTrack) => void;
  offlineKeys: Set<string>;
  downloadProgress: Record<string, number>;
  onDownloadTrack: (track: AudioTrack) => void;
  onBatchDownload: (tracks: AudioTrack[]) => void;
  t: Translations;
  language: AppLanguage;
}

const SURAHS = surahDataRaw as SurahInfo[];

export const AudioHubView: React.FC<AudioHubViewProps> = ({
  onBack,
  riwayat,
  selectedRiwayah,
  onSelectRiwayah,
  selectedReciter,
  onSelectReciter,
  currentTrack,
  isPlaying,
  onPlayTrack,
  offlineKeys,
  downloadProgress,
  onDownloadTrack,
  onBatchDownload,
  t,
  language,
}) => {
  const [search, setSearch] = useState('');
  const [showAllRiwayat, setShowAllRiwayat] = useState(true);

  const filteredSurahs = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return SURAHS;
    return SURAHS.filter(
      (s) =>
        s.name.includes(q) ||
        s.englishName.toLowerCase().includes(q) ||
        String(s.number) === q
    );
  }, [search]);

  const makeTrack = (s: SurahInfo): AudioTrack => ({
    key: `${selectedRiwayah.id}:${selectedReciter.id}:${String(s.number).padStart(3, '0')}`,
    type: 'quran',
    titleAr: s.name,
    subtitleAr: `${selectedReciter.nameAr} · ${selectedRiwayah.rawiAr}`,
    url: buildSurahAudioUrl(selectedReciter.server, s.number),
    surahNumber: s.number,
    riwayahId: selectedRiwayah.id,
    reciterId: selectedReciter.id,
  });

  const availableSurahs = useMemo(
    () => SURAHS.filter((s) => isSurahAvailableForReciter(selectedReciter.surahList, s.number)),
    [selectedReciter.surahList]
  );

  const downloadedCountForReciter = useMemo(
    () =>
      availableSurahs.filter((s) =>
        offlineKeys.has(
          `${selectedRiwayah.id}:${selectedReciter.id}:${String(s.number).padStart(3, '0')}`
        )
      ).length,
    [availableSurahs, offlineKeys, selectedRiwayah.id, selectedReciter.id]
  );

  const handleDownloadJuzAmma = () => {
    const tracks = availableSurahs
      .filter((s) => s.number >= 78)
      .map(makeTrack)
      .filter((t) => !offlineKeys.has(t.key));
    onBatchDownload(tracks);
  };

  const handleDownloadAllForReciter = () => {
    const tracks = availableSurahs.map(makeTrack).filter((t) => !offlineKeys.has(t.key));
    onBatchDownload(tracks);
  };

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
              <ChevronRight className={`h-6 w-6 ${t.dir === 'ltr' ? 'rotate-180' : ''}`} strokeWidth={2.6} />
            </button>
            <div className="text-center min-w-0 px-2">
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#004d14] truncate">
                {t.audioTitle}
              </h1>
              <p className="text-xs font-bold text-[#006B1B] truncate">
                {t.audioSub}
              </p>
            </div>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/50 text-[#006B1B]">
              <Headphones className="h-5 w-5" />
            </div>
          </div>

          {/* 20 Riwayat Selector Grid */}
          <div className="mt-2">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-extrabold text-[#004d14]">
                {t.chooseRiwayah} ({riwayat.length})
              </span>
              <button
                onClick={() => setShowAllRiwayat((v) => !v)}
                className="text-xs font-bold text-[#004d14] underline"
              >
                {showAllRiwayat ? t.hideList : t.viewAll}
              </button>
            </div>

            {showAllRiwayat && (
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-2 max-h-60 overflow-y-auto pl-1 pb-1">
                {riwayat.map((rw) => {
                  const active = rw.id === selectedRiwayah.id;
                  return (
                    <button
                      key={rw.id}
                      onClick={() => {
                        onSelectRiwayah(rw);
                        if (rw.reciters[0]) onSelectReciter(rw.reciters[0]);
                      }}
                      className={`rounded-2xl px-3 py-2 text-right transition border ${
                        active
                          ? 'bg-[#006B1B] text-white border-[#004d14] shadow-md'
                          : 'bg-white/85 text-[#004d14] border-white hover:bg-white'
                      }`}
                    >
                      <p className="text-xs font-extrabold leading-tight truncate">
                        {rw.number}. {rw.rawiAr}
                      </p>
                      <p
                        className={`mt-0.5 text-[10px] font-semibold truncate ${
                          active ? 'text-emerald-100' : 'text-[#006B1B]/80'
                        }`}
                      >
                        {rw.reciters.length} قارئ · {rw.imamAr}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 sm:px-6 pt-4 space-y-4">
        {/* Reciters Selector for the chosen Riwayah */}
        <section className="rounded-[24px] bg-white/90 p-4 shadow-sm border border-white">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <UserCheck className="h-5 w-5 text-[#006B1B]" />
              <h2 className="text-sm sm:text-base font-extrabold text-[#004d14]">
                {t.recitersForRiwayah} {language === 'ar' ? selectedRiwayah.rawiAr : selectedRiwayah.nameEn} ({selectedRiwayah.reciters.length})
              </h2>
            </div>
            <span className="hidden sm:inline text-xs font-semibold text-[#006B1B]">
              {selectedRiwayah.origin}
            </span>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-2 snap-x">
            {selectedRiwayah.reciters.map((rec) => {
              const active = rec.id === selectedReciter.id;
              return (
                <button
                  key={rec.id}
                  onClick={() => onSelectReciter(rec)}
                  className={`snap-start shrink-0 rounded-2xl px-4 py-2.5 text-right border transition min-w-[165px] ${
                    active
                      ? 'hero-emerald-card text-white border-[#004d14] shadow-md'
                      : 'bg-[#f0fdf4] text-[#004d14] border-emerald-200/80 hover:bg-[#dcfce7]'
                  }`}
                >
                  <p className="text-sm font-extrabold leading-tight truncate">{rec.nameAr}</p>
                  <p
                    className={`mt-0.5 text-[11px] font-medium truncate ${
                      active ? 'text-emerald-100' : 'text-[#006B1B]'
                    }`}
                  >
                    {rec.nameEn}
                  </p>
                  <p
                    className={`mt-1 text-[10px] font-bold ${
                      active ? 'text-white/90' : 'text-slate-500'
                    }`}
                  >
                    {rec.surahTotal} {t.surahsAvailable}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Fast Per-Reciter Offline Download Actions */}
          <div className="mt-3 pt-3 border-t border-emerald-100 flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-bold text-[#004d14]">
              {t.selectedReciterLabel}:{' '}
              <span className="text-[#006B1B]">
                {language === 'ar' ? selectedReciter.nameAr : selectedReciter.nameEn}
              </span>
              <span className="ms-2 rounded-full bg-[#dcfce7] px-2 py-0.5 text-[10px] font-extrabold text-[#006B1B] font-latin">
                {downloadedCountForReciter}/{availableSurahs.length} {t.offlineBadge}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleDownloadJuzAmma}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#ecfdf2] border border-emerald-200 px-3.5 py-2 text-xs font-extrabold text-[#006B1B] hover:bg-[#dcfce7] transition active:scale-95"
              >
                <Download className="h-3.5 w-3.5" />
                <span>{t.downloadJuzAmma}</span>
              </button>
              <button
                onClick={handleDownloadAllForReciter}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#006B1B] px-4 py-2 text-xs font-extrabold text-white shadow hover:bg-[#004d14] transition active:scale-95"
              >
                <Download className="h-3.5 w-3.5" />
                <span>{t.downloadAllLabel} ({availableSurahs.length}) · 6x</span>
              </button>
            </div>
          </div>
        </section>

        {/* Surah Audio List with Play & Fast Offline Download */}
        <section className="rounded-[26px] bg-white shadow-sm overflow-hidden">
          <div className="p-4 border-b border-gray-100 flex items-center justify-between gap-3">
            <div className="relative flex-1">
              <Search
                className={`absolute ${
                  t.dir === 'rtl' ? 'right-3.5' : 'left-3.5'
                } top-1/2 -translate-y-1/2 h-4 w-4 text-emerald-700/60`}
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t.searchAudioPlaceholder}
                className={`w-full rounded-full bg-[#f0fdf4] border border-emerald-200/70 py-2 ${
                  t.dir === 'rtl' ? 'pr-10 pl-4' : 'pl-10 pr-4'
                } text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#006B1B]/30`}
              />
            </div>
            <span className="hidden sm:inline-flex items-center gap-1 text-xs font-bold text-[#006B1B] whitespace-nowrap">
              <Sparkles className="h-3.5 w-3.5" />
              {selectedReciter.surahTotal} {t.surahWord}
            </span>
          </div>

          <div className="divide-y divide-gray-100">
            {filteredSurahs.map((s) => {
              const available = isSurahAvailableForReciter(selectedReciter.surahList, s.number);
              const track = makeTrack(s);
              const isCurrent = currentTrack?.key === track.key;
              const isDownloaded = offlineKeys.has(track.key);
              const pct = downloadProgress[track.key];

              return (
                <div
                  key={s.number}
                  className={`flex items-center justify-between gap-3 px-4 sm:px-6 py-3 transition ${
                    isCurrent ? 'bg-[#ecfdf2]' : 'hover:bg-[#f7fef9]'
                  } ${!available ? 'opacity-45' : ''}`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="w-8 font-latin tabular-nums text-base font-extrabold text-[#006B1B] shrink-0">
                      {s.number}
                    </span>
                    <div className="min-w-0">
                      <SurahCalligraphy
                        surahNumber={s.number}
                        label={s.name}
                        className="text-[#004d14]"
                        heightClass="h-8 sm:h-10"
                      />
                      <p className="text-[11px] font-semibold text-slate-500 truncate mt-0.5">
                        {s.englishName} · {s.numberOfAyahs} {t.ayahWord}
                        {isDownloaded && ` · ${t.savedLabel} ✓`}
                        {!available && ` · ${t.unavailableForReciter}`}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {/* Download Button */}
                    <button
                      onClick={() => available && !isDownloaded && onDownloadTrack(track)}
                      disabled={!available || isDownloaded || pct !== undefined}
                      className={`flex h-10 min-w-[2.5rem] px-2.5 items-center justify-center rounded-full text-xs font-bold transition active:scale-95 ${
                        isDownloaded
                          ? 'bg-[#dcfce7] text-[#006B1B]'
                          : 'bg-slate-100 text-slate-700 hover:bg-emerald-100 hover:text-[#006B1B]'
                      }`}
                      title={isDownloaded ? t.savedLabel : t.downloadLabel}
                    >
                      {pct !== undefined ? (
                        <span className="inline-flex items-center gap-1 font-latin tabular-nums">
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          {pct}%
                        </span>
                      ) : isDownloaded ? (
                        <Check className="h-4 w-4" strokeWidth={2.8} />
                      ) : (
                        <Download className="h-4 w-4" />
                      )}
                    </button>

                    {/* Play / Pause Button */}
                    <button
                      onClick={() => available && onPlayTrack(track)}
                      disabled={!available}
                      className={`flex h-10 w-10 items-center justify-center rounded-full transition active:scale-90 ${
                        isCurrent && isPlaying
                          ? 'bg-[#004d14] text-white shadow-md'
                          : 'bg-[#006B1B] text-white hover:bg-[#004d14]'
                      }`}
                      aria-label={isCurrent && isPlaying ? t.pauseLabel : t.playLabel}
                    >
                      {isCurrent && isPlaying ? (
                        <Pause className="h-4 w-4 fill-current" />
                      ) : (
                        <Play className="h-4 w-4 fill-current" />
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
};

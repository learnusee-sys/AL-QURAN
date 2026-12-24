import React, { useMemo, useState } from 'react';
import { ChevronRight, Play, Search, Settings } from 'lucide-react';
import { QuranMeta, SurahInfo, SurahTab } from '../types';
import { Translations } from '../i18n';
import { SurahCalligraphy } from './SurahCalligraphy';
import surahDataRaw from '../data/surahList.json';
import metaRaw from '../data/quranMeta.json';

interface SurahListViewProps {
  onBack: () => void;
  onOpenSettings: () => void;
  onSelectSurah: (surahNumber: number, page?: number) => void;
  onQuickPlaySurah: (surahNumber: number) => void;
  t: Translations;
}

const SURAHS = surahDataRaw as SurahInfo[];
const META = metaRaw as QuranMeta;

const SmallMosqueIcon: React.FC<{ isMakki: boolean }> = ({ isMakki }) => (
  <svg
    viewBox="0 0 24 20"
    className="inline-block h-4 w-4 shrink-0"
    aria-label={isMakki ? 'مكية' : 'مدنية'}
  >
    {isMakki ? (
      <g fill="#64748b">
        <path d="M12 2v2M6 12a6 6 0 0 1 12 0v6H6v-6Z" />
        <rect x="3" y="12" width="2" height="6" rx="0.5" />
        <rect x="19" y="12" width="2" height="6" rx="0.5" />
      </g>
    ) : (
      <g fill="#64748b">
        <path d="M12 1.5v2M5 12a7 7 0 0 1 14 0v6.5H5V12Z" />
        <rect x="2" y="11" width="2" height="7.5" rx="0.5" />
        <rect x="20" y="11" width="2" height="7.5" rx="0.5" />
      </g>
    )}
  </svg>
);

export const SurahListView: React.FC<SurahListViewProps> = ({
  onBack,
  onOpenSettings,
  onSelectSurah,
  onQuickPlaySurah,
  t,
}) => {
  const [tab, setTab] = useState<SurahTab>('surah');
  const [search, setSearch] = useState('');

  const filteredSurahs = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return SURAHS;
    return SURAHS.filter(
      (s) =>
        s.name.includes(q) ||
        s.englishName.toLowerCase().includes(q) ||
        s.englishNameTranslation.toLowerCase().includes(q) ||
        String(s.number) === q
    );
  }, [search]);

  const surahByNum = useMemo(() => {
    const m = new Map<number, SurahInfo>();
    for (const s of SURAHS) m.set(s.number, s);
    return m;
  }, []);

  const filteredHizbs = useMemo(() => {
    const q = search.trim();
    const list = META.hizbs.map((h, i) => ({
      number: i + 1,
      juz: Math.floor(i / 2) + 1,
      surah: h.surah,
      ayah: h.ayah,
      surahInfo: surahByNum.get(h.surah),
    }));
    if (!q) return list;
    return list.filter(
      (x) => String(x.number).includes(q) || x.surahInfo?.name.includes(q)
    );
  }, [search, surahByNum]);

  const filteredPages = useMemo(() => {
    const q = search.trim();
    const list = META.pages.map((p, i) => ({
      page: i + 1,
      surah: p.surah,
      ayah: p.ayah,
      surahInfo: surahByNum.get(p.surah),
    }));
    if (!q) return list;
    return list.filter(
      (x) => String(x.page).includes(q) || x.surahInfo?.name.includes(q)
    );
  }, [search, surahByNum]);

  return (
    <div className="min-h-dvh surah-header-canvas flex flex-col pb-24">
      {/* Top Mint-Emerald Header */}
      <div className="pt-safe px-4 sm:px-6 max-w-5xl w-full mx-auto">
        <div className="flex items-center justify-between py-2">
          <button
            onClick={onBack}
            className="flex h-11 w-11 items-center justify-center rounded-full text-[#006B1B] hover:bg-white/40 transition active:scale-95"
            aria-label={t.backLabel}
          >
            <ChevronRight className={`h-7 w-7 ${t.dir === 'ltr' ? 'rotate-180' : ''}`} strokeWidth={2.8} />
          </button>

          <img
            src="assets/logo-dark-green.png"
            alt="القرآن الكريم"
            className="h-16 w-16 sm:h-20 sm:w-20 object-contain drop-shadow-sm"
          />

          <button
            onClick={onOpenSettings}
            className="flex h-11 w-11 items-center justify-center rounded-full text-[#006B1B] hover:bg-white/40 transition active:scale-95"
            aria-label={t.settingsTitle}
          >
            <Settings className="h-7 w-7" strokeWidth={2.2} />
          </button>
        </div>

        {/* 3-Tab Segmented Pill Bar */}
        <div className="mt-2 mb-4 flex items-center rounded-full bg-white/35 p-1 border border-white/65 backdrop-blur-md shadow-inner max-w-xl mx-auto">
          <button
            onClick={() => setTab('page')}
            className={`flex-1 rounded-full py-2.5 text-sm sm:text-base font-extrabold transition-all whitespace-nowrap ${
              tab === 'page'
                ? 'bg-white text-[#006B1B] shadow-md'
                : 'text-[#005517] hover:bg-white/30'
            }`}
          >
            {t.tabPage}
          </button>
          <button
            onClick={() => setTab('surah')}
            className={`flex-1 rounded-full py-2.5 text-sm sm:text-base font-extrabold transition-all whitespace-nowrap ${
              tab === 'surah'
                ? 'bg-white text-[#006B1B] shadow-md'
                : 'text-[#005517] hover:bg-white/30'
            }`}
          >
            {t.tabSurah}
          </button>
          <button
            onClick={() => setTab('hizb')}
            className={`flex-1 rounded-full py-2.5 text-sm sm:text-base font-extrabold transition-all whitespace-nowrap ${
              tab === 'hizb'
                ? 'bg-white text-[#006B1B] shadow-md'
                : 'text-[#005517] hover:bg-white/30'
            }`}
          >
            {t.tabHizb}
          </button>
        </div>
      </div>

      {/* Crisp White Rounded-Top Sheet with EXACT Ornate Thuluth Vector Calligraphy */}
      <div className="flex-1 w-full max-w-5xl mx-auto rounded-t-[32px] bg-white shadow-[0_-8px_30px_rgba(0,77,20,0.12)] overflow-hidden">
        <div className="px-4 sm:px-6 pt-4 pb-2.5 border-b border-gray-100">
          <div className="relative">
            <Search className={`absolute ${t.dir === 'rtl' ? 'right-3.5' : 'left-3.5'} top-1/2 -translate-y-1/2 h-4 w-4 text-emerald-700/60`} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                tab === 'surah'
                  ? t.searchSurahPlaceholder
                  : tab === 'page'
                  ? t.searchPagePlaceholder
                  : t.searchHizbPlaceholder
              }
              className={`w-full rounded-full bg-[#f0fdf4] border border-[#006B1B]/15 py-2.5 ${
                t.dir === 'rtl' ? 'pr-10 pl-4' : 'pl-10 pr-4'
              } text-sm font-medium text-[#053b12] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#006B1B]/30`}
            />
          </div>
        </div>

        {/* SURAH TAB — 100% EXACT Thuluth Vector SVG Calligraphy matching the user's attached screenshot! */}
        {tab === 'surah' && (
          <div className="divide-y divide-gray-200/80">
            {filteredSurahs.map((s) => (
              <div
                key={s.number}
                dir="ltr"
                className="group flex items-center justify-between gap-2 sm:gap-4 px-4 sm:px-7 py-3 hover:bg-[#f2fef6] transition-colors cursor-pointer"
                onClick={() => onSelectSurah(s.number)}
              >
                {/* Left: Green Number + Bold Green English Name + Meaning + Small Mosque Icon */}
                <div className="flex items-center gap-3.5 sm:gap-5 min-w-0">
                  <span className="w-8 text-center font-latin tabular-nums text-xl sm:text-2xl font-extrabold text-[#006B1B] shrink-0">
                    {s.number}
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-latin text-lg sm:text-xl font-extrabold text-[#006B1B] leading-tight truncate">
                      {s.englishName}
                    </h3>
                    <div className="mt-0.5 flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-500">
                      <span className="truncate">{s.englishNameTranslation}</span>
                      <SmallMosqueIcon isMakki={s.revelationType === 'Meccan'} />
                    </div>
                  </div>
                </div>

                {/* Right: EXACT Authentic Vector Thuluth Calligraphy (سُورَةُ الْفَاتِحَةِ ...) */}
                <div className="flex items-center gap-2 shrink-0">
                  <SurahCalligraphy
                    surahNumber={s.number}
                    label={s.name}
                    className="text-[#004d14]"
                    heightClass="h-9 sm:h-12"
                    showPrefix
                  />
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onQuickPlaySurah(s.number);
                    }}
                    className="hidden sm:flex h-9 w-9 items-center justify-center rounded-full bg-[#e8fcee] text-[#006B1B] hover:bg-[#006B1B] hover:text-white transition active:scale-90"
                    title={s.name}
                    aria-label={s.name}
                  >
                    <Play className="h-4 w-4 fill-current" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* PAGE TAB — Surah calligraphy ALWAYS anchored on the far right side */}
        {tab === 'page' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 divide-y sm:divide-y-0 sm:gap-2.5 sm:p-4">
            {filteredPages.map((p) => (
              <button
                key={p.page}
                dir="ltr"
                onClick={() => onSelectSurah(p.surah, p.page)}
                className="flex items-center justify-between gap-2 px-4 py-3 sm:rounded-2xl sm:border sm:border-emerald-100 hover:bg-[#f0fdf4] transition"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#dcfce7] font-latin font-extrabold text-[#006B1B] tabular-nums">
                    {p.page}
                  </span>
                  <div className="text-left min-w-0">
                    <p className="font-latin text-xs font-extrabold text-[#006B1B] whitespace-nowrap">
                      {t.pageWord} {p.page}
                    </p>
                    <p className="text-[11px] font-medium text-slate-500 whitespace-nowrap">
                      {t.ayahWord} {p.ayah}
                    </p>
                  </div>
                </div>
                <SurahCalligraphy
                  surahNumber={p.surah}
                  label={p.surahInfo?.name}
                  className="text-[#004d14] shrink-0"
                  heightClass="h-8"
                />
              </button>
            ))}
          </div>
        )}

        {/* HIZB TAB — Surah calligraphy ALWAYS anchored on the right side */}
        {tab === 'hizb' && (
          <div className="divide-y divide-gray-200/80">
            {filteredHizbs.map((h) => (
              <button
                key={h.number}
                dir="rtl"
                onClick={() => onSelectSurah(h.surah)}
                className="w-full flex items-center justify-between gap-3 px-5 sm:px-7 py-3.5 hover:bg-[#f2fef6] transition"
              >
                <div className="flex items-center gap-3 min-w-0 shrink-0">
                  <SurahCalligraphy
                    surahNumber={h.surah}
                    label={h.surahInfo?.name}
                    className="text-[#004d14]"
                    heightClass="h-9 sm:h-11"
                  />
                </div>
                <div className="flex items-center gap-3 min-w-0" dir={t.dir}>
                  <div className={t.dir === 'rtl' ? 'text-right' : 'text-left'}>
                    <p className="text-sm sm:text-base font-extrabold text-[#004d14] truncate">
                      {t.hizbWord} {h.number} · {t.juzWord} {h.juz}
                    </p>
                    <p className="text-xs font-semibold text-slate-500">
                      {t.ayahWord} {h.ayah}
                    </p>
                  </div>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#dcfce7] font-latin text-base font-extrabold text-[#006B1B] tabular-nums">
                    {h.number}
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

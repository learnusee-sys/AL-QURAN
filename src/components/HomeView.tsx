import React, { useEffect, useMemo, useState } from 'react';
import {
  Clock,
  Compass,
  Download,
  Headphones,
  MapPin,
  Settings,
  BookOpenText,
  Sparkles,
  MessageCircle,
  ChevronLeft,
} from 'lucide-react';
import { AppSettings, AppView, CityLocation, ReadingProgress } from '../types';
import { Translations } from '../i18n';
import { computePrayerTimes, getArabicDayName, getNextPrayer } from '../utils/prayerTimes';
import { IslamicCalendarCard } from './IslamicCalendarCard';
import { AnimatedQuranRehal } from './AnimatedQuranRehal';

interface HomeViewProps {
  onNavigate: (view: AppView) => void;
  city: CityLocation;
  onSelectCityClick: () => void;
  progress: ReadingProgress;
  offlineCount: number;
  lastSurahNameAr: string;
  settings: AppSettings;
  t: Translations;
}

const CuppedHandsIcon: React.FC<{ className?: string }> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <path
      d="M32 10a9 9 0 1 0 6.5 15.2A7.5 7.5 0 1 1 32 10Z"
      fill="#006B1B"
      opacity="0.9"
    />
    <path
      d="M12 31v15c0 4 4 8 10 8h5c2 0 3-1.2 3-3V38c0-2.5-1.5-4.5-3.5-5.5L22 30c-1.5-.8-3 .2-3 1.8v6"
      stroke="#006B1B"
      strokeWidth="3.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M52 31v15c0 4-4 8-10 8h-5c-2 0-3-1.2-3-3V38c0-2.5 1.5-4.5 3.5-5.5L42 30c1.5-.8 3 .2 3 1.8v6"
      stroke="#006B1B"
      strokeWidth="3.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="M16 40l-4-6" stroke="#006B1B" strokeWidth="3.2" strokeLinecap="round" />
    <path d="M48 40l4-6" stroke="#006B1B" strokeWidth="3.2" strokeLinecap="round" />
  </svg>
);

const RehalSmallIcon: React.FC<{ className?: string }> = ({ className = 'w-14 h-14' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <path
      d="M32 32 14 18l6-7 12 10 12-10 6 7-18 14Z"
      stroke="#006B1B"
      strokeWidth="3"
      strokeLinejoin="round"
    />
    <path
      d="M32 32 16 48l5 5 11-12 11 12 5-5-16-16Z"
      stroke="#006B1B"
      strokeWidth="3"
      strokeLinejoin="round"
    />
    <path d="M22 18l10 8 10-8" stroke="#006B1B" strokeWidth="2.5" strokeLinecap="round" />
  </svg>
);

export const HomeView: React.FC<HomeViewProps> = ({
  onNavigate,
  city,
  onSelectCityClick,
  progress,
  offlineCount,
  lastSurahNameAr,
  settings,
  t,
}) => {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(id);
  }, []);

  const prayerTimes = useMemo(
    () =>
      computePrayerTimes(
        now,
        city.lat,
        city.lng,
        city.tzOffsetHours,
        settings.prayerMethod,
        settings.prayerOffsets
      ),
    [now, city, settings.prayerMethod, settings.prayerOffsets]
  );
  const nextPrayer = useMemo(() => getNextPrayer(prayerTimes, now), [prayerTimes, now]);
  const dayNameAr = getArabicDayName(now);

  return (
    <div className="min-h-dvh app-mint-canvas pb-28 pt-safe">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 pt-2">
        {/* Top Row Utility Settings Gear */}
        <div className="flex items-center justify-between mb-1">
          <button
            onClick={() => onNavigate('settings')}
            className="flex h-11 w-11 items-center justify-center rounded-full text-[#006B1B] hover:bg-white/50 transition active:scale-95"
            aria-label="الإعدادات"
          >
            <Settings className="h-7 w-7" strokeWidth={2.2} />
          </button>

          {/* Small authentic greeting calligraphy */}
          <div className="text-center">
            <span className="font-surah-calligraphy text-2xl sm:text-3xl text-[#006B1B] select-none">
              بِسْمِ اللَّهِ
            </span>
          </div>

          <button
            onClick={() => onNavigate('qibla')}
            className="flex h-11 w-11 items-center justify-center rounded-full text-[#006B1B] hover:bg-white/50 transition active:scale-95"
            aria-label="اتجاه القبلة"
          >
            <Compass className="h-7 w-7" strokeWidth={2.2} />
          </button>
        </div>

        {/* Desktop 2-column grid / Mobile exact stacked Screenshot 3 flow */}
        <div className="grid grid-cols-1 lg:grid-cols-12 lg:gap-8 lg:items-start">
          {/* Primary Column (matches Screenshot 3 layout faithfully) */}
          <div className="lg:col-span-7 flex flex-col">
            {/* Mosque Dome + Next Prayer Time Block */}
            <div className="relative flex items-end justify-between gap-2 pt-1">
              {/* Right side (RTL start): Prayer Info */}
              <div className="flex flex-col items-start z-10 flex-1 min-w-0">
                <div className="flex items-baseline gap-2 flex-wrap">
                  <div className="flex flex-col leading-tight text-[#006B1B]">
                    <span className="text-lg sm:text-xl font-bold">{nextPrayer.nameAr}</span>
                    <span className="text-base sm:text-lg font-bold">{dayNameAr}</span>
                  </div>
                  <div className="flex items-baseline gap-1.5 font-latin tabular-nums text-[#006B1B]">
                    <span className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-none">
                      {settings.use24HourTime ? nextPrayer.time24 : nextPrayer.time12}
                    </span>
                    {!settings.use24HourTime && (
                      <span className="text-base sm:text-lg font-extrabold">{nextPrayer.period}</span>
                    )}
                  </div>
                </div>

                <button
                  onClick={() => onNavigate('prayer')}
                  className="mt-2.5 inline-flex items-center gap-2 rounded-full glass-pill px-3.5 py-1.5 text-xs sm:text-sm font-bold text-[#004d14] shadow-sm hover:bg-white/90 transition active:scale-[0.98]"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#006B1B] text-white">
                    <Clock className="h-3.5 w-3.5" />
                  </span>
                  <span className="whitespace-nowrap">{t.morePrayerTimes}</span>
                </button>

                <button
                  onClick={onSelectCityClick}
                  className="mt-2 inline-flex items-center gap-2 rounded-full glass-pill px-3.5 py-1.5 text-xs sm:text-sm font-bold text-[#004d14] shadow-sm hover:bg-white/90 transition active:scale-[0.98] max-w-full"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#006B1B] text-white">
                    <MapPin className="h-3.5 w-3.5" />
                  </span>
                  <span className="truncate">{t.cityLabel}: {city.nameAr}</span>
                </button>
              </div>

              {/* Left side (RTL end): Prophet's Mosque Green Dome */}
              <div className="shrink-0 w-32 sm:w-44 mb-0 pointer-events-none select-none">
                <img
                  src="/assets/mosque-dome.png"
                  alt="المسجد النبوي الشريف"
                  className="w-full h-auto object-contain drop-shadow-[0_10px_20px_rgba(0,107,27,0.14)]"
                />
              </div>
            </div>

            {/* Hero Focal Card: Emerald Rounded Block with Animated Open Quran on Wooden Rehal */}
            <button
              onClick={() => onNavigate('surahs')}
              className="group relative mt-20 sm:mt-24 w-full text-center rounded-[28px] hero-emerald-card pt-32 sm:pt-40 pb-6 px-6 shadow-[0_18px_40px_rgba(0,87,26,0.28)] transition-transform duration-200 hover:scale-[1.01] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#006B1B]/40"
            >
              {/* Floating Open Quran on Carved Wooden Rehal Stand with 3D Page-Turning Animation */}
              <div className="pointer-events-none absolute -top-14 sm:-top-16 left-1/2 -translate-x-1/2 w-[228px] sm:w-[276px] transition-transform duration-300 group-hover:-translate-y-1.5">
                {/* Soft golden-mint ambient light behind the open Mushaf */}
                <div
                  className="anim-quran-glow absolute inset-x-6 top-2 bottom-10 rounded-full blur-2xl"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(255,248,214,0.72) 0%, rgba(167,243,208,0.28) 55%, transparent 78%)',
                  }}
                />

                <AnimatedQuranRehal />
              </div>

              {/* White Circular Calligraphy Logo inside emerald hero card */}
              <img
                src="/assets/logo-white.png"
                alt="القرآن الكريم"
                className="mx-auto h-20 w-20 sm:h-24 sm:w-24 object-contain drop-shadow-[0_4px_12px_rgba(0,0,0,0.2)]"
              />
              <p className="mt-1 text-xs sm:text-sm font-medium text-emerald-50/95">
                {t.browseSurahs} · {lastSurahNameAr} · {progress.page}
              </p>
            </button>

            {/* Primary Full-Width Emerald CTA: Listen to Quran */}
            <button
              onClick={() => onNavigate('audio')}
              className="mt-4 flex h-14 sm:h-16 w-full items-center justify-center gap-3 rounded-full btn-emerald-primary text-white text-xl sm:text-2xl font-bold shadow-[0_10px_25px_rgba(0,107,27,0.26)] transition hover:brightness-105 active:scale-[0.985]"
            >
              <Headphones className="h-6 w-6" />
              <span>{t.listenQuran}</span>
            </button>

            {/* Secondary Row: Duas & Adhkar (wide mint glass) + Settings Icon Button */}
            <div className="mt-3.5 grid grid-cols-12 gap-3">
              <button
                onClick={() => onNavigate('adhkar')}
                className="col-span-9 sm:col-span-9 flex h-16 items-center justify-center gap-4 rounded-2xl glass-pill text-[#004d14] text-lg sm:text-xl font-bold shadow-sm hover:bg-white/90 transition active:scale-[0.985]"
              >
                <CuppedHandsIcon className="h-10 w-10 shrink-0" />
                <span>{t.duasAdhkar}</span>
              </button>

              <button
                onClick={() => onNavigate('settings')}
                className="col-span-3 sm:col-span-3 flex h-16 items-center justify-center rounded-2xl hero-emerald-card text-white shadow-md hover:brightness-105 transition active:scale-[0.97]"
                aria-label={t.settingsTitle}
              >
                <Settings className="h-8 w-8" strokeWidth={2.2} />
              </button>
            </div>

            {/* Islamic Hijri Calendar Card */}
            <IslamicCalendarCard
              hijriOffsetDays={settings.hijriOffsetDays}
              language={settings.language}
              t={t}
            />

            {/* Bottom Progress Summary Card (Screenshot 3 exact match) */}
            <button
              onClick={() => onNavigate('reader')}
              className="mt-4 w-full flex items-center justify-between gap-4 rounded-[22px] glass-soft-mint px-5 py-4 text-start shadow-sm hover:bg-[#b5ebd0]/80 transition active:scale-[0.99]"
            >
              <div className="flex flex-col gap-1.5 text-[#004d14]">
                <div className="flex items-center gap-3 text-base sm:text-lg font-extrabold">
                  <span className="min-w-[6.5rem]">{t.currentPage}</span>
                  <span className="font-latin tabular-nums text-[#006B1B] text-xl">{progress.page}</span>
                  <span className="text-sm font-bold text-[#004d14]/80">{t.of604}</span>
                </div>
                <div className="flex items-center gap-3 text-base sm:text-lg font-extrabold">
                  <span className="min-w-[6.5rem]">{t.previousReading}</span>
                  <span className="font-latin tabular-nums text-[#006B1B] text-xl">
                    {progress.previousReadingVerses}
                  </span>
                  <span className="text-sm font-bold text-[#004d14]/80">{t.ofVerses}</span>
                </div>
              </div>
              <RehalSmallIcon className="h-14 w-14 sm:h-16 sm:w-16 shrink-0" />
            </button>
          </div>

          {/* Secondary Feature Hub Column */}
          <div className="mt-5 lg:mt-16 lg:col-span-5 flex flex-col gap-3.5">
            <h3 className="text-base sm:text-lg font-extrabold text-[#004d14] px-1">
              {t.mainSections}
            </h3>

            <button
              onClick={() => onNavigate('shatibiyyah')}
              className="w-full flex items-center justify-between gap-4 rounded-[22px] bg-white/88 p-4 text-start shadow-[0_6px_18px_rgba(0,107,27,0.08)] border border-white hover:bg-white transition active:scale-[0.99]"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl hero-emerald-card text-white">
                  <BookOpenText className="h-6 w-6" />
                </div>
                <div className="min-w-0">
                  <p className="text-base font-extrabold text-[#004d14] truncate">
                    {t.shatibiyyahTitle}
                  </p>
                  <p className="text-xs font-semibold text-[#006B1B]/80 truncate">
                    {t.shatibiyyahSub}
                  </p>
                </div>
              </div>
              <ChevronLeft className={`h-5 w-5 text-[#006B1B] shrink-0 ${t.dir === 'ltr' ? 'rotate-180' : ''}`} />
            </button>

            <button
              onClick={() => onNavigate('audio')}
              className="w-full flex items-center justify-between gap-4 rounded-[22px] bg-white/88 p-4 text-start shadow-[0_6px_18px_rgba(0,107,27,0.08)] border border-white hover:bg-white transition active:scale-[0.99]"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#dcfce7] text-[#006B1B]">
                  <Sparkles className="h-6 w-6" />
                </div>
                <div className="min-w-0">
                  <p className="text-base font-extrabold text-[#004d14] truncate">
                    {t.riwayatTitle}
                  </p>
                  <p className="text-xs font-semibold text-[#006B1B]/80 truncate">
                    {t.riwayatSub}
                  </p>
                </div>
              </div>
              <ChevronLeft className={`h-5 w-5 text-[#006B1B] shrink-0 ${t.dir === 'ltr' ? 'rotate-180' : ''}`} />
            </button>

            <button
              onClick={() => onNavigate('qibla')}
              className="w-full flex items-center justify-between gap-4 rounded-[22px] bg-white/88 p-4 text-start shadow-[0_6px_18px_rgba(0,107,27,0.08)] border border-white hover:bg-white transition active:scale-[0.99]"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#dcfce7] text-[#006B1B]">
                  <Compass className="h-6 w-6" />
                </div>
                <div className="min-w-0">
                  <p className="text-base font-extrabold text-[#004d14] truncate">
                    {t.qiblaTitle}
                  </p>
                  <p className="text-xs font-semibold text-[#006B1B]/80 truncate">
                    {t.qiblaSub}
                  </p>
                </div>
              </div>
              <ChevronLeft className={`h-5 w-5 text-[#006B1B] shrink-0 ${t.dir === 'ltr' ? 'rotate-180' : ''}`} />
            </button>

            <button
              onClick={() => onNavigate('downloads')}
              className="w-full flex items-center justify-between gap-4 rounded-[22px] bg-white/88 p-4 text-start shadow-[0_6px_18px_rgba(0,107,27,0.08)] border border-white hover:bg-white transition active:scale-[0.99]"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#dcfce7] text-[#006B1B]">
                  <Download className="h-6 w-6" />
                </div>
                <div className="min-w-0">
                  <p className="text-base font-extrabold text-[#004d14] truncate">
                    {t.downloadsTitle}
                  </p>
                  <p className="text-xs font-semibold text-[#006B1B]/80 truncate">
                    {offlineCount > 0 ? `${offlineCount} offline` : t.downloadsSubEmpty}
                  </p>
                </div>
              </div>
              <ChevronLeft className={`h-5 w-5 text-[#006B1B] shrink-0 ${t.dir === 'ltr' ? 'rotate-180' : ''}`} />
            </button>

            {/* Developer Contact Card */}
            <div className="rounded-[22px] glass-soft-mint p-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#006B1B]">{t.developerContact}</p>
                <p className="text-sm font-extrabold text-[#004d14] font-latin truncate">
                  09133584293
                </p>
                <p className="text-xs font-medium text-[#004d14]/80 font-latin truncate">
                  itsmaipainttech@gmail.com
                </p>
              </div>
              <a
                href="https://wa.me/2349133584293"
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-11 items-center gap-2 rounded-full bg-[#006B1B] px-4 text-xs font-bold text-white shadow hover:bg-[#004d14] transition shrink-0"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

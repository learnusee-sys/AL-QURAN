import React, { useMemo, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, MoonStar } from 'lucide-react';
import { Translations } from '../i18n';
import {
  HIJRI_MONTHS_AR,
  HIJRI_MONTHS_EN,
  WEEKDAYS_SHORT_AR,
  WEEKDAYS_SHORT_EN,
  buildHijriMonthGrid,
  gregorianToHijri,
} from '../utils/hijriCalendar';

interface IslamicCalendarCardProps {
  hijriOffsetDays: number;
  language: 'ar' | 'ha' | 'en' | 'fr';
  t: Translations;
}

export const IslamicCalendarCard: React.FC<IslamicCalendarCardProps> = ({
  hijriOffsetDays,
  language,
  t,
}) => {
  const [monthDelta, setMonthDelta] = useState(0);
  const today = useMemo(() => new Date(), []);
  const todayHijri = useMemo(
    () => gregorianToHijri(today, hijriOffsetDays),
    [today, hijriOffsetDays]
  );

  const grid = useMemo(
    () => buildHijriMonthGrid(today, monthDelta, hijriOffsetDays),
    [today, monthDelta, hijriOffsetDays]
  );

  const isArabic = language === 'ar';
  const monthLabel = isArabic
    ? HIJRI_MONTHS_AR[grid.month - 1]
    : HIJRI_MONTHS_EN[grid.month - 1];
  const todayMonthLabel = isArabic
    ? HIJRI_MONTHS_AR[todayHijri.month - 1]
    : HIJRI_MONTHS_EN[todayHijri.month - 1];
  const weekdays = isArabic ? WEEKDAYS_SHORT_AR : WEEKDAYS_SHORT_EN;

  const gregorianStr = useMemo(() => {
    try {
      return new Intl.DateTimeFormat(isArabic ? 'ar-SA' : 'en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }).format(today);
    } catch {
      return today.toDateString();
    }
  }, [today, isArabic]);

  const upcomingOccasion = useMemo(
    () => grid.days.find((d) => d.occasion && (d.day >= todayHijri.day || monthDelta !== 0)),
    [grid.days, todayHijri.day, monthDelta]
  );

  return (
    <div className="mt-4 rounded-[22px] bg-white/88 backdrop-blur-md p-4 sm:p-5 shadow-[0_6px_20px_rgba(0,107,27,0.08)] border border-white">
      {/* Header: Today's Hijri Date + Prev/Next Month */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl hero-emerald-card text-white shadow-sm">
            <CalendarDays className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-extrabold text-[#004d14] leading-tight truncate">
              {todayHijri.day} {todayMonthLabel} {todayHijri.year} {isArabic ? 'هـ' : 'AH'}
            </h2>
            <p className="text-[11px] font-semibold text-[#006B1B] truncate">
              {gregorianStr}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => setMonthDelta((d) => d - 1)}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#ecfdf2] text-[#006B1B] hover:bg-[#dcfce7] transition active:scale-90"
            aria-label="Previous Hijri Month"
          >
            <ChevronRight className={`h-4 w-4 ${t.dir === 'ltr' ? 'rotate-180' : ''}`} />
          </button>
          <button
            onClick={() => setMonthDelta(0)}
            className="px-2 py-1 text-[11px] font-extrabold text-[#004d14] hover:bg-[#ecfdf2] rounded-full transition whitespace-nowrap"
          >
            {monthLabel}
          </button>
          <button
            onClick={() => setMonthDelta((d) => d + 1)}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#ecfdf2] text-[#006B1B] hover:bg-[#dcfce7] transition active:scale-90"
            aria-label="Next Hijri Month"
          >
            <ChevronLeft className={`h-4 w-4 ${t.dir === 'ltr' ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </div>

      {/* Weekday Headers */}
      <div className="grid grid-cols-7 gap-1 text-center mb-1.5">
        {weekdays.map((wd, i) => (
          <span
            key={i}
            className={`text-[10px] font-extrabold ${
              i === 5 ? 'text-[#006B1B]' : 'text-slate-400'
            }`}
          >
            {wd}
          </span>
        ))}
      </div>

      {/* Full Hijri Monthly Calendar Grid */}
      <div className="grid grid-cols-7 gap-1 text-center">
        {Array.from({ length: grid.firstWeekday }).map((_, i) => (
          <span key={`empty-${i}`} className="h-8" />
        ))}
        {grid.days.map((d) => (
          <div
            key={d.day}
            title={
              d.occasion
                ? isArabic
                  ? d.occasion.ar
                  : d.occasion.en
                : `${d.gregorian.toLocaleDateString()}`
            }
            className={`relative flex h-8 w-full items-center justify-center rounded-xl font-latin text-xs font-bold tabular-nums transition ${
              d.isToday
                ? 'bg-[#006B1B] text-white shadow-md ring-2 ring-[#006B1B]/25'
                : d.occasion
                ? 'bg-amber-100 text-amber-900 font-extrabold'
                : d.isWhiteDay
                ? 'bg-[#dcfce7] text-[#004d14]'
                : d.weekday === 5
                ? 'text-[#006B1B] font-extrabold'
                : 'text-slate-700'
            }`}
          >
            {d.day}
            {d.occasion && !d.isToday && (
              <span className="absolute bottom-0.5 h-1 w-1 rounded-full bg-amber-600" />
            )}
          </div>
        ))}
      </div>

      {/* Legend / Next Occasion Footer */}
      <div className="mt-3 pt-2.5 border-t border-emerald-100 flex items-center justify-between gap-2 text-[11px] font-bold">
        <span className="inline-flex items-center gap-1.5 text-[#006B1B] truncate">
          <MoonStar className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">
            {upcomingOccasion?.occasion
              ? `${upcomingOccasion.day} ${monthLabel}: ${
                  isArabic ? upcomingOccasion.occasion.ar : upcomingOccasion.occasion.en
                }`
              : isArabic
              ? 'الأيام البيض: ١٣ · ١٤ · ١٥'
              : 'White Days: 13 · 14 · 15'}
          </span>
        </span>
        <span className="font-latin text-[#004d14]/70 shrink-0">
          {grid.year} {isArabic ? 'هـ' : 'AH'}
        </span>
      </div>
    </div>
  );
};

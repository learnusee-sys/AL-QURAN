export interface HijriDateParts {
  day: number;
  month: number; // 1..12
  year: number;
}

export const HIJRI_MONTHS_AR = [
  'مُحَرَّم',
  'صَفَر',
  'رَبِيع الأَوَّل',
  'رَبِيع الثَّانِي',
  'جُمَادَى الأُولَى',
  'جُمَادَى الآخِرَة',
  'رَجَب',
  'شَعْبَان',
  'رَمَضَان',
  'شَوَّال',
  'ذُو الْقَعْدَة',
  'ذُو الْحِجَّة',
];

export const HIJRI_MONTHS_EN = [
  'Muharram',
  'Safar',
  'Rabi’ al-Awwal',
  'Rabi’ al-Thani',
  'Jumada al-Ula',
  'Jumada al-Akhirah',
  'Rajab',
  'Sha’ban',
  'Ramadan',
  'Shawwal',
  'Dhu al-Qi’dah',
  'Dhu al-Hijjah',
];

export const WEEKDAYS_SHORT_AR = ['ح', 'ن', 'ث', 'ر', 'خ', 'ج', 'س'];
export const WEEKDAYS_SHORT_EN = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export const ISLAMIC_OCCASIONS: Record<string, { ar: string; en: string }> = {
  '1-1': { ar: 'رأس السنة الهجرية', en: 'Islamic New Year' },
  '1-10': { ar: 'يوم عاشوراء', en: 'Day of Ashura' },
  '3-12': { ar: 'المولد النبوي', en: 'Mawlid al-Nabi' },
  '7-27': { ar: 'الإسراء والمعراج', en: 'Al-Isra wal-Mi’raj' },
  '9-1': { ar: 'بداية رمضان', en: 'Start of Ramadan' },
  '9-27': { ar: 'ليلة القدر (المرجوة)', en: 'Laylat al-Qadr' },
  '10-1': { ar: 'عيد الفطر', en: 'Eid al-Fitr' },
  '12-9': { ar: 'يوم عرفة', en: 'Day of Arafah' },
  '12-10': { ar: 'عيد الأضحى', en: 'Eid al-Adha' },
};

/**
 * Converts a Gregorian Date into Hijri (Umm al-Qura calendar) with optional day offset (-2..+2).
 * Works 100% offline using standard Intl API with tabular fallback.
 */
export function gregorianToHijri(date: Date, offsetDays = 0): HijriDateParts {
  const shifted = new Date(date.getTime() + offsetDays * 86400000);
  try {
    const fmt = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', {
      day: 'numeric',
      month: 'numeric',
      year: 'numeric',
    });
    const parts = fmt.formatToParts(shifted);
    const day = Number(parts.find((p) => p.type === 'day')?.value || 1);
    const month = Number(parts.find((p) => p.type === 'month')?.value || 1);
    const year = Number(parts.find((p) => p.type === 'year')?.value || 1448);
    if (day >= 1 && day <= 30 && month >= 1 && month <= 12 && year > 1300) {
      return { day, month, year };
    }
  } catch {
    // Fallback below
  }

  // Kuweit / tabular Hijri fallback
  const jd = Math.floor(shifted.getTime() / 86400000) + 2440588;
  let l = jd - 1948440 + 10632;
  const n = Math.floor((l - 1) / 10631);
  l = l - 10631 * n + 354;
  const j =
    Math.floor((10985 - l) / 5316) * Math.floor((50 * l) / 17719) +
    Math.floor(l / 5670) * Math.floor((43 * l) / 15238);
  l =
    l -
    Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
    Math.floor(j / 16) * Math.floor((15238 * j) / 43) +
    29;
  const month = Math.floor((24 * l) / 709);
  const day = l - Math.floor((709 * month) / 24);
  const year = 30 * n + j - 30;
  return { day, month, year };
}

export interface HijriCalendarDay {
  day: number;
  weekday: number; // 0=Sun..6=Sat
  gregorian: Date;
  isToday: boolean;
  isWhiteDay: boolean;
  occasion?: { ar: string; en: string };
}

/**
 * Generates the exact grid of days for any target Hijri month by scanning around today.
 */
export function buildHijriMonthGrid(
  baseDate: Date,
  monthDelta: number,
  offsetDays = 0
): {
  year: number;
  month: number;
  firstWeekday: number;
  days: HijriCalendarDay[];
} {
  const todayHijri = gregorianToHijri(baseDate, offsetDays);
  let targetYear = todayHijri.year;
  let targetMonth = todayHijri.month + monthDelta;
  while (targetMonth > 12) {
    targetMonth -= 12;
    targetYear += 1;
  }
  while (targetMonth < 1) {
    targetMonth += 12;
    targetYear -= 1;
  }

  // Approximate center date for the target month
  const approxDaysDelta = monthDelta * 29.53;
  const approx = new Date(baseDate.getTime() + approxDaysDelta * 86400000);
  const days: HijriCalendarDay[] = [];

  // Scan ±22 days around approx to collect every Gregorian day matching target (year, month)
  const seen = new Set<number>();
  for (let i = -24; i <= 24; i++) {
    const d = new Date(approx.getFullYear(), approx.getMonth(), approx.getDate() + i);
    const h = gregorianToHijri(d, offsetDays);
    if (h.year === targetYear && h.month === targetMonth && !seen.has(h.day)) {
      seen.add(h.day);
      const isToday =
        h.year === todayHijri.year && h.month === todayHijri.month && h.day === todayHijri.day;
      const occasion = ISLAMIC_OCCASIONS[`${targetMonth}-${h.day}`];
      days.push({
        day: h.day,
        weekday: d.getDay(),
        gregorian: d,
        isToday,
        isWhiteDay: h.day === 13 || h.day === 14 || h.day === 15,
        occasion,
      });
    }
  }

  days.sort((a, b) => a.day - b.day);
  const firstWeekday = days[0]?.weekday ?? 0;

  return { year: targetYear, month: targetMonth, firstWeekday, days };
}

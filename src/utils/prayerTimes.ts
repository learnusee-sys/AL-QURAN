import { PrayerMethodId } from '../types';

/**
 * Lightweight accurate astronomical prayer times calculator supporting:
 * MWL, Umm Al-Qura (Makkah), Egyptian General Authority, and ISNA.
 * Works 100% offline with zero network calls.
 */
export interface PrayerTimeEntry {
  id: 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
  nameAr: string;
  nameEn: string;
  minutes: number;
  time12: string;
  time24: string;
  period: 'AM' | 'PM';
}

const METHOD_PARAMS: Record<PrayerMethodId, { fajr: number; ishaAngle?: number; ishaMin?: number }> = {
  mwl: { fajr: 18, ishaAngle: 17 },
  umm_al_qura: { fajr: 18.5, ishaMin: 90 },
  egypt: { fajr: 19.5, ishaAngle: 17.5 },
  isna: { fajr: 15, ishaAngle: 15 },
};

const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
const fixHour = (h: number) => h - 24 * Math.floor(h / 24);
const fixAngle = (a: number) => a - 360 * Math.floor(a / 360);

function julianDate(year: number, month: number, day: number): number {
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + B - 1524.5;
}

function sunPosition(jd: number) {
  const D = jd - 2451545.0;
  const g = fixAngle(357.529 + 0.98560028 * D);
  const q = fixAngle(280.459 + 0.98564736 * D);
  const L = fixAngle(q + 1.915 * Math.sin(rad(g)) + 0.02 * Math.sin(rad(2 * g)));
  const e = 23.439 - 0.00000036 * D;
  const RA = deg(Math.atan2(Math.cos(rad(e)) * Math.sin(rad(L)), Math.cos(rad(L)))) / 15;
  const declination = deg(Math.asin(Math.sin(rad(e)) * Math.sin(rad(L))));
  const eqt = q / 15 - fixHour(RA);
  return { declination, eqt };
}

function hourAngle(lat: number, decl: number, angleDeg: number): number {
  const cosH =
    (Math.sin(rad(angleDeg)) - Math.sin(rad(lat)) * Math.sin(rad(decl))) /
    (Math.cos(rad(lat)) * Math.cos(rad(decl)));
  const clamped = Math.max(-1, Math.min(1, cosH));
  return deg(Math.acos(clamped)) / 15;
}

function formatMinutes(totalMin: number): { time12: string; time24: string; period: 'AM' | 'PM' } {
  const m = ((Math.round(totalMin) % 1440) + 1440) % 1440;
  const h24 = Math.floor(m / 60);
  const min = m % 60;
  const period: 'AM' | 'PM' = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 || 12;
  return {
    time12: `${h12}:${String(min).padStart(2, '0')}`,
    time24: `${String(h24).padStart(2, '0')}:${String(min).padStart(2, '0')}`,
    period,
  };
}

export function computePrayerTimes(
  date: Date,
  lat: number,
  lng: number,
  tzOffsetHours: number,
  method: PrayerMethodId = 'mwl',
  offsets?: Record<string, number>
): PrayerTimeEntry[] {
  const params = METHOD_PARAMS[method] || METHOD_PARAMS.mwl;
  const jd = julianDate(date.getFullYear(), date.getMonth() + 1, date.getDate()) - lng / (15 * 24);
  const { declination, eqt } = sunPosition(jd);
  const noon = fixHour(12 + tzOffsetHours - lng / 15 - eqt);

  const fajrH = hourAngle(lat, declination, -params.fajr);
  const riseH = hourAngle(lat, declination, -0.833);
  const asrAngle = -deg(Math.atan(1 / (1 + Math.tan(rad(Math.abs(lat - declination))))));
  const asrH = hourAngle(lat, declination, asrAngle);
  const maghribHours = noon + riseH;
  const ishaHours = params.ishaMin
    ? maghribHours + params.ishaMin / 60
    : noon + hourAngle(lat, declination, -(params.ishaAngle || 17));

  const raw: Array<{ id: PrayerTimeEntry['id']; nameAr: string; nameEn: string; hours: number }> = [
    { id: 'fajr', nameAr: 'الفجر', nameEn: 'Fajr', hours: noon - fajrH },
    { id: 'sunrise', nameAr: 'الشروق', nameEn: 'Sunrise', hours: noon - riseH },
    { id: 'dhuhr', nameAr: 'الظهر', nameEn: 'Dhuhr', hours: noon + 0.03 },
    { id: 'asr', nameAr: 'العصر', nameEn: 'Asr', hours: noon + asrH },
    { id: 'maghrib', nameAr: 'المغرب', nameEn: 'Maghrib', hours: maghribHours },
    { id: 'isha', nameAr: 'العشاء', nameEn: 'Isha', hours: ishaHours },
  ];

  return raw.map((item) => {
    const baseMinutes = Math.round(fixHour(item.hours) * 60);
    const delta = Number(offsets?.[item.id] || 0);
    const minutes = ((baseMinutes + delta) % 1440 + 1440) % 1440;
    const fmt = formatMinutes(minutes);
    return {
      id: item.id,
      nameAr: item.nameAr,
      nameEn: item.nameEn,
      minutes,
      time12: fmt.time12,
      time24: fmt.time24,
      period: fmt.period,
    };
  });
}

export function getNextPrayer(times: PrayerTimeEntry[], now: Date): PrayerTimeEntry {
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const prayersOnly = times.filter((t) => t.id !== 'sunrise');
  for (const p of prayersOnly) {
    if (p.minutes > nowMin) return p;
  }
  return prayersOnly[0];
}

export function getArabicDayName(date: Date): string {
  const days = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  return days[date.getDay()];
}

export function getDayName(date: Date, lang: 'ar' | 'ha' | 'en' | 'fr' = 'ar'): string {
  const map: Record<'ar' | 'ha' | 'en' | 'fr', string[]> = {
    ar: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],
    ha: ['Lahadi', 'Litinin', 'Talata', 'Laraba', 'Alhamis', 'Jumma’a', 'Asabar'],
    en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    fr: ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'],
  };
  return (map[lang] || map.ar)[date.getDay()];
}

export const PRAYER_METHOD_OPTIONS: Array<{ id: PrayerMethodId; labelAr: string; labelEn: string }> = [
  { id: 'mwl', labelAr: 'رابطة العالم الإسلامي (MWL)', labelEn: 'Muslim World League (MWL)' },
  { id: 'umm_al_qura', labelAr: 'أم القرى - مكة المكرمة', labelEn: 'Umm Al-Qura (Makkah)' },
  { id: 'egypt', labelAr: 'الهيئة المصرية العامة للمساحة', labelEn: 'Egyptian General Authority' },
  { id: 'isna', labelAr: 'الجمعية الإسلامية بأمريكا الشمالية', labelEn: 'ISNA' },
];

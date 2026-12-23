import { CityLocation } from '../types';

export const KAABA_LAT = 21.422487;
export const KAABA_LNG = 39.826206;

export const PRESET_CITIES: CityLocation[] = [
  { nameAr: 'كانو - نيجيريا', nameEn: 'Kano, Nigeria', lat: 12.0022, lng: 8.592, tzOffsetHours: 1 },
  { nameAr: 'أبوجا - نيجيريا', nameEn: 'Abuja, Nigeria', lat: 9.0765, lng: 7.3986, tzOffsetHours: 1 },
  { nameAr: 'لاغوس - نيجيريا', nameEn: 'Lagos, Nigeria', lat: 6.5244, lng: 3.3792, tzOffsetHours: 1 },
  { nameAr: 'كادونا - نيجيريا', nameEn: 'Kaduna, Nigeria', lat: 10.5105, lng: 7.4165, tzOffsetHours: 1 },
  { nameAr: 'سوكوتو - نيجيريا', nameEn: 'Sokoto, Nigeria', lat: 13.0059, lng: 5.2476, tzOffsetHours: 1 },
  { nameAr: 'ميدوغوري - نيجيريا', nameEn: 'Maiduguri, Nigeria', lat: 11.8311, lng: 13.151, tzOffsetHours: 1 },
  { nameAr: 'مكة المكرمة - السعودية', nameEn: 'Makkah, Saudi Arabia', lat: 21.4225, lng: 39.8262, tzOffsetHours: 3 },
  { nameAr: 'المدينة المنورة - السعودية', nameEn: 'Madinah, Saudi Arabia', lat: 24.4672, lng: 39.6112, tzOffsetHours: 3 },
  { nameAr: 'القاهرة - مصر', nameEn: 'Cairo, Egypt', lat: 30.0444, lng: 31.2357, tzOffsetHours: 2 },
  { nameAr: 'الخرطوم - السودان', nameEn: 'Khartoum, Sudan', lat: 15.5007, lng: 32.5599, tzOffsetHours: 2 },
  { nameAr: 'لندن - المملكة المتحدة', nameEn: 'London, UK', lat: 51.5072, lng: -0.1276, tzOffsetHours: 0 },
];

const toRad = (deg: number) => (deg * Math.PI) / 180;
const toDeg = (rad: number) => (rad * 180) / Math.PI;

export function calculateQiblaBearing(lat: number, lng: number): number {
  const phi1 = toRad(lat);
  const phi2 = toRad(KAABA_LAT);
  const dLambda = toRad(KAABA_LNG - lng);
  const y = Math.sin(dLambda);
  const x = Math.cos(phi1) * Math.tan(phi2) - Math.sin(phi1) * Math.cos(dLambda);
  let bearing = toDeg(Math.atan2(y, x));
  bearing = (bearing + 360) % 360;
  return Math.round(bearing * 10) / 10;
}

export function calculateDistanceToKaabaKm(lat: number, lng: number): number {
  const R = 6371;
  const dLat = toRad(KAABA_LAT - lat);
  const dLng = toRad(KAABA_LNG - lng);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat)) * Math.cos(toRad(KAABA_LAT)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

export function getCardinalDirectionAr(deg: number): string {
  const dirs = ['شمال', 'شمال شرق', 'شرق', 'جنوب شرق', 'جنوب', 'جنوب غرب', 'غرب', 'شمال غرب'];
  return dirs[Math.round(deg / 45) % 8];
}

export function getCardinalDirection(deg: number, lang: 'ar' | 'ha' | 'en' | 'fr' = 'ar'): string {
  const map: Record<'ar' | 'ha' | 'en' | 'fr', string[]> = {
    ar: ['شمال', 'شمال شرق', 'شرق', 'جنوب شرق', 'جنوب', 'جنوب غرب', 'غرب', 'شمال غرب'],
    ha: ['Arewa', 'Arewa maso Gabas', 'Gabas', 'Kudu maso Gabas', 'Kudu', 'Kudu maso Yamma', 'Yamma', 'Arewa maso Yamma'],
    en: ['North', 'North-East', 'East', 'South-East', 'South', 'South-West', 'West', 'North-West'],
    fr: ['Nord', 'Nord-Est', 'Est', 'Sud-Est', 'Sud', 'Sud-Ouest', 'Ouest', 'Nord-Ouest'],
  };
  return (map[lang] || map.ar)[Math.round(deg / 45) % 8];
}

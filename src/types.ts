export type AppView =
  | 'home'
  | 'surahs'
  | 'reader'
  | 'audio'
  | 'shatibiyyah'
  | 'qibla'
  | 'adhkar'
  | 'prayer'
  | 'downloads'
  | 'settings';

export type SurahTab = 'page' | 'surah' | 'hizb';

export interface SurahInfo {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: 'Meccan' | 'Medinan' | string;
}

export interface QuranRefPoint {
  surah: number;
  ayah: number;
}

export interface QuranMeta {
  pages: QuranRefPoint[];
  juzs: QuranRefPoint[];
  hizbs: QuranRefPoint[];
}

export interface AyahItem {
  numberInSurah: number;
  text: string;
  tajweedText?: string;
  page?: number;
  juz?: number;
  hizbQuarter?: number;
}

export interface ReciterInfo {
  id: string;
  reciterId: number;
  nameAr: string;
  nameEn: string;
  style: string;
  server: string;
  surahTotal: number;
  surahList: string;
}

export interface RiwayahInfo {
  id: string;
  number: number;
  imamAr: string;
  rawiAr: string;
  nameEn: string;
  origin: string;
  edition: string;
  reciters: ReciterInfo[];
}

export interface ShatibiyyahVerse {
  n: number;
  a: string;
  b: string;
}

export interface ShatibiyyahChapter {
  id: number;
  title: string;
  verses: ShatibiyyahVerse[];
}

export interface ShatibiyyahReciter {
  id: string;
  archiveId: string;
  nameAr: string;
  nameEn: string;
  style: string;
  tracks: string[];
  mode?: 'per-chapter' | 'continuous' | 'excerpt';
  chapterOffset?: number;
  maxChapters?: number;
  combinedLastTrack?: boolean;
}

export interface OfflineTrackRecord {
  key: string; // e.g. "hafs:123-123:001", "shatibiyyah:ayman-suwayd:1", or "adhan:makkah"
  type: 'quran' | 'shatibiyyah' | 'adhan';
  url: string;
  titleAr: string;
  subtitleAr: string;
  sizeBytes: number;
  downloadedAt: number;
}

export interface AudioTrack {
  key: string;
  type: 'quran' | 'shatibiyyah' | 'adhan';
  titleAr: string;
  subtitleAr: string;
  url: string;
  surahNumber?: number;
  riwayahId?: string;
  reciterId?: string;
  chapterId?: number;
}

export interface CityLocation {
  nameAr: string;
  nameEn: string;
  lat: number;
  lng: number;
  tzOffsetHours: number;
}

export interface ReadingProgress {
  surahNumber: number;
  page: number;
  ayahNumber: number;
  totalVersesRead: number;
  previousReadingVerses: number;
  updatedAt: number;
}

export interface BookmarkItem {
  id: string; // e.g. "2:255"
  surahNumber: number;
  page: number;
  ayahNumber: number;
  createdAt: number;
}

export type AppLanguage = 'ar' | 'ha' | 'en' | 'fr';
export type QuranFontId = 'kfgqpc' | 'amiri' | 'scheherazade';
export type MushafThemeId = 'cream' | 'white' | 'mint' | 'night';
export type PrayerMethodId = 'mwl' | 'umm_al_qura' | 'egypt' | 'isna';

export interface AppSettings {
  language: AppLanguage;
  quranFont: QuranFontId;
  fontSize: number;
  mushafTheme: MushafThemeId;
  tajweedEnabled: boolean;
  autoPlayNext: boolean;
  defaultPlaybackRate: number;
  prayerMethod: PrayerMethodId;
  use24HourTime: boolean;
  shatibiyyahAutoTrace: boolean;
  keepScreenAwake: boolean;
  dailyPageGoal: number;
  fastParallelDownloads: boolean;
  prayerOffsets: Record<string, number>;
  selectedAdhanId: string;
  enabledAdhans: Record<string, boolean>;
  hijriOffsetDays: number;
}

export const DEFAULT_SETTINGS: AppSettings = {
  language: 'ar',
  quranFont: 'kfgqpc',
  fontSize: 30,
  mushafTheme: 'cream',
  tajweedEnabled: false,
  autoPlayNext: true,
  defaultPlaybackRate: 1,
  prayerMethod: 'mwl',
  use24HourTime: false,
  shatibiyyahAutoTrace: true,
  keepScreenAwake: true,
  dailyPageGoal: 4,
  fastParallelDownloads: true,
  prayerOffsets: {},
  selectedAdhanId: 'makkah',
  enabledAdhans: { fajr: true, dhuhr: true, asr: true, maghrib: true, isha: true },
  hijriOffsetDays: 0,
};


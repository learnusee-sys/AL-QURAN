import { AppLanguage } from './types';

export interface Translations {
  dir: 'rtl' | 'ltr';
  appName: string;
  tagline: string;
  navHome: string;
  navQuran: string;
  navAudio: string;
  navShatibiyyah: string;
  navQibla: string;
  morePrayerTimes: string;
  cityLabel: string;
  browseSurahs: string;
  listenQuran: string;
  duasAdhkar: string;
  dailyTrackerTitle: string;
  viewAll: string;
  currentPage: string;
  of604: string;
  previousReading: string;
  ofVerses: string;
  mainSections: string;
  shatibiyyahTitle: string;
  shatibiyyahSub: string;
  riwayatTitle: string;
  riwayatSub: string;
  qiblaTitle: string;
  qiblaSub: string;
  downloadsTitle: string;
  downloadsSubEmpty: string;
  developerContact: string;
  tabPage: string;
  tabSurah: string;
  tabHizb: string;
  searchSurahPlaceholder: string;
  searchPagePlaceholder: string;
  searchHizbPlaceholder: string;
  settingsTitle: string;
  languageSection: string;
  readingSection: string;
  fontFamily: string;
  fontSizeLabel: string;
  mushafTheme: string;
  tajweedColors: string;
  audioSection: string;
  autoPlayNext: string;
  defaultSpeed: string;
  parallelDownloads: string;
  prayerSection: string;
  prayerMethod: string;
  timeFormat24: string;
  shatibiyyahTrace: string;
  keepAwake: string;
  dailyGoal: string;
  pagesPerDay: string;
  locationSetting: string;
  change: string;
  storageManager: string;
  clearTextCache: string;
  resetSettings: string;
  installPwa: string;
  replaySplash: string;
  prevSurah: string;
  nextSurah: string;
  offlineBanner: string;
}

export const TRANSLATIONS: Record<AppLanguage, Translations> = {
  ar: {
    dir: 'rtl',
    appName: 'القرآن الكريم',
    tagline: '٢٠ رواية معتمدة · ١٥ قارئاً لحفص · متن الشاطبية (٧ قراء)',
    navHome: 'الرئيسية',
    navQuran: 'المصحف',
    navAudio: 'الصوتيات',
    navShatibiyyah: 'الشاطبية',
    navQibla: 'القبلة',
    morePrayerTimes: 'المزيد من مواقيت الصلاة',
    cityLabel: 'المدينة',
    browseSurahs: 'تصفح السور',
    listenQuran: 'الاستماع للقرآن',
    duasAdhkar: 'أدعية وأذكار',
    dailyTrackerTitle: 'متابع الأذكار والورد اليومي',
    viewAll: 'عرض الكل',
    currentPage: 'الصفحة الحالية',
    of604: 'من ٦٠٤',
    previousReading: 'القراءة السابقة',
    ofVerses: 'من الآيات',
    mainSections: 'الأقسام الرئيسية',
    shatibiyyahTitle: 'متن الشاطبية كاملاً (٧ قراء)',
    shatibiyyahSub: '١١٧٣ بيتاً مع تتبع الأبيات المباشر أثناء القراءة',
    riwayatTitle: 'الروايات العشرون المعتمدة',
    riwayatSub: 'حفص (١٥ قارئاً مشهوراً) وورش وقالون والدوري وغيرها',
    qiblaTitle: 'بوصلة واتجاه القبلة',
    qiblaSub: 'تحديد دقيق لاتجاه الكعبة المشرفة من موقعك',
    downloadsTitle: 'التحميلات للاستماع بدون إنترنت',
    downloadsSubEmpty: 'حمّل أي سورة أو قارئ للاستماع أوفلاين بسرعة',
    developerContact: 'تواصل مع المطور',
    tabPage: 'الصفحة',
    tabSurah: 'السورة',
    tabHizb: 'أخيرة الحزب',
    searchSurahPlaceholder: 'ابحث عن سورة (مثال: الفاتحة، الكهف، Yaseen)...',
    searchPagePlaceholder: 'ابحث برقم الصفحة (١ - ٦٠٤)...',
    searchHizbPlaceholder: 'ابحث برقم الحزب (١ - ٦٠)...',
    settingsTitle: 'الإعدادات ومعلومات المطور',
    languageSection: 'اللغة (Language)',
    readingSection: 'إعدادات المصحف والخط',
    fontFamily: 'نوع خط المصحف',
    fontSizeLabel: 'حجم الخط',
    mushafTheme: 'خلفية صفحة المصحف',
    tajweedColors: 'التجويد الملون افتراضياً',
    audioSection: 'إعدادات الصوتيات والتحميل',
    autoPlayNext: 'تشغيل السورة التالية تلقائياً',
    defaultSpeed: 'سرعة التلاوة الافتراضية',
    parallelDownloads: 'التحميل السريع المتوازي (٣ ملفات معاً)',
    prayerSection: 'مواقيت الصلاة والتنبيهات',
    prayerMethod: 'طريقة الحساب',
    timeFormat24: 'نظام ٢٤ ساعة',
    shatibiyyahTrace: 'التتبع التلقائي لأبيات الشاطبية',
    keepAwake: 'إبقاء الشاشة مضاءة أثناء القراءة',
    dailyGoal: 'هدف القراءة اليومي',
    pagesPerDay: 'صفحات يومياً',
    locationSetting: 'المدينة الحالية لمواقيت الصلاة والقبلة',
    change: 'تغيير',
    storageManager: 'إدارة التحميلات أوفلاين',
    clearTextCache: 'مسح ذاكرة النصوص المؤقتة',
    resetSettings: 'إعادة ضبط الإعدادات',
    installPwa: 'تثبيت التطبيق على جهازك الآن (PWA)',
    replaySplash: 'عرض شاشة البداية المتحركة',
    prevSurah: 'السورة السابقة',
    nextSurah: 'السورة التالية',
    offlineBanner: 'وضع عدم الاتصال — يتم استخدام الملفات المحفوظة',
  },
  ha: {
    dir: 'ltr',
    appName: 'Al-Quran Al-Kareem',
    tagline: 'Riwayat 20 · Reciters 15 na Hafs · Shatibiyyah (Reciters 7)',
    navHome: 'Gida',
    navQuran: 'Mushaf',
    navAudio: 'Audio',
    navShatibiyyah: 'Shatibiyyah',
    navQibla: 'Qibla',
    morePrayerTimes: 'Duba Lokutan Sallah',
    cityLabel: 'Gari',
    browseSurahs: 'Buɗe Surori',
    listenQuran: 'Saurari Alqur’ani',
    duasAdhkar: 'Addu’o’i da Azkar',
    dailyTrackerTitle: 'Bin Didigin Azkar na Yau',
    viewAll: 'Duba Duka',
    currentPage: 'Shafi na Yanzu',
    of604: 'cikin 604',
    previousReading: 'Karatun Baya',
    ofVerses: 'ayoyi',
    mainSections: 'Manyan Sassan App',
    shatibiyyahTitle: 'Cikakken Matn Ash-Shatibiyyah (7)',
    shatibiyyahSub: 'Baiti 1,173 tare da tracing kai tsaye yayin karatu',
    riwayatTitle: 'Riwayat 20 Ingantattu',
    riwayatSub: 'Hafs (reciters 15), Warsh, Qaloon, Duri da sauransu',
    qiblaTitle: 'Qibla Finder (Alkibla)',
    qiblaSub: 'Nemo ainihin alkiblar Ka’abah daga inda kake',
    downloadsTitle: 'Abubuwan da aka Sauke (Offline)',
    downloadsSubEmpty: 'Sauke kowace surah ko reciter don saurare offline',
    developerContact: 'Tuntuɓi Mai Yin App',
    tabPage: 'Shafi',
    tabSurah: 'Surah',
    tabHizb: 'Hizb',
    searchSurahPlaceholder: 'Nemi surah (misali: Fatihah, Kahf, Yaseen)...',
    searchPagePlaceholder: 'Nemi lambar shafi (1 - 604)...',
    searchHizbPlaceholder: 'Nemi lambar Hizb (1 - 60)...',
    settingsTitle: 'Saituna (Settings)',
    languageSection: 'Canza Harshe (Change Language)',
    readingSection: 'Saitin Rubutun Alqur’ani',
    fontFamily: 'Irin Font na Alqur’ani',
    fontSizeLabel: 'Girman Rubutu',
    mushafTheme: 'Kalar Shafin Mushaf',
    tajweedColors: 'Tajweed mai Launi',
    audioSection: 'Saitin Sauti da Download',
    autoPlayNext: 'Ci gaba da surah ta gaba kai tsaye',
    defaultSpeed: 'Saurin Karatu',
    parallelDownloads: 'Sauke Fayiloli 3 Lokaci Guda (Sauri)',
    prayerSection: 'Saitin Lokutan Sallah',
    prayerMethod: 'Hanyar Lissafin Sallah',
    timeFormat24: 'Tsarin Lokaci 24-Hour',
    shatibiyyahTrace: 'Tracing na baitocin Shatibiyyah',
    keepAwake: 'Kada allo ya kashe yayin karatu',
    dailyGoal: 'Burin Karatun Yau',
    pagesPerDay: 'shafuka a rana',
    locationSetting: 'Garin da kake (Sallah & Qibla)',
    change: 'Canza',
    storageManager: 'Sarrafa Offline Downloads',
    clearTextCache: 'Goge Cache na Rubutu',
    resetSettings: 'Mayar da Saituna Asali',
    installPwa: 'Sanya App a Waya (Install PWA)',
    replaySplash: 'Sake Duba Animated Splash Screen',
    prevSurah: 'Surar Baya',
    nextSurah: 'Surar Gaba',
    offlineBanner: 'Babu Internet — Ana amfani da fayilolin Offline',
  },
  en: {
    dir: 'ltr',
    appName: 'Al-Quran Al-Kareem',
    tagline: '20 Riwayat · 15 Hafs Reciters · Shatibiyyah (7 Reciters)',
    navHome: 'Home',
    navQuran: 'Quran',
    navAudio: 'Audio',
    navShatibiyyah: 'Shatibiyyah',
    navQibla: 'Qibla',
    morePrayerTimes: 'More Prayer Times',
    cityLabel: 'City',
    browseSurahs: 'Browse Surahs',
    listenQuran: 'Listen to Quran',
    duasAdhkar: 'Duas & Adhkar',
    dailyTrackerTitle: 'Daily Adhkar & Reading Tracker',
    viewAll: 'View All',
    currentPage: 'Current Page',
    of604: 'of 604',
    previousReading: 'Previous Reading',
    ofVerses: 'verses',
    mainSections: 'Main Sections',
    shatibiyyahTitle: 'Complete Ash-Shatibiyyah (7 Reciters)',
    shatibiyyahSub: '1,173 verses with live auto-tracing during recitation',
    riwayatTitle: '20 Canonical Riwayat',
    riwayatSub: 'Hafs (15 reciters), Warsh, Qaloon, Duri & more',
    qiblaTitle: 'Qibla Finder Compass',
    qiblaSub: 'Accurate Kaaba direction & distance from your location',
    downloadsTitle: 'Offline Downloads',
    downloadsSubEmpty: 'Download any surah or reciter for fast offline playback',
    developerContact: 'Developer Contact',
    tabPage: 'Page',
    tabSurah: 'Surah',
    tabHizb: 'Hizb',
    searchSurahPlaceholder: 'Search surah (e.g., Fatihah, Kahf, Yaseen)...',
    searchPagePlaceholder: 'Search page number (1 - 604)...',
    searchHizbPlaceholder: 'Search Hizb number (1 - 60)...',
    settingsTitle: 'Settings & Developer Info',
    languageSection: 'Language',
    readingSection: 'Quran Reading & Font',
    fontFamily: 'Quran Font Family',
    fontSizeLabel: 'Font Size',
    mushafTheme: 'Mushaf Page Theme',
    tajweedColors: 'Color-Coded Tajweed Default',
    audioSection: 'Audio & Offline Downloads',
    autoPlayNext: 'Auto-play next surah',
    defaultSpeed: 'Default Playback Speed',
    parallelDownloads: 'Fast parallel downloads (3 at once)',
    prayerSection: 'Prayer Time Settings',
    prayerMethod: 'Calculation Method',
    timeFormat24: '24-Hour Clock Format',
    shatibiyyahTrace: 'Shatibiyyah Live Verse Tracing',
    keepAwake: 'Keep Screen Awake While Reading',
    dailyGoal: 'Daily Reading Goal',
    pagesPerDay: 'pages / day',
    locationSetting: 'Location for Prayer Times & Qibla',
    change: 'Change',
    storageManager: 'Manage Offline Storage',
    clearTextCache: 'Clear Cached Quran Text',
    resetSettings: 'Reset All Settings',
    installPwa: 'Install App (PWA)',
    replaySplash: 'Replay Animated Splash Screen',
    prevSurah: 'Previous Surah',
    nextSurah: 'Next Surah',
    offlineBanner: 'Offline Mode — Playing saved offline files',
  },
  fr: {
    dir: 'ltr',
    appName: 'Al-Quran Al-Kareem',
    tagline: '20 Riwayat · 15 Récitateurs Hafs · Shatibiyyah (7)',
    navHome: 'Accueil',
    navQuran: 'Coran',
    navAudio: 'Audio',
    navShatibiyyah: 'Shatibiyyah',
    navQibla: 'Qibla',
    morePrayerTimes: 'Horaires de prière',
    cityLabel: 'Ville',
    browseSurahs: 'Parcourir sourates',
    listenQuran: 'Écouter le Coran',
    duasAdhkar: 'Invocations & Adhkar',
    dailyTrackerTitle: 'Suivi quotidien Adhkar',
    viewAll: 'Tout voir',
    currentPage: 'Page actuelle',
    of604: 'sur 604',
    previousReading: 'Lecture précédente',
    ofVerses: 'versets',
    mainSections: 'Sections principales',
    shatibiyyahTitle: 'Ash-Shatibiyyah complet (7)',
    shatibiyyahSub: '1 173 vers avec suivi en direct pendant la lecture',
    riwayatTitle: '20 Riwayat authentiques',
    riwayatSub: 'Hafs (15), Warsh, Qaloon, Duri et plus',
    qiblaTitle: 'Boussole Qibla',
    qiblaSub: 'Direction précise de la Kaaba depuis votre position',
    downloadsTitle: 'Téléchargements hors ligne',
    downloadsSubEmpty: 'Téléchargez toute sourate pour écouter hors ligne',
    developerContact: 'Contact développeur',
    tabPage: 'Page',
    tabSurah: 'Sourate',
    tabHizb: 'Hizb',
    searchSurahPlaceholder: 'Rechercher une sourate...',
    searchPagePlaceholder: 'Numéro de page (1 - 604)...',
    searchHizbPlaceholder: 'Numéro de Hizb (1 - 60)...',
    settingsTitle: 'Paramètres & Développeur',
    languageSection: 'Langue (Language)',
    readingSection: 'Lecture & Police du Coran',
    fontFamily: 'Police du Coran',
    fontSizeLabel: 'Taille de police',
    mushafTheme: 'Thème de la page Mushaf',
    tajweedColors: 'Tajweed coloré par défaut',
    audioSection: 'Audio & Téléchargements',
    autoPlayNext: 'Lire la sourate suivante automatiquement',
    defaultSpeed: 'Vitesse de lecture',
    parallelDownloads: 'Téléchargements rapides (3 simultanés)',
    prayerSection: 'Paramètres des prières',
    prayerMethod: 'Méthode de calcul',
    timeFormat24: 'Format 24 heures',
    shatibiyyahTrace: 'Suivi des vers de la Shatibiyyah',
    keepAwake: 'Garder l’écran allumé en lisant',
    dailyGoal: 'Objectif quotidien',
    pagesPerDay: 'pages / jour',
    locationSetting: 'Ville pour prières & Qibla',
    change: 'Changer',
    storageManager: 'Gérer le stockage hors ligne',
    clearTextCache: 'Vider le cache texte',
    resetSettings: 'Réinitialiser paramètres',
    installPwa: 'Installer l’application (PWA)',
    replaySplash: 'Rejouer l’écran animé',
    prevSurah: 'Sourate précédente',
    nextSurah: 'Sourate suivante',
    offlineBanner: 'Mode hors ligne — Fichiers enregistrés utilisés',
  },
};

export const LANGUAGE_OPTIONS: Array<{ id: AppLanguage; label: string; native: string }> = [
  { id: 'ar', label: 'Arabic', native: 'العربية' },
  { id: 'ha', label: 'Hausa', native: 'Hausa' },
  { id: 'en', label: 'English', native: 'English' },
  { id: 'fr', label: 'French', native: 'Français' },
];

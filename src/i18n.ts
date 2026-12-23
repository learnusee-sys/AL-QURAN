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
  offlineFilesCount: string;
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
  replaySplash: string;
  prevSurah: string;
  nextSurah: string;
  offlineBanner: string;
  backLabel: string;
  closeLabel: string;
  playLabel: string;
  pauseLabel: string;
  downloadLabel: string;
  savedLabel: string;
  offlineBadge: string;
  ayahWord: string;
  pageWord: string;
  juzWord: string;
  hizbWord: string;
  surahWord: string;
  gpsDetect: string;
  locating: string;
  hijriOffsetLabel: string;
  defaultAzanLabel: string;
  storageSectionTitle: string;
  apkBuildHint: string;
  devContactSubtitle: string;
  whatsappLabel: string;
  gmailLabel: string;
  themeCream: string;
  themeWhite: string;
  themeMint: string;
  themeNight: string;
  // Reader
  tajweedLabel: string;
  colorsLabel: string;
  loadingSurah: string;
  retryLabel: string;
  tapAyahBookmark: string;
  // Audio Hub
  audioTitle: string;
  audioSub: string;
  chooseRiwayah: string;
  hideList: string;
  recitersForRiwayah: string;
  surahsAvailable: string;
  selectedReciterLabel: string;
  downloadJuzAmma: string;
  downloadAllLabel: string;
  searchAudioPlaceholder: string;
  unavailableForReciter: string;
  // Shatibiyyah
  shatibiyyahPageTitle: string;
  shatibiyyahPageSub: string;
  chooseShReciter: string;
  chapterLabel: string;
  ofWord: string;
  tracingOn: string;
  tracingOff: string;
  downloadChapterTitle: string;
  playChapter: string;
  stopLabel: string;
  searchShPlaceholder: string;
  tapVerseHint: string;
  prevChapter: string;
  nextChapter: string;
  verseLabel: string;
  multiChapterNote: string;
  // Qibla
  qiblaPageTitle: string;
  qiblaPageSub: string;
  alignedQibla: string;
  turnDegLabel: string;
  qiblaAngleLabel: string;
  directionLabel: string;
  distanceLabel: string;
  enableCompassBtn: string;
  manualCalibrateLabel: string;
  compassUnsupported: string;
  compassDenied: string;
  compassError: string;
  // Adhkar
  adhkarPageTitle: string;
  adhkarDone: string;
  adhkarTapHint: string;
  resetCountersTitle: string;
  adhkarCatMorning: string;
  adhkarCatEvening: string;
  adhkarCatAfterPrayer: string;
  adhkarCatQuranic: string;
  // Downloads
  downloadsPageTitle: string;
  downloadsPageSub: string;
  savedFilesSummary: string;
  storageUsedLabel: string;
  deleteAllLabel: string;
  noDownloadsTitle: string;
  noDownloadsDesc: string;
  goToAudioLabel: string;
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
    offlineFilesCount: 'ملف محفوظ أوفلاين',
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
    parallelDownloads: 'التحميل السريع المتوازي (٦ ملفات معاً)',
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
    replaySplash: 'عرض شاشة البداية المتحركة',
    prevSurah: 'السورة السابقة',
    nextSurah: 'السورة التالية',
    offlineBanner: 'وضع عدم الاتصال — يتم استخدام الملفات المحفوظة',
    backLabel: 'رجوع',
    closeLabel: 'إغلاق',
    playLabel: 'تشغيل',
    pauseLabel: 'إيقاف مؤقت',
    downloadLabel: 'تحميل',
    savedLabel: 'محفوظ',
    offlineBadge: 'أوفلاين',
    ayahWord: 'آية',
    pageWord: 'صفحة',
    juzWord: 'جزء',
    hizbWord: 'حزب',
    surahWord: 'سورة',
    gpsDetect: 'تحديد موقعي GPS',
    locating: 'جاري التحديد...',
    hijriOffsetLabel: 'تعديل التاريخ الهجري (أيام)',
    defaultAzanLabel: 'صوت الأذان الافتراضي (3 أصوات)',
    storageSectionTitle: 'التخزين وإدارة البيانات',
    apkBuildHint: 'يتم بناء ملف Android APK تلقائياً عبر GitHub Releases عند كل تحديث.',
    devContactSubtitle: 'معلومات التواصل مع المطور',
    whatsappLabel: 'رقم الواتساب',
    gmailLabel: 'البريد الإلكتروني',
    themeCream: 'كريمي',
    themeWhite: 'أبيض',
    themeMint: 'نعناعي',
    themeNight: 'ليلي',
    tajweedLabel: 'التجويد',
    colorsLabel: 'الألوان',
    loadingSurah: 'جاري تحميل المصحف بالرسم العثماني الأصلي...',
    retryLabel: 'إعادة المحاولة',
    tapAyahBookmark: 'اضغط على أي آية لحفظ موضع القراءة',
    audioTitle: 'الاستماع للقرآن الكريم',
    audioSub: '٢٠ رواية معتمدة · ١٥ قارئاً مشهوراً لحفص · تحميل سريع أوفلاين',
    chooseRiwayah: '١. اختر الرواية',
    hideList: 'إخفاء القائمة',
    recitersForRiwayah: '٢. القراء المتاحون لرواية',
    surahsAvailable: 'سورة متاحة',
    selectedReciterLabel: 'القارئ المختار',
    downloadJuzAmma: 'تحميل جزء عمّ',
    downloadAllLabel: 'تحميل الكل',
    searchAudioPlaceholder: 'ابحث عن سورة للاستماع أو التحميل...',
    unavailableForReciter: 'غير متوفرة لهذا القارئ',
    shatibiyyahPageTitle: 'متن الشاطبية كاملاً',
    shatibiyyahPageSub: 'حرز الأماني ووجه التهاني · ١١٧٣ بيتاً · ٧ قراء مع تتبع مباشر',
    chooseShReciter: 'اختر قارئ متن الشاطبية (٧ قراء معتمدين)',
    chapterLabel: 'الباب',
    ofWord: 'من',
    tracingOn: 'تتبع الأبيات: مفعّل',
    tracingOff: 'تتبع الأبيات: متوقف',
    downloadChapterTitle: 'تحميل هذا المقطع أوفلاين',
    playChapter: 'تشغيل الباب',
    stopLabel: 'إيقاف',
    searchShPlaceholder: 'ابحث عن باب أو بيت في متن الشاطبية...',
    tapVerseHint: 'اضغط على أي بيت للانتقال المباشر إليه أثناء القراءة · تتبع الأبيات المباشر مفعّل للشاطبية',
    prevChapter: 'الباب السابق',
    nextChapter: 'الباب التالي',
    verseLabel: 'البيت',
    multiChapterNote: 'تسجيل متصل يشمل عدة أبواب — يتم حساب موضع البيت تلقائياً',
    qiblaPageTitle: 'بوصلة واتجاه القبلة',
    qiblaPageSub: 'تحديد دقيق لاتجاه الكعبة المشرفة (مكة المكرمة)',
    alignedQibla: 'أنت الآن متجه نحو القبلة المشرفة ✓',
    turnDegLabel: 'انحرف بمقدار {deg}° نحو اتجاه الكعبة',
    qiblaAngleLabel: 'زاوية القبلة',
    directionLabel: 'الاتجاه',
    distanceLabel: 'المسافة للكعبة',
    enableCompassBtn: 'تفعيل مستشعر البوصلة المباشر (للهواتف)',
    manualCalibrateLabel: 'معايرة اتجاه الهاتف يدوياً (الشَّمال)',
    compassUnsupported: 'المتصفح الحالي لا يدعم مستشعر البوصلة، استخدم المؤشر اليدوي أدناه.',
    compassDenied: 'تم رفض صلاحية البوصلة. يمكنك استخدام شريط التوجيه اليدوي.',
    compassError: 'تعذر تفعيل المستشعر. استخدم شريط التوجيه اليدوي أدناه.',
    adhkarPageTitle: 'أدعية وأذكار المسلم',
    adhkarDone: 'تم إتمام الذكر ✓',
    adhkarTapHint: 'اضغط على البطاقة للعدّ والتسبيح',
    resetCountersTitle: 'إعادة تصفير العدادات',
    adhkarCatMorning: 'أذكار الصباح',
    adhkarCatEvening: 'أذكار المساء',
    adhkarCatAfterPrayer: 'بعد الصلاة',
    adhkarCatQuranic: 'أدعية قرآنية',
    downloadsPageTitle: 'التحميلات أوفلاين',
    downloadsPageSub: 'الاستماع بدون إنترنت في أي وقت ومكان',
    savedFilesSummary: 'ملف صوتي محفوظ أوفلاين',
    storageUsedLabel: 'المساحة المستخدمة',
    deleteAllLabel: 'حذف الكل',
    noDownloadsTitle: 'لا توجد تحميلات محفوظة بعد',
    noDownloadsDesc: 'انتقل إلى قسم الاستماع للقرآن أو متن الشاطبية وحمّل أي سورة أو قارئ للاستماع بدون إنترنت.',
    goToAudioLabel: 'الذهاب للروايات العشرين والقراء',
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
    offlineFilesCount: 'fayiloli offline',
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
    parallelDownloads: 'Sauke Fayiloli 6 Lokaci Guda (Sauri)',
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
    replaySplash: 'Sake Duba Animated Splash Screen',
    prevSurah: 'Surar Baya',
    nextSurah: 'Surar Gaba',
    offlineBanner: 'Babu Internet — Ana amfani da fayilolin Offline',
    backLabel: 'Koma',
    closeLabel: 'Rufe',
    playLabel: 'Kunna',
    pauseLabel: 'Tsayar',
    downloadLabel: 'Sauke',
    savedLabel: 'An ajiye',
    offlineBadge: 'Offline',
    ayahWord: 'ayoyi',
    pageWord: 'Shafi',
    juzWord: 'Juzu’i',
    hizbWord: 'Hizb',
    surahWord: 'Surori',
    gpsDetect: 'Nemo GPS na Yanzu',
    locating: 'Ana nema...',
    hijriOffsetLabel: 'Gyaran Kwanan Watan Hijira',
    defaultAzanLabel: 'Kiran Sallah na Asali (Azan 3)',
    storageSectionTitle: 'Ajiyar Offline da Saituna',
    apkBuildHint: 'Ana haɗa Android APK kai tsaye ta GitHub Releases duk lokacin da aka yi sabuntawa.',
    devContactSubtitle: 'Bayanin Tuntuɓar Mai Yin App',
    whatsappLabel: 'Lambar WhatsApp',
    gmailLabel: 'Gmail',
    themeCream: 'Cream',
    themeWhite: 'Fari',
    themeMint: 'Mint',
    themeNight: 'Dare',
    tajweedLabel: 'Tajweed',
    colorsLabel: 'Launuka',
    loadingSurah: 'Ana loda Alqur’ani da rubutun Uthmani...',
    retryLabel: 'Sake Gwadawa',
    tapAyahBookmark: 'Danna kowace aya don ajiye inda ka tsaya',
    audioTitle: 'Saurari Alqur’ani Mai Girma',
    audioSub: 'Riwayat 20 · Reciters 15 na Hafs · Download cikin sauri offline',
    chooseRiwayah: '1. Zaɓi Riwayah',
    hideList: 'Ɓoye Jerin',
    recitersForRiwayah: '2. Makaranta na Riwayar',
    surahsAvailable: 'surori da ake da su',
    selectedReciterLabel: 'Makarancin da aka zaɓa',
    downloadJuzAmma: 'Sauke Juzu’in Amma',
    downloadAllLabel: 'Sauke Duka',
    searchAudioPlaceholder: 'Nemi surah don saurare ko saukewa...',
    unavailableForReciter: 'Babu ita ga wannan makarancin',
    shatibiyyahPageTitle: 'Cikakken Matn Ash-Shatibiyyah',
    shatibiyyahPageSub: 'Hirzul Amani · Baiti 1,173 · Makaranta 7 da tracing kai tsaye',
    chooseShReciter: 'Zaɓi makarancin Shatibiyyah (7)',
    chapterLabel: 'Babi',
    ofWord: 'cikin',
    tracingOn: 'Tracing: A kunne',
    tracingOff: 'Tracing: A kashe',
    downloadChapterTitle: 'Sauke wannan babi offline',
    playChapter: 'Kunna Babi',
    stopLabel: 'Tsayar',
    searchShPlaceholder: 'Nemi babi ko baiti a Shatibiyyah...',
    tapVerseHint: 'Danna kowace baiti don tsalle kai tsaye · Tracing na aiki a Shatibiyyah',
    prevChapter: 'Babin Baya',
    nextChapter: 'Babin Gaba',
    verseLabel: 'Baiti',
    multiChapterNote: 'Sautin ya haɗa babobi da yawa — ana lissafin wurin baiti kai tsaye',
    qiblaPageTitle: 'Qibla Finder (Alkibla)',
    qiblaPageSub: 'Nemo ainihin alkiblar Ka’abah (Makkah)',
    alignedQibla: 'Ka fuskanci Alkibla daidai ✓',
    turnDegLabel: 'Juya da {deg}° zuwa ga Ka’abah',
    qiblaAngleLabel: 'Digirin Qibla',
    directionLabel: 'Alkibla',
    distanceLabel: 'Nisa zuwa Ka’abah',
    enableCompassBtn: 'Kunna Compass na Waya kai tsaye',
    manualCalibrateLabel: 'Daidaita alkiblar waya da hannu (Arewa)',
    compassUnsupported: 'Wannan browser ba ya goyon bayan sensor na compass; yi amfani da slider a ƙasa.',
    compassDenied: 'An hana izinin compass. Yi amfani da slider a ƙasa.',
    compassError: 'Ba a iya kunna sensor ba. Yi amfani da slider a ƙasa.',
    adhkarPageTitle: 'Addu’o’i da Azkar na Musulmi',
    adhkarDone: 'An kammala zikiri ✓',
    adhkarTapHint: 'Danna katin don ƙidaya',
    resetCountersTitle: 'Sake saita ƙididdiga',
    adhkarCatMorning: 'Azkar na Safe',
    adhkarCatEvening: 'Azkar na Yamma',
    adhkarCatAfterPrayer: 'Bayan Sallah',
    adhkarCatQuranic: 'Addu’o’in Alqur’ani',
    downloadsPageTitle: 'Abubuwan da aka Sauke (Offline)',
    downloadsPageSub: 'Saurare ba tare da intanet ba a kowane lokaci',
    savedFilesSummary: 'fayilolin sauti na offline',
    storageUsedLabel: 'Wurin da aka yi amfani',
    deleteAllLabel: 'Goge Duka',
    noDownloadsTitle: 'Babu fayilolin da aka sauke tukuna',
    noDownloadsDesc: 'Je sashen Audio ko Shatibiyyah ka sauke surah don saurare ba tare da intanet ba.',
    goToAudioLabel: 'Je zuwa Riwayat 20 da Makaranta',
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
    offlineFilesCount: 'offline files',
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
    parallelDownloads: 'Fast parallel downloads (6 at once)',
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
    replaySplash: 'Replay Animated Splash Screen',
    prevSurah: 'Previous Surah',
    nextSurah: 'Next Surah',
    offlineBanner: 'Offline Mode — Playing saved offline files',
    backLabel: 'Back',
    closeLabel: 'Close',
    playLabel: 'Play',
    pauseLabel: 'Pause',
    downloadLabel: 'Download',
    savedLabel: 'Saved',
    offlineBadge: 'Offline',
    ayahWord: 'ayahs',
    pageWord: 'Page',
    juzWord: 'Juz',
    hizbWord: 'Hizb',
    surahWord: 'surahs',
    gpsDetect: 'Auto-Detect GPS',
    locating: 'Locating...',
    hijriOffsetLabel: 'Hijri Date Adjustment (Days)',
    defaultAzanLabel: 'Default Azan Voice (3 Options)',
    storageSectionTitle: 'Offline Storage & Data',
    apkBuildHint: 'Android APK is built and published automatically to GitHub Releases on every push.',
    devContactSubtitle: 'Developer Contact Info',
    whatsappLabel: 'WhatsApp Number',
    gmailLabel: 'Gmail',
    themeCream: 'Cream',
    themeWhite: 'White',
    themeMint: 'Mint',
    themeNight: 'Night',
    tajweedLabel: 'Tajweed',
    colorsLabel: 'Legend',
    loadingSurah: 'Loading Uthmani Quran script...',
    retryLabel: 'Retry',
    tapAyahBookmark: 'Tap any ayah to bookmark your reading position',
    audioTitle: 'Listen to the Holy Quran',
    audioSub: '20 canonical Riwayat · 15 Hafs reciters · Fast offline download',
    chooseRiwayah: '1. Select Riwayah',
    hideList: 'Hide List',
    recitersForRiwayah: '2. Reciters for',
    surahsAvailable: 'surahs available',
    selectedReciterLabel: 'Selected Reciter',
    downloadJuzAmma: "Download Juz 'Amma",
    downloadAllLabel: 'Download All',
    searchAudioPlaceholder: 'Search surah to play or download...',
    unavailableForReciter: 'Not available for this reciter',
    shatibiyyahPageTitle: 'Complete Ash-Shatibiyyah',
    shatibiyyahPageSub: 'Hirz al-Amani · 1,173 verses · 7 reciters with live tracing',
    chooseShReciter: 'Select Shatibiyyah reciter (7)',
    chapterLabel: 'Chapter',
    ofWord: 'of',
    tracingOn: 'Verse Tracing: On',
    tracingOff: 'Verse Tracing: Off',
    downloadChapterTitle: 'Download this audio offline',
    playChapter: 'Play Chapter',
    stopLabel: 'Stop',
    searchShPlaceholder: 'Search chapter or verse in Ash-Shatibiyyah...',
    tapVerseHint: 'Tap any verse to jump directly · Live tracing is active for Shatibiyyah',
    prevChapter: 'Previous Chapter',
    nextChapter: 'Next Chapter',
    verseLabel: 'Verse',
    multiChapterNote: 'Continuous multi-chapter recording — verse position is tracked automatically',
    qiblaPageTitle: 'Qibla Finder Compass',
    qiblaPageSub: 'Accurate direction to the Kaaba (Makkah)',
    alignedQibla: 'You are aligned with the Qibla ✓',
    turnDegLabel: 'Turn {deg}° toward the Kaaba',
    qiblaAngleLabel: 'Qibla Angle',
    directionLabel: 'Direction',
    distanceLabel: 'Distance to Kaaba',
    enableCompassBtn: 'Enable Live Compass Sensor (Mobile)',
    manualCalibrateLabel: 'Manual heading calibration (North)',
    compassUnsupported: 'Compass sensor is not supported on this browser; use the manual slider below.',
    compassDenied: 'Compass permission was denied. Use the manual slider below.',
    compassError: 'Could not enable sensor. Use the manual slider below.',
    adhkarPageTitle: 'Duas & Adhkar',
    adhkarDone: 'Completed ✓',
    adhkarTapHint: 'Tap card to count',
    resetCountersTitle: 'Reset counters',
    adhkarCatMorning: 'Morning',
    adhkarCatEvening: 'Evening',
    adhkarCatAfterPrayer: 'After Prayer',
    adhkarCatQuranic: 'Quranic Duas',
    downloadsPageTitle: 'Offline Downloads',
    downloadsPageSub: 'Listen without internet anytime, anywhere',
    savedFilesSummary: 'audio files saved offline',
    storageUsedLabel: 'Storage used',
    deleteAllLabel: 'Delete All',
    noDownloadsTitle: 'No offline downloads yet',
    noDownloadsDesc: 'Go to Audio or Shatibiyyah to download any surah or reciter for offline listening.',
    goToAudioLabel: 'Go to 20 Riwayat & Reciters',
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
    offlineFilesCount: 'fichiers hors ligne',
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
    parallelDownloads: 'Téléchargements rapides (6 simultanés)',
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
    replaySplash: 'Rejouer l’écran animé',
    prevSurah: 'Sourate précédente',
    nextSurah: 'Sourate suivante',
    offlineBanner: 'Mode hors ligne — Fichiers enregistrés utilisés',
    backLabel: 'Retour',
    closeLabel: 'Fermer',
    playLabel: 'Lire',
    pauseLabel: 'Pause',
    downloadLabel: 'Télécharger',
    savedLabel: 'Enregistré',
    offlineBadge: 'Hors ligne',
    ayahWord: 'versets',
    pageWord: 'Page',
    juzWord: 'Juz',
    hizbWord: 'Hizb',
    surahWord: 'sourates',
    gpsDetect: 'Détecter GPS',
    locating: 'Recherche...',
    hijriOffsetLabel: 'Ajustement date hégirienne (jours)',
    defaultAzanLabel: 'Voix d’Azan par défaut (3)',
    storageSectionTitle: 'Stockage hors ligne & Données',
    apkBuildHint: 'L’APK Android est compilé et publié automatiquement sur GitHub Releases.',
    devContactSubtitle: 'Contact du développeur',
    whatsappLabel: 'Numéro WhatsApp',
    gmailLabel: 'Gmail',
    themeCream: 'Crème',
    themeWhite: 'Blanc',
    themeMint: 'Menthe',
    themeNight: 'Nuit',
    tajweedLabel: 'Tajweed',
    colorsLabel: 'Légende',
    loadingSurah: 'Chargement du Coran en écriture Uthmani...',
    retryLabel: 'Réessayer',
    tapAyahBookmark: 'Touchez un verset pour mémoriser votre position',
    audioTitle: 'Écouter le Saint Coran',
    audioSub: '20 Riwayat · 15 récitateurs Hafs · Téléchargement rapide',
    chooseRiwayah: '1. Choisir Riwayah',
    hideList: 'Masquer',
    recitersForRiwayah: '2. Récitateurs pour',
    surahsAvailable: 'sourates disponibles',
    selectedReciterLabel: 'Récitateur choisi',
    downloadJuzAmma: "Télécharger Juz 'Amma",
    downloadAllLabel: 'Tout télécharger',
    searchAudioPlaceholder: 'Rechercher une sourate...',
    unavailableForReciter: 'Indisponible pour ce récitateur',
    shatibiyyahPageTitle: 'Ash-Shatibiyyah complet',
    shatibiyyahPageSub: 'Hirz al-Amani · 1 173 vers · 7 récitateurs avec suivi en direct',
    chooseShReciter: 'Choisir le récitateur Shatibiyyah (7)',
    chapterLabel: 'Chapitre',
    ofWord: 'sur',
    tracingOn: 'Suivi des vers : Actif',
    tracingOff: 'Suivi des vers : Arrêté',
    downloadChapterTitle: 'Télécharger hors ligne',
    playChapter: 'Lire le chapitre',
    stopLabel: 'Arrêter',
    searchShPlaceholder: 'Rechercher un chapitre ou vers...',
    tapVerseHint: 'Touchez un vers pour y accéder · Suivi en direct actif',
    prevChapter: 'Chapitre précédent',
    nextChapter: 'Chapitre suivant',
    verseLabel: 'Vers',
    multiChapterNote: 'Enregistrement continu — position calculée automatiquement',
    qiblaPageTitle: 'Boussole Qibla',
    qiblaPageSub: 'Direction précise vers la Kaaba (La Mecque)',
    alignedQibla: 'Vous êtes aligné vers la Qibla ✓',
    turnDegLabel: 'Tournez de {deg}° vers la Kaaba',
    qiblaAngleLabel: 'Angle Qibla',
    directionLabel: 'Direction',
    distanceLabel: 'Distance Kaaba',
    enableCompassBtn: 'Activer le capteur boussole (Mobile)',
    manualCalibrateLabel: 'Calibration manuelle (Nord)',
    compassUnsupported: 'Capteur non supporté sur ce navigateur ; utilisez le curseur ci-dessous.',
    compassDenied: 'Permission refusée. Utilisez le curseur ci-dessous.',
    compassError: 'Impossible d’activer le capteur. Utilisez le curseur ci-dessous.',
    adhkarPageTitle: 'Invocations & Adhkar',
    adhkarDone: 'Terminé ✓',
    adhkarTapHint: 'Touchez la carte pour compter',
    resetCountersTitle: 'Réinitialiser compteurs',
    adhkarCatMorning: 'Matin',
    adhkarCatEvening: 'Soir',
    adhkarCatAfterPrayer: 'Après la prière',
    adhkarCatQuranic: 'Coraniques',
    downloadsPageTitle: 'Téléchargements hors ligne',
    downloadsPageSub: 'Écoutez sans internet partout',
    savedFilesSummary: 'fichiers enregistrés hors ligne',
    storageUsedLabel: 'Espace utilisé',
    deleteAllLabel: 'Tout supprimer',
    noDownloadsTitle: 'Aucun téléchargement pour le moment',
    noDownloadsDesc: 'Allez dans Audio ou Shatibiyyah pour télécharger des fichiers hors ligne.',
    goToAudioLabel: 'Aller aux 20 Riwayat',
  },
};

export const LANGUAGE_OPTIONS: Array<{ id: AppLanguage; label: string; native: string }> = [
  { id: 'ar', label: 'Arabic', native: 'العربية' },
  { id: 'ha', label: 'Hausa', native: 'Hausa' },
  { id: 'en', label: 'English', native: 'English' },
  { id: 'fr', label: 'French', native: 'Français' },
];

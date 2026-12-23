import React, { useState } from 'react';
import {
  Check,
  ChevronRight,
  Clock,
  Copy,
  Download,
  Globe,
  HardDrive,
  Headphones,
  Mail,
  MapPin,
  MessageCircle,
  Palette,
  Radio,
  RotateCcw,
  Smartphone,
  Sparkles,
  Sun,
  Trash2,
  Type,
} from 'lucide-react';
import {
  AppSettings,
  CityLocation,
  MushafThemeId,
  QuranFontId,
} from '../types';
import { LANGUAGE_OPTIONS, Translations } from '../i18n';
import { PRAYER_METHOD_OPTIONS } from '../utils/prayerTimes';
import { ADHAN_LIST } from '../data/adhans';
import { usePWAInstall } from '../hooks/usePWA';

interface SettingsViewProps {
  onBack: () => void;
  city: CityLocation;
  onOpenCityPicker: () => void;
  onReplaySplash: () => void;
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onResetSettings: () => void;
  onClearTextCache: () => void;
  onOpenDownloads: () => void;
  t: Translations;
}

const WHATSAPP_DISPLAY = '09133584293';
const WHATSAPP_INTL = '2349133584293';
const DEV_EMAIL = 'itsmaipainttech@gmail.com';

const ToggleRow: React.FC<{
  label: string;
  checked: boolean;
  onChange: (val: boolean) => void;
}> = ({ label, checked, onChange }) => (
  <button
    type="button"
    onClick={() => onChange(!checked)}
    role="switch"
    aria-checked={checked}
    className="w-full flex items-center justify-between gap-3 py-2 text-start"
  >
    <span className="text-sm font-bold text-[#004d14]">{label}</span>
    <span
      className={`inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors ${
        checked ? 'bg-[#006B1B] justify-end' : 'bg-slate-300 justify-start'
      }`}
    >
      <span className="h-5 w-5 rounded-full bg-white shadow transition-all" />
    </span>
  </button>
);

export const SettingsView: React.FC<SettingsViewProps> = ({
  onBack,
  city,
  onOpenCityPicker,
  onReplaySplash,
  settings,
  onUpdateSettings,
  onResetSettings,
  onClearTextCache,
  onOpenDownloads,
  t,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [copiedField, setCopiedField] = useState<'phone' | 'email' | null>(null);

  const copyText = (text: string, field: 'phone' | 'email') => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedField(field);
    window.setTimeout(() => setCopiedField(null), 1800);
  };

  const fontOptions: Array<{ id: QuranFontId; label: string; cls: string }> = [
    { id: 'kfgqpc', label: 'KFGQPC حفص (مجمع الملك فهد)', cls: 'font-quran-kfgqpc' },
    { id: 'amiri', label: 'Amiri Quran', cls: 'font-quran-amiri' },
    { id: 'scheherazade', label: 'Scheherazade New', cls: 'font-quran-scheherazade' },
  ];

  const themeOptions: Array<{ id: MushafThemeId; label: string; swatch: string }> = [
    { id: 'cream', label: 'كريمي / Cream', swatch: 'bg-[#fcf8ec] border-[#006B1B]/30' },
    { id: 'white', label: 'أبيض / White', swatch: 'bg-white border-emerald-200' },
    { id: 'mint', label: 'نعناعي / Mint', swatch: 'bg-[#dcfce7] border-[#006B1B]/30' },
    { id: 'night', label: 'ليلي / Night', swatch: 'bg-[#0b1f13] border-emerald-700' },
  ];

  return (
    <div className="min-h-dvh app-mint-canvas pb-28">
      <header className="surah-header-canvas pt-safe px-4 sm:px-6 pb-4 shadow-sm">
        <div className="mx-auto max-w-3xl flex items-center justify-between py-2">
          <button
            onClick={onBack}
            className="flex h-10 w-10 items-center justify-center rounded-full text-[#004d14] hover:bg-white/40 transition"
            aria-label="رجوع"
          >
            <ChevronRight className={`h-6 w-6 ${t.dir === 'ltr' ? 'rotate-180' : ''}`} strokeWidth={2.6} />
          </button>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#004d14]">
            {t.settingsTitle}
          </h1>
          <div className="w-10" />
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 sm:px-6 pt-5 space-y-4">
        {/* Branding Header Card */}
        <div className="rounded-[26px] bg-white/92 p-5 shadow-sm border border-white flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full app-mint-canvas ring-2 ring-[#006B1B]/15">
              <img
                src="/assets/logo-green.png"
                alt="شعار القرآن الكريم"
                className="h-12 w-12 object-contain"
              />
            </div>
            <div className="min-w-0">
              <h2 className="text-xl font-extrabold text-[#004d14] truncate">{t.appName}</h2>
              <p className="text-xs font-bold text-[#006B1B] truncate">{t.tagline}</p>
            </div>
          </div>
          <button
            onClick={onReplaySplash}
            className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-[#ecfdf2] px-3.5 py-2 text-xs font-bold text-[#006B1B] hover:bg-[#dcfce7] transition"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{t.replaySplash}</span>
          </button>
        </div>

        {/* 1. CHANGE LANGUAGE SECTION (AR / HAUSA / EN / FR) */}
        <section className="rounded-[24px] bg-white/92 p-5 shadow-sm border border-white space-y-3">
          <div className="flex items-center gap-2 text-[#004d14]">
            <Globe className="h-5 w-5 text-[#006B1B]" />
            <h3 className="text-base font-extrabold">{t.languageSection}</h3>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {LANGUAGE_OPTIONS.map((opt) => {
              const active = settings.language === opt.id;
              return (
                <button
                  key={opt.id}
                  onClick={() => onUpdateSettings({ language: opt.id })}
                  className={`rounded-2xl py-2.5 px-3 text-center border transition font-bold ${
                    active
                      ? 'bg-[#006B1B] text-white border-[#004d14] shadow-md'
                      : 'bg-[#f4fdf7] text-[#004d14] border-emerald-200/80 hover:bg-[#dcfce7]'
                  }`}
                >
                  <p className="text-sm font-extrabold">{opt.native}</p>
                  <p
                    className={`text-[10px] font-latin ${
                      active ? 'text-emerald-100' : 'text-[#006B1B]'
                    }`}
                  >
                    {opt.label}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* 2. QURAN READING, AUTHENTIC FONT FAMILY, SIZE & PAPER THEME */}
        <section className="rounded-[24px] bg-white/92 p-5 shadow-sm border border-white space-y-4">
          <div className="flex items-center gap-2 text-[#004d14]">
            <Type className="h-5 w-5 text-[#006B1B]" />
            <h3 className="text-base font-extrabold">{t.readingSection}</h3>
          </div>

          {/* Font Family Selector */}
          <div className="space-y-2">
            <p className="text-xs font-bold text-[#006B1B]">{t.fontFamily}</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {fontOptions.map((f) => {
                const active = settings.quranFont === f.id;
                return (
                  <button
                    key={f.id}
                    onClick={() => onUpdateSettings({ quranFont: f.id })}
                    className={`rounded-2xl px-3 py-2.5 border text-center transition ${
                      active
                        ? 'bg-[#006B1B] text-white border-[#004d14] shadow'
                        : 'bg-[#f4fdf7] text-[#004d14] border-emerald-200 hover:bg-[#dcfce7]'
                    }`}
                  >
                    <p className={`${f.cls} text-xl leading-relaxed`} dir="rtl">
                      بِسْمِ ٱللَّهِ
                    </p>
                    <p className="text-[11px] font-bold mt-0.5 truncate">{f.label}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Font Size Slider + Live Preview */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-[#004d14]">
              <span>{t.fontSizeLabel}</span>
              <span className="font-latin tabular-nums text-[#006B1B]">{settings.fontSize}px</span>
            </div>
            <input
              type="range"
              min={20}
              max={48}
              value={settings.fontSize}
              onChange={(e) => onUpdateSettings({ fontSize: Number(e.target.value) })}
              className="w-full accent-[#006B1B]"
            />
          </div>

          {/* Mushaf Paper Theme */}
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#006B1B]">
              <Palette className="h-4 w-4" />
              <span>{t.mushafTheme}</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {themeOptions.map((th) => {
                const active = settings.mushafTheme === th.id;
                return (
                  <button
                    key={th.id}
                    onClick={() => onUpdateSettings({ mushafTheme: th.id })}
                    className={`flex items-center gap-2 rounded-2xl px-3 py-2 border transition ${
                      active ? 'ring-2 ring-[#006B1B] border-[#006B1B] bg-[#ecfdf2]' : 'border-gray-200 bg-white'
                    }`}
                  >
                    <span className={`h-6 w-6 rounded-full border shrink-0 ${th.swatch}`} />
                    <span className="text-xs font-bold text-[#004d14] truncate">{th.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="divide-y divide-emerald-100/80 pt-1">
            <ToggleRow
              label={t.tajweedColors}
              checked={settings.tajweedEnabled}
              onChange={(val) => onUpdateSettings({ tajweedEnabled: val })}
            />
            <ToggleRow
              label={t.keepAwake}
              checked={settings.keepScreenAwake}
              onChange={(val) => onUpdateSettings({ keepScreenAwake: val })}
            />
          </div>

          {/* Daily Goal Slider */}
          <div className="pt-1 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-bold text-[#004d14]">
              <span className="inline-flex items-center gap-1.5">
                <Sun className="h-4 w-4 text-[#006B1B]" />
                {t.dailyGoal}
              </span>
              <span className="font-latin tabular-nums text-[#006B1B]">
                {settings.dailyPageGoal} {t.pagesPerDay}
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={20}
              value={settings.dailyPageGoal}
              onChange={(e) => onUpdateSettings({ dailyPageGoal: Number(e.target.value) })}
              className="w-full accent-[#006B1B]"
            />
          </div>
        </section>

        {/* 3. AUDIO, DOWNLOADS & SHATIBIYYAH TRACING */}
        <section className="rounded-[24px] bg-white/92 p-5 shadow-sm border border-white space-y-3">
          <div className="flex items-center gap-2 text-[#004d14]">
            <Headphones className="h-5 w-5 text-[#006B1B]" />
            <h3 className="text-base font-extrabold">{t.audioSection}</h3>
          </div>

          <div className="divide-y divide-emerald-100/80">
            <ToggleRow
              label={t.autoPlayNext}
              checked={settings.autoPlayNext}
              onChange={(val) => onUpdateSettings({ autoPlayNext: val })}
            />
            <ToggleRow
              label={t.parallelDownloads}
              checked={settings.fastParallelDownloads}
              onChange={(val) => onUpdateSettings({ fastParallelDownloads: val })}
            />
            <ToggleRow
              label={t.shatibiyyahTrace}
              checked={settings.shatibiyyahAutoTrace}
              onChange={(val) => onUpdateSettings({ shatibiyyahAutoTrace: val })}
            />
          </div>

          <div>
            <p className="text-xs font-bold text-[#006B1B] mb-2">{t.defaultSpeed}</p>
            <div className="grid grid-cols-4 gap-2">
              {[0.75, 1, 1.25, 1.5].map((sp) => (
                <button
                  key={sp}
                  onClick={() => onUpdateSettings({ defaultPlaybackRate: sp })}
                  className={`rounded-xl py-2 font-latin text-sm font-extrabold transition ${
                    settings.defaultPlaybackRate === sp
                      ? 'bg-[#006B1B] text-white shadow'
                      : 'bg-[#f4fdf7] text-[#004d14] hover:bg-[#dcfce7]'
                  }`}
                >
                  {sp}x
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* 4. PRAYER TIME CALCULATION & LOCATION */}
        <section className="rounded-[24px] bg-white/92 p-5 shadow-sm border border-white space-y-3">
          <div className="flex items-center gap-2 text-[#004d14]">
            <Clock className="h-5 w-5 text-[#006B1B]" />
            <h3 className="text-base font-extrabold">{t.prayerSection}</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {PRAYER_METHOD_OPTIONS.map((m) => (
              <button
                key={m.id}
                onClick={() => onUpdateSettings({ prayerMethod: m.id })}
                className={`rounded-xl px-3 py-2.5 text-start text-xs font-bold border transition ${
                  settings.prayerMethod === m.id
                    ? 'bg-[#006B1B] text-white border-[#004d14]'
                    : 'bg-[#f4fdf7] text-[#004d14] border-emerald-200/80 hover:bg-[#dcfce7]'
                }`}
              >
                {settings.language === 'ar' ? m.labelAr : m.labelEn}
              </button>
            ))}
          </div>

          <ToggleRow
            label={t.timeFormat24}
            checked={settings.use24HourTime}
            onChange={(val) => onUpdateSettings({ use24HourTime: val })}
          />

          {/* Hijri Date Offset */}
          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between text-xs font-bold text-[#006B1B]">
              <span>
                {settings.language === 'ar'
                  ? 'تعديل التاريخ الهجري (أيام)'
                  : settings.language === 'ha'
                  ? 'Gyaran Kwanan Watan Hijira'
                  : 'Hijri Date Adjustment (Days)'}
              </span>
              <span className="font-latin text-[#004d14]">
                {settings.hijriOffsetDays > 0
                  ? `+${settings.hijriOffsetDays}`
                  : settings.hijriOffsetDays}
              </span>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {[-2, -1, 0, 1, 2].map((d) => {
                const active = settings.hijriOffsetDays === d;
                return (
                  <button
                    key={d}
                    onClick={() => onUpdateSettings({ hijriOffsetDays: d })}
                    className={`rounded-xl py-2 font-latin text-xs font-extrabold transition border ${
                      active
                        ? 'bg-[#006B1B] text-white border-[#004d14] shadow-sm'
                        : 'bg-[#f4fdf7] text-[#004d14] border-emerald-200/80 hover:bg-[#dcfce7]'
                    }`}
                  >
                    {d > 0 ? `+${d}` : d}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Default Azan Voice (3 Authentic Azans) */}
          <div className="space-y-2 pt-1">
            <p className="text-xs font-bold text-[#006B1B]">
              {settings.language === 'ar'
                ? 'صوت الأذان الافتراضي (3 أصوات)'
                : settings.language === 'ha'
                ? 'Kiran Sallah na Asali (Azan 3)'
                : 'Default Azan Voice (3 Options)'}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {ADHAN_LIST.map((a) => {
                const active = settings.selectedAdhanId === a.id;
                return (
                  <button
                    key={a.id}
                    onClick={() => onUpdateSettings({ selectedAdhanId: a.id })}
                    className={`rounded-xl px-3 py-2 text-start text-xs font-bold border transition ${
                      active
                        ? 'bg-[#006B1B] text-white border-[#004d14] shadow-sm'
                        : 'bg-[#f4fdf7] text-[#004d14] border-emerald-200/80 hover:bg-[#dcfce7]'
                    }`}
                  >
                    <p className="truncate font-extrabold">
                      {settings.language === 'ar' ? a.nameAr : a.nameEn}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            onClick={onOpenCityPicker}
            className="w-full rounded-2xl bg-[#f0fdf4] p-3.5 border border-emerald-200 flex items-center justify-between text-start hover:bg-[#dcfce7] transition"
          >
            <div className="flex items-center gap-2.5">
              <MapPin className="h-5 w-5 text-[#006B1B]" />
              <div>
                <p className="text-xs font-bold text-[#004d14]">{t.locationSetting}</p>
                <p className="text-xs font-semibold text-[#006B1B]">{city.nameAr}</p>
              </div>
            </div>
            <span className="text-xs font-extrabold text-[#006B1B]">{t.change}</span>
          </button>
        </section>

        {/* 5. STORAGE, PWA INSTALL & RESET */}
        <section className="rounded-[24px] bg-white/92 p-5 shadow-sm border border-white space-y-3">
          <div className="flex items-center gap-2 text-[#004d14]">
            <Smartphone className="h-5 w-5 text-[#006B1B]" />
            <h3 className="text-base font-extrabold">PWA & Native Android APK</h3>
          </div>

          {!isInstalled && (
            <button
              onClick={() => {
                if (isInstallable) {
                  void install();
                } else {
                  setShowIOSGuide(true);
                }
              }}
              className="w-full flex items-center justify-center gap-2 rounded-full btn-emerald-primary py-3 text-sm font-extrabold text-white shadow hover:brightness-105 transition"
            >
              <Download className="h-4 w-4" />
              <span>{t.installPwa}</span>
            </button>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
            <button
              onClick={onOpenDownloads}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-[#f0fdf4] py-2.5 px-3 text-xs font-extrabold text-[#006B1B] border border-emerald-200 hover:bg-[#dcfce7]"
            >
              <HardDrive className="h-4 w-4" />
              <span>{t.storageManager}</span>
            </button>
            <button
              onClick={onClearTextCache}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-amber-50 py-2.5 px-3 text-xs font-extrabold text-amber-800 border border-amber-200 hover:bg-amber-100"
            >
              <Trash2 className="h-4 w-4" />
              <span>{t.clearTextCache}</span>
            </button>
            <button
              onClick={onResetSettings}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-red-50 py-2.5 px-3 text-xs font-extrabold text-red-700 border border-red-200 hover:bg-red-100"
            >
              <RotateCcw className="h-4 w-4" />
              <span>{t.resetSettings}</span>
            </button>
          </div>
          <p className="text-[11px] leading-relaxed text-slate-600 flex items-center gap-1.5">
            <Radio className="h-3.5 w-3.5 text-[#006B1B] shrink-0" />
            <span>GitHub Actions builds the native Android APK automatically on every push.</span>
          </p>
        </section>

        {/* 6. DEVELOPER CONTACT INFO */}
        <div className="rounded-[26px] hero-emerald-card text-white p-5 sm:p-6 shadow-lg space-y-3.5">
          <div>
            <p className="text-xs font-bold text-emerald-200">Developer Contact Info</p>
            <h3 className="text-xl font-extrabold mt-0.5">{t.developerContact}</h3>
          </div>

          <div className="rounded-2xl bg-white/15 backdrop-blur p-3.5 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-emerald-100">WhatsApp Number</p>
              <p className="font-latin text-lg font-extrabold tracking-wide" dir="ltr">
                {WHATSAPP_DISPLAY}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => copyText(WHATSAPP_DISPLAY, 'phone')}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20 hover:bg-white/30 transition"
                aria-label="نسخ رقم الواتساب"
              >
                {copiedField === 'phone' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              </button>
              <a
                href={`https://wa.me/${WHATSAPP_INTL}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white px-3.5 text-xs font-extrabold text-[#006B1B] hover:bg-emerald-50 transition"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>

          <div className="rounded-2xl bg-white/15 backdrop-blur p-3.5 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-emerald-100">Gmail</p>
              <p className="font-latin text-sm sm:text-base font-extrabold truncate" dir="ltr">
                {DEV_EMAIL}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => copyText(DEV_EMAIL, 'email')}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20 hover:bg-white/30 transition"
                aria-label="نسخ البريد الإلكتروني"
              >
                {copiedField === 'email' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              </button>
              <a
                href={`mailto:${DEV_EMAIL}`}
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white px-3.5 text-xs font-extrabold text-[#006B1B] hover:bg-emerald-50 transition"
              >
                <Mail className="h-4 w-4" />
                <span>Gmail</span>
              </a>
            </div>
          </div>
        </div>
      </main>

      {showIOSGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-extrabold text-[#004d14]">
              {isIOS ? 'iPhone / iPad PWA' : 'Android / Browser PWA Install'}
            </h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              {isIOS ? (
                <>
                  1. Tap <strong>Share</strong> in Safari.
                  <br />
                  2. Tap <strong>Add to Home Screen</strong>.
                </>
              ) : (
                <>
                  1. Open the app URL directly in <strong>Google Chrome</strong>.
                  <br />
                  2. Tap the <strong>⋮ Menu</strong> button at the top right.
                  <br />
                  3. Tap <strong>Install app</strong> or <strong>Add to Home screen</strong>.
                </>
              )}
            </p>
            <button
              onClick={() => setShowIOSGuide(false)}
              className="mt-4 w-full rounded-full bg-[#006B1B] py-2.5 text-sm font-bold text-white"
            >
              OK
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

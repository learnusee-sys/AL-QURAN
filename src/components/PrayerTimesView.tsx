import React, { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  BellOff,
  Check,
  ChevronRight,
  Clock,
  Crosshair,
  Download,
  MapPin,
  Minus,
  Pause,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  Volume2,
} from 'lucide-react';
import { AppSettings, AudioTrack, CityLocation } from '../types';
import { Translations } from '../i18n';
import { computePrayerTimes, getDayName, getNextPrayer } from '../utils/prayerTimes';
import { ADHAN_LIST, AdhanAudioItem } from '../data/adhans';

interface PrayerTimesViewProps {
  onBack: () => void;
  city: CityLocation;
  onSelectCityClick: () => void;
  onDetectGPS: () => void;
  gpsLoading: boolean;
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  currentTrack: AudioTrack | null;
  isPlaying: boolean;
  onPlayTrack: (track: AudioTrack) => void;
  offlineKeys: Set<string>;
  downloadProgress: Record<string, number>;
  onDownloadTrack: (track: AudioTrack) => void;
  t: Translations;
}

const LABELS = {
  ar: {
    title: 'مواقيت الصلاة والأذان',
    nextPrayer: 'الصلاة القادمة',
    changeCity: 'تغيير المدينة',
    autoGps: 'موقعي التلقائي',
    locating: 'جاري التحديد...',
    editTimes: 'تعديل الأوقات',
    doneEditing: 'حفظ',
    resetAll: 'إعادة ضبط الكل',
    resetOne: 'تلقائي',
    azanAlerts: 'الأذان (3 أصوات)',
    azanSub: 'اختر صوت الأذان المفضل واستمع له أو حمّله للاستماع بدون إنترنت',
    selected: 'مفعل',
    useAzan: 'اختيار',
    offlineReady: 'أوفلاين ✓',
    minSuffix: 'د',
    editedBadge: 'معدّل',
  },
  ha: {
    title: 'Lokutan Sallah da Kiranje',
    nextPrayer: 'Sallah ta gaba',
    changeCity: 'Canza Gari',
    autoGps: 'GPS na yanzu',
    locating: 'Ana nema...',
    editTimes: 'Gyara Lokuta',
    doneEditing: 'Ajiye',
    resetAll: 'Mayar da duka',
    resetOne: 'Asali',
    azanAlerts: 'Azan / Kiran Sallah (3)',
    azanSub: 'Zaɓi kiran sallah da kake so, saurara ko sauke don amfani offline',
    selected: 'An zaɓa',
    useAzan: 'Zaɓi',
    offlineReady: 'Offline ✓',
    minSuffix: 'm',
    editedBadge: 'An gyara',
  },
  en: {
    title: 'Prayer Times & Azan',
    nextPrayer: 'Next Prayer',
    changeCity: 'Change City',
    autoGps: 'Auto GPS',
    locating: 'Locating...',
    editTimes: 'Edit Times',
    doneEditing: 'Done',
    resetAll: 'Reset All',
    resetOne: 'Auto',
    azanAlerts: 'Azan Voices (3)',
    azanSub: 'Choose your preferred Azan, preview audio, or download for offline use',
    selected: 'Default',
    useAzan: 'Select',
    offlineReady: 'Offline ✓',
    minSuffix: 'm',
    editedBadge: 'Edited',
  },
  fr: {
    title: 'Horaires de Prière & Azan',
    nextPrayer: 'Prochaine Prière',
    changeCity: 'Changer Ville',
    autoGps: 'GPS Auto',
    locating: 'Recherche...',
    editTimes: 'Modifier',
    doneEditing: 'OK',
    resetAll: 'Réinitialiser',
    resetOne: 'Auto',
    azanAlerts: 'Voix d’Azan (3)',
    azanSub: 'Choisissez votre Azan préféré, écoutez ou téléchargez hors-ligne',
    selected: 'Actif',
    useAzan: 'Choisir',
    offlineReady: 'Hors-ligne ✓',
    minSuffix: 'm',
    editedBadge: 'Modifié',
  },
} as const;

function buildAdhanTrack(item: AdhanAudioItem): AudioTrack {
  return {
    key: `adhan:${item.id}`,
    type: 'adhan',
    titleAr: item.nameAr,
    subtitleAr: `${item.muadhinAr} · ${item.locationAr}`,
    url: item.url,
  };
}

export const PrayerTimesView: React.FC<PrayerTimesViewProps> = ({
  onBack,
  city,
  onSelectCityClick,
  onDetectGPS,
  gpsLoading,
  settings,
  onUpdateSettings,
  currentTrack,
  isPlaying,
  onPlayTrack,
  offlineKeys,
  downloadProgress,
  onDownloadTrack,
  t,
}) => {
  const [editMode, setEditMode] = useState(false);
  const L = LABELS[settings.language] || LABELS.ar;
  const [now, setNow] = useState(() => new Date());
  const cityLabel = settings.language === 'ar' ? city.nameAr : city.nameEn;

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(id);
  }, []);

  // Unadjusted base times so direct <input type="time"> can compute exact minute offset
  const baseTimes = useMemo(
    () =>
      computePrayerTimes(
        now,
        city.lat,
        city.lng,
        city.tzOffsetHours,
        settings.prayerMethod
      ),
    [now, city, settings.prayerMethod]
  );

  const times = useMemo(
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

  const nextPrayer = useMemo(() => getNextPrayer(times, now), [times, now]);
  const hasAnyOffset = Object.values(settings.prayerOffsets || {}).some((v) => v !== 0);

  const adjustOffset = (prayerId: string, deltaMinutes: number) => {
    const current = Number(settings.prayerOffsets?.[prayerId] || 0);
    const nextVal = current + deltaMinutes;
    onUpdateSettings({
      prayerOffsets: {
        ...(settings.prayerOffsets || {}),
        [prayerId]: nextVal,
      },
    });
  };

  const setExactTime = (prayerId: string, hhmm: string) => {
    if (!hhmm || !hhmm.includes(':')) return;
    const [hh, mm] = hhmm.split(':').map(Number);
    if (Number.isNaN(hh) || Number.isNaN(mm)) return;
    const targetMin = hh * 60 + mm;
    const base = baseTimes.find((b) => b.id === prayerId);
    if (!base) return;
    let diff = targetMin - base.minutes;
    // Pick shortest signed wrap within [-720, +720] minutes
    if (diff > 720) diff -= 1440;
    if (diff < -720) diff += 1440;
    onUpdateSettings({
      prayerOffsets: {
        ...(settings.prayerOffsets || {}),
        [prayerId]: diff,
      },
    });
  };

  const resetPrayerOffset = (prayerId: string) => {
    const next = { ...(settings.prayerOffsets || {}) };
    delete next[prayerId];
    onUpdateSettings({ prayerOffsets: next });
  };

  const togglePrayerAdhan = (prayerId: string) => {
    const current = settings.enabledAdhans?.[prayerId] ?? true;
    onUpdateSettings({
      enabledAdhans: {
        ...(settings.enabledAdhans || {}),
        [prayerId]: !current,
      },
    });
  };

  return (
    <div className="min-h-dvh app-mint-canvas pb-32">
      <header className="surah-header-canvas pt-safe px-4 sm:px-6 pb-4 shadow-sm">
        <div className="mx-auto max-w-3xl flex items-center justify-between py-2">
          <button
            onClick={onBack}
            className="flex h-10 w-10 items-center justify-center rounded-full text-[#004d14] hover:bg-white/40 transition"
            aria-label="رجوع"
          >
            <ChevronRight
              className={`h-6 w-6 ${t.dir === 'ltr' ? 'rotate-180' : ''}`}
              strokeWidth={2.6}
            />
          </button>
          <div className="text-center">
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#004d14]">
              {L.title}
            </h1>
            <p className="text-xs font-bold text-[#006B1B]">
              {getDayName(now, settings.language)} · {cityLabel}
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/50 text-[#006B1B]">
            <Clock className="h-5 w-5" />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 sm:px-6 pt-5 space-y-4">
        {/* Next Prayer Hero Card */}
        <div className="rounded-[28px] hero-emerald-card text-white p-6 shadow-lg flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold text-emerald-100">{L.nextPrayer}</p>
            <h2 className="mt-1 text-3xl font-extrabold">
              {settings.language === 'ar' ? nextPrayer.nameAr : nextPrayer.nameEn}
            </h2>
            <p className="mt-1 text-xs font-medium text-emerald-100">
              {settings.language === 'ar' ? nextPrayer.nameEn : nextPrayer.nameAr}
            </p>
          </div>
          <div className="text-end font-latin tabular-nums">
            <span className="text-4xl sm:text-5xl font-extrabold">
              {settings.use24HourTime ? nextPrayer.time24 : nextPrayer.time12}
            </span>
            {!settings.use24HourTime && (
              <span className="ms-1.5 text-lg font-bold text-emerald-200">
                {nextPrayer.period}
              </span>
            )}
          </div>
        </div>

        {/* City / GPS / Edit Mode Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white/92 p-3.5 shadow-sm border border-white">
          <button
            onClick={onSelectCityClick}
            className="inline-flex items-center gap-2 text-sm font-extrabold text-[#004d14] min-w-0"
          >
            <MapPin className="h-4 w-4 text-[#006B1B] shrink-0" />
            <span className="truncate">
              {L.changeCity}: {cityLabel}
            </span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={onDetectGPS}
              disabled={gpsLoading}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#dcfce7] px-3 py-2 text-xs font-bold text-[#006B1B] hover:bg-[#bbf7d0] transition"
            >
              <Crosshair className="h-3.5 w-3.5" />
              <span>{gpsLoading ? L.locating : L.autoGps}</span>
            </button>
            <button
              onClick={() => setEditMode((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-extrabold transition shadow-sm ${
                editMode
                  ? 'bg-[#006B1B] text-white'
                  : 'bg-[#ecfdf2] text-[#004d14] border border-emerald-200 hover:bg-[#dcfce7]'
              }`}
            >
              {editMode ? <Check className="h-3.5 w-3.5" /> : <Pencil className="h-3.5 w-3.5" />}
              <span>{editMode ? L.doneEditing : L.editTimes}</span>
            </button>
          </div>
        </div>

        {/* Editable Prayer Times List */}
        <div className="rounded-[26px] bg-white shadow-sm overflow-hidden border border-white divide-y divide-gray-100">
          {editMode && hasAnyOffset && (
            <div className="flex items-center justify-end bg-amber-50/80 px-5 py-2.5">
              <button
                onClick={() => onUpdateSettings({ prayerOffsets: {} })}
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-bold text-amber-800 border border-amber-200 hover:bg-amber-100 transition"
              >
                <RotateCcw className="h-3 w-3" />
                <span>{L.resetAll}</span>
              </button>
            </div>
          )}

          {times.map((p) => {
            const isNext = p.id === nextPrayer.id;
            const offset = Number(settings.prayerOffsets?.[p.id] || 0);
            const adhanEnabled = settings.enabledAdhans?.[p.id] ?? true;

            return (
              <div
                key={p.id}
                className={`px-5 py-4 transition ${isNext ? 'bg-[#ecfdf2]' : ''}`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-lg font-extrabold text-[#004d14]">
                        {settings.language === 'ar' ? p.nameAr : p.nameEn}
                      </p>
                      {offset !== 0 && (
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold text-amber-900 font-latin">
                          {offset > 0 ? `+${offset}` : offset}
                          {L.minSuffix} · {L.editedBadge}
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-semibold text-slate-500 font-latin">
                      {settings.language === 'ar' ? p.nameEn : p.nameAr}
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <div className="flex items-baseline gap-1 font-latin tabular-nums">
                      <span
                        className={`text-2xl font-extrabold ${
                          isNext ? 'text-[#006B1B]' : 'text-[#004d14]'
                        }`}
                      >
                        {settings.use24HourTime ? p.time24 : p.time12}
                      </span>
                      {!settings.use24HourTime && (
                        <span className="text-xs font-bold text-[#006B1B]">
                          {p.period}
                        </span>
                      )}
                    </div>

                    {p.id !== 'sunrise' && (
                      <button
                        onClick={() => togglePrayerAdhan(p.id)}
                        aria-label="Toggle Azan alert"
                        className={`flex h-9 w-9 items-center justify-center rounded-full transition active:scale-90 ${
                          adhanEnabled
                            ? 'bg-[#dcfce7] text-[#006B1B]'
                            : 'bg-slate-100 text-slate-400'
                        }`}
                      >
                        {adhanEnabled ? (
                          <Bell className="h-4 w-4" />
                        ) : (
                          <BellOff className="h-4 w-4" />
                        )}
                      </button>
                    )}
                  </div>
                </div>

                {/* Inline Manual Edit Controls */}
                {editMode && (
                  <div className="mt-3 pt-3 border-t border-emerald-100 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => adjustOffset(p.id, -5)}
                        className="rounded-lg bg-slate-100 px-2 py-1 font-latin text-xs font-bold text-[#004d14] hover:bg-emerald-100 transition"
                      >
                        -5
                      </button>
                      <button
                        onClick={() => adjustOffset(p.id, -1)}
                        className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#ecfdf2] text-[#006B1B] hover:bg-[#dcfce7] transition"
                        aria-label="Minus 1 minute"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <input
                        type="time"
                        value={p.time24}
                        onChange={(e) => setExactTime(p.id, e.target.value)}
                        className="rounded-xl border border-emerald-200 bg-white px-2.5 py-1 font-latin text-sm font-extrabold text-[#004d14] focus:border-[#006B1B] focus:outline-none"
                        aria-label={`Edit ${p.nameEn} time`}
                      />
                      <button
                        onClick={() => adjustOffset(p.id, 1)}
                        className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#ecfdf2] text-[#006B1B] hover:bg-[#dcfce7] transition"
                        aria-label="Plus 1 minute"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => adjustOffset(p.id, 5)}
                        className="rounded-lg bg-slate-100 px-2 py-1 font-latin text-xs font-bold text-[#004d14] hover:bg-emerald-100 transition"
                      >
                        +5
                      </button>
                    </div>

                    {offset !== 0 && (
                      <button
                        onClick={() => resetPrayerOffset(p.id)}
                        className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-800 border border-amber-200 hover:bg-amber-100"
                      >
                        <RotateCcw className="h-3 w-3" />
                        <span>{L.resetOne}</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* 3 Authentic Azans Section */}
        <section className="rounded-[26px] bg-white/95 p-5 shadow-sm border border-white space-y-3.5">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl hero-emerald-card text-white shadow-sm">
              <Volume2 className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base sm:text-lg font-extrabold text-[#004d14]">
                {L.azanAlerts}
              </h3>
              <p className="text-xs font-semibold text-[#006B1B]/80 leading-relaxed">
                {L.azanSub}
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            {ADHAN_LIST.map((item) => {
              const track = buildAdhanTrack(item);
              const isSelected = settings.selectedAdhanId === item.id;
              const isCurrent = currentTrack?.key === track.key;
              const isActivePlaying = isCurrent && isPlaying;
              const isOffline = offlineKeys.has(track.key);
              const dlPct = downloadProgress[track.key];

              return (
                <div
                  key={item.id}
                  className={`rounded-2xl border p-3.5 transition flex flex-wrap items-center justify-between gap-3 ${
                    isSelected
                      ? 'bg-[#ecfdf2] border-[#006B1B] shadow-sm'
                      : 'bg-[#f8fdfa] border-emerald-100 hover:border-emerald-200'
                  }`}
                >
                  <button
                    onClick={() => onUpdateSettings({ selectedAdhanId: item.id })}
                    className="flex items-center gap-3 text-start flex-1 min-w-[180px]"
                  >
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition ${
                        isSelected
                          ? 'bg-[#006B1B] border-[#006B1B] text-white'
                          : 'border-emerald-300 bg-white'
                      }`}
                    >
                      {isSelected && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold text-[#004d14] truncate">
                        {settings.language === 'ar' ? item.nameAr : item.nameEn}
                      </p>
                      <p className="text-[11px] font-semibold text-[#006B1B]/80 truncate">
                        {item.muadhinAr} · {item.locationAr}
                      </p>
                    </div>
                  </button>

                  <div className="flex items-center gap-2 shrink-0">
                    {!isSelected && (
                      <button
                        onClick={() => onUpdateSettings({ selectedAdhanId: item.id })}
                        className="rounded-full bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#006B1B] border border-emerald-200 hover:bg-[#dcfce7]"
                      >
                        {L.useAzan}
                      </button>
                    )}
                    {isSelected && (
                      <span className="rounded-full bg-[#006B1B]/12 px-2.5 py-1 text-[11px] font-extrabold text-[#006B1B]">
                        {L.selected}
                      </span>
                    )}

                    {/* Download Offline */}
                    <button
                      onClick={() => onDownloadTrack(track)}
                      disabled={isOffline || dlPct !== undefined}
                      className={`inline-flex h-9 items-center gap-1 rounded-full px-3 text-[11px] font-bold transition ${
                        isOffline
                          ? 'bg-[#dcfce7] text-[#006B1B]'
                          : 'bg-white text-[#004d14] border border-emerald-200 hover:bg-[#ecfdf2]'
                      }`}
                      title="Download offline"
                    >
                      {isOffline ? (
                        <span>{L.offlineReady}</span>
                      ) : dlPct !== undefined ? (
                        <span className="font-latin tabular-nums">{dlPct}%</span>
                      ) : (
                        <Download className="h-3.5 w-3.5" />
                      )}
                    </button>

                    {/* Preview Play/Pause */}
                    <button
                      onClick={() => onPlayTrack(track)}
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-[#006B1B] text-white shadow hover:bg-[#004d14] transition active:scale-90"
                      aria-label={isActivePlaying ? 'Pause Azan' : 'Play Azan'}
                    >
                      {isActivePlaying ? (
                        <Pause className="h-4 w-4 fill-current" />
                      ) : (
                        <Play className="h-4 w-4 fill-current" />
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
};

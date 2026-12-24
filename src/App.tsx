import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Crosshair, MapPin, WifiOff, X } from 'lucide-react';
import {
  AppSettings,
  AppView,
  AudioTrack,
  BookmarkItem,
  CityLocation,
  DEFAULT_SETTINGS,
  OfflineTrackRecord,
  ReadingProgress,
  ReciterInfo,
  RiwayahInfo,
  SurahInfo,
} from './types';
import { preloadFullQuran } from './utils/quranLoader';
import { TRANSLATIONS } from './i18n';
import riwayatRaw from './data/riwayat.json';
import surahDataRaw from './data/surahList.json';
import { ADHAN_LIST } from './data/adhans';
import { PRESET_CITIES } from './utils/qibla';
import { computePrayerTimes } from './utils/prayerTimes';
import {
  buildSurahAudioUrl,
  clearAllOfflineTracks,
  downloadTrackOffline,
  getOfflineRecords,
  getPlayableAudioSrc,
  removeOfflineTrack,
} from './utils/offlineAudio';
import { useOnlineStatus } from './hooks/usePWA';
import { SplashScreen } from './components/SplashScreen';
import { HomeView } from './components/HomeView';
import { SurahListView } from './components/SurahListView';
import { QuranReaderView } from './components/QuranReaderView';
import { AudioHubView } from './components/AudioHubView';
import { ShatibiyyahView } from './components/ShatibiyyahView';
import { QiblaView } from './components/QiblaView';
import { AdhkarView } from './components/AdhkarView';
import { PrayerTimesView } from './components/PrayerTimesView';
import { DownloadsView } from './components/DownloadsView';
import { SettingsView } from './components/SettingsView';
import { MiniAudioPlayer } from './components/MiniAudioPlayer';
import { BottomNav } from './components/BottomNav';

const RIWAYAT = riwayatRaw as RiwayahInfo[];
const SURAHS = surahDataRaw as SurahInfo[];
const SETTINGS_KEY = 'alquran_settings_v2';

const DEFAULT_PROGRESS: ReadingProgress = {
  surahNumber: 1,
  page: 1,
  ayahNumber: 1,
  totalVersesRead: 7,
  previousReadingVerses: 7,
  updatedAt: Date.now(),
};

export default function App() {
  const isOnline = useOnlineStatus();
  const [showSplash, setShowSplash] = useState(true);
  const [view, setView] = useState<AppView>('home');
  const [activeSurah, setActiveSurah] = useState<number>(1);
  const [activePage, setActivePage] = useState<number | 'last' | null>(null);

  // Silently preload the entire 604-page Quran (+ Tajweed) offline right on first launch
  useEffect(() => {
    void preloadFullQuran();
  }, []);

  // Persistent multi-bookmark state
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>(() => {
    try {
      const saved = localStorage.getItem('alquran_bookmarks_v1');
      return saved ? (JSON.parse(saved) as BookmarkItem[]) : [];
    } catch {
      return [];
    }
  });

  // Full persistent Settings including Language (AR / HA / EN / FR)
  const [settings, setSettings] = useState<AppSettings>(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_KEY);
      return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  const t = useMemo(() => TRANSLATIONS[settings.language] || TRANSLATIONS.ar, [settings.language]);

  // Keep <html dir & lang> synced live when user switches language
  useEffect(() => {
    document.documentElement.dir = t.dir;
    document.documentElement.lang = settings.language;
  }, [t.dir, settings.language]);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      try {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  // Selected Riwayah & Reciter (defaults to Hafs 'an 'Asim + Mishary Alafasy #1 of 15)
  const [selectedRiwayahId, setSelectedRiwayahId] = useState<string>(RIWAYAT[0].id);
  const selectedRiwayah = useMemo(
    () => RIWAYAT.find((r) => r.id === selectedRiwayahId) || RIWAYAT[0],
    [selectedRiwayahId]
  );

  const [selectedReciterId, setSelectedReciterId] = useState<string>(
    RIWAYAT[0].reciters[0].id
  );
  const selectedReciter: ReciterInfo = useMemo(() => {
    return (
      selectedRiwayah.reciters.find((rec) => rec.id === selectedReciterId) ||
      selectedRiwayah.reciters[0]
    );
  }, [selectedRiwayah, selectedReciterId]);

  // City & GPS state
  const [city, setCity] = useState<CityLocation>(() => {
    try {
      const saved = localStorage.getItem('alquran_city_v1');
      return saved ? (JSON.parse(saved) as CityLocation) : PRESET_CITIES[0];
    } catch {
      return PRESET_CITIES[0];
    }
  });
  const [showCityModal, setShowCityModal] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);

  // Reading Progress persistence
  const [progress, setProgress] = useState<ReadingProgress>(() => {
    try {
      const saved = localStorage.getItem('alquran_progress_v1');
      return saved ? (JSON.parse(saved) as ReadingProgress) : DEFAULT_PROGRESS;
    } catch {
      return DEFAULT_PROGRESS;
    }
  });

  // Offline Audio Cache records
  const [offlineRecords, setOfflineRecords] = useState<Record<string, OfflineTrackRecord>>(() =>
    getOfflineRecords()
  );
  const offlineKeys = useMemo(() => new Set(Object.keys(offlineRecords)), [offlineRecords]);
  const [downloadProgress, setDownloadProgress] = useState<Record<string, number>>({});

  // Toast feedback
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 3000);
  }, []);

  // Single authoritative HTML5 Audio Player
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const objectUrlRef = useRef<string | null>(null);
  const playRequestIdRef = useRef<number>(0);
  const pendingSeekFractionRef = useRef<number | null>(null);
  const shatibiyyahAutoAdvanceRef = useRef<(() => void) | null>(null);
  const [currentTrack, setCurrentTrack] = useState<AudioTrack | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(settings.defaultPlaybackRate || 1);

  useEffect(() => {
    setPlaybackRate(settings.defaultPlaybackRate);
    if (audioRef.current) {
      audioRef.current.playbackRate = settings.defaultPlaybackRate;
    }
  }, [settings.defaultPlaybackRate]);

  const playTrack = useCallback(
    async (track: AudioTrack, initialSeekFraction?: number) => {
      const audio = audioRef.current;
      if (!audio) return;

      if (currentTrack?.key === track.key && initialSeekFraction === undefined) {
        if (audio.paused) {
          audio.play().catch(() => showToast(t.offlineBanner));
        } else {
          audio.pause();
        }
        return;
      }

      // Same track already loaded, just seek cleanly if requested
      if (currentTrack?.key === track.key && initialSeekFraction !== undefined) {
        const frac = Math.max(0, Math.min(0.999, initialSeekFraction));
        if (audio.duration && Number.isFinite(audio.duration) && audio.duration > 0) {
          audio.currentTime = Math.max(0, Math.min(audio.duration - 0.5, frac * audio.duration));
          setCurrentTime(audio.currentTime);
        } else {
          pendingSeekFractionRef.current = frac;
        }
        if (audio.paused) {
          audio.play().catch(() => {});
        }
        return;
      }

      const reqId = ++playRequestIdRef.current;
      pendingSeekFractionRef.current =
        initialSeekFraction !== undefined ? Math.max(0, Math.min(0.999, initialSeekFraction)) : null;

      setCurrentTrack(track);
      setIsBuffering(true);
      setCurrentTime(0);
      setDuration(0);

      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
      }

      try {
        const src = await getPlayableAudioSrc(track.key, track.url);
        // Guard against race if user tapped another track while resolving
        if (reqId !== playRequestIdRef.current) {
          if (src.startsWith('blob:')) URL.revokeObjectURL(src);
          return;
        }
        if (src.startsWith('blob:')) {
          objectUrlRef.current = src;
        }
        audio.src = src;
        audio.playbackRate = playbackRate;
        audio.load();
        await audio.play();
      } catch {
        if (reqId !== playRequestIdRef.current) return;
        setIsBuffering(false);
        setIsPlaying(false);
        showToast(
          settings.language === 'ar'
            ? 'تعذر تشغيل التلاوة الآن، تحقق من الإنترنت أو جرّب قارئاً آخر'
            : settings.language === 'ha'
            ? 'Ba a iya kunna sautin yanzu ba, duba intanet ko gwada wani makaranci'
            : 'Unable to play audio right now. Check connection or try another reciter.'
        );
      }
    },
    [currentTrack?.key, playbackRate, showToast, t.offlineBanner, settings.language]
  );

  const playSurahByNumber = useCallback(
    (surahNum: number) => {
      const s = SURAHS.find((x) => x.number === surahNum) || SURAHS[0];
      const track: AudioTrack = {
        key: `${selectedRiwayah.id}:${selectedReciter.id}:${String(s.number).padStart(3, '0')}`,
        type: 'quran',
        titleAr: s.name,
        subtitleAr: `${selectedReciter.nameAr} · ${selectedRiwayah.rawiAr}`,
        url: buildSurahAudioUrl(selectedReciter.server, s.number),
        surahNumber: s.number,
        riwayahId: selectedRiwayah.id,
        reciterId: selectedReciter.id,
      };
      void playTrack(track);
    },
    [playTrack, selectedReciter, selectedRiwayah]
  );

  const handleDownloadTrack = useCallback(
    async (track: AudioTrack) => {
      if (offlineKeys.has(track.key) || downloadProgress[track.key] !== undefined) return;
      setDownloadProgress((prev) => ({ ...prev, [track.key]: 1 }));
      try {
        const saved = await downloadTrackOffline(
          {
            key: track.key,
            type: track.type,
            url: track.url,
            titleAr: track.titleAr,
            subtitleAr: track.subtitleAr,
          },
          (pct) => setDownloadProgress((prev) => ({ ...prev, [track.key]: pct }))
        );
        setOfflineRecords((prev) => ({ ...prev, [saved.key]: saved }));
        showToast(`Offline ✓ ${track.titleAr}`);
      } catch {
        showToast(`تعذر تحميل ${track.titleAr}`);
      } finally {
        setDownloadProgress((prev) => {
          const next = { ...prev };
          delete next[track.key];
          return next;
        });
      }
    },
    [offlineKeys, downloadProgress, showToast]
  );

  const handleDownloadSurah = useCallback(
    (surahNum: number) => {
      const s = SURAHS.find((x) => x.number === surahNum) || SURAHS[0];
      void handleDownloadTrack({
        key: `${selectedRiwayah.id}:${selectedReciter.id}:${String(s.number).padStart(3, '0')}`,
        type: 'quran',
        titleAr: s.name,
        subtitleAr: `${selectedReciter.nameAr} · ${selectedRiwayah.rawiAr}`,
        url: buildSurahAudioUrl(selectedReciter.server, s.number),
        surahNumber: s.number,
        riwayahId: selectedRiwayah.id,
        reciterId: selectedReciter.id,
      });
    },
    [handleDownloadTrack, selectedReciter, selectedRiwayah]
  );

  const handleBatchDownload = useCallback(
    async (tracks: AudioTrack[]) => {
      if (tracks.length === 0) {
        showToast('✓ All selected surahs are already saved offline');
        return;
      }
      const concurrency = settings.fastParallelDownloads ? 6 : 2;
      showToast(`⚡ Turbo Download: ${tracks.length} surahs (${concurrency}x)...`);
      const queue = [...tracks];
      const workers = Array.from({ length: concurrency }, async () => {
        while (queue.length > 0) {
          const item = queue.shift();
          if (item) await handleDownloadTrack(item);
        }
      });
      await Promise.all(workers);
      showToast('✓ Offline download complete');
    },
    [handleDownloadTrack, settings.fastParallelDownloads, showToast]
  );

  // Lightweight 30-second Azan check while app is open
  const lastFiredAdhanRef = useRef<string | null>(null);
  useEffect(() => {
    const checkPrayerTime = () => {
      const now = new Date();
      const nowMin = now.getHours() * 60 + now.getMinutes();
      const dateKey = now.toISOString().slice(0, 10);
      const times = computePrayerTimes(
        now,
        city.lat,
        city.lng,
        city.tzOffsetHours,
        settings.prayerMethod,
        settings.prayerOffsets
      );
      for (const p of times) {
        if (p.id === 'sunrise') continue;
        const enabled = settings.enabledAdhans?.[p.id] ?? true;
        if (!enabled) continue;
        const fireKey = `${dateKey}:${p.id}`;
        if (p.minutes === nowMin && lastFiredAdhanRef.current !== fireKey) {
          lastFiredAdhanRef.current = fireKey;
          const chosen =
            ADHAN_LIST.find((a) => a.id === settings.selectedAdhanId) || ADHAN_LIST[0];
          showToast(`🕌 ${p.nameAr} — ${chosen.nameAr}`);
          void playTrack({
            key: `adhan:${chosen.id}`,
            type: 'adhan',
            titleAr: `${chosen.nameAr} — ${p.nameAr}`,
            subtitleAr: chosen.muadhinAr,
            url: chosen.url,
          });
          break;
        }
      }
    };
    const timer = window.setInterval(checkPrayerTime, 30000);
    return () => window.clearInterval(timer);
  }, [city, settings.prayerMethod, settings.prayerOffsets, settings.enabledAdhans, settings.selectedAdhanId, playTrack, showToast]);

  const handleUpdateProgress = useCallback((surahNumber: number, page: number, ayahNumber: number) => {
    setProgress((prev) => {
      if (prev.surahNumber === surahNumber && prev.page === page && prev.ayahNumber === ayahNumber) {
        return prev;
      }
      const changed = prev.surahNumber !== surahNumber || prev.ayahNumber !== ayahNumber;
      const next: ReadingProgress = {
        surahNumber,
        page,
        ayahNumber,
        totalVersesRead: prev.totalVersesRead + (changed ? 1 : 0),
        previousReadingVerses: changed ? prev.totalVersesRead : prev.previousReadingVerses,
        updatedAt: Date.now(),
      };
      try {
        localStorage.setItem('alquran_progress_v1', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const handleToggleBookmark = useCallback(
    (surahNumber: number, page: number, ayahNumber: number) => {
      const id = `${surahNumber}:${ayahNumber}`;
      setBookmarks((prev) => {
        const exists = prev.some((b) => b.id === id);
        const next = exists
          ? prev.filter((b) => b.id !== id)
          : [{ id, surahNumber, page, ayahNumber, createdAt: Date.now() }, ...prev];
        try {
          localStorage.setItem('alquran_bookmarks_v1', JSON.stringify(next));
        } catch {
          // ignore
        }
        showToast(
          exists
            ? settings.language === 'ha'
              ? 'An cire alamar tsaya'
              : settings.language === 'ar'
              ? 'تمت إزالة العلامة'
              : 'Bookmark removed'
            : settings.language === 'ha'
            ? `✓ An ajiye alama: Shafi ${page} · Aya ${ayahNumber}`
            : settings.language === 'ar'
            ? `✓ تم حفظ العلامة: صفحة ${page} · آية ${ayahNumber}`
            : `✓ Bookmarked: Page ${page} · Ayah ${ayahNumber}`
        );
        return next;
      });
      handleUpdateProgress(surahNumber, page, ayahNumber);
    },
    [handleUpdateProgress, settings.language, showToast]
  );

  const handleOpenBookmark = useCallback((surahNumber: number, page: number) => {
    setActiveSurah(surahNumber);
    setActivePage(page);
    setView('reader');
  }, []);

  const handleSelectCity = (c: CityLocation) => {
    setCity(c);
    setShowCityModal(false);
    try {
      localStorage.setItem('alquran_city_v1', JSON.stringify(c));
    } catch {
      // ignore
    }
    showToast(`${c.nameAr}`);
  };

  const handleDetectGPS = () => {
    if (!navigator.geolocation) {
      showToast('GPS not supported on this browser');
      return;
    }
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const tzOffsetHours = Math.round(-new Date().getTimezoneOffset() / 60);
        const gpsCity: CityLocation = {
          nameAr: `GPS (${pos.coords.latitude.toFixed(2)}, ${pos.coords.longitude.toFixed(2)})`,
          nameEn: 'Current GPS Location',
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          tzOffsetHours,
        };
        handleSelectCity(gpsCity);
        setGpsLoading(false);
      },
      () => {
        setGpsLoading(false);
        showToast('Could not detect GPS. Please select a city.');
      },
      { timeout: 10000 }
    );
  };

  const handleClearTextCache = () => {
    const toRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('alquran_text_v1_')) toRemove.push(k);
    }
    toRemove.forEach((k) => localStorage.removeItem(k));
    showToast(`✓ Cleared ${toRemove.length} cached surahs`);
  };

  const handleResetSettings = () => {
    setSettings(DEFAULT_SETTINGS);
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(DEFAULT_SETTINGS));
    } catch {
      // ignore
    }
    showToast('✓ Settings reset to defaults');
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [view]);

  const lastSurahNameAr = useMemo(
    () => SURAHS.find((s) => s.number === progress.surahNumber)?.name || SURAHS[0].name,
    [progress.surahNumber]
  );

  const currentSurahDownloadKey = `${selectedRiwayah.id}:${selectedReciter.id}:${String(activeSurah).padStart(3, '0')}`;

  return (
    <div dir={t.dir} className="min-h-dvh">
      <audio
        ref={audioRef}
        preload="none"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onWaiting={() => setIsBuffering(true)}
        onCanPlay={() => setIsBuffering(false)}
        onPlaying={() => setIsBuffering(false)}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => {
          const el = e.currentTarget;
          const dur = el.duration || 0;
          setDuration(dur);
          el.playbackRate = playbackRate;
          if (pendingSeekFractionRef.current !== null && dur > 0) {
            const target = Math.max(0, Math.min(dur - 0.5, pendingSeekFractionRef.current * dur));
            pendingSeekFractionRef.current = null;
            el.currentTime = target;
            setCurrentTime(target);
          }
        }}
        onEnded={() => {
          setIsPlaying(false);
          if (!settings.autoPlayNext) return;
          if (
            currentTrack?.type === 'quran' &&
            currentTrack.surahNumber &&
            currentTrack.surahNumber < 114
          ) {
            playSurahByNumber(currentTrack.surahNumber + 1);
          } else if (currentTrack?.type === 'shatibiyyah') {
            shatibiyyahAutoAdvanceRef.current?.();
          }
        }}
        onError={() => {
          setIsBuffering(false);
          setIsPlaying(false);
        }}
      />

      {showSplash && <SplashScreen onFinish={() => setShowSplash(false)} />}

      {!isOnline && (
        <div className="fixed top-3 left-1/2 -translate-x-1/2 z-[90] flex items-center gap-2 rounded-full bg-amber-600 px-4 py-1.5 text-xs font-bold text-white shadow-lg">
          <WifiOff className="h-3.5 w-3.5" />
          <span>{t.offlineBanner}</span>
        </div>
      )}

      {toast && (
        <div className="fixed top-14 left-1/2 -translate-x-1/2 z-[95] rounded-full bg-[#004d14] text-white px-5 py-2.5 text-xs sm:text-sm font-bold shadow-xl max-w-[90vw] text-center">
          {toast}
        </div>
      )}

      {view === 'home' && (
        <HomeView
          onNavigate={setView}
          city={city}
          onSelectCityClick={() => setShowCityModal(true)}
          progress={progress}
          bookmarks={bookmarks}
          onOpenBookmark={handleOpenBookmark}
          offlineCount={offlineKeys.size}
          lastSurahNameAr={lastSurahNameAr}
          settings={settings}
          t={t}
        />
      )}

      {view === 'surahs' && (
        <SurahListView
          onBack={() => setView('home')}
          onOpenSettings={() => setView('settings')}
          onSelectSurah={(num, page) => {
            setActiveSurah(num);
            setActivePage(page ?? null);
            setView('reader');
          }}
          onQuickPlaySurah={(num) => playSurahByNumber(num)}
          t={t}
        />
      )}

      {view === 'reader' && (
        <QuranReaderView
          surahNumber={activeSurah}
          initialPage={activePage}
          onChangeSurah={(num, targetPage) => {
            setActiveSurah(num);
            setActivePage(targetPage ?? null);
          }}
          onBack={() => setView('surahs')}
          riwayat={RIWAYAT}
          selectedRiwayah={selectedRiwayah}
          onSelectRiwayah={(r) => setSelectedRiwayahId(r.id)}
          selectedReciter={selectedReciter}
          onSelectReciter={(rec) => setSelectedReciterId(rec.id)}
          onPlaySurah={playSurahByNumber}
          onDownloadSurah={handleDownloadSurah}
          downloadingPct={downloadProgress[currentSurahDownloadKey] ?? null}
          isDownloaded={offlineKeys.has(currentSurahDownloadKey)}
          offlineKeys={offlineKeys}
          onUpdateProgress={handleUpdateProgress}
          bookmarks={bookmarks}
          onToggleBookmark={handleToggleBookmark}
          onOpenBookmark={handleOpenBookmark}
          settings={settings}
          onUpdateSettings={updateSettings}
          t={t}
        />
      )}

      {view === 'audio' && (
        <AudioHubView
          onBack={() => setView('home')}
          riwayat={RIWAYAT}
          selectedRiwayah={selectedRiwayah}
          onSelectRiwayah={(r) => setSelectedRiwayahId(r.id)}
          selectedReciter={selectedReciter}
          onSelectReciter={(rec) => setSelectedReciterId(rec.id)}
          currentTrack={currentTrack}
          isPlaying={isPlaying}
          onPlayTrack={playTrack}
          offlineKeys={offlineKeys}
          downloadProgress={downloadProgress}
          onDownloadTrack={handleDownloadTrack}
          onBatchDownload={handleBatchDownload}
          t={t}
          language={settings.language}
        />
      )}

      {view === 'shatibiyyah' && (
        <ShatibiyyahView
          onBack={() => setView('home')}
          currentTrack={currentTrack}
          isPlaying={isPlaying}
          currentTime={currentTime}
          duration={duration}
          onPlayTrack={playTrack}
          onSeekToFraction={(frac) => {
            const audio = audioRef.current;
            const safeFrac = Math.max(0, Math.min(0.999, frac));
            if (audio && audio.duration && Number.isFinite(audio.duration) && audio.duration > 0) {
              const target = Math.max(0, Math.min(audio.duration - 0.5, safeFrac * audio.duration));
              audio.currentTime = target;
              setCurrentTime(target);
            } else {
              pendingSeekFractionRef.current = safeFrac;
            }
          }}
          offlineKeys={offlineKeys}
          downloadProgress={downloadProgress}
          onDownloadTrack={handleDownloadTrack}
          defaultAutoTrace={settings.shatibiyyahAutoTrace}
          registerAutoAdvance={(fn) => {
            shatibiyyahAutoAdvanceRef.current = fn;
          }}
          t={t}
        />
      )}

      {view === 'qibla' && (
        <QiblaView
          onBack={() => setView('home')}
          city={city}
          onDetectGPS={handleDetectGPS}
          onOpenCityPicker={() => setShowCityModal(true)}
          gpsLoading={gpsLoading}
          t={t}
          language={settings.language}
        />
      )}

      {view === 'adhkar' && <AdhkarView onBack={() => setView('home')} t={t} />}

      {view === 'prayer' && (
        <PrayerTimesView
          onBack={() => setView('home')}
          city={city}
          onSelectCityClick={() => setShowCityModal(true)}
          onDetectGPS={handleDetectGPS}
          gpsLoading={gpsLoading}
          settings={settings}
          onUpdateSettings={updateSettings}
          currentTrack={currentTrack}
          isPlaying={isPlaying}
          onPlayTrack={playTrack}
          offlineKeys={offlineKeys}
          downloadProgress={downloadProgress}
          onDownloadTrack={handleDownloadTrack}
          t={t}
        />
      )}

      {view === 'downloads' && (
        <DownloadsView
          onBack={() => setView('home')}
          records={Object.values(offlineRecords)}
          onPlayTrack={playTrack}
          onRemoveTrack={async (key) => {
            await removeOfflineTrack(key);
            setOfflineRecords(getOfflineRecords());
            showToast('Deleted from offline storage');
          }}
          onClearAll={async () => {
            await clearAllOfflineTracks();
            setOfflineRecords({});
            showToast('Cleared all offline audio');
          }}
          onGoToAudio={() => setView('audio')}
          t={t}
        />
      )}

      {view === 'settings' && (
        <SettingsView
          onBack={() => setView('home')}
          city={city}
          onOpenCityPicker={() => setShowCityModal(true)}
          onReplaySplash={() => setShowSplash(true)}
          settings={settings}
          onUpdateSettings={updateSettings}
          onResetSettings={handleResetSettings}
          onClearTextCache={handleClearTextCache}
          onOpenDownloads={() => setView('downloads')}
          t={t}
        />
      )}

      <MiniAudioPlayer
        track={currentTrack}
        isPlaying={isPlaying}
        isBuffering={isBuffering}
        currentTime={currentTime}
        duration={duration}
        playbackRate={playbackRate}
        onTogglePlay={() => {
          const audio = audioRef.current;
          if (!audio) return;
          if (audio.paused) audio.play().catch(() => {});
          else audio.pause();
        }}
        onSeek={(time) => {
          if (audioRef.current) audioRef.current.currentTime = time;
        }}
        onPrev={() => {
          if (currentTrack?.type === 'quran' && currentTrack.surahNumber && currentTrack.surahNumber > 1) {
            playSurahByNumber(currentTrack.surahNumber - 1);
          }
        }}
        onNext={() => {
          if (currentTrack?.type === 'quran' && currentTrack.surahNumber && currentTrack.surahNumber < 114) {
            playSurahByNumber(currentTrack.surahNumber + 1);
          }
        }}
        onCycleSpeed={() => {
          const speeds = [0.75, 1, 1.25, 1.5];
          const next = speeds[(speeds.indexOf(playbackRate) + 1) % speeds.length];
          setPlaybackRate(next);
          if (audioRef.current) audioRef.current.playbackRate = next;
        }}
        onClose={() => {
          pendingSeekFractionRef.current = null;
          playRequestIdRef.current++;
          if (objectUrlRef.current) {
            URL.revokeObjectURL(objectUrlRef.current);
            objectUrlRef.current = null;
          }
          audioRef.current?.pause();
          setCurrentTrack(null);
          setIsPlaying(false);
        }}
        isOfflineTrack={currentTrack ? offlineKeys.has(currentTrack.key) : false}
        t={t}
      />

      <BottomNav activeView={view} onNavigate={setView} t={t} />

      {showCityModal && (
        <div className="fixed inset-0 z-[85] flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-sm p-0 sm:p-4">
          <div className="w-full max-w-md rounded-t-[28px] sm:rounded-[28px] bg-white p-5 shadow-2xl max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="text-lg font-extrabold text-[#004d14]">{t.cityLabel}</h3>
              <button
                onClick={() => setShowCityModal(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600"
                aria-label={t.closeLabel}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <button
              onClick={handleDetectGPS}
              disabled={gpsLoading}
              className="mt-3 flex items-center justify-center gap-2 rounded-full bg-[#006B1B] py-3 text-sm font-extrabold text-white shadow hover:bg-[#004d14] transition"
            >
              <Crosshair className="h-4 w-4" />
              <span>{gpsLoading ? t.locating : t.gpsDetect}</span>
            </button>

            <div className="mt-3 overflow-y-auto divide-y divide-gray-100">
              {PRESET_CITIES.map((c) => {
                const active = c.nameEn === city.nameEn;
                return (
                  <button
                    key={c.nameEn}
                    onClick={() => handleSelectCity(c)}
                    className={`w-full flex items-center justify-between px-3 py-3 text-start hover:bg-[#f0fdf4] transition ${
                      active ? 'bg-[#ecfdf2]' : ''
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <MapPin className="h-4 w-4 text-[#006B1B]" />
                      <div>
                        <p className="text-sm font-extrabold text-[#004d14]">{c.nameAr}</p>
                        <p className="text-[11px] font-medium text-slate-500 font-latin">
                          {c.nameEn}
                        </p>
                      </div>
                    </div>
                    {active && <span className="text-xs font-extrabold text-[#006B1B]">✓</span>}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

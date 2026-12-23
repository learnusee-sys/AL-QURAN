import React, { useEffect, useMemo, useState } from 'react';
import { ChevronRight, Compass, Crosshair, MapPin, Navigation, Smartphone } from 'lucide-react';
import { AppLanguage, CityLocation } from '../types';
import { Translations } from '../i18n';
import {
  calculateDistanceToKaabaKm,
  calculateQiblaBearing,
  getCardinalDirection,
} from '../utils/qibla';

interface QiblaViewProps {
  onBack: () => void;
  city: CityLocation;
  onDetectGPS: () => void;
  onOpenCityPicker: () => void;
  gpsLoading: boolean;
  t: Translations;
  language: AppLanguage;
}

export const QiblaView: React.FC<QiblaViewProps> = ({
  onBack,
  city,
  onDetectGPS,
  onOpenCityPicker,
  gpsLoading,
  t,
  language,
}) => {
  const [deviceHeading, setDeviceHeading] = useState<number>(0);
  const [sensorActive, setSensorActive] = useState(false);
  const [sensorMsg, setSensorMsg] = useState<string | null>(null);

  const qiblaBearing = useMemo(
    () => calculateQiblaBearing(city.lat, city.lng),
    [city.lat, city.lng]
  );
  const distanceKm = useMemo(
    () => calculateDistanceToKaabaKm(city.lat, city.lng),
    [city.lat, city.lng]
  );

  // Relative angle pointing needle to Kaaba
  const relativeAngle = (qiblaBearing - deviceHeading + 360) % 360;
  const deviation = Math.min(relativeAngle, 360 - relativeAngle);
  const isAligned = deviation <= 6;

  const enableCompassSensor = async () => {
    setSensorMsg(null);
    const DOE = window.DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };
    if (!DOE) {
      setSensorMsg(t.compassUnsupported);
      return;
    }
    try {
      if (typeof DOE.requestPermission === 'function') {
        const res = await DOE.requestPermission();
        if (res !== 'granted') {
          setSensorMsg(t.compassDenied);
          return;
        }
      }
      setSensorActive(true);
    } catch {
      setSensorMsg(t.compassError);
    }
  };

  useEffect(() => {
    if (!sensorActive) return;
    const handler = (event: DeviceOrientationEvent) => {
      const ev = event as DeviceOrientationEvent & { webkitCompassHeading?: number };
      if (typeof ev.webkitCompassHeading === 'number') {
        setDeviceHeading(ev.webkitCompassHeading);
      } else if (typeof event.alpha === 'number') {
        setDeviceHeading((360 - event.alpha) % 360);
      }
    };
    window.addEventListener('deviceorientation', handler, true);
    return () => window.removeEventListener('deviceorientation', handler, true);
  }, [sensorActive]);

  return (
    <div className="min-h-dvh app-mint-canvas pb-28">
      <header className="surah-header-canvas pt-safe px-4 sm:px-6 pb-4 shadow-sm">
        <div className="mx-auto max-w-3xl flex items-center justify-between py-2">
          <button
            onClick={onBack}
            className="flex h-10 w-10 items-center justify-center rounded-full text-[#004d14] hover:bg-white/40 transition"
            aria-label={t.backLabel}
          >
            <ChevronRight className={`h-6 w-6 ${t.dir === 'ltr' ? 'rotate-180' : ''}`} strokeWidth={2.6} />
          </button>
          <div className="text-center">
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#004d14]">
              {t.qiblaPageTitle}
            </h1>
            <p className="text-xs font-bold text-[#006B1B]">
              {t.qiblaPageSub}
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/50 text-[#006B1B]">
            <Compass className="h-5 w-5" />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 sm:px-6 pt-5 space-y-4">
        {/* Location Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-[22px] bg-white/90 p-3.5 shadow-sm border border-white">
          <button
            onClick={onOpenCityPicker}
            className="inline-flex items-center gap-2 text-sm font-extrabold text-[#004d14] hover:text-[#006B1B]"
          >
            <MapPin className="h-5 w-5 text-[#006B1B]" />
            <span>{language === 'ar' ? city.nameAr : city.nameEn}</span>
          </button>
          <button
            onClick={onDetectGPS}
            disabled={gpsLoading}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#006B1B] px-4 py-2 text-xs font-bold text-white shadow hover:bg-[#004d14] transition disabled:opacity-60"
          >
            <Crosshair className="h-4 w-4" />
            <span>{gpsLoading ? t.locating : t.gpsDetect}</span>
          </button>
        </div>

        {/* Interactive Compass Dial */}
        <div className="rounded-[32px] bg-white/92 p-6 sm:p-8 shadow-[0_14px_38px_rgba(0,77,20,0.12)] border border-white flex flex-col items-center">
          <div
            className={`mb-4 rounded-full px-5 py-1.5 text-sm font-extrabold transition ${
              isAligned
                ? 'bg-[#006B1B] text-white shadow-md'
                : 'bg-[#ecfdf2] text-[#006B1B]'
            }`}
          >
            {isAligned
              ? t.alignedQibla
              : t.turnDegLabel.replace('{deg}', String(Math.round(deviation)))}
          </div>

          <div className="relative flex h-64 w-64 sm:h-80 sm:w-80 items-center justify-center">
            {/* Outer Dial Rotating Opposite to Device Heading */}
            <div
              className="absolute inset-0 rounded-full border-4 border-[#006B1B]/25 bg-gradient-to-b from-[#f0fdf4] to-[#dcfce7] shadow-inner transition-transform duration-150 ease-out"
              style={{ transform: `rotate(${-deviceHeading}deg)` }}
            >
              <span className="absolute top-3 left-1/2 -translate-x-1/2 font-latin text-base font-extrabold text-[#004d14]">
                N
              </span>
              <span className="absolute bottom-3 left-1/2 -translate-x-1/2 font-latin text-sm font-bold text-[#006B1B]/70">
                S
              </span>
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 font-latin text-sm font-bold text-[#006B1B]/70">
                E
              </span>
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-latin text-sm font-bold text-[#006B1B]/70">
                W
              </span>
            </div>

            {/* Subtle tick ring */}
            <div className="pointer-events-none absolute inset-5 rounded-full border border-dashed border-[#006B1B]/30" />

            {/* Qibla Direction Needle */}
            <div
              className="absolute inset-0 flex items-center justify-center transition-transform duration-200 ease-out"
              style={{ transform: `rotate(${relativeAngle}deg)` }}
            >
              <div className="flex flex-col items-center -translate-y-16 sm:-translate-y-20">
                {/* Kaaba Icon at Tip */}
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl shadow-lg border-2 ${
                    isAligned
                      ? 'bg-[#006B1B] border-white text-white scale-110'
                      : 'bg-[#111827] border-amber-400 text-amber-300'
                  } transition-all`}
                >
                  <span className="text-xs font-extrabold">🕋</span>
                </div>
                <div
                  className={`mt-1 w-1.5 h-12 sm:h-16 rounded-full ${
                    isAligned ? 'bg-[#006B1B]' : 'bg-[#006B1B]/80'
                  }`}
                />
              </div>
            </div>

            {/* Center hub */}
            <div className="relative z-10 flex h-14 w-14 items-center justify-center rounded-full hero-emerald-card text-white shadow-lg ring-4 ring-white">
              <Navigation className="h-6 w-6" />
            </div>
          </div>

          {/* Numeric Qibla Bearing & Distance */}
          <div className="mt-6 grid grid-cols-3 gap-3 w-full max-w-md text-center">
            <div className="rounded-2xl bg-[#f0fdf4] p-3">
              <p className="text-[11px] font-bold text-[#006B1B]">{t.qiblaAngleLabel}</p>
              <p className="mt-0.5 font-latin tabular-nums text-lg font-extrabold text-[#004d14]">
                {qiblaBearing}°
              </p>
            </div>
            <div className="rounded-2xl bg-[#f0fdf4] p-3">
              <p className="text-[11px] font-bold text-[#006B1B]">{t.directionLabel}</p>
              <p className="mt-0.5 text-sm sm:text-base font-extrabold text-[#004d14]">
                {getCardinalDirection(qiblaBearing, language)}
              </p>
            </div>
            <div className="rounded-2xl bg-[#f0fdf4] p-3">
              <p className="text-[11px] font-bold text-[#006B1B]">{t.distanceLabel}</p>
              <p className="mt-0.5 font-latin tabular-nums text-lg font-extrabold text-[#004d14]">
                {distanceKm} <span className="text-xs">km</span>
              </p>
            </div>
          </div>

          {/* Sensor Activation & Manual Fallback */}
          <div className="mt-5 w-full max-w-md space-y-3">
            {!sensorActive && (
              <button
                onClick={enableCompassSensor}
                className="w-full flex items-center justify-center gap-2 rounded-full btn-emerald-primary py-3 text-sm font-extrabold text-white shadow hover:brightness-105 transition"
              >
                <Smartphone className="h-4 w-4" />
                <span>{t.enableCompassBtn}</span>
              </button>
            )}

            {sensorMsg && (
              <p className="text-center text-xs font-semibold text-amber-800 bg-amber-50 rounded-xl px-3 py-2">
                {sensorMsg}
              </p>
            )}

            <div className="rounded-2xl bg-[#f4fdf7] px-4 py-3 border border-emerald-100">
              <div className="flex items-center justify-between text-xs font-bold text-[#004d14] mb-1.5">
                <span>{t.manualCalibrateLabel}</span>
                <span className="font-latin tabular-nums text-[#006B1B]">
                  {Math.round(deviceHeading)}°
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={359}
                value={Math.round(deviceHeading)}
                onChange={(e) => {
                  setSensorActive(false);
                  setDeviceHeading(Number(e.target.value));
                }}
                className="w-full accent-[#006B1B]"
                aria-label={t.manualCalibrateLabel}
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

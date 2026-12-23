import React from 'react';
import { Loader2, Pause, Play, SkipBack, SkipForward, X } from 'lucide-react';
import { AudioTrack } from '../types';
import { Translations } from '../i18n';

interface MiniAudioPlayerProps {
  track: AudioTrack | null;
  isPlaying: boolean;
  isBuffering: boolean;
  currentTime: number;
  duration: number;
  playbackRate: number;
  onTogglePlay: () => void;
  onSeek: (time: number) => void;
  onPrev: () => void;
  onNext: () => void;
  onCycleSpeed: () => void;
  onClose: () => void;
  isOfflineTrack: boolean;
  t: Translations;
}

const formatTime = (sec: number) => {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
};

export const MiniAudioPlayer: React.FC<MiniAudioPlayerProps> = ({
  track,
  isPlaying,
  isBuffering,
  currentTime,
  duration,
  playbackRate,
  onTogglePlay,
  onSeek,
  onPrev,
  onNext,
  onCycleSpeed,
  onClose,
  isOfflineTrack,
  t,
}) => {
  if (!track) return null;

  return (
    <div className="fixed bottom-[68px] left-0 right-0 z-40 px-3 pb-2 pointer-events-none">
      <div className="pointer-events-auto mx-auto max-w-4xl rounded-2xl hero-emerald-card text-white shadow-[0_12px_32px_rgba(0,65,18,0.35)] px-3.5 py-2.5 border border-white/20">
        {/* Progress bar */}
        <div className="flex items-center gap-2 mb-1.5" dir="ltr">
          <span className="font-latin text-[10px] font-bold tabular-nums text-emerald-100 w-9 text-right">
            {formatTime(currentTime)}
          </span>
          <input
            type="range"
            min={0}
            max={Math.max(1, duration)}
            value={Math.min(currentTime, Math.max(1, duration))}
            onChange={(e) => onSeek(Number(e.target.value))}
            className="flex-1 h-1.5 accent-white bg-white/30 rounded-full cursor-pointer"
            aria-label="شريط التقديم"
          />
          <span className="font-latin text-[10px] font-bold tabular-nums text-emerald-100 w-9">
            {formatTime(duration)}
          </span>
        </div>

        {/* Info + controls */}
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0 flex-1">
            <p className="text-xs sm:text-sm font-extrabold leading-tight truncate">
              {track.titleAr}
              {isOfflineTrack && (
                <span className="ms-1.5 text-[10px] font-bold text-emerald-200">
                  ({t.offlineBadge})
                </span>
              )}
            </p>
            <p className="text-[11px] font-medium text-emerald-100 truncate">
              {track.subtitleAr}
            </p>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={onCycleSpeed}
              className="rounded-full bg-white/15 px-2 py-1 text-[10px] font-extrabold font-latin hover:bg-white/25 transition"
              title="سرعة القراءة"
            >
              {playbackRate}x
            </button>
            <button
              onClick={onNext}
              className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-white/15 transition"
              aria-label="التالي"
            >
              <SkipForward className="h-4 w-4" />
            </button>
            <button
              onClick={onTogglePlay}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#006B1B] shadow hover:scale-105 transition"
              aria-label={isPlaying ? t.pauseLabel : t.playLabel}
            >
              {isBuffering ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : isPlaying ? (
                <Pause className="h-4 w-4 fill-current" />
              ) : (
                <Play className="h-4 w-4 fill-current" />
              )}
            </button>
            <button
              onClick={onPrev}
              className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-white/15 transition"
              aria-label={t.prevSurah}
            >
              <SkipBack className="h-4 w-4" />
            </button>
            <button
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-white/15 transition"
              aria-label={t.closeLabel}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { ChevronRight, Download, Play, Trash2, HardDrive } from 'lucide-react';
import { AudioTrack, OfflineTrackRecord } from '../types';
import { Translations } from '../i18n';
import { formatBytes } from '../utils/offlineAudio';

interface DownloadsViewProps {
  onBack: () => void;
  records: OfflineTrackRecord[];
  onPlayTrack: (track: AudioTrack) => void;
  onRemoveTrack: (key: string) => void;
  onClearAll: () => void;
  onGoToAudio: () => void;
  t: Translations;
}

export const DownloadsView: React.FC<DownloadsViewProps> = ({
  onBack,
  records,
  onPlayTrack,
  onRemoveTrack,
  onClearAll,
  onGoToAudio,
  t,
}) => {
  const totalBytes = records.reduce((s, r) => s + (r.sizeBytes || 0), 0);

  return (
    <div className="min-h-dvh app-mint-canvas pb-28">
      <header className="surah-header-canvas pt-safe px-4 sm:px-6 pb-4 shadow-sm">
        <div className="mx-auto max-w-4xl flex items-center justify-between py-2">
          <button
            onClick={onBack}
            className="flex h-10 w-10 items-center justify-center rounded-full text-[#004d14] hover:bg-white/40 transition"
            aria-label={t.backLabel}
          >
            <ChevronRight className={`h-6 w-6 ${t.dir === 'ltr' ? 'rotate-180' : ''}`} strokeWidth={2.6} />
          </button>
          <div className="text-center">
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#004d14]">
              {t.downloadsPageTitle}
            </h1>
            <p className="text-xs font-bold text-[#006B1B]">
              {t.downloadsPageSub}
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/50 text-[#006B1B]">
            <Download className="h-5 w-5" />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 sm:px-6 pt-5 space-y-4">
        <div className="rounded-[24px] bg-white/92 p-4 shadow-sm border border-white flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#dcfce7] text-[#006B1B]">
              <HardDrive className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-extrabold text-[#004d14]">
                {records.length} {t.savedFilesSummary}
              </p>
              <p className="text-xs font-bold text-[#006B1B] font-latin tabular-nums">
                {t.storageUsedLabel}: {formatBytes(totalBytes)}
              </p>
            </div>
          </div>

          {records.length > 0 && (
            <button
              onClick={onClearAll}
              className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-4 py-2 text-xs font-bold text-red-700 hover:bg-red-100 transition"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>{t.deleteAllLabel}</span>
            </button>
          )}
        </div>

        {records.length === 0 ? (
          <div className="rounded-[28px] bg-white/92 p-10 text-center shadow-sm border border-white">
            <Download className="mx-auto h-12 w-12 text-[#006B1B]/45" />
            <h2 className="mt-3 text-lg font-extrabold text-[#004d14]">
              {t.noDownloadsTitle}
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              {t.noDownloadsDesc}
            </p>
            <button
              onClick={onGoToAudio}
              className="mt-5 rounded-full bg-[#006B1B] px-6 py-3 text-sm font-extrabold text-white shadow hover:bg-[#004d14] transition"
            >
              {t.goToAudioLabel}
            </button>
          </div>
        ) : (
          <div className="rounded-[26px] bg-white shadow-sm overflow-hidden divide-y divide-gray-100">
            {records
              .slice()
              .sort((a, b) => b.downloadedAt - a.downloadedAt)
              .map((rec) => (
                <div key={rec.key} className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5">
                  <div className="min-w-0">
                    <p className="text-base font-extrabold text-[#004d14] truncate">
                      {rec.titleAr}
                    </p>
                    <p className="text-xs font-semibold text-slate-500 truncate">
                      {rec.subtitleAr} ·{' '}
                      <span className="font-latin">{formatBytes(rec.sizeBytes)}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() =>
                        onPlayTrack({
                          key: rec.key,
                          type: rec.type,
                          titleAr: rec.titleAr,
                          subtitleAr: rec.subtitleAr,
                          url: rec.url,
                        })
                      }
                      className="flex h-10 w-10 items-center justify-center rounded-full bg-[#006B1B] text-white hover:bg-[#004d14] transition"
                      aria-label="تشغيل أوفلاين"
                    >
                      <Play className="h-4 w-4 fill-current" />
                    </button>
                    <button
                      onClick={() => onRemoveTrack(rec.key)}
                      className="flex h-10 w-10 items-center justify-center rounded-full bg-red-50 text-red-600 hover:bg-red-100 transition"
                      aria-label="حذف"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
          </div>
        )}
      </main>
    </div>
  );
};

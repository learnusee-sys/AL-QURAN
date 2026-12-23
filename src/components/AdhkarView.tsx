import React, { useState } from 'react';
import { Check, ChevronRight, RotateCcw } from 'lucide-react';
import { ADHKAR_CATEGORIES, ADHKAR_LIST } from '../data/adhkar';
import { Translations } from '../i18n';

interface AdhkarViewProps {
  onBack: () => void;
  t: Translations;
}

export const AdhkarView: React.FC<AdhkarViewProps> = ({ onBack, t }) => {
  const [category, setCategory] = useState<(typeof ADHKAR_CATEGORIES)[number]['id']>('morning');
  const [counts, setCounts] = useState<Record<number, number>>({});

  const items = ADHKAR_LIST.filter((d) => d.category === category);

  const increment = (id: number, target: number) => {
    setCounts((prev) => {
      const cur = prev[id] || 0;
      if (cur >= target) return prev;
      return { ...prev, [id]: cur + 1 };
    });
  };

  return (
    <div className="min-h-dvh app-mint-canvas pb-28">
      <header className="surah-header-canvas pt-safe px-4 sm:px-6 pb-4 shadow-sm">
        <div className="mx-auto max-w-4xl">
          <div className="flex items-center justify-between py-2">
            <button
              onClick={onBack}
              className="flex h-10 w-10 items-center justify-center rounded-full text-[#004d14] hover:bg-white/40 transition"
              aria-label={t.backLabel}
            >
              <ChevronRight className={`h-6 w-6 ${t.dir === 'ltr' ? 'rotate-180' : ''}`} strokeWidth={2.6} />
            </button>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#004d14]">
              {t.adhkarPageTitle}
            </h1>
            <button
              onClick={() => setCounts({})}
              className="flex h-10 w-10 items-center justify-center rounded-full text-[#004d14] hover:bg-white/40 transition"
              title={t.resetCountersTitle}
              aria-label={t.resetCountersTitle}
            >
              <RotateCcw className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-2 flex gap-1.5 overflow-x-auto pb-1">
            {ADHKAR_CATEGORIES.map((cat) => {
              const catLabel =
                cat.id === 'morning'
                  ? t.adhkarCatMorning
                  : cat.id === 'evening'
                  ? t.adhkarCatEvening
                  : cat.id === 'after_prayer'
                  ? t.adhkarCatAfterPrayer
                  : t.adhkarCatQuranic;
              return (
                <button
                  key={cat.id}
                  onClick={() => setCategory(cat.id)}
                  className={`shrink-0 rounded-full px-4 py-2 text-xs sm:text-sm font-extrabold transition whitespace-nowrap ${
                    category === cat.id
                      ? 'bg-white text-[#006B1B] shadow-md'
                      : 'bg-white/40 text-[#004d14] hover:bg-white/65'
                  }`}
                >
                  {catLabel}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 sm:px-6 pt-4 space-y-3.5">
        {items.map((item) => {
          const cur = counts[item.id] || 0;
          const done = cur >= item.count;
          return (
            <div
              key={item.id}
              onClick={() => increment(item.id, item.count)}
              className={`cursor-pointer rounded-[24px] p-5 border transition shadow-sm active:scale-[0.99] ${
                done
                  ? 'bg-[#e3fce9] border-[#006B1B]/40'
                  : 'bg-white/95 border-white hover:bg-white'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <h2 className="text-sm sm:text-base font-extrabold text-[#004d14]">
                  {item.titleAr}
                </h2>
                <span className="text-[11px] font-bold text-[#006B1B]">{item.reference}</span>
              </div>

              <p className="font-quran text-xl sm:text-2xl text-[#0b2a12] leading-[2.2] text-right">
                {item.arabic}
              </p>

              <div className="mt-4 pt-3 border-t border-emerald-100 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500">
                  {done ? t.adhkarDone : t.adhkarTapHint}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-latin text-xs font-extrabold tabular-nums ${
                    done ? 'bg-[#006B1B] text-white' : 'bg-[#dcfce7] text-[#006B1B]'
                  }`}
                >
                  {done && <Check className="h-3.5 w-3.5" />}
                  {cur} / {item.count}
                </span>
              </div>
            </div>
          );
        })}
      </main>
    </div>
  );
};

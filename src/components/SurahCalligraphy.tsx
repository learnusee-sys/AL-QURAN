import React from 'react';
import pathsRaw from '../data/surahSvgPaths.json';

interface GlyphData {
  vb: string;
  d: string;
}

const GLYPHS = pathsRaw as Record<string, GlyphData>;

interface SurahCalligraphyProps {
  surahNumber: number;
  className?: string;
  heightClass?: string;
  showPrefix?: boolean;
  label?: string;
}

/**
 * Renders the EXACT authentic ornate Thuluth Mushaf calligraphy SVG glyphs
 * (سُورَةُ + Surah name) in crisp vector deep emerald matching the design reference.
 */
export const SurahCalligraphy: React.FC<SurahCalligraphyProps> = ({
  surahNumber,
  className = 'text-[#004d14]',
  heightClass = 'h-9 sm:h-11',
  showPrefix = true,
  label,
}) => {
  const prefix = GLYPHS['0'];
  const glyph = GLYPHS[String(surahNumber)];

  if (!glyph || !glyph.d) {
    return <span className={`font-quran font-bold ${className}`}>{label || `سورة ${surahNumber}`}</span>;
  }

  return (
    <span
      dir="rtl"
      className={`inline-flex items-center justify-end gap-1.5 select-none ${className}`}
      role="img"
      aria-label={label || `سورة رقم ${surahNumber}`}
    >
      {showPrefix && prefix?.d && (
        <svg
          viewBox={prefix.vb}
          className={`${heightClass} w-auto shrink-0 fill-current`}
          aria-hidden="true"
        >
          <path d={prefix.d} />
        </svg>
      )}
      <svg
        viewBox={glyph.vb}
        className={`${heightClass} w-auto shrink-0 fill-current`}
        aria-hidden="true"
      >
        <path d={glyph.d} />
      </svg>
    </span>
  );
};

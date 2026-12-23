import React from 'react';
import bismillahData from '../data/bismillahSvgPath.json';

interface BismillahCalligraphyProps {
  className?: string;
  heightClass?: string;
  label?: string;
}

/**
 * Renders the complete authentic classical Thuluth Bismillah
 * (بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ) as a crisp offline vector SVG
 * matching the exact style and color of SurahCalligraphy.
 */
export const BismillahCalligraphy: React.FC<BismillahCalligraphyProps> = ({
  className = 'text-[#006B1B]',
  heightClass = 'h-7 sm:h-9',
  label = 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
}) => {
  return (
    <span
      dir="rtl"
      className={`inline-flex items-center justify-center select-none ${className}`}
      role="img"
      aria-label={label}
    >
      <svg
        viewBox={bismillahData.vb}
        className={`${heightClass} w-auto max-w-full fill-current`}
        aria-hidden="true"
      >
        <path d={bismillahData.d} />
      </svg>
    </span>
  );
};

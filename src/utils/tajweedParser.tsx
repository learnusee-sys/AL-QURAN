import React from 'react';

/**
 * Parses authentic api.alquran.cloud `quran-tajweed` markup like:
 * [h:1[ٱ]] or [n[ـٰ]] or [g[نّ]] or [q[قْ]]
 * into clean, league-accurate Dar Al-Ma'rifah color-coded spans
 * while preserving Arabic letter connections and stripping any stray markup.
 */
const CODE_TO_CLASS: Record<string, string> = {
  h: 'tj-ham_wasl',
  s: 'tj-slnt',
  l: 'tj-laam_shamsiyah',
  n: 'tj-madda_normal',
  p: 'tj-madda_permissible',
  m: 'tj-madda_necessary',
  q: 'tj-qlq',
  o: 'tj-madda_obligatory',
  c: 'tj-ikhf_shfw',
  f: 'tj-ikhf',
  w: 'tj-idghm_shfw',
  i: 'tj-iqlb',
  a: 'tj-idgh_ghn',
  u: 'tj-idgh_wo_ghn',
  d: 'tj-idgh_mutajanisayn',
  b: 'tj-idgh_mutaqaribayn',
  g: 'tj-ghn',
};

export function renderTajweedText(raw: string): React.ReactNode {
  const nodes: React.ReactNode[] = [];
  const regex = /\[([a-z])(?::\d+)?\[([^\]]*)\]\]/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  // Clean stray broken bracket prefixes only if unpaired
  const pushPlain = (segment: string) => {
    if (!segment) return;
    const cleaned = segment.replace(/\[[a-z](?::\d+)?\[/g, '').replace(/\]\]/g, '');
    if (cleaned) nodes.push(cleaned);
  };

  while ((match = regex.exec(raw)) !== null) {
    if (match.index > lastIndex) {
      pushPlain(raw.slice(lastIndex, match.index));
    }
    const code = match[1];
    const text = match[2];
    const cls = CODE_TO_CLASS[code];
    if (cls && text) {
      nodes.push(
        <span key={keyIdx++} className={cls}>
          {text}
        </span>
      );
    } else if (text) {
      nodes.push(text);
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < raw.length) {
    pushPlain(raw.slice(lastIndex));
  }

  return nodes;
}

export interface TajweedLegendItem {
  key: string;
  labelAr: string;
  labelEn: string;
  labelHa: string;
  labelFr: string;
  example: string;
  color: string;
  swatchClass: string;
}

/**
 * Organized Dar Al-Ma'rifah (مصحف التجويد) color guide with calm, print-grade harmony.
 */
export const TAJWEED_LEGEND: TajweedLegendItem[] = [
  {
    key: 'ghunnah',
    labelAr: 'غنة (حركتان)',
    labelEn: 'Ghunnah (2 beats)',
    labelHa: 'Ghunnah (Harkoki 2)',
    labelFr: 'Ghunnah (2 temps)',
    example: 'إِنَّ / ثُمَّ',
    color: '#15803d',
    swatchClass: 'bg-[#15803d]',
  },
  {
    key: 'ikhfa',
    labelAr: 'إخفاء / إقلاب',
    labelEn: 'Ikhfa & Iqlab',
    labelHa: 'Ikhfa da Iqlab',
    labelFr: 'Ikhfa & Iqlab',
    example: 'مِن قَبْلُ',
    color: '#0369a1',
    swatchClass: 'bg-[#0369a1]',
  },
  {
    key: 'idgham',
    labelAr: 'إدغام',
    labelEn: 'Idgham',
    labelHa: 'Idgham',
    labelFr: 'Idgham',
    example: 'مِن رَّبِّهِم',
    color: '#6d28d9',
    swatchClass: 'bg-[#6d28d9]',
  },
  {
    key: 'qalqalah',
    labelAr: 'قلقلة',
    labelEn: 'Qalqalah',
    labelHa: 'Qalqalah',
    labelFr: 'Qalqalah',
    example: 'قُلْ / أَحَدٌ',
    color: '#0e7490',
    swatchClass: 'bg-[#0e7490]',
  },
  {
    key: 'madd_heavy',
    labelAr: 'مد لازم / واجب',
    labelEn: 'Long Madd (4–6)',
    labelHa: 'Madd mai Tsawo',
    labelFr: 'Madd long (4–6)',
    example: 'ٱلضَّآلِّينَ',
    color: '#b91c1c',
    swatchClass: 'bg-[#b91c1c]',
  },
  {
    key: 'madd_soft',
    labelAr: 'مد طبيعي / جائز',
    labelEn: 'Natural Madd (2)',
    labelHa: 'Madd na Asali',
    labelFr: 'Madd naturel (2)',
    example: 'ٱلْعَٰلَمِينَ',
    color: '#c2410c',
    swatchClass: 'bg-[#c2410c]',
  },
  {
    key: 'silent',
    labelAr: 'همزة وصل / صامت',
    labelEn: 'Silent / Wasl',
    labelHa: 'Harafi mai Shiru',
    labelFr: 'Muet / Wasl',
    example: 'ٱلرَّحِيمِ',
    color: '#9ca3af',
    swatchClass: 'bg-[#9ca3af]',
  },
];

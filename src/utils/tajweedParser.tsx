import React from 'react';

/**
 * Parses authentic api.alquran.cloud `quran-tajweed` markup like:
 * [h:1[ٱ]] or [n[ـٰ]] or [g[نّ]] or [q[قْ]]
 * into color-coded spans preserving EVERY Arabic letter and diacritic exactly.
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

  while ((match = regex.exec(raw)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(raw.slice(lastIndex, match.index));
    }
    const code = match[1];
    const text = match[2];
    const cls = CODE_TO_CLASS[code];
    if (cls && text) {
      nodes.push(
        <span key={keyIdx++} className={cls} style={{ display: 'inline' }}>
          {text}
        </span>
      );
    } else if (text) {
      nodes.push(text);
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < raw.length) {
    nodes.push(raw.slice(lastIndex));
  }

  return nodes;
}

export const TAJWEED_LEGEND = [
  { labelAr: 'غنة', labelEn: 'Ghunnah', color: '#16a34a' },
  { labelAr: 'إخفاء', labelEn: 'Ikhfa', color: '#d97706' },
  { labelAr: 'إدغام', labelEn: 'Idgham', color: '#7c3aed' },
  { labelAr: 'إقلاب', labelEn: 'Iqlab', color: '#0284c7' },
  { labelAr: 'قلقلة', labelEn: 'Qalqalah', color: '#dc2626' },
  { labelAr: 'مد لازم/واجب', labelEn: 'Madd', color: '#b91c1c' },
  { labelAr: 'همزة وصل/صامت', labelEn: 'Silent', color: '#94a3b8' },
];

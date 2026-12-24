import React from 'react';

/**
 * Stack-based parser for authentic api.alquran.cloud `quran-tajweed` markup:
 * Handles both standard `[h:1468[ٱ]]`, `[n[ـٰ]]`, `[g[نّ]]`
 * AND nested tags like `[o[ُوٓ[s[اْ]‌ۚ]` and `[o[[s[و]ٲٓاْ]`.
 * Leaves ZERO `[` or `]` brackets or raw code tokens anywhere.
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
  if (!raw) return null;

  const stack: Array<{ code: string | null; children: React.ReactNode[] }> = [
    { code: null, children: [] },
  ];
  let keyIdx = 0;
  let i = 0;
  let buf = '';

  const flushBuf = () => {
    if (!buf) return;
    stack[stack.length - 1].children.push(buf);
    buf = '';
  };

  while (i < raw.length) {
    const ch = raw[i];
    if (ch === '[') {
      // Match opening Tajweed tag: [x[ or [x:1234[
      const m = /^\[([a-z])(?::\d+)?\[/.exec(raw.slice(i, i + 16));
      if (m) {
        flushBuf();
        stack.push({ code: m[1], children: [] });
        i += m[0].length;
        continue;
      }
      // Stray bracket — skip safely
      i += 1;
      continue;
    }

    if (ch === ']') {
      flushBuf();
      if (stack.length > 1) {
        const frame = stack.pop()!;
        const cls = frame.code ? CODE_TO_CLASS[frame.code] : undefined;
        if (frame.children.length > 0) {
          const node = cls ? (
            <span key={keyIdx++} className={cls}>
              {frame.children}
            </span>
          ) : (
            <React.Fragment key={keyIdx++}>{frame.children}</React.Fragment>
          );
          stack[stack.length - 1].children.push(node);
        }
      }
      i += 1;
      continue;
    }

    buf += ch;
    i += 1;
  }

  flushBuf();

  // Close any unclosed frames gracefully
  while (stack.length > 1) {
    const frame = stack.pop()!;
    const cls = frame.code ? CODE_TO_CLASS[frame.code] : undefined;
    if (frame.children.length > 0) {
      const node = cls ? (
        <span key={keyIdx++} className={cls}>
          {frame.children}
        </span>
      ) : (
        <React.Fragment key={keyIdx++}>{frame.children}</React.Fragment>
      );
      stack[stack.length - 1].children.push(node);
    }
  }

  return stack[0].children;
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
 * Distinct, clear color per Tajweed rule.
 */
export const TAJWEED_LEGEND: TajweedLegendItem[] = [
  {
    key: 'ghunnah',
    labelAr: 'غنة',
    labelEn: 'Ghunnah',
    labelHa: 'Ghunnah',
    labelFr: 'Ghunnah',
    example: 'إِنَّ',
    color: '#16a34a',
    swatchClass: 'bg-[#16a34a]',
  },
  {
    key: 'ikhfa',
    labelAr: 'إخفاء',
    labelEn: 'Ikhfa',
    labelHa: 'Ikhfa',
    labelFr: 'Ikhfa',
    example: 'مِن قَبْلُ',
    color: '#2563eb',
    swatchClass: 'bg-[#2563eb]',
  },
  {
    key: 'iqlab',
    labelAr: 'إقلاب',
    labelEn: 'Iqlab',
    labelHa: 'Iqlab',
    labelFr: 'Iqlab',
    example: 'مِن بَعْدِ',
    color: '#4f46e5',
    swatchClass: 'bg-[#4f46e5]',
  },
  {
    key: 'idgham_ghn',
    labelAr: 'إدغام بغنة',
    labelEn: 'Idgham (Ghunnah)',
    labelHa: 'Idgham da Ghunnah',
    labelFr: 'Idgham (nasal)',
    example: 'مِن يَقُولُ',
    color: '#9333ea',
    swatchClass: 'bg-[#9333ea]',
  },
  {
    key: 'idgham_no_ghn',
    labelAr: 'إدغام بلا غنة',
    labelEn: 'Idgham (no Ghunnah)',
    labelHa: 'Idgham ba Ghunnah',
    labelFr: 'Idgham (sans)',
    example: 'مِن رَّبِّهِم',
    color: '#db2777',
    swatchClass: 'bg-[#db2777]',
  },
  {
    key: 'qalqalah',
    labelAr: 'قلقلة',
    labelEn: 'Qalqalah',
    labelHa: 'Qalqalah',
    labelFr: 'Qalqalah',
    example: 'أَحَدٌ',
    color: '#0891b2',
    swatchClass: 'bg-[#0891b2]',
  },
  {
    key: 'madd_heavy',
    labelAr: 'مد لازم / واجب',
    labelEn: 'Long Madd (4–6)',
    labelHa: 'Madd mai Tsawo',
    labelFr: 'Madd long',
    example: 'ٱلضَّآلِّينَ',
    color: '#dc2626',
    swatchClass: 'bg-[#dc2626]',
  },
  {
    key: 'madd_permissible',
    labelAr: 'مد جائز / عارض',
    labelEn: 'Permissible Madd',
    labelHa: 'Madd Ja’izi',
    labelFr: 'Madd permis',
    example: 'نَسْتَعِينُ',
    color: '#ea580c',
    swatchClass: 'bg-[#ea580c]',
  },
  {
    key: 'madd_normal',
    labelAr: 'مد طبيعي',
    labelEn: 'Natural Madd (2)',
    labelHa: 'Madd na Asali',
    labelFr: 'Madd naturel',
    example: 'ٱلْعَٰلَمِينَ',
    color: '#ca8a04',
    swatchClass: 'bg-[#ca8a04]',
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

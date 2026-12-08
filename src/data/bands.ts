import type { BandInfo, BandLevel } from '@/types';

/**
 * Fokky loop-band set. Colors of levels 3–5 are placeholders —
 * update them from the insert that came with the set.
 */
export const BANDS: Readonly<Record<BandLevel, BandInfo>> = {
  1: {
    level: 1,
    color: '#dc2626',
    textColor: '#ffffff',
    colorName: { en: 'Red', uk: 'Червона' },
    resistance: { en: '2–7 kg', uk: '2–7 кг' },
  },
  2: {
    level: 2,
    color: '#111827',
    textColor: '#ffffff',
    colorName: { en: 'Black', uk: 'Чорна' },
    resistance: { en: '7–16 kg', uk: '7–16 кг' },
  },
  3: {
    level: 3,
    color: '#7c3aed',
    textColor: '#ffffff',
    colorName: { en: 'Level 3', uk: 'Рівень 3' },
    resistance: { en: 'medium', uk: 'середня' },
  },
  4: {
    level: 4,
    color: '#059669',
    textColor: '#ffffff',
    colorName: { en: 'Level 4', uk: 'Рівень 4' },
    resistance: { en: 'heavy', uk: 'важка' },
  },
  5: {
    level: 5,
    color: '#2563eb',
    textColor: '#ffffff',
    colorName: { en: 'Level 5', uk: 'Рівень 5' },
    resistance: { en: 'very heavy', uk: 'дуже важка' },
  },
};

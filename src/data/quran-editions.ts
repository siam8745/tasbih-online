import type { LanguageCode } from '../types';

export interface QuranEditionInfo {
  id: string;
  language: LanguageCode;
  languageLabel: string;
  translator: string;
  license: string;
  sourceUrl: string;
  rtl?: boolean;
}

export const QURAN_EDITIONS: QuranEditionInfo[] = [
  {
    id: 'en.sahih',
    language: 'en',
    languageLabel: 'English',
    translator: 'Saheeh International',
    license: 'Public redistribution via AlQuran Cloud API (Tanzil/community verified text)',
    sourceUrl: 'https://alquran.cloud/api',
  },
  {
    id: 'bn.bengali',
    language: 'bn',
    languageLabel: 'বাংলা (Bengali)',
    translator: 'Muhiuddin Khan',
    license: 'Open API redistribution via AlQuran Cloud / Tanzil compatible edition',
    sourceUrl: 'https://alquran.cloud/api',
  },
  {
    id: 'ur.jalandhry',
    language: 'ur',
    languageLabel: 'اردو (Urdu)',
    translator: 'Fateh Muhammad Jalandhry',
    license: 'Tanzil Project / AlQuran Cloud redistribution terms',
    sourceUrl: 'https://alquran.cloud/api',
    rtl: true,
  },
  {
    id: 'hi.hindi',
    language: 'hi',
    languageLabel: 'हिन्दी (Hindi)',
    translator: 'Suhel Farooq Khan & Saifur Rahman Nadwi',
    license: 'Tanzil Project / AlQuran Cloud redistribution terms',
    sourceUrl: 'https://alquran.cloud/api',
  },
  {
    id: 'id.indonesian',
    language: 'id',
    languageLabel: 'Bahasa Indonesia',
    translator: 'Ministry of Religious Affairs (Kemenag RI)',
    license: 'Open API redistribution via AlQuran Cloud',
    sourceUrl: 'https://alquran.cloud/api',
  },
  {
    id: 'es.cortes',
    language: 'es',
    languageLabel: 'Español (Spanish)',
    translator: 'Julio Cortes',
    license: 'Tanzil Project / AlQuran Cloud redistribution terms',
    sourceUrl: 'https://alquran.cloud/api',
  },
  {
    id: 'fr.hamidullah',
    language: 'fr',
    languageLabel: 'Français (French)',
    translator: 'Muhammad Hamidullah',
    license: 'Tanzil Project / AlQuran Cloud redistribution terms',
    sourceUrl: 'https://alquran.cloud/api',
  },
  {
    id: 'pt.elhayek',
    language: 'pt',
    languageLabel: 'Português (Portuguese)',
    translator: 'Samir El-Hayek',
    license: 'Tanzil Project / AlQuran Cloud redistribution terms',
    sourceUrl: 'https://alquran.cloud/api',
  },
  {
    id: 'zh.jian',
    language: 'zh',
    languageLabel: '中文 (Chinese)',
    translator: 'Ma Jian (马坚)',
    license: 'Tanzil Project / AlQuran Cloud redistribution terms',
    sourceUrl: 'https://alquran.cloud/api',
  },
];

export function getEditionByLanguage(lang: LanguageCode): QuranEditionInfo {
  return QURAN_EDITIONS.find((e) => e.language === lang) || QURAN_EDITIONS[0];
}

export function getEditionById(id: string): QuranEditionInfo {
  return QURAN_EDITIONS.find((e) => e.id === id) || QURAN_EDITIONS[0];
}

export const QUICK_READING_LINKS = [
  { label: 'Al-Kahf', to: '/quran/al-kahf' },
  { label: 'Yaseen', to: '/quran/yaseen' },
  { label: 'Al-Mulk', to: '/quran/al-mulk' },
  { label: 'Al-Waaqia', to: '/quran/al-waaqia' },
  { label: 'Ayat al-Kursi', to: '/quran/al-baqara/255' },
];

import rawMeta from '../data/quran-meta.json';
import type { JuzMeta, QuranSurahData, SajdahMeta, SurahMeta } from '../types';
import { db } from './db';

export const quranMeta = rawMeta as {
  surahs: SurahMeta[];
  juzs: JuzMeta[];
  sajdas: SajdahMeta[];
};

export function findSurahBySlug(slug: string): SurahMeta | undefined {
  return quranMeta.surahs.find((s) => s.slug === slug);
}

export function findSurahByNumber(num: number): SurahMeta | undefined {
  return quranMeta.surahs.find((s) => s.number === num);
}

export function parseAyahReference(query: string): { surah: SurahMeta; ayah: number } | null {
  const m = query.trim().match(/^(\d{1,3})\s*[:./-]\s*(\d{1,3})$/);
  if (!m) return null;
  const sNum = Number(m[1]);
  const aNum = Number(m[2]);
  const surah = findSurahByNumber(sNum);
  if (!surah) return null;
  if (aNum < 1 || aNum > surah.numberOfAyahs) return null;
  return { surah, ayah: aNum };
}

export async function fetchSurahWithTranslation(
  surahNumber: number,
  edition: string
): Promise<QuranSurahData> {
  // Check IndexedDB cache first for instant offline-capable reads
  const cached = await db.getCachedSurah(surahNumber, edition);
  if (cached && cached.ayahs.length > 0) return cached;

  const url = `https://api.alquran.cloud/v1/surah/${surahNumber}/editions/quran-uthmani,${encodeURIComponent(edition)}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Unable to load surah ${surahNumber} (HTTP ${res.status}).`);
  }
  const json = await res.json();
  if (json.code !== 200 || !Array.isArray(json.data) || json.data.length < 2) {
    throw new Error('Unexpected response from Quran API.');
  }

  const arabicData = json.data[0];
  const transData = json.data[1];

  const ayahs = arabicData.ayahs.map(
    (
      a: {
        number: number;
        numberInSurah: number;
        text: string;
        juz: number;
        page: number;
        sajda: boolean | { id: number; recommended: boolean; obligatory: boolean };
      },
      idx: number
    ) => ({
      number: a.number,
      numberInSurah: a.numberInSurah,
      arabic: a.text.replace(/^\uFEFF/, ''),
      translation: transData.ayahs[idx]?.text || '',
      juz: a.juz,
      page: a.page,
      sajda: a.sajda,
    })
  );

  const surahData: QuranSurahData = {
    surahNumber,
    edition,
    name: arabicData.name,
    englishName: arabicData.englishName,
    englishNameTranslation: arabicData.englishNameTranslation,
    revelationType: arabicData.revelationType,
    numberOfAyahs: arabicData.numberOfAyahs,
    ayahs,
    fetchedAt: Date.now(),
  };

  await db.setCachedSurah(surahData);
  return surahData;
}

export interface SearchVerseHit {
  surahNumber: number;
  surahSlug: string;
  surahName: string;
  ayahNumber: number;
  text: string;
}

export async function searchQuranPhrase(
  keyword: string,
  edition: string
): Promise<SearchVerseHit[]> {
  const q = keyword.trim();
  if (q.length < 2) return [];
  const url = `https://api.alquran.cloud/v1/search/${encodeURIComponent(q)}/all/${encodeURIComponent(edition)}`;
  const res = await fetch(url);
  if (!res.ok) return [];
  const json = await res.json();
  if (json.code !== 200 || !json.data?.matches) return [];
  return json.data.matches.slice(0, 40).map(
    (m: {
      surah: { number: number; englishName: string };
      numberInSurah: number;
      text: string;
    }) => {
      const meta = findSurahByNumber(m.surah.number);
      return {
        surahNumber: m.surah.number,
        surahSlug: meta?.slug || String(m.surah.number),
        surahName: meta?.englishName || m.surah.englishName,
        ayahNumber: m.numberInSurah,
        text: m.text,
      };
    }
  );
}

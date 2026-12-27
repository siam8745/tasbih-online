export type LanguageCode = 'en' | 'bn' | 'ur' | 'hi' | 'id' | 'es' | 'fr' | 'pt' | 'zh';

export type ThemeMode = 'dark' | 'light' | 'system';

export type ReaderTheme = 'system' | 'light' | 'dark' | 'sepia';
export type ReaderMode = 'both' | 'arabic' | 'translation';
export type ReaderSpacing = 'compact' | 'comfortable' | 'spacious';

export type DhikrCategory =
  | 'general'
  | 'morning'
  | 'evening'
  | 'after-prayer'
  | 'istighfar'
  | 'salawat';

export interface DhikrItem {
  id: string;
  slug: string;
  name: string;
  arabic: string;
  transliteration: string;
  meaning: string;
  suggestedTarget: number;
  categories: DhikrCategory[];
  isCustom?: boolean;
  explanation?: string;
  context?: string;
  reference?: string;
  createdAt?: number;
}

export interface CounterSession {
  id: string;
  dhikrId: string;
  dhikrName: string;
  arabic: string;
  count: number;
  target: number;
  reason: 'completed' | 'reset' | 'switch';
  startedAt: number;
  endedAt: number;
  completedRounds: number;
}

export interface CounterState {
  activeDhikrId: string;
  count: number;
  target: number;
  increment: 1 | 5 | 10;
  undoStack: number[];
  sessionStartedAt: number;
  lastCompletedLap: number;
}

export interface SettingsState {
  theme: ThemeMode;
  language: LanguageCode;
  defaultIncrement: 1 | 5 | 10;
  defaultTarget: number;
  autoSave: boolean;
  showTransliteration: boolean;
  showMeaning: boolean;
  vibration: boolean;
  completionChime: boolean;
  keepScreenAwake: boolean;
  counterSize: number; // 0.8 to 1.3
  reducedMotion: boolean;
  highContrast: boolean;
}

export interface ReaderSettings {
  edition: string;
  mode: ReaderMode;
  arabicSize: number; // 1..5
  translationSize: number; // 1..5
  spacing: ReaderSpacing;
  theme: ReaderTheme;
  showFootnotes: boolean;
}

export interface QuranBookmark {
  id: string; // e.g. "2:255"
  surahNumber: number;
  surahSlug: string;
  surahName: string;
  ayahNumber: number;
  arabicText: string;
  translationText: string;
  edition: string;
  createdAt: number;
}

export interface ReadingProgress {
  surahNumber: number;
  surahSlug: string;
  surahName: string;
  ayahNumber: number;
  updatedAt: number;
}

export interface QiblaLocation {
  latitude: number;
  longitude: number;
  source: 'gps' | 'manual';
  label?: string;
  updatedAt: number;
}

export interface BackupPayload {
  version: 1;
  exportedAt: string;
  app: 'tasbih-online';
  counter: CounterState;
  settings: SettingsState;
  customDhikr: DhikrItem[];
  history: CounterSession[];
  bookmarks: QuranBookmark[];
  readingProgress: ReadingProgress | null;
  readerSettings: ReaderSettings;
  qiblaLocation: QiblaLocation | null;
}

export interface SurahMeta {
  number: number;
  slug: string;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: 'Meccan' | 'Medinan';
  revelationOrder: number;
}

export interface JuzMeta {
  number: number;
  surah: number;
  ayah: number;
  surahName: string;
  surahSlug: string;
  arabicName: string;
}

export interface SajdahMeta {
  index: number;
  surah: number;
  ayah: number;
  surahName: string;
  surahSlug: string;
  arabicName: string;
  type: 'recommended' | 'obligatory';
}

export interface QuranAyah {
  number: number;
  numberInSurah: number;
  arabic: string;
  translation: string;
  juz: number;
  page: number;
  sajda: boolean | { id: number; recommended: boolean; obligatory: boolean };
}

export interface QuranSurahData {
  surahNumber: number;
  edition: string;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  revelationType: string;
  numberOfAyahs: number;
  ayahs: QuranAyah[];
  fetchedAt: number;
}

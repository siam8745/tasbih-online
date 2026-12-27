import type { DhikrCategory, DhikrItem } from '../types';

export const DHIKR_CATEGORIES: { id: DhikrCategory; label: string }[] = [
  { id: 'general', label: 'General Dhikr' },
  { id: 'morning', label: 'Morning Adhkar' },
  { id: 'evening', label: 'Evening Adhkar' },
  { id: 'after-prayer', label: 'After Prayer' },
  { id: 'istighfar', label: 'Istighfar' },
  { id: 'salawat', label: 'Salawat' },
];

export const BUILTIN_DHIKR: DhikrItem[] = [
  {
    id: 'subhanallah',
    slug: 'subhanallah',
    name: 'SubhanAllah',
    arabic: 'سُبْحَانَ اللَّهِ',
    transliteration: 'Subḥān Allāh',
    meaning: 'Glory be to Allah',
    suggestedTarget: 33,
    categories: ['general', 'after-prayer', 'morning', 'evening'],
    explanation:
      'SubhanAllah declares that Allah is completely free from any imperfection, weakness, or deficiency. It is the foundational phrase of tasbih — glorifying Allah in quietness and awe.',
    context:
      'In well-known narrations of post-prayer remembrance, SubhanAllah is recited 33 times after each obligatory prayer, paired with Alhamdulillah and Allahu Akbar. A digital counter target is simply a practical counting aid.',
    reference: 'Sahih Muslim 597a',
  },
  {
    id: 'alhamdulillah',
    slug: 'alhamdulillah',
    name: 'Alhamdulillah',
    arabic: 'الْحَمْدُ لِلَّهِ',
    transliteration: 'Al-ḥamdu lillāh',
    meaning: 'All praise is for Allah',
    suggestedTarget: 33,
    categories: ['general', 'after-prayer', 'morning', 'evening'],
    explanation:
      'Alhamdulillah expresses complete praise and heartfelt gratitude to Allah in every circumstance — acknowledging that every blessing, comfort, and mercy originates from Him.',
    context:
      'Recited after obligatory prayers alongside SubhanAllah and Allahu Akbar, and also spoken naturally throughout the day upon receiving blessings or experiencing ease.',
    reference: 'Sahih Muslim 597a; Sahih Muslim 223',
  },
  {
    id: 'allahu-akbar',
    slug: 'allahu-akbar',
    name: 'Allahu Akbar',
    arabic: 'اللَّهُ أَكْبَرُ',
    transliteration: 'Allāhu akbar',
    meaning: 'Allah is the Greatest',
    suggestedTarget: 33,
    categories: ['general', 'after-prayer'],
    explanation:
      'Allahu Akbar (the takbir) affirms that Allah is greater than every worry, creation, and measure. It anchors the heart in humility and perspective.',
    context:
      'Recited 33 times (or 34 times in another narrated form) following obligatory prayers as part of the prophetic post-prayer remembrance.',
    reference: 'Sahih Muslim 597a; Sahih al-Bukhari 843',
  },
  {
    id: 'la-ilaha-illallah',
    slug: 'la-ilaha-illallah',
    name: 'La ilaha illallah',
    arabic: 'لَا إِلَٰهَ إِلَّا اللَّهُ',
    transliteration: 'Lā ilāha illallāh',
    meaning: 'There is no god but Allah',
    suggestedTarget: 100,
    categories: ['general', 'after-prayer', 'morning', 'evening'],
    explanation:
      'Known as the tahlil and the statement of pure monotheism (tawhid), this phrase negates all false objects of devotion and affirms worship belongs exclusively to Allah alone.',
    context:
      'Frequently remembered individually in daily dhikr, and also recited in its extended form after completing 33 repetitions each of SubhanAllah, Alhamdulillah, and Allahu Akbar.',
    reference: 'Sahih al-Bukhari 6403; Sahih Muslim 597a',
  },
  {
    id: 'astaghfirullah',
    slug: 'astaghfirullah',
    name: 'Astaghfirullah',
    arabic: 'أَسْتَغْفِرُ اللَّهَ',
    transliteration: 'Astaghfirullāh',
    meaning: 'I seek forgiveness from Allah',
    suggestedTarget: 100,
    categories: ['istighfar', 'after-prayer', 'morning', 'evening'],
    explanation:
      'Astaghfirullah is the concise prayer of seeking Allah’s pardon and covering over shortcomings. Consistent istighfar softens the heart and invites peace and mercy.',
    context:
      'Recited three times immediately upon finishing each obligatory prayer, and generously throughout the day and night.',
    reference: 'Sahih Muslim 591; Sahih al-Bukhari 6307',
  },
  {
    id: 'subhanallahi-wa-bihamdihi',
    slug: 'subhanallahi-wa-bihamdihi',
    name: 'SubhanAllahi wa bihamdihi',
    arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',
    transliteration: 'Subḥān Allāhi wa bi-ḥamdihi',
    meaning: 'Glory be to Allah and praise be to Him',
    suggestedTarget: 100,
    categories: ['general', 'morning', 'evening'],
    explanation:
      'This phrase unites glorification (tasbih) and gratitude (hamd) in a single rhythmic expression — uplifting to the tongue and heavy in goodness.',
    context:
      'Reported as a daily morning and evening remembrance recited 100 times.',
    reference: 'Sahih al-Bukhari 6405; Sahih Muslim 2692',
  },
  {
    id: 'la-hawla-wa-la-quwwata-illa-billah',
    slug: 'la-hawla-wa-la-quwwata-illa-billah',
    name: 'La hawla wa la quwwata illa billah',
    arabic: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ',
    transliteration: 'Lā ḥawla wa lā quwwata illā billāh',
    meaning: 'There is no might nor power except with Allah',
    suggestedTarget: 100,
    categories: ['general'],
    explanation:
      'A declaration of complete reliance on Allah, recognizing that neither turning away from hardship nor finding strength for goodness occurs without His permission and aid.',
    context:
      'Described in authentic narrations as one of the treasures of Paradise, recited in times of difficulty and steady remembrance.',
    reference: 'Sahih al-Bukhari 4205; Sahih Muslim 2704',
  },
  {
    id: 'allahumma-salli-ala-muhammad',
    slug: 'allahumma-salli-ala-muhammad',
    name: "Allahumma salli 'ala Muhammad",
    arabic: 'اللَّهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ',
    transliteration: 'Allāhumma ṣalli ʿalā Muḥammad',
    meaning: 'O Allah, send blessings upon Muhammad',
    suggestedTarget: 100,
    categories: ['salawat', 'morning', 'evening'],
    explanation:
      'Sending salawat (peace and blessings) upon the Prophet Muhammad ﷺ is an act of love, gratitude, and obedience encouraged especially on Fridays and during daily remembrance.',
    context:
      'Recited in short form here for rhythmic counting, alongside the full Ibrahimiyyah salawat recited in prayer.',
    reference: 'Quran 33:56; Sahih Muslim 408',
  },
  {
    id: 'hasbunallahu-wa-nimal-wakil',
    slug: 'hasbunallahu-wa-nimal-wakil',
    name: "Hasbunallahu wa ni'mal wakil",
    arabic: 'حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ',
    transliteration: 'Ḥasbunallāhu wa niʿmal-wakīl',
    meaning: 'Allah is sufficient for us, and He is the best disposer of affairs',
    suggestedTarget: 100,
    categories: ['general', 'morning', 'evening'],
    explanation:
      'A Quranic expression of serene trust (tawakkul), spoken when entrusting one’s affairs, hopes, and anxieties completely to Allah.',
    context:
      'Drawn directly from Surah Aal-i-Imraan (3:173), recited with presence of heart when seeking steadiness and calm.',
    reference: 'Quran 3:173; Sahih al-Bukhari 4563',
  },
];

export const TARGET_PRESETS = [33, 34, 99, 100, 200, 1000];
export const INCREMENT_OPTIONS: (1 | 5 | 10)[] = [1, 5, 10];

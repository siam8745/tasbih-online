import type { LanguageCode } from '../types';

export const LANGUAGES: { code: LanguageCode; label: string; native: string; dir: 'ltr' | 'rtl' }[] = [
  { code: 'en', label: 'English', native: 'English', dir: 'ltr' },
  { code: 'bn', label: 'Bengali', native: 'বাংলা', dir: 'ltr' },
  { code: 'ur', label: 'Urdu', native: 'اردو', dir: 'rtl' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी', dir: 'ltr' },
  { code: 'id', label: 'Indonesian', native: 'Bahasa Indonesia', dir: 'ltr' },
  { code: 'es', label: 'Spanish', native: 'Español', dir: 'ltr' },
  { code: 'fr', label: 'French', native: 'Français', dir: 'ltr' },
  { code: 'pt', label: 'Portuguese', native: 'Português', dir: 'ltr' },
  { code: 'zh', label: 'Chinese', native: '中文', dir: 'ltr' },
];

export interface UIStrings {
  nav: {
    counter: string;
    quran: string;
    qibla: string;
    library: string;
    history: string;
    stats: string;
    settings: string;
    about: string;
  };
  privacyBadgeTitle: string;
  privacyBadgeDesc: string;
  counter: {
    ofTarget: (n: number) => string;
    tapToCount: string;
    decrease: string;
    undo: string;
    focus: string;
    exitFocus: string;
    meaningRef: string;
    resetTitle: string;
    resetBody: (count: number) => string;
    keepIt: string;
    resetToZero: string;
    customTargetTitle: string;
    customTargetSub: string;
    targetLabel: string;
    setTarget: string;
    cancel: string;
    roundComplete: (lap: number) => string;
  };
  common: {
    save: string;
    delete: string;
    edit: string;
    close: string;
    search: string;
    back: string;
    countThis: string;
    counting: string;
  };
}

const EN: UIStrings = {
  nav: {
    counter: 'Counter',
    quran: 'Quran',
    qibla: 'Qibla',
    library: 'Dhikr Library',
    history: 'History',
    stats: 'Statistics',
    settings: 'Settings',
    about: 'About',
  },
  privacyBadgeTitle: 'Saved on this device',
  privacyBadgeDesc: 'Private by design. Your counts never leave this device.',
  counter: {
    ofTarget: (n) => `of ${n}`,
    tapToCount: 'TAP TO COUNT',
    decrease: 'Decrease',
    undo: 'Undo',
    focus: 'Focus',
    exitFocus: 'Exit focus',
    meaningRef: 'Meaning & reference',
    resetTitle: 'Start again from 0?',
    resetBody: (count) => `Your ${count} will be saved to History first.`,
    keepIt: 'Keep it',
    resetToZero: 'Reset to 0',
    customTargetTitle: 'Custom target',
    customTargetSub: 'Your current count stays as it is.',
    targetLabel: 'Target count',
    setTarget: 'Set target',
    cancel: 'Cancel',
    roundComplete: (lap) => `Round ${lap} complete`,
  },
  common: {
    save: 'Save',
    delete: 'Delete',
    edit: 'Edit',
    close: 'Close',
    search: 'Search',
    back: 'Back',
    countThis: 'Count this',
    counting: 'Counting',
  },
};

const TRANSLATIONS: Record<LanguageCode, UIStrings> = {
  en: EN,
  bn: {
    ...EN,
    nav: {
      counter: 'কাউন্টার',
      quran: 'কুরআন',
      qibla: 'কিবলা',
      library: 'যিকির লাইব্রেরি',
      history: 'ইতিহাস',
      stats: 'পরিসংখ্যান',
      settings: 'সেটিংস',
      about: 'পরিচিতি',
    },
    privacyBadgeTitle: 'এই ডিভাইসে সংরক্ষিত',
    privacyBadgeDesc: 'সম্পূর্ণ ব্যক্তিগত। আপনার গণনা এই ডিভাইস থেকে বাইরে যায় না।',
    counter: {
      ...EN.counter,
      ofTarget: (n) => `লক্ষ্য ${n}`,
      tapToCount: 'গণনা করতে ট্যাপ করুন',
      decrease: 'কমান',
      undo: 'পূর্বাবস্থা',
      focus: 'ফোকাস',
      exitFocus: 'ফোকাস বন্ধ',
      meaningRef: 'অর্থ ও সূত্র',
      resetTitle: 'আবার ০ থেকে শুরু করবেন?',
      resetBody: (count) => `আপনার ${count} প্রথমে ইতিহাসে সংরক্ষিত হবে।`,
      keepIt: 'রাখুন',
      resetToZero: '০ তে রিসেট',
      customTargetTitle: 'কাস্টম লক্ষ্য',
      customTargetSub: 'আপনার বর্তমান গণনা অপরিবর্তিত থাকবে।',
      targetLabel: 'লক্ষ্য সংখ্যা',
      setTarget: 'লক্ষ্য নির্ধারণ',
      cancel: 'বাতিল',
      roundComplete: (lap) => `রাউন্ড ${lap} সম্পন্ন`,
    },
  },
  ur: {
    ...EN,
    nav: {
      counter: 'کاؤنٹر',
      quran: 'قرآن',
      qibla: 'قبلہ',
      library: 'ذکر لائبریری',
      history: 'تاریخچہ',
      stats: 'اعداد و شمار',
      settings: 'ترتیبات',
      about: 'تعارف',
    },
    privacyBadgeTitle: 'اس ڈیوائس پر محفوظ',
    privacyBadgeDesc: 'مکمل نجی۔ آپ کی گنتی اس ڈیوائس سے باہر نہیں جاتی۔',
    counter: {
      ...EN.counter,
      ofTarget: (n) => `از ${n}`,
      tapToCount: 'گننے کے لیے ٹیپ کریں',
      decrease: 'کم کریں',
      undo: 'واپس',
      focus: 'فوکس',
      exitFocus: 'فوکس بند کریں',
      meaningRef: 'معنی اور حوالہ',
      resetTitle: 'دوبارہ 0 سے شروع کریں؟',
      resetBody: (count) => `آپ کی ${count} پہلے تاریخچہ میں محفوظ کی جائے گی۔`,
      keepIt: 'رکھیں',
      resetToZero: '0 پر ری سیٹ کریں',
      customTargetTitle: 'اپنا ہدف مقرر کریں',
      customTargetSub: 'آپ کی موجودہ گنتی برقرار رہے گی۔',
      targetLabel: 'ہدف تعداد',
      setTarget: 'ہدف مقرر کریں',
      cancel: 'منسوخ',
      roundComplete: (lap) => `راؤنڈ ${lap} مکمل`,
    },
  },
  hi: {
    ...EN,
    nav: {
      counter: 'काउंटर',
      quran: 'क़ुरआन',
      qibla: 'क़िबला',
      library: 'ज़िक्र लाइब्रेरी',
      history: 'इतिहास',
      stats: 'आँकड़े',
      settings: 'सेटिंग्स',
      about: 'परिचय',
    },
    counter: {
      ...EN.counter,
      tapToCount: 'गिनने के लिए टैप करें',
      decrease: 'घटाएँ',
      undo: 'पूर्ववत',
      focus: 'फ़ोकस',
      meaningRef: 'अर्थ और संदर्भ',
    },
  },
  id: {
    ...EN,
    nav: {
      counter: 'Penghitung',
      quran: 'Quran',
      qibla: 'Kiblat',
      library: 'Pustaka Dzikir',
      history: 'Riwayat',
      stats: 'Statistik',
      settings: 'Pengaturan',
      about: 'Tentang',
    },
    counter: {
      ...EN.counter,
      ofTarget: (n) => `dari ${n}`,
      tapToCount: 'KETUK UNTUK MENGHITUNG',
      decrease: 'Kurangi',
      undo: 'Urungkan',
      focus: 'Fokus',
      meaningRef: 'Arti & referensi',
    },
  },
  es: {
    ...EN,
    nav: {
      counter: 'Contador',
      quran: 'Corán',
      qibla: 'Qibla',
      library: 'Biblioteca',
      history: 'Historial',
      stats: 'Estadísticas',
      settings: 'Ajustes',
      about: 'Acerca de',
    },
    counter: {
      ...EN.counter,
      ofTarget: (n) => `de ${n}`,
      tapToCount: 'TOCA PARA CONTAR',
      decrease: 'Restar',
      undo: 'Deshacer',
      focus: 'Enfoque',
      meaningRef: 'Significado y referencia',
    },
  },
  fr: {
    ...EN,
    nav: {
      counter: 'Compteur',
      quran: 'Coran',
      qibla: 'Qibla',
      library: 'Bibliothèque',
      history: 'Historique',
      stats: 'Statistiques',
      settings: 'Paramètres',
      about: 'À propos',
    },
    counter: {
      ...EN.counter,
      ofTarget: (n) => `sur ${n}`,
      tapToCount: 'APPUYEZ POUR COMPTER',
      decrease: 'Diminuer',
      undo: 'Annuler',
      focus: 'Focus',
      meaningRef: 'Sens et référence',
    },
  },
  pt: {
    ...EN,
    nav: {
      counter: 'Contador',
      quran: 'Alcorão',
      qibla: 'Qibla',
      library: 'Biblioteca',
      history: 'Histórico',
      stats: 'Estatísticas',
      settings: 'Definições',
      about: 'Sobre',
    },
    counter: {
      ...EN.counter,
      ofTarget: (n) => `de ${n}`,
      tapToCount: 'TOQUE PARA CONTAR',
      decrease: 'Diminuir',
      undo: 'Desfazer',
      focus: 'Foco',
      meaningRef: 'Significado e referência',
    },
  },
  zh: {
    ...EN,
    nav: {
      counter: '计数器',
      quran: '古兰经',
      qibla: '朝向',
      library: '赞念词库',
      history: '历史记录',
      stats: '统计',
      settings: '设置',
      about: '关于',
    },
    counter: {
      ...EN.counter,
      ofTarget: (n) => `目标 ${n}`,
      tapToCount: '点击计数',
      decrease: '减一',
      undo: '撤销',
      focus: '专注',
      meaningRef: '含义与出处',
    },
  },
};

export function getStrings(lang: LanguageCode): UIStrings {
  return TRANSLATIONS[lang] || EN;
}

'use client';

import { createContext, useContext, useEffect, useMemo, useState } from 'react';

export type ThemeMode = 'dark' | 'light';
export type LanguageMode = 'en' | 'ar';

interface ThemeContextValue {
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  language: LanguageMode;
  setLanguage: (language: LanguageMode) => void;
  t: (key: string) => string;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function getSystemTheme() {
  if (typeof window === 'undefined') return 'dark';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>('dark');
  const [language, setLanguageState] = useState<LanguageMode>('en');

  useEffect(() => {
    const storedTheme = localStorage.getItem('theme') as ThemeMode | null;
    const storedLanguage = localStorage.getItem('language') as LanguageMode | null;
    if (storedTheme) setThemeState(storedTheme);
    else setThemeState(getSystemTheme());
    if (storedLanguage) setLanguageState(storedLanguage);
  }, []);

  const setTheme = (next: ThemeMode) => {
    setThemeState(next);
    localStorage.setItem('theme', next);
  };

  const setLanguage = (next: LanguageMode) => {
    setLanguageState(next);
    localStorage.setItem('language', next);
  };

  const t = (key: string) => {
    const translations = {
      en: {
        appName: 'LunaNote',
        welcome: 'Welcome back',
        dashboard: 'Dashboard',
        library: 'Library',
        insights: 'Insights',
        settings: 'Settings',
        searchNotes: 'Search notes...',
        newNote: 'New note',
        aiTools: 'AI tools',
        aiAssistant: 'AI Assistant',
        summarize: 'Summarize',
        continueWriting: 'Continue writing',
        fixGrammar: 'Fix grammar',
        moodAnalysis: 'Mood analysis',
        saving: 'Saving...',
        saved: 'Saved',
        noNotes: 'No notes yet',
        login: 'Login',
        signup: 'Create account',
        signIn: 'Sign in',
        createAccount: 'Create your account',
        alreadyHaveAccount: 'Already have an account?',
        dontHaveAccount: "Don't have an account?",
        createOne: 'Create one',
        startWritingFree: 'Start writing free',
        alreadyMember: 'Already a member?',
        email: 'Email',
        password: 'Password',
        name: 'Name',
        account: 'Account',
        theme: 'Theme',
        language: 'Language',
        lightMode: 'Light',
        darkMode: 'Dark',
        english: 'English',
        arabic: 'العربية',
        profileDetails: 'Profile details',
        logout: 'Logout',
        drawingPad: 'Drawing Pad',
        brush: 'Brush',
        erase: 'Erase',
        clear: 'Clear',
        saveSketch: 'Save sketch',
        notePreview: 'Note preview',
        premiumWorkspace: 'Premium AI notebook',
        heroTitle: 'Write beautifully. Reflect deeply.',
        heroSubtitle: 'Capture your journaling, organize your ideas, and unlock instant writing support with a premium AI notebook built for clarity and creativity.',
        support24: 'AI support',
        privateNotes: 'Private notes',
      },
      ar: {
        appName: 'لونانوت',
        welcome: 'مرحباً بك مرة أخرى',
        dashboard: 'لوحة التحكم',
        library: 'المكتبة',
        insights: 'التحليلات',
        settings: 'الإعدادات',
        searchNotes: 'ابحث في الملاحظات...',
        newNote: 'ملاحظة جديدة',
        aiTools: 'أدوات الذكاء الاصطناعي',
        aiAssistant: 'مساعد الذكاء الاصطناعي',
        summarize: 'تلخيص',
        continueWriting: 'متابعة الكتابة',
        fixGrammar: 'تصحيح القواعد',
        moodAnalysis: 'تحليل الحالة النفسية',
        saving: 'جارٍ الحفظ...',
        saved: 'تم الحفظ',
        noNotes: 'لا توجد ملاحظات بعد',
        login: 'تسجيل الدخول',
        signup: 'إنشاء حساب',
        signIn: 'تسجيل الدخول',
        createAccount: 'إنشاء حساب جديد',
        alreadyHaveAccount: 'هل لديك حساب بالفعل؟',
        dontHaveAccount: 'لا تملك حساباً؟',
        createOne: 'أنشئ واحداً',
        startWritingFree: 'ابدأ الكتابة مجاناً',
        alreadyMember: 'هل أنت عضو بالفعل؟',
        email: 'البريد الإلكتروني',
        password: 'كلمة المرور',
        name: 'الاسم',
        account: 'الحساب',
        theme: 'المظهر',
        language: 'اللغة',
        lightMode: 'فاتح',
        darkMode: 'داكن',
        english: 'English',
        arabic: 'العربية',
        profileDetails: 'تفاصيل الملف الشخصي',
        logout: 'تسجيل الخروج',
        drawingPad: 'لوحة الرسم',
        brush: 'فرشاة',
        erase: 'ممحاة',
        clear: 'مسح',
        saveSketch: 'حفظ الرسم',
        notePreview: 'معاينة الملاحظة',
        premiumWorkspace: 'مساحة ملاحظات احترافية',
        heroTitle: 'اكتب beautifully. Reflect deeply.',
        heroSubtitle: 'التقط مذكراتك، نظم أفكارك، واكتشف دعمًا فوريًا للكتابة مع دفتر ملاحظات ذكي احترافي مصمم للوضوح والإبداع.',
        support24: 'دعم ذكي على مدار الساعة',
        privateNotes: 'ملاحظات خاصة',
      },
    };

    const current = translations[language];
    return current[key as keyof (typeof current)] || key;
  };

  const value = useMemo(
    () => ({ theme, setTheme, language, setLanguage, t }),
    [theme, language]
  );

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
  }, [theme, language]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used inside ThemeProvider');
  return context;
}

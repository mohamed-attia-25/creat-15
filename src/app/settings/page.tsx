'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Check, LogOut, Moon, Sun, Languages } from 'lucide-react';
import { useTheme } from '@/components/theme-provider';

export default function SettingsPage() {
  const router = useRouter();
  const { theme, setTheme, language, setLanguage, t } = useTheme();
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) setUser(JSON.parse(storedUser));
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  return (
    <main className="min-h-screen px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl border border-white/10 bg-slate-950/60 p-4 shadow-2xl backdrop-blur-xl"
        >
          <div className="flex items-center justify-between">
            <Link href="/dashboard" className="inline-flex items-center gap-2 rounded-2xl bg-white/5 px-4 py-2 text-sm">
              <ArrowLeft className="h-4 w-4" />
              {language === 'ar' ? 'العودة' : 'Back'}
            </Link>
            <h1 className="text-xl font-semibold">{t('settings')}</h1>
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
            <section className="rounded-3xl bg-white/5 p-5">
              <h2 className="text-lg font-semibold">{t('theme')}</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <button
                  onClick={() => setTheme('light')}
                  className={`rounded-2xl p-4 text-left transition ${theme === 'light' ? 'bg-cyan-500/10 ring-1 ring-cyan-400/60' : 'bg-white/5'}`}
                >
                  <div className="flex items-center gap-2">
                    <Sun className="h-4 w-4" />
                    <span>{t('lightMode')}</span>
                  </div>
                </button>
                <button
                  onClick={() => setTheme('dark')}
                  className={`rounded-2xl p-4 text-left transition ${theme === 'dark' ? 'bg-cyan-500/10 ring-1 ring-cyan-400/60' : 'bg-white/5'}`}
                >
                  <div className="flex items-center gap-2">
                    <Moon className="h-4 w-4" />
                    <span>{t('darkMode')}</span>
                  </div>
                </button>
              </div>
            </section>

            <section className="rounded-3xl bg-white/5 p-5">
              <h2 className="text-lg font-semibold">{t('language')}</h2>
              <div className="mt-4 grid gap-3">
                <button
                  onClick={() => setLanguage('en')}
                  className={`flex items-center justify-between rounded-2xl p-4 ${language === 'en' ? 'bg-cyan-500/10' : 'bg-white/5'}`}
                >
                  <span>{t('english')}</span>
                  {language === 'en' && <Check className="h-4 w-4" />}
                </button>
                <button
                  onClick={() => setLanguage('ar')}
                  className={`flex items-center justify-between rounded-2xl p-4 ${language === 'ar' ? 'bg-cyan-500/10' : 'bg-white/5'}`}
                >
                  <span>{t('arabic')}</span>
                  {language === 'ar' && <Check className="h-4 w-4" />}
                </button>
              </div>
            </section>
          </div>

          <section className="mt-4 rounded-3xl bg-white/5 p-5">
            <h2 className="text-lg font-semibold">{t('account')}</h2>
            <div className="mt-4 rounded-2xl bg-slate-900/70 p-4">
              <p className="text-sm text-zinc-400">{t('profileDetails')}</p>
              <div className="mt-3 flex items-center justify-between gap-4">
                <div>
                  <p className="font-medium">{user?.name || 'User'}</p>
                  <p className="text-sm text-zinc-400">{user?.email || 'user@example.com'}</p>
                </div>
                <button onClick={handleLogout} className="inline-flex items-center gap-2 rounded-2xl bg-rose-500/10 px-4 py-2 text-sm text-rose-300">
                  <LogOut className="h-4 w-4" />
                  {t('logout')}
                </button>
              </div>
            </div>
          </section>
        </motion.div>
      </div>
    </main>
  );
}
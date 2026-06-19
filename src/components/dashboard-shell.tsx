'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  Bot,
  BrushCleaning,
  Home,
  Menu,
  Plus,
  Search,
  Settings,
  Sparkles,
  Wand2,
  X,
} from 'lucide-react';
import { ReactSketchCanvas, ReactSketchCanvasRef } from 'react-sketch-canvas';
import RichTextEditor from '@/components/rich-text-editor';
import { useTheme } from '@/components/theme-provider';
import { Note } from '@/lib/types';

interface DashboardShellProps {
  initialNotes?: Note[];
}

export default function DashboardShell({ initialNotes = [] }: DashboardShellProps) {
  const { theme, setTheme, language, setLanguage, t } = useTheme();
  const sketchRef = useRef<ReactSketchCanvasRef>(null);
  const [notes, setNotes] = useState<Note[]>(initialNotes);
  const [selectedId, setSelectedId] = useState<string>('');
  const [search, setSearch] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(true);
  const [showSketchPad, setShowSketchPad] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadingNotes, setLoadingNotes] = useState(true);
  const [aiLoading, setAiLoading] = useState(false);
  const [token, setToken] = useState('');
  const [user, setUser] = useState<{ name: string } | null>(null);

  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    if (storedToken) setToken(storedToken);
    if (storedUser) setUser(JSON.parse(storedUser));
  }, []);

  useEffect(() => {
    if (!token) {
      setLoadingNotes(false);
      return;
    }

    const loadNotes = async () => {
      setLoadingNotes(true);
      const res = await fetch('/api/notes', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setNotes(data);
      if (data[0]) setSelectedId(data[0].id);
      setLoadingNotes(false);
    };

    loadNotes();
  }, [token]);

  useEffect(() => {
    if (!selectedId && notes[0]) {
      setSelectedId(notes[0].id);
    }
  }, [notes, selectedId]);

  const selectedNote = useMemo(
    () => notes.find((note) => note.id === selectedId) || notes[0],
    [notes, selectedId]
  );

  const filteredNotes = useMemo(() => {
    const query = search.trim().toLowerCase();
    return notes.filter((note) => {
      return (
        note.title.toLowerCase().includes(query) ||
        note.content.toLowerCase().includes(query) ||
        note.tags.some((tag) => tag.toLowerCase().includes(query))
      );
    });
  }, [notes, search]);

  const handleCreateNote = async () => {
    const newNote = {
      title: 'New Entry',
      content: '',
      sketch: '',
      tags: [],
      notebook: 'Personal',
    };

    const res = await fetch('/api/notes', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(newNote),
    });
    const created = await res.json();
    setNotes((prev) => [created, ...prev]);
    setSelectedId(created.id);
  };

  const updateNote = async (
    field: 'title' | 'content' | 'tags' | 'notebook' | 'sketch',
    value: string | string[]
  ) => {
    if (!selectedNote) return;
    setSaving(true);
    const updated = { ...selectedNote, [field]: value };

    setNotes((prev) =>
      prev.map((note) => (note.id === selectedNote.id ? updated : note))
    );

    try {
      await fetch('/api/notes', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updated),
      });
    } finally {
      setSaving(false);
    }
  };

  const deleteNote = async (id: string) => {
    await fetch('/api/notes', {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ id }),
    });
    const next = notes.filter((note) => note.id !== id);
    setNotes(next);
    if (selectedNote?.id === id) setSelectedId(next[0]?.id || '');
  };

  const handleAI = async (
    action: 'summarize' | 'continue' | 'fix' | 'mood',
    tone?: string
  ) => {
    if (!selectedNote?.content) return;
    setAiLoading(true);

    try {
      const res = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, text: selectedNote.content, tone }),
      });
      const data = await res.json();

      if (action === 'mood') {
        setAiOpen(true);
        return;
      }

      await updateNote('content', `${selectedNote.content}\n\n${data.result}`);
    } finally {
      setAiLoading(false);
    }
  };

  const handleSaveSketch = async () => {
    if (!selectedNote || !sketchRef.current) return;
    const base64 = await sketchRef.current.exportImage('png');
    await updateNote('sketch', base64);
  };

  const sidebarItems = [
    { icon: Home, label: t('dashboard') },
    { icon: BookOpen, label: t('library') },
    { icon: Sparkles, label: t('insights') },
  ];

  const isRTL = language === 'ar';

  return (
    <div className="min-h-screen transition-colors duration-300">
      <div className="mx-auto flex min-h-screen max-w-7xl flex-col gap-3 p-3 sm:p-4 lg:flex-row lg:gap-4">
        <motion.aside
          initial={false}
          animate={{ width: sidebarOpen ? 270 : 82 }}
          transition={{ type: 'spring', stiffness: 220, damping: 22 }}
          className="hidden rounded-3xl border border-white/10 bg-slate-900/60 p-3 backdrop-blur-xl lg:flex lg:flex-col"
        >
          <button
            onClick={() => setSidebarOpen((prev) => !prev)}
            className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/5 transition hover:bg-white/10"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="space-y-2">
            {sidebarItems.map(({ icon: Icon, label }) => (
              <button
                key={label}
                className="flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-sm text-zinc-300 transition hover:bg-white/5 hover:text-white"
              >
                <Icon className="h-4 w-4" />
                {sidebarOpen && <span>{label}</span>}
              </button>
            ))}
          </div>
          <div className="mt-auto flex items-center gap-3 rounded-2xl bg-white/5 p-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 to-violet-500 text-sm font-semibold">
              {user?.name?.slice(0, 1) || 'U'}
            </div>
            {sidebarOpen && <span>{user?.name || 'User'}</span>}
          </div>
        </motion.aside>

        <main className="flex min-h-[calc(100vh-2rem)] flex-1 flex-col gap-3 rounded-3xl border border-white/10 bg-slate-950/50 p-3 backdrop-blur-xl">
          <header className="flex items-center justify-between rounded-2xl bg-white/5 px-3 py-3 lg:hidden">
            <button
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/5"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-sm font-medium">{t('appName')}</span>
            <Link href="/settings" className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/5">
              <Settings className="h-5 w-5" />
            </Link>
          </header>

          <div className="flex flex-1 flex-col gap-3 xl:flex-row">
            <motion.section
              initial={{ opacity: 0, x: isRTL ? 18 : -18 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.35 }}
              className="w-full rounded-3xl bg-slate-900/60 p-3 xl:max-w-sm"
            >
              <div className="mb-3 flex items-center gap-2 rounded-2xl bg-white/5 p-2">
                <Search className="h-4 w-4 text-zinc-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={t('searchNotes')}
                  className="w-full bg-transparent text-sm outline-none"
                />
              </div>
              <button
                onClick={handleCreateNote}
                className="mb-3 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-500 to-violet-500 px-4 py-3 text-sm font-medium"
              >
                <Plus className="h-4 w-4" /> {t('newNote')}
              </button>
              <div className="space-y-2 overflow-y-auto">
                {loadingNotes ? (
                  Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="h-24 animate-pulse rounded-2xl bg-white/5" />
                  ))
                ) : filteredNotes.length === 0 ? (
                  <div className="rounded-2xl bg-white/5 p-6 text-center text-sm text-zinc-400">
                    {t('noNotes')}
                  </div>
                ) : (
                  filteredNotes.map((note) => (
                    <motion.button
                      key={note.id}
                      whileHover={{ scale: 1.01, y: -1 }}
                      onClick={() => setSelectedId(note.id)}
                      className={`w-full rounded-2xl border p-3 text-left transition ${
                        selectedNote?.id === note.id
                          ? 'border-cyan-400/50 bg-cyan-500/10'
                          : 'border-white/5 bg-white/5 hover:border-white/20'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="truncate font-medium">{note.title || 'Untitled'}</h3>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteNote(note.id);
                          }}
                          className="text-xs text-zinc-500"
                        >
                          delete
                        </button>
                      </div>
                      <p className="mt-1 line-clamp-2 text-sm text-zinc-400">
                        {note.content || 'Start typing...'}
                      </p>
                    </motion.button>
                  ))
                )}
              </div>
            </motion.section>

            <motion.section
              initial={{ opacity: 0, x: isRTL ? -18 : 18 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.35 }}
              className="flex min-h-[460px] flex-1 flex-col rounded-3xl bg-slate-950/80"
            >
              {selectedNote ? (
                <>
                  <div className="flex flex-col gap-3 border-b border-white/10 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                    <input
                      value={selectedNote.title}
                      onChange={(e) => updateNote('title', e.target.value)}
                      className="w-full bg-transparent text-xl font-semibold outline-none sm:text-2xl"
                    />
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={saving ? 'saving' : 'saved'}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        className="text-sm text-zinc-400"
                      >
                        {saving ? t('saving') : t('saved')}
                      </motion.div>
                    </AnimatePresence>
                  </div>

                  <div className="flex flex-1 flex-col gap-4 px-3 pb-3 pt-3 sm:px-4 sm:pb-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() => setAiOpen((prev) => !prev)}
                          className="inline-flex items-center gap-2 rounded-2xl bg-white/5 px-3 py-2 text-sm text-zinc-200 transition hover:bg-white/10"
                        >
                          <Wand2 className="h-4 w-4 text-cyan-300" />
                          {t('aiTools')}
                        </button>
                        <button
                          onClick={() => setShowSketchPad((prev) => !prev)}
                          className="inline-flex items-center gap-2 rounded-2xl bg-white/5 px-3 py-2 text-sm text-zinc-200 transition hover:bg-white/10"
                        >
                          <BrushCleaning className="h-4 w-4 text-fuchsia-300" />
                          {t('drawingPad')}
                        </button>
                      </div>
                      {aiLoading && (
                        <div className="flex items-center gap-2 text-sm text-cyan-300">
                          <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-300" />
                          Generating...
                        </div>
                      )}
                    </div>

                    <div className="flex min-h-0 flex-1 flex-col gap-4 xl:flex-row">
                      <div className="min-h-0 flex-1">
                        <RichTextEditor
                          content={selectedNote.content}
                          onChange={(value) => updateNote('content', value)}
                        />
                      </div>

                      <AnimatePresence>
                        {showSketchPad && (
                          <motion.div
                            initial={{ width: 0, opacity: 0 }}
                            animate={{ width: '100%', opacity: 1 }}
                            exit={{ width: 0, opacity: 0 }}
                            className="overflow-hidden rounded-3xl border border-white/10 bg-slate-900/80 p-3 xl:w-[360px] xl:max-w-[360px]"
                          >
                            <div className="flex items-center justify-between pb-2">
                              <span className="font-medium">{t('drawingPad')}</span>
                              <div className="flex gap-2">
                                <button onClick={() => sketchRef.current?.undo()} className="rounded-xl bg-white/5 px-2 py-1 text-xs">Undo</button>
                                <button onClick={() => sketchRef.current?.redo()} className="rounded-xl bg-white/5 px-2 py-1 text-xs">Redo</button>
                              </div>
                            </div>
                            <div className="rounded-2xl border border-white/10 bg-white/5 p-2">
                              <ReactSketchCanvas
                                ref={sketchRef}
                                strokeColor="#a78bfa"
                                strokeWidth={3}
                                canvasColor="transparent"
                                className="h-[300px] w-full rounded-2xl"
                              />
                            </div>
                            <div className="mt-3 flex flex-wrap gap-2">
                              <button onClick={() => handleSaveSketch()} className="rounded-2xl bg-cyan-500/90 px-3 py-2 text-sm">{t('saveSketch')}</button>
                              <button onClick={() => sketchRef.current?.clearCanvas()} className="rounded-2xl bg-white/5 px-3 py-2 text-sm">{t('clear')}</button>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>

                  <AnimatePresence>
                    {aiOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden border-t border-white/10 bg-slate-900/60"
                      >
                        <div className="flex items-center justify-between px-4 py-3">
                          <div className="flex items-center gap-2">
                            <Bot className="h-4 w-4 text-cyan-300" />
                            <span className="font-medium">{t('aiAssistant')}</span>
                          </div>
                          <button onClick={() => setAiOpen(false)} className="text-zinc-400">
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                        <div className="grid gap-2 px-4 pb-4 sm:grid-cols-2 xl:grid-cols-4">
                          {[
                            { label: t('summarize'), action: 'summarize' },
                            { label: t('continueWriting'), action: 'continue' },
                            { label: t('fixGrammar'), action: 'fix' },
                            { label: t('moodAnalysis'), action: 'mood' },
                          ].map((item) => (
                            <motion.button
                              key={item.action}
                              whileHover={{ scale: 1.01 }}
                              onClick={() => handleAI(item.action as any)}
                              className="rounded-2xl bg-white/5 px-4 py-3 text-left text-sm transition hover:bg-white/10"
                            >
                              {item.label}
                            </motion.button>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </>
              ) : (
                <div className="flex flex-1 items-center justify-center text-zinc-500">{t('noNotes')}</div>
              )}
            </motion.section>
          </div>
        </main>
      </div>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-md lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
          >
            <motion.nav
              initial={{ x: isRTL ? 24 : -24 }}
              animate={{ x: 0 }}
              exit={{ x: isRTL ? 24 : -24 }}
              className="absolute top-0 h-full w-72 bg-slate-900 p-5"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold">{t('appName')}</span>
                <button onClick={() => setMobileMenuOpen(false)}>
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="mt-6 space-y-2">
                {sidebarItems.map(({ icon: Icon, label }) => (
                  <button key={label} className="flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left text-sm text-zinc-300">
                    <Icon className="h-4 w-4" />
                    {label}
                  </button>
                ))}
                <Link href="/settings" className="flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left text-sm text-zinc-300">
                  <Settings className="h-4 w-4" />
                  {t('settings')}
                </Link>
              </div>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

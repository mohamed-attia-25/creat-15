'use client';

import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  Bot,
  Home,
  Menu,
  Plus,
  Search,
  Sparkles,
  Wand2,
} from 'lucide-react';
import RichTextEditor from '@/components/rich-text-editor';
import { Note } from '@/lib/types';

interface DashboardShellProps {
  initialNotes?: Note[];
}

export default function DashboardShell({ initialNotes = [] }: DashboardShellProps) {
  const [notes, setNotes] = useState<Note[]>(initialNotes);
  const [selectedId, setSelectedId] = useState<string>('');
  const [search, setSearch] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [aiOpen, setAiOpen] = useState(true);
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
    return notes.filter((note) => {
      const query = search.toLowerCase();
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
    field: 'title' | 'content' | 'tags' | 'notebook',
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

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(34,211,238,0.1),_transparent_20%),linear-gradient(120deg,#0b1120,#111827_50%,#0f172a)] text-white">
      <div className="mx-auto flex min-h-screen max-w-7xl gap-4 p-4">
        <motion.aside
          initial={false}
          animate={{ width: sidebarOpen ? 280 : 72 }}
          transition={{ type: 'spring', stiffness: 240, damping: 24 }}
          className="hidden rounded-3xl border border-white/10 bg-slate-900/60 p-4 backdrop-blur-xl md:flex md:flex-col"
        >
          <button
            onClick={() => setSidebarOpen((prev) => !prev)}
            className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/5 hover:bg-white/10"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="space-y-3">
            {[
              { icon: Home, label: 'Dashboard' },
              { icon: BookOpen, label: 'Library' },
              { icon: Sparkles, label: 'Insights' },
            ].map(({ icon: Icon, label }) => (
              <button
                key={label}
                className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm text-zinc-300 transition hover:bg-white/5 hover:text-white"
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

        <main className="flex min-h-[calc(100vh-2rem)] flex-1 gap-4 rounded-3xl border border-white/10 bg-slate-950/50 p-3 backdrop-blur-xl">
          <motion.section
            initial={{ opacity: 0, x: -18 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.35 }}
            className="flex w-full max-w-sm flex-col rounded-3xl bg-slate-900/60 p-3"
          >
            <div className="mb-3 flex items-center gap-2 rounded-2xl bg-white/5 p-2">
              <Search className="h-4 w-4 text-zinc-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search notes..."
                className="w-full bg-transparent text-sm outline-none"
              />
            </div>
            <button
              onClick={handleCreateNote}
              className="mb-3 flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-500 to-violet-500 px-4 py-3 text-sm font-medium"
            >
              <Plus className="h-4 w-4" /> New note
            </button>
            <div className="space-y-2 overflow-y-auto">
              {loadingNotes ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="h-24 animate-pulse rounded-2xl bg-white/5" />
                ))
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
                    <div className="flex items-center justify-between">
                      <h3 className="font-medium">{note.title || 'Untitled'}</h3>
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
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.35 }}
            className="flex flex-1 flex-col rounded-3xl bg-slate-950/80"
          >
            {selectedNote ? (
              <>
                <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
                  <input
                    value={selectedNote.title}
                    onChange={(e) => updateNote('title', e.target.value)}
                    className="w-full bg-transparent text-2xl font-semibold outline-none"
                  />
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={saving ? 'saving' : 'saved'}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      className="flex items-center gap-2 text-sm text-zinc-400"
                    >
                      {saving ? 'Saving...' : 'Saved'}
                    </motion.div>
                  </AnimatePresence>
                </div>
                <div className="flex flex-1 gap-4 px-4 pb-4 pt-4">
                  <div className="flex min-h-0 flex-1 flex-col">
                    <div className="mb-3 flex items-center justify-between">
                      <button
                        onClick={() => setAiOpen((prev) => !prev)}
                        className="inline-flex items-center gap-2 rounded-2xl bg-white/5 px-3 py-2 text-sm text-zinc-200 transition hover:bg-white/10"
                      >
                        <Wand2 className="h-4 w-4 text-cyan-300" />
                        AI tools
                      </button>
                      {aiLoading && (
                        <div className="flex items-center gap-2 text-sm text-cyan-300">
                          <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-300" />
                          Generating...
                        </div>
                      )}
                    </div>
                    <RichTextEditor
                      content={selectedNote.content}
                      onChange={(value) => {
                        updateNote('content', value);
                      }}
                    />
                  </div>
                  <AnimatePresence>
                    {aiOpen && (
                      <motion.div
                        initial={{ width: 0, opacity: 0 }}
                        animate={{ width: 320, opacity: 1 }}
                        exit={{ width: 0, opacity: 0 }}
                        className="overflow-hidden rounded-3xl border border-white/10 bg-slate-900/80 p-4"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Bot className="h-4 w-4 text-cyan-300" />
                            <span className="font-medium">AI Assistant</span>
                          </div>
                          <button onClick={() => setAiOpen(false)} className="text-zinc-400">✕</button>
                        </div>
                        <div className="mt-4 space-y-2">
                          {[
                            { label: 'Summarize', action: 'summarize' },
                            { label: 'Continue writing', action: 'continue' },
                            { label: 'Fix grammar', action: 'fix' },
                            { label: 'Mood analysis', action: 'mood' },
                          ].map((item) => (
                            <motion.button
                              key={item.action}
                              whileHover={{ scale: 1.01 }}
                              onClick={() => handleAI(item.action as any)}
                              className="w-full rounded-2xl bg-white/5 px-4 py-3 text-left text-sm transition hover:bg-white/10"
                            >
                              {item.label}
                            </motion.button>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </>
            ) : (
              <div className="flex flex-1 items-center justify-center text-zinc-500">No notes yet</div>
            )}
          </motion.section>
        </main>
      </div>
    </div>
  );
}

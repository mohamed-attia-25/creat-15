import Link from 'next/link';

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top,_rgba(34,211,238,0.12),_transparent_15%),linear-gradient(120deg,#020617,#0f172a_55%,#111827)]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_right,_rgba(168,85,247,0.08),_transparent_18%)]" />
      <section className="relative mx-auto flex min-h-screen max-w-7xl items-center px-6 py-20 lg:px-12">
        <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div className="max-w-2xl">
            <span className="inline-flex rounded-full border border-cyan-400/30 bg-cyan-500/10 px-4 py-2 text-sm text-cyan-200">
              AI Thought Studio
            </span>
            <h1 className="mt-6 text-5xl font-semibold tracking-tight text-white sm:text-6xl">
              Write beautifully. Reflect deeply.
            </h1>
            <p className="mt-6 text-lg leading-8 text-slate-300">
              Capture your journaling, organize your ideas, and unlock instant writing support with a premium AI notebook built for clarity and creativity.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/signup"
                className="inline-flex items-center justify-center rounded-2xl bg-gradient-to-r from-cyan-500 to-violet-500 px-6 py-3 font-medium text-white transition hover:scale-[1.01]"
              >
                Start writing free
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center justify-center rounded-2xl border border-white/10 bg-white/5 px-6 py-3 font-medium text-slate-100 transition hover:bg-white/10"
              >
                Already a member?
              </Link>
            </div>
            <div className="mt-10 flex gap-8 text-sm text-slate-400">
              <div><span className="font-semibold text-white">24/7</span> AI support</div>
              <div><span className="font-semibold text-white">100%</span> private notes</div>
            </div>
          </div>

          <div className="relative">
            <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-cyan-500/15 via-transparent to-violet-500/15 blur-2xl" />
            <div className="relative rounded-3xl border border-white/10 bg-slate-950/70 p-5 shadow-2xl backdrop-blur-xl">
              <div className="rounded-2xl border border-white/10 bg-slate-900/80 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-[0.32em] text-cyan-300">Today</p>
                    <h3 className="mt-1 text-xl font-semibold text-white">Morning Reflection</h3>
                  </div>
                  <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs text-emerald-300">Saved</span>
                </div>
                <div className="mt-4 space-y-3 rounded-2xl bg-white/5 p-4">
                  <div className="h-2 w-2/3 rounded-full bg-white/10" />
                  <div className="h-2 w-1/2 rounded-full bg-white/10" />
                  <div className="h-2 w-full rounded-full bg-white/10" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function Home() {
  const router = useRouter();
  const [createName, setCreateName] = useState('');
  const [sessionTitle, setSessionTitle] = useState('');
  const [joinName, setJoinName] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCreateSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createName.trim() || !sessionTitle.trim()) {
      setError('Provide a display name and session title.');
      return;
    }

    setError(null);
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          hostName: createName.trim(),
          title: sessionTitle.trim()
        })
      });

      if (!res.ok) {
        throw new Error('Unable to create session');
      }

      const data = await res.json();
      router.push(`/session/${data.sessionId}?name=${encodeURIComponent(createName.trim())}`);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleJoinSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinName.trim() || !joinCode.trim()) {
      setError('Provide a display name and session code.');
      return;
    }

    setError(null);
    setIsSubmitting(true);
    try {
      router.push(`/session/${joinCode.trim()}?name=${encodeURIComponent(joinName.trim())}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-6 py-16">
        <section className="flex flex-col gap-6 text-center">
          <h1 className="text-4xl font-bold tracking-tight md:text-6xl">
            TriConnectAI
          </h1>
          <p className="mx-auto max-w-3xl text-lg text-slate-300">
            Real-time, AI-powered translation across sign language, speech, and text. Create a
            secure session and invite collaborators to communicate effortlessly across modalities.
          </p>
        </section>

        <section className="grid gap-8 rounded-3xl bg-slate-900/80 p-10 shadow-xl ring-1 ring-white/10 md:grid-cols-2">
          <form onSubmit={handleCreateSession} className="flex flex-col gap-4 rounded-2xl bg-slate-900/50 p-6">
            <h2 className="text-2xl font-semibold">Start a new session</h2>
            <p className="text-sm text-slate-400">
              Launch a session for inclusive meetings, classrooms, or support calls. Share the
              generated session code with your participants.
            </p>
            <label className="text-left text-sm font-medium text-slate-200" htmlFor="create-name">
              Your display name
            </label>
            <input
              id="create-name"
              value={createName}
              onChange={(e) => setCreateName(e.target.value)}
              className="rounded-xl border border-white/10 bg-slate-950/80 px-4 py-3 text-base text-slate-100 outline-none transition focus:border-primary-400 focus:ring-2 focus:ring-primary-500/40"
              placeholder="Alex Rivers"
            />
            <label className="text-left text-sm font-medium text-slate-200" htmlFor="session-title">
              Session title
            </label>
            <input
              id="session-title"
              value={sessionTitle}
              onChange={(e) => setSessionTitle(e.target.value)}
              className="rounded-xl border border-white/10 bg-slate-950/80 px-4 py-3 text-base text-slate-100 outline-none transition focus:border-primary-400 focus:ring-2 focus:ring-primary-500/40"
              placeholder="Global Accessibility Standup"
            />
            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-2 rounded-full bg-primary-500 px-6 py-3 text-center text-base font-semibold text-white transition hover:bg-primary-400 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? 'Creating…' : 'Create session'}
            </button>
          </form>

          <form onSubmit={handleJoinSession} className="flex flex-col gap-4 rounded-2xl bg-slate-900/50 p-6">
            <h2 className="text-2xl font-semibold">Join with a code</h2>
            <p className="text-sm text-slate-400">
              Already have an invite? Enter your name and the session code provided by the host to
              join instantly.
            </p>
            <label className="text-left text-sm font-medium text-slate-200" htmlFor="join-name">
              Your display name
            </label>
            <input
              id="join-name"
              value={joinName}
              onChange={(e) => setJoinName(e.target.value)}
              className="rounded-xl border border-white/10 bg-slate-950/80 px-4 py-3 text-base text-slate-100 outline-none transition focus:border-primary-400 focus:ring-2 focus:ring-primary-500/40"
              placeholder="Jordan Blake"
            />
            <label className="text-left text-sm font-medium text-slate-200" htmlFor="join-code">
              Session code
            </label>
            <input
              id="join-code"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              className="uppercase rounded-xl border border-white/10 bg-slate-950/80 px-4 py-3 text-base text-slate-100 outline-none transition focus:border-primary-400 focus:ring-2 focus:ring-primary-500/40"
              placeholder="TRI-0424"
            />
            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-2 rounded-full bg-slate-700 px-6 py-3 text-center text-base font-semibold text-white transition hover:bg-slate-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? 'Joining…' : 'Join session'}
            </button>
          </form>
        </section>

        {error && (
          <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
            {error}
          </div>
        )}

        <section className="grid gap-6 text-left md:grid-cols-3">
          {[
            {
              title: 'Tri-modal intelligence',
              description:
                'Leverage synchronized sign, speech, and text pipelines to keep conversations accessible for everyone in the room.'
            },
            {
              title: 'Realtime collaboration',
              description:
                'Host group sessions with live translation overlays, speaker timelines, and accessible session summaries.'
            },
            {
              title: 'AI-first architecture',
              description:
                'Designed to plug into leading ASR, NLP, and sign-language inference APIs for production-grade workflows.'
            }
          ].map((feature) => (
            <div key={feature.title} className="rounded-2xl border border-white/10 bg-slate-900/30 p-6">
              <h3 className="text-lg font-semibold text-white">{feature.title}</h3>
              <p className="mt-2 text-sm text-slate-400">{feature.description}</p>
            </div>
          ))}
        </section>
      </div>
    </main>
  );
}

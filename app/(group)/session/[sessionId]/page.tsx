'use client';

import { Suspense, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { SessionProvider, useSession } from '@/components/session-context';
import { ParticipantsPanel } from '@/components/participants-panel';
import { TranslationFeed } from '@/components/translation-feed';
import { TextComposer } from '@/components/text-composer';
import { AudioCapturePanel } from '@/components/audio-capture';
import { SignCapturePanel } from '@/components/sign-capture';

function SessionView() {
  const { participant, title, error } = useSession();
  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-slate-100">
      <header className="border-b border-white/10 bg-slate-950/80 backdrop-blur">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-6 py-5 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500">TriConnectAI session</p>
            <h1 className="text-2xl font-semibold text-white">{title ?? 'Live collaboration'}</h1>
          </div>
          <div className="rounded-full bg-white/5 px-4 py-2 text-xs font-semibold text-slate-200">
            Connected as <span className="text-white">{participant?.name ?? 'Participant'}</span>
          </div>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-7xl flex-1 gap-6 px-6 py-8 lg:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
        <div className="flex flex-col gap-6">
          {error && (
            <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
              {error}
            </div>
          )}
          <TranslationFeed />
          <div className="grid gap-6 lg:grid-cols-2">
            <SignCapturePanel />
            <AudioCapturePanel />
          </div>
          <TextComposer />
        </div>
        <ParticipantsPanel />
      </main>
    </div>
  );
}

function SessionProviderWrapper({ sessionId }: { sessionId: string }) {
  const searchParams = useSearchParams();
  const nameParam = searchParams.get('name');
  const [fallbackName] = useState(() => {
    const suffix = Math.floor(Math.random() * 899 + 100);
    return `Guest-${suffix}`;
  });
  const participantName = useMemo(() => nameParam?.trim() || fallbackName, [fallbackName, nameParam]);
  return (
    <SessionProvider sessionId={sessionId} participantName={participantName}>
      <SessionView />
    </SessionProvider>
  );
}

export default function SessionPage({ params }: { params: { sessionId: string } }) {
  return (
    <Suspense fallback={<div className="p-8 text-slate-400">Loading session…</div>}>
      <SessionProviderWrapper sessionId={params.sessionId} />
    </Suspense>
  );
}

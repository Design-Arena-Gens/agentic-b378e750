'use client';

import { useMemo } from 'react';
import { useSession } from './session-context';
import type { SessionMessage } from '@/lib/types';
import { timeAgo } from '@/lib/format';

const modalityStyles: Record<SessionMessage['modality'], string> = {
  text: 'bg-blue-500/10 text-blue-200 border-blue-500/30',
  audio: 'bg-emerald-500/10 text-emerald-200 border-emerald-500/30',
  sign: 'bg-violet-500/10 text-violet-200 border-violet-500/30'
};

const modalityLabel: Record<SessionMessage['modality'], string> = {
  text: 'Text',
  audio: 'Speech',
  sign: 'Sign language'
};

export function TranslationFeed() {
  const { messages } = useSession();

  const sortedMessages = useMemo(
    () => [...messages].sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
    [messages]
  );

  return (
    <section className="flex h-full flex-col gap-4 rounded-2xl border border-white/10 bg-slate-950/40 p-6">
      <header className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-white">Live translation feed</h2>
          <p className="text-sm text-slate-500">
            Real-time transcripts with AI-enhanced translations across modalities.
          </p>
        </div>
      </header>

      <div className="scrollbar-thin flex-1 overflow-y-auto rounded-xl bg-slate-900/40 p-4">
        <ul className="flex flex-col gap-4">
          {sortedMessages.map((message) => (
            <li
              key={message.id}
              className="rounded-2xl border border-white/5 bg-slate-900/60 p-4 shadow-inner"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-white">{message.participantName}</p>
                  <p className="mt-1 text-xs text-slate-400">
                    {timeAgo(message.createdAt)} · Confidence {(message.confidence * 100).toFixed(0)}%
                  </p>
                </div>
                <span
                  className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-wide ${modalityStyles[message.modality]}`}
                >
                  {modalityLabel[message.modality]}
                </span>
              </div>

              <div className="mt-3 space-y-2">
                <p className="text-sm text-slate-300">
                  <span className="font-semibold text-slate-200">Transcript:</span> {message.transcript}
                </p>
                <p className="text-base font-medium text-white">
                  <span className="text-sm uppercase tracking-wide text-slate-500">Translation</span>
                  <br />
                  {message.translation}
                </p>
              </div>
            </li>
          ))}

          {sortedMessages.length === 0 && (
            <li className="rounded-2xl border border-dashed border-white/10 bg-slate-900/30 p-6 text-center text-sm text-slate-500">
              Waiting for the first contribution. Choose a modality to start the conversation.
            </li>
          )}
        </ul>
      </div>
    </section>
  );
}

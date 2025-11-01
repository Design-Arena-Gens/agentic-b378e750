'use client';

import { useMemo } from 'react';
import { useSession } from './session-context';
import { timeAgo } from '@/lib/format';

export function ParticipantsPanel() {
  const { participants, joinCode, title } = useSession();

  const activeCount = useMemo(() => participants.length, [participants]);

  return (
    <aside className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-slate-900/40 p-6">
      <div>
        <p className="text-xs uppercase tracking-wide text-slate-500">Session</p>
        <h2 className="text-lg font-semibold text-white">{title ?? 'TriConnectAI Session'}</h2>
      </div>

      <div className="flex items-center justify-between rounded-xl bg-slate-900/90 px-4 py-3">
        <div>
          <p className="text-xs text-slate-500">Join code</p>
          <p className="font-mono text-sm font-semibold tracking-wide text-primary-300">
            {joinCode ?? '···'}
          </p>
        </div>
        <span className="rounded-full bg-primary-500/20 px-3 py-1 text-xs font-semibold text-primary-200">
          {activeCount} online
        </span>
      </div>

      <div className="flex flex-col gap-3">
        <p className="text-xs uppercase tracking-wide text-slate-500">Participants</p>
        <ul className="flex flex-col gap-2">
          {participants.map((participant) => (
            <li
              key={participant.id}
              className="flex items-center justify-between rounded-xl border border-white/5 bg-slate-900/60 px-3 py-2"
            >
              <div>
                <p className="text-sm font-medium text-white">{participant.name}</p>
                <p className="text-xs text-slate-500">
                  Joined {timeAgo(participant.joinedAt)}
                  {participant.isHost ? ' · Host' : ''}
                </p>
              </div>
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}

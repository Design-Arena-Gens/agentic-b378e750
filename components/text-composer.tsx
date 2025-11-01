'use client';

import { FormEvent, useState } from 'react';
import { useSession } from './session-context';

export function TextComposer() {
  const { sendMessage, isReady } = useSession();
  const [value, setValue] = useState('');
  const [isSending, setIsSending] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!value.trim()) return;
    setIsSending(true);
    try {
      await sendMessage('text', { text: value.trim() });
      setValue('');
    } catch (error) {
      console.error(error);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-slate-950/40 p-6"
    >
      <div>
        <h3 className="text-lg font-semibold text-white">Text input</h3>
        <p className="text-sm text-slate-500">
          Type messages to instantly share live translations with every participant.
        </p>
      </div>
      <textarea
        value={value}
        onChange={(event) => setValue(event.target.value)}
        rows={4}
        className="min-h-[120px] w-full rounded-2xl border border-white/10 bg-slate-900/60 px-4 py-3 text-base text-slate-100 outline-none transition focus:border-primary-400 focus:ring-2 focus:ring-primary-500/40"
        placeholder="Share updates, drop resources, or provide captions for sign language contributions"
      />
      <div className="flex items-center justify-between">
        <p className="text-xs text-slate-500">Supports markdown-style emphasis and emoji 🙌</p>
        <button
          type="submit"
          disabled={!isReady || isSending}
          className="rounded-full bg-emerald-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSending ? 'Sending…' : 'Send message'}
        </button>
      </div>
    </form>
  );
}

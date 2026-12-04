'use client';

import { useState } from 'react';

export function AcceptQuote({ quoteId, alreadyWon }: { quoteId: string; alreadyWon: boolean }) {
  const [done, setDone] = useState(alreadyWon);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function accept() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/public/quote-accept', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quote_id: quoteId }),
      });
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(body.error || 'Could not accept this quote.');
        return;
      }
      setDone(true);
    } catch {
      setError('Could not accept this quote.');
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900">
        Accepted. The company has this job marked won and will be in touch about the deposit.
      </p>
    );
  }

  return (
    <div>
      <button
        type="button"
        onClick={accept}
        disabled={busy}
        className="w-full rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white disabled:opacity-60"
      >
        {busy ? 'Saving…' : 'Accept this quote'}
      </button>
      {error ? <p className="mt-2 text-sm text-red-700">{error}</p> : null}
    </div>
  );
}

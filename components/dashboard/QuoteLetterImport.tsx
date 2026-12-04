'use client';

import { useState } from 'react';
import { quoteTextToTemplate, type QuoteLetterHit } from '@/lib/quote-letter-import';

export function QuoteLetterImport({ onUse }: { onUse: (template: string) => void }) {
  const [paste, setPaste] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [template, setTemplate] = useState<string | null>(null);
  const [found, setFound] = useState<QuoteLetterHit[]>([]);

  function showResult(nextTemplate: string, hits: QuoteLetterHit[]) {
    setTemplate(nextTemplate);
    setFound(hits);
    setError(null);
  }

  function usePasted() {
    const text = paste.trim();
    if (!text) {
      setError('Paste the quote first, or choose a file.');
      return;
    }
    const result = quoteTextToTemplate(text);
    showResult(result.template, result.found);
  }

  async function onFile(file: File | null) {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      if (file.name.toLowerCase().endsWith('.txt') || file.type.startsWith('text/')) {
        const text = await file.text();
        const result = quoteTextToTemplate(text);
        showResult(result.template, result.found);
        return;
      }
      const body = new FormData();
      body.set('file', file);
      const res = await fetch('/api/contractor/quote-letter-import', { method: 'POST', body });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(typeof data.error === 'string' ? data.error : 'Could not read that file.');
      showResult(String(data.template || ''), Array.isArray(data.found) ? data.found : []);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not read that file.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-base font-semibold text-slate-900">Start from a quote you already send</h2>
      <p className="mt-1 text-sm leading-relaxed text-slate-600">
        Paste it, or upload the PDF or Word file. Your sentences stay. The customer name, address, footage, and prices become fields that change on every job.
      </p>
      <textarea
        value={paste}
        onChange={(e) => setPaste(e.target.value)}
        rows={6}
        placeholder={'Prepared for: Jane Smith\nLocation: 24 Sussex Dr, Ottawa\nTotal: $6,102.00'}
        className="mt-3 w-full resize-y rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20"
      />
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={usePasted}
          className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-500"
        >
          Use this text
        </button>
        <label className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50">
          {busy ? 'Reading file…' : 'Upload PDF or Word'}
          <input
            type="file"
            accept=".pdf,.docx,.txt,application/pdf,text/plain"
            className="sr-only"
            disabled={busy}
            onChange={(e) => {
              const file = e.target.files?.[0] ?? null;
              e.target.value = '';
              void onFile(file);
            }}
          />
        </label>
      </div>
      {error && <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      {template != null && (
        <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-sm font-semibold text-slate-900">
            {found.length
              ? `Ready. These will change on each job: ${found.map((hit) => hit.label).join(', ')}.`
              : 'Your wording is ready. Nothing obvious was swapped. You can still add the total with the buttons below.'}
          </p>
          <pre className="mt-2 max-h-48 overflow-auto whitespace-pre-wrap text-sm leading-relaxed text-slate-800">{template}</pre>
          <button
            type="button"
            onClick={() => onUse(template)}
            className="mt-3 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Put this in the letter
          </button>
          <p className="mt-2 text-xs text-slate-500">Nothing is stored until you press Save.</p>
        </div>
      )}
    </div>
  );
}

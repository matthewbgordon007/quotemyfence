'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

const STEPS = [
  { id: 'new', label: 'New' },
  { id: 'contacted', label: 'Called' },
  { id: 'quoted', label: 'Quoted' },
  { id: 'closed', label: 'Closed' },
] as const;

export function SupplyLeadActions({ id, status }: { id: string; status: string }) {
  const router = useRouter();
  const [current, setCurrent] = useState(status);
  const [saving, setSaving] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function setStatus(next: string) {
    setSaving(next);
    setError(null);
    try {
      const res = await fetch(`/api/supplier/supply-leads/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: next }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error || 'Could not update');
      setCurrent(next);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not update');
    } finally {
      setSaving(null);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {STEPS.map((step) => (
          <button
            key={step.id}
            type="button"
            disabled={saving != null}
            onClick={() => void setStatus(step.id)}
            className={`rounded-full px-4 py-2 text-sm font-semibold ${
              current === step.id ? 'bg-slate-950 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {saving === step.id ? 'Saving…' : step.label}
          </button>
        ))}
      </div>
      {error ? <p className="mt-2 text-sm font-medium text-red-600">{error}</p> : null}
    </div>
  );
}

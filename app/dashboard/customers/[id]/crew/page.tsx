'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { DOUBLE_GATE_OPENING_FT, SINGLE_GATE_OPENING_FT, billedFeetScale, gateOpeningFeet } from '@/lib/billed-feet';

type CrewData = {
  customer: { first_name: string; last_name: string; phone: string | null } | null;
  property: { formatted_address: string | null } | null;
  fence: { total_length_ft: number } | null;
  segments: { length_ft?: number }[];
  gates: { gate_type: string; quantity: number }[];
  designSummary: string | null;
};

export default function CrewSheetPage() {
  const params = useParams();
  const id = params.id as string;
  const [data, setData] = useState<CrewData | null>(null);
  const [company, setCompany] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch(`/api/contractor/customers/${id}`).then((r) => (r.ok ? r.json() : null)),
      fetch('/api/contractor/me').then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([lead, me]) => {
        if (cancelled) return;
        if (!lead) {
          setError('This lead could not be opened.');
          return;
        }
        setData(lead as CrewData);
        setCompany(typeof me?.company_name === 'string' ? me.company_name : '');
      })
      .catch(() => {
        if (!cancelled) setError('This lead could not be opened.');
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (error) {
    return <p className="p-6 text-sm text-slate-600">{error}</p>;
  }
  if (!data) {
    return <p className="p-6 text-sm text-slate-500">Loading the crew sheet…</p>;
  }

  const drawn = (data.segments || []).reduce((sum, seg) => sum + (Number(seg.length_ft) || 0), 0);
  const drawnTotal = drawn > 0 ? drawn : Number(data.fence?.total_length_ft) || 0;
  const singles = (data.gates || [])
    .filter((g) => g.gate_type === 'single')
    .reduce((sum, g) => sum + (Number(g.quantity) || 0), 0);
  const doubles = (data.gates || [])
    .filter((g) => g.gate_type === 'double')
    .reduce((sum, g) => sum + (Number(g.quantity) || 0), 0);
  const opening = Math.min(drawnTotal, gateOpeningFeet(singles, doubles));
  const billed = drawnTotal * billedFeetScale(drawnTotal, opening);
  const name = data.customer ? `${data.customer.first_name} ${data.customer.last_name}`.trim() : 'Job';

  return (
    <div className="mx-auto max-w-xl bg-white p-6 text-slate-900 print:max-w-none print:p-0">
      <div className="mb-6 flex items-center justify-between gap-3 print:hidden">
        <Link href={`/dashboard/customers/${id}`} className="text-sm font-semibold text-blue-700">
          Back to the lead
        </Link>
        <button
          type="button"
          onClick={() => window.print()}
          className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
        >
          Print
        </button>
      </div>
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{company || 'Crew sheet'}</p>
      <h1 className="mt-1 text-2xl font-bold">{name}</h1>
      <p className="mt-1 text-base">{data.property?.formatted_address || 'No address yet'}</p>
      {data.customer?.phone ? <p className="mt-1 text-sm">Phone {data.customer.phone}</p> : null}
      <dl className="mt-6 space-y-3 text-sm">
        <div className="flex justify-between gap-4 border-b border-slate-200 py-2">
          <dt className="text-slate-500">Fence</dt>
          <dd className="text-right font-semibold">{data.designSummary || 'Not chosen yet'}</dd>
        </div>
        <div className="flex justify-between gap-4 border-b border-slate-200 py-2">
          <dt className="text-slate-500">Drawn</dt>
          <dd className="font-semibold tabular-nums">{drawnTotal.toFixed(0)} ft</dd>
        </div>
        <div className="flex justify-between gap-4 border-b border-slate-200 py-2">
          <dt className="text-slate-500">Billed (gates taken out)</dt>
          <dd className="font-semibold tabular-nums">{billed.toFixed(0)} ft</dd>
        </div>
        <div className="flex justify-between gap-4 border-b border-slate-200 py-2">
          <dt className="text-slate-500">Gates</dt>
          <dd className="text-right font-semibold">
            {singles + doubles === 0
              ? 'None'
              : [
                  singles ? `${singles} single (${SINGLE_GATE_OPENING_FT} ft)` : '',
                  doubles ? `${doubles} double (${DOUBLE_GATE_OPENING_FT} ft)` : '',
                ]
                  .filter(Boolean)
                  .join(', ')}
          </dd>
        </div>
      </dl>
      {(data.segments || []).length > 0 ? (
        <ol className="mt-6 space-y-1 text-sm">
          {data.segments.map((seg, i) => (
            <li key={i}>
              Line {i + 1}: {Number(seg.length_ft || 0).toFixed(1)} ft
            </li>
          ))}
        </ol>
      ) : null}
    </div>
  );
}

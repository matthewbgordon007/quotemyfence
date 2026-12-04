'use client';

import { useMemo, useState } from 'react';
import type { SupplyProduct } from '@/lib/supply-catalog';
import { supplyProductTitle } from '@/lib/supply-catalog';

function Stepper({
  label,
  hint,
  value,
  onChange,
}: {
  label: string;
  hint: string;
  value: number;
  onChange: (next: number) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl bg-white/5 px-4 py-3 ring-1 ring-white/10">
      <div>
        <p className="text-sm font-semibold text-white">{label}</p>
        <p className="text-xs text-white/45">{hint}</p>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onChange(Math.max(0, value - 1))}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-lg text-white hover:bg-white/20"
          aria-label={`Fewer ${label}`}
        >
          −
        </button>
        <span className="w-7 text-center text-xl font-semibold tabular-nums">{value}</span>
        <button
          type="button"
          onClick={() => onChange(Math.min(40, value + 1))}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-lg font-semibold text-slate-900 hover:bg-white/90"
          aria-label={`More ${label}`}
        >
          +
        </button>
      </div>
    </div>
  );
}

export function SupplyQuoteForm({
  slug,
  companyName,
  accent,
  products,
}: {
  slug: string;
  companyName: string;
  accent: string;
  products: SupplyProduct[];
}) {
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [feet, setFeet] = useState('');
  const [singleGates, setSingleGates] = useState(0);
  const [doubleGates, setDoubleGates] = useState(0);
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [website, setWebsite] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [badPhotos, setBadPhotos] = useState<Set<string>>(new Set());

  const types = useMemo(
    () => Array.from(new Set(products.map((p) => p.typeName))).sort((a, b) => a.localeCompare(b)),
    [products],
  );
  const selected = products.find((p) => p.id === selectedId) || null;
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (typeFilter && p.typeName !== typeFilter) return false;
      if (!q) return true;
      return p.search.includes(q);
    });
  }, [products, query, typeFilter]);
  const showAll = Boolean(query.trim() || typeFilter);
  const visible = showAll ? filtered.slice(0, 24) : filtered.slice(0, 8);
  const feetNumber = Number(feet);
  const feetOk = Number.isFinite(feetNumber) && feetNumber > 0;
  const gateLine = [
    singleGates ? `${singleGates} single` : null,
    doubleGates ? `${doubleGates} double` : null,
  ].filter(Boolean).join(' · ');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!selected) {
      setError('Pick a product.');
      return;
    }
    setSending(true);
    try {
      const res = await fetch('/api/public/supply-lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug,
          colour_option_id: selected.id,
          linear_ft: feetNumber,
          single_gate_qty: singleGates,
          double_gate_qty: doubleGates,
          contact_name: name,
          company_name: company,
          email,
          phone,
          job_address: address,
          notes,
          website,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error || 'Could not send that job.');
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send that job.');
    } finally {
      setSending(false);
    }
  }

  if (products.length === 0) {
    return (
      <div className="rounded-3xl bg-white p-8 text-slate-700">
        <p className="text-lg font-semibold text-slate-900">{companyName} is setting up their catalog.</p>
        <p className="mt-2">Check back once their products are live, or call them directly.</p>
      </div>
    );
  }

  if (sent && selected) {
    return (
      <div className="rounded-[2rem] bg-white p-8 text-slate-900 shadow-2xl sm:p-12">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-700">On their desk</p>
        <h2 className="mt-3 text-4xl font-semibold tracking-tight">They have the job.</h2>
        <p className="mt-4 text-2xl font-semibold tabular-nums">{feetOk ? `${feetNumber} ft` : 'Your job'}</p>
        <p className="mt-1 text-lg text-slate-600">{supplyProductTitle(selected)}</p>
        {gateLine ? <p className="mt-1 text-slate-600">{gateLine}</p> : null}
        <p className="mt-6 max-w-lg text-slate-600">
          {companyName} will price the materials on their own sheet and get back to you. This is a supply quote, not an installed fence price.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={(e) => void submit(e)} className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} className="hidden" aria-hidden />

      <div className="space-y-6">
        <section className="rounded-[2rem] bg-white p-5 text-slate-900 shadow-2xl shadow-black/30 sm:p-7">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Catalog</p>
              <h2 className="mt-1 text-2xl font-semibold tracking-tight">What are you building?</h2>
            </div>
            <p className="text-sm text-slate-400">{products.length} products</p>
          </div>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Try adobe, pvc, chain link…"
            className="mt-5 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-base outline-none focus:border-slate-900 focus:bg-white"
          />
          {types.length > 1 ? (
            <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
              <button type="button" onClick={() => setTypeFilter(null)} className={`shrink-0 rounded-full px-3 py-1.5 text-sm font-semibold ${typeFilter == null ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'}`}>All</button>
              {types.map((type) => (
                <button key={type} type="button" onClick={() => setTypeFilter(type)} className={`shrink-0 rounded-full px-3 py-1.5 text-sm font-semibold ${typeFilter === type ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'}`}>{type}</button>
              ))}
            </div>
          ) : null}
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {visible.length === 0 ? (
              <li className="col-span-full py-10 text-center text-sm text-slate-500">Nothing in the catalog matches that.</li>
            ) : visible.map((product) => {
              const active = product.id === selectedId;
              return (
                <li key={product.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(product.id)}
                    className={`w-full overflow-hidden rounded-3xl border text-left transition ${active ? 'border-slate-900 ring-2 ring-slate-900' : 'border-slate-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-lg'}`}
                  >
                    <div className="relative h-28 bg-slate-100">
                      {product.photoUrl && !badPhotos.has(product.id) ? (
                        <img
                          src={product.photoUrl}
                          alt=""
                          className="h-full w-full object-cover"
                          onError={() => setBadPhotos((prev) => new Set(prev).add(product.id))}
                        />
                      ) : (
                        <div className="flex h-full items-end p-3 text-sm font-semibold text-white" style={{ background: `linear-gradient(145deg, ${accent}, #0f172a)` }}>
                          {product.colourName}
                        </div>
                      )}
                      {active ? <span className="absolute right-3 top-3 rounded-full bg-slate-900 px-2 py-1 text-[11px] font-semibold text-white">Selected</span> : null}
                    </div>
                    <div className="p-3.5">
                      <p className="font-semibold leading-snug">{product.colourName}</p>
                      <p className="mt-0.5 text-sm text-slate-500">{product.typeName} · {product.styleName}</p>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
          {!showAll && filtered.length > visible.length ? (
            <p className="mt-4 text-sm text-slate-500">Search to see the other {filtered.length - visible.length}.</p>
          ) : null}
        </section>

        <section className="rounded-[2rem] bg-white/5 p-5 ring-1 ring-white/10 sm:p-7">
          <h2 className="text-2xl font-semibold tracking-tight">How big is the job?</h2>
          <label className="mt-4 block text-sm text-white/50">Linear feet</label>
          <input
            inputMode="decimal"
            value={feet}
            onChange={(e) => setFeet(e.target.value.replace(/[^0-9.]/g, ''))}
            placeholder="158"
            className="mt-2 w-full bg-transparent text-6xl font-semibold tabular-nums tracking-tight text-white outline-none placeholder:text-white/20"
          />
          <div className="mt-4 grid gap-3">
            <Stepper label="Single gates" hint="Walk gates" value={singleGates} onChange={setSingleGates} />
            <Stepper label="Double gates" hint="Drive gates" value={doubleGates} onChange={setDoubleGates} />
          </div>
        </section>

        <section className="rounded-[2rem] bg-white p-5 text-slate-900 sm:p-7">
          <h2 className="text-2xl font-semibold tracking-tight">Who should they call?</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="text-sm font-medium text-slate-500">Name
              <input required value={name} onChange={(e) => setName(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 text-base text-slate-900 outline-none focus:border-slate-900" />
            </label>
            <label className="text-sm font-medium text-slate-500">Company
              <input value={company} onChange={(e) => setCompany(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 text-base text-slate-900 outline-none focus:border-slate-900" />
            </label>
            <label className="text-sm font-medium text-slate-500">Email
              <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 text-base text-slate-900 outline-none focus:border-slate-900" />
            </label>
            <label className="text-sm font-medium text-slate-500">Phone
              <input value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 text-base text-slate-900 outline-none focus:border-slate-900" />
            </label>
          </div>
          <label className="mt-3 block text-sm font-medium text-slate-500">Job address, if you have it
            <input value={address} onChange={(e) => setAddress(e.target.value)} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 text-base text-slate-900 outline-none focus:border-slate-900" />
          </label>
          <label className="mt-3 block text-sm font-medium text-slate-500">Anything they should know
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-3 text-base text-slate-900 outline-none focus:border-slate-900" />
          </label>
        </section>
      </div>

      <aside className="lg:sticky lg:top-6">
        <div className="rounded-[2rem] bg-white p-6 text-slate-900 shadow-2xl shadow-black/40">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">This job</p>
          <p className="mt-3 text-5xl font-semibold tabular-nums tracking-tight">{feetOk ? feetNumber : '—'}</p>
          <p className="text-sm font-medium text-slate-400">linear feet</p>
          <p className="mt-5 text-lg font-semibold leading-snug">{selected ? supplyProductTitle(selected) : 'Pick a product'}</p>
          <p className="mt-2 text-sm text-slate-500">{gateLine || 'No gates yet'}</p>
          {name ? <p className="mt-4 text-sm text-slate-700">{name}{company ? ` · ${company}` : ''}</p> : null}
          {error ? <p className="mt-4 text-sm font-semibold text-red-600">{error}</p> : null}
          <button
            type="submit"
            disabled={sending}
            className="mt-6 flex w-full items-center justify-center rounded-2xl px-4 py-4 text-base font-semibold text-white disabled:opacity-60"
            style={{ background: accent }}
          >
            {sending ? 'Sending…' : `Send to ${companyName}`}
          </button>
          <p className="mt-3 text-center text-xs leading-relaxed text-slate-400">
            They use their own material sheet. You are asking for supply pricing, not an install quote.
          </p>
        </div>
      </aside>
    </form>
  );
}

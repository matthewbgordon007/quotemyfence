import { createClient } from '@supabase/supabase-js';
import { notFound } from 'next/navigation';
import { AcceptQuote } from './AcceptQuote';

function money(n: number): string {
  return n.toLocaleString('en-CA', { style: 'currency', currency: 'CAD' });
}

export default async function PublicQuotePage({ params }: { params: Promise<{ quoteId: string }> }) {
  const { quoteId } = await params;
  const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);

  const { data: quote } = await admin
    .from('saved_quotes')
    .select('id, quote_text, grand_total, quote_session_id, created_at')
    .eq('id', quoteId)
    .maybeSingle();
  if (!quote) notFound();

  const { data: session } = await admin
    .from('quote_sessions')
    .select('id, lead_status, contractor_id')
    .eq('id', quote.quote_session_id)
    .maybeSingle();
  if (!session) notFound();

  const [{ data: customer }, { data: property }, { data: contractor }] = await Promise.all([
    admin.from('customers').select('first_name, last_name').eq('quote_session_id', session.id).maybeSingle(),
    admin.from('properties').select('formatted_address').eq('quote_session_id', session.id).maybeSingle(),
    admin
      .from('contractors')
      .select('company_name, phone, quote_deposit_pct')
      .eq('id', session.contractor_id)
      .maybeSingle(),
  ]);

  const total = Number(quote.grand_total) || 0;
  const pctRaw = Number(contractor?.quote_deposit_pct);
  const pct = Number.isFinite(pctRaw) ? Math.max(0, Math.min(100, pctRaw)) : 10;
  const deposit = total * (pct / 100);
  const closed = session.lead_status === 'lost';
  const name = customer ? `${customer.first_name} ${customer.last_name}`.trim() : '';

  return (
    <main className="mx-auto min-h-screen max-w-2xl bg-white px-5 py-10 text-slate-900">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
        {contractor?.company_name || 'Fence quote'}
      </p>
      <h1 className="mt-2 text-2xl font-bold">Your fence quote</h1>
      {name ? <p className="mt-2 text-sm text-slate-600">Prepared for {name}</p> : null}
      {property?.formatted_address ? <p className="text-sm text-slate-600">{property.formatted_address}</p> : null}
      <p className="mt-6 text-3xl font-bold tabular-nums">{money(total)}</p>
      <p className="mt-1 text-sm text-slate-600">
        Deposit due if you accept: {money(deposit)} ({pct}%)
      </p>
      <pre className="mt-6 whitespace-pre-wrap rounded-2xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-800">
        {quote.quote_text}
      </pre>
      <div className="mt-6">
        {closed ? (
          <p className="rounded-xl bg-slate-100 px-4 py-3 text-sm text-slate-700">This quote is closed.</p>
        ) : (
          <AcceptQuote quoteId={quote.id} alreadyWon={session.lead_status === 'won'} />
        )}
      </div>
      {contractor?.phone ? (
        <p className="mt-6 text-sm text-slate-500">Questions: {contractor.phone}</p>
      ) : null}
    </main>
  );
}

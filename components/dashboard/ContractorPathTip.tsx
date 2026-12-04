import Link from 'next/link';
import { CONTRACTOR_PAGE_TIP, CONTRACTOR_PATH, type ContractorPathId } from '@/lib/contractor-path';

export function ContractorPathCards() {
  return (
    <div className="mt-6">
      <p className="text-sm font-semibold text-slate-900">Do the job in this order</p>
      <p className="mt-1 max-w-2xl text-sm text-slate-600">
        One pass is enough. Products, then the letter, then a lead, then send the price. A sketch stays on the lead when a job needs one.
      </p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {CONTRACTOR_PATH.map((item) => (
          <Link
            key={item.id}
            href={item.href}
            className="rounded-2xl border bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            style={{ borderColor: 'var(--dashboard-line)' }}
          >
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Step {item.step}</p>
            <p className="mt-1 font-semibold text-slate-900">{item.title}</p>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">{item.body}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function ContractorPathTip({ page }: { page: ContractorPathId }) {
  const tip = CONTRACTOR_PAGE_TIP[page];
  return (
    <div
      className="mb-4 flex flex-col gap-2 rounded-2xl border bg-white/90 px-4 py-3 shadow-sm sm:flex-row sm:items-center sm:justify-between"
      style={{ borderColor: 'var(--dashboard-line)' }}
    >
      <p className="text-sm leading-relaxed text-slate-700">
        <span className="font-semibold text-slate-900">{tip.kicker}. </span>
        {tip.here}
      </p>
      <Link href={tip.nextHref} className="shrink-0 text-sm font-semibold text-blue-700 hover:text-blue-600">
        {tip.nextLabel} →
      </Link>
    </div>
  );
}

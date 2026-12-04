'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useRouter } from 'next/navigation';
import { matchHelpStyles, parseHelpRequest, type HelpPriceField } from '@/lib/help-assistant';

type Message = { from: 'you' | 'help'; text: string };

const SUGGESTIONS = [
  'How does a customer send a quote?',
  'Why is the price a range?',
  'When do emails go out?',
  'How do I add my whole catalog?',
  'How do suppliers get a material list?',
];

function priceBody(styleId: string, field: HelpPriceField, amount: number) {
  const pair = (low: string, high: string) => ({ fence_style_id: styleId, [low]: amount, [high]: amount });
  if (field === 'single_gate') return pair('single_gate_low', 'single_gate_high');
  if (field === 'double_gate') return pair('double_gate_low', 'double_gate_high');
  if (field === 'removal') return pair('removal_price_per_ft_low', 'removal_price_per_ft_high');
  if (field === 'minimum') return pair('minimum_job_low', 'minimum_job_high');
  return pair('base_price_per_ft_low', 'base_price_per_ft_high');
}

export function HelpAssistant({
  accountType,
  isAdmin,
}: {
  accountType?: string | null;
  isAdmin: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      from: 'help',
      text: 'Ask anything about quoting, leads, products, prices, emails, drawings, or suppliers. I can also open a page or change a style price.',
    },
  ]);

  async function applyPrice(styleQuery: string, amount: number, field: HelpPriceField) {
    if (!isAdmin) return 'Only an owner or admin can change prices. I can still open the page for you.';
    const response = await fetch('/api/contractor/product-hierarchy', { cache: 'no-store' });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) return 'I could not read the product list.';
    const styles = (data.fenceStyles || []) as { id: string; style_name: string; fence_type_id: string }[];
    const types = (data.fenceTypes || []) as { id: string; name: string }[];
    const matches = matchHelpStyles(styleQuery, styles, types);
    if (matches.length === 0) return `I could not find a style called “${styleQuery}”. Open Products and check the style name.`;
    if (matches.length > 1) {
      const names = matches.slice(0, 5).map((style) => {
        const type = types.find((item) => item.id === style.fence_type_id)?.name;
        return type ? `${type} ${style.style_name}` : style.style_name;
      });
      return `More than one style matches. Say the type as well, for example “Change the price of ${names[0]} to ${amount}”. Matches: ${names.join(', ')}.`;
    }
    const style = matches[0];
    const saved = await fetch('/api/contractor/product-hierarchy/style-pricing', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(priceBody(style.id, field, amount)),
    });
    const savedBody = await saved.json().catch(() => ({}));
    if (!saved.ok) return savedBody.error || 'That price could not be saved.';
    const type = types.find((item) => item.id === style.fence_type_id)?.name;
    const label = type ? `${type} · ${style.style_name}` : style.style_name;
    router.push('/dashboard/products');
    router.refresh();
    return `Updated ${label} to $${amount.toFixed(2)}. Opening Products so you can see it.`;
  }

  async function ask(text: string) {
    const trimmed = text.trim();
    if (!trimmed || busy) return;
    setDraft('');
    setMessages((prev) => [...prev, { from: 'you', text: trimmed }]);
    setBusy(true);
    try {
      const action = parseHelpRequest(trimmed, { accountType });
      let say = action.say;
      if (action.kind === 'navigate') router.push(action.href);
      if (action.kind === 'price') say = await applyPrice(action.styleQuery, action.amount, action.field);
      setMessages((prev) => [...prev, { from: 'help', text: say }]);
    } catch {
      setMessages((prev) => [...prev, { from: 'help', text: 'Something went wrong on that one. Try the page from the menu.' }]);
    } finally {
      setBusy(false);
    }
  }

  if (!mounted) return null;

  return createPortal(
    <div className="fixed bottom-24 right-4 z-[70] md:bottom-6 md:right-6">
      {open && (
        <div className="mb-3 flex h-[min(32rem,70vh)] w-[min(24rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-slate-900">Get help</p>
              <p className="text-xs text-slate-500">Answers questions about this account. No outside service.</p>
            </div>
            <button type="button" onClick={() => setOpen(false)} className="text-sm font-semibold text-slate-500 hover:text-slate-800">
              Close
            </button>
          </div>
          <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
            {messages.map((message, index) => (
              <p
                key={`${message.from}-${index}`}
                className={`max-w-[95%] rounded-2xl px-3 py-2 text-sm leading-relaxed ${
                  message.from === 'you' ? 'ml-auto bg-slate-900 text-white' : 'bg-slate-100 text-slate-800'
                }`}
              >
                {message.text}
              </p>
            ))}
            {messages.length < 3 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => void ask(suggestion)}
                    className="rounded-full bg-slate-100 px-3 py-1.5 text-left text-xs font-semibold text-slate-700 hover:bg-slate-200"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}
          </div>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void ask(draft);
            }}
            className="flex gap-2 border-t border-slate-100 p-3"
          >
            <input
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="How do I see my leads?"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              disabled={busy}
              className="shrink-0 rounded-xl bg-slate-900 px-3 py-2 text-sm font-semibold text-white disabled:opacity-60"
            >
              {busy ? '…' : 'Send'}
            </button>
          </form>
        </div>
      )}
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="rounded-full bg-slate-900 px-4 py-3 text-sm font-semibold text-white shadow-lg hover:bg-slate-800"
      >
        {open ? 'Hide help' : 'Get help'}
      </button>
    </div>,
    document.body
  );
}

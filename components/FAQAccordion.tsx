'use client';

import { useState } from 'react';

interface FAQItem {
  question: string;
  answer: string;
}

interface FAQAccordionProps {
  items: FAQItem[];
}

export function FAQAccordion({ items }: FAQAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="mx-auto max-w-2xl space-y-3">
      {items.map((item, i) => (
        <div key={i} className="overflow-hidden rounded-[1.4rem] bg-white/80 shadow-[0_14px_36px_-24px_rgba(37,99,235,0.55)]">
          <button
            type="button"
            onClick={() => setOpenIndex(openIndex === i ? null : i)}
            className="flex w-full items-center justify-between px-6 py-5 text-left text-lg font-medium text-slate-950"
          >
            <span>{item.question}</span>
            <span
              className={`ml-4 shrink-0 font-serif text-2xl font-normal text-blue-500 transition-transform duration-200 ${
                openIndex === i ? 'rotate-45' : ''
              }`}
            >
              +
            </span>
          </button>
          {openIndex === i && (
            <p className="px-6 pb-5 leading-relaxed text-slate-600">{item.answer}</p>
          )}
        </div>
      ))}
    </div>
  );
}

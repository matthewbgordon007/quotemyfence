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
    <div className="w-full space-y-3">
      {items.map((item, i) => (
        <div key={i} className="overflow-hidden rounded-[1.4rem] bg-white/85 shadow-[0_14px_36px_-24px_rgba(20,22,28,0.25)]">
          <button
            type="button"
            aria-expanded={openIndex === i}
            onClick={() => setOpenIndex(openIndex === i ? null : i)}
            className="flex w-full items-center justify-between px-7 py-6 text-left text-xl font-medium text-slate-950 lg:px-8 lg:py-7 lg:text-2xl"
          >
            <span>{item.question}</span>
            <span
              className={`ml-4 shrink-0 font-sans text-2xl font-light text-slate-400 transition-transform duration-200 ${
                openIndex === i ? 'rotate-45' : ''
              }`}
            >
              +
            </span>
          </button>
          {openIndex === i && (
            <p className="px-7 pb-6 text-lg leading-relaxed text-slate-600 lg:px-8 lg:pb-7">{item.answer}</p>
          )}
        </div>
      ))}
    </div>
  );
}

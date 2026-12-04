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
    <div className="mx-auto max-w-2xl divide-y divide-zinc-200 border-y border-zinc-200">
      {items.map((item, i) => (
        <div key={i}>
          <button
            type="button"
            onClick={() => setOpenIndex(openIndex === i ? null : i)}
            className="flex w-full items-center justify-between py-5 text-left text-lg font-medium text-zinc-950"
          >
            <span>{item.question}</span>
            <span
              className={`ml-4 shrink-0 font-serif text-2xl font-normal text-zinc-400 transition-transform duration-200 ${
                openIndex === i ? 'rotate-45' : ''
              }`}
            >
              +
            </span>
          </button>
          {openIndex === i && (
            <p className="pb-5 leading-relaxed text-zinc-600">{item.answer}</p>
          )}
        </div>
      ))}
    </div>
  );
}

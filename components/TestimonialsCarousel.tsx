'use client';

import { useEffect, useState } from 'react';
import { TiltCard } from '@/components/TiltCard';

type Testimonial = {
  quote: string;
  name: string;
  role: string;
  avatar: string;
};

export function TestimonialsCarousel({ items }: { items: Testimonial[] }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setIndex((v) => (v + 1) % items.length), 4500);
    return () => clearInterval(id);
  }, [items.length]);

  return (
    <div className="mt-8 sm:mt-12">
      <div className="grid gap-6 md:grid-cols-3">
        {items.map((t, i) => {
          const active = i === index;
          return (
            <TiltCard key={t.name} className={`${active ? 'scale-[1.02]' : 'scale-100 opacity-80'} transition-all`}>
              <div className={`rounded-3xl border p-6 ${active ? 'border-zinc-900 bg-white' : 'border-zinc-200 bg-transparent'}`}>
                <p className="font-serif text-xl leading-snug text-zinc-800">&ldquo;{t.quote}&rdquo;</p>
                <div className="mt-6 flex items-center gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-zinc-950 text-sm font-medium text-white">{t.avatar}</div>
                  <div>
                    <p className="font-medium text-zinc-950">{t.name}</p>
                    <p className="text-sm text-zinc-500">{t.role}</p>
                  </div>
                </div>
              </div>
            </TiltCard>
          );
        })}
      </div>
      <div className="mt-4 flex justify-center gap-2">
        {items.map((_, i) => (
          <button
            key={i}
            onClick={() => setIndex(i)}
            className={`h-1.5 w-1.5 rounded-full ${i === index ? 'bg-zinc-950' : 'bg-zinc-300'}`}
            aria-label={`Go to testimonial ${i + 1}`}
          />
        ))}
      </div>
    </div>
  );
}


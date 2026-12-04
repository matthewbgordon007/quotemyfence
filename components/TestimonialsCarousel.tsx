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
              <div className={`rounded-[1.6rem] p-6 shadow-[0_18px_40px_-28px_rgba(37,99,235,0.55)] ${active ? 'bg-white' : 'bg-white/60'}`}>
                <p className="font-serif text-xl leading-snug text-slate-800">&ldquo;{t.quote}&rdquo;</p>
                <div className="mt-6 flex items-center gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-500 text-sm font-medium text-white">{t.avatar}</div>
                  <div>
                    <p className="font-medium text-slate-950">{t.name}</p>
                    <p className="text-sm text-slate-500">{t.role}</p>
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
            className={`h-1.5 rounded-full transition-all ${i === index ? 'w-6 bg-blue-600' : 'w-1.5 bg-slate-300'}`}
            aria-label={`Go to testimonial ${i + 1}`}
          />
        ))}
      </div>
    </div>
  );
}


'use client';

import Link from 'next/link';
import { publicDemoEstimateContactPath } from '@/lib/public-demo';

export function StickyMobileCTA() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 bg-white/85 p-3 shadow-[0_-12px_40px_-20px_rgba(20,22,28,0.25)] backdrop-blur md:hidden">
      <div className="mx-auto flex max-w-xl items-center gap-2">
        <a
          href={publicDemoEstimateContactPath()}
          className="flex-1 rounded-full bg-slate-950 px-4 py-3 text-center text-sm font-semibold text-white"
        >
          Try demo
        </a>
        <Link
          href="/signup"
          className="flex-1 rounded-full bg-white px-4 py-3 text-center text-sm font-semibold text-slate-800 shadow-sm"
        >
          Start
        </Link>
      </div>
    </div>
  );
}


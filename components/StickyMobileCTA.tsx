'use client';

import Link from 'next/link';
import { publicDemoEstimateContactPath } from '@/lib/public-demo';

export function StickyMobileCTA() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#07080c]/95 p-3 backdrop-blur md:hidden">
      <div className="mx-auto flex max-w-xl items-center gap-2">
        <a
          href={publicDemoEstimateContactPath()}
          className="flex-1 rounded-full bg-white px-4 py-3 text-center text-sm font-semibold text-zinc-950"
        >
          Try demo
        </a>
        <Link
          href="/signup"
          className="flex-1 rounded-full border border-white/20 px-4 py-3 text-center text-sm font-semibold text-white"
        >
          Start
        </Link>
      </div>
    </div>
  );
}


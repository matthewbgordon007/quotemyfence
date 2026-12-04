'use client';

import Link from 'next/link';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';

import { publicDemoEstimateContactUrl } from '@/lib/public-demo';

const DEMO_URL = publicDemoEstimateContactUrl();
const SCHEDULE_CALL_URL = 'https://calendar.app.google/vuWD6xi7CfNptAon9';

export function DesktopCTARail() {
  const reduceMotion = useReducedMotion();
  const { scrollY } = useScroll();

  const ampY = reduceMotion ? 0 : 16;
  const ampX = reduceMotion ? 0 : 8;
  const ampScale = reduceMotion ? 0 : 0.022;

  const driftY = useTransform(scrollY, (s) => Math.sin(s / 520) * ampY);
  const driftX = useTransform(scrollY, (s) => Math.cos(s / 660) * ampX);
  const y = useSpring(driftY, { stiffness: 100, damping: 34, mass: 0.38 });
  const x = useSpring(driftX, { stiffness: 100, damping: 34, mass: 0.38 });

  const rawScale = useTransform(scrollY, (s) => 1 + Math.sin(s / 780) * ampScale);
  const scale = useSpring(rawScale, { stiffness: 85, damping: 28 });

  return (
    <div className="pointer-events-none fixed right-4 top-1/2 z-40 hidden -translate-y-1/2 xl:block 2xl:right-8">
      <motion.div
        className="pointer-events-auto w-52 rounded-3xl border border-white/10 bg-[#0c0e14]/90 p-4 text-white shadow-2xl shadow-black/40 backdrop-blur-xl"
        style={{ x, y, scale }}
      >
        <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-zinc-500">Ready</p>
        <div className="mt-3 flex flex-col gap-2">
          <a
            href={DEMO_URL}
            className="rounded-full bg-white px-3 py-2.5 text-center text-sm font-semibold text-zinc-950 transition hover:bg-zinc-200"
          >
            Try demo
          </a>
          <Link
            href="/signup"
            className="rounded-full border border-white/15 px-3 py-2.5 text-center text-sm font-medium text-white transition hover:bg-white/10"
          >
            Get started
          </Link>
          <a
            href={SCHEDULE_CALL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border border-white/15 px-3 py-2.5 text-center text-sm font-medium text-white transition hover:bg-white/10"
          >
            Book call
          </a>
        </div>
      </motion.div>
    </div>
  );
}

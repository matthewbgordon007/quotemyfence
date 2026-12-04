import { SITE_URL } from '@/lib/seo';

/**
 * Slug for the public try-before-signup estimate flow.
 * Demo runs on the QuoteMyFence-owned FMS catalog account (Canadian Fence Material Supply, slug gordonlandscaping).
 * Hardcoded (not env-driven) so a stale NEXT_PUBLIC_DEMO_CONTRACTOR_SLUG on the host
 * can't silently point the demo at the wrong contractor.
 */
export const PUBLIC_DEMO_CONTRACTOR_SLUG = 'gordonlandscaping';

/** Booking link shown to demo visitors (also used by marketing CTAs). */
export const PUBLIC_DEMO_BOOK_CALL_URL = 'https://calendar.app.google/vuWD6xi7CfNptAon9';

/** Query param on marketing “Try demo” links — not used on contractors’ own quote URLs. */
export const ESTIMATE_PUBLIC_DEMO_QUERY = 'demo';

export const ESTIMATE_PUBLIC_DEMO_VALUE = '1';

/** sessionStorage flag set when the visitor lands with `?demo=1`. */
export const ESTIMATE_PUBLIC_DEMO_STORAGE_KEY = 'qm_estimate_public_demo';

export function isEstimatePublicDemoQuery(
  value: string | null | undefined
): boolean {
  return value === ESTIMATE_PUBLIC_DEMO_VALUE;
}

/** Relative path to the demo contact step (works on any deployment host). */
export function publicDemoEstimateContactPath(): string {
  return `/estimate/${encodeURIComponent(PUBLIC_DEMO_CONTRACTOR_SLUG)}/contact?${ESTIMATE_PUBLIC_DEMO_QUERY}=${ESTIMATE_PUBLIC_DEMO_VALUE}`;
}

/** Absolute URL for marketing / blog / external links. */
export function publicDemoEstimateContactUrl(): string {
  const base = SITE_URL.replace(/\/$/, '');
  return `${base}${publicDemoEstimateContactPath()}`;
}

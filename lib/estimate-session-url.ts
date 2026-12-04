/** Query param used to persist quote session across reload and back navigation */
export const ESTIMATE_SESSION_QUERY = 's';

/** Start a fresh quote flow (handled on contact step; must be stripped after reset or it re-runs forever) */
export const ESTIMATE_NEW_QUOTE_QUERY = 'new';

export function estimateStepPath(
  slug: string,
  step: string,
  sessionId: string | null | undefined
): string {
  const base = `/estimate/${encodeURIComponent(slug)}/${step}`;
  if (!sessionId) return base;
  return `${base}?${ESTIMATE_SESSION_QUERY}=${encodeURIComponent(sessionId)}`;
}

/** Browser memory of an in-progress quote so closing the tab can reopen it. */
export function estimateResumeStorageKey(slug: string) {
  return `qm_estimate_session_${slug}`;
}

export function rememberEstimateSession(slug: string, sessionId: string) {
  if (typeof window === 'undefined' || !slug || !sessionId) return;
  try {
    localStorage.setItem(estimateResumeStorageKey(slug), sessionId);
  } catch {
    /* private mode */
  }
}

export function forgetEstimateSession(slug: string) {
  if (typeof window === 'undefined' || !slug) return;
  try {
    localStorage.removeItem(estimateResumeStorageKey(slug));
  } catch {
    /* private mode */
  }
}

export function readEstimateSession(slug: string): string | null {
  if (typeof window === 'undefined' || !slug) return null;
  try {
    return localStorage.getItem(estimateResumeStorageKey(slug));
  } catch {
    return null;
  }
}

/**
 * Step to reopen after a closed tab. Null means the quote was already sent
 * (or there is nothing to resume) and the visitor should start clean.
 */
export function estimateResumeStep(
  status: string | null | undefined,
  currentStep: string | null | undefined
): string | null {
  if (status === 'submitted' || currentStep === 'complete' || currentStep === 'completed') return null;
  if (currentStep === 'review') return 'review';
  if (currentStep === 'design' || currentStep === 'design-preload') return 'design';
  if (currentStep === 'draw' || status === 'drawing_saved') return 'draw';
  if (currentStep === 'location' || status === 'address_saved' || status === 'contact_saved') return 'location';
  return null;
}

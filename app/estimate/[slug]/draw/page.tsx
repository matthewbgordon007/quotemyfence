'use client';

import { useRouter, useParams, useSearchParams } from 'next/navigation';
import { useState, useCallback, useEffect, useRef } from 'react';
import { ESTIMATE_SESSION_QUERY, estimateStepPath } from '@/lib/estimate-session-url';
import { useEstimate } from '../EstimateContext';
import { DrawFenceMap } from '@/components/DrawFenceMap';

type DrawingPayload = {
  points: { lat: number; lng: number }[];
  runs?: { lat: number; lng: number }[][];
  segments: { length_ft: number }[];
  gates: { type: 'single' | 'double'; quantity: number; lat?: number; lng?: number }[];
  total_length_ft: number;
};

export default function DrawPage() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const slug = params.slug as string;
  const { state, setDrawing, setHasRemoval } = useEstimate();
  const sessionId = state.sessionId || searchParams.get(ESTIMATE_SESSION_QUERY);
  const [showInstructions, setShowInstructions] = useState(
    () => !(state.drawing && state.drawing.points.length >= 2)
  );
  const [resetKey, setResetKey] = useState(0);
  const [restoreNonce, setRestoreNonce] = useState(0);
  const [drawingData, setDrawingData] = useState<DrawingPayload | null>(state.drawing);
  const [draftSaved, setDraftSaved] = useState(false);
  const drawingDataRef = useRef<DrawingPayload | null>(state.drawing);
  const lastSavedRef = useRef<string>('');
  drawingDataRef.current = drawingData;

  function handleReset() {
    setDrawing(null);
    setDrawingData(null);
    lastSavedRef.current = '';
    setDraftSaved(false);
    setResetKey((k) => k + 1);
    if (!sessionId) return;
    void fetch(`/api/public/quote-session/${sessionId}/drawing`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reset: true, draft: true }),
      keepalive: true,
    }).catch(() => {});
  }
  const [saving, setSaving] = useState(false);
  const [removalModal, setRemovalModal] = useState(false);
  const [drawHint, setDrawHint] = useState<string | null>(null);

  useEffect(() => {
    if ((drawingData?.points.length ?? 0) >= 2) setDrawHint(null);
  }, [drawingData]);

  const restoredRef = useRef(false);
  const userEditedRef = useRef(false);
  useEffect(() => {
    if (userEditedRef.current || restoredRef.current) return;
    if (!state.drawing || state.drawing.points.length < 2) return;
    restoredRef.current = true;
    setShowInstructions(false);
    setRestoreNonce((n) => n + 1);
  }, [state.drawing]);

  const mapRemountKey = `${sessionId ?? 'local'}-${resetKey}-${restoreNonce}`;

  const handleDrawingComplete = useCallback((data: DrawingPayload) => {
    if (data.points.length > 0) userEditedRef.current = true;
    setDrawingData(data);
    setDraftSaved(false);
  }, []);

  const saveDraft = useCallback(
    async (data: DrawingPayload | null, keepalive = false) => {
      if (!sessionId || !data || !data.runs || data.runs.length < 1) return;
      const body = {
        points: data.points,
        runs: data.runs,
        segments: data.segments,
        gates: data.gates,
        total_length_ft: data.total_length_ft,
        has_removal: state.hasRemoval,
        draft: true,
      };
      const fingerprint = JSON.stringify(body);
      if (fingerprint === lastSavedRef.current) return;
      lastSavedRef.current = fingerprint;
      try {
        const res = await fetch(`/api/public/quote-session/${sessionId}/drawing`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: fingerprint,
          keepalive,
        });
        if (!res.ok) {
          lastSavedRef.current = '';
          return;
        }
        setDrawing(data);
        setDraftSaved(true);
      } catch {
        /* a later edit or Continue will try again */
      }
    },
    [sessionId, setDrawing, state.hasRemoval]
  );

  useEffect(() => {
    if (!sessionId) return;
    const hasLine = !!drawingData?.runs && drawingData.runs.length > 0;
    if (!hasLine) {
      if (!lastSavedRef.current) return;
      lastSavedRef.current = '';
      setDrawing(null);
      setDraftSaved(false);
      void fetch(`/api/public/quote-session/${sessionId}/drawing`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reset: true, draft: true }),
        keepalive: true,
      }).catch(() => {});
      return;
    }
    const handle = window.setTimeout(() => {
      void saveDraft(drawingData);
    }, 700);
    return () => window.clearTimeout(handle);
  }, [drawingData, saveDraft, sessionId, setDrawing]);

  useEffect(() => {
    const flush = () => {
      void saveDraft(drawingDataRef.current, true);
    };
    window.addEventListener('pagehide', flush);
    return () => window.removeEventListener('pagehide', flush);
  }, [saveDraft]);

  async function handleContinue() {
    if (!drawingData || drawingData.points.length < 2) {
      setRemovalModal(false);
      setDrawHint('Draw at least one fence line on the map, then continue.');
      return;
    }
    setDrawHint(null);
    setDrawing(drawingData);
    setShowInstructions(false);
    setRemovalModal(true);
  }

  async function handleRemovalChoice(hasRemoval: boolean) {
    setHasRemoval(hasRemoval);
    if (!sessionId) {
      // Session lost (direct link / expired) — drawing can't be saved, restart at contact.
      alert('Your quote session expired. Please re-enter your contact info to continue.');
      router.push(estimateStepPath(slug, 'contact', null));
      return;
    }
    setSaving(true);
    setDrawHint(null);
    try {
      const payload = {
        points: drawingData!.points,
        runs: drawingData!.runs,
        segments: drawingData!.segments,
        gates: drawingData!.gates,
        total_length_ft: drawingData!.total_length_ft,
        has_removal: hasRemoval,
      };
      const res = await fetch(`/api/public/quote-session/${sessionId}/drawing`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.status === 409) {
        router.push(estimateStepPath(slug, 'complete', sessionId));
        return;
      }
      if (!res.ok) throw new Error(await res.text());
      lastSavedRef.current = JSON.stringify({ ...payload, draft: true });
      setDrawing(drawingData);
      router.push(estimateStepPath(slug, 'design', sessionId));
    } catch (e) {
      console.error(e);
      setRemovalModal(true);
      setDrawHint('We couldn’t save your drawing. Check your connection and tap your choice again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex h-[calc(100vh-5rem)] flex-col">
      <div className="flex items-center justify-between gap-4 border-b border-[var(--line)] bg-white/95 px-4 py-3 backdrop-blur-sm">
        <div>
          <button
            type="button"
            onClick={() => router.push(estimateStepPath(slug, 'location', sessionId))}
            className="text-sm font-semibold text-slate-500 hover:text-slate-800"
          >
            Back to address
          </button>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Draw the fence</h1>
        </div>
        <div className="flex items-center gap-3">
          {draftSaved && (
            <span className="text-xs font-semibold text-slate-500">Saved</span>
          )}
          {drawingData && Number(drawingData.total_length_ft) > 0 && (
            <span className="rounded-full border border-[var(--line)] bg-slate-50/90 px-3 py-1.5 text-sm font-bold text-slate-700">
              Total: {Number(drawingData.total_length_ft).toFixed(0)} ft
            </span>
          )}
          <button
            type="button"
            onClick={handleContinue}
            disabled={saving}
            className="rounded-xl px-4 py-2 font-bold text-white shadow-md transition hover:-translate-y-0.5 disabled:translate-y-0 disabled:opacity-50"
            style={{ background: 'linear-gradient(135deg, var(--accent), var(--accent-secondary))' }}
          >
            Continue to style
          </button>
        </div>
      </div>
      {drawHint && (
        <p className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-900">{drawHint}</p>
      )}

      {showInstructions && (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="max-w-lg overflow-hidden rounded-2xl border border-[var(--line)] bg-white shadow-2xl">
            <div className="h-1.5 w-full" style={{ background: 'linear-gradient(90deg, var(--accent), var(--accent-secondary))' }} />
            <div className="p-6">
            <h2 className="text-xl font-bold text-slate-800">How to draw your fence</h2>
            <p className="mt-2 text-sm text-slate-500">
              Follow these steps to trace your fence line on the map.
            </p>
            <ul className="mt-4 space-y-3 text-sm text-slate-700">
              <li className="flex gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--accent)]/15 text-sm font-bold text-[var(--accent)]">1</span>
                <span>
                  The <strong className="text-red-700">red “your home” pin</strong> marks the address you entered so you can match the satellite view to your property.{' '}
                  <strong>Click</strong> elsewhere on the map to trace your fence — yellow lines connect your points.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--accent)]/15 text-sm font-bold text-[var(--accent)]">2</span>
                <span>
                  When you finish one straight run, tap <strong>Finish line</strong> (bottom left), <strong>double‑click</strong>{' '}
                  the map, or press <strong>Esc</strong>. Then keep clicking to start the next section.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--accent)]/15 text-sm font-bold text-[var(--accent)]">3</span>
                <span>Use <strong>+ Single gate</strong> or <strong>+ Double gate</strong>, then click on the map where each gate goes.</span>
              </li>
              <li className="flex gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--accent)]/15 text-sm font-bold text-[var(--accent)]">4</span>
                <span>Each segment shows its length in feet. Use <strong>Undo point</strong> if you make a mistake.</span>
              </li>
            </ul>
            <button
              type="button"
              onClick={() => setShowInstructions(false)}
              className="mt-6 w-full rounded-xl px-4 py-3 font-bold text-white shadow-lg shadow-[var(--accent)]/25 transition hover:-translate-y-0.5"
              style={{ background: 'linear-gradient(135deg, var(--accent), var(--accent-secondary))' }}
            >
              OK, start drawing
            </button>
            </div>
          </div>
        </div>
      )}

      <div className="relative flex-1">
        <DrawFenceMap
          key={mapRemountKey}
          center={
            state.property?.lat != null && state.property?.lng != null
              ? [state.property.lat, state.property.lng]
              : undefined
          }
          propertyPin={
            state.property?.lat != null && state.property?.lng != null
              ? { lat: state.property.lat, lng: state.property.lng }
              : null
          }
          propertyLabel={state.property?.formattedAddress ?? null}
          onDrawingComplete={handleDrawingComplete}
          onReset={handleReset}
          initialDrawing={state.drawing}
        />
      </div>

      {removalModal && (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="max-w-md overflow-hidden rounded-2xl border border-[var(--line)] bg-white shadow-2xl">
            <div className="h-1.5 w-full" style={{ background: 'linear-gradient(90deg, var(--accent), var(--accent-secondary))' }} />
            <div className="p-6">
            <h3 className="text-lg font-bold text-slate-800">Add fence removal?</h3>
            <p className="mt-2 text-sm text-slate-500">
              Do you need the old fence removed before installation?
            </p>
            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => handleRemovalChoice(false)}
                disabled={saving}
                className="flex-1 rounded-xl border border-[var(--line)] bg-white py-3 font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-70"
              >
                No
              </button>
              <button
                type="button"
                onClick={() => handleRemovalChoice(true)}
                disabled={saving}
                className="flex-1 rounded-xl py-3 font-bold text-white shadow-md transition hover:-translate-y-0.5 disabled:translate-y-0 disabled:opacity-70"
                style={{ background: 'linear-gradient(135deg, var(--accent), var(--accent-secondary))' }}
              >
                Yes
              </button>
            </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

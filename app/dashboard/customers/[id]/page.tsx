'use client';

import { useState, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { lineHighlightModesFromDrawing, parseSavedLayoutDrawing } from '@/lib/layout-drawing-view';
import { SupplierProductPicker, type SupplierProductValue } from '@/components/SupplierProductPicker';
import { leadFollowUpMessage, smsHref } from '@/lib/lead-follow-up';

const FenceDrawingMap = dynamic(
  () => import('@/components/FenceDrawingMap').then((m) => ({ default: m.FenceDrawingMap })),
  { ssr: false, loading: () => <div className="min-h-[300px] animate-pulse rounded-lg border border-[var(--line)] bg-[var(--bg2)]" /> }
);

const LayoutDrawCanvas = dynamic(
  () => import('@/components/LayoutDrawCanvas').then((m) => ({ default: m.LayoutDrawCanvas })),
  { ssr: false, loading: () => <div className="min-h-[260px] animate-pulse rounded-lg border border-[var(--line)] bg-[var(--bg2)]" /> }
);


interface ClientDetail {
  session: { status: string; current_step: string; last_active_at: string; lead_status?: string; contractor_quote_text?: string | null; contractor_quote_saved_at?: string | null };
  customer: {
    first_name: string;
    last_name: string;
    email: string;
    phone: string | null;
    lead_source: string | null;
    notes?: string | null;
    project_id?: string | null;
  } | null;
  property: { formatted_address: string; street_address?: string | null; city: string | null; province_state: string | null; postal_zip: string | null; country?: string | null; latitude?: number | null; longitude?: number | null } | null;
  fence: {
    total_length_ft: number;
    has_removal: boolean;
    subtotal_low: number | null;
    subtotal_high: number | null;
  } | null;
  segments: { start_lat: number; start_lng: number; end_lat: number; end_lng: number; length_ft?: number }[];
  gates: { gate_type: string; quantity: number; lat?: number | null; lng?: number | null }[];
  quoteTotals: { total_low: number; total_high: number } | null;
  designSummary: string | null;
  designOption: { height_ft?: number; type?: string; style?: string; colour?: string } | null;
  savedQuotes?: { id: string; created_at: string; grand_total: number; calculator_state?: any }[];
  layoutDrawing?: { drawing_data: { points?: { x: number; y: number }[]; segments?: { length_ft: number }[]; gates?: { type: string; quantity: number }[]; total_length_ft?: number }; image_data_url?: string | null } | null;
  project?: {
    id: string;
    name: string;
    notes: string | null;
    address: string | null;
    fence_type_id: string | null;
    fence_style_id: string | null;
    colour_option_id: string | null;
  } | null;
}

type ProjectListItem = { id: string; name: string };

export default function CustomerDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const [data, setData] = useState<ClientDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deletingQuoteId, setDeletingQuoteId] = useState<string | null>(null);
  const [emailingQuoteId, setEmailingQuoteId] = useState<string | null>(null);
  const [editingInfo, setEditingInfo] = useState(false);
  const [savingInfo, setSavingInfo] = useState(false);
  const [showExportToAdmin, setShowExportToAdmin] = useState(false);
  const [exportNotes, setExportNotes] = useState('');
  const [submittingExport, setSubmittingExport] = useState(false);
  const [linkedSuppliers, setLinkedSuppliers] = useState<{ id: string; company_name: string }[]>([]);
  const [exportSupplierId, setExportSupplierId] = useState<string>('master');
  const [exportProduct, setExportProduct] = useState<SupplierProductValue>({
    fenceTypeId: '',
    fenceStyleId: '',
    colourOptionId: '',
  });
  const [exportProductReady, setExportProductReady] = useState(false);
  const [exportJobAddress, setExportJobAddress] = useState('');
  const [exportAttachment, setExportAttachment] = useState<File | null>(null);
  const [customerNotes, setCustomerNotes] = useState('');
  const [notesStatus, setNotesStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const notesDebounceRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const leadIdRef = useRef(id);
  leadIdRef.current = id;
  const viewedForLead = useRef<string | null>(null);
  const editFormLead = useRef<string | null>(null);
  const [projectsList, setProjectsList] = useState<{ id: string; name: string }[]>([]);
  const [projectSaving, setProjectSaving] = useState(false);
  const [showPastQuotes, setShowPastQuotes] = useState(false);
  const [pastQuotes, setPastQuotes] = useState<
    { id: string; homeowner: string; address: string; grand_total: number; quote_session_id: string }[]
  >([]);
  const [copyingQuoteId, setCopyingQuoteId] = useState<string | null>(null);
  const [followUpCopied, setFollowUpCopied] = useState(false);
  const [editForm, setEditForm] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    lead_source: '',
    formatted_address: '',
    street_address: '',
    city: '',
    province_state: '',
    postal_zip: '',
    country: '',
  });

  const handleDelete = async () => {
    if (!confirm('Delete this customer and all their quote data? This cannot be undone.')) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/contractor/customers/${id}`, { method: 'DELETE' });
      if (res.ok) {
        router.push('/dashboard/customers');
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to delete');
      }
    } catch {
      alert('Failed to delete');
    } finally {
      setDeleting(false);
    }
  };

  const updateLeadStatus = async (leadStatus: string) => {
    if (!data) return;
    setUpdatingStatus(true);
    try {
      const res = await fetch(`/api/contractor/customers/${id}/lead-status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lead_status: leadStatus }),
      });
      if (res.ok) {
        setData((prev) =>
          prev
            ? { ...prev, session: { ...prev.session, lead_status: leadStatus } }
            : null
        );
      } else {
        const err = await res.json().catch(() => ({}));
        alert(err.error || 'Failed to update lead status');
      }
    } catch {
      alert('Failed to update lead status');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleExportToAdmin = async () => {
    if (!exportJobAddress.trim()) {
      alert('Enter the job address/PO # before sending the material request.');
      return;
    }
    if (exportSupplierId !== 'master' && !exportProductReady) {
      alert('Pick a product from the supplier catalog (e.g. PVC, Adobe) before sending.');
      return;
    }
    setSubmittingExport(true);
    try {
      const supplier_contractor_id = exportSupplierId === 'master' ? null : exportSupplierId;
      let attachmentPayload:
        | { attachment_url: string; attachment_name: string; attachment_content_type: string; attachment_size_bytes: number }
        | undefined;
      if (exportAttachment) {
        const fd = new FormData();
        fd.set('file', exportAttachment);
        const upRes = await fetch('/api/contractor/material-quote/attachment', {
          method: 'POST',
          credentials: 'include',
          body: fd,
        });
        const up = await upRes.json();
        if (!upRes.ok) throw new Error(up.error || 'Attachment upload failed');
        attachmentPayload = {
          attachment_url: up.url,
          attachment_name: up.name,
          attachment_content_type: up.content_type,
          attachment_size_bytes: up.size_bytes,
        };
      }
      const res = await fetch('/api/contractor/material-quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          quote_session_id: id,
          description: exportNotes.trim() || undefined,
          job_site_address: exportJobAddress.trim(),
          supplier_contractor_id,
          ...(exportSupplierId !== 'master' && exportProduct.fenceTypeId
            ? {
                supplier_fence_type_id: exportProduct.fenceTypeId,
                supplier_fence_style_id: exportProduct.fenceStyleId || null,
                supplier_colour_option_id: exportProduct.colourOptionId || null,
              }
            : {}),
          ...(attachmentPayload || {}),
        }),
      });
      const d = (await res.json()) as { error?: string; id?: string };
      if (!res.ok) {
        throw new Error(d.error || 'Failed to send');
      }
      setShowExportToAdmin(false);
      setExportNotes('');
      setExportJobAddress('');
      setExportProduct({ fenceTypeId: '', fenceStyleId: '', colourOptionId: '' });
      setExportProductReady(false);
      setExportAttachment(null);
      alert(
        supplier_contractor_id
          ? 'Fence layout and notes sent to your supplier. They can respond from their dashboard.'
          : 'Fence layout and notes sent to the platform team for a material quote.'
      );
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Failed to send');
    } finally {
      setSubmittingExport(false);
    }
  };

  const handleEmailQuote = async (quoteId: string) => {
    setEmailingQuoteId(quoteId);
    try {
      const res = await fetch(`/api/contractor/customers/${id}/send-quote-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quote_id: quoteId }),
      });
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        alert(body.error || 'Could not email this quote.');
        return;
      }
      alert('Quote emailed to the customer.');
    } catch {
      alert('Could not email this quote.');
    } finally {
      setEmailingQuoteId(null);
    }
  };

  const handleDeleteQuote = async (quoteId: string) => {
    if (!confirm('Delete this quote?')) return;
    setDeletingQuoteId(quoteId);
    try {
      const res = await fetch(`/api/contractor/customers/${id}/quote?quote_id=${quoteId}`, { method: 'DELETE' });
      if (res.ok) {
        setData((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            savedQuotes: prev.savedQuotes?.filter(q => q.id !== quoteId),
          };
        });
      } else {
        alert('Failed to delete quote');
      }
    } catch {
      alert('Failed to delete quote');
    } finally {
      setDeletingQuoteId(null);
    }
  };

  useEffect(() => {
    fetch('/api/contractor/projects', { credentials: 'include', cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : Promise.resolve({})))
      .then((d: { projects?: unknown }) =>
        setProjectsList(Array.isArray(d.projects) ? (d.projects as ProjectListItem[]) : []),
      )
      .catch(() => setProjectsList([]));
  }, []);

  useEffect(() => {
    fetch('/api/contractor/suppliers', { credentials: 'include' })
      .then((r) => r.json())
      .then((d) => {
        setLinkedSuppliers(d.linkedSuppliers || []);
      })
      .catch(() => setLinkedSuppliers([]));
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setData(null);
    fetch(`/api/contractor/customers/${id}`)
      .then((r) => {
        if (!r.ok) throw new Error('Not found');
        return r.json();
      })
      .then((payload: ClientDetail) => {
        if (cancelled) return;
        setData(payload);
        setCustomerNotes(payload?.customer?.notes ?? '');
      })
      .catch(() => {
        if (!cancelled) setData(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  useEffect(() => {
    if (!id || !data) return;
    if (viewedForLead.current === id) return;
    viewedForLead.current = id;
    fetch(`/api/contractor/customers/${id}/viewed`, { method: 'POST' }).catch(() => {});
  }, [id, data]);

  useEffect(() => {
    if (!data || editFormLead.current === id) return;
    if (!data.customer && !data.property) return;
    editFormLead.current = id;
    setEditForm({
      first_name: data.customer?.first_name ?? '',
      last_name: data.customer?.last_name ?? '',
      email: data.customer?.email ?? '',
      phone: data.customer?.phone ?? '',
      lead_source: data.customer?.lead_source ?? '',
      formatted_address: data.property?.formatted_address ?? '',
      street_address: data.property?.street_address ?? '',
      city: data.property?.city ?? '',
      province_state: data.property?.province_state ?? '',
      postal_zip: data.property?.postal_zip ?? '',
      country: data.property?.country ?? '',
    });
  }, [data, id]);

  const handleSaveInfo = async () => {
    setSavingInfo(true);
    try {
      const res = await fetch(`/api/contractor/customers/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editForm),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to save');
      }
      setData((prev) =>
        prev
          ? {
              ...prev,
              customer: prev.customer
                ? {
                    ...prev.customer,
                    first_name: editForm.first_name,
                    last_name: editForm.last_name,
                    email: editForm.email,
                    phone: editForm.phone || null,
                    lead_source: editForm.lead_source || null,
                  }
                : prev.customer,
              property: prev.property
                ? {
                    ...prev.property,
                    formatted_address: editForm.formatted_address || '—',
                    street_address: editForm.street_address || null,
                    city: editForm.city || null,
                    province_state: editForm.province_state || null,
                    postal_zip: editForm.postal_zip || null,
                    country: editForm.country || null,
                  }
                : prev.property,
            }
          : null
      );
      setEditingInfo(false);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to save');
    } finally {
      setSavingInfo(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--accent)] border-t-transparent" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-10">
        <p className="text-red-600">Customer not found.</p>
        <Link href="/dashboard/customers" className="mt-4 inline-block text-[var(--accent)] hover:underline">
          ← Back to customers
        </Link>
      </div>
    );
  }

  const { session, customer, property, fence, segments, gates, quoteTotals, designSummary, designOption, layoutDrawing, project } = data;
  const savedLayoutSketch = layoutDrawing?.drawing_data
    ? parseSavedLayoutDrawing(layoutDrawing.drawing_data)
    : null;
  const savedLayoutHighlights = layoutDrawing?.drawing_data
    ? lineHighlightModesFromDrawing(layoutDrawing.drawing_data)
    : undefined;
  const hasLayoutPlanView = !!savedLayoutSketch;

  function queueNotesSave(text: string) {
    const saveLeadId = id;
    clearTimeout(notesDebounceRef.current);
    setNotesStatus('saving');
    notesDebounceRef.current = setTimeout(async () => {
      const stillHere = () => leadIdRef.current === saveLeadId;
      try {
        const res = await fetch(`/api/contractor/customers/${saveLeadId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ notes: text.trim() ? text : null }),
        });
        if (!stillHere()) return;
        if (res.ok) {
          setData((prev) =>
            prev?.customer
              ? { ...prev, customer: { ...prev.customer, notes: text.trim() ? text : null } }
              : prev
          );
          setNotesStatus('saved');
          setTimeout(() => {
            if (stillHere()) setNotesStatus('idle');
          }, 1500);
        } else {
          setNotesStatus('idle');
        }
      } catch {
        if (stillHere()) setNotesStatus('idle');
      }
    }, 650);
  }

  async function openPastQuotes() {
    setShowPastQuotes(true);
    if (pastQuotes.length > 0) return;
    const res = await fetch('/api/contractor/quotes/past');
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      alert(body.error || 'Could not load past quotes.');
      return;
    }
    setPastQuotes(
      (body.quotes || []).filter(
        (q: { quote_session_id: string }) => q.quote_session_id !== id
      )
    );
  }

  async function copyPastQuote(sourceQuoteId: string) {
    setCopyingQuoteId(sourceQuoteId);
    try {
      const res = await fetch(`/api/contractor/customers/${id}/copy-quote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ source_quote_id: sourceQuoteId }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok || !body.quote_id) {
        alert(body.error || 'Could not copy that quote.');
        return;
      }
      router.push(`/dashboard/calculator?from=${id}&quote_id=${body.quote_id}`);
    } catch {
      alert('Could not copy that quote.');
    } finally {
      setCopyingQuoteId(null);
    }
  }

  async function handleProjectChange(projectId: string) {
    setProjectSaving(true);
    try {
      const res = await fetch(`/api/contractor/customers/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ project_id: projectId || null }),
      });
      const err = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(err.error || 'Failed to update');
      const refreshRes = await fetch(`/api/contractor/customers/${id}`);
      if (refreshRes.ok) setData(await refreshRes.json());
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Failed to update project');
    } finally {
      setProjectSaving(false);
    }
  }
  const center: [number, number] | undefined =
    property?.latitude != null && property?.longitude != null
      ? [Number(property.latitude), Number(property.longitude)]
      : undefined;

  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/dashboard/customers" className="text-sm font-medium text-[var(--accent)] hover:underline">
        ← Back to customers
      </Link>

      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">
            {customer ? `${customer.first_name} ${customer.last_name}` : 'Customer'}
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            {session.status === 'submitted' ? 'Quote submitted' : `Stopped at: ${session.current_step || '—'}`} • Last active {new Date(session.last_active_at).toLocaleString()}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-[var(--muted)]">Lead status:</span>
          <select
            value={session.lead_status ?? 'new'}
            onChange={(e) => updateLeadStatus(e.target.value)}
            disabled={updatingStatus}
            className="rounded-xl border border-[var(--line)] bg-white px-4 py-2 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
          >
            <option value="new">Needs follow-up</option>
            <option value="contacted">Contacted</option>
            <option value="quoted">Quoted</option>
            <option value="won">Won</option>
            <option value="lost">Lost</option>
          </select>
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            className="ml-auto rounded-xl border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
          >
            {deleting ? 'Deleting…' : 'Delete customer'}
          </button>
        </div>
      </div>

      {customer && (
        <FollowUpCard
          message={leadFollowUpMessage({
            firstName: customer.first_name,
            address: property?.formatted_address,
            lengthFt: fence?.total_length_ft,
            totalLow: quoteTotals?.total_low ?? fence?.subtotal_low,
            totalHigh: quoteTotals?.total_high ?? fence?.subtotal_high,
            style: designSummary,
          })}
          phone={customer.phone}
          copied={followUpCopied}
          onCopy={async (message) => {
            try {
              await navigator.clipboard.writeText(message);
              setFollowUpCopied(true);
              window.setTimeout(() => setFollowUpCopied(false), 2000);
            } catch {
              setFollowUpCopied(false);
            }
          }}
        />
      )}

      <div className="mt-6 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => router.push(`/dashboard/calculator?from=${id}`)}
          className="rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white"
        >
          Price and send
        </button>
        <Link
          href={`/dashboard/customers/${id}/crew`}
          className="rounded-xl border border-[var(--line)] bg-white px-4 py-2.5 text-sm font-semibold text-[var(--text)]"
        >
          Crew sheet
        </Link>
        <button
          type="button"
          onClick={() => router.push(`/dashboard/layout?from=${id}`)}
          className="rounded-xl border border-[var(--line)] bg-white px-4 py-2.5 text-sm font-semibold text-[var(--text)]"
        >
          Sketch this job
        </button>
        <button
          type="button"
          onClick={openPastQuotes}
          className="rounded-xl border border-[var(--line)] bg-white px-4 py-2.5 text-sm font-semibold text-[var(--text)]"
        >
          Copy a past quote
        </button>
      </div>

      {showPastQuotes && (
        <div className="mt-4 rounded-2xl border border-[var(--line)] bg-white p-4 shadow-sm">
          <h2 className="text-sm font-semibold">Use the fence and price from another job</h2>
          {pastQuotes.length === 0 ? (
            <p className="mt-2 text-sm text-[var(--muted)]">No other saved quotes yet.</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {pastQuotes.map((q) => (
                <li key={q.id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span>
                    {q.homeowner}
                    {q.address ? ` · ${q.address}` : ''} · $
                    {Number(q.grand_total || 0).toLocaleString('en-CA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                  <button
                    type="button"
                    disabled={copyingQuoteId === q.id}
                    onClick={() => copyPastQuote(q.id)}
                    className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
                  >
                    {copyingQuoteId === q.id ? 'Copying…' : 'Use this quote'}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="mt-8 space-y-6">
        <section className="rounded-2xl border border-[var(--line)] bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold">Internal notes</h2>
            {notesStatus === 'saving' && <span className="text-xs text-slate-500">Saving…</span>}
            {notesStatus === 'saved' && <span className="text-xs font-medium text-emerald-600">Saved</span>}
          </div>
          <p className="mt-1 text-xs text-[var(--muted)]">Call notes and details stay on this lead only. Changes save automatically.</p>
          <textarea
            value={customerNotes}
            onChange={(e) => {
              const v = e.target.value;
              setCustomerNotes(v);
              queueNotesSave(v);
            }}
            rows={5}
            placeholder="Notes from calls, site visit reminders, preferences…"
            className="mt-3 w-full rounded-xl border border-[var(--line)] bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-[var(--accent)]"
          />
        </section>

        <section className="rounded-2xl border border-[var(--line)] bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold">Neighbourhood project</h2>
          <p className="mt-1 text-xs text-[var(--muted)]">
            Group this lead with others for the same job. Project defaults (material / style / colour) load in the
            calculator when you open a quote for any lead in the project.
          </p>
          {project && (
            <p className="mt-2 text-sm text-slate-700">
              Currently: <span className="font-semibold">{project.name}</span>{' '}
              <Link href={`/dashboard/projects/${project.id}`} className="text-[var(--accent)] hover:underline">
                Open project
              </Link>
            </p>
          )}
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <select
              value={customer?.project_id || ''}
              onChange={(e) => handleProjectChange(e.target.value)}
              disabled={projectSaving}
              className="min-w-[14rem] rounded-xl border border-[var(--line)] bg-white px-3 py-2 text-sm outline-none focus:border-[var(--accent)] disabled:opacity-50"
            >
              <option value="">No project</option>
              {projectsList.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            {projectSaving && <span className="text-xs text-slate-500">Updating…</span>}
          </div>
        </section>

        <section className="rounded-2xl border border-[var(--line)] bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Contact</h2>
            {!editingInfo ? (
              <button
                type="button"
                onClick={() => setEditingInfo(true)}
                className="text-sm font-medium text-[var(--accent)] hover:underline"
              >
                Edit
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleSaveInfo}
                  disabled={savingInfo}
                  className="text-sm font-medium text-[var(--accent)] hover:underline disabled:opacity-50"
                >
                  {savingInfo ? 'Saving…' : 'Save'}
                </button>
                <button
                  type="button"
                  onClick={() => { setEditingInfo(false); setEditForm({ first_name: customer?.first_name ?? '', last_name: customer?.last_name ?? '', email: customer?.email ?? '', phone: customer?.phone ?? '', lead_source: customer?.lead_source ?? '', formatted_address: property?.formatted_address ?? '', street_address: property?.street_address ?? '', city: property?.city ?? '', province_state: property?.province_state ?? '', postal_zip: property?.postal_zip ?? '', country: property?.country ?? '' }); }}
                  disabled={savingInfo}
                  className="text-sm font-medium text-[var(--muted)] hover:underline disabled:opacity-50"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
          {editingInfo ? (
            <div className="mt-4 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[var(--muted)]">First name</label>
                  <input
                    type="text"
                    value={editForm.first_name}
                    onChange={(e) => setEditForm((p) => ({ ...p, first_name: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-[var(--line)] px-3 py-2 text-sm outline-none focus:border-[var(--accent)]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[var(--muted)]">Last name</label>
                  <input
                    type="text"
                    value={editForm.last_name}
                    onChange={(e) => setEditForm((p) => ({ ...p, last_name: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-[var(--line)] px-3 py-2 text-sm outline-none focus:border-[var(--accent)]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-[var(--muted)]">Email</label>
                <input
                  type="email"
                  value={editForm.email}
                  onChange={(e) => setEditForm((p) => ({ ...p, email: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-[var(--line)] px-3 py-2 text-sm outline-none focus:border-[var(--accent)]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[var(--muted)]">Phone</label>
                <input
                  type="tel"
                  value={editForm.phone}
                  onChange={(e) => setEditForm((p) => ({ ...p, phone: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-[var(--line)] px-3 py-2 text-sm outline-none focus:border-[var(--accent)]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[var(--muted)]">Lead source</label>
                <input
                  type="text"
                  value={editForm.lead_source}
                  onChange={(e) => setEditForm((p) => ({ ...p, lead_source: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-[var(--line)] px-3 py-2 text-sm outline-none focus:border-[var(--accent)]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[var(--muted)]">Address</label>
                <input
                  type="text"
                  value={editForm.formatted_address}
                  onChange={(e) => setEditForm((p) => ({ ...p, formatted_address: e.target.value }))}
                  placeholder="123 Main St, City, Province"
                  className="mt-1 w-full rounded-lg border border-[var(--line)] px-3 py-2 text-sm outline-none focus:border-[var(--accent)]"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[var(--muted)]">City</label>
                  <input
                    type="text"
                    value={editForm.city}
                    onChange={(e) => setEditForm((p) => ({ ...p, city: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-[var(--line)] px-3 py-2 text-sm outline-none focus:border-[var(--accent)]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[var(--muted)]">Province / State</label>
                  <input
                    type="text"
                    value={editForm.province_state}
                    onChange={(e) => setEditForm((p) => ({ ...p, province_state: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-[var(--line)] px-3 py-2 text-sm outline-none focus:border-[var(--accent)]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[var(--muted)]">Postal / Zip</label>
                  <input
                    type="text"
                    value={editForm.postal_zip}
                    onChange={(e) => setEditForm((p) => ({ ...p, postal_zip: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-[var(--line)] px-3 py-2 text-sm outline-none focus:border-[var(--accent)]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[var(--muted)]">Country</label>
                  <input
                    type="text"
                    value={editForm.country}
                    onChange={(e) => setEditForm((p) => ({ ...p, country: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-[var(--line)] px-3 py-2 text-sm outline-none focus:border-[var(--accent)]"
                  />
                </div>
              </div>
            </div>
          ) : (
            <dl className="mt-3 space-y-2 text-sm">
              <div>
                <dt className="text-[var(--muted)]">Name</dt>
                <dd>{customer ? `${customer.first_name} ${customer.last_name}` : '—'}</dd>
              </div>
              <div>
                <dt className="text-[var(--muted)]">Email</dt>
                <dd><a href={`mailto:${customer?.email}`} className="text-[var(--accent)] hover:underline">{customer?.email ?? '—'}</a></dd>
              </div>
              <div>
                <dt className="text-[var(--muted)]">Phone</dt>
                <dd>{customer?.phone ? <a href={`tel:${customer.phone}`} className="text-[var(--accent)] hover:underline">{customer.phone}</a> : '—'}</dd>
              </div>
              {(customer?.lead_source || editingInfo) && (
                <div>
                  <dt className="text-[var(--muted)]">Lead source</dt>
                  <dd>{customer?.lead_source ?? '—'}</dd>
                </div>
              )}
            </dl>
          )}
        </section>

        <section className="rounded-2xl border border-[var(--line)] bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold">Address</h2>
          {!editingInfo && (
            <>
              <p className="mt-2 text-[var(--text)]">{property?.formatted_address ?? '—'}</p>
              {(property?.city || property?.province_state || property?.postal_zip) && (
                <p className="mt-1 text-sm text-[var(--muted)]">
                  {[property.city, property.province_state, property.postal_zip].filter(Boolean).join(', ')}
                </p>
              )}
            </>
          )}
        </section>

        <section className="rounded-2xl border border-[var(--line)] bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold">Fence drawing</h2>
              <p className="mt-1 text-sm text-[var(--muted)]">
                {layoutDrawing ? 'Layout drawing (from Draw).' : 'The outline they drew on the map.'}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {(layoutDrawing || segments.length > 0 || fence) && (
                  <button
                    type="button"
                    onClick={() => {
                      setExportSupplierId(linkedSuppliers[0]?.id ?? 'master');
                      setExportProduct({ fenceTypeId: '', fenceStyleId: '', colourOptionId: '' });
                      setExportProductReady(false);
                      const addr = data?.property?.formatted_address;
                      setExportJobAddress(addr && addr !== '—' ? addr : '');
                      setShowExportToAdmin(true);
                    }}
                    className="rounded-xl border border-amber-500 bg-amber-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-amber-600"
                  >
                    Send fence layout to supplier →
                  </button>
              )}
              <button
                type="button"
                onClick={() => router.push(`/dashboard/calculator?from=${id}`)}
                className="rounded-xl border border-[var(--accent)] bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90"
              >
                Price and send
              </button>
              <button
                type="button"
                onClick={() => router.push(`/dashboard/layout?from=${id}`)}
                className="rounded-xl border border-[var(--accent)] bg-white px-4 py-2 text-sm font-semibold text-[var(--accent)] transition hover:bg-[var(--accent)]/5"
              >
                Sketch this job
              </button>
            </div>
          </div>
          <div className="mt-4 space-y-4">
            {hasLayoutPlanView && savedLayoutSketch && (
              <div>
                <h3 className="mb-2 text-sm font-medium text-[var(--muted)]">Layout drawing</h3>
                <div className="min-h-[260px] overflow-hidden rounded-lg border border-[var(--line)] bg-white">
                  <LayoutDrawCanvas
                    initialDrawing={savedLayoutSketch}
                    lineHighlightModes={savedLayoutHighlights}
                    readOnly
                    fillParent={false}
                  />
                </div>
              </div>
            )}
            {segments.length > 0 && (
              <div>
                <h3 className="mb-2 text-sm font-medium text-[var(--muted)]">
                  {hasLayoutPlanView ? 'Map view' : 'Fence outline'}
                </h3>
                <FenceDrawingMap segments={segments} gates={gates} center={center} className="min-h-[300px]" />
              </div>
            )}
          </div>
          {(segments.length > 0 || fence) && (
            <div className="mt-4 space-y-2">
              {segments.length > 0 && (
                <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 text-sm">
                  <span className="font-medium">Segment lengths:</span>
                  {segments.map((seg, i) => (
                    <span key={i} className="text-[var(--muted)]">
                      Line {i + 1}:{' '}
                      {seg.length_ft != null && Number.isFinite(Number(seg.length_ft))
                        ? `${Number(seg.length_ft).toFixed(1)} ft`
                        : '—'}
                    </span>
                  ))}
                </div>
              )}
              {fence && (
                <div className="flex flex-wrap gap-4 text-sm">
                  <span>
                    <strong>Total length:</strong>{' '}
                    {Number.isFinite(Number(fence.total_length_ft))
                      ? `${Number(fence.total_length_ft).toFixed(1)} ft`
                      : '—'}
                  </span>
                  {fence.has_removal && <span className="text-[var(--muted)]">Removal included</span>}
                  {gates.length > 0 && (
                    <span>
                      <strong>Gates:</strong> {gates.map((g) => `${g.quantity} ${g.gate_type}`).join(', ')}
                    </span>
                  )}
                </div>
              )}
            </div>
          )}
        </section>

      {showExportToAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => !submittingExport && setShowExportToAdmin(false)}>
          <div className="w-full max-w-lg rounded-2xl border border-[var(--line)] bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-semibold">Send fence layout for material quote</h3>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Choose who receives the layout and notes. Link suppliers under{' '}
              <Link href="/dashboard/suppliers" className="font-medium text-[var(--accent)] hover:underline">
                Suppliers
              </Link>
              .
            </p>
            <label className="mt-4 block text-sm font-medium text-[var(--text)]">Send to</label>
            <select
              value={exportSupplierId}
              onChange={(e) => {
                setExportSupplierId(e.target.value);
                setExportProduct({ fenceTypeId: '', fenceStyleId: '', colourOptionId: '' });
                setExportProductReady(false);
              }}
              className="mt-1 w-full rounded-lg border border-[var(--line)] px-3 py-2 text-sm outline-none focus:border-[var(--accent)]"
            >
              <option value="master">Platform team (legacy)</option>
              {linkedSuppliers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.company_name}
                </option>
              ))}
            </select>
            {linkedSuppliers.length === 0 && (
              <p className="mt-2 text-xs text-amber-800">No linked suppliers — only the platform team option is available until you add one.</p>
            )}
            {exportSupplierId !== 'master' && (
              <SupplierProductPicker
                supplierId={exportSupplierId}
                value={exportProduct}
                onChange={setExportProduct}
                onReadyChange={setExportProductReady}
              />
            )}
            <label className="mt-4 block text-sm font-medium text-[var(--text)]">Job address/PO #</label>
            <input
              type="text"
              value={exportJobAddress}
              onChange={(e) => setExportJobAddress(e.target.value)}
              placeholder="e.g. 53 Rothesay Ave or PO 4821"
              className="mt-1 w-full rounded-lg border border-[var(--line)] px-3 py-2 text-sm outline-none focus:border-[var(--accent)]"
            />
            <label className="mt-4 block text-sm font-medium text-[var(--text)]">Notes (optional)</label>
            <textarea
              value={exportNotes}
              onChange={(e) => setExportNotes(e.target.value)}
              placeholder="e.g. Need gate hardware, include removal…"
              rows={4}
              className="mt-1 w-full rounded-lg border border-[var(--line)] px-3 py-2 text-sm outline-none focus:border-[var(--accent)]"
            />
            <label className="mt-4 block text-sm font-medium text-[var(--text)]">Attachment (optional)</label>
            <input
              type="file"
              onChange={(e) => setExportAttachment(e.target.files?.[0] || null)}
              className="mt-1 block w-full text-sm"
              accept=".pdf,.jpg,.jpeg,.png,.webp,.gif,.txt,.docx,.xlsx"
            />
            {exportAttachment && (
              <p className="mt-1 text-xs text-[var(--muted)]">
                Selected: {exportAttachment.name} ({Math.round(exportAttachment.size / 1024)} KB)
              </p>
            )}
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={handleExportToAdmin}
                disabled={
                  submittingExport ||
                  !exportJobAddress.trim() ||
                  (exportSupplierId !== 'master' && !exportProductReady)
                }
                className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-medium text-white disabled:opacity-50 hover:bg-amber-600"
              >
                {submittingExport ? 'Sending…' : 'Send layout'}
              </button>
              <button
                type="button"
                onClick={() => !submittingExport && setShowExportToAdmin(false)}
                disabled={submittingExport}
                className="rounded-lg border border-[var(--line)] px-4 py-2 text-sm font-medium hover:bg-[var(--bg2)] disabled:opacity-50"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

        <section className="rounded-2xl border border-[var(--line)] bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold">Design choice</h2>
          {designSummary ? (
            <>
              <p className="mt-2 font-medium">{designSummary}</p>
              {designOption && (
                <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                  {designOption.height_ft != null && (
                    <><dt className="text-[var(--muted)]">Height</dt><dd>{designOption.height_ft} ft</dd></>
                  )}
                  {designOption.type && (
                    <><dt className="text-[var(--muted)]">Material / type</dt><dd>{designOption.type}</dd></>
                  )}
                  {designOption.style && (
                    <><dt className="text-[var(--muted)]">Style</dt><dd>{designOption.style}</dd></>
                  )}
                  {designOption.colour && (
                    <><dt className="text-[var(--muted)]">Colour</dt><dd>{designOption.colour}</dd></>
                  )}
                </dl>
              )}
            </>
          ) : (
            <p className="mt-2 text-sm text-[var(--muted)]">No design selected yet.</p>
          )}
          {quoteTotals && !(data.savedQuotes && data.savedQuotes.length > 0) && (
            <div className="mt-4 rounded-lg bg-[var(--bg2)] p-4">
              <div className="text-xs font-bold text-[var(--muted)]">Estimated range</div>
              <div className="text-xl font-bold">
                ${quoteTotals.total_low.toLocaleString('en-CA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} – ${quoteTotals.total_high.toLocaleString('en-CA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} CAD
              </div>
            </div>
          )}
        </section>

        {(data.savedQuotes && data.savedQuotes.length > 0) ? (
          <section className="rounded-2xl border border-[var(--line)] bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold mb-4">Saved Quotes</h2>
            <div className="space-y-3">
              {data.savedQuotes.map((q, idx) => (
                <div key={q.id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--line)] p-4">
                  <div>
                    <div className="font-semibold text-[var(--text)]">Quote #{data.savedQuotes!.length - idx}</div>
                    <div className="text-sm text-[var(--muted)]">Saved: {new Date(q.created_at).toLocaleString()}</div>
                  </div>
                  <div className="font-bold text-lg text-[var(--text)]">
                    ${q.grand_total.toLocaleString('en-CA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {q.calculator_state && (
                      <Link
                        href={`/dashboard/calculator?from=${id}&quote_id=${q.id}`}
                        className="inline-flex items-center gap-2 rounded-lg border border-[var(--accent)] bg-[var(--accent)]/10 px-3 py-2 text-sm font-semibold text-[var(--accent)] transition hover:bg-[var(--accent)]/20"
                      >
                        Load in Calculator
                      </Link>
                    )}
                    <Link
                      href={`/dashboard/customers/${id}/preview?quote_id=${q.id}`}
                      className="inline-flex items-center gap-2 rounded-lg border border-[var(--line)] bg-white px-3 py-2 text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--bg2)]"
                    >
                      Preview
                    </Link>
                    <a
                      href={`/api/contractor/customers/${id}/quote-pdf?quote_id=${q.id}`}
                      download={`quote-${q.id.slice(0, 8)}.pdf`}
                      className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-3 py-2 text-sm font-semibold text-white transition hover:opacity-90"
                    >
                      Download PDF
                    </a>
                    <button
                      type="button"
                      onClick={() => handleEmailQuote(q.id)}
                      disabled={emailingQuoteId === q.id}
                      className="inline-flex items-center gap-2 rounded-lg border border-[var(--line)] bg-white px-3 py-2 text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--bg2)] disabled:opacity-50"
                    >
                      {emailingQuoteId === q.id ? 'Sending…' : 'Email customer'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteQuote(q.id)}
                      disabled={deletingQuoteId === q.id}
                      className="rounded-lg border border-red-200 bg-white px-3 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                    >
                      {deletingQuoteId === q.id ? '...' : 'Delete'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ) : session.contractor_quote_text ? (
          <section className="rounded-2xl border border-[var(--line)] bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold">Your saved quote</h2>
                <p className="mt-1 text-sm text-[var(--muted)]">
                  {session.contractor_quote_saved_at
                    ? `Saved ${new Date(session.contractor_quote_saved_at).toLocaleString()}`
                    : 'Saved from Quote Calculator'}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link
                  href={`/dashboard/customers/${id}/preview`}
                  className="inline-flex items-center gap-2 rounded-xl border border-[var(--line)] bg-white px-4 py-2.5 text-sm font-semibold text-[var(--text)] shadow-sm transition hover:bg-[var(--bg2)]"
                >
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                  Preview quote
                </Link>
                <a
                  href={`/api/contractor/customers/${id}/quote-pdf`}
                  download="quote.pdf"
                  className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90"
                >
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Download PDF
                </a>
              </div>
            </div>
            <pre className="mt-4 whitespace-pre-wrap rounded-lg bg-[var(--bg2)] p-4 text-sm font-mono">
              {session.contractor_quote_text}
            </pre>
          </section>
        ) : null}
      </div>
    </div>
  );
}

function FollowUpCard({
  message,
  phone,
  copied,
  onCopy,
}: {
  message: string;
  phone: string | null;
  copied: boolean;
  onCopy: (message: string) => void;
}) {
  return (
    <section className="mt-6 rounded-2xl border border-[var(--line)] bg-white p-6 shadow-sm">
      <h2 className="text-lg font-semibold">Follow up</h2>
      <p className="mt-1 text-sm text-[var(--muted)]">
        Written from this lead. Send it as-is, or copy and tweak it.
      </p>
      <p className="mt-4 rounded-xl bg-[var(--bg2)] p-4 text-sm leading-relaxed text-[var(--text)]">{message}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => onCopy(message)}
          className="rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white"
        >
          {copied ? 'Copied' : 'Copy text'}
        </button>
        {phone ? (
          <a
            href={smsHref(phone, message)}
            className="rounded-xl border border-[var(--line)] bg-white px-4 py-2.5 text-sm font-semibold text-[var(--text)]"
          >
            Text {phone}
          </a>
        ) : null}
        {phone ? (
          <a
            href={`tel:${phone}`}
            className="rounded-xl border border-[var(--line)] bg-white px-4 py-2.5 text-sm font-semibold text-[var(--text)]"
          >
            Call
          </a>
        ) : null}
      </div>
    </section>
  );
}

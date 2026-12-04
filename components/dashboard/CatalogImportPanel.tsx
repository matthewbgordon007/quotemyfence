'use client';

import { useState } from 'react';
import { CATALOG_IMPORT_TEMPLATE, type CatalogDraft } from '@/lib/catalog-import-parse';

type Mode = 'sheet' | 'website' | 'photo';

export function CatalogImportPanel({ onImported }: { onImported: () => void }) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<Mode>('sheet');
  const [url, setUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [products, setProducts] = useState<CatalogDraft[] | null>(null);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [summary, setSummary] = useState<string | null>(null);

  function showPreview(next: CatalogDraft[]) {
    setProducts(next);
    setSelected(new Set(next.map((_, index) => index)));
    setSummary(null);
  }

  async function readResponse(response: Response) {
    const data = (await response.json().catch(() => ({}))) as { error?: string; products?: CatalogDraft[] };
    if (!response.ok) throw new Error(data.error || 'Could not read that.');
    if (!data.products?.length) throw new Error('Nothing to add was found.');
    showPreview(data.products);
  }

  async function onFile(file: File) {
    setError(null);
    setBusy(true);
    try {
      const body = new FormData();
      body.set('file', await shrinkPhoto(file));
      const response = await fetch('/api/contractor/catalog-import', { method: 'POST', body });
      await readResponse(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not read that file.');
    } finally {
      setBusy(false);
    }
  }

  async function onUrl(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const response = await fetch('/api/contractor/catalog-import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'url', url }),
      });
      await readResponse(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not read that page.');
    } finally {
      setBusy(false);
    }
  }

  async function commit() {
    if (!products) return;
    const chosen = products.filter((_, index) => selected.has(index));
    if (chosen.length === 0) {
      setError('Select at least one product.');
      return;
    }
    setError(null);
    setBusy(true);
    try {
      const response = await fetch('/api/contractor/catalog-import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'commit', products: chosen }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        stylesAdded?: number;
        coloursAdded?: number;
        pricesSet?: number;
        errors?: string[];
      };
      if (!response.ok) throw new Error(data.error || 'Could not add those products.');
      const extra = data.errors?.length ? ` ${data.errors.length} row${data.errors.length === 1 ? '' : 's'} need a look.` : '';
      setSummary(
        `Added ${data.stylesAdded ?? 0} style${data.stylesAdded === 1 ? '' : 's'} and ${data.coloursAdded ?? 0} colour${data.coloursAdded === 1 ? '' : 's'}. Prices set on ${data.pricesSet ?? 0}.${extra}`
      );
      setProducts(null);
      onImported();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add those products.');
    } finally {
      setBusy(false);
    }
  }

  async function shrinkPhoto(file: File): Promise<File> {
  if (!file.type.startsWith('image/')) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const max = 1600;
    const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.72));
    bitmap.close();
    if (!blob) return file;
    return new File([blob], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' });
  } catch {
    return file;
  }
}

function downloadTemplate() {
    const blob = new Blob([CATALOG_IMPORT_TEMPLATE], { type: 'text/csv' });
    const href = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = href;
    link.download = 'fence-products-template.csv';
    link.click();
    URL.revokeObjectURL(href);
  }

  return (
    <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
      >
        <span>
          <span className="block text-sm font-semibold text-slate-900">Add a whole catalog</span>
          <span className="mt-0.5 block text-sm text-slate-600">
            Spreadsheet, a page from your website, or a photo of a brochure.
          </span>
        </span>
        <span className="shrink-0 text-sm font-semibold text-blue-700">{open ? 'Hide' : 'Start'}</span>
      </button>
      {open && (
        <div className="border-t border-slate-100 px-5 py-5">
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['sheet', 'Spreadsheet'],
                ['website', 'Website link'],
                ['photo', 'Brochure photo'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setMode(id);
                  setError(null);
                }}
                className={`rounded-full px-3 py-1.5 text-sm font-semibold ${
                  mode === id ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {mode === 'sheet' && (
            <div className="mt-4 space-y-3">
              <p className="text-sm text-slate-600">
                Upload a CSV or Excel file. Columns we look for: type, height, style, colour, price per ft, single gate, double gate.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex cursor-pointer rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-500">
                  {busy ? 'Reading…' : 'Choose file'}
                  <input
                    type="file"
                    accept=".csv,.tsv,.txt,.xlsx,.xls,text/csv,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                    className="sr-only"
                    disabled={busy}
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      event.target.value = '';
                      if (file) void onFile(file);
                    }}
                  />
                </label>
                <button type="button" onClick={downloadTemplate} className="text-sm font-semibold text-blue-700 hover:text-blue-600">
                  Download a blank template
                </button>
              </div>
            </div>
          )}

          {mode === 'website' && (
            <form onSubmit={onUrl} className="mt-4 space-y-3">
              <p className="text-sm text-slate-600">
                Paste a page that lists your fence styles and prices. We read tables first, then use AI if the page is a paragraph of products.
              </p>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="url"
                  required
                  value={url}
                  onChange={(event) => setUrl(event.target.value)}
                  placeholder="https://yourcompany.com/products"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm"
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="shrink-0 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-60"
                >
                  {busy ? 'Reading…' : 'Read page'}
                </button>
              </div>
            </form>
          )}

          {mode === 'photo' && (
            <div className="mt-4 space-y-3">
              <p className="text-sm text-slate-600">
                Photograph a price sheet or brochure. We read the product names and prices. Nothing is added until you confirm the list.
              </p>
              <label className="inline-flex cursor-pointer rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-500">
                {busy ? 'Reading…' : 'Choose photo'}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="sr-only"
                  disabled={busy}
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    event.target.value = '';
                    if (file) void onFile(file);
                  }}
                />
              </label>
            </div>
          )}

          {error && <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
          {summary && <p className="mt-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-900">{summary}</p>}

          {products && (
            <div className="mt-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm font-semibold text-slate-900">{selected.size} of {products.length} selected</p>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void commit()}
                  className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
                >
                  {busy ? 'Adding…' : 'Add selected products'}
                </button>
              </div>
              <div className="mt-3 max-h-80 overflow-auto rounded-xl border border-slate-200">
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead className="sticky top-0 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-3 py-2" />
                      <th className="px-3 py-2">Type</th>
                      <th className="px-3 py-2">Style</th>
                      <th className="px-3 py-2">Colour</th>
                      <th className="px-3 py-2">Height</th>
                      <th className="px-3 py-2">$/ft</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((product, index) => (
                      <tr key={`${product.styleName}-${index}`} className="border-t border-slate-100">
                        <td className="px-3 py-2">
                          <input
                            type="checkbox"
                            checked={selected.has(index)}
                            onChange={() => {
                              setSelected((prev) => {
                                const next = new Set(prev);
                                if (next.has(index)) next.delete(index);
                                else next.add(index);
                                return next;
                              });
                            }}
                          />
                        </td>
                        <td className="px-3 py-2">{product.typeName}</td>
                        <td className="px-3 py-2 font-medium text-slate-900">{product.styleName}</td>
                        <td className="px-3 py-2">{product.colourName}</td>
                        <td className="px-3 py-2">{product.heightFt} ft</td>
                        <td className="px-3 py-2 tabular-nums">{product.pricePerFt ?? '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

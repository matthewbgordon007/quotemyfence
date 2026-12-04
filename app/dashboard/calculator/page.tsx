'use client';

import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { pickBestTierByInstallLength, pickBestTierByLength } from '@/lib/length-tier';
import {
  buildTypeScopeKey,
  buildTypeStyleScopeKey,
  DEFAULT_QUOTE_TEMPLATE_TEXT,
  QuoteTokenId,
  composeQuoteText,
  getMaterialQuoteTemplate,
} from '@/lib/quote-template';
import { hydrateQuoteTemplatesFromCompany } from '@/lib/hydrate-quote-templates';
import { materialLinesToTsv, normalizeMaterialListJson } from '@/lib/material-quote-lines';
import { segmentsFromLayoutLengthsFeet } from '@/lib/layout-segments-to-latlng';
import { ContractorPathTip } from '@/components/dashboard/ContractorPathTip';
import { DOUBLE_GATE_OPENING_FT, SINGLE_GATE_OPENING_FT, billedFeetScale, gateOpeningFeet } from '@/lib/billed-feet';

const field =
  'rounded-xl border border-slate-200/90 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20';

const cardShell =
  'overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-md shadow-slate-900/[0.04] ring-1 ring-slate-900/[0.03]';

const cardHeader =
  'border-b border-slate-100/90 bg-gradient-to-r from-slate-50/95 via-white to-blue-50/40 px-5 py-4 sm:px-6';

const FenceDrawingMap = dynamic(
  () => import('@/components/FenceDrawingMap').then((m) => ({ default: m.FenceDrawingMap })),
  {
    ssr: false,
    loading: () => (
      <div className="min-h-[220px] animate-pulse rounded-xl border border-slate-200/80 bg-gradient-to-br from-slate-100 to-slate-50" />
    ),
  }
);

type ProductOption = {
  id: string;
  height_ft: number;
  color: string | null;
  style_name: string | null;
};

type Product = {
  id: string;
  name: string;
  product_options: ProductOption[];
};

type PricingRule = {
  product_option_id?: string;
  colour_option_id?: string;
  fence_style_id?: string;
  base_price_per_ft_low: number;
  base_price_per_ft_high: number;
  single_gate_low: number;
  single_gate_high: number;
  double_gate_low: number;
  double_gate_high: number;
  removal_price_per_ft_low: number;
  removal_price_per_ft_high: number;
  minimum_job_low: number;
  minimum_job_high: number;
};

type ColourOption = { id: string; fence_style_id: string; color_name: string };
type FenceStyle = { id: string; fence_type_id: string; style_name: string };
type FenceType = { id: string; name: string };

type StyleInstallLengthTierRow = {
  fence_style_id: string;
  min_ft: number;
  max_ft: number | null;
  base_price_per_ft_low: number;
  base_price_per_ft_high: number;
  single_gate_low: number;
  single_gate_high: number;
  double_gate_low: number;
  double_gate_high: number;
  removal_price_per_ft_low: number;
  removal_price_per_ft_high: number;
  minimum_job_low: number;
  minimum_job_high: number;
};

function tierRowToPricingRule(t: StyleInstallLengthTierRow): PricingRule {
  return {
    fence_style_id: t.fence_style_id,
    base_price_per_ft_low: t.base_price_per_ft_low,
    base_price_per_ft_high: t.base_price_per_ft_high,
    single_gate_low: t.single_gate_low,
    single_gate_high: t.single_gate_high,
    double_gate_low: t.double_gate_low,
    double_gate_high: t.double_gate_high,
    removal_price_per_ft_low: t.removal_price_per_ft_low,
    removal_price_per_ft_high: t.removal_price_per_ft_high,
    minimum_job_low: t.minimum_job_low,
    minimum_job_high: t.minimum_job_high,
  };
}

type Segment = {
  key: string;
  name: string;
  meters: number;
  feet: number;
  lastEdited: 'meters' | 'feet';
  extend: boolean;
  shared: boolean;
  sharedWith: string;
};

const SEGMENTS: Segment[] = [
  { key: 'lhs_adj', name: 'LHS Adjacent', meters: 0, feet: 0, lastEdited: 'meters', extend: false, shared: false, sharedWith: '' },
  { key: 'lhs', name: 'LHS', meters: 0, feet: 0, lastEdited: 'meters', extend: false, shared: false, sharedWith: '' },
  { key: 'back', name: 'Back', meters: 0, feet: 0, lastEdited: 'meters', extend: false, shared: false, sharedWith: '' },
  { key: 'rhs', name: 'RHS', meters: 0, feet: 0, lastEdited: 'meters', extend: false, shared: false, sharedWith: '' },
  { key: 'rhs_adj', name: 'RHS Adjacent', meters: 0, feet: 0, lastEdited: 'meters', extend: false, shared: false, sharedWith: '' },
];

const M_TO_FT = 3.28084;
const ROUND_INC = 0.05;
const EXTEND_ADD = 2;
/** Gate assignment tied to a layout-drawn segment (index into `customerSegments`). */
const GATE_ASSIGN_DRAW_PREFIX = 'draw:';

function calcDraftStorageKey(contractorId: string) {
  return `qmf_calc_draft_v1_${contractorId}`;
}

function safeNum(v: unknown): number {
  return Number(v) || 0;
}

function sumGateQuantity(gates: { gate_type?: string; quantity?: number }[], type: string): number {
  return gates.reduce((total, gate) => {
    if (gate.gate_type !== type) return total;
    const qty = Number(gate.quantity);
    return total + (Number.isFinite(qty) && qty > 0 ? qty : 0);
  }, 0);
}

function moneyCAD(n: number): string {
  return (Number.isFinite(n) ? n : 0).toLocaleString('en-CA', { style: 'currency', currency: 'CAD' });
}

function roundToInc(x: number, inc: number): number {
  if (inc <= 0) return x;
  return Math.round(x / inc) * inc;
}

function calcFeetFinal(seg: Segment, extendAdd: number): number {
  const ftRaw = seg.feet;
  const ftRounded = roundToInc(ftRaw, ROUND_INC);
  const ftFinal = ftRounded + (seg.extend ? extendAdd : 0);
  return Math.max(0, Math.round(ftFinal * 100) / 100);
}

function fmtFeet(ft: number): string {
  return ft.toFixed(2) + "'";
}

function defaultSegmentKey(segs: Segment[]): string {
  return segs.find((s) => s.key === 'back')?.key ?? segs[0]?.key ?? 'back';
}

function padSingleGateSides(prev: string[], len: number, defaultKey: string): string[] {
  const next = prev.slice(0, len);
  const fill = next.length ? next[next.length - 1] : defaultKey;
  while (next.length < len) next.push(fill);
  return next;
}

function padDoubleGateSides(prev: string[], len: number, defaultKey: string): string[] {
  const next = prev.slice(0, len);
  const fill = next.length ? next[next.length - 1] : defaultKey;
  while (next.length < len) next.push(fill);
  return next;
}

function parseDrawLineGateValue(v: string): number | null {
  if (!v.startsWith(GATE_ASSIGN_DRAW_PREFIX)) return null;
  const n = parseInt(v.slice(GATE_ASSIGN_DRAW_PREFIX.length), 10);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

function feetForGateSideValue(
  v: string,
  feetFinalByKey: Record<string, number>,
  customerSegments: { length_ft?: number }[]
): number {
  const lineIdx = parseDrawLineGateValue(v);
  if (lineIdx != null && customerSegments[lineIdx]) {
    const raw = Number(customerSegments[lineIdx].length_ft);
    const ftRounded = roundToInc(Number.isFinite(raw) ? raw : 0, ROUND_INC);
    return Math.max(0, Math.round(ftRounded * 100) / 100);
  }
  return feetFinalByKey[v] ?? 0;
}

function labelForGateSideValue(
  v: string,
  segments: Segment[],
  customerSegments: { length_ft?: number }[],
  segmentAssignments: Record<string, number | null>
): string {
  const lineIdx = parseDrawLineGateValue(v);
  if (lineIdx != null && customerSegments[lineIdx]) {
    for (const seg of segments) {
      if (segmentAssignments[seg.key] === lineIdx) return seg.name;
    }
    return `Line ${lineIdx + 1}`;
  }
  return segments.find((s) => s.key === v)?.name ?? v;
}

type MapSeg = { start_lat: number; start_lng: number; end_lat: number; end_lng: number };

function buildMapGatesFromDrawSides(
  customerSegments: MapSeg[],
  singleGateSides: string[],
  doubleGateSides: string[],
  singleQty: number,
  doubleQty: number
): { gate_type: string; quantity: number; lat: number; lng: number }[] {
  const out: { gate_type: string; quantity: number; lat: number; lng: number }[] = [];
  if (customerSegments.length === 0) return out;

  function interp(seg: MapSeg, t: number) {
    const lat = seg.start_lat + (seg.end_lat - seg.start_lat) * t;
    const lng = seg.start_lng + (seg.end_lng - seg.start_lng) * t;
    return { lat, lng };
  }

  const slotOnLine = new Map<number, number>();
  const placeOnLine = (lineIdx: number): { lat: number; lng: number } | null => {
    const seg = customerSegments[lineIdx];
    if (!seg) return null;
    const n = (slotOnLine.get(lineIdx) ?? 0) + 1;
    slotOnLine.set(lineIdx, n);
    const t = Math.min(0.88, 0.22 + (n - 1) * 0.2);
    return interp(seg, t);
  };

  for (let i = 0; i < singleQty; i++) {
    const v = singleGateSides[i] ?? '';
    const li = parseDrawLineGateValue(v);
    if (li == null || li < 0 || li >= customerSegments.length) continue;
    const pos = placeOnLine(li);
    if (pos) out.push({ gate_type: 'single', quantity: 1, lat: pos.lat, lng: pos.lng });
  }
  for (let i = 0; i < doubleQty; i++) {
    const v = doubleGateSides[i] ?? '';
    const li = parseDrawLineGateValue(v);
    if (li == null || li < 0 || li >= customerSegments.length) continue;
    const pos = placeOnLine(li);
    if (pos) out.push({ gate_type: 'double', quantity: 1, lat: pos.lat, lng: pos.lng });
  }
  return out;
}

export default function CalculatorPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [pricingRules, setPricingRules] = useState<PricingRule[]>([]);
  const [types, setTypes] = useState<FenceType[]>([]);
  const [styles, setStyles] = useState<FenceStyle[]>([]);
  const [colours, setColours] = useState<ColourOption[]>([]);
  const [colourPricingRules, setColourPricingRules] = useState<PricingRule[]>([]);
  const [stylePricingRules, setStylePricingRules] = useState<PricingRule[]>([]);
  const [styleInstallLengthTiers, setStyleInstallLengthTiers] = useState<StyleInstallLengthTierRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [quoteAddress, setQuoteAddress] = useState('');
  const [homeownerName, setHomeownerName] = useState('');
  const [selectedTypeId, setSelectedTypeId] = useState<string | null>(null);
  const [selectedStyleId, setSelectedStyleId] = useState<string | null>(null);
  const [selectedColourId, setSelectedColourId] = useState<string | null>(null);
  const [pricePerFtOverride, setPricePerFtOverride] = useState<number | null>(null);
  const [segments, setSegments] = useState<Segment[]>(() => JSON.parse(JSON.stringify(SEGMENTS)));
  const [extendAdd, setExtendAdd] = useState(EXTEND_ADD);
  const removalFollowsLeadRef = useRef(false);
  const [singleGateQty, setSingleGateQty] = useState(0);
  const [doubleGateQty, setDoubleGateQty] = useState(0);
  const [hasRemoval, setHasRemoval] = useState(false);
  const [removalLineKeys, setRemovalLineKeys] = useState<Set<string>>(() => new Set());
  const [removalPricePerFtOverride, setRemovalPricePerFtOverride] = useState<number | null>(null);
  /** When set (e.g. material quote from supplier), override catalogue gate / minimum pricing. */
  const [singleGatePriceOverride, setSingleGatePriceOverride] = useState<number | null>(null);
  const [doubleGatePriceOverride, setDoubleGatePriceOverride] = useState<number | null>(null);
  const [minJobOverride, setMinJobOverride] = useState<number | null>(null);
  const [materialQuoteCustomerId, setMaterialQuoteCustomerId] = useState<string | null>(null);
  /** Quote session for one-click map → material calculator (saved quote row). */
  const [linkedQuoteSessionId, setLinkedQuoteSessionId] = useState<string | null>(null);
  /** Quote session when opened via supplier material quote bootstrap. */
  const [materialQuoteBootstrapSessionId, setMaterialQuoteBootstrapSessionId] = useState<string | null>(null);
  const [materialExportModalOpen, setMaterialExportModalOpen] = useState(false);
  const [savingSketchToProfile, setSavingSketchToProfile] = useState(false);
  const [exportingMapToMaterial, setExportingMapToMaterial] = useState(false);
  /** Supplier BOM / notes pasted on calculator (saved with quote / customer). */
  const [materialBomTsv, setMaterialBomTsv] = useState('');
  const [taxRate, setTaxRate] = useState(13);
  const [applyTax, setApplyTax] = useState(true);
  /** One segment key or `draw:N` (layout line index) per single gate (same order as quantity). */
  const [singleGateSides, setSingleGateSides] = useState<string[]>([]);
  /** One segment key or `draw:N` per double gate (both panels on the same line). */
  const [doubleGateSides, setDoubleGateSides] = useState<string[]>([]);
  const [customerSegments, setCustomerSegments] = useState<{ start_lat: number; start_lng: number; end_lat: number; end_lng: number; length_ft?: number }[]>([]);
  const [customerGates, setCustomerGates] = useState<{ gate_type: string; quantity: number; lat?: number | null; lng?: number | null }[]>([]);
  const [customerMapCenter, setCustomerMapCenter] = useState<[number, number] | undefined>(undefined);
  const [segmentAssignments, setSegmentAssignments] = useState<Record<string, number | null>>({});
  const [quoteTemplate, setQuoteTemplate] = useState(DEFAULT_QUOTE_TEMPLATE_TEXT);
  const [scopedTemplates, setScopedTemplates] = useState<Record<string, string>>({});
  const [contractorId, setContractorId] = useState<string | null>(null);
  const [contractorBrand, setContractorBrand] = useState<string>('');
  const [quoteDepositPct, setQuoteDepositPct] = useState(10);
  const [showMeters, setShowMeters] = useState(false);
  const draftHandledRef = useRef(false);
  const draftSaveTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const searchParams = useSearchParams();
  const router = useRouter();
  const fromCustomerId = searchParams.get('from');
  const quoteId = searchParams.get('quote_id');
  const materialQuoteId = searchParams.get('material_quote_id');
  const fromLayoutId = searchParams.get('from_layout');
  const layoutHomeownerFilter = searchParams.get('layout_homeowner');
  const effectiveCustomerId = fromCustomerId || materialQuoteCustomerId;

  const exportQuoteSessionId = useMemo(
    () =>
      linkedQuoteSessionId ||
      materialQuoteBootstrapSessionId ||
      (fromCustomerId && fromCustomerId.trim() !== '' ? fromCustomerId.trim() : null),
    [linkedQuoteSessionId, materialQuoteBootstrapSessionId, fromCustomerId],
  );

  useEffect(() => {
    if (!quoteId) setLinkedQuoteSessionId(null);
  }, [quoteId]);

  useEffect(() => {
    if (!materialQuoteId) setMaterialQuoteBootstrapSessionId(null);
  }, [materialQuoteId]);

  useEffect(() => {
    fetch('/api/contractor/me', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.id) {
          const id = data.id as string;
          setContractorId(id);
          setContractorBrand(data.website || data.company_name || '');
          const pct = Number(data.quote_deposit_pct);
          setQuoteDepositPct(Number.isFinite(pct) ? Math.max(0, Math.min(100, pct)) : 10);
          hydrateQuoteTemplatesFromCompany({
            id,
            company_name: data.company_name,
            slug: data.slug,
            quote_template_text: data.quote_template_text,
            quote_template_scoped: data.quote_template_scoped,
          })
            .then(({ globalText, scoped }) => {
              setQuoteTemplate(globalText);
              setScopedTemplates(scoped);
            })
            .catch(() => {});
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    async function load() {
      try {
        const [productsRes, hierarchyRes] = await Promise.all([
          fetch('/api/contractor/products', { cache: 'no-store' }),
          fetch('/api/contractor/product-hierarchy', { cache: 'no-store' }),
        ]);
        const productsData = productsRes.ok ? await productsRes.json() : {};
        const hierarchyData = hierarchyRes.ok ? await hierarchyRes.json() : {};

        const prods = Array.isArray(productsData?.products) ? productsData.products : [];
        const rules = Array.isArray(productsData?.pricingRules) ? productsData.pricingRules : [];
        const hierarchyTypes = Array.isArray(hierarchyData?.fenceTypes) ? hierarchyData.fenceTypes : [];
        const hierarchyStyles = Array.isArray(hierarchyData?.fenceStyles) ? hierarchyData.fenceStyles : [];
        const hierarchyColours = Array.isArray(hierarchyData?.colourOptions) ? hierarchyData.colourOptions : [];
        const colourRules = Array.isArray(hierarchyData?.colourPricingRules) ? hierarchyData.colourPricingRules : [];
        const styleRules = Array.isArray(hierarchyData?.stylePricingRules) ? hierarchyData.stylePricingRules : [];
        const installTiers = Array.isArray(hierarchyData?.styleInstallLengthTiers)
          ? (hierarchyData.styleInstallLengthTiers as StyleInstallLengthTierRow[])
          : [];

        setProducts(prods);
        setTypes(hierarchyTypes);
        setStyles(hierarchyStyles);
        setColours(hierarchyColours);
        setPricingRules(rules);
        setColourPricingRules(colourRules);
        setStylePricingRules(styleRules);
        setStyleInstallLengthTiers(installTiers);

        const openedFromJob = Boolean(fromCustomerId || quoteId || materialQuoteId);
        const firstType = openedFromJob ? null : hierarchyTypes[0];
        if (firstType) {
          const typeStyles = hierarchyStyles.filter((s: FenceStyle) => s.fence_type_id === firstType.id);
          const firstStyle = typeStyles[0];
          if (firstStyle) {
            const styleColours = hierarchyColours.filter((c: ColourOption) => c.fence_style_id === firstStyle.id);
            const styleHasRule =
              styleRules.some((r: { fence_style_id?: string }) => r?.fence_style_id === firstStyle.id) ||
              installTiers.some((t) => t.fence_style_id === firstStyle.id);
            const colourHasRule = (c: ColourOption) =>
              styleRules.some((r: { fence_style_id?: string }) => r?.fence_style_id === c.fence_style_id) ||
              installTiers.some((t) => t.fence_style_id === c.fence_style_id) ||
              colourRules.some((r: { colour_option_id?: string }) => r?.colour_option_id === c.id);
            const firstColourWithRule = styleHasRule
              ? styleColours[0]
              : styleColours.find(colourHasRule);
            if (firstColourWithRule) {
              setSelectedTypeId(firstType.id);
              setSelectedStyleId(firstStyle.id);
              setSelectedColourId(firstColourWithRule.id);
            }
          }
        }
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  useEffect(() => {
    const dk = defaultSegmentKey(segments);
    setSingleGateSides((prev) => padSingleGateSides(prev, singleGateQty, dk));
  }, [singleGateQty, segments]);

  useEffect(() => {
    const dk = defaultSegmentKey(segments);
    setDoubleGateSides((prev) => padDoubleGateSides(prev, doubleGateQty, dk));
  }, [doubleGateQty, segments]);

  useEffect(() => {
    const maxLine = customerSegments.length;
    const dk = defaultSegmentKey(segments);
    const coerce = (arr: string[], qty: number, pad: (p: string[], l: number, d: string) => string[]) => {
      const base = pad(arr, qty, dk);
      if (qty === 0) return arr.length > 0 ? [] : null;
      let changed = false;
      const out = base.map((v) => {
        const li = parseDrawLineGateValue(v);
        if (li != null && (maxLine === 0 || li >= maxLine)) {
          changed = true;
          return dk;
        }
        return v;
      });
      return changed ? out : null;
    };
    setSingleGateSides((prev) => coerce(prev, singleGateQty, padSingleGateSides) ?? prev);
    setDoubleGateSides((prev) => coerce(prev, doubleGateQty, padDoubleGateSides) ?? prev);
  }, [customerSegments.length, segments, singleGateQty, doubleGateQty]);

  useEffect(() => {
    if (loading) return;

    if (quoteId) {
      // If loading a specific saved quote, use its state
      fetch(`/api/contractor/quotes/${quoteId}`)
        .then((r) => {
          if (!r.ok) throw new Error('Not found');
          return r.json();
        })
        .then((data) => {
          if (data.quote?.quote_session_id) setLinkedQuoteSessionId(String(data.quote.quote_session_id));
          else setLinkedQuoteSessionId(null);
          const st = data.quote?.calculator_state;
          if (st) {
            if (st.homeownerName) setHomeownerName(st.homeownerName);
            if (st.quoteAddress) setQuoteAddress(st.quoteAddress);
            if (st.selectedTypeId) setSelectedTypeId(st.selectedTypeId);
            if (st.selectedStyleId) setSelectedStyleId(st.selectedStyleId);
            if (st.selectedColourId) setSelectedColourId(st.selectedColourId);
            if (st.pricePerFtOverride != null) setPricePerFtOverride(st.pricePerFtOverride);
            if (st.singleGatePriceOverride != null) setSingleGatePriceOverride(st.singleGatePriceOverride);
            if (st.doubleGatePriceOverride != null) setDoubleGatePriceOverride(st.doubleGatePriceOverride);
            if (st.minJobOverride != null) setMinJobOverride(st.minJobOverride);
            if (st.segments) setSegments(st.segments);
            if (st.extendAdd) setExtendAdd(st.extendAdd);
            if (st.singleGateQty != null) setSingleGateQty(st.singleGateQty);
            if (st.doubleGateQty != null) setDoubleGateQty(st.doubleGateQty);
            if (st.hasRemoval != null) setHasRemoval(st.hasRemoval);
            if (st.removalPricePerFtOverride != null) setRemovalPricePerFtOverride(safeNum(st.removalPricePerFtOverride));
            if (Array.isArray(st.removalLineKeys) && st.removalLineKeys.every((x: unknown) => typeof x === 'string')) {
              setRemovalLineKeys(new Set(st.removalLineKeys as string[]));
            } else if (st.hasRemoval) {
              const segs = Array.isArray(st.segments) ? (st.segments as Segment[]) : [];
              setRemovalLineKeys(new Set(segs.map((s) => s.key)));
            }
            if (st.taxRate != null) setTaxRate(st.taxRate);
            if (st.applyTax != null) setApplyTax(st.applyTax);
            if (Array.isArray(st.singleGateSides) && st.singleGateSides.every((x: unknown) => typeof x === 'string')) {
              setSingleGateSides(st.singleGateSides as string[]);
            } else if (st.gateSideKey && typeof st.singleGateQty === 'number' && st.singleGateQty > 0) {
              setSingleGateSides(Array.from({ length: st.singleGateQty }, () => String(st.gateSideKey)));
            }
            if (Array.isArray(st.doubleGateSides) && st.doubleGateSides.every((x: unknown) => typeof x === 'string')) {
              setDoubleGateSides(st.doubleGateSides as string[]);
            } else if (
              Array.isArray(st.doubleGateSides) &&
              st.doubleGateSides.every(
                (row: unknown) =>
                  Array.isArray(row) &&
                  row.length === 2 &&
                  typeof row[0] === 'string' &&
                  typeof row[1] === 'string'
              )
            ) {
              // Back-compat: old shape was [panel1, panel2]; keep panel1 side as the line.
              setDoubleGateSides((st.doubleGateSides as [string, string][]).map((row) => row[0]));
            } else if (st.gateSideKey && typeof st.doubleGateQty === 'number' && st.doubleGateQty > 0) {
              const k = String(st.gateSideKey);
              setDoubleGateSides(Array.from({ length: st.doubleGateQty }, () => k));
            }
            if (st.segmentAssignments) setSegmentAssignments(st.segmentAssignments);
            if (typeof st.materialBomTsv === 'string') setMaterialBomTsv(st.materialBomTsv);
          }
          const sessionIdForMap = typeof data.quote?.quote_session_id === 'string' ? data.quote.quote_session_id : null;
          const mapCustomerKey = (fromCustomerId && fromCustomerId.trim()) || sessionIdForMap;
          if (mapCustomerKey) {
            fetch(`/api/contractor/customers/${mapCustomerKey}`)
              .then((r) => (r.ok ? r.json() : null))
              .then((cdata) => {
                if (!cdata) return;
                const segs = cdata.segments || [];
                const gateList = cdata.gates || [];
                const prop = cdata.property;
                if (segs.length > 0) {
                  setCustomerSegments(segs);
                  if (prop?.latitude != null && prop?.longitude != null) {
                    setCustomerMapCenter([Number(prop.latitude), Number(prop.longitude)]);
                  }
                }
                if (gateList.length > 0) {
                  setCustomerGates(gateList);
                }
              })
              .catch(() => {});
          }
        })
        .catch(() => {
          alert('Could not load that saved quote — it may have been deleted. Starting fresh.');
        });
    } else if (materialQuoteId && !quoteId) {
      fetch(`/api/contractor/material-quote-requests/${encodeURIComponent(materialQuoteId)}/for-calculator`, {
        cache: 'no-store',
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (!data) return;
          if (data.quoteSessionId) setMaterialQuoteBootstrapSessionId(String(data.quoteSessionId));
          else setMaterialQuoteBootstrapSessionId(null);
          if (data.homeownerName) setHomeownerName(data.homeownerName);
          if (data.quoteAddress) setQuoteAddress(data.quoteAddress);
          if (data.customerId) setMaterialQuoteCustomerId(data.customerId);
          else setMaterialQuoteCustomerId(null);
          if (data.segments?.length) {
            setCustomerSegments(data.segments);
            if (data.mapCenter?.length === 2) {
              setCustomerMapCenter([Number(data.mapCenter[0]), Number(data.mapCenter[1])]);
            }
            setSegmentAssignments({ lhs_adj: null, lhs: null, back: null, rhs: null, rhs_adj: null });
          }
          if (data.gates?.length) {
            setCustomerGates(data.gates);
            const singleQty = sumGateQuantity(data.gates, 'single');
            const doubleQty = sumGateQuantity(data.gates, 'double');
            if (singleQty) setSingleGateQty(singleQty);
            if (doubleQty) setDoubleGateQty(doubleQty);
          }
          if (data.selectedColourOptionId) {
            const cid = data.selectedColourOptionId as string;
            setSelectedColourId(cid);
            fetch('/api/contractor/product-hierarchy')
              .then((r) => (r.ok ? r.json() : null))
              .then((h) => {
                if (!h?.colourOptions?.length) return;
                const colour = h.colourOptions.find((c: ColourOption) => c.id === cid);
                if (!colour) return;
                const style = (h.fenceStyles || []).find((s: FenceStyle) => s.id === colour.fence_style_id);
                if (!style) return;
                const type = (h.fenceTypes || []).find((t: FenceType) => t.id === style.fence_type_id);
                if (type) {
                  setSelectedTypeId(type.id);
                  setSelectedStyleId(style.id);
                }
              })
              .catch(() => {});
          }
          const mp = data.materialPricing as {
            pricePerFtOverride?: number | null;
            singleGateOverride?: number | null;
            doubleGateOverride?: number | null;
            minJobOverride?: number | null;
          } | null;
          if (mp) {
            if (mp.pricePerFtOverride != null && mp.pricePerFtOverride > 0) setPricePerFtOverride(mp.pricePerFtOverride);
            else setPricePerFtOverride(null);
            if (mp.singleGateOverride != null && mp.singleGateOverride > 0) setSingleGatePriceOverride(mp.singleGateOverride);
            else setSingleGatePriceOverride(null);
            if (mp.doubleGateOverride != null && mp.doubleGateOverride > 0) setDoubleGatePriceOverride(mp.doubleGateOverride);
            else setDoubleGatePriceOverride(null);
            if (mp.minJobOverride != null && mp.minJobOverride > 0) setMinJobOverride(mp.minJobOverride);
            else setMinJobOverride(null);
          } else {
            setPricePerFtOverride(null);
            setSingleGatePriceOverride(null);
            setDoubleGatePriceOverride(null);
            setMinJobOverride(null);
          }
          const bomList = normalizeMaterialListJson(data.supplierMaterialList);
          setMaterialBomTsv(bomList?.length ? materialLinesToTsv(bomList) : '');
        })
        .catch(() => {});
    } else if (fromCustomerId) {
      // If no saved quote, but we have a customer, populate from their lead data
      fetch(`/api/contractor/customers/${fromCustomerId}`)
        .then((r) => {
          if (!r.ok) throw new Error('Not found');
          return r.json();
        })
        .then((data) => {
          const c = data.customer;
          const prop = data.property;
          const fence = data.fence;
          const segs = data.segments || [];
          const gateList = data.gates || [];

          if (c) setHomeownerName(`${c.first_name || ''} ${c.last_name || ''}`.trim());
          if (prop?.formatted_address) setQuoteAddress(prop.formatted_address);
          if (fence?.has_removal) {
            setHasRemoval(true);
            removalFollowsLeadRef.current = true;
          }

          const singleQty = sumGateQuantity(gateList, 'single');
          const doubleQty = sumGateQuantity(gateList, 'double');
          if (singleQty) setSingleGateQty(singleQty);
          if (doubleQty) setDoubleGateQty(doubleQty);

          if (segs.length > 0) {
            setCustomerSegments(segs);
            if (prop?.latitude != null && prop?.longitude != null) {
              setCustomerMapCenter([Number(prop.latitude), Number(prop.longitude)]);
            }
            setSegmentAssignments({ lhs_adj: null, lhs: null, back: null, rhs: null, rhs_adj: null });
          }

          if (gateList.length > 0) {
            setCustomerGates(gateList);
          }

          const proj = data.project as {
            colour_option_id?: string | null;
            fence_style_id?: string | null;
            fence_type_id?: string | null;
          } | null;
          const colourToUse = fence?.selected_colour_option_id || proj?.colour_option_id || null;
          if (colourToUse) {
            setSelectedColourId(colourToUse);
            fetch('/api/contractor/product-hierarchy')
              .then((r) => (r.ok ? r.json() : null))
              .then((h) => {
                if (!h?.colourOptions?.length) return;
                const colour = h.colourOptions.find((c: ColourOption) => c.id === colourToUse);
                if (!colour) return;
                const style = (h.fenceStyles || []).find((s: FenceStyle) => s.id === colour.fence_style_id);
                if (!style) return;
                const type = (h.fenceTypes || []).find((t: FenceType) => t.id === style.fence_type_id);
                if (type) {
                  setSelectedTypeId(type.id);
                  setSelectedStyleId(style.id);
                }
              })
              .catch(() => {});
          } else if (proj?.fence_type_id && proj?.fence_style_id) {
            setSelectedTypeId(proj.fence_type_id);
            setSelectedStyleId(proj.fence_style_id);
          } else {
            setSelectedTypeId(null);
            setSelectedStyleId(null);
            setSelectedColourId(null);
          }
        })
        .catch(() => {});
    }
  }, [fromCustomerId, quoteId, materialQuoteId, loading]);

  useEffect(() => {
    if (loading || !contractorId) return;

    if (quoteId || materialQuoteId || fromCustomerId || fromLayoutId) {
      draftHandledRef.current = true;
      return;
    }

    if (draftHandledRef.current) return;
    draftHandledRef.current = true;

    try {
      const raw = sessionStorage.getItem(calcDraftStorageKey(contractorId));
      if (!raw) return;
      const st = JSON.parse(raw) as Record<string, unknown>;
      if (typeof st.homeownerName === 'string') setHomeownerName(st.homeownerName);
      if (typeof st.quoteAddress === 'string') setQuoteAddress(st.quoteAddress);
      if (typeof st.selectedTypeId === 'string') setSelectedTypeId(st.selectedTypeId);
      if (typeof st.selectedStyleId === 'string') setSelectedStyleId(st.selectedStyleId);
      if (typeof st.selectedColourId === 'string') setSelectedColourId(st.selectedColourId);
      if (st.pricePerFtOverride !== undefined) {
        setPricePerFtOverride(st.pricePerFtOverride === null ? null : safeNum(st.pricePerFtOverride));
      }
      if (st.singleGatePriceOverride !== undefined) {
        setSingleGatePriceOverride(st.singleGatePriceOverride === null ? null : safeNum(st.singleGatePriceOverride));
      }
      if (st.doubleGatePriceOverride !== undefined) {
        setDoubleGatePriceOverride(st.doubleGatePriceOverride === null ? null : safeNum(st.doubleGatePriceOverride));
      }
      if (st.minJobOverride !== undefined) {
        setMinJobOverride(st.minJobOverride === null ? null : safeNum(st.minJobOverride));
      }
      if (Array.isArray(st.segments)) setSegments(st.segments as Segment[]);
      if (st.extendAdd != null) setExtendAdd(safeNum(st.extendAdd));
      if (st.singleGateQty != null) setSingleGateQty(safeNum(st.singleGateQty));
      if (st.doubleGateQty != null) setDoubleGateQty(safeNum(st.doubleGateQty));
      if (st.hasRemoval != null) setHasRemoval(Boolean(st.hasRemoval));
      if (st.removalPricePerFtOverride !== undefined) {
        setRemovalPricePerFtOverride(st.removalPricePerFtOverride === null ? null : Number(st.removalPricePerFtOverride));
      }
      if (Array.isArray(st.removalLineKeys) && st.removalLineKeys.every((x) => typeof x === 'string')) {
        setRemovalLineKeys(new Set(st.removalLineKeys as string[]));
      } else if (st.hasRemoval && Array.isArray(st.segments)) {
        setRemovalLineKeys(new Set((st.segments as Segment[]).map((s) => s.key)));
      }
      if (st.taxRate != null) setTaxRate(safeNum(st.taxRate));
      if (st.applyTax != null) setApplyTax(Boolean(st.applyTax));
      if (Array.isArray(st.singleGateSides) && st.singleGateSides.every((x) => typeof x === 'string')) {
        setSingleGateSides(st.singleGateSides as string[]);
      }
      if (Array.isArray(st.doubleGateSides) && st.doubleGateSides.every((x) => typeof x === 'string')) {
        setDoubleGateSides(st.doubleGateSides as string[]);
      }
      if (st.segmentAssignments && typeof st.segmentAssignments === 'object') {
        setSegmentAssignments(st.segmentAssignments as Record<string, number | null>);
      }
      if (typeof st.materialBomTsv === 'string') setMaterialBomTsv(st.materialBomTsv);
    } catch {
      // ignore bad draft
    }
  }, [loading, contractorId, quoteId, materialQuoteId, fromCustomerId, fromLayoutId]);

  useEffect(() => {
    if (!removalFollowsLeadRef.current || !hasRemoval) return;
    const keys = segments.filter((seg) => seg.feet > 0).map((seg) => seg.key);
    if (keys.length === 0) return;
    setRemovalLineKeys(new Set(keys));
  }, [segments, hasRemoval]);

  useEffect(() => {
    if (loading || !fromLayoutId) return;
    let cancelled = false;
    draftHandledRef.current = true;
    fetch(`/api/contractor/layouts/${encodeURIComponent(fromLayoutId)}`, { credentials: 'include', cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((layout) => {
        if (cancelled || !layout?.drawing_data) return;
        const dd = layout.drawing_data as {
          segments?: { length_ft: number }[];
          gates?: { type: string; quantity: number }[];
          gate_placements?: { type: string; line_index: number }[];
          homeowners?: { id: string; name?: string; address?: string }[];
          segment_assignments?: string[][];
        };
        const assign = Array.isArray(dd.segment_assignments) ? dd.segment_assignments : [];
        const hoList = Array.isArray(dd.homeowners) ? dd.homeowners : [];
        const filterId = layoutHomeownerFilter;

        if (!filterId) {
          setHomeownerName('');
          setQuoteAddress('');
        }

        const ho =
          filterId && typeof filterId === 'string' ? hoList.find((h) => h.id === filterId) : undefined;
        if (ho) {
          if (ho.name) setHomeownerName(String(ho.name));
          if (ho.address) setQuoteAddress(String(ho.address));
        }

        const wantsHomeownerScope = Boolean(filterId) && hoList.some((h) => h.id === filterId);
        const fullLineTuples = (dd.segments || [])
          .map((s, originalIndex) => ({
            originalIndex,
            ft: Number(s.length_ft),
          }))
          .filter((x) => Number.isFinite(x.ft) && x.ft > 0);

        const filteredLineTuples = wantsHomeownerScope
          ? fullLineTuples.filter((x) => (assign[x.originalIndex] || []).includes(filterId as string))
          : fullLineTuples;

        const lens = filteredLineTuples.map((x) => x.ft);
        const oldToNew = new Map<number, number>();
        filteredLineTuples.forEach((t, newIdx) => oldToNew.set(t.originalIndex, newIdx));

        const baseLat = 43.653226;
        const baseLng = -79.3831843;
        const segs = segmentsFromLayoutLengthsFeet(lens, baseLat, baseLng);

        const emptyDrawingState = () => {
          setCustomerSegments([]);
          setCustomerMapCenter(undefined);
          setCustomerGates([]);
          setSegmentAssignments({ lhs_adj: null, lhs: null, back: null, rhs: null, rhs_adj: null });
          setSingleGateQty(0);
          setDoubleGateQty(0);
          setSingleGateSides([]);
          setDoubleGateSides([]);
        };

        if (segs.length === 0) {
          emptyDrawingState();
          return;
        }

        setCustomerSegments(segs);
        const midLat = segs.reduce((a, s) => a + (s.start_lat + s.end_lat) / 2, 0) / segs.length;
        const midLng = segs.reduce((a, s) => a + (s.start_lng + s.end_lng) / 2, 0) / segs.length;
        setCustomerMapCenter([midLat, midLng]);
        setSegmentAssignments({ lhs_adj: null, lhs: null, back: null, rhs: null, rhs_adj: null });

        const rawPlacements = Array.isArray(dd.gate_placements) ? dd.gate_placements : [];
        const normalizedPlacements = rawPlacements
          .map((p) => ({
            type: p.type === 'double' ? ('double' as const) : ('single' as const),
            line_index: Number(p.line_index),
          }))
          .filter((p) => Number.isFinite(p.line_index) && p.line_index >= 0);

        const placementsForScope = normalizedPlacements.filter((p) => oldToNew.has(p.line_index));
        const usePlacements = normalizedPlacements.length > 0;

        let single = 0;
        let double = 0;
        let singleSides: string[] = [];
        let doubleSides: string[] = [];

        if (usePlacements) {
          const singles = placementsForScope.filter((p) => p.type === 'single');
          const doubles = placementsForScope.filter((p) => p.type === 'double');
          single = singles.length;
          double = doubles.length;
          singleSides = singles.map((p) => `${GATE_ASSIGN_DRAW_PREFIX}${oldToNew.get(p.line_index)!}`);
          doubleSides = doubles.map((p) => `${GATE_ASSIGN_DRAW_PREFIX}${oldToNew.get(p.line_index)!}`);
        } else {
          for (const g of dd.gates || []) {
            if (g.type === 'single') single += Number(g.quantity) || 0;
            if (g.type === 'double') double += Number(g.quantity) || 0;
          }
          const dk = defaultSegmentKey(JSON.parse(JSON.stringify(SEGMENTS)) as Segment[]);
          singleSides = Array.from({ length: single }, () => dk);
          doubleSides = Array.from({ length: double }, () => dk);
        }

        setSingleGateQty(single);
        setDoubleGateQty(double);
        setSingleGateSides(singleSides);
        setDoubleGateSides(doubleSides);
        setCustomerGates(buildMapGatesFromDrawSides(segs, singleSides, doubleSides, single, double));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [loading, fromLayoutId, layoutHomeownerFilter]);

  useEffect(() => {
    if (!contractorId || loading || quoteId || materialQuoteId || fromCustomerId || fromLayoutId || !draftHandledRef.current)
      return;

    clearTimeout(draftSaveTimerRef.current);
    draftSaveTimerRef.current = setTimeout(() => {
      try {
        const payload = {
          homeownerName,
          quoteAddress,
          selectedTypeId,
          selectedStyleId,
          selectedColourId,
          pricePerFtOverride,
          singleGatePriceOverride,
          doubleGatePriceOverride,
          minJobOverride,
          segments,
          extendAdd,
          singleGateQty,
          doubleGateQty,
          hasRemoval,
          removalLineKeys: Array.from(removalLineKeys),
          removalPricePerFtOverride,
          taxRate,
          applyTax,
          singleGateSides,
          doubleGateSides,
          segmentAssignments,
          ...(materialQuoteId || materialBomTsv.trim() ? { materialBomTsv } : {}),
        };
        sessionStorage.setItem(calcDraftStorageKey(contractorId), JSON.stringify(payload));
      } catch {
        // ignore quota / private mode
      }
    }, 450);

    return () => clearTimeout(draftSaveTimerRef.current);
  }, [
    contractorId,
    loading,
    quoteId,
    materialQuoteId,
    fromCustomerId,
    fromLayoutId,
    homeownerName,
    quoteAddress,
    selectedTypeId,
    selectedStyleId,
    selectedColourId,
    pricePerFtOverride,
    singleGatePriceOverride,
    doubleGatePriceOverride,
    minJobOverride,
    segments,
    extendAdd,
    singleGateQty,
    doubleGateQty,
    hasRemoval,
    removalLineKeys,
    removalPricePerFtOverride,
    taxRate,
    applyTax,
    singleGateSides,
    doubleGateSides,
    segmentAssignments,
    materialBomTsv,
  ]);

  const stylesForType = selectedTypeId ? styles.filter((s) => s.fence_type_id === selectedTypeId) : [];
  const coloursForStyle = selectedStyleId ? colours.filter((c) => c.fence_style_id === selectedStyleId) : [];
  const styleHasPricing = (styleId: string) =>
    stylePricingRules.some((r) => r.fence_style_id === styleId) ||
    styleInstallLengthTiers.some((t) => t.fence_style_id === styleId);
  const colourHasPricing = (c: ColourOption) =>
    styleHasPricing(c.fence_style_id) || colourPricingRules.some((r) => r.colour_option_id === c.id);
  const coloursWithPricing = coloursForStyle.filter(colourHasPricing);

  const drawnFeetByKey: Record<string, number> = {};
  let drawnLength = 0;
  for (const seg of segments) {
    const ft = calcFeetFinal(seg, extendAdd);
    drawnFeetByKey[seg.key] = ft;
    drawnLength += ft;
  }
  const gateOpeningFt = Math.min(drawnLength, gateOpeningFeet(singleGateQty, doubleGateQty));
  const gateScale = billedFeetScale(drawnLength, gateOpeningFt);
  const feetFinalByKey: Record<string, number> = {};
  let billableLength = 0;
  let totalLength = 0;
  for (const seg of segments) {
    const ft = drawnFeetByKey[seg.key] * gateScale;
    feetFinalByKey[seg.key] = ft;
    totalLength += ft;
    billableLength += seg.shared ? ft * 0.5 : ft;
  }

  const selectedType = types.find((t) => t.id === selectedTypeId);
  const selectedColour = colours.find((c) => c.id === selectedColourId);
  const selectedColourDisplay = selectedColour;
  const selectedStyleIdForInstallTiers = selectedColour?.fence_style_id ?? selectedStyleId ?? null;
  const explicitInstallTiersForStyle = selectedStyleIdForInstallTiers
    ? styleInstallLengthTiers.filter((t) => t.fence_style_id === selectedStyleIdForInstallTiers)
    : [];

  const lengthTierPricingRule =
    explicitInstallTiersForStyle.length > 0 && totalLength > 0
      ? (() => {
          const picked = pickBestTierByInstallLength(explicitInstallTiersForStyle, totalLength);
          return picked ? tierRowToPricingRule(picked) : null;
        })()
      : null;

  const autoTierStyleId = (() => {
    if (explicitInstallTiersForStyle.length > 0) return null;
    if (!selectedTypeId || totalLength <= 0) return null;
    const allTierRows = styles
      .filter((s) => s.fence_type_id === selectedTypeId)
      .map((s) => ({
        styleId: s.id,
        styleName: s.style_name ?? '',
        hasRule: stylePricingRules.some((r) => r.fence_style_id === s.id),
      }))
      .filter((s) => s.hasRule);
    if (!allTierRows.length) return null;

    // Prefer tiers that also have the selected colour configured. Fallback to any matching tier.
    if (selectedColourDisplay?.color_name) {
      const colorTierRows = allTierRows.filter((s) =>
        colours.some((c) => c.fence_style_id === s.styleId && c.color_name === selectedColourDisplay.color_name)
      );
      const colorPick = pickBestTierByLength(colorTierRows, totalLength);
      if (colorPick) return colorPick.styleId;
    }

    const pick = pickBestTierByLength(allTierRows, totalLength);
    return pick?.styleId ?? null;
  })();

  const effectiveStyleId = autoTierStyleId ?? selectedColour?.fence_style_id ?? selectedStyleId ?? null;
  const styleRule = effectiveStyleId
    ? stylePricingRules.find((r) => r.fence_style_id === effectiveStyleId)
    : null;
  const colourRule = selectedColourId
    ? colourPricingRules.find((r) => r.colour_option_id === selectedColourId)
    : null;
  const rule = lengthTierPricingRule ?? styleRule ?? colourRule ?? null;

  const catalogueSingleGatePrice = rule
    ? (safeNum(rule.single_gate_low) + safeNum(rule.single_gate_high)) / 2 || 0
    : 0;
  const catalogueDoubleGatePrice = rule
    ? (safeNum(rule.double_gate_low) + safeNum(rule.double_gate_high)) / 2 || 0
    : 0;

  const cataloguePricePerFt = rule
    ? (safeNum(rule.base_price_per_ft_low) + safeNum(rule.base_price_per_ft_high)) / 2 || 0
    : 0;
  const pricePerFt = pricePerFtOverride != null ? pricePerFtOverride : cataloguePricePerFt;
  const singleGatePrice =
    singleGatePriceOverride != null && singleGatePriceOverride > 0
      ? singleGatePriceOverride
      : catalogueSingleGatePrice;
  const doubleGatePrice =
    doubleGatePriceOverride != null && doubleGatePriceOverride > 0
      ? doubleGatePriceOverride
      : catalogueDoubleGatePrice;
  const removalPerFt = rule ? safeNum(rule.removal_price_per_ft_low) : 0;
  const effectiveRemovalPricePerFt =
    removalPricePerFtOverride != null ? removalPricePerFtOverride : removalPerFt;
  const minJob =
    minJobOverride != null && minJobOverride > 0
      ? minJobOverride
      : rule
        ? (safeNum(rule.minimum_job_low) + safeNum(rule.minimum_job_high)) / 2 || 0
        : 0;

  const selectedStyle = styles.find((s) => s.id === (effectiveStyleId ?? selectedStyleId));
  const inferredHeight = (() => {
    const name = selectedType?.name || '';
    const m = name.match(/(\d+(?:\.\d+)?)\s*'?/);
    return m ? `${m[1]}'` : '';
  })();
  const optionLabel = selectedType
    ? [selectedType.name, selectedStyle?.style_name, selectedColourDisplay?.color_name].filter(Boolean).join(' • ')
    : null;

  const hasHierarchyOptions = types.some((t) => {
    const typeStyles = styles.filter((s) => s.fence_type_id === t.id);
    return typeStyles.some((s) => {
      const styleColours = colours.filter((c) => c.fence_style_id === s.id);
      return (
        stylePricingRules.some((r) => r.fence_style_id === s.id) ||
        styleInstallLengthTiers.some((tier) => tier.fence_style_id === s.id) ||
        styleColours.some((c) => colourPricingRules.some((r) => r.colour_option_id === c.id))
      );
    });
  });

  let privateTotal = 0;
  let sharedTotal = 0;
  const segmentCosts: Record<string, number> = {};
  for (const seg of segments) {
    const ft = feetFinalByKey[seg.key];
    const cost = ft * pricePerFt * (seg.shared ? 0.5 : 1);
    segmentCosts[seg.key] = cost;
    if (seg.shared) sharedTotal += cost;
    else privateTotal += cost;
  }
  const gateTotal =
    singleGateQty * singleGatePrice + doubleGateQty * doubleGatePrice;
  privateTotal += gateTotal;
  let removalPrivateTotal = 0;
  let removalSharedTotal = 0;
  const removalQuoteDetailLines: string[] = [];
  if (hasRemoval) {
    for (const seg of segments) {
      if (!removalLineKeys.has(seg.key)) continue;
      const ft = drawnFeetByKey[seg.key];
      if (ft <= 0) continue;
      const billable = ft * effectiveRemovalPricePerFt * (seg.shared ? 0.5 : 1);
      if (seg.shared) {
        removalSharedTotal += billable;
        const who = (seg.sharedWith || '').trim() || 'neighbour';
        removalQuoteDetailLines.push(
          `${seg.name}: ${fmtFeet(ft)} length shared 50% w ${who} ( ${moneyCAD(billable)} + Tax)`
        );
      } else {
        removalPrivateTotal += billable;
        removalQuoteDetailLines.push(
          `${seg.name}: ${fmtFeet(ft)} × ${moneyCAD(effectiveRemovalPricePerFt)}/ft = ${moneyCAD(billable)} + Tax`
        );
      }
    }
  }
  const removalTotal = removalPrivateTotal + removalSharedTotal;
  const removalLengthFt = segments.reduce((acc, seg) => {
    if (!removalLineKeys.has(seg.key)) return acc;
    return acc + (drawnFeetByKey[seg.key] || 0);
  }, 0);
  const subtotal = Math.max(privateTotal + sharedTotal + removalTotal, minJob);
  const taxAmount = applyTax ? subtotal * (taxRate / 100) : 0;
  const grandTotal = subtotal + taxAmount;
  const depositPct = Number.isFinite(quoteDepositPct) ? Math.max(0, Math.min(100, quoteDepositPct)) : 10;
  const deposit = grandTotal * (depositPct / 100);

  function updateSegment(index: number, updates: Partial<Segment>) {
    setSegments((prev) =>
      prev.map((s, i) => (i === index ? { ...s, ...updates } : s))
    );
  }

  function syncFromMeters(index: number, meters: number) {
    const feet = meters * M_TO_FT;
    updateSegment(index, { meters, feet, lastEdited: 'meters' });
  }

  function syncFromFeet(index: number, feet: number) {
    const meters = feet / M_TO_FT;
    updateSegment(index, { meters, feet, lastEdited: 'feet' });
  }

  function assignLineToSegment(segKey: string, segIdx: number, lineIndex: number | null) {
    setSegmentAssignments((prev) => ({ ...prev, [segKey]: lineIndex }));
    if (lineIndex != null && customerSegments[lineIndex]?.length_ft != null) {
      const ft = Number(customerSegments[lineIndex].length_ft);
      const meters = ft / M_TO_FT;
      updateSegment(segIdx, { feet: ft, meters, lastEdited: 'feet' });
    } else if (lineIndex === null) {
      updateSegment(segIdx, { feet: 0, meters: 0, lastEdited: 'feet' });
    }
  }

  function addSegment() {
    const newKey = `custom_${Date.now()}`;
    setSegments((prev) => [
      ...prev,
      { key: newKey, name: `Line ${prev.length + 1}`, meters: 0, feet: 0, lastEdited: 'feet', extend: false, shared: false, sharedWith: '' }
    ]);
  }

  function removeSegment(index: number) {
    if (!window.confirm('Are you sure you want to delete this line?')) return;
    setSegments((prev) => {
      const removed = prev[index];
      if (removed) {
        setRemovalLineKeys((keys) => {
          const next = new Set(keys);
          next.delete(removed.key);
          return next;
        });
      }
      return prev.filter((_, i) => i !== index);
    });
  }

  function toggleRemovalLine(key: string) {
    removalFollowsLeadRef.current = false;
    setRemovalLineKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  function selectAllRemovalLines() {
    setRemovalLineKeys(
      new Set(segments.filter((seg) => (feetFinalByKey[seg.key] || 0) > 0).map((seg) => seg.key))
    );
  }

  function clearRemovalLines() {
    setRemovalLineKeys(new Set());
  }

  function resetCalculator() {
    if (contractorId) {
      try {
        sessionStorage.removeItem(calcDraftStorageKey(contractorId));
      } catch {
        // ignore
      }
    }
    setQuoteAddress('');
    setHomeownerName('');
    setPricePerFtOverride(null);
    setMinJobOverride(null);
    setSingleGatePriceOverride(null);
    setDoubleGatePriceOverride(null);
    setCustomerSegments([]);
    setCustomerMapCenter(undefined);
    setSegmentAssignments({});
    setSegments(JSON.parse(JSON.stringify(SEGMENTS)));
    setSingleGateQty(0);
    setDoubleGateQty(0);
    setSingleGateSides([]);
    setDoubleGateSides([]);
    setHasRemoval(false);
    setRemovalLineKeys(new Set());
    setRemovalPricePerFtOverride(null);
    setApplyTax(true);
    if (types[0]) {
      const tStyles = styles.filter((s) => s.fence_type_id === types[0].id);
      const firstStyle = tStyles[0];
      if (firstStyle) {
        const sColours = colours.filter((c) => c.fence_style_id === firstStyle.id);
        const styleHasRule = stylePricingRules.some((r) => r.fence_style_id === firstStyle.id);
        const firstWithRule = styleHasRule
          ? sColours[0]
          : sColours.find((c) => colourPricingRules.some((r) => r.colour_option_id === c.id));
        setSelectedTypeId(types[0].id);
        setSelectedStyleId(firstStyle.id);
        setSelectedColourId(firstWithRule?.id ?? null);
      }
    }
  }

  const quoteLines: string[] = [];
  const privateQuoteLines: string[] = [];
  const sharedQuoteLines: string[] = [];
  for (const seg of segments) {
    const ft = feetFinalByKey[seg.key];
    if (ft <= 0) continue;
    const cost = segmentCosts[seg.key];
    if (seg.shared) {
      const who = (seg.sharedWith || '').trim() || 'neighbour';
      const line = `- ${seg.name}: ${fmtFeet(ft)} shared 50% with ${who} @ ${moneyCAD(pricePerFt)}/ft = ${moneyCAD(cost)}`;
      quoteLines.push(line);
      sharedQuoteLines.push(`- ${seg.name}: ${fmtFeet(ft)} length shared 50% w ${who} ( ${moneyCAD(cost)} + Tax)`);
    } else {
      const line = `- ${seg.name}: ${fmtFeet(ft)} @ ${moneyCAD(pricePerFt)}/ft = ${moneyCAD(cost)}`;
      quoteLines.push(line);
      privateQuoteLines.push(`- ${seg.name}: ${fmtFeet(ft)} = ( ${moneyCAD(cost)} + Tax )`);
    }
  }

  const totalGateCount = Math.max(0, singleGateQty + doubleGateQty);
  const gateInstalledParts: string[] = [];
  singleGateSides.slice(0, singleGateQty).forEach((key) => {
    const ft = feetForGateSideValue(key, feetFinalByKey, customerSegments);
    const sideLabel = labelForGateSideValue(key, segments, customerSegments, segmentAssignments);
    gateInstalledParts.push(ft > 0 ? `${sideLabel} ${fmtFeet(ft)}` : sideLabel);
  });
  doubleGateSides.slice(0, doubleGateQty).forEach((key) => {
    const ft = feetForGateSideValue(key, feetFinalByKey, customerSegments);
    const sideLabel = labelForGateSideValue(key, segments, customerSegments, segmentAssignments);
    gateInstalledParts.push(ft > 0 ? `${sideLabel} ${fmtFeet(ft)}` : sideLabel);
  });
  const gateInstalledLength = gateInstalledParts.length > 0 ? gateInstalledParts.join(' | ') : '—';
  const lengthExpression = segments
    .map((seg) => feetFinalByKey[seg.key])
    .filter((ft) => ft > 0)
    .map((ft) => fmtFeet(ft))
    .join(' + ');

  const removalQuoteLine =
    removalQuoteDetailLines.length > 0
      ? `Removal Cost:\n\n${removalQuoteDetailLines.join('\n')}`
      : null;
  const sharedSectionLines = [...sharedQuoteLines];
  if (removalQuoteLine) {
    if (sharedSectionLines.length > 0) sharedSectionLines.push('');
    sharedSectionLines.push(removalQuoteLine);
  }

  const quoteTokenValues: Record<QuoteTokenId, string> = {
    brand: contractorBrand || '—',
    homeowner: homeownerName || '—',
    location: quoteAddress || '—',
    product: optionLabel || '—',
    style: selectedStyle?.style_name || '—',
    color: selectedColourDisplay?.color_name || '—',
    gateInstalledLength,
    lengthExpression: lengthExpression || '—',
    privateLengths: privateQuoteLines.length ? privateQuoteLines.join('\n') : '- (No private lengths entered)',
    sharedLengths: sharedSectionLines.length ? sharedSectionLines.join('\n') : '- (No shared lengths entered)',
    pricePerLinearFt: moneyCAD(pricePerFt),
    gateKitPrice: moneyCAD(singleGatePrice || doubleGatePrice || 0),
    gates: String(totalGateCount),
    lengths: quoteLines.length ? quoteLines.join('\n') : '- (No lengths entered)',
    privateTotal: moneyCAD(privateTotal - gateTotal),
    sharedTotal: moneyCAD(sharedTotal),
    gateTotal: moneyCAD(gateTotal),
    removalTotal: moneyCAD(removalTotal),
    subtotal: `${moneyCAD(subtotal)}${applyTax ? '' : ' (before tax)'}`,
    taxLine: applyTax ? `${taxRate}%: ${moneyCAD(taxAmount)}` : 'Not applied',
    grandTotal: moneyCAD(grandTotal),
    deposit: moneyCAD(deposit),
  };

  const scopedTypeStyleTemplate =
    selectedType?.name && selectedStyle?.style_name
      ? scopedTemplates[buildTypeStyleScopeKey(selectedType.name, selectedStyle.style_name)]
      : undefined;
  const scopedTypeTemplate =
    selectedType?.name ? scopedTemplates[buildTypeScopeKey(selectedType.name)] : undefined;
  const materialTemplate = getMaterialQuoteTemplate(selectedType?.name);
  const baseTemplate =
    scopedTypeStyleTemplate ||
    scopedTypeTemplate ||
    materialTemplate ||
    quoteTemplate ||
    DEFAULT_QUOTE_TEMPLATE_TEXT;
  const activeTemplate = baseTemplate.replaceAll('[[HEIGHT]]', inferredHeight);
  const quoteText = composeQuoteText(activeTemplate, quoteTokenValues);

  const performExportMapToMaterialCalculator = useCallback(async () => {
    const sid = exportQuoteSessionId;
    if (!sid || customerSegments.length === 0) {
      alert(
        'Open this calculator from a lead (Customers) or a saved quote so the map fence is tied to a job, then try again.',
      );
      return;
    }
    setExportingMapToMaterial(true);
    try {
      const res = await fetch('/api/contractor/material-quote', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          quote_session_id: sid,
          description: 'Contractor quote — map fence to FMS material calculator',
          supplier_contractor_id: null,
        }),
      });
      const json = (await res.json()) as { error?: string; id?: string };
      if (!res.ok) throw new Error(json.error || 'Failed to create material request');
      if (!json.id) throw new Error('No material request id returned');
      setMaterialExportModalOpen(false);
      window.location.href = `/dashboard/material-calculator?from_material_quote=${encodeURIComponent(String(json.id))}`;
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Failed to open material calculator');
    } finally {
      setExportingMapToMaterial(false);
    }
  }, [exportQuoteSessionId, customerSegments.length]);

  const handleSaveMapSketchToProfile = useCallback(async () => {
    const sid = exportQuoteSessionId;
    if (!sid) return;
    setSavingSketchToProfile(true);
    try {
      const res = await fetch('/api/contractor/material-list-saves', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          quote_session_id: sid,
          title: quoteAddress.trim() || undefined,
        }),
      });
      const json = (await res.json()) as { error?: string; id?: string };
      if (!res.ok) throw new Error(json.error || 'Failed to save');
      alert(
        `Saved under your account as “${quoteAddress.trim() || 'Material list'}”. Open Account → Material lists to reopen this sketch, or continue to the calculator when you are ready.`,
      );
      setMaterialExportModalOpen(false);
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Failed to save');
    } finally {
      setSavingSketchToProfile(false);
    }
  }, [exportQuoteSessionId, quoteAddress]);

  async function copyQuote() {
    try {
      await navigator.clipboard.writeText(quoteText);
      alert('Quote copied to clipboard.');
    } catch {
      prompt('Copy this text:', quoteText);
    }
  }

  const [savingToCustomer, setSavingToCustomer] = useState(false);
  
  function getCalculatorState() {
    return {
      homeownerName,
      quoteAddress,
      selectedTypeId,
      selectedStyleId,
      selectedColourId,
      pricePerFtOverride,
      singleGatePriceOverride,
      doubleGatePriceOverride,
      minJobOverride,
      segments,
      extendAdd,
      singleGateQty,
      doubleGateQty,
      hasRemoval,
      removalLineKeys: Array.from(removalLineKeys),
      removalPricePerFtOverride,
      taxRate,
      applyTax,
      singleGateSides,
      doubleGateSides,
      segmentAssignments,
      ...(materialQuoteId || materialBomTsv.trim() ? { materialBomTsv } : {}),
    };
  }

  async function persistCustomerQuote(): Promise<string | null> {
    if (!effectiveCustomerId) return null;
    const res = await fetch(`/api/contractor/customers/${effectiveCustomerId}/quote`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        quote_text: quoteText,
        grand_total: grandTotal,
        calculator_state: getCalculatorState(),
      }),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      alert((body as { error?: string }).error || 'Failed to save quote.');
      return null;
    }
    return typeof (body as { quote_id?: string }).quote_id === 'string'
      ? (body as { quote_id: string }).quote_id
      : '';
  }

  async function saveToCustomer() {
    if (!effectiveCustomerId) return;
    setSavingToCustomer(true);
    try {
      const quoteSaved = await persistCustomerQuote();
      if (quoteSaved !== null) {
        alert('Quote saved to customer.');
        router.push(`/dashboard/customers/${effectiveCustomerId}`);
      }
    } catch {
      alert('Failed to save quote.');
    } finally {
      setSavingToCustomer(false);
    }
  }

  async function saveAndEmail() {
    if (!effectiveCustomerId) return;
    if (!selectedStyleId) {
      alert('Pick a fence before sending.');
      return;
    }
    setSavingToCustomer(true);
    try {
      const savedQuoteId = await persistCustomerQuote();
      if (savedQuoteId === null) return;
      const emailRes = await fetch(`/api/contractor/customers/${effectiveCustomerId}/send-quote-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(savedQuoteId ? { quote_id: savedQuoteId } : {}),
      });
      const emailBody = await emailRes.json().catch(() => ({}));
      if (!emailRes.ok) {
        alert((emailBody as { error?: string }).error || 'The quote was saved. The email did not send.');
        router.push(`/dashboard/customers/${effectiveCustomerId}`);
        return;
      }
      alert('Quote saved and emailed. The customer can accept it from the link.');
      router.push(`/dashboard/customers/${effectiveCustomerId}`);
    } catch {
      alert('Failed to send the quote.');
    } finally {
      setSavingToCustomer(false);
    }
  }

  async function saveAsNewQuote() {
    setSavingToCustomer(true);
    try {
      const res = await fetch(`/api/contractor/quotes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          quote_text: quoteText, 
          grand_total: grandTotal,
          calculator_state: getCalculatorState(),
          homeowner_name: homeownerName,
          quote_address: quoteAddress,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        alert('Quote saved as a new lead.');
        router.push(`/dashboard/customers/${data.quote_session_id}`);
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to save quote.');
      }
    } catch {
      alert('Failed to save quote.');
    } finally {
      setSavingToCustomer(false);
    }
  }

  if (loading) {
    return (
      <div className="relative mx-auto flex max-w-6xl flex-col gap-8 pb-10">
        <div className="h-9 w-80 animate-pulse rounded-xl bg-gradient-to-r from-slate-200/90 to-slate-100/80" />
        <div className="h-4 max-w-xl animate-pulse rounded-md bg-slate-200/50" />
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(300px,380px)]">
          <div className="space-y-5">
            <div className="h-80 animate-pulse rounded-2xl bg-gradient-to-br from-slate-200/80 to-slate-100/60" />
            <div className="h-96 animate-pulse rounded-2xl bg-gradient-to-br from-slate-200/60 to-slate-100/40" />
          </div>
          <div className="h-80 animate-pulse rounded-2xl bg-gradient-to-br from-blue-100/40 to-slate-200/50" />
        </div>
      </div>
    );
  }

  if (!hasHierarchyOptions) {
    return (
      <div className="relative mx-auto max-w-lg overflow-hidden rounded-2xl border border-slate-200/80 bg-white px-8 py-14 text-center shadow-lg shadow-slate-900/[0.06] ring-1 ring-slate-900/[0.03]">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-blue-50/80 via-transparent to-indigo-50/40" aria-hidden />
        <div className="relative mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
          <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z"
            />
          </svg>
        </div>
        <p className="relative mt-5 text-xs font-semibold uppercase tracking-wide text-slate-500">Quote calculator</p>
        <h2 className="relative mt-2 text-xl font-bold tracking-tight text-slate-900">Set up products first</h2>
        <p className="relative mx-auto mt-3 max-w-sm text-sm leading-relaxed text-slate-600">
          Add fence types, styles, and colours with pricing in Products, then return here to price jobs.
        </p>
        <Link
          href="/dashboard/products"
          className="relative mt-8 inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-600/25 transition hover:bg-blue-500 active:scale-[0.98]"
        >
          <span>Go to Products</span>
          <svg className="h-4 w-4 opacity-90" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
          </svg>
        </Link>
      </div>
    );
  }

  return (
    <>
    <div className="relative mx-auto w-full max-w-6xl space-y-10 pb-10">
      <div className="pointer-events-none absolute -right-24 -top-20 h-72 w-72 rounded-full bg-blue-500/[0.07] blur-3xl" aria-hidden />
      <div className="pointer-events-none absolute -left-20 top-40 h-56 w-56 rounded-full bg-indigo-500/[0.06] blur-3xl" aria-hidden />

      <div className="relative flex flex-col gap-8 border-b border-slate-200/70 pb-10 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex gap-5">
          <div className="hidden shrink-0 sm:flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-600/25">
            <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15.75 15.75V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-7.5A2.25 2.25 0 016 8.25h2.25m9 0V6A2.25 2.25 0 0015 3.75h-4.5A2.25 2.25 0 006 6v3.75m9 0H6M9 12h6"
              />
            </svg>
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">Sales tools</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Quote calculator</h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
              Build quotes from your catalog. Enter lengths in feet, map customer drawing lines to sides when
              available, then copy or save.
            </p>
            <div className="mt-4 max-w-3xl">
              <ContractorPathTip page="quote" />
            </div>
            {effectiveCustomerId && (
              <Link
                href={`/dashboard/customers/${effectiveCustomerId}`}
                className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-blue-600 transition hover:text-blue-500"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
                </svg>
                Back to this lead
              </Link>
            )}
            {materialQuoteId ? (
              <p className="mt-3 max-w-2xl rounded-xl border border-emerald-200/80 bg-emerald-50/80 px-4 py-3 text-sm text-emerald-950">
                Loaded from a supplier material request. Per-foot, gate, and minimum pricing use your linked supplier’s{' '}
                <span className="font-semibold">contractor material</span> rates when that style is imported from them;
                otherwise your normal catalogue prices apply.
                <Link
                  href={`/dashboard/material-calculator?from_material_quote=${encodeURIComponent(materialQuoteId)}`}
                  className="mt-2 block font-semibold text-emerald-900 underline hover:text-emerald-950"
                >
                  Open the same job in the FMS material calculator (plan sketch, line lengths, gates)
                </Link>
              </p>
            ) : null}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/dashboard/products"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200/90 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 active:scale-[0.98]"
          >
            <svg className="h-4 w-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4"
              />
            </svg>
            Products
          </Link>
          <Link
            href="/dashboard/customers"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200/90 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 active:scale-[0.98]"
          >
            <svg className="h-4 w-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z"
              />
            </svg>
            Leads
          </Link>
        </div>
      </div>

      <div className="relative grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(300px,400px)] lg:items-start">
        <div className="space-y-6">
          {materialQuoteId ? (
            <details className={cardShell}>
              <summary className="cursor-pointer list-none px-5 py-4 text-sm font-semibold text-slate-900 sm:px-6">
                More — material list
              </summary>
              <div className={cardHeader}>
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/40" aria-hidden />
                  <h2 className="text-base font-semibold text-slate-900">Material list (from supplier sheet)</h2>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Paste tab-separated rows from the supplier&apos;s sheet or email. This text is stored when you use{' '}
                  <span className="font-medium">Save to customer</span> or <span className="font-medium">Save quote</span>{' '}
                  below.
                </p>
              </div>
              <div className="p-5 sm:p-6">
                <textarea
                  value={materialBomTsv}
                  onChange={(e) => setMaterialBomTsv(e.target.value)}
                  rows={8}
                  className={`${field} min-h-[10rem] font-mono text-xs`}
                  placeholder="Description&#9;Qty&#9;Unit&#9;Unit $&#9;Line $"
                  spellCheck={false}
                />
              </div>
            </details>
          ) : null}
          <div className={cardShell}>
            <div className={`${cardHeader} flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between`}>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 shrink-0 rounded-full bg-blue-500 shadow-sm shadow-blue-500/50" aria-hidden />
                  <h2 className="text-base font-semibold text-slate-900">Quote setup</h2>
                </div>
                <p className="mt-1 text-xs text-slate-500">Homeowner • Address • Product • Gates • Tax</p>
              </div>
              {optionLabel && (
                <p
                  className="max-w-full truncate rounded-lg border border-blue-100 bg-blue-50/90 px-3 py-1.5 text-xs font-medium text-blue-900 shadow-sm"
                  title={optionLabel}
                >
                  {optionLabel}
                </p>
              )}
            </div>
            <div className="space-y-6 p-5 sm:p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">Homeowner name</label>
                  <input
                    type="text"
                    value={homeownerName}
                    onChange={(e) => setHomeownerName(e.target.value)}
                    placeholder="e.g., John Smith"
                    className={field}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">Address / location</label>
                  <input
                    type="text"
                    value={quoteAddress}
                    onChange={(e) => setQuoteAddress(e.target.value)}
                    placeholder="e.g., 113 Ocala Street"
                    className={field}
                  />
                </div>
              </div>
              <div className="space-y-4 border-t border-slate-100 pt-6">
                {fromCustomerId && !selectedStyleId ? (
                  <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-950">
                    This lead did not pick a fence. Choose the type and style before the price is sent.
                  </p>
                ) : null}
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">Fence type</label>
                  <select
                    value={selectedTypeId || ''}
                    onChange={(e) => {
                      const id = e.target.value || null;
                      setSelectedTypeId(id);
                      setSelectedStyleId(null);
                      setSelectedColourId(null);
                      setPricePerFtOverride(null);
                      setMinJobOverride(null);
                      setSingleGatePriceOverride(null);
                      setDoubleGatePriceOverride(null);
                      if (id) {
                        const tStyles = styles.filter((s) => s.fence_type_id === id);
                        const firstStyle = tStyles[0];
                        if (firstStyle) {
                          setSelectedStyleId(firstStyle.id);
                          const sColours = colours.filter((c) => c.fence_style_id === firstStyle.id);
                          const styleHasRule = stylePricingRules.some((r) => r.fence_style_id === firstStyle.id);
                          const firstWithRule = styleHasRule
                            ? sColours[0]
                            : sColours.find((c) => colourPricingRules.some((r) => r.colour_option_id === c.id));
                          if (firstWithRule) setSelectedColourId(firstWithRule.id);
                        }
                      }
                    }}
                    className={field}
                  >
                    <option value="">Select type</option>
                    {types.map((t) => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">Style</label>
                    <select
                      value={selectedStyleId || ''}
                      onChange={(e) => {
                        const id = e.target.value || null;
                        setSelectedStyleId(id);
                        setSelectedColourId(null);
                        setPricePerFtOverride(null);
                        setMinJobOverride(null);
                        setSingleGatePriceOverride(null);
                        setDoubleGatePriceOverride(null);
                        if (id) {
                          const sColours = colours.filter((c) => c.fence_style_id === id);
                          const styleHasRule = stylePricingRules.some((r) => r.fence_style_id === id);
                          const firstWithRule = styleHasRule
                            ? sColours[0]
                            : sColours.find((c) => colourPricingRules.some((r) => r.colour_option_id === c.id));
                          if (firstWithRule) setSelectedColourId(firstWithRule.id);
                        }
                      }}
                      className={`${field} disabled:cursor-not-allowed disabled:opacity-50`}
                      disabled={!selectedTypeId}
                    >
                      <option value="">Select style</option>
                      {stylesForType.map((s) => (
                        <option key={s.id} value={s.id}>{s.style_name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">Colour</label>
                    <select
                      value={selectedColourId || ''}
                      onChange={(e) => {
                        setSelectedColourId(e.target.value || null);
                        setPricePerFtOverride(null);
                        setMinJobOverride(null);
                        setSingleGatePriceOverride(null);
                        setDoubleGatePriceOverride(null);
                      }}
                      className={`${field} disabled:cursor-not-allowed disabled:opacity-50`}
                      disabled={!selectedStyleId}
                    >
                      <option value="">Select colour</option>
                      {coloursWithPricing.map((c) => (
                        <option key={c.id} value={c.id}>{c.color_name}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="rounded-xl border border-blue-100/80 bg-gradient-to-br from-blue-50/90 via-white to-slate-50/50 p-4 shadow-sm ring-1 ring-blue-500/5">
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Price per ft <span className="font-normal text-slate-500">(catalogue default — editable for this quote only)</span>
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-slate-600">$</span>
                    <input
                      type="number"
                      step="0.01"
                      min={0}
                      value={pricePerFt > 0 ? pricePerFt : ''}
                      onChange={(e) => {
                        const v = safeNum(e.target.value);
                        setPricePerFtOverride(v > 0 ? v : null);
                      }}
                      placeholder={cataloguePricePerFt > 0 ? String(cataloguePricePerFt) : '—'}
                      className="w-32 rounded-xl border border-slate-200/90 bg-white px-3 py-2.5 text-sm font-semibold tabular-nums text-slate-900 shadow-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:opacity-50"
                      disabled={!selectedTypeId || !selectedStyleId}
                    />
                    <span className="text-xs text-slate-500">/ ft</span>
                    {pricePerFtOverride != null && (
                      <button
                        type="button"
                        onClick={() => setPricePerFtOverride(null)}
                        className="text-xs font-semibold text-blue-600 hover:text-blue-500 hover:underline"
                      >
                        Reset to catalogue
                      </button>
                    )}
                  </div>
                  {(!selectedTypeId || !selectedStyleId) && (
                    <p className="mt-2 text-xs text-slate-500">Select a fence type and style to edit this price.</p>
                  )}
                </div>
              </div>

              <div className="space-y-4 border-t border-slate-100 pt-6">
                <div className="flex flex-wrap gap-3">
                  <label className="flex min-w-[140px] flex-1 cursor-pointer items-center gap-3 rounded-xl border border-slate-200/90 bg-white px-4 py-3 text-sm font-medium text-slate-800 shadow-sm transition hover:border-slate-300 hover:bg-slate-50">
                    <input
                      type="checkbox"
                      checked={hasRemoval}
                      onChange={(e) => {
                        const on = e.target.checked;
                        setHasRemoval(on);
                        if (on) {
                          setRemovalPricePerFtOverride(null);
                          if (removalLineKeys.size === 0) selectAllRemovalLines();
                        } else {
                          setRemovalLineKeys(new Set());
                        }
                      }}
                      className="h-5 w-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500/30"
                    />
                    <span>Removal</span>
                  </label>
                  <label className="flex min-w-[140px] flex-1 cursor-pointer items-center gap-3 rounded-xl border border-slate-200/90 bg-white px-4 py-3 text-sm font-medium text-slate-800 shadow-sm transition hover:border-slate-300 hover:bg-slate-50">
                    <input
                      type="checkbox"
                      checked={applyTax}
                      onChange={(e) => setApplyTax(e.target.checked)}
                      className="h-5 w-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500/30"
                    />
                    <span>Apply tax</span>
                  </label>
                </div>
                {hasRemoval && (
                  <div className="space-y-3 rounded-xl border border-amber-100/90 bg-gradient-to-br from-amber-50/50 via-white to-slate-50/40 p-4 shadow-sm ring-1 ring-amber-500/10">
                    <p className="text-sm font-semibold text-slate-800">Removal details</p>
                    <p className="text-xs text-slate-600">
                      Pick which quote lines need existing fence removed. Each line uses its own length. If a line is
                      shared with a neighbour, removal on that line is shared 50% with the same person automatically.
                    </p>
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Removal price per ft (CAD)
                      </label>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-slate-600">$</span>
                        <input
                          type="number"
                          step="0.01"
                          min={0}
                          value={removalPricePerFtOverride != null ? removalPricePerFtOverride : removalPerFt}
                          onChange={(e) => {
                            const raw = e.target.value;
                            if (raw === '') {
                              setRemovalPricePerFtOverride(null);
                              return;
                            }
                            setRemovalPricePerFtOverride(safeNum(raw));
                          }}
                          placeholder={removalPerFt > 0 ? String(removalPerFt) : 'Catalogue rate'}
                          className="min-w-[6rem] max-w-xs flex-1 rounded-xl border border-slate-200/90 bg-white px-3 py-2.5 text-sm font-semibold tabular-nums text-slate-900 shadow-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20"
                        />
                        <span className="text-xs text-slate-500">/ ft</span>
                      </div>
                      {removalPricePerFtOverride != null && (
                        <button
                          type="button"
                          onClick={() => setRemovalPricePerFtOverride(null)}
                          className="mt-2 text-xs font-semibold text-blue-600 hover:text-blue-500 hover:underline"
                        >
                          Reset to catalogue ({moneyCAD(removalPerFt)}/ft)
                        </button>
                      )}
                    </div>
                    <div>
                      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Lines with removal</p>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={selectAllRemovalLines}
                            className="text-xs font-semibold text-blue-600 hover:text-blue-500 hover:underline"
                          >
                            Select all
                          </button>
                          <button
                            type="button"
                            onClick={clearRemovalLines}
                            className="text-xs font-semibold text-slate-500 hover:text-slate-700 hover:underline"
                          >
                            Clear all
                          </button>
                        </div>
                      </div>
                      <div className="space-y-2">
                        {segments.map((seg) => {
                          const ft = feetFinalByKey[seg.key] || 0;
                          if (ft <= 0) return null;
                          const selected = removalLineKeys.has(seg.key);
                          const lineCost = ft * effectiveRemovalPricePerFt * (seg.shared ? 0.5 : 1);
                          return (
                            <label
                              key={seg.key}
                              className={`flex cursor-pointer items-start gap-3 rounded-xl border px-3 py-2.5 text-sm transition ${
                                selected
                                  ? 'border-amber-300 bg-amber-50/80 ring-1 ring-amber-500/15'
                                  : 'border-slate-200/90 bg-white hover:border-slate-300'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={selected}
                                onChange={() => toggleRemovalLine(seg.key)}
                                className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 text-blue-600"
                              />
                              <span className="min-w-0 flex-1">
                                <span className="font-medium text-slate-900">{seg.name}</span>
                                <span className="text-slate-600"> — {fmtFeet(ft)}</span>
                                {seg.shared && (
                                  <span className="block text-xs text-slate-500">
                                    Shared 50% w {(seg.sharedWith || '').trim() || 'neighbour'} — removal shared too
                                  </span>
                                )}
                                {selected && (
                                  <span className="mt-0.5 block text-xs font-semibold tabular-nums text-slate-700">
                                    {moneyCAD(lineCost)}
                                  </span>
                                )}
                              </span>
                            </label>
                          );
                        })}
                        {segments.every((seg) => (feetFinalByKey[seg.key] || 0) <= 0) && (
                          <p className="text-xs text-slate-500">Add line lengths above to choose which runs need removal.</p>
                        )}
                      </div>
                    </div>
                    {removalTotal > 0 && (
                      <p className="text-sm text-slate-700">
                        Removal total:{' '}
                        <span className="font-semibold tabular-nums">
                          {fmtFeet(removalLengthFt)} × {moneyCAD(effectiveRemovalPricePerFt)}/ft (billable) ={' '}
                          {moneyCAD(removalTotal)}
                        </span>
                      </p>
                    )}
                  </div>
                )}
                {applyTax && (
                  <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/90 px-4 py-3">
                    <label htmlFor="tax-rate" className="text-sm font-medium text-slate-700">
                      Tax rate (%)
                    </label>
                    <input
                      id="tax-rate"
                      type="number"
                      min={0}
                      max={100}
                      step={0.5}
                      value={taxRate}
                      onChange={(e) => setTaxRate(Math.min(100, Math.max(0, safeNum(e.target.value))))}
                      className="w-24 rounded-lg border border-slate-200/90 bg-white px-3 py-2 text-sm font-semibold tabular-nums text-slate-900 shadow-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20"
                    />
                  </div>
                )}
                <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-100 bg-slate-50/90 p-4">
                  <div className="flex min-w-0 flex-col">
                    <span className="text-sm font-semibold text-slate-900">Extend add</span>
                    <span className="text-xs text-slate-500">Extra feet when a segment uses &quot;Extend&quot;</span>
                  </div>
                  <input
                    type="number"
                    step="0.1"
                    value={extendAdd}
                    onChange={(e) => setExtendAdd(safeNum(e.target.value) || EXTEND_ADD)}
                    className="w-24 shrink-0 rounded-lg border border-slate-200/90 bg-white px-3 py-2 text-center text-sm font-medium tabular-nums text-slate-900 shadow-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className={cardShell}>
            <div className={cardHeader}>
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 shrink-0 rounded-full bg-slate-500 shadow-sm shadow-slate-500/30" aria-hidden />
                <h2 className="text-base font-semibold text-slate-900">Gates</h2>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Add gate quantities and assign each gate to a calculator side or a drawn fence line.
              </p>
            </div>
            <div className="space-y-3 p-4 sm:p-5">
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">Single gates</label>
                    <input
                      type="number"
                      min={0}
                      value={singleGateQty}
                      onChange={(e) => {
                        const n = Math.max(0, parseInt(e.target.value, 10) || 0);
                        setSingleGateQty(n);
                        if (n === 0) setSingleGatePriceOverride(null);
                      }}
                      className={field}
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">Double gates</label>
                    <input
                      type="number"
                      min={0}
                      value={doubleGateQty}
                      onChange={(e) => {
                        const n = Math.max(0, parseInt(e.target.value, 10) || 0);
                        setDoubleGateQty(n);
                        if (n === 0) setDoubleGatePriceOverride(null);
                      }}
                      className={field}
                    />
                  </div>
                </div>
                <p className="text-xs text-slate-500">
                  Each gate can sit on its own side or on a numbered line from the layout map. A double gate is one
                  unit on a single line.
                </p>
                {singleGateQty > 0 && (
                  <div className="space-y-2 rounded-xl border border-slate-100 bg-slate-50/80 p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Single gate placement</p>
                    {Array.from({ length: singleGateQty }, (_, i) => {
                      const dk = defaultSegmentKey(segments);
                      const val = singleGateSides[i] ?? dk;
                      return (
                        <div key={`sg-${i}`} className="flex flex-wrap items-center gap-2 sm:gap-3">
                          <span className="min-w-[6rem] text-sm font-medium text-slate-700">Single {i + 1}</span>
                          <select
                            value={val}
                            onChange={(e) => {
                              const v = e.target.value;
                              setSingleGateSides((prev) => {
                                const padded = padSingleGateSides(prev, singleGateQty, dk);
                                const next = [...padded];
                                next[i] = v;
                                return next;
                              });
                            }}
                            className={`${field} min-w-[10rem] flex-1`}
                          >
                            <optgroup label="Calculator sides">
                              {segments.map((s) => (
                                <option key={s.key} value={s.key}>
                                  {s.name}
                                </option>
                              ))}
                            </optgroup>
                            {customerSegments.length > 0 && (
                              <optgroup label="Drawn fence lines">
                                {customerSegments.map((cs, li) => {
                                  const rawFt = Number(cs.length_ft);
                                  const ftDisp = Number.isFinite(rawFt) ? fmtFeet(roundToInc(rawFt, ROUND_INC)) : '—';
                                  return (
                                    <option key={`draw-sg-${li}`} value={`${GATE_ASSIGN_DRAW_PREFIX}${li}`}>
                                      Line {li + 1} ({ftDisp})
                                    </option>
                                  );
                                })}
                              </optgroup>
                            )}
                          </select>
                        </div>
                      );
                    })}
                  </div>
                )}
                {doubleGateQty > 0 && (
                  <div className="space-y-2 rounded-xl border border-slate-100 bg-slate-50/80 p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Double gate placement</p>
                    {Array.from({ length: doubleGateQty }, (_, i) => {
                      const dk = defaultSegmentKey(segments);
                      const val = doubleGateSides[i] ?? dk;
                      return (
                        <div key={`dg-${i}`} className="flex flex-wrap items-center gap-2 sm:gap-3">
                          <span className="min-w-[6rem] text-sm font-medium text-slate-700">Double {i + 1}</span>
                          <select
                            value={val}
                            onChange={(e) => {
                              const v = e.target.value;
                              setDoubleGateSides((prev) => {
                                const padded = padDoubleGateSides(prev, doubleGateQty, dk);
                                const next = [...padded];
                                next[i] = v;
                                return next;
                              });
                            }}
                            className={`${field} min-w-[10rem] flex-1`}
                          >
                            <optgroup label="Calculator sides">
                              {segments.map((s) => (
                                <option key={s.key} value={s.key}>
                                  {s.name}
                                </option>
                              ))}
                            </optgroup>
                            {customerSegments.length > 0 && (
                              <optgroup label="Drawn fence lines">
                                {customerSegments.map((cs, li) => {
                                  const rawFt = Number(cs.length_ft);
                                  const ftDisp = Number.isFinite(rawFt) ? fmtFeet(roundToInc(rawFt, ROUND_INC)) : '—';
                                  return (
                                    <option key={`draw-dg-${li}`} value={`${GATE_ASSIGN_DRAW_PREFIX}${li}`}>
                                      Line {li + 1} ({ftDisp})
                                    </option>
                                  );
                                })}
                              </optgroup>
                            )}
                          </select>
                        </div>
                      );
                    })}
                  </div>
                )}
                {(singleGateQty > 0 || doubleGateQty > 0) && (
                  <div className="rounded-xl border border-emerald-100/90 bg-gradient-to-br from-emerald-50/80 via-white to-slate-50/40 p-4 shadow-sm ring-1 ring-emerald-500/10">
                    <p className="mb-1 text-sm font-medium text-slate-800">Gate prices (this quote only)</p>
                    <p className="mb-3 text-xs text-slate-500">
                      Filled from your catalogue; edit for this job without changing saved product pricing.
                    </p>
                    {singleGateQty > 0 && (
                      <div className="mb-4">
                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                          Single gate price (each){' '}
                          <span className="font-normal text-slate-500">× {singleGateQty}</span>
                        </label>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-slate-600">$</span>
                          <input
                            type="number"
                            step="0.01"
                            min={0}
                            value={singleGatePrice > 0 ? singleGatePrice : ''}
                            onChange={(e) => {
                              const v = safeNum(e.target.value);
                              setSingleGatePriceOverride(v > 0 ? v : null);
                            }}
                            placeholder={catalogueSingleGatePrice > 0 ? String(catalogueSingleGatePrice) : '—'}
                            className="w-32 rounded-xl border border-slate-200/90 bg-white px-3 py-2.5 text-sm font-semibold tabular-nums text-slate-900 shadow-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20"
                          />
                          {singleGatePriceOverride != null && (
                            <button
                              type="button"
                              onClick={() => setSingleGatePriceOverride(null)}
                              className="text-xs font-semibold text-blue-600 hover:text-blue-500 hover:underline"
                            >
                              Reset to catalogue
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                    {doubleGateQty > 0 && (
                      <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                          Double gate price (each){' '}
                          <span className="font-normal text-slate-500">× {doubleGateQty}</span>
                        </label>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-slate-600">$</span>
                          <input
                            type="number"
                            step="0.01"
                            min={0}
                            value={doubleGatePrice > 0 ? doubleGatePrice : ''}
                            onChange={(e) => {
                              const v = safeNum(e.target.value);
                              setDoubleGatePriceOverride(v > 0 ? v : null);
                            }}
                            placeholder={catalogueDoubleGatePrice > 0 ? String(catalogueDoubleGatePrice) : '—'}
                            className="w-32 rounded-xl border border-slate-200/90 bg-white px-3 py-2.5 text-sm font-semibold tabular-nums text-slate-900 shadow-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20"
                          />
                          {doubleGatePriceOverride != null && (
                            <button
                              type="button"
                              onClick={() => setDoubleGatePriceOverride(null)}
                              className="text-xs font-semibold text-blue-600 hover:text-blue-500 hover:underline"
                            >
                              Reset to catalogue
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className={cardShell}>
            <div className={`${cardHeader} flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between`}>
              <div>
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 shrink-0 rounded-full bg-indigo-500 shadow-sm shadow-indigo-500/40" aria-hidden />
                  <h2 className="text-base font-semibold text-slate-900">Segments</h2>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Feet. A single gate opening is {SINGLE_GATE_OPENING_FT} ft and a double is {DOUBLE_GATE_OPENING_FT} ft, and those openings are not billed by the foot. Shared fence is billed at half.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center rounded-lg border border-slate-200/80 bg-white px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  Drawn {fmtFeet(drawnLength)}
                </span>
                {gateOpeningFt > 0 ? (
                  <span className="inline-flex items-center rounded-lg border border-amber-100 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-amber-900">
                    Gates {fmtFeet(gateOpeningFt)}
                  </span>
                ) : null}
                <span className="inline-flex items-center rounded-lg border border-blue-100 bg-blue-50/80 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-blue-800">
                  Billable {fmtFeet(billableLength)}
                </span>
                <button
                  type="button"
                  onClick={() => setShowMeters((open) => !open)}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-slate-600"
                >
                  {showMeters ? 'Hide metres' : 'Show metres'}
                </button>
              </div>
            </div>
            {customerSegments.length > 0 && (
              <div className="border-b border-slate-100 bg-slate-50/30 p-5">
                <p className="mb-3 text-xs font-medium leading-relaxed text-slate-600">
                  Customer drawing — assign each numbered line to the correct calculator side (LHS, back, RHS, etc.) using
                  the “From line” dropdown in the table below.
                </p>
                <FenceDrawingMap
                  segments={customerSegments}
                  gates={customerGates}
                  center={customerMapCenter}
                  className="min-h-[220px] overflow-hidden rounded-xl border border-slate-200/80 shadow-inner shadow-slate-900/[0.03]"
                />
                {exportQuoteSessionId ? (
                  <details className="mt-4 rounded-xl border border-slate-200/90 bg-white px-4 py-3">
                    <summary className="cursor-pointer text-sm font-semibold text-slate-800">More — material list</summary>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600">
                      Opens a confirmation first so you can save this map to your profile or continue to the material calculator.
                    </p>
                    <button
                      type="button"
                      disabled={exportingMapToMaterial || customerSegments.length === 0}
                      onClick={() => setMaterialExportModalOpen(true)}
                      className="mt-3 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Open material calculator from map
                    </button>
                  </details>
                ) : null}
              </div>
            )}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200/80 bg-slate-50/95">
                    <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Segment
                    </th>
                    {customerSegments.length > 0 && (
                      <th className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                        From line
                      </th>
                    )}
                    {showMeters ? (
                      <th className="px-3 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Meters
                      </th>
                    ) : null}
                    <th className="px-3 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Feet
                    </th>
                    <th className="px-3 py-3 text-center text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Extend
                    </th>
                    <th className="px-3 py-3 text-center text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Shared
                    </th>
                    <th className="px-3 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Cost
                    </th>
                    <th className="px-3 py-3 text-center text-xs font-semibold uppercase tracking-wide text-slate-500">
                      <span className="sr-only">Remove</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {segments.map((seg, idx) => (
                    <tr key={seg.key} className="border-b border-slate-100 transition-colors hover:bg-slate-50/80">
                      <td className="px-3 py-2.5">
                        <input
                          type="text"
                          value={seg.name}
                          onChange={(e) => updateSegment(idx, { name: e.target.value })}
                          className="w-36 rounded-lg border border-slate-200/90 bg-white px-2 py-1.5 text-sm font-medium text-slate-900 outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-500/25"
                        />
                      </td>
                      {customerSegments.length > 0 && (
                        <td className="px-3 py-2.5">
                          <select
                            value={segmentAssignments[seg.key] != null ? String(segmentAssignments[seg.key]) : ''}
                            onChange={(e) => {
                              const v = e.target.value;
                              assignLineToSegment(seg.key, idx, v === '' ? null : parseInt(v, 10));
                            }}
                            className="w-full max-w-[150px] rounded-lg border border-slate-200/90 bg-white px-2 py-1.5 text-xs font-medium text-slate-800 outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-500/25"
                          >
                            <option value="">—</option>
                            {customerSegments.map((cs, i) => (
                              <option key={i} value={i}>
                                Line {i + 1} ({cs.length_ft != null ? Number(cs.length_ft).toFixed(1) : '?'} ft)
                              </option>
                            ))}
                          </select>
                        </td>
                      )}
                      {showMeters ? (
                        <td className="px-3 py-2.5 text-right">
                          <input
                            type="number"
                            step="0.01"
                            min={0}
                            value={seg.meters || ''}
                            onChange={(e) => syncFromMeters(idx, safeNum(e.target.value))}
                            className="w-24 rounded-lg border border-slate-200/90 bg-white px-2 py-1.5 text-right text-sm tabular-nums outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-500/25"
                          />
                        </td>
                      ) : null}
                      <td className="px-3 py-2.5 text-right">
                        <input
                          type="number"
                          step="0.01"
                          min={0}
                          value={seg.feet || ''}
                          onChange={(e) => syncFromFeet(idx, safeNum(e.target.value))}
                          className="w-24 rounded-lg border border-slate-200/90 bg-white px-2 py-1.5 text-right text-sm tabular-nums outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-500/25"
                        />
                      </td>
                      <td className="px-3 py-2.5 text-center">
                        <input
                          type="checkbox"
                          checked={seg.extend}
                          onChange={(e) => updateSegment(idx, { extend: e.target.checked })}
                          className="h-4 w-4 rounded border-slate-300 text-blue-600"
                        />
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={seg.shared}
                            onChange={(e) => updateSegment(idx, { shared: e.target.checked })}
                            className="h-4 w-4 rounded border-slate-300 text-blue-600"
                          />
                          {seg.shared && (
                            <input
                              type="text"
                              placeholder="Neighbour"
                              value={seg.sharedWith}
                              onChange={(e) => updateSegment(idx, { sharedWith: e.target.value })}
                              className="min-w-0 flex-1 rounded-lg border border-slate-200/90 bg-white px-2 py-1 text-xs outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-500/25"
                            />
                          )}
                        </div>
                      </td>
                      <td className="px-3 py-2.5 text-right text-sm font-semibold tabular-nums text-slate-900">
                        {moneyCAD(segmentCosts[seg.key] ?? 0)}
                      </td>
                      <td className="px-3 py-2.5 text-center">
                        <button
                          type="button"
                          onClick={() => removeSegment(idx)}
                          className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                          title="Remove line"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/></svg>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col md:hidden">
              {segments.map((seg, idx) => (
                <div key={seg.key} className="space-y-4 border-b border-slate-100 p-5 last:border-b-0">
                  <div className="flex items-center justify-between gap-3">
                    <input
                      type="text"
                      value={seg.name}
                      onChange={(e) => updateSegment(idx, { name: e.target.value })}
                      className="min-w-0 flex-1 rounded-lg border border-transparent bg-transparent px-2 py-1 text-base font-bold text-slate-900 outline-none transition-colors focus:border-slate-200 focus:bg-slate-50"
                    />
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="text-base font-bold tabular-nums text-slate-900">
                        {moneyCAD(segmentCosts[seg.key] ?? 0)}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeSegment(idx)}
                        className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                        title="Remove line"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/></svg>
                      </button>
                    </div>
                  </div>
                  
                  {customerSegments.length > 0 && (
                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className="font-medium text-slate-600">Assign line</span>
                      <select
                        value={segmentAssignments[seg.key] != null ? String(segmentAssignments[seg.key]) : ''}
                        onChange={(e) => {
                          const v = e.target.value;
                          assignLineToSegment(seg.key, idx, v === '' ? null : parseInt(v, 10));
                        }}
                        className="max-w-[180px] rounded-xl border border-slate-200/90 bg-white px-3 py-2 text-sm font-medium text-slate-800 shadow-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20"
                      >
                        <option value="">—</option>
                        {customerSegments.map((cs, i) => (
                          <option key={i} value={i}>
                            Line {i + 1} ({cs.length_ft != null ? Number(cs.length_ft).toFixed(1) : '?'} ft)
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div className={showMeters ? 'grid grid-cols-2 gap-3' : ''}>
                    {showMeters ? (
                      <div>
                        <label className="mb-1 block text-xs font-medium text-slate-600">Meters</label>
                        <input
                          type="number"
                          step="0.01"
                          min={0}
                          value={seg.meters || ''}
                          onChange={(e) => syncFromMeters(idx, safeNum(e.target.value))}
                          className={field}
                        />
                      </div>
                    ) : null}
                    <div>
                      <label className="mb-1 block text-xs font-medium text-slate-600">Feet</label>
                      <input
                        type="number"
                        step="0.01"
                        min={0}
                        value={seg.feet || ''}
                        onChange={(e) => syncFromFeet(idx, safeNum(e.target.value))}
                        className={field}
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1">
                    <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200/90 bg-white px-3 py-2 text-sm font-medium text-slate-800 shadow-sm transition hover:border-slate-300 hover:bg-slate-50">
                      <input
                        type="checkbox"
                        checked={seg.extend}
                        onChange={(e) => updateSegment(idx, { extend: e.target.checked })}
                        className="h-4 w-4 rounded border-slate-300 text-blue-600"
                      />
                      <span>Extend (+{extendAdd} ft)</span>
                    </label>
                    <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200/90 bg-white px-3 py-2 text-sm font-medium text-slate-800 shadow-sm transition hover:border-slate-300 hover:bg-slate-50">
                      <input
                        type="checkbox"
                        checked={seg.shared}
                        onChange={(e) => updateSegment(idx, { shared: e.target.checked })}
                        className="h-4 w-4 rounded border-slate-300 text-blue-600"
                      />
                      <span>Shared 50%</span>
                    </label>
                  </div>

                  {seg.shared && (
                    <div>
                      <input
                        type="text"
                        placeholder="Neighbour name (optional)"
                        value={seg.sharedWith}
                        onChange={(e) => updateSegment(idx, { sharedWith: e.target.value })}
                        className={field}
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-3 border-t border-slate-100 bg-gradient-to-r from-slate-50/90 to-white p-5">
              <button
                type="button"
                onClick={addSegment}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-600/25 transition hover:bg-blue-500 active:scale-[0.98]"
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Add line
              </button>
              <button
                type="button"
                onClick={resetCalculator}
                className="rounded-xl border border-slate-200/90 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-sm transition hover:border-slate-300 hover:bg-slate-50"
              >
                Reset calculator
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-6 lg:sticky lg:top-4 lg:self-start">
          <div className={cardShell}>
            <div className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-blue-600 to-indigo-700 px-5 py-6 text-white shadow-inner">
              <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10 blur-2xl" aria-hidden />
              <p className="relative text-[11px] font-semibold uppercase tracking-[0.12em] text-blue-100">Grand total</p>
              <p className="relative mt-1 text-3xl font-bold tabular-nums tracking-tight sm:text-4xl">{moneyCAD(grandTotal)}</p>
              <div className="relative mt-4 flex flex-col gap-2 border-t border-white/20 pt-4 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-blue-100">{depositPct}% deposit</span>
                  <span className="font-semibold tabular-nums text-white">{moneyCAD(deposit)}</span>
                </div>
                <Link
                  href="/dashboard/settings"
                  className="text-[11px] font-medium text-blue-100/90 underline decoration-white/30 underline-offset-2 hover:text-white"
                >
                  Change deposit % in settings
                </Link>
              </div>
            </div>
            <div className="space-y-0 divide-y divide-slate-100 p-2">
              <div className="flex justify-between px-4 py-3 text-sm">
                <span className="text-slate-600">Private</span>
                <span className="font-semibold tabular-nums text-slate-900">{moneyCAD(Math.max(0, privateTotal - gateTotal))}</span>
              </div>
              <div className="flex justify-between px-4 py-3 text-sm">
                <span className="text-slate-600">Shared</span>
                <span className="font-semibold tabular-nums text-slate-900">{moneyCAD(sharedTotal)}</span>
              </div>
              <div className="flex justify-between px-4 py-3 text-sm">
                <span className="text-slate-600">Gates</span>
                <span className="font-semibold tabular-nums text-slate-900">{moneyCAD(gateTotal)}</span>
              </div>
              <div className="flex justify-between px-4 py-3 text-sm">
                <span className="text-slate-600">Removal</span>
                <span className="font-semibold tabular-nums text-slate-900">{moneyCAD(removalTotal)}</span>
              </div>
              <div className="flex justify-between px-4 py-3 text-sm font-medium">
                <span className="text-slate-800">Subtotal</span>
                <span className="tabular-nums text-slate-900">{moneyCAD(subtotal)}</span>
              </div>
              {applyTax && (
                <div className="flex justify-between px-4 py-3 text-sm">
                  <span className="text-slate-600">Tax ({taxRate}%)</span>
                  <span className="tabular-nums text-slate-900">{moneyCAD(taxAmount)}</span>
                </div>
              )}
            </div>
            <div className="space-y-3 border-t border-slate-100 bg-gradient-to-b from-slate-50/80 to-white p-5">
              {effectiveCustomerId ? (
                <>
                  <button
                    type="button"
                    onClick={saveAndEmail}
                    disabled={savingToCustomer || !selectedStyleId}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/30 transition hover:bg-blue-500 active:scale-[0.98] disabled:opacity-50"
                  >
                    {savingToCustomer ? 'Sending…' : 'Save and email'}
                  </button>
                  <button
                    type="button"
                    onClick={saveToCustomer}
                    disabled={savingToCustomer || !selectedStyleId}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
                  >
                    Save only
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={saveAsNewQuote}
                  disabled={savingToCustomer}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/30 transition hover:bg-blue-500 active:scale-[0.98] disabled:opacity-50"
                >
                  {savingToCustomer ? (
                    'Saving…'
                  ) : (
                    <>
                      <svg className="h-4 w-4 opacity-90" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                      </svg>
                      Save quote
                    </>
                  )}
                </button>
              )}
              <button
                type="button"
                onClick={copyQuote}
                className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3.5 text-sm font-bold shadow-sm transition active:scale-[0.98] ${
                  effectiveCustomerId
                    ? 'border border-slate-200/90 bg-white text-slate-900 hover:border-slate-300 hover:bg-slate-50'
                    : 'border border-blue-200 bg-white text-blue-700 hover:bg-blue-50/90'
                }`}
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15.666 3.888A2.25 2.25 0 0013.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 01-.75.75H9a.75.75 0 01-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 01-2.25 2.25H6.75A2.25 2.25 0 014.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 011.927-.184"
                  />
                </svg>
                Copy quote text
              </button>
            </div>
          </div>

          <div className={cardShell}>
            <div className={cardHeader}>
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 shrink-0 rounded-full bg-slate-400 shadow-sm" aria-hidden />
                <h2 className="text-base font-semibold text-slate-900">Generated Quote Text</h2>
              </div>
              <p className="mt-1 text-xs text-slate-500">Updates live. Wording is edited under Quote text in the menu.</p>
            </div>
            <div className="space-y-3 p-4 sm:p-5">
              <Link
                href="/dashboard/quote-template"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200/90 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-sm transition hover:border-slate-300 hover:bg-slate-50"
              >
                <svg className="h-4 w-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487A2.25 2.25 0 0 1 19.5 6.75v10.5A2.25 2.25 0 0 1 17.25 19.5H6.75A2.25 2.25 0 0 1 4.5 17.25V6.75A2.25 2.25 0 0 1 6.75 4.5h10.112Zm-8.112 4.5h6m-6 3h6m-6 3h4.5" />
                </svg>
                Edit customer quote wording
              </Link>
              <textarea
                readOnly
                value={quoteText}
                rows={14}
                className="w-full resize-y rounded-xl border border-slate-200/90 bg-white px-4 py-3.5 text-[11px] font-mono leading-relaxed text-slate-800 shadow-inner shadow-slate-900/5 outline-none ring-1 ring-inset ring-slate-900/[0.04] selection:bg-blue-100"
                spellCheck={false}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
    {materialExportModalOpen ? (
      <div className="fixed inset-0 z-[70] flex items-end justify-center p-4 sm:items-center" role="dialog" aria-modal="true" aria-labelledby="material-export-modal-title">
        <button
          type="button"
          className="absolute inset-0 bg-slate-900/50"
          aria-label="Close dialog"
          disabled={exportingMapToMaterial || savingSketchToProfile}
          onClick={() => setMaterialExportModalOpen(false)}
        />
        <div className="relative w-full max-w-md rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xl shadow-slate-900/15">
          <h2 id="material-export-modal-title" className="text-lg font-bold text-slate-900">
            Open FMS material calculator?
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            Leaving this page does <span className="font-semibold text-slate-800">not</span> save your quote work unless
            you have used <span className="font-semibold">Save to customer</span> or a saved quote. Opening the material
            calculator also loads a fresh material request and can replace the material draft this browser had open for
            the same account.
          </p>
          <p className="mt-2 text-sm text-slate-600">
            You can <span className="font-semibold">save this map sketch to your profile</span> first (uses the job
            address as the title under Account → Material lists), then open the calculator when you are ready.
          </p>
          <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:justify-end">
            <button
              type="button"
              disabled={exportingMapToMaterial || savingSketchToProfile}
              onClick={() => setMaterialExportModalOpen(false)}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={savingSketchToProfile || exportingMapToMaterial || !exportQuoteSessionId}
              onClick={() => void handleSaveMapSketchToProfile()}
              className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-900 hover:bg-emerald-100 disabled:opacity-50"
            >
              {savingSketchToProfile ? 'Saving…' : 'Save map to my profile first'}
            </button>
            <button
              type="button"
              disabled={exportingMapToMaterial || savingSketchToProfile || customerSegments.length === 0}
              onClick={() => void performExportMapToMaterialCalculator()}
              className="rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
            >
              {exportingMapToMaterial ? 'Opening…' : 'Continue and open calculator'}
            </button>
          </div>
        </div>
      </div>
    ) : null}
    </>
  );
}

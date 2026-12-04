/**
 * Server-side pricing engine.
 * Contractor sets one price. The homeowner sees a band about as wide as the range
 * they set, shifted so the real price sits on the lower side and the ends are uneven.
 */

const DEFAULT_QUOTE_RANGE_PCT = Number(process.env.DEFAULT_QUOTE_RANGE_PCT ?? 5); // percent
const DEFAULT_ESTIMATE_TAX_RATE = Number(process.env.ESTIMATE_TAX_RATE ?? 13); // %

export interface PricingRuleRow {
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
  tax_mode: string;
}

export interface PricingInput {
  total_length_ft: number;
  product_option_id: string;
  single_gate_qty: number;
  double_gate_qty: number;
  has_removal: boolean;
  quote_range_pct?: number | null;
  rule: PricingRuleRow;
}

export interface PricingResult {
  subtotal_low: number;
  subtotal_high: number;
  tax_low: number;
  tax_high: number;
  total_low: number;
  total_high: number;
  breakdown?: {
    material_low: number;
    material_high: number;
    gates_low: number;
    gates_high: number;
    removal_low: number;
    removal_high: number;
  };
}

export function calculatePricing(input: PricingInput): PricingResult {
  const {
    total_length_ft,
    single_gate_qty,
    double_gate_qty,
    has_removal,
    quote_range_pct,
    rule,
  } = input;

  const length = Math.max(0, Number(total_length_ft) || 0);
  const singleQty = Math.max(0, Math.floor(Number(single_gate_qty) || 0));
  const doubleQty = Math.max(0, Math.floor(Number(double_gate_qty) || 0));

  // Contractor sets single prices; we use _low (same as _high when contractor uses single-value)
  const pricePerFt = (rule.base_price_per_ft_low + rule.base_price_per_ft_high) / 2 || rule.base_price_per_ft_low || 0;
  const singleGate = ((rule.single_gate_low || 0) + (rule.single_gate_high || 0)) / 2 || rule.single_gate_low || 0;
  const doubleGate = ((rule.double_gate_low || 0) + (rule.double_gate_high || 0)) / 2 || rule.double_gate_low || 0;
  const removalPerFt = (rule.removal_price_per_ft_low || 0);
  const minJob = (rule.minimum_job_low + rule.minimum_job_high) / 2 || rule.minimum_job_low || 0;

  const material = length * pricePerFt;
  const gates = singleQty * singleGate + doubleQty * doubleGate;
  const removal = has_removal && length > 0 ? length * removalPerFt : 0;
  const subtotalActual = Math.max(material + gates + removal, minJob);

  const quoteRangePct = Number.isFinite(Number(quote_range_pct))
    ? Math.max(0, Math.min(50, Number(quote_range_pct)))
    : Number.isFinite(DEFAULT_QUOTE_RANGE_PCT)
      ? Math.max(0, Math.min(50, DEFAULT_QUOTE_RANGE_PCT))
      : 5;
  const seed = [
    input.product_option_id,
    length.toFixed(2),
    String(singleQty),
    String(doubleQty),
    has_removal ? '1' : '0',
    subtotalActual.toFixed(2),
  ].join('|');
  const { low: subtotal_low, high: subtotal_high } = customerFacingBand(subtotalActual, quoteRangePct, seed);
  const taxRate = Number.isFinite(DEFAULT_ESTIMATE_TAX_RATE)
    ? Math.max(0, DEFAULT_ESTIMATE_TAX_RATE)
    : 13;
  const applyTax = (rule.tax_mode ?? 'excluded') !== 'included' && taxRate > 0;
  const tax_low = applyTax ? Math.round(subtotal_low * (taxRate / 100) * 100) / 100 : 0;
  const tax_high = applyTax ? Math.round(subtotal_high * (taxRate / 100) * 100) / 100 : 0;
  const total_low = Math.round((subtotal_low + tax_low) * 100) / 100;
  const total_high = Math.round((subtotal_high + tax_high) * 100) / 100;

  return {
    subtotal_low,
    subtotal_high,
    tax_low,
    tax_high,
    total_low,
    total_high,
    breakdown: {
      material_low: Math.round(material * 100) / 100,
      material_high: Math.round(material * 100) / 100,
      gates_low: Math.round(gates * 100) / 100,
      gates_high: Math.round(gates * 100) / 100,
      removal_low: Math.round(removal * 100) / 100,
      removal_high: Math.round(removal * 100) / 100,
    },
  };
}

function hashSeed(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * A band whose width follows the contractor's range, with the real price in the
 * lower portion. The same job always gets the same numbers. A different job
 * shifts a little, so the ends are not a perfect split.
 */
function customerFacingBand(actual: number, rangePct: number, seedText: string): { low: number; high: number } {
  const price = Math.round(Math.max(0, actual) * 100) / 100;
  if (!(price > 0) || !(rangePct > 0)) return { low: price, high: price };

  const half = price * (rangePct / 100);
  const width = half * 2;
  const seed = hashSeed(seedText);
  const slot = (seed % 1000) / 999;
  const position = 0.22 + slot * 0.14;
  const extraDollars = 3 + ((seed >>> 12) % 17);
  const wholeDollars = price >= 80;
  let low = price - position * width;
  let high = low + width + (wholeDollars ? extraDollars : extraDollars / 20);
  if (wholeDollars) {
    low = Math.round(low);
    high = Math.round(high);
  } else {
    low = Math.round(low * 100) / 100;
    high = Math.round(high * 100) / 100;
  }
  if (low < 0) low = 0;
  if (low >= price) {
    low = wholeDollars
      ? Math.max(0, Math.floor(price - Math.max(1, half * 0.25)))
      : Math.max(0, Math.round((price - half * 0.25) * 100) / 100);
  }
  if (high <= price) {
    high = wholeDollars
      ? Math.ceil(price + Math.max(1, half))
      : Math.round((price + half) * 100) / 100;
  }
  const span = high - low;
  const where = span > 0 ? (price - low) / span : 1;
  if (where > 0.4) {
    const target = (price - low) / 0.32;
    high = wholeDollars ? Math.round(low + target) : Math.round((low + target) * 100) / 100;
  }
  if (high <= low) high = low + (wholeDollars ? 1 : 0.01);
  return { low, high };
}

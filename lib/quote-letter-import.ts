import type { QuoteTokenId } from '@/lib/quote-template';

function tokenPlaceholder(token: QuoteTokenId): string {
  return `{{${token}}}`;
}

export type QuoteLetterHit = { label: string; token: QuoteTokenId };

type LineRule = {
  label: string;
  token: QuoteTokenId;
  pattern: RegExp;
};

/** Longer labels first so "Grand total" is not swallowed by "Total". */
const LINE_RULES: LineRule[] = [
  { label: 'Customer', token: 'homeowner', pattern: /^\s*(?:prepared for|quote for|customer name|customer|client|homeowner|attn|attention)\s*[:\-–]\s*(.+)$/i },
  { label: 'Address', token: 'location', pattern: /^\s*(?:job site|site address|property address|location|address|property)\s*[:\-–]\s*(.+)$/i },
  { label: 'Company', token: 'brand', pattern: /^\s*(?:brand|company)\s*[:\-–]\s*(.+)$/i },
  { label: 'Product', token: 'product', pattern: /^\s*(?:product|fence type)\s*[:\-–]\s*(.+)$/i },
  { label: 'Style', token: 'style', pattern: /^\s*style\s*[:\-–]\s*(.+)$/i },
  { label: 'Colour', token: 'color', pattern: /^\s*colou?r\s*[:\-–]\s*(.+)$/i },
  { label: 'Gates', token: 'gates', pattern: /^\s*gates?\s*[:\-–]\s*(.+)$/i },
  { label: 'Length', token: 'lengthExpression', pattern: /^\s*(?:total length|footage|length)\s*[:\-–]\s*(.+)$/i },
  { label: 'Price per foot', token: 'pricePerLinearFt', pattern: /^\s*(?:price per (?:linear )?(?:ft|foot|feet)|per (?:linear )?(?:ft|foot)|installed price|rate)\s*[:\-–]\s*(.+)$/i },
  { label: 'Subtotal', token: 'subtotal', pattern: /^\s*subtotal\s*[:\-–]\s*(.+)$/i },
  { label: 'Tax', token: 'taxLine', pattern: /^\s*(?:hst|gst|pst|tax)\s*[:\-–]\s*(.+)$/i },
  { label: 'Deposit', token: 'deposit', pattern: /^\s*deposit\s*[:\-–]\s*(.+)$/i },
  { label: 'Total', token: 'grandTotal', pattern: /^\s*(?:grand total|total due|amount due|quote total|balance due|total)\s*[:\-–]\s*(.+)$/i },
];

const SECTION_RULES: { label: string; token: QuoteTokenId; pattern: RegExp }[] = [
  { label: 'Private lengths', token: 'privateLengths', pattern: /^\s*private lengths?\s*:?\s*$/i },
  { label: 'Shared lengths', token: 'sharedLengths', pattern: /^\s*shared lengths?\s*:?\s*$/i },
];

function looksLikeJobValue(value: string, token: QuoteTokenId): boolean {
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 160) return false;
  if (trimmed.includes('{{')) return false;
  const needsNumber: QuoteTokenId[] = [
    'gates',
    'lengthExpression',
    'pricePerLinearFt',
    'subtotal',
    'taxLine',
    'deposit',
    'grandTotal',
  ];
  if (needsNumber.includes(token) && !/[\d$']/.test(trimmed)) return false;
  return true;
}

function looksLikeMeasurementLine(line: string): boolean {
  return /(\d|'|ft|\$)/i.test(line) && line.trim().length < 180 && !line.includes('{{');
}

/**
 * Keep the contractor's sentences. Swap the name, address, footage, and money
 * for fields the calculator fills in on the next job.
 */
export function quoteTextToTemplate(raw: string): { template: string; found: QuoteLetterHit[] } {
  const text = raw.replace(/\r\n/g, '\n').replace(/\u00a0/g, ' ').trim();
  if (!text) return { template: '', found: [] };

  const lines = text.split('\n');
  const found: QuoteLetterHit[] = [];
  const used = new Set<QuoteTokenId>();
  const out: string[] = [];

  function take(label: string, token: QuoteTokenId) {
    if (used.has(token)) return false;
    used.add(token);
    found.push({ label, token });
    return true;
  }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const section = SECTION_RULES.find((rule) => rule.pattern.test(line.trim()));
    if (section) {
      let end = i + 1;
      while (end < lines.length && lines[end].trim() && looksLikeMeasurementLine(lines[end])) end += 1;
      if (end > i + 1 && take(section.label, section.token)) {
        out.push(line.trim().replace(/:+\s*$/, ''));
        out.push(tokenPlaceholder(section.token));
        i = end - 1;
        continue;
      }
    }

    let matched = false;
    for (const rule of LINE_RULES) {
      const match = line.match(rule.pattern);
      if (!match || !looksLikeJobValue(match[1], rule.token)) continue;
      if (!take(rule.label, rule.token)) break;
      const label = line.slice(0, line.length - match[1].length);
      out.push(`${label}${tokenPlaceholder(rule.token)}`);
      matched = true;
      break;
    }
    if (matched) continue;

    if (!used.has('pricePerLinearFt')) {
      const price = line.match(/\$[\d,]+(?:\.\d{2})?\s*(?:\/|per)\s*(?:linear\s*)?(?:ft|foot|feet)\b/i);
      if (price && take('Price per foot', 'pricePerLinearFt')) {
        out.push(line.replace(price[0], `${tokenPlaceholder('pricePerLinearFt')} per ft`));
        continue;
      }
    }

    out.push(line);
  }

  return { template: out.join('\n').replace(/\n{3,}/g, '\n\n').trim(), found };
}

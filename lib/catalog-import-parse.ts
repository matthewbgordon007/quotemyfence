export type CatalogDraft = {
  typeName: string;
  heightFt: number;
  styleName: string;
  colourName: string;
  pricePerFt: number | null;
  singleGate: number | null;
  doubleGate: number | null;
  removalPerFt: number | null;
  minimumJob: number | null;
  photoUrl: string | null;
};

const HEADER_ALIASES: Record<keyof Omit<CatalogDraft, never> | 'name', string[]> = {
  typeName: ['type', 'fence type', 'material', 'category', 'product type'],
  heightFt: ['height', 'height ft', 'height (ft)', 'ht', 'ft'],
  styleName: ['style', 'style name', 'product', 'product name', 'name', 'description', 'item'],
  colourName: ['colour', 'color', 'colour name', 'color name'],
  pricePerFt: ['price', 'price per ft', 'price/ft', '$/ft', 'per ft', 'per foot', 'installed', 'rate', 'cost per ft'],
  singleGate: ['single gate', 'gate', 'single', 'walk gate'],
  doubleGate: ['double gate', 'double', 'drive gate'],
  removalPerFt: ['removal', 'removal per ft', 'tear out'],
  minimumJob: ['minimum', 'min job', 'minimum job'],
  photoUrl: ['photo', 'photo url', 'image', 'image url', 'picture'],
  name: ['name', 'product', 'product name', 'item', 'style'],
};

function normHeader(value: string): string {
  return value.toLowerCase().replace(/[_/]+/g, ' ').replace(/[^a-z0-9$ ]+/g, ' ').replace(/\s+/g, ' ').trim();
}

function parseMoney(value: string): number | null {
  const cleaned = value.replace(/,/g, '').replace(/[$£€]/g, '').trim();
  if (!cleaned || /^(-|n\/a|na|none)$/i.test(cleaned)) return null;
  const match = cleaned.match(/-?\d+(?:\.\d+)?/);
  if (!match) return null;
  const n = Number(match[0]);
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : null;
}

function parseHeight(value: string): number | null {
  const match = value.match(/(\d+(?:\.\d+)?)/);
  if (!match) return null;
  const n = Number(match[1]);
  if (!Number.isFinite(n) || n < 1 || n > 20) return null;
  return n;
}

function cleanHttpUrl(value: string): string | null {
  const raw = value.trim();
  if (!/^https?:\/\//i.test(raw)) return null;
  try {
    const url = new URL(raw);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
    return url.toString();
  } catch {
    return null;
  }
}

/** Split a CSV or TSV line, keeping quoted commas. */
export function splitDelimitedLine(line: string, delimiter: string): string[] {
  const out: string[] = [];
  let current = '';
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (quoted && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        quoted = !quoted;
      }
      continue;
    }
    if (ch === delimiter && !quoted) {
      out.push(current.trim());
      current = '';
      continue;
    }
    current += ch;
  }
  out.push(current.trim());
  return out;
}

export function parseDelimitedTable(text: string): string[][] {
  const lines = text
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  if (lines.length === 0) return [];
  const sample = lines.slice(0, 8).join('\n');
  const commas = (sample.match(/,/g) || []).length;
  const tabs = (sample.match(/\t/g) || []).length;
  const delimiter = tabs > commas ? '\t' : ',';
  return lines.map((line) => splitDelimitedLine(line, delimiter));
}

function headerIndex(headers: string[], aliases: string[]): number {
  return headers.findIndex((header) =>
    aliases.some((alias) => header === alias || (alias.length >= 5 && header.includes(alias)))
  );
}

/** Public product pages only. Blocks localhost and private networks. */
export function isPublicCatalogUrl(raw: string): URL | null {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    return null;
  }
  if (url.username || url.password) return null;
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
  const host = url.hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (host === 'localhost' || host.endsWith('.local') || host.endsWith('.internal') || host.endsWith('.localhost')) return null;
  if (host === '0.0.0.0' || host === '::1') return null;
  const ipv4 = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4) {
    const parts = ipv4.slice(1).map(Number);
    if (parts.some((part) => part > 255)) return null;
    const [a, b] = parts;
    if (
      a === 10 ||
      a === 127 ||
      a === 0 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 100 && b >= 64 && b <= 127)
    ) {
      return null;
    }
  }
  return url;
}

function looksLikeHeader(cells: string[]): boolean {
  const headers = cells.map(normHeader);
  const hits = [
    ...HEADER_ALIASES.typeName,
    ...HEADER_ALIASES.styleName,
    ...HEADER_ALIASES.pricePerFt,
    ...HEADER_ALIASES.colourName,
  ].filter((alias) => headers.includes(alias));
  return hits.length >= 1 && headers.some((h) => /price|ft|style|type|name|colou?r|product/.test(h));
}

export function draftsFromTable(table: string[][]): CatalogDraft[] {
  if (table.length === 0) return [];
  let rows = table;
  if (rows.length > 2 && rows[0].filter((cell) => cell.trim()).length <= 1 && looksLikeHeader(rows[1])) {
    rows = rows.slice(1);
  }
  const first = rows[0].map(normHeader);
  const hasHeader = looksLikeHeader(rows[0]);
  const headers = hasHeader ? first : [];
  const body = hasHeader ? rows.slice(1) : rows;

  const idx = (key: keyof typeof HEADER_ALIASES) => (hasHeader ? headerIndex(headers, HEADER_ALIASES[key]) : -1);
  const typeIdx = idx('typeName');
  const heightIdx = idx('heightFt');
  const styleIdx = hasHeader ? (idx('styleName') >= 0 ? idx('styleName') : idx('name')) : 0;
  const colourIdx = idx('colourName');
  const priceIdx = hasHeader ? idx('pricePerFt') : body[0] && body[0].length > 1 ? 1 : -1;
  const singleIdx = idx('singleGate');
  const doubleIdx = idx('doubleGate');
  const removalIdx = idx('removalPerFt');
  const minIdx = idx('minimumJob');
  const photoIdx = idx('photoUrl');

  const drafts: CatalogDraft[] = [];
  const seen = new Set<string>();
  for (const row of body) {
    const cell = (index: number) => (index >= 0 ? (row[index] || '').trim() : '');
    const styleName = cell(styleIdx);
    if (!styleName || looksLikeHeader(row)) continue;
    const typeName = cell(typeIdx) || 'Fence';
    const heightFt = parseHeight(cell(heightIdx)) ?? 6;
    const colourName = cell(colourIdx) || 'Standard';
    const key = `${typeName.toLowerCase()}|${heightFt}|${styleName.toLowerCase()}|${colourName.toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    drafts.push({
      typeName: typeName.slice(0, 80),
      heightFt,
      styleName: styleName.slice(0, 80),
      colourName: colourName.slice(0, 80),
      pricePerFt: parseMoney(cell(priceIdx)),
      singleGate: parseMoney(cell(singleIdx)),
      doubleGate: parseMoney(cell(doubleIdx)),
      removalPerFt: parseMoney(cell(removalIdx)),
      minimumJob: parseMoney(cell(minIdx)),
      photoUrl: cleanHttpUrl(cell(photoIdx)),
    });
    if (drafts.length >= 200) break;
  }
  return drafts;
}

export function draftsFromSpreadsheetText(text: string): CatalogDraft[] {
  return draftsFromTable(parseDelimitedTable(text));
}

function tableRows(chunk: string): string[][] {
  const rowMatches = chunk.match(/<tr\b[^>]*>[\s\S]*?<\/tr>/gi) || [];
  return rowMatches
    .map((rowHtml) =>
      Array.from(rowHtml.matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/gi)).map((match) =>
        decodeHtml(match[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim())
      )
    )
    .filter((cells) => cells.some((cell) => cell.length > 0));
}

/** Pull simple HTML tables and "Name $12.50" lines out of a product page. */
export function draftsFromHtml(html: string): CatalogDraft[] {
  const chunks = html.split(/<\/table>/i);
  const tables = chunks
    .map((chunk) => tableRows(chunk))
    .filter((rows) => rows.length >= 2);

  const fromTables = tables.flatMap((table) => draftsFromTable(table));
  if (fromTables.length > 0) return fromTables.slice(0, 200);

  const text = decodeHtml(html.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, '\n'));
  const lines = text
    .split('\n')
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter((line) => line.length > 2 && line.length < 140);
  const loose: string[][] = [['style', 'price']];
  for (const line of lines) {
    const match = line.match(/^(.{2,80}?)\s+\$?\s*(\d{1,5}(?:\.\d{1,2})?)\s*(?:\/\s*(?:ft|foot)|per\s*(?:ft|foot))?\b/i);
    if (!match) continue;
    if (/copyright|privacy policy|terms of use|phone\s*:|e-?mail/i.test(match[1])) continue;
    loose.push([match[1].trim(), match[2]]);
    if (loose.length > 200) break;
  }
  return draftsFromTable(loose);
}

function decodeHtml(value: string): string {
  return value
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>');
}

export function draftsFromModelJson(raw: string): CatalogDraft[] {
  const start = raw.indexOf('{');
  const end = raw.lastIndexOf('}');
  if (start < 0 || end < start) return [];
  let parsed: { products?: unknown };
  try {
    parsed = JSON.parse(raw.slice(start, end + 1)) as { products?: unknown };
  } catch {
    return [];
  }
  if (!Array.isArray(parsed.products)) return [];
  const table: string[][] = [['type', 'height', 'style', 'colour', 'price', 'single gate', 'double gate', 'removal', 'minimum', 'photo']];
  for (const item of parsed.products) {
    if (!item || typeof item !== 'object') continue;
    const row = item as Record<string, unknown>;
    const text = (key: string) => (row[key] == null ? '' : String(row[key]));
    table.push([
      text('typeName'),
      text('heightFt'),
      text('styleName') || text('name'),
      text('colourName'),
      text('pricePerFt'),
      text('singleGate'),
      text('doubleGate'),
      text('removalPerFt'),
      text('minimumJob'),
      text('photoUrl'),
    ]);
  }
  return draftsFromTable(table);
}

export const CATALOG_IMPORT_TEMPLATE = `type,height,style,colour,price per ft,single gate,double gate,removal per ft,minimum
Vinyl,6,Privacy,White,45,450,800,5,1500
Vinyl,6,Privacy,Tan,47,450,800,5,1500
Cedar,6,Board on board,Natural,38,400,700,5,1200
`;

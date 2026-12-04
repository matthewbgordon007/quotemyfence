import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getActiveContractorUser, isContractorAdminRole } from '@/lib/contractor-auth-helpers';
import { doubleGatePriceFromSingle } from '@/lib/gate-pricing';
import {
  draftsFromHtml,
  draftsFromModelJson,
  draftsFromSpreadsheetText,
  isPublicCatalogUrl,
  type CatalogDraft,
} from '@/lib/catalog-import-parse';

export const runtime = 'nodejs';
export const maxDuration = 60;

const MODEL_INSTRUCTIONS = `You extract fence products for a contractor catalog.
Return JSON only: {"products":[{"typeName":"","heightFt":6,"styleName":"","colourName":"","pricePerFt":null,"singleGate":null,"doubleGate":null,"removalPerFt":null,"minimumJob":null,"photoUrl":null}]}
Use the product or style name as styleName. Put material such as vinyl, cedar, or chain link in typeName. Height is feet. Prices are numbers without currency symbols. photoUrl only if a real http(s) image URL is visible. Skip navigation, phone numbers, and addresses.`;

async function fetchPublicHtml(start: URL): Promise<string> {
  let current = start;
  for (let hop = 0; hop < 3; hop++) {
    const response = await fetch(current.toString(), {
      redirect: 'manual',
      signal: AbortSignal.timeout(12000),
      headers: { 'User-Agent': 'QuoteMyFenceCatalogImport/1.0' },
    });
    if (response.status >= 300 && response.status < 400) {
      const next = response.headers.get('location');
      if (!next) throw new Error('That page redirected somewhere we could not follow.');
      const resolved = isPublicCatalogUrl(new URL(next, current).toString());
      if (!resolved) throw new Error('That page redirected to a private address.');
      current = resolved;
      continue;
    }
    if (!response.ok) throw new Error(`That page returned ${response.status}.`);
    const text = await response.text();
    return text.slice(0, 800_000);
  }
  throw new Error('That page redirected too many times.');
}

async function askModel(content: Array<{ type: string; text?: string; image_url?: { url: string } }>): Promise<CatalogDraft[]> {
  const key = process.env.OPENAI_API_KEY?.trim();
  if (!key) return [];
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    signal: AbortSignal.timeout(45000),
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      temperature: 0,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: MODEL_INSTRUCTIONS },
        { role: 'user', content },
      ],
    }),
  });
  if (!response.ok) {
    console.error('catalog import model failed', response.status);
    throw new Error('The reader could not finish that file. Try a spreadsheet, or check the OpenAI key.');
  }
  const json = (await response.json()) as { choices?: { message?: { content?: string } }[] };
  return draftsFromModelJson(json.choices?.[0]?.message?.content || '');
}

async function readSpreadsheetBuffer(fileName: string, bytes: Buffer): Promise<CatalogDraft[]> {
  const lower = fileName.toLowerCase();
  if (lower.endsWith('.xlsx') || lower.endsWith('.xls')) {
    let XLSX: typeof import('xlsx');
    try {
      XLSX = await import('xlsx');
    } catch {
      throw new Error('Save that Excel file as CSV and upload the CSV.');
    }
    const book = XLSX.read(bytes, { type: 'buffer' });
    const sheet = book.Sheets[book.SheetNames[0]];
    if (!sheet) return [];
    const rows = XLSX.utils.sheet_to_json<(string | number | null)[]>(sheet, { header: 1, raw: false });
    const text = rows.map((row) => row.map((cell) => (cell == null ? '' : String(cell))).join('\t')).join('\n');
    return draftsFromSpreadsheetText(text);
  }
  return draftsFromSpreadsheetText(bytes.toString('utf8'));
}

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const cu = await getActiveContractorUser(supabase);
  if (!cu) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (!isContractorAdminRole(cu.role)) return NextResponse.json({ error: 'Admin or owner only' }, { status: 403 });

  const contentType = request.headers.get('content-type') || '';

  try {
    if (contentType.includes('multipart/form-data')) {
      const form = await request.formData();
      const file = form.get('file');
      if (!(file instanceof File)) return NextResponse.json({ error: 'Choose a spreadsheet or a photo.' }, { status: 400 });
      const bytes = Buffer.from(await file.arrayBuffer());
      const name = file.name || 'upload';
      const isImage = (file.type || '').startsWith('image/') || /\.(png|jpe?g|webp|gif)$/i.test(name);
      if (isImage) {
        if (!process.env.OPENAI_API_KEY?.trim()) {
          return NextResponse.json(
            { error: 'Brochure photos need an OpenAI key on the server. A spreadsheet or website link works right now.' },
            { status: 400 }
          );
        }
        if (bytes.length > 8_000_000) return NextResponse.json({ error: 'That photo is too large. Use one under 8 MB.' }, { status: 400 });
        const mime = file.type || 'image/jpeg';
        const dataUrl = `data:${mime};base64,${bytes.toString('base64')}`;
        const products = await askModel([
          { type: 'text', text: 'Read this brochure or price sheet and list every fence product with its price.' },
          { type: 'image_url', image_url: { url: dataUrl } },
        ]);
        if (products.length === 0) return NextResponse.json({ error: 'No products were readable in that photo. Try a clearer picture or a spreadsheet.' }, { status: 422 });
        return NextResponse.json({ products, source: 'photo' });
      }
      const products = await readSpreadsheetBuffer(name, bytes);
      if (products.length === 0) {
        return NextResponse.json(
          { error: 'No products were found. Use columns like type, height, style, colour, and price per ft.' },
          { status: 422 }
        );
      }
      return NextResponse.json({ products, source: 'spreadsheet' });
    }

    const body = (await request.json()) as {
      action?: string;
      url?: string;
      products?: CatalogDraft[];
    };

    if (body.action === 'url') {
      const url = isPublicCatalogUrl(body.url || '');
      if (!url) return NextResponse.json({ error: 'Enter a public http or https product page.' }, { status: 400 });
      const html = await fetchPublicHtml(url);
      let products = draftsFromHtml(html);
      if (products.length === 0 && process.env.OPENAI_API_KEY?.trim()) {
        const plain = html
          .replace(/<script[\s\S]*?<\/script>/gi, ' ')
          .replace(/<style[\s\S]*?<\/style>/gi, ' ')
          .replace(/<[^>]+>/g, ' ')
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 14000);
        products = await askModel([{ type: 'text', text: `Page: ${url.toString()}\n\n${plain}` }]);
      }
      if (products.length === 0) {
        return NextResponse.json(
          { error: 'That page did not list products we could read. Export a spreadsheet, or use a page with a price table.' },
          { status: 422 }
        );
      }
      return NextResponse.json({ products, source: 'website' });
    }

    if (body.action === 'commit') {
      const products = Array.isArray(body.products) ? body.products.slice(0, 200) : [];
      if (products.length === 0) return NextResponse.json({ error: 'Nothing to add.' }, { status: 400 });
      const result = await commitCatalog(supabase, cu.contractorId, products);
      return NextResponse.json(result);
    }

    return NextResponse.json({ error: 'Unknown import.' }, { status: 400 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Import failed.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

async function commitCatalog(
  supabase: Awaited<ReturnType<typeof createClient>>,
  contractorId: string,
  products: CatalogDraft[]
) {
  const { data: existingTypes } = await supabase
    .from('fence_types')
    .select('id, name, standard_height_ft')
    .eq('contractor_id', contractorId)
    .eq('is_active', true);
  const typeByKey = new Map<string, string>();
  for (const type of existingTypes || []) {
    typeByKey.set(typeKey(type.name, Number(type.standard_height_ft) || 6), type.id);
  }

  const stylesByType = new Map<string, { id: string; style_name: string }[]>();
  const coloursByStyle = new Map<string, { color_name: string }[]>();
  const pricedThisBatch = new Set<string>();
  let stylesAdded = 0;
  let coloursAdded = 0;
  let pricesSet = 0;
  const errors: string[] = [];

  for (const product of products) {
    const typeName = String(product.typeName || 'Fence').trim().slice(0, 80) || 'Fence';
    const styleName = String(product.styleName || '').trim().slice(0, 80);
    const colourName = String(product.colourName || 'Standard').trim().slice(0, 80) || 'Standard';
    const heightFt = Math.min(20, Math.max(1, Number(product.heightFt) || 6));
    if (!styleName) continue;

    try {
      let typeId = typeByKey.get(typeKey(typeName, heightFt));
      if (!typeId) {
        const { data, error } = await supabase
          .from('fence_types')
          .insert({ contractor_id: contractorId, name: typeName, standard_height_ft: heightFt, is_active: true })
          .select('id')
          .single();
        if (error || !data?.id) throw new Error(error?.message || 'Could not add the fence type.');
        typeId = String(data.id);
        typeByKey.set(typeKey(typeName, heightFt), typeId);
      }

      let styles = stylesByType.get(typeId);
      if (!styles) {
        const { data } = await supabase
          .from('fence_styles')
          .select('id, style_name')
          .eq('fence_type_id', typeId)
          .eq('is_active', true);
        styles = data || [];
        stylesByType.set(typeId, styles);
      }
      let styleId = styles.find((style) => style.style_name.trim().toLowerCase() === styleName.toLowerCase())?.id;
      if (!styleId) {
        const { data, error } = await supabase
          .from('fence_styles')
          .insert({ fence_type_id: typeId, style_name: styleName, visibility_target: 'both', is_active: true })
          .select('id')
          .single();
        if (error || !data?.id) throw new Error(error?.message || 'Could not add the style.');
        styleId = String(data.id);
        styles.push({ id: styleId, style_name: styleName });
        stylesAdded += 1;
      }
      if (!styleId) throw new Error('Could not add the style.');

      let colours = coloursByStyle.get(styleId);
      if (!colours) {
        const { data } = await supabase
          .from('colour_options')
          .select('color_name')
          .eq('fence_style_id', styleId)
          .eq('is_active', true);
        colours = data || [];
        coloursByStyle.set(styleId, colours);
      }
      const existingColour = colours.find((colour) => colour.color_name.trim().toLowerCase() === colourName.toLowerCase());
      if (!existingColour) {
        const photo = typeof product.photoUrl === 'string' && isPublicCatalogUrl(product.photoUrl) ? product.photoUrl : null;
        const { error } = await supabase.from('colour_options').insert({
          fence_style_id: styleId,
          color_name: colourName,
          photo_url: photo,
          is_active: true,
        });
        if (error) throw new Error(error.message);
        colours.push({ color_name: colourName });
        coloursAdded += 1;
      }

      const money = (value: number | null | undefined) => {
        const n = Number(value);
        return Number.isFinite(n) ? Math.round(n * 100) / 100 : 0;
      };
      if ((product.pricePerFt != null || product.singleGate != null) && !pricedThisBatch.has(styleId)) {
        const price = money(product.pricePerFt);
        const single = product.singleGate != null ? money(product.singleGate) : 0;
        const double =
          product.doubleGate != null ? money(product.doubleGate) : single > 0 ? doubleGatePriceFromSingle(single) : 0;
        const removal = product.removalPerFt != null ? money(product.removalPerFt) : 0;
        const minimum = product.minimumJob != null ? money(product.minimumJob) : 0;
        const row = {
          base_price_per_ft_low: price,
          base_price_per_ft_high: price,
          single_gate_low: single,
          single_gate_high: single,
          double_gate_low: double,
          double_gate_high: double,
          removal_price_per_ft_low: removal,
          removal_price_per_ft_high: removal,
          minimum_job_low: minimum,
          minimum_job_high: minimum,
          is_active: true,
        };
        const { data: existingPrice } = await supabase
          .from('style_pricing_rules')
          .select('id')
          .eq('fence_style_id', styleId)
          .maybeSingle();
        if (existingPrice?.id) {
          const { error } = await supabase.from('style_pricing_rules').update(row).eq('id', existingPrice.id);
          if (error) throw new Error(error.message);
        } else {
          const { error } = await supabase.from('style_pricing_rules').insert({
            contractor_id: contractorId,
            fence_style_id: styleId,
            ...row,
          });
          if (error) throw new Error(error.message);
        }
        pricedThisBatch.add(styleId);
        pricesSet += 1;
      }
    } catch (error) {
      errors.push(`${styleName}: ${error instanceof Error ? error.message : 'failed'}`);
    }
  }

  return { stylesAdded, coloursAdded, pricesSet, errors: errors.slice(0, 8) };
}

function typeKey(name: string, height: number) {
  return `${name.trim().toLowerCase()}|${height}`;
}

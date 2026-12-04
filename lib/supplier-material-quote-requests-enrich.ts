import { getLayoutDrawingFootage } from '@/lib/layout-drawing-footage';
import { normalizeMaterialListJson, type MaterialQuoteLine } from '@/lib/material-quote-lines';
import { createServiceRoleClient } from '@/lib/supabase-service-role';
import { materialQuoteProductLabel, productLineFromDescription } from '@/lib/material-quote-request-display';
import { stripSupplierFromTypeName } from '@/lib/supplier-import-label';

export type MaterialQuoteRequestContractor = {
  company_name: string;
  slug: string | null;
  email: string | null;
  phone: string | null;
};

export type MaterialQuoteRequestProject = {
  total_length_ft: number | null;
  /** Job site from lead `properties.formatted_address` when the request is tied to a quote session. */
  home_address: string | null;
  design_summary: string | null;
  design_option: { height_ft?: number; type?: string; style?: string; colour?: string } | null;
  has_removal: boolean;
  segments: { start_lat: number; start_lng: number; end_lat: number; end_lng: number; length_ft?: number }[];
  gates: { gate_type: string; quantity: number; lat?: number | null; lng?: number | null }[];
  image_data_url: string | null;
  drawing_data: {
    points?: { x: number; y: number }[];
    segments?: { length_ft: number }[];
    gates?: { type: 'single' | 'double'; quantity: number }[];
    gate_placements?: { type: 'single' | 'double'; line_index: number }[];
    total_length_ft?: number;
  } | null;
};

export type MaterialQuoteRequestDto = {
  id: string;
  description: string;
  status: string;
  supplier_response: string | null;
  master_response: string | null;
  created_at: string;
  updated_at: string;
  contractor_id: string;
  supplier_contractor_id?: string | null;
  quote_session_id: string | null;
  layout_drawing_id: string | null;
  attachment_url?: string | null;
  attachment_name?: string | null;
  attachment_content_type?: string | null;
  attachment_size_bytes?: number | null;
  supplier_seen_at?: string | null;
  supplier_material_list?: MaterialQuoteLine[] | null;
  supplier_material_list_pdf_url?: string | null;
  supplier_material_list_pdf_name?: string | null;
  supplier_quoted_emailed_at?: string | null;
  job_site_address?: string | null;
  calculator_fence_colour?: string | null;
  contractor: MaterialQuoteRequestContractor;
  project: MaterialQuoteRequestProject;
};

/** Primary label for lists and detail headers: job site, then the fence, then a short fallback. */
export function materialQuoteRequestTitle(
  project: Pick<MaterialQuoteRequestProject, 'home_address' | 'design_summary' | 'design_option'> | null | undefined,
  description?: string | null
): string {
  const addr = project?.home_address?.trim();
  if (addr) return addr;
  const product = materialQuoteProductLabel(project) || productLineFromDescription(description);
  if (product && !/^not selected$/i.test(product)) return product;
  const ds = project?.design_summary?.trim();
  if (ds && !/^not selected$/i.test(ds)) return ds;
  return 'Material request';
}

type RawFence = {
  total_length_ft: number | null;
  selected_colour_option_id: string | null;
  selected_product_option_id: string | null;
  has_removal?: boolean | null;
};

type RawMaterialQuoteRow = {
  id: string;
  description: string;
  status: string;
  supplier_response: string | null;
  master_response: string | null;
  created_at: string;
  updated_at: string;
  contractor_id: string;
  supplier_contractor_id?: string | null;
  quote_session_id: string | null;
  layout_drawing_id: string | null;
  attachment_url?: string | null;
  attachment_name?: string | null;
  attachment_content_type?: string | null;
  attachment_size_bytes?: number | null;
  supplier_seen_at?: string | null;
  supplier_material_list_json?: unknown;
  supplier_quoted_emailed_at?: string | null;
  supplier_fence_type_id?: string | null;
  supplier_fence_style_id?: string | null;
  supplier_colour_option_id?: string | null;
  job_site_address?: string | null;
  calculator_fence_colour?: string | null;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function getDesignSummary(supabase: any, fence: RawFence | null): Promise<string | null> {
  try {
    if (!fence) return null;
    if (fence.selected_colour_option_id) {
      const { data: colour } = await supabase
        .from('colour_options')
        .select('color_name, fence_style_id')
        .eq('id', fence.selected_colour_option_id)
        .single();
      if (colour?.fence_style_id) {
        const { data: style } = await supabase
          .from('fence_styles')
          .select('style_name, fence_type_id')
          .eq('id', colour.fence_style_id)
          .single();
        if (style?.fence_type_id) {
          const { data: ft } = await supabase
            .from('fence_types')
            .select('name, standard_height_ft')
            .eq('id', style.fence_type_id)
            .single();
          const parts = [
            ft?.standard_height_ft != null ? `${ft.standard_height_ft} ft` : null,
            ft?.name ? stripSupplierFromTypeName(ft.name) : null,
            style.style_name,
            colour.color_name,
          ].filter(Boolean);
          return parts.join(' • ') || null;
        }
      }
    }
    if (fence.selected_product_option_id) {
      const { data: opt } = await supabase
        .from('product_options')
        .select('height_ft, color, style_name, product_id')
        .eq('id', fence.selected_product_option_id)
        .single();
      if (opt?.product_id) {
        const { data: prod } = await supabase.from('products').select('name').eq('id', opt.product_id).single();
        const parts = [opt.height_ft ? `${opt.height_ft} ft` : null, prod?.name, opt.style_name, opt.color].filter(Boolean);
        return parts.join(' • ') || null;
      }
    }
    return null;
  } catch {
    return null;
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function getDesignOption(supabase: any, fence: RawFence | null): Promise<MaterialQuoteRequestProject['design_option']> {
  try {
    if (!fence) return null;
    if (fence.selected_colour_option_id) {
      const { data: colour } = await supabase
        .from('colour_options')
        .select('color_name, fence_style_id')
        .eq('id', fence.selected_colour_option_id)
        .single();
      if (colour?.fence_style_id) {
        const { data: style } = await supabase
          .from('fence_styles')
          .select('style_name, fence_type_id')
          .eq('id', colour.fence_style_id)
          .single();
        if (style?.fence_type_id) {
          const { data: ft } = await supabase
            .from('fence_types')
            .select('name, standard_height_ft')
            .eq('id', style.fence_type_id)
            .single();
          return {
            height_ft: ft?.standard_height_ft != null ? Number(ft.standard_height_ft) : undefined,
            type: ft?.name ? stripSupplierFromTypeName(ft.name) : undefined,
            style: style.style_name ?? undefined,
            colour: colour.color_name ?? undefined,
          };
        }
      }
    }
    if (fence.selected_product_option_id) {
      const { data: opt } = await supabase
        .from('product_options')
        .select('height_ft, color, style_name, product_id')
        .eq('id', fence.selected_product_option_id)
        .single();
      if (opt?.product_id) {
        const { data: prod } = await supabase.from('products').select('name').eq('id', opt.product_id).single();
        return {
          height_ft: opt.height_ft != null ? Number(opt.height_ft) : undefined,
          type: prod?.name ?? undefined,
          style: opt.style_name ?? undefined,
          colour: opt.color ?? undefined,
        };
      }
    }
    return null;
  } catch {
    return null;
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function getDesignOptionFromSupplierSelection(
  supabase: any,
  row: Pick<RawMaterialQuoteRow, 'supplier_fence_type_id' | 'supplier_fence_style_id' | 'supplier_colour_option_id'>
): Promise<MaterialQuoteRequestProject['design_option']> {
  try {
    const typeId = row.supplier_fence_type_id;
    if (!typeId) return null;

    const { data: ft } = await supabase
      .from('fence_types')
      .select('name, standard_height_ft')
      .eq('id', typeId)
      .maybeSingle();

    let styleName: string | undefined;
    if (row.supplier_fence_style_id) {
      const { data: style } = await supabase
        .from('fence_styles')
        .select('style_name')
        .eq('id', row.supplier_fence_style_id)
        .maybeSingle();
      styleName = style?.style_name ?? undefined;
    }

    let colourName: string | undefined;
    if (row.supplier_colour_option_id) {
      const { data: colour } = await supabase
        .from('colour_options')
        .select('color_name')
        .eq('id', row.supplier_colour_option_id)
        .maybeSingle();
      colourName = colour?.color_name ?? undefined;
    }

    return {
      height_ft: ft?.standard_height_ft != null ? Number(ft.standard_height_ft) : undefined,
      type: ft?.name ? stripSupplierFromTypeName(ft.name) : undefined,
      style: styleName,
      colour: colourName,
    };
  } catch {
    return null;
  }
}

/** Enrich DB rows into the same JSON shape used by supplier material-quote APIs. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function enrichMaterialQuoteRequests(_supabase: any, rows: RawMaterialQuoteRow[]): Promise<MaterialQuoteRequestDto[]> {
  // Layout drawings and lead fence data belong to the buyer contractor — service role loads them
  // after API routes have already limited rows to authorized material_quote_requests.
  const db = createServiceRoleClient();

  const contractorIds = Array.from(new Set(rows.map((r) => r.contractor_id)));
  const quoteSessionIds = Array.from(new Set(rows.map((r) => r.quote_session_id).filter(Boolean))) as string[];
  const layoutIds = Array.from(new Set(rows.map((r) => r.layout_drawing_id).filter(Boolean))) as string[];

  let companyById = new Map<string, MaterialQuoteRequestContractor>();
  if (contractorIds.length > 0) {
    const { data: cos } = await db
      .from('contractors')
      .select('id, company_name, slug, email, phone')
      .in('id', contractorIds);
    companyById = new Map(
      (cos || []).map((c: { id: string; company_name: string; slug: string | null; email: string | null; phone: string | null }) => [
        c.id,
        { company_name: c.company_name, slug: c.slug, email: c.email, phone: c.phone },
      ])
    );
  }

  let layoutById = new Map<string, { id: string; drawing_data: unknown; image_data_url?: string | null }>();
  if (layoutIds.length > 0) {
    const { data: layouts } = await db
      .from('layout_drawings')
      .select('id, drawing_data, image_data_url')
      .in('id', layoutIds);
    layoutById = new Map((layouts || []).map((l: { id: string; drawing_data: unknown; image_data_url?: string | null }) => [l.id, l]));
  }

  let fenceBySessionId = new Map<string, RawFence>();
  if (quoteSessionIds.length > 0) {
    const { data: fences } = await db
      .from('fences')
      .select('quote_session_id, total_length_ft, selected_colour_option_id, selected_product_option_id, has_removal')
      .in('quote_session_id', quoteSessionIds);
    fenceBySessionId = new Map(
      (fences || []).map(
        (f: {
          quote_session_id: string;
          total_length_ft: number | null;
          selected_colour_option_id: string | null;
          selected_product_option_id: string | null;
          has_removal?: boolean | null;
        }) => [f.quote_session_id, f]
      )
    );
  }

  let fenceIdBySessionId = new Map<string, string>();
  if (quoteSessionIds.length > 0) {
    const { data: fenceRows } = await db
      .from('fences')
      .select('id, quote_session_id')
      .in('quote_session_id', quoteSessionIds);
    fenceIdBySessionId = new Map((fenceRows || []).map((f: { id: string; quote_session_id: string }) => [f.quote_session_id, f.id]));
  }

  let homeAddressBySessionId = new Map<string, string>();
  if (quoteSessionIds.length > 0) {
    const { data: propRows } = await db
      .from('properties')
      .select('quote_session_id, formatted_address')
      .in('quote_session_id', quoteSessionIds);
    for (const p of propRows || []) {
      const line = String((p as { formatted_address?: string }).formatted_address || '').trim();
      if (line) homeAddressBySessionId.set((p as { quote_session_id: string }).quote_session_id, line);
    }
  }

  const fenceIds = Array.from(new Set(Array.from(fenceIdBySessionId.values()).filter(Boolean)));
  let segmentsByFenceId = new Map<string, MaterialQuoteRequestProject['segments']>();
  let gatesByFenceId = new Map<string, MaterialQuoteRequestProject['gates']>();
  if (fenceIds.length > 0) {
    const [{ data: segmentRows }, { data: gateRows }] = await Promise.all([
      db
        .from('fence_segments')
        .select('fence_id, start_lat, start_lng, end_lat, end_lng, length_ft, sort_order')
        .in('fence_id', fenceIds)
        .order('sort_order', { ascending: true }),
      db.from('gates').select('fence_id, gate_type, quantity, lat, lng').in('fence_id', fenceIds),
    ]);

    for (const row of segmentRows || []) {
      const list = segmentsByFenceId.get(row.fence_id) || [];
      list.push({
        start_lat: row.start_lat,
        start_lng: row.start_lng,
        end_lat: row.end_lat,
        end_lng: row.end_lng,
        length_ft: row.length_ft ?? undefined,
      });
      segmentsByFenceId.set(row.fence_id, list);
    }
    for (const row of gateRows || []) {
      const list = gatesByFenceId.get(row.fence_id) || [];
      list.push({
        gate_type: row.gate_type,
        quantity: row.quantity,
        lat: row.lat,
        lng: row.lng,
      });
      gatesByFenceId.set(row.fence_id, list);
    }
  }

  return Promise.all(
    rows.map(async (r) => {
      const fence = r.quote_session_id ? fenceBySessionId.get(r.quote_session_id) || null : null;
      const designSummary = await getDesignSummary(db, fence);
      const designOptionFromSupplier = await getDesignOptionFromSupplierSelection(db, r);
      const designOptionFromFence = fence ? await getDesignOption(db, fence) : null;
      const designOption =
        r.supplier_fence_type_id != null
          ? (designOptionFromSupplier ?? designOptionFromFence)
          : (designOptionFromFence ?? designOptionFromSupplier);
      const layout = r.layout_drawing_id ? layoutById.get(r.layout_drawing_id) || null : null;
      const layoutFootage = layout?.drawing_data ? getLayoutDrawingFootage(layout.drawing_data) : null;
      const fenceId = r.quote_session_id ? fenceIdBySessionId.get(r.quote_session_id) || null : null;
      const storedJobAddress = String(r.job_site_address || '').trim() || null;
      const homeAddress =
        storedJobAddress ||
        (r.quote_session_id ? homeAddressBySessionId.get(r.quote_session_id) ?? null : null);
      const mapSegments = fenceId ? segmentsByFenceId.get(fenceId) || [] : [];
      const mapGates = fenceId ? gatesByFenceId.get(fenceId) || [] : [];
      const calcColour = String(r.calculator_fence_colour || '').trim() || null;
      const design_option =
        calcColour && designOption
          ? { ...designOption, colour: calcColour }
          : calcColour && !designOption
            ? { colour: calcColour }
            : designOption;
      const design_summary =
        calcColour && designSummary
          ? designSummary.replace(/( • [^•]+)$/, ` • ${calcColour}`)
          : designSummary;
      const { supplier_material_list_json, ...rest } = r;
      return {
        ...rest,
        supplier_material_list: normalizeMaterialListJson(supplier_material_list_json),
        contractor: companyById.get(r.contractor_id) || {
          company_name: 'Contractor',
          slug: null,
          email: null,
          phone: null,
        },
        project: {
          total_length_ft:
            fence?.total_length_ft != null
              ? Number(fence.total_length_ft)
              : layoutFootage?.total_length_ft ?? null,
          home_address: homeAddress,
          design_summary,
          design_option,
          has_removal: fence?.has_removal ?? false,
          segments: mapSegments,
          gates: mapGates.length > 0 ? mapGates : layoutFootage?.gates ?? [],
          image_data_url: layout?.image_data_url ?? null,
          drawing_data: (layout?.drawing_data as MaterialQuoteRequestProject['drawing_data']) ?? null,
        },
      };
    })
  );
}

import { createServiceRoleClient } from '@/lib/supabase-service-role';

export type SupplyCompany = {
  id: string;
  companyName: string;
  slug: string;
  logoUrl: string | null;
  primaryColor: string;
  phone: string | null;
  email: string;
  quoteNotificationEmail: string | null;
};

export type SupplyProduct = {
  id: string;
  typeName: string;
  styleName: string;
  colourName: string;
  heightFt: number | null;
  photoUrl: string | null;
  search: string;
};

export function supplyProductTitle(product: Pick<SupplyProduct, 'typeName' | 'styleName' | 'colourName' | 'heightFt'>): string {
  const typeAlreadyHasHeight = /['′]|ft\b/i.test(product.typeName);
  const height = product.heightFt != null && !typeAlreadyHasHeight ? `${product.heightFt}' ` : '';
  return `${height}${product.typeName} · ${product.styleName} · ${product.colourName}`;
}

export async function loadSupplyCompany(slug: string): Promise<SupplyCompany | null> {
  const admin = createServiceRoleClient();
  const { data } = await admin
    .from('contractors')
    .select('id, company_name, slug, logo_url, primary_color, phone, email, quote_notification_email, is_active, account_type')
    .eq('slug', slug)
    .eq('is_active', true)
    .maybeSingle();
  if (!data || data.account_type !== 'supplier') return null;
  return {
    id: data.id,
    companyName: data.company_name,
    slug: data.slug,
    logoUrl: data.logo_url,
    primaryColor: data.primary_color || '#2563eb',
    phone: data.phone,
    email: data.email,
    quoteNotificationEmail: data.quote_notification_email,
  };
}

export async function loadSupplyProducts(contractorId: string): Promise<SupplyProduct[]> {
  const admin = createServiceRoleClient();
  const { data: types } = await admin
    .from('fence_types')
    .select('id, name, standard_height_ft')
    .eq('contractor_id', contractorId)
    .eq('is_active', true);
  const typeList = types || [];
  if (typeList.length === 0) return [];

  const { data: styles } = await admin
    .from('fence_styles')
    .select('id, fence_type_id, style_name, photo_url, is_hidden, visibility_target, is_active')
    .in('fence_type_id', typeList.map((t) => t.id))
    .eq('is_active', true);
  const styleList = (styles || []).filter((style) => {
    if (style.is_hidden === true) return false;
    if (style.visibility_target === 'homeowners_only') return false;
    return true;
  });
  if (styleList.length === 0) return [];

  const { data: colours } = await admin
    .from('colour_options')
    .select('id, fence_style_id, color_name, photo_url')
    .in('fence_style_id', styleList.map((s) => s.id))
    .eq('is_active', true);

  const typeById = new Map(typeList.map((t) => [t.id, t]));
  const styleById = new Map(styleList.map((s) => [s.id, s]));
  const products: SupplyProduct[] = [];
  for (const colour of colours || []) {
    const style = styleById.get(colour.fence_style_id);
    const type = style ? typeById.get(style.fence_type_id) : undefined;
    if (!style || !type) continue;
    const heightRaw = type.standard_height_ft != null ? Number(type.standard_height_ft) : null;
    const heightFt = heightRaw != null && Number.isFinite(heightRaw) ? heightRaw : null;
    products.push({
      id: colour.id,
      typeName: type.name,
      styleName: style.style_name,
      colourName: colour.color_name,
      heightFt,
      photoUrl: colour.photo_url || style.photo_url || null,
      search: [type.name, style.style_name, colour.color_name, heightFt != null ? String(heightFt) : '']
        .join(' ')
        .toLowerCase(),
    });
  }
  products.sort((a, b) =>
    supplyProductTitle(a).localeCompare(supplyProductTitle(b), undefined, { sensitivity: 'base', numeric: true }),
  );
  return products;
}

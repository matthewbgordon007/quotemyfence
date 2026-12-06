import { MetadataRoute } from 'next';
import { createClient } from '@supabase/supabase-js';
import { blogPosts } from '@/lib/blog-posts';
import { seoGuides } from '@/lib/seo-guides';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.quotemyfence.ca';
const base = siteUrl.replace(/\/$/, '');

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: base,
      lastModified: new Date('2026-12-05'),
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${base}/guides`,
      lastModified: new Date('2026-12-05'),
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${base}/supplier`,
      lastModified: new Date('2026-12-05'),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${base}/signup`,
      lastModified: new Date('2026-12-05'),
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    {
      url: `${base}/blog`,
      lastModified: new Date('2026-12-05'),
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${base}/press`,
      lastModified: new Date('2026-12-05'),
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${base}/partners`,
      lastModified: new Date('2026-12-05'),
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    ...seoGuides.map((guide) => ({
      url: `${base}/guides/${guide.slug}`,
      lastModified: new Date(guide.date),
      changeFrequency: 'monthly' as const,
      priority: guide.group === 'software' ? 0.9 : 0.8,
    })),
    ...blogPosts.map((post) => ({
      url: `${base}/blog/${post.slug}`,
      lastModified: new Date(post.date),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
  ];
  // Login intentionally omitted from sitemap (noindex); high-value pages only

  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
    const { data: contractors } = await supabase
      .from('contractors')
      .select('slug, updated_at')
      .eq('is_active', true);

    const contractorPages: MetadataRoute.Sitemap = (contractors || []).map((c) => ({
      url: `${base}/estimate/${c.slug}/contact`,
      lastModified: c.updated_at ? new Date(c.updated_at) : new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    }));

    return [...staticPages, ...contractorPages];
  } catch {
    return staticPages;
  }
}

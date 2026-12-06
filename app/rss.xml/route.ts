import { blogPosts } from '@/lib/blog-posts';
import { seoGuides } from '@/lib/seo-guides';
import { SITE_URL } from '@/lib/seo';

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function GET() {
  const base = SITE_URL.replace(/\/$/, '');
  const entries = [
    ...seoGuides.map((guide) => ({
      title: guide.title,
      url: `${base}/guides/${guide.slug}`,
      date: guide.date,
      description: guide.description,
    })),
    ...blogPosts.map((post) => ({
      title: post.title,
      url: `${base}/blog/${post.slug}`,
      date: post.date,
      description: post.excerpt,
    })),
  ].sort((a, b) => (a.date < b.date ? 1 : -1));

  const items = entries
    .map(
      (entry) => `  <item>
    <title>${escapeXml(entry.title)}</title>
    <link>${entry.url}</link>
    <guid>${entry.url}</guid>
    <pubDate>${new Date(entry.date).toUTCString()}</pubDate>
    <description>${escapeXml(entry.description)}</description>
  </item>`
    )
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
<channel>
  <title>QuoteMyFence</title>
  <link>${base}</link>
  <description>Fence estimating guides and notes for Canadian contractors.</description>
${items}
</channel>
</rss>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}

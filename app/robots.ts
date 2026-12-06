import { MetadataRoute } from 'next';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.quotemyfence.ca';

export default function robots(): MetadataRoute.Robots {
  return {
    host: siteUrl.replace(/\/$/, ''),
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/dashboard',
          '/dashboard/',
          '/api',
          '/auth',
          '/master',
          '/login',
          '/q/',
          '/forgot-password',
          '/reset-password',
          '/setup-password',
          '/logout',
        ],
      },
      {
        userAgent: 'Googlebot',
        allow: '/',
        disallow: ['/dashboard', '/api', '/master', '/login', '/q/', '/forgot-password', '/reset-password'],
      },
      {
        userAgent: 'Bingbot',
        allow: '/',
        disallow: ['/dashboard', '/api', '/master', '/login', '/q/', '/forgot-password', '/reset-password'],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}

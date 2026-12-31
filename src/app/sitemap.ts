import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

const BASE = 'https://geo.atiqisrak.space';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${BASE}/`, lastModified: '2026-12-21', changeFrequency: 'weekly', priority: 1 },
    { url: `${BASE}/audit/`, lastModified: '2026-12-21', changeFrequency: 'monthly', priority: 0.9 },
    { url: `${BASE}/copy/`, lastModified: '2026-12-21', changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE}/extension/`, lastModified: '2026-12-21', changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE}/bookmarklet/`, lastModified: '2026-12-21', changeFrequency: 'monthly', priority: 0.6 },
    { url: `${BASE}/privacy/`, lastModified: '2026-12-21', changeFrequency: 'yearly', priority: 0.4 },
  ];
}

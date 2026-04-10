import type { MetadataRoute } from 'next';
import { typeKeys, getSlug } from '@/data/types';

const BASE_URL = 'https://sbti.iots.vip';

export default function sitemap(): MetadataRoute.Sitemap {
  const resultPages: MetadataRoute.Sitemap = typeKeys.map((code) => ({
    url: `${BASE_URL}/result/${getSlug(code)}/`,
    lastModified: new Date(),
    changeFrequency: 'monthly',
    priority: 0.8,
  }));

  return [
    {
      url: `${BASE_URL}/`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 1.0,
    },
    {
      url: `${BASE_URL}/types/`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    ...resultPages,
  ];
}

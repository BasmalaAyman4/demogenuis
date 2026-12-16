import { cardRevision } from './card-revision';
import { publishedCards } from '@/components/shared/builders/cardModel';
import { publishedProduct } from '@/components/product-builder/design';
import { cache } from 'react';
import { serverApi } from '@/lib/server-fetch';
import {
  parsePageBuilderPayload,
  type PageBuilderHomeData,
} from './page-builder-helpers';

export * from './page-builder-helpers';

export const getPageBuilderHome = cache(async (): Promise<PageBuilderHomeData | null> => {
  try {
    const res = await serverApi.get('/api/PageBuilder/home', {
      cache: 'no-store',
      timeout: 5000,
    });
    if (!res.success || !res.data) return null;
    return parsePageBuilderPayload(res.data);
  } catch (error) {
    console.error('Failed to fetch PageBuilder home:', error);
    return null;
  }
});

export const getPageBuilderProduct = cache(async (locale: string) => {
  try {
    const result = await serverApi.get('/api/PageBuilder/product', {
      locale, cache: 'no-store', timeout: 5000,
    });
    if (!result.success) return null;
    const page = result.data?.data ?? result.data;
    return { design: publishedProduct(result.data), version: page?.versionNo };
  } catch {
    return null;
  }
});

export const getPageBuilderCards = cache(async () => {
  const response = await serverApi.get('/api/PageBuilder/productCard', {
    cache: 'no-store', timeout: 5000,
  });
  if (!response.success) return null;
  const page = response.data?.data ?? response.data;
  return { library: publishedCards(response.data), version: page && cardRevision(page) };
});

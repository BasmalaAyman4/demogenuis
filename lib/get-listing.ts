import { serverApi } from './server-fetch';
import { cardRevision } from './card-revision';
import {
  normalizeDesignContent,
  resolveListing,
  pageKey,
} from '@/components/shared/builders/listingModel.mjs';

export async function getListing(id: string) {
  const res = await serverApi.get('/api/PageBuilder/' + pageKey, { cache: 'no-store', timeout: 4500 });
  const page = res.data?.data ?? res.data;
  if (!res.success || page?.pageKey?.toLowerCase() !== pageKey.toLowerCase() || page.isPublished === false)
    return null;
  const version = cardRevision(page);
  try {
    return { version, template: resolveListing(normalizeDesignContent(page.content), 'category', id) };
  } catch {
    return { version, template: undefined };
  }
}

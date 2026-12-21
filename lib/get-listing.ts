import { serverApi } from './server-fetch';
import { cardRevision } from './card-revision';
import {
  normalizeDesignContent,
  resolveListing,
  pageKey,
} from '@/components/shared/builders/listingModel.mjs';

export async function getBuilderPage(key: string) {
  const res = await serverApi.get('/api/PageBuilder/' + key, { cache: 'no-store', timeout: 4500 });
  const page = res.data?.data ?? res.data;
  if (!res.success || page?.pageKey?.toLowerCase() !== key.toLowerCase() || page.isPublished === false)
    return null;
  return { version: cardRevision(page), content: page.content };
}
export async function getListing(id: string) {
  const page = await getBuilderPage(pageKey);
  if (!page) return null;
  const { version } = page;
  try {
    return { version, template: resolveListing(normalizeDesignContent(page.content), 'category', id) };
  } catch {
    return { version, template: undefined };
  }
}

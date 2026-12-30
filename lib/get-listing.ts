import { serverApi } from './server-fetch';
import { cardRevision } from './card-revision';
import {
  applyCategoryBanner,
  normalizeDesignContent,
  resolveListing,
  pageKey,
} from '@/components/shared/builders/listingModel.mjs';

export async function getBuilderPage(key: string) {
  const res = await serverApi.get('/api/PageBuilder/' + key, { cache: 'no-store', timeout: 4500, ignoreStatuses: [404] });
  const page = res.data?.data ?? res.data;
  if (!res.success || page?.pageKey?.toLowerCase() !== key.toLowerCase() || page.isPublished === false || page.isActive === false || page.isActive === 0)
    return null;
  return { version: cardRevision(page), content: page.content, banners:page.banners };
}
export async function getListing(id: string, locale = "en") {
  const page = await getBuilderPage(pageKey);
  if (!page) return null;
  const { version } = page;
  try {
    return { version, template: applyCategoryBanner(resolveListing(normalizeDesignContent(page.content), 'category', id),page.banners,id,locale) };
  } catch {
    return { version, template: undefined };
  }
}

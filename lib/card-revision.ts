import { createHash } from 'node:crypto';

// A publish can replace the contents of an existing version.
export function cardRevision(page: { versionNo: number; content: unknown; pageKey?: string; banners?: unknown }) {
  return page.versionNo + '-' + createHash('sha256').update(JSON.stringify(page.pageKey?.toLowerCase() === "productlisting" ? [page.content ?? null, page.banners ?? []] : page.content ?? null)).digest('hex');
}

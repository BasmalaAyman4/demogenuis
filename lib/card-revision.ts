import { createHash } from 'node:crypto';

// A publish can replace the contents of an existing version.
export function cardRevision(page: { versionNo: number; content: unknown }) {
  return page.versionNo + '-' + createHash('sha256').update(JSON.stringify(page.content ?? null)).digest('hex');
}

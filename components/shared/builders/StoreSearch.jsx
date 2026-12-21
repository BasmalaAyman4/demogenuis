'use client';
import { createContext, useContext } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { resolveSearch, searchDestination } from './searchModel.mjs';
import { createSection } from './cardModel';
import { SummaryCard, useCardDesign } from './CardLibrary';
import SearchSurface from './SearchSurface';
const Context = createContext(null);
const fallback = createSection();
export function SearchProvider({ library, children }) {
  return <Context.Provider value={library}>{children}</Context.Provider>;
}
export function useSearchTemplate(id) {
  return resolveSearch(useContext(Context), id);
}
function ResultCard({ product, id, mode, locale }) {
  const { template, mobile } = useCardDesign(id);
  return (
    <SummaryCard
      product={product}
      locale={locale}
      template={template || fallback}
      mobile={mobile}
      listingLayout={mode}
    />
  );
}
export function StoreSearch({ t, locale, navbar, onSearch, listing = null, results = false, q = '' }) {
  const router = useRouter();
  const visit = (path) =>
    router.push(/^https:\/\//i.test(path) || /^\/(en|ar)(\/|$)/.test(path) ? path : '/' + locale + path);

  return (
    <SearchSurface
      key={q}
      t={t}
      locale={locale}
      navbar={navbar || {}}
      base={process.env.NEXT_PUBLIC_API_URL + '/api'}
      initial={q}
      scenario={results ? 'Results' : ''}
      listing={listing}
      onVisit={visit}
      onSearch={onSearch || ((term) => visit(searchDestination('/search', term, t.id)))}
      renderCard={(product, id, mode) => <ResultCard {...{ product, id, mode, locale }} />}
    />
  );
}
export function SearchResults({ listing, locale, children }) {
  const params = useSearchParams();
  const t = useSearchTemplate(params.get('design'));
  return t ? (
    <StoreSearch t={t} q={params.get('q') || ''} results listing={listing} locale={locale} />
  ) : (
    children
  );
}

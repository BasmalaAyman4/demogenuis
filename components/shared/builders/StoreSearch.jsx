'use client';
import { createContext, useContext, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { resolveSearch, searchDestination } from './searchModel.mjs';
import { createSection } from './cardModel';
import { SummaryCard, useCardDesign } from './CardLibrary';
import ThemeSearchPage from './ThemeSearchPage';
import { useSearchCatalog } from './useSearchCatalog';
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
export function StoreSearch({ t, locale, navbar, anchor = 'end', onSearch, listing = null, results = false, q = '' }) {
  const router = useRouter();
  const visit = (path) =>
    router.push(/^https:\/\//i.test(path) || /^\/(en|ar)(\/|$)/.test(path) ? path : '/' + locale + path);

  return (
    <SearchSurface
      key={q}
      t={t}
      locale={locale}
      navbar={navbar || {}}
      anchor={anchor}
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
function StoreThemeSearch({ t, q, locale }) {
  const router = useRouter();
  const [query, setQuery] = useState(q);
  const data = useSearchCatalog({
    base: process.env.NEXT_PUBLIC_API_URL + '/api', locale, active: true,
    term: query.trim(), t, results: true, themePage: true,
  });
  return <ThemeSearchPage design={t} locale={locale} query={query} onChange={setQuery} data={data}
    onSubmit={term => router.replace('/' + locale + searchDestination('/search', term, t.id))}
    renderCard={product => <ResultCard product={product} locale={locale} />} />;
}

export function SearchResults({ listing, locale, themePage = false, children }) {
  const params = useSearchParams();
  const t = useSearchTemplate(params.get('design'));
  const q = params.get('q') || '';
  if (t && themePage) return <StoreThemeSearch key={t.id + ':' + q} t={t} q={q} locale={locale} />;
  return t ? (
    <StoreSearch t={t} q={q} results listing={listing} locale={locale} />
  ) : (
    children
  );
}

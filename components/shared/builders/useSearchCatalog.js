import { inventory, productDetailsUrl } from './useCardInventory';
import { useEffect, useState } from 'react';
export const words = (value) =>
  value
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
export function readList(storage, key) {
  try {
    const a = JSON.parse(window[storage].getItem(key));
    return Array.isArray(a) ? a.filter((x) => ['string', 'number'].includes(typeof x)) : [];
  } catch {
    return [];
  }
}
export function remember(term) {
  try {
    localStorage.setItem(
      'search.recent',
      JSON.stringify(
        [term, ...readList('localStorage', 'search.recent').filter((x) => x !== term)].slice(0, 12),
      ),
    );
  } catch {
    /* Private browsing */
  }
}
async function request(base, path, locale, signal) {
  const response = await fetch(base + path, {
    signal,
    headers: { langCode: locale === 'ar' ? '1' : '2', webOrMob: '2' },
  });
  if (response.status === 404) return null;
  if (!response.ok) throw Error('Search unavailable');
  const raw = await response.json();
  return raw.data ?? raw;
}
export function useSearchCatalog({ base, locale, active, term, t, results, preview, simulation, themePage = false }) {
  const [catalog, setCatalog] = useState({});
  const [state, set] = useState({});
  const [next, advance] = useState({});
  const [attempt, retry] = useState(0);
  const searching = term.length >= t.minimum;
  const enabled = !simulation && active && (searching || themePage);
  const searchText = searching ? term : '';
  const visible = [...t.Before, ...(results ? t.Results : t.Typing)]
    .filter((row) => row.visible)
    .map((row) => row.type);
  const recentEnabled = !preview && visible.includes('recently viewed');
  const featuredEnabled = visible.some((k) => ['recommended products', 'featured products'].includes(k));
  const categoriesEnabled = themePage || visible.some((k) => k.endsWith('categories'));
  const size = results && (!themePage || searching) ? 60 : Number(t.productLimit);
  const key = JSON.stringify([base, locale, searchText, size, attempt, enabled]);
  useEffect(() => {
    if (!active) return;
    const c = new AbortController();
    const get = (path) => request(base, path, locale, c.signal);
    const ids = !recentEnabled ? [] : readList('sessionStorage', 'listing.recent').slice(0, t.limit);
    const featured = !featuredEnabled ? [] : words(t.featured).slice(0, t.limit);
    const requests = new Map();
    function loadProduct(id) {
      const url = productDetailsUrl('', id);
      if (!requests.has(url))
        requests.set(
          url,
          get(url)
            .then((p) => (String(p?.itemCode) === String(id) ? { ...p, ...inventory(p) } : null))
            .catch(() => null),
        );
      return requests.get(url);
    }
    const lookup = async (list) => (await Promise.all(list.map(loadProduct))).filter((p) => p?.itemCode);
    setCatalog({});
    if (categoriesEnabled)
      get('/ItemTypes')
        .then((categories) => {
          if (!c.signal.aborted && Array.isArray(categories)) setCatalog((old) => ({ ...old, categories }));
        })
        .catch(() => {});
    Promise.all([lookup(ids), lookup(featured)]).then(([recent, products]) => {
      if (!c.signal.aborted) setCatalog((old) => ({ ...old, recent, products }));
    });
    return () => c.abort();
  }, [base, locale, active, t.featured, t.limit, recentEnabled, featuredEnabled, categoriesEnabled]);
  const page = next.key === key && state.key === key ? next.page : 1;
  useEffect(() => {
    if (!enabled) return;
    const c = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const data = await request(
          base,
          '/ItemTypes/getItems?' + new URLSearchParams({ searchText, pageNo: page, pageSize: size }),
          locale,
          c.signal,
        );
        if (c.signal.aborted) return;
        const chunk = Array.isArray(data?.item) ? data.item : [];

        const more = results && searching && chunk.length > 0 && page < Number(data?.lastPageNo);
        set((previous) => {
          const prefix =
            previous.page === page ? previous.items.slice(0, previous.offset) : previous.items || [];
          const offset = page > 1 && previous.key === key ? prefix.length : 0;
          const items = offset ? prefix.concat(chunk) : chunk;
          return {
            key,
            page,
            items,
            offset,
            total: data?.totalProductCount ?? items.length,
            correction: typeof data?.correction === 'string' ? data.correction : null,
            more,
          };
        });
      } catch {
        if (!c.signal.aborted) set({ key, error: true });
      }
    }, t.delay);
    return () => {
      clearTimeout(timer);
      c.abort();
    };
  }, [page, base, locale, searchText, key, enabled, size, t.delay, results, searching]);
  return {
    ...catalog,
    ...(state.key === key ? state : { loading: enabled }),
    pending: state.page !== page,
    loadMore: () => advance({ key, page: page + 1 }),
    retry: () => retry((n) => n + 1),
  };
}

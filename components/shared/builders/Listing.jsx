'use client';
import { useEffect, useRef, useMemo, useState } from 'react';
import { facets, filterProducts, values, label, price, layouts } from './listingModel.mjs';
import css from './Listing.module.css';
import StorefrontState from './StorefrontState';
const arabic = {
  category: 'القسم',
  subcategory: 'الأقسام الفرعية',
  brand: 'العلامة التجارية',
  price: 'السعر',
  color: 'اللون',
  size: 'المقاس',
  availability: 'التوفر',
  discount: 'الخصم',
  rating: 'التقييم',
  collection: 'المجموعة',
  labels: 'الوسوم',
  attributes: 'الخصائص',
  recommended: 'مقترحات',
  best_selling: 'الأكثر مبيعاً',
  newest: 'أحدث المنتجات',
  price_low: 'الأقل سعراً',
  price_high: 'الأعلى سعراً',
  highest_rated: 'الأعلى تقييماً',
  biggest_discount: 'أكبر خصم',
  name_az: 'الاسم تصاعدياً',
  name_za: 'الاسم تنازلياً',
  manual: 'ترتيب المتجر',
  'In stock': 'متوفر',
  'Sold out': 'نفد',
  'On sale': 'عروض',
};
function Facet({ id, title, options, selected, onChange, config, ar, names }) {
  const [q, search] = useState(''),
    [more, expand] = useState(false);
  const style = config.styles?.[id] || config.style;
  if (style === 'dropdown')
    return (
      <label>
        <select
          aria-label={title}
          value={selected[0] || ''}
          onChange={(e) => onChange(e.target.value ? [e.target.value] : [])}
        >
          <option value="">{ar ? 'الكل' : 'All'}</option>
          {options.map(([v, n]) => (
            <option key={v} value={v}>
              {names[v] || v} {config.counts ? '(' + n + ')' : ''}
            </option>
          ))}
        </select>
      </label>
    );
  const filtered = options.filter(([v]) => (names[v] || v).toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      {config.search && options.length > config.limit && (
        <input
          type="search"
          placeholder={ar ? 'بحث' : 'Find ' + title}
          value={q}
          onChange={(e) => search(e.target.value)}
        />
      )}
      <div className={css.choices} data-style={style}>
        {filtered.slice(0, more ? undefined : config.limit).map(([v, n, hex, img]) => (
          <label key={v} title={v}>
            <input
              type={style === 'radio' ? 'radio' : 'checkbox'}
              checked={selected.includes(v)}
              onChange={() =>
                onChange(
                  selected.includes(v)
                    ? selected.filter((a) => a !== v)
                    : config.single || style === 'radio'
                      ? [v]
                      : [...selected, v],
                )
              }
            />
            {style === 'images' && img ? (
              <img src={img} alt="" width="42" height="48" loading="lazy" />
            ) : (
              id === 'color' && hex && <i style={{ background: '#' + hex.replace('#', '') }} />
            )}
            {style === 'stars'
              ? '★'.repeat(Math.min(5, parseInt(v) || 0))
              : names[v] || (ar && arabic[v]) || v}{' '}
            {config.counts && <small>({n})</small>}
          </label>
        ))}
      </div>
      {filtered.length > config.limit && (
        <button onClick={() => expand(!more)}>
          {more ? (ar ? 'أقل' : 'Less') : ar ? 'المزيد' : 'Show more'}
        </button>
      )}
    </>
  );
}
function readQuery(s) {
  const initial = { filters: {}, sort: s.sorting.default, page: 1, layout: s.layout };
  if (typeof window === 'undefined' || !s.remember) return initial;
  const q = new URLSearchParams(location.search);
  for (const k of s.filters.enabled) if (q.has('f_' + k)) initial.filters[k] = q.getAll('f_' + k);
  if (s.sorting.enabled.includes(q.get('sort'))) initial.sort = q.get('sort');
  if (layouts.includes(q.get('view'))) initial.layout = q.get('view');
  initial.page = Math.min(10000, Math.max(1, parseInt(q.get('pg')) || 1));
  return initial;
}
export default function Listing({
  template,
  products,
  category,
  locale = 'en',
  renderCard,
  continuation = null,
  device = null,
  loading,
  error,
}) {
  const main = template.sections.find((x) => x.type === 'main_product_listing'),
    s = main.settings,
    f = s.filters;
  const ar = locale === 'ar',
    tx = (en, arab) => (ar ? arab : en),
    word = (k) => (ar && arabic[k]) || label(k);
  const root = useRef(null),
    sentinel = useRef(null),
    dialog = useRef(null);
  const [screen, setScreen] = useState('desktop'),
    [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [state, set] = useState({ filters: {}, sort: s.sorting.default, layout: s.layout, page: 1 });
  const [recentIds, setRecentIds] = useState([]);
  useEffect(() => {
    if (device || !template.sections.some((x) => x.visible && x.type === 'recently_viewed')) return;
    try {
      const ids = JSON.parse(sessionStorage.getItem('listing.recent') || '[]');
      if (Array.isArray(ids)) setRecentIds(ids);
    } catch {
      /* Storage is optional. */
    }
  }, [device, template]);
  const [pending, stage] = useState(state.filters);
  const { filters, sort, page, layout } = state;
  const viewport = device || screen,
    place = viewport === 'mobile' ? f.mobileLayout : f.desktopLayout;
  const popup = !['sidebar', 'horizontal'].includes(place);
  useEffect(() => {
    if (device) return;
    const resize = () => setScreen(innerWidth < 768 ? 'mobile' : innerWidth < 1100 ? 'tablet' : 'desktop');
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, [device]);
  useEffect(() => {
    if (device || !s.remember) return;
    if (!ready) {
      const restored = readQuery(s);
      set(restored);
      stage(restored.filters);
      setReady(true);
      return;
    }
    const url = new URL(location.href),
      q = url.searchParams;
    for (const k of facets) q.delete('f_' + k);
    for (const [k, vs] of Object.entries(filters)) for (const v of vs) q.append('f_' + k, v);
    for (const [k, v, def] of [
      ['sort', sort, s.sorting.default],
      ['pg', page, 1],
      ['view', layout, s.layout],
    ])
      if (v !== def) q.set(k, v);
      else q.delete(k);
    history.replaceState(history.state, '', url);
  }, [ready, device, s, filters, sort, page, layout]);
  useEffect(() => {
    if (!popup || !open) {
      dialog.current?.close();
      if (!popup) setOpen(false);
      return;
    }
    if (!device) {
      dialog.current?.showModal();
      return;
    }
    const trigger = root.current?.querySelector('[data-filter-trigger]');
    dialog.current?.show();
    const escape = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('keydown', escape);
      trigger?.focus({ preventScroll: true });
    };
  }, [open, popup, device]);
  const groups = useMemo(
    () =>
      Object.fromEntries(
        [...new Set([...f.enabled, 'brand', 'subcategory'])].map((k) => {
          const map = new Map();
          for (const p of products)
            for (const v of values(p, k)) {
              const row = map.get(v) || [
                v,
                0,
                k === 'color' ? p.colors.find((c) => c.colorName === v)?.colorHex : null,
                k === 'color' ? p.colors.find((c) => c.colorName === v)?.images?.[0] : null,
              ];
              row[1]++;
              map.set(v, row);
            }
          return [k, Array.from(map.values())];
        }),
      ),
    [products, f.enabled],
  );
  const names = Object.fromEntries((category.subCategories || []).map((x) => [x.id, x.name]));
  const filtered = useMemo(
    () => filterProducts(products, filters, sort, s.stock),
    [products, filters, sort, s.stock],
  );
  const size = s.loading.pageSize || 24,
    method = s.loading.method,
    pages = Math.max(1, Math.ceil(filtered.length / size));
  const current = Math.min(page, pages),
    shown = filtered.slice(method === 'pagination' ? (current - 1) * size : 0, current * size);
  useEffect(() => {
    if (method !== 'infinite_scroll' || !sentinel.current || current >= pages) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) set((prev) => ({ ...prev, page: Math.min(pages, prev.page + 1) }));
    });
    io.observe(sentinel.current);
    return () => io.disconnect();
  }, [method, current, pages, loading]);
  const change = (patch) => set({ ...state, page: 1, ...patch });
  const apply = (next) => {
    stage(next);
    change({ filters: next });
    setOpen(false);
  };
  const choose = (k, v) => {
    const next = { ...pending, [k]: v };
    stage(next);
    if (f.apply === 'immediate') change({ filters: next });
  };
  const max = useMemo(() => products.reduce((n, p) => Math.max(n, price(p) || 0), 1), [products]);
  const horizontal = place === 'horizontal';
  const [menu, setMenu] = useState('');
  const menuRef = useRef(null);
  useEffect(() => {
    if (!menu) return;
    const dismiss = (e) => {
      if (e.type === 'keydown' && e.key !== 'Escape') return;
      if (e.type === 'pointerdown' && menuRef.current?.contains(e.target)) return;
      if (e.key === 'Escape') menuRef.current?.querySelector('button')?.focus();
      setMenu('');
      stage(filters);
    };
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('keydown', dismiss);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('keydown', dismiss);
    };
  }, [menu, filters]);
  const panel = (
    <div className={css.fields}>
      {place === 'sidebar' && (
        <div className={css.filterHead}>
          <strong>{tx('Filters', 'الفلاتر')}</strong>
          <button onClick={() => apply({})}>{tx('Clear', 'مسح')}</button>
        </div>
      )}
      {f.enabled.map((k) => {
        if (k !== 'price' && !groups[k]?.length) return null;
        const control =
          k === 'price' ? (
            <label>
              ≤ {pending.price?.[0] || max}
              <input
                aria-label={word(k)}
                type="range"
                min="0"
                max={max}
                value={pending.price?.[0] || max}
                onChange={(e) => choose(k, [e.target.value])}
              />
            </label>
          ) : (
            <Facet
              id={k}
              title={word(k)}
              names={k === 'subcategory' ? names : k === 'category' ? { [category.id]: category.name } : {}}
              ar={ar}
              config={f}
              options={groups[k]}
              selected={pending[k] || []}
              onChange={(v) => choose(k, v)}
            />
          );
        if (!horizontal)
          return (
            <details key={k} open={!f.collapsed}>
              <summary>{word(k)}</summary>
              {control}
            </details>
          );
        return (
          <div className={css.menu} key={k} ref={menu === k ? menuRef : null}>
            <button
              aria-label={word(k)}
              aria-expanded={menu === k}
              onClick={(e) => {
                const trigger = e.currentTarget;
                const bounds = root.current.getBoundingClientRect();
                const rect = trigger.getBoundingClientRect();
                trigger.parentElement.dataset.end = String(
                  ar ? rect.right - bounds.left < 260 : bounds.right - rect.left < 260,
                );
                stage(filters);
                setMenu(menu === k ? '' : k);
              }}
            >
              {word(k)}
              {filters[k]?.length ? ' (' + filters[k].length + ')' : ''}
            </button>
            {menu === k && (
              <div className={css.menuPanel}>
                <strong>{word(k)}</strong>
                {control}
                <button
                  className={css.primary}
                  onClick={() => {
                    apply(pending);
                    setMenu('');
                  }}
                >
                  {tx('Apply', 'تطبيق')}
                </button>
              </div>
            )}
          </div>
        );
      })}
      {!horizontal && f.apply === 'button' && (
        <button className={css.primary} onClick={() => apply(pending)}>
          {tx('Apply filters', 'تطبيق')}
        </button>
      )}
      {place !== 'sidebar' &&
        !!f.enabled.length &&
        (!horizontal || Object.values(filters).some((v) => v.length)) && (
          <button onClick={() => apply({})}>{tx('Clear all', 'مسح الكل')}</button>
        )}
    </div>
  );
  function grid(items, mode = layout) {
    const cols = mode === 'list' ? 1 : s.columns[viewport] || 1;
    return (
      <div
        className={css.grid}
        data-layout={mode}
        data-align={s.align}
        style={{
          '--cols': cols,
          columnGap: mode === 'compact_grid' ? s.gap / 2 : s.gap,
          rowGap: mode === 'compact_grid' ? s.rowGap / 2 : s.rowGap,
          alignItems: s.align,
        }}
      >
        {items.map((p, i) => (
          <div key={p.itemCode || p.id}>{renderCard(p, s.productCardTemplateId, mode, i)}</div>
        ))}
      </div>
    );
  }
  function render(x) {
    const title = x.title || category.name;
    if (x.type === 'category_header')
      return (
        <>
          {s.breadcrumb && (
            <small>
              {device ? tx('Home', 'الرئيسية') : <a href={'/' + locale}>{tx('Home', 'الرئيسية')}</a>} /{' '}
              {title}
            </small>
          )}
          <h1>{title}</h1>
          {x.text}
        </>
      );
    if (x.type === 'main_product_listing') {
      if (loading) return <StorefrontState type="loading" title={tx('Loading products…', 'جاري تحميل المنتجات…')} />;
      if (error) return <StorefrontState type="error" title={tx('Could not load products', 'تعذر تحميل المنتجات')} />;
      return (
        <>
          <div className={css.tools} data-sticky={s.sticky}>
            {popup && !!f.enabled.length && (
              <button data-filter-trigger onClick={() => setOpen(true)}>
                {tx('Filters', 'الفلاتر')}
              </button>
            )}
            {s.count && (
              <strong>
                {filtered.length} {tx('products', 'منتجات')}
              </strong>
            )}
            {horizontal && panel}
            <select
              aria-label={tx('Sort by', 'الترتيب')}
              value={sort}
              onChange={(e) => change({ sort: e.target.value })}
            >
              {s.sorting.enabled.map((k) => (
                <option key={k} value={k}>
                  {word(k)}
                </option>
              ))}
            </select>
            {s.switcher && (
              <button
                onClick={() =>
                  change({
                    layout: layout === 'list' ? (s.layout === 'list' ? 'standard_grid' : s.layout) : 'list',
                  })
                }
              >
                {layout === 'list' ? tx('Grid', 'شبكة') : tx('List', 'قائمة')}
              </button>
            )}
          </div>
          {s.applied && (
            <div className={css.chips}>
              {Object.entries(filters).flatMap(([k, vs]) =>
                vs.map((v) => (
                  <button key={k + v} onClick={() => apply({ ...filters, [k]: vs.filter((a) => a !== v) })}>
                    {word(k)} · {k === 'subcategory' ? names[v] || v : word(v)} ×
                  </button>
                )),
              )}
            </div>
          )}
          <div className={css.body} data-place={f.enabled.length ? place : ''}>
            {!popup && !horizontal && f.enabled.length > 0 && (
              <aside data-sticky={s.stickyFilters}>{panel}</aside>
            )}
            <div>
              {shown.length ? (
                grid(shown)
              ) : (
                <StorefrontState type="empty" title={tx('No matching products', 'لا توجد منتجات مطابقة')}>
                  <button onClick={() => apply({})}>{tx('Reset filters', 'إعادة الضبط')}</button>
                </StorefrontState>
              )}
              <div className={css.pager}>
                {s.showProgress && !!shown.length && (
                  <span>
                    {Math.min(current * size, filtered.length)} / {filtered.length}
                  </span>
                )}
                {method === 'pagination' && pages > 1 && (
                  <>
                    <button disabled={current === 1} onClick={() => set({ ...state, page: current - 1 })}>
                      ‹
                    </button>
                    {current} / {pages}
                    <button disabled={current === pages} onClick={() => set({ ...state, page: current + 1 })}>
                      ›
                    </button>
                  </>
                )}
                {method !== 'pagination' && current < pages && (
                  <button ref={sentinel} onClick={() => set({ ...state, page: current + 1 })}>
                    {tx('Load more', 'عرض المزيد')}
                  </button>
                )}
                {current === pages && continuation}
                {s.backTop && shown.length > 0 && (
                  <button onClick={() => root.current.scrollIntoView({ behavior: 'smooth' })}>
                    ↑ {tx('Top', 'للأعلى')}
                  </button>
                )}
              </div>
            </div>
          </div>
        </>
      );
    }
    if (x.type === 'brand_navigation') {
      const k = 'brand';
      return (
        <div className={css.chips}>
          {groups[k].map(([v]) => (
            <button key={v} onClick={() => apply({ ...filters, [k]: [v] })}>
              {v}
            </button>
          ))}
        </div>
      );
    }
    if (x.type === 'faq')
      return (
        <details>
          <summary>{title}</summary>
          {x.text}
        </details>
      );
    if (['featured_products', 'recently_viewed'].includes(x.type)) {
      const items =
        x.type === 'recently_viewed'
          ? device
            ? products.slice(0, 4)
            : recentIds.map((id) => products.find((p) => String(p.itemCode) === id)).filter(Boolean)
          : products.filter((p) =>
              x.codes
                ? x.codes
                    .split(',')
                    .map((v) => v.trim())
                    .includes(String(p.itemCode))
                : p.isFeatured,
            );
      return items.length ? (
        <>
          <h2>{x.title || word(x.type)}</h2>
          {grid(items.slice(0, 4), 'standard_grid')}
        </>
      ) : null;
    }
    const image = x.image || (x.type === 'category_banner' ? category.image : null);
    const hasCopy = Boolean(x.title?.trim() || x.text?.trim());
    const showShop = x.type !== 'category_banner' && image && /^https?:\/\/|^\/(?!\/)/.test(x.link);
    const content = (
      <>
        {image && <img src={image} alt={title} loading="lazy" />}
        {(hasCopy || showShop) && <div>
          {x.title && <h2>{x.title}</h2>}
          {x.text && <p>{x.text}</p>}
          {showShop && (
            <span className={css.shop}>{tx('Shop collection', 'تسوّق المجموعة')}</span>
          )}
        </div>}
      </>
    );
    return (
      <div
        className={css.content}
        data-image-only={x.type === 'category_banner' && !!image && !hasCopy}
        data-split={
          !!image &&
          hasCopy &&
          ['category_banner', 'promotional_banner', 'image_with_text'].includes(x.type)
        }
      >
        {!device && /^https?:\/\/|^\/(?!\/)/.test(x.link) ? <a href={x.link}>{content}</a> : content}
      </div>
    );
  }
  const overlay = popup && (
    <div
      data-place={place}
      className={device && open ? css.shade : undefined}
      onClick={(e) => {
        if (device && e.target === e.currentTarget) setOpen(false);
      }}
    >
      <dialog
        ref={dialog}
        aria-label={tx('Filters', 'الفلاتر')}
        onClose={() => setOpen(false)}
        className={css.dialog}
      >
        <div className={css.filterHead}>
          <strong>{tx('Filters', 'الفلاتر')}</strong>
          <button onClick={() => setOpen(false)}>{tx('Close', 'إغلاق')} ×</button>
        </div>
        {panel}
      </dialog>
    </div>
  );
  const sections = template.sections
    .filter((x) => x.visible && (x.device === 'all' || x.device === viewport))
    .map((x) => <section key={x.id}>{render(x)}</section>);
  return (
    <div
      ref={root}
      className={device ? css.listing + ' ' + css.frame : css.listing}
      data-device={viewport}
      dir={ar ? 'rtl' : 'ltr'}
      style={{ maxWidth: s.width === 'full' ? 'none' : s.width === 'custom' ? s.maxWidth : 1400 }}
    >
      {device ? (
        <div className={css.scroll} inert={open && popup}>
          {sections}
        </div>
      ) : (
        sections
      )}
      {overlay}
    </div>
  );
}

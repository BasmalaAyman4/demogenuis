'use client';
import { lazy, Suspense, useEffect, useState, useRef, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { Search, X } from 'lucide-react';
import { useSearchCatalog, words, readList, remember } from './useSearchCatalog';
import { price, discount, preset, normalizeDesignContent, resolveListing } from './listingModel.mjs';
import css from './SearchSurface.module.css';
import StorefrontState from './StorefrontState';
const Listing = lazy(() => import('./Listing'));
const arabic = {
  'recent searches': 'آخر عمليات البحث',
  'trending searches': 'الأكثر بحثاً',
  'suggested keywords': 'اقتراحات',
  'popular categories': 'الأقسام',
  'featured brands': 'ماركات مميزة',
  'featured products': 'منتجات مميزة',
  'recently viewed': 'شاهدت مؤخراً',
  keywords: 'اقتراحات',
  products: 'المنتجات',
  categories: 'الأقسام',
  brands: 'الماركات',
  collections: 'المجموعات',
  pages: 'الصفحات',
  'related keywords': 'بحث مشابه',
  'recommended products': 'منتجات مقترحة',
  listing: 'المنتجات',
};
const safe = (url) => /^(https:\/\/|\/(?![\/\\]))[^\s\\]+$/i.test(url);
function useScreen(device) {
  const [screen, set] = useState('desktop');
  useEffect(() => {
    if (device) return;
    const resize = () => set(innerWidth < 768 ? 'mobile' : innerWidth < 1024 ? 'tablet' : 'desktop');
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, [device]);
  return device || screen;
}
export default function SearchSurface({
  t,
  base,
  locale = 'en',
  navbar = {},
  anchor = 'end',
  device,
  preview = false,
  openingHints,
  scenario = '',
  initial = '',
  onSearch,
  onVisit,
  listing,
  renderCard,
}) {
  const screen = useScreen(device),
    layout = t[screen],
    ar = locale === 'ar',
    tx = (en, a) => (ar ? a : en);
  const results = scenario === 'Results' || scenario === 'Correction';
  const [open, setOpen] = useState(Boolean(scenario)),
    [value, setValue] = useState(initial),
    [tab, setTab] = useState('listing');
  const [frame, setFrame] = useState(null);
  useEffect(() => {
    if (preview) setFrame(root.current?.closest('[data-search-frame]'));
  }, [preview, results]);
  const [history, setHistory] = useState([]);
  const root = useRef(null),
    input = useRef(null),
    panel = useRef(null),
    trigger = useRef(null);
  const term = value.trim(),
    active = open || results;
  const simulation = preview && ['Error', 'Loading', 'Empty'].includes(scenario);
  const data = useSearchCatalog({ base, locale, active, term, t, results, preview, simulation });
  const correction = preview && scenario === 'Correction' ? tx('shirt', 'قميص') : data.correction;
  const template = useMemo(() => {
    if (!results) return;
    let l;
    try {
      l = resolveListing(normalizeDesignContent(listing), 'search', '');
    } catch {
      /* No published listing */
    }
    l = l || preset();
    return { ...l, sections: l.sections.filter((x) => x.type === 'main_product_listing') };
  }, [results, listing]);
  const title = tx('Search', 'بحث');
  const mode =
    screen === 'mobile' && navbar.mobileSearch !== 'same' ? 'icon' : navbar.searchStyle || 'icon-label';
  const embedded = ['inline', 'expandable'].includes(layout);
  const close = () => {
    if (results) return;
    setOpen(false);
    if (!embedded) trigger.current?.focus();
  };
  useEffect(() => {
    if (!active) return;
    if (!preview) setHistory(readList('localStorage', 'search.recent'));
    if (results) return;
    if (!preview) input.current?.focus();
    const previous = document.body.style.overflow;
    if (!preview && !embedded) document.body.style.overflow = 'hidden';
    const outside = (e) => {
      if (preview && !frame?.contains(e.target)) return;
      if (t.dismiss && !panel.current?.contains(e.target) && !root.current?.contains(e.target))
        setOpen(false);
    };
    document.addEventListener('pointerdown', outside);
    return () => {
      document.removeEventListener('pointerdown', outside);
      if (!preview && !embedded) document.body.style.overflow = previous;
    };
  }, [active, preview, results, t.dismiss, layout, frame, embedded]);
  function submit(q) {
    if (q.length < t.minimum) {
      input.current?.focus();
      return;
    }
    if (!preview) remember(q);
    setValue(q);
    setTab('listing');
    onSearch?.(q);
    if (!results) {
      close();
      setValue('');
    }
  }
  function visit(path, product) {
    if (!preview || onVisit) {
      close();
      onVisit?.(path, product);
    }
  }
  const match = (s) => String(s).toLowerCase().includes(term.toLowerCase());
  function mark(s) {
    const i = s.toLowerCase().indexOf(term.toLowerCase());
    if (!term || i < 0 || t.highlight === 'none') return s;
    return (
      <>
        {s.slice(0, i)}
        <strong className={css[t.highlight]}>{s.slice(i, i + term.length)}</strong>
        {s.slice(i + term.length)}
      </>
    );
  }
  const style = {
    '--tone': t.inherit ? 'var(--site-primary,var(--accent,#215546))' : t.accent,
    '--paper': t.inherit ? 'var(--site-bg,white)' : t.background,
    '--ink': t.inherit ? 'var(--site-text,#23272b)' : t.text,
    '--space': t.spacing + 'px',
    '--round': t.radius + 'px',
    '--width': t.width + 'px',
    textAlign: t.align === 'center' ? 'start' : t.align,
  };
  const busy = scenario === 'Loading' || data.loading,
    failed = scenario === 'Error' || data.error;
  const typed = term.length >= t.minimum;
  const items = data.items || [],
    empty = scenario === 'Empty' || (typed && !busy && !failed && !items.length);
  const group = results ? 'Results' : typed ? 'Typing' : 'Before';
  const name = (p) => String((ar ? p.itemNameA : p.itemNameE) || p.itemName || p.itemNameA || p.itemCode);
  const heading = (k) => (ar ? arabic[k] : k[0].toUpperCase() + k.slice(1));
  const category = (data.categories || [])
    .filter((c) => !typed || empty || match(c.typeName))
    .slice(0, t.limit);
  const money = (n) =>
    Number(n).toLocaleString(ar ? 'ar-EG' : 'en-EG', { style: 'currency', currency: 'EGP' });
  function product(p) {
    const off = Math.round(100 * discount(p));
    return (
      <button
        key={p.itemCode}
        type="button"
        className={css.product}
        data-card={t.card}
        onClick={() => visit('/product/' + encodeURIComponent(p.itemCode), p)}
      >
        {t.image && p.mainPic && <img src={p.mainPic} alt="" />}
        <span>
          {mark(name(p))}
          {t.price && (
            <b>
              {money(price(p))} {off > 0 && <del>{money(p.originalPrice || p.price)}</del>}
            </b>
          )}
          {off > 0 && t.discount && <small dir="ltr">-{off}%</small>}
          {t.stock && p.quantity != null && (
            <small>{p.quantity > 0 ? tx('In stock', 'متوفر') : tx('Sold out', 'نفد')}</small>
          )}
        </span>
      </button>
    );
  }
  function block(k) {
    if (k === 'listing')
      return (
        !empty &&
        typed && (
          <Suspense fallback={<p>{tx('Loading products…', 'جاري تحميل المنتجات…')}</p>}>
            <Listing
              key={term}
              template={template}
              products={items}
              category={{ name: term }}
              locale={locale}
              device={device}
              renderCard={renderCard}
              continuation={
                data.more && (
                  <button disabled={data.pending} className={css.primary} onClick={data.loadMore}>
                    {tx('Load more', 'عرض المزيد')} ({items.length}/{data.total})
                  </button>
                )
              }
            />
          </Suspense>
        )
      );
    if (k === 'heading')
      return (
        typed && (
          <h2>
            {tx('Results for', 'نتائج البحث عن')} “{term}” · {empty ? 0 : data.total}
          </h2>
        )
      );
    if (k === 'view all')
      return (
        !empty && (
          <button className={css.primary} onClick={() => submit(term)}>
            {tx('View all results', 'عرض كل النتائج')} ({data.total})
          </button>
        )
      );
    if (k === 'banner')
      return (
        safe(t.banner) && (
          <button disabled={!safe(t.link)} onClick={() => visit(t.link)}>
            <img className={css.banner} src={t.banner} alt={tx('Promotion', 'عرض')} />
          </button>
        )
      );
    if (k === 'custom text') return t.custom;
    if (k === 'correction')
      return (
        correction && (
          <button onClick={() => submit(correction)}>
            {tx('Did you mean', 'هل تقصد')} {correction}?
          </button>
        )
      );
    if (['products', 'recently viewed', 'featured products', 'recommended products'].includes(k)) {
      const list = k === 'products' ? items : k === 'recently viewed' ? data.recent : data.products;
      return (
        list?.length > 0 && (
          <div className={css.products}>{list.slice(0, Number(t.productLimit)).map(product)}</div>
        )
      );
    }
    if (k.endsWith('categories'))
      return (
        category.length > 0 && (
          <div className={css.links}>
            {category.map((c) => (
              <button key={c.typeId} onClick={() => visit('/category/' + encodeURIComponent(c.typeId))}>
                {mark(String(c.typeName))}
              </button>
            ))}
          </div>
        )
      );
    const recent = k === 'recent searches';
    let list = recent
      ? history
      : k === 'keywords'
        ? [...words(t.suggestions), ...items.map(name)]
        : words(
            t[
              {
                'trending searches': 'trending',
                'suggested keywords': 'suggestions',
                'related keywords': 'suggestions',
                'featured brands': 'brands',
              }[k] || k
            ] || '',
          );
    list = [...new Set(list)]
      .filter((x) => !typed || empty || k === 'related keywords' || match(x))
      .slice(0, t.limit);
    return (
      list.length > 0 && (
        <div className={css.links} data-style={recent ? t.history : 'chips'}>
          {list.map((x) => {
            const [label, path] = String(x).split('|');
            if (k === 'pages' && !safe(path)) return null;
            return (
              <button key={x} onClick={() => (safe(path) ? visit(path) : submit(label))}>
                {mark(label)}
              </button>
            );
          })}
          {recent && (
            <button
              onClick={() => {
                setHistory([]);
                try {
                  localStorage.removeItem('search.recent');
                } catch {
                  /* blocked storage */
                }
              }}
            >
              {tx('Clear history', 'مسح السجل')}
            </button>
          )}
        </div>
      )
    );
  }
  const blocks = empty
    ? [
        ...t.Results.filter((r) => r.type === 'correction' && results),
        ...t.Before.filter((r) =>
          [
            'suggested keywords',
            'popular categories',
            'featured brands',
            'featured products',
            'recently viewed',
          ].includes(r.type),
        ),
      ]
    : t[typed ? group : 'Before'];
  const rows =
    active && !busy && !failed
      ? blocks
          .filter((r) => r.visible)
          .map((r) => {
            const node = block(r.type);
            const hint = preview && !typed && openingHints?.[r.type];
            return { ...r, node: node || (hint && <small className={css.hint}>{hint}</small>) };
          })
          .filter((r) => r.node)
      : [];
  const tabs =
    results && t.results === 'tabbed'
      ? rows.filter((r) => ['listing', 'categories', 'brands', 'collections', 'pages'].includes(r.type))
      : [];
  const visibleTab = tabs.some((r) => r.type === tab) ? tab : tabs[0]?.type;
  const content = (
    <div className={css.body} aria-live="polite">
      {failed ? (
        <StorefrontState type="error" title={tx('Search failed', 'تعذّر البحث')} retry={data.retry} />
      ) : busy ? (
        <StorefrontState type="loading" title={tx('Searching…', 'جاري البحث…')} />
      ) : (
        <>
          {empty && (
            <StorefrontState type="empty" title={ar ? t.emptyAr : t.empty}
              image={safe(t.emptyImage) ? t.emptyImage : undefined}>
              <button
                onClick={() => {
                  setValue('');
                  input.current?.focus();
                }}
              >
                {tx('Try another search', 'بحث جديد')}
              </button>{' '}
              · <button onClick={() => visit('/')}>{tx('Continue shopping', 'متابعة التسوق')}</button>
            </StorefrontState>
          )}
          {tabs.length > 1 && (
            <div className={css.links}>
              {tabs.map((r) => (
                <button key={r.type} aria-pressed={r.type === visibleTab} onClick={() => setTab(r.type)}>
                  {heading(r.type)}
                </button>
              ))}
            </div>
          )}
          <div className={css.groups} data-look={results ? t.results : t.presentation}>
            {rows
              .filter((r) => !tabs.includes(r) || visibleTab === r.type)
              .map(({ type, node }) => (
                <section key={type} data-kind={type}>
                  {arabic[type] && type !== 'listing' && <h4>{heading(type)}</h4>}
                  {node}
                </section>
              ))}
          </div>
          {!rows.length && !empty && (
            <p>
              {typed
                ? tx('Press Enter to see results', 'اضغط لإظهار النتائج')
                : tx('Type at least ' + t.minimum + ' characters', 'اكتب على الأقل ' + t.minimum + ' حروف')}
            </p>
          )}
        </>
      )}
    </div>
  );
  const form = (
    <form
      className={css.form}
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        submit(term);
      }}
    >
      {t.icon && <Search size={19} />}
      <input
        ref={input}
        minLength={t.minimum}
        onFocus={() => {
          if (layout === 'inline') setOpen(true);
        }}
        onClick={() => {
          if (layout === 'inline') setOpen(true);
        }}
        value={value}
        maxLength={200}
        aria-label={title}
        placeholder={ar ? t.placeholderAr : t.placeholder}
        onChange={(e) => {
          setValue(e.target.value);
          if (!results) setOpen(true);
        }}
      />
      {value && (
        <button
          type="button"
          className={css.clear}
          onClick={() => {
            setValue('');
            input.current.focus();
          }}
        >
          {tx('Clear', 'مسح')}
        </button>
      )}
      {t.button !== 'hidden' && (
        <button className={css.primary} aria-label={title}>
          {t.button !== 'text' && <Search size={17} />}
          {t.button !== 'icon' && title}
        </button>
      )}
      {!results && open && (
        <button className={css.close} type="button" aria-label={tx('Close', 'إغلاق')} onClick={close}>
          <X size={16} />
        </button>
      )}
    </form>
  );
  function keys(e) {
    if (e.key === 'Escape' && !results) {
      e.stopPropagation();
      close();
    }
    if (e.key === 'Tab' && !results && !embedded) {
      const focusable = Array.from(
        panel.current.querySelectorAll('input,button:not(:disabled),a[href],select'),
      );
      const first = focusable[0],
        last = focusable.at(-1);
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    }
    if (!['ArrowDown', 'ArrowUp'].includes(e.key)) return;
    const nodes = [input.current, ...e.currentTarget.querySelectorAll('section button:not(:disabled)')];
    e.preventDefault();
    nodes[
      (nodes.indexOf(document.activeElement) + (e.key === 'ArrowDown' ? 1 : nodes.length - 1)) % nodes.length
    ]?.focus();
  }
  const attrs = { dir: ar ? 'rtl' : 'ltr', style, onKeyDown: keys };

  if (results)
    return (
      <div {...attrs} className={css.results}>
        {form}
        {content}
      </div>
    );
  const target = preview ? frame : typeof document !== 'undefined' ? document.body : null;
  const box = (
    <div
      {...attrs}
      className={css.layer}
      data-preview={preview}
      data-layout={layout}
      data-align={t.align}
      data-anchor={anchor}
      onPointerDown={(e) => {
        if (e.target === e.currentTarget && t.dismiss) close();
      }}
    >
      <div
        className={css.panel}
        role={open ? 'dialog' : undefined}
        aria-label={title}
        aria-modal={!embedded && !preview}
        data-motion={t.animation}
        ref={panel}
      >
        {form}
        {open && content}
      </div>
    </div>
  );
  return (
    <div className={css.root} ref={root} dir={attrs.dir} style={style}>
      {layout === 'inline' ? (
        box
      ) : (
        <>
          <button
            className={css.trigger}
            data-field={mode === 'input'}
            ref={trigger}
            aria-label={title}
            aria-expanded={open}
            style={layout === 'expandable' && open && !preview ? { visibility: 'hidden' } : undefined}
            onClick={() => setOpen(true)}
          >
            <Search size={19} />
            {mode === 'input' ? (ar ? t.placeholderAr : t.placeholder) : mode === 'icon-label' ? title : null}
          </button>
          {layout === 'expandable' && open && box}
        </>
      )}
      {!embedded && open && target && createPortal(box, target)}
    </div>
  );
}

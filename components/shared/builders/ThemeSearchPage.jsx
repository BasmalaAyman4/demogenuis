'use client';
import { Search } from 'lucide-react';
import { words } from './useSearchCatalog';
import StorefrontState from './StorefrontState';
import css from './ThemeSearchPage.module.css';

export default function ThemeSearchPage({ design, locale, query, onChange, onSubmit, data, renderCard, device = undefined }) {
  const ar = locale === 'ar';
  const text = (en, arabic) => ar ? arabic : en;
  const searching = query.trim().length >= (design.minimum ?? 2);
  const trending = words(design.trending || '');
  const keywords = (trending.length ? trending : (data.categories || []).map(category => category.typeName).filter(Boolean))
    .slice(0, design.limit || 5);
  return (
    <section className={css.page} dir={ar ? 'rtl' : 'ltr'} data-device={device}
      style={{ '--search-radius': (design.radius ?? 4) + 'px' }}>
      <h1>{text('Search', 'البحث')}</h1>
      <form className={css.form} role="search" onSubmit={event => { event.preventDefault(); onSubmit(query.trim()); }}>
        {design.icon !== false && <Search size={18} aria-hidden="true" />}
        <input type="search" value={query} onChange={event => onChange(event.target.value)}
          aria-label={text('Search products', 'بحث المنتجات')} maxLength={200}
          placeholder={ar ? design.placeholderAr : design.placeholder} />
        {query && <button type="button" onClick={() => { onChange(''); onSubmit(''); }}>{text('Clear', 'مسح')}</button>}
      </form>
      {keywords.length > 0 && <div className={css.trending}>
        <strong>{text('Trending:', 'الأكثر بحثاً:')}</strong>
        {keywords.map(keyword => <button key={keyword} type="button" onClick={() => { onChange(keyword); onSubmit(keyword); }}>{keyword}</button>)}
      </div>}
      {data.loading ? <StorefrontState type="loading" title={text('Searching…', 'جاري البحث…')} />
        : data.error ? <StorefrontState type="error" title={text('Search failed', 'تعذّر البحث')} retry={data.retry} />
        : !data.items?.length ? <StorefrontState type="empty" title={ar ? design.emptyAr : design.empty} />
        : <section>
          <h2>{searching ? text('Search results', 'نتائج البحث') + ' (' + data.total + ')' : text('Popular products', 'منتجات شائعة')}</h2>
          <div className={css.grid}>{data.items.map(product => <div key={product.itemCode}>{renderCard(product)}</div>)}</div>
          {data.more && <button className={css.more} disabled={data.pending} onClick={data.loadMore}>{text('Load more', 'عرض المزيد')}</button>}
        </section>}
    </section>
  );
}

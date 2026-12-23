export const pageKey = 'productListing';
export const layouts = ['standard_grid', 'compact_grid', 'list', 'masonry'];
export const placements = ['sidebar', 'horizontal', 'drawer', 'bottom_sheet', 'full_screen'];
export const sorts = [
  'recommended',
  'best_selling',
  'newest',
  'price_low',
  'price_high',
  'highest_rated',
  'biggest_discount',
  'name_az',
  'name_za',
  'manual',
];
export const facets = [
  'category',
  'subcategory',
  'brand',
  'price',
  'color',
  'size',
  'availability',
  'discount',
  'rating',
  'collection',
  'labels',
  'attributes',
];
export const parts = [
  'category_banner',
  'category_header',
  'brand_navigation',
  'main_product_listing',
  'featured_products',
  'promotional_banner',
  'image_with_text',
  'recently_viewed',
  'faq',
  'rich_content',
  'custom_section',
];
export const presets = [
  ['Classic Store', 0, 0, 4, 0],
  ['Modern Store', 0, 1, 4, 1],
  ['Luxury Collection', 0, 2, 3, 1],
  ['Beauty Store', 0, 3, 3, 1],
  ['Fashion Store', 3, 2, 4, 2],
  ['Electronics Store', 0, 0, 3, 0],
  ['Offers & Deals', 0, 1, 4, 1],
  ['Brand Showcase', 0, 1, 3, 1],
  ['Compact Catalog', 1, 0, 6, 0],
  ['New Arrivals', 3, 1, 4, 2],
  ['Campaign Collection', 0, 2, 3, 1],
  ['Detailed Catalog', 2, 0, 1, 0],
];
export const methods = ['pagination', 'load_more', 'infinite_scroll'];
export const defaults = {
  layout: 'standard_grid',
  columns: { desktop: 4, tablet: 3, mobile: 2 },
  width: 'boxed',
  maxWidth: 1400,
  gap: 16,
  rowGap: 24,
  align: 'stretch',
  productCardTemplateId: '',
  filters: {
    desktopLayout: 'sidebar',
    mobileLayout: 'bottom_sheet',
    enabled: ['subcategory', 'price', 'color', 'size', 'availability'],
    apply: 'immediate',
    counts: true,
    search: true,
    limit: 6,
    single: false,
    collapsed: false,
    style: 'checkbox',
  },
  sorting: { default: 'recommended', enabled: sorts },
  loading: { method: 'pagination', pageSize: 24 },
  stock: 'show',
  sticky: false,
  stickyFilters: false,
  showProgress: true,
  backTop: true,
  switcher: true,
  breadcrumb: true,
  count: true,
  applied: true,
  remember: true,
};
export function createSection(type) {
  return {
    id: crypto.randomUUID(),
    type,
    visible: true,
    device: 'all',
    title: '',
    text: '',
    image: '',
    link: '',
    settings: type === 'main_product_listing' ? structuredClone(defaults) : {},
  };
}
export function preset(i = 0) {
  const [name, l, f, n, m] = presets[i],
    main = createSection('main_product_listing'),
    s = main.settings;
  s.layout = layouts[l];
  s.columns.desktop = n;
  s.filters.desktopLayout = placements[f];
  s.loading.method = methods[m];
  if (i === 8) s.gap = s.rowGap = 8;
  if (i === 6) s.sorting.default = 'biggest_discount';
  if (i === 9) s.sorting.default = 'newest';
  if ([3, 5].includes(i)) s.filters.enabled.push('brand', 'attributes');
  const sections = [createSection('category_header'), main];
  if ([2, 7, 10].includes(i)) sections.unshift(createSection('category_banner'));
  if (i === 7) sections.splice(-1, 0, createSection('brand_navigation'));
  return {
    id: crypto.randomUUID(),
    name,
    visible: true,
    type: 'product_listing',
    templateCode: 'LT-' + String(i + 1).padStart(2, '0'),
    sections,
  };
}
export function initialDesign() {
  const t = preset();
  return { schemaVersion: 1, page: pageKey, sections: [t], defaultId: t.id, assignments: {} };
}
export function validate(d) {
  if (d?.page !== pageKey || d.schemaVersion !== 1 || !Array.isArray(d.sections) || !d.assignments)
    return 'Invalid listing library';
  const ids = new Set();
  const seen = new Set();
  for (const t of d.sections) {
    if (
      !t?.id ||
      seen.has(t.id) ||
      t.type !== 'product_listing' ||
      !t.name?.trim() ||
      !Array.isArray(t.sections)
    )
      return 'Invalid listing template';
    seen.add(t.id);
    if (!t.archived) ids.add(t.id);
    if (
      new Set(t.sections.map((x) => x?.id)).size !== t.sections.length ||
      t.sections.some(
        (x) =>
          !x ||
          typeof x.title !== 'string' ||
          typeof x.text !== 'string' ||
          typeof x.image !== 'string' ||
          typeof x.link !== 'string' ||
          (x.codes != null && typeof x.codes !== 'string'),
      )
    )
      return 'Invalid section content';
    const main = t.sections.filter((x) => x?.type === 'main_product_listing');
    if (
      main.length !== 1 ||
      !main[0].visible ||
      main[0].device !== 'all' ||
      t.sections.some((x) => !x?.id || !parts.includes(x.type))
    )
      return 'Keep one visible product listing';
    const s = main[0].settings;
    if (
      !layouts.includes(s?.layout) ||
      !Number.isInteger(s.filters?.limit) ||
      s.filters.limit < 1 ||
      s.filters.limit > 50 ||
      !Number.isFinite(s.gap) ||
      !Number.isFinite(s.rowGap) ||
      (s.width === 'custom' && (!Number.isFinite(s.maxWidth) || s.maxWidth < 320)) ||
      !methods.includes(s.loading?.method) ||
      !Number.isInteger(s.loading.pageSize) ||
      s.loading.pageSize < 1 ||
      s.loading.pageSize > 100 ||
      !['desktop', 'tablet', 'mobile'].every(
        (k) => Number.isInteger(s.columns?.[k]) && s.columns[k] >= 1 && s.columns[k] <= 8,
      ) ||
      !placements.includes(s.filters?.desktopLayout) ||
      !placements.includes(s.filters.mobileLayout) ||
      !Array.isArray(s.filters.enabled) ||
      !s.filters.enabled.every((k) => facets.includes(k)) ||
      !Array.isArray(s.sorting?.enabled) ||
      !s.sorting.enabled.includes(s.sorting.default) ||
      !s.sorting.enabled.every((k) => sorts.includes(k))
    )
      return 'Check layout, filters, sort order and page size';
  }
  if (!ids.has(d.defaultId) || Object.values(d.assignments).some((id) => !ids.has(id)))
    return 'Choose an active default and remove invalid assignments';
  return '';
}
export function normalizeDesignContent(raw) {
  const d = typeof raw === 'string' ? JSON.parse(raw) : structuredClone(raw);
  // Older templates included an extra navigation row above the filters.
  if (Array.isArray(d?.sections)) {
    for (const template of d.sections) {
      if (Array.isArray(template?.sections)) {
        for (const section of template.sections) {
          if (
            section?.type === 'main_product_listing' &&
            ['editorial', 'hybrid'].includes(section.settings?.layout)
          ) {
            section.settings.layout = 'standard_grid';
          }
        }
        template.sections = template.sections.filter((section) => section?.type !== 'subcategories');
      }
    }
  }
  const error = validate(d);
  if (error) throw Error(error);
  return d;
}
export function resolveListing(d, type, id) {
  const key = d.assignments[type + ':' + id] || d.assignments[type] || d.defaultId;
  return d.sections.find((t) => t.id === key && !t.archived);
}
export const price = (p) => Number(p.dealPrice > 0 ? p.dealPrice : p.price);
export const discount = (p) => Math.max(0, 1 - price(p) / (p.originalPrice || p.price || 1));
export const label = (k) => k.replaceAll('_', ' ').replace(/^./, (c) => c.toUpperCase());
export function values(p, key) {
  const colors = p.colors || [];
  const list = {
    color: () => colors.map((c) => c.colorName),
    size: () => colors.flatMap((c) => (c.sizesCode || []).map((v) => v.name)),
    category: () => [p.categoryName ?? p.categoryCode],
    subcategory: () => [p.subCategoryCode],
    brand: () => [p.brandName],
    availability: () => (p.quantity == null ? [] : [p.quantity > 0 ? 'In stock' : 'Sold out']),
    discount: () => (discount(p) > 0 ? ['On sale'] : []),
    rating: () => (p.productRate ? [Math.floor(p.productRate) + ' ★'] : []),
    collection: () => [p.collectionName],
    labels: () => [p.label, p.isNew && 'New', p.bestSeller && 'Best seller', discount(p) > 0 && 'Sale'],
    attributes: () => Object.entries(p.attributes || {}).map(([k, v]) => k + ' · ' + v),
  };
  return [...new Set((list[key]?.() || []).filter(Boolean).map(String))];
}
export function filterProducts(products, filters, sort, stock) {
  const result = products.filter((p) => {
    if (stock === 'hide' && p.quantity === 0) return false;
    if (
      filters.color?.length &&
      filters.size?.length &&
      !p.colors?.some(
        (c) =>
          filters.color.includes(c.colorName) &&
          c.sizesCode?.some((v) => filters.size.includes(v.name) && v.quantity !== 0),
      )
    )
      return false;
    return Object.entries(filters).every(
      ([k, f]) =>
        !f.length || (k === 'price' ? price(p) <= Number(f[0]) : values(p, k).some((v) => f.includes(v))),
    );
  });
  const cmp = {
    price_low: (a, b) => price(a) - price(b),
    price_high: (a, b) => price(b) - price(a),
    highest_rated: (a, b) => b.productRate - a.productRate,
    biggest_discount: (a, b) => discount(b) - discount(a),
    best_selling: (a, b) => b.itemPayedCount - a.itemPayedCount,
    newest: (a, b) => Date.parse(b.createdDate) - Date.parse(a.createdDate),
    name_az: (a, b) => a.itemName.localeCompare(b.itemName),
    name_za: (a, b) => b.itemName.localeCompare(a.itemName),
    manual: (a, b) => a.sortOrder - b.sortOrder,
  };
  return result.sort(
    (a, b) =>
      (stock === 'last' && Number(a.quantity === 0) - Number(b.quantity === 0)) || cmp[sort]?.(a, b) || 0,
  );
}

export function applyCategoryBanner(template, banners, categoryId, locale) {
  if (!template) return template;
  const id = String(categoryId);
  const banner = Array.isArray(banners) && banners
    .filter(row => row.isActive !== false && String(row.sectionKey) === id &&
      String(row.targetType).toLowerCase() === 'category' && String(row.targetId) === id &&
      /^https?:\/\//i.test(row.picLink || ''))
    .sort((a,b) => (a.sortOrder || 1) - (b.sortOrder || 1) || (a.slideOrder || 1) - (b.slideOrder || 1))[0];
  return {
    ...template,
    sections: template.sections.map(section => {
      if (section.type !== 'category_banner' || section.bannerSource !== 'category') return section;
      return banner ? { ...section, image: banner.picLink, title: banner.title || '',
        text: banner.description || '', link: '/'+locale+'/category/'+encodeURIComponent(id) }
        : { ...section, visible: false };
    }),
  };
}

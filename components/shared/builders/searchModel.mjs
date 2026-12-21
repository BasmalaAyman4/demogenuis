export const pageKey = 'search';
export const layouts = ['inline', 'expandable', 'top overlay', 'modal', 'drawer', 'full screen'];
export const presets = [
  'Classic',
  'Minimal',
  'Modern',
  'Luxury',
  'Drawer',
  'Visual',
  'Advanced',
  'Mobile first',
];
export const groups = {
  Before: [
    'recent searches',
    'trending searches',
    'suggested keywords',
    'popular categories',
    'featured brands',
    'featured products',
    'recently viewed',
    'banner',
  ],
  Typing: ['keywords', 'products', 'categories', 'brands', 'collections', 'pages', 'view all'],
  Results: [
    'heading',
    'correction',
    'related keywords',
    'categories',
    'brands',
    'collections',
    'listing',
    'pages',
    'banner',
    'recommended products',
    'recently viewed',
    'custom text',
  ],
};
export const ranges = {
  minimum: [1, 4],
  delay: [150, 500],
  limit: [1, 12],
  width: [260, 1200],
  radius: [0, 40],
  spacing: [6, 32],
};
export function createSection(i = 2) {
  if (!Number.isInteger(i) || !presets[i]) i = 2;
  const desktop = layouts[[0, 1, 2, 3, 4, 2, 2, 5][i]];
  return {
    id: crypto.randomUUID(),
    visible: true,
    name: presets[i],
    desktop,
    tablet: desktop,
    mobile: 'full screen',
    presentation: ['simple', 'simple', 'split', 'grid', 'grouped', 'grid', 'split', 'grouped'][i],
    placeholder: 'Search products…',
    placeholderAr: 'ابحث عن المنتجات…',
    button: 'icon',
    icon: true,
    width: i === 3 ? 920 : 820,
    radius: 14,
    spacing: 16,
    align: 'center',
    inherit: true,
    accent: '#215546',
    background: '#ffffff',
    text: '#202824',
    animation: 'fade',
    dismiss: true,
    minimum: 2,
    delay: 300,
    limit: 5,
    productLimit: '4',
    card: i === 3 || i === 5 ? 'fashion' : 'simple',
    image: true,
    price: true,
    discount: true,
    stock: false,
    highlight: 'bold',
    history: 'chips',
    loading: 'skeleton',
    results: i === 6 ? 'tabbed' : i === 2 ? 'modern' : 'classic',
    empty: 'No products found',
    emptyAr: 'لم نجد منتجات',
    emptyImage: '',
    custom: '',
    banner: '',
    link: '',
    trending: '',
    suggestions: '',
    brands: '',
    collections: '',
    pages: '',
    featured: '',
    ...Object.fromEntries(
      Object.entries(groups).map(([key, list]) => [
        key,
        list.map((type) => ({ type, visible: !['banner', 'custom text'].includes(type) })),
      ]),
    ),
  };
}
export function initialDesign() {
  const t = createSection();
  return { schemaVersion: 1, page: pageKey, defaultId: t.id, sections: [t] };
}
export function normalizeDesignContent(raw) {
  const d = typeof raw === 'string' ? JSON.parse(raw) : raw;
  if (d?.page !== pageKey || !Array.isArray(d.sections) || !d.sections.length)
    throw Error('Choose a Search Builder file');
  const sections = d.sections.map((t) => {
    const base = createSection();
    if (!t?.id || typeof t.id !== 'string') throw Error('Missing search design ID');
    for (const [key, value] of Object.entries(base))
      if (typeof t[key] === typeof value && !Array.isArray(value)) base[key] = t[key];
    for (const [key, list] of Object.entries(groups)) {
      const rows = Array.isArray(t[key]) ? t[key] : [];
      base[key] = [...new Set([...rows.map((r) => r.type), ...list])]
        .filter((type) => list.includes(type))
        .map((type) => ({
          type,
          visible: type === 'listing' || rows.find((r) => r.type === type)?.visible === true,
        }));
    }
    return base;
  });
  const design = { page: pageKey, schemaVersion: 1, sections, defaultId: d.defaultId };
  const error = validate(design);
  if (error) throw Error(error);
  return design;
}
export function validate(d) {
  if (!d.sections.some((t) => t.visible && t.id === d.defaultId)) return 'Choose a default search design';
  if (new Set(d.sections.map((t) => t.id)).size !== d.sections.length) return 'Duplicate design ID';
  for (const t of d.sections) {
    if (!['3', '4', '6', '8', '12'].includes(t.productLimit)) return 'Choose a product limit';
    if (!t.name.trim()) return 'Enter a design name';
    if (![t.desktop, t.tablet, t.mobile].every((x) => layouts.includes(x))) return 'Choose a search layout';
    for (const [key, [min, max]] of Object.entries(ranges))
      if (!Number.isInteger(t[key]) || t[key] < min || t[key] > max)
        return key + ' must be between ' + min + ' and ' + max;
  }
  return '';
}
export function publishedSearch(raw) {
  const p = raw?.data ?? raw;
  try {
    return p && p.isPublished !== false ? normalizeDesignContent(p.content) : null;
  } catch {
    return null;
  }
}
export function resolveSearch(d, id) {
  return (
    d?.sections.find((t) => t.visible && t.id === id) ||
    d?.sections.find((t) => t.visible && t.id === d.defaultId)
  );
}

export function searchDestination(target, query, design = '') {
  const [path, hash] = target.split('#');
  const [base, params] = path.split('?');
  const search = new URLSearchParams(params);
  search.set('q', query);
  if (design) search.set('design', design);
  return base + '?' + search + (hash ? '#' + hash : '');
}

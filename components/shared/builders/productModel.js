import { galleryControls, galleryRanges, migrateGallerySettings } from './galleryModel.js';
import { variantControls } from './variantModel.js';
import { migratePurchaseSettings, purchaseControls } from './purchaseModel.js';
import { availabilityControls, availabilityRanges } from './availabilityModel.js';

const pageKey = 'product';
const storageKey = 'product-builder:v1';
export const productControlRanges = { ...galleryRanges, ...availabilityRanges };

export const productSections = {
  gallery: { label: 'Media gallery', controls: galleryControls },
  identity: { label: 'Product heading', controls: { showCategory: true, showSku: true } },
  rating: { label: 'Rating', controls: { showCount: true } },
  price: { label: 'Price', controls: { showOriginalPrice: true, showDiscount: true } },
  variants: { label: 'Color and size', controls: variantControls },
  stock: { label: 'Availability', controls: availabilityControls },
  quantity: { label: 'Quantity', controls: {} },
  purchase: { label: 'Purchase actions', controls: purchaseControls },
  description: { label: 'Product details', controls: { layout: ['expanded', 'accordion'], title: 'Product details' } },
};

export const pageControls = {
  layout: ['gallery-left', 'gallery-right', 'stacked'],
  width: ['standard', 'wide'],
  spacing: ['comfortable', 'compact'],
  background: '#ffffff',
  textColor: '#24242b',
  accentColor: '#55367c',
};

function defaults(controls) {
  return Object.fromEntries(Object.entries(controls).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value]));
}

function normalizeSettings(controls, raw) {
  const settings = defaults(controls);
  for (const [key, control] of Object.entries(controls)) {
    const value = raw?.[key];
    if (Array.isArray(control)) {
      if (control.includes(value)) settings[key] = value;
    } else if (typeof control === 'number') {
      const [min, max] = productControlRanges[key] ?? [0, 100];
      if (Number.isInteger(value)) settings[key] = Math.max(min, Math.min(max, value));
    } else if (typeof control === 'boolean') {
      if (typeof value === 'boolean') settings[key] = value;
    } else if (control.startsWith('#')) {
      if (typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value)) settings[key] = value;
    } else if (typeof value === 'string') {
      settings[key] = value.slice(0, 100);
    }
  }
  return settings;
}

function createSection(type) {
  return { id: crypto.randomUUID(), type, visible: true, settings: defaults(productSections[type].controls), blocks: [] };
}

function initialDesign() {
  return { page: pageKey, schemaVersion: 1, settings: defaults(pageControls), sections: Object.keys(productSections).map(createSection) };
}

function normalizeDesignContent(raw) {
  const design = typeof raw === 'string' ? JSON.parse(raw) : raw;
  if (!design || design.page !== pageKey || design.schemaVersion !== 1 || !Array.isArray(design.sections)) {
    throw new Error('The server returned an unsupported Product Builder design.');
  }
  const ids = new Set();
  const types = new Set();
  const sections = design.sections.map(section => {
    const { id, type } = section ?? {};
    if (typeof id !== 'string' || !id || ids.has(id) || types.has(type) || !Object.hasOwn(productSections, type)) {
      throw new Error('The Product Builder layout contains an invalid or duplicated section.');
    }
    ids.add(id);
    types.add(type);
    let settings = section.settings;
    if (type === 'gallery') settings = migrateGallerySettings(settings);
    if (type === 'purchase') settings = migratePurchaseSettings(settings);
    return { ...section, visible: section.visible !== false, blocks: [], settings: normalizeSettings(productSections[type].controls, settings) };
  });
  return { ...design, settings: normalizeSettings(pageControls, design.settings), sections };
}

function loadDemo(storage) {
  try {
    const raw = storage.getItem(storageKey);
    if (raw) {
      const { draft, published } = JSON.parse(raw);
      return { draft: normalizeDesignContent(draft), published: published ? normalizeDesignContent(published) : null };
    }
  } catch {
    return { draft: initialDesign(), published: null, notice: 'The cached product layout could not be read.' };
  }
  return { draft: initialDesign(), published: null };
}

function saveDemo(storage, draft, published) {
  storage.setItem(storageKey, JSON.stringify({ draft, published }));
}

export const productModel = { pageKey, createSection, initialDesign, normalizeDesignContent, loadDemo, saveDemo };


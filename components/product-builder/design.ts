import { productModel, productSections, pageControls } from './productModel.js';

type Settings<T> = { [K in keyof T]: T[K] extends unknown[] ? string : T[K] };
type Sections = typeof productSections;
export type Section = {
  [K in keyof Sections]: {
    id: string;
    type: K;
    visible: boolean;
    settings: Settings<Sections[K]['controls']>;
  }
}[keyof Sections];
export type ProductDesign = { settings: Settings<typeof pageControls>; sections: Section[] };

function record(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

export function parseProductDesign(raw: unknown): ProductDesign | null {
  try {
    const source = typeof raw === 'string' ? JSON.parse(raw) : raw;
    if (!Array.isArray(source?.sections) || source.sections.some((section: unknown) =>
      !record(section) || (section.visible != null && typeof section.visible !== 'boolean') ||
      (section.blocks != null && (!Array.isArray(section.blocks) || section.blocks.length > 0))
    )) return null;
    const design: ProductDesign = productModel.normalizeDesignContent(source);
    if (!design.sections.some(section => section.visible)) return null;
    // Only pass normalized fields through the server/client boundary.
    return {
      settings: design.settings,
      sections: design.sections.map(({ id, type, visible, settings }) =>
        ({ id, type, visible, settings } as Section)),
    };
  } catch {
    return null;
  }
}

export function publishedProduct(raw: unknown) {
  if (!record(raw) || raw.success === false || raw.isPublished === false) return null;
  const page = record(raw.data) ? raw.data : raw;
  if (page.pageKey !== 'product' || page.success === false || page.isPublished === false ||
      (page.schemaVersion != null && page.schemaVersion !== 1)) return null;
  return parseProductDesign(page.content);
}

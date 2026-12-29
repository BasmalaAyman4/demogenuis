import { normalizeStyleProfile } from '@/components/shared/builders/styleProfile.mjs';
import { normalizeStoreSettings } from '@/components/shared/builders/storeSettings.mjs';

export interface ColorPalette {
  primary: string;
  secondary: string;
  background: string;
  text: string;
}

export interface AppearanceConfig {
  sourceTemplateId?: string;
  storeSettings?: ReturnType<typeof normalizeStoreSettings>;
  styleProfile?: Record<string, string | number>;
  languageMode: 'ar' | 'en' | 'both';
  defaultLanguage: 'ar' | 'en';
  requireLoginToAddToCart: boolean;
  mode: 'light' | 'dark' | 'both';
  defaultMode: 'light' | 'dark';
  usePaletteEverywhere: boolean;
  palettes: {
    light: ColorPalette;
    dark: ColorPalette;
  };
}

export interface HeaderNavItem {
  id: string;
  type: 'logo' | 'categories' | 'search' | 'favorites' | 'cart' | 'login' | string;
  visible: boolean;
  zone: 'left' | 'center' | 'right';
  link?: string;
}

export interface HeaderAnnouncementConfig {
  visible?: boolean;
  text?: string;
  background?: string;
  color?: string;
  link?: string;
}

export interface HeaderNavbarConfig {
  visible?: boolean;
  background?: string;
  color?: string;
  storeName?: string;
  logoUrl?: string;
  logoWidth?: number;
  categoryIds?: string[] | null;
  searchTemplateId?: string;
  searchStyle?: 'icon' | 'icon-label' | 'input';
  mobileSearch?: 'icon' | 'same';
  placement?: 'normal' | 'overlay';
  overlayColor?: string;
  overlayBackground?: 'transparent' | 'tinted';
  items?: HeaderNavItem[];
}

export interface PageBuilderHeaderConfig {
  order?: Array<'announcement' | 'navbar' | string>;
  announcement?: HeaderAnnouncementConfig;
  navbar?: HeaderNavbarConfig;
}

export interface BannerRegionSettings {
  presentation?: 'image' | 'split';
  display?: 'slider' | 'single';
  limit?: number;
  fit?: 'cover' | 'contain';
  imagePosition?: 'center' | 'top' | 'bottom' | 'left' | 'right';
  pagination?: 'none' | 'arrows' | 'dots' | 'both';
  dotShape?: 'circles' | 'active-pill' | 'bars' | 'squares' | 'numbers';
  dotsPosition?: 'inside' | 'below';
  dotsAlignment?: 'start' | 'center' | 'end';
  dotSize?: number;
  dotColor?: string;
  activeDotColor?: string;
  arrowShape?: 'circle' | 'square';
  arrowColor?: string;
  arrowBackground?: string;
  paginationLoop?: boolean;
  contentBackground?: string;
  textColor?: string;
}

export interface BannerRegionNode {
  id: string;
  kind: 'region';
  label: string;
  settings: BannerRegionSettings;
}

export interface BannerSplitNode {
  id: string;
  kind: 'split';
  direction: 'row' | 'column';
  ratio: number;
  children: [BannerLayoutNode, BannerLayoutNode];
}

export type BannerLayoutNode = BannerRegionNode | BannerSplitNode;

export interface PageBuilderSectionSettings extends Omit<BannerRegionSettings, 'presentation'> {
  title?: string;
  cardTemplateId?: string;
  layout?: string;
  background?: string;
  limit?: number;
  width?: 'full' | 'center';
  presentation?: 'image' | 'split' | 'multi' | 'look';
  lookSide?: 'right' | 'left';
  lookWidth?: number;
  bannerLayout?: BannerLayoutNode;
  multiHeight?: number;
  multiGap?: number;
  multiRadius?: number;
  mobileLayout?: 'stack' | 'grid';
  mobileRegionHeight?: number;
  displayMode?: 'grid' | 'slider';
  categoryId?: string;
  showColors?: boolean;
  showSizes?: boolean;
}

export interface PageBuilderSection {
  bannerKey?: string;
  id: string;
  type: string;
  visible?: boolean;
  settings?: PageBuilderSectionSettings;
  blocks?: any[];
  dataSource?: {
    kind?: string;
    ref?: string;
  };
}

export interface PageBuilderContent {
  cardTemplateId?: string;
  schemaVersion?: number;
  page?: string;
  theme?: string;
  header?: PageBuilderHeaderConfig;
  footer?: Record<string, unknown>;
  sections?: PageBuilderSection[];
  appearance?: Partial<AppearanceConfig>;
}

export interface BannerProduct {
  itemCode: string;
  itemName: string;
  mainPic: string;
  price: number;
  dealPrice?: number;
}

export interface RawPageBuilderBanner {
  id: number | string;
  sectionKey: string;
  sortOrder?: number | null;
  sliderGroupNo?: number | null;
  slideOrder?: number | null;
  picLink?: string | null;
  imageUrl?: string | null;
  bannerLink?: string | null;
  image?: string | null;
  title?: string | null;
  description?: string | null;
  targetType?: string | null;
  targetId?: string | number | null;
  publicLink?: string | null;
  productItemCodes?: string[] | null;
  products?: BannerProduct[] | null;
  isAppDownloadLink?: boolean;
  isActive?: boolean;
  buttonLabel?: string | null;
  mobileFlage?: boolean;
}

export interface NormalizedBanner {
  id: string;
  sectionKey: string;
  sortOrder: number;
  slideOrder: number;
  sliderGroupNo: number | null;
  regionId: string;
  image: string;
  title: string;
  description: string;
  targetType: string | null;
  targetId: string | null;
  productItemCodes: string[];
  products: BannerProduct[];
  href: string | null;
  isExternal: boolean;
  isAppDownloadLink: boolean;
  buttonLabel?: string | null;
  mobile?: boolean;
}

export interface PageBuilderHomeData {
  pageKey: string;
  versionNo?: number;
  schemaVersion?: number;
  content: PageBuilderContent & { sections: PageBuilderSection[] };
  banners: RawPageBuilderBanner[] | null;
}

export function defaultAppearance(): AppearanceConfig {
  return {
    languageMode: 'both',
    defaultLanguage: 'ar',
    requireLoginToAddToCart: false,
    mode: 'light',
    defaultMode: 'light',
    usePaletteEverywhere: false,
    palettes: {
      light: {
        primary: '#234d3e',
        secondary: '#8a9d83',
        background: '#ffffff',
        text: '#253d31',
      },
      dark: {
        primary: '#8bd5b3',
        secondary: '#a8bba0',
        background: '#151c19',
        text: '#edf5ef',
      },
    },
  };
}

const HEX_COLOR_RE = /^#[a-f\d]{6}$/i;

function validHex(value: unknown, fallback: string): string {
  return typeof value === 'string' && HEX_COLOR_RE.test(value) ? value : fallback;
}

export function normalizeAppearance(content?: PageBuilderContent | null): AppearanceConfig {
  const defaults = defaultAppearance();
  if (!content) return defaults;

  const raw = content.appearance;
  if (!raw || typeof raw !== 'object') {
    if (content.theme === 'warm') {
      return {
        ...defaults,
        palettes: {
          ...defaults.palettes,
          light: {
            ...defaults.palettes.light,
            primary: '#8a5038',
            text: '#543c30',
          },
        },
      };
    }
    return defaults;
  }

  return {
    ...(typeof raw.sourceTemplateId === 'string' && raw.sourceTemplateId.length <= 40 ? { sourceTemplateId: raw.sourceTemplateId } : {}),
    styleProfile: normalizeStyleProfile(raw.styleProfile),
    storeSettings: normalizeStoreSettings(raw.storeSettings),
    languageMode: raw.languageMode && ['ar', 'en', 'both'].includes(raw.languageMode)
      ? raw.languageMode
      : defaults.languageMode,
    defaultLanguage: raw.defaultLanguage && ['ar', 'en'].includes(raw.defaultLanguage)
      ? raw.defaultLanguage
      : defaults.defaultLanguage,
    requireLoginToAddToCart: raw.requireLoginToAddToCart === true,
    mode: raw.mode && ['light', 'dark', 'both'].includes(raw.mode)
      ? raw.mode
      : defaults.mode,
    defaultMode: raw.defaultMode && ['light', 'dark'].includes(raw.defaultMode)
      ? raw.defaultMode
      : defaults.defaultMode,
    usePaletteEverywhere: typeof raw.usePaletteEverywhere === 'boolean'
      ? raw.usePaletteEverywhere
      : false,
    palettes: {
      light: {
        primary: validHex(raw.palettes?.light?.primary, defaults.palettes.light.primary),
        secondary: validHex(raw.palettes?.light?.secondary, defaults.palettes.light.secondary),
        background: validHex(raw.palettes?.light?.background, defaults.palettes.light.background),
        text: validHex(raw.palettes?.light?.text, defaults.palettes.light.text),
      },
      dark: {
        primary: validHex(raw.palettes?.dark?.primary, defaults.palettes.dark.primary),
        secondary: validHex(raw.palettes?.dark?.secondary, defaults.palettes.dark.secondary),
        background: validHex(raw.palettes?.dark?.background, defaults.palettes.dark.background),
        text: validHex(raw.palettes?.dark?.text, defaults.palettes.dark.text),
      },
    },
  };
}

export function contrastText(hex: string): '#000000' | '#ffffff' {
  if (!HEX_COLOR_RE.test(hex)) return '#ffffff';
  const parts = hex.slice(1).match(/../g);
  if (!parts) return '#ffffff';
  const [r, g, b] = parts
    .map((value) => parseInt(value, 16) / 255)
    .map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
  return r * 0.2126 + g * 0.7152 + b * 0.0722 > 0.179 ? '#000000' : '#ffffff';
}

export function safeLink(value: unknown): string {
  if (typeof value !== 'string') return '';
  const link = value.trim();
  if (!link || link.length > 2048 || /[\s\\]/.test(link)) return '';
  if (Array.from(link).some((char) => char.charCodeAt(0) <= 32)) return '';
  if (link.startsWith('/') && !link.startsWith('//')) return link;
  try {
    const url = new URL(link);
    return ['https:', 'http:'].includes(url.protocol) && url.hostname ? url.href : '';
  } catch {
    return '';
  }
}

export function localizeRelativeLink(href: string, locale: string): string {
  const safe = safeLink(href);
  if (!safe) return '';
  if (/^https?:\/\//i.test(safe)) return safe;
  if (safe === `/${locale}` || safe.startsWith(`/${locale}/`) || safe.startsWith(`/${locale}?`) || safe.startsWith(`/${locale}#`)) {
    return safe;
  }
  if (/^\/(en|ar)(\/|$|\?|#)/.test(safe)) {
    return safe;
  }
  return safe === '/' ? `/${locale}` : `/${locale}${safe}`;
}

export function resolveBannerHref(
  raw: Pick<RawPageBuilderBanner, 'targetType' | 'targetId' | 'publicLink' | 'isAppDownloadLink'>,
  locale: string
): { href: string | null; isExternal: boolean } {
  const type = String(raw.targetType || '').trim().toLowerCase();
  const targetId = raw.targetId != null ? String(raw.targetId).trim() : '';

  if (type === 'category' && targetId) {
    return { href: `/${locale}/category/${encodeURIComponent(targetId)}`, isExternal: false };
  }
  if (type === 'subcategory' && targetId) {
    return { href: `/${locale}/category/${encodeURIComponent(targetId)}`, isExternal: false };
  }
  if (type === 'brand' && targetId) {
    return { href: `/${locale}/search?q=${encodeURIComponent(targetId)}`, isExternal: false };
  }
  if ((type === 'item' || type === 'product') && targetId) {
    return { href: `/${locale}/product/${encodeURIComponent(targetId)}`, isExternal: false };
  }
  if (type === 'products') {
    return { href: null, isExternal: false };
  }

  const cleanPublic = safeLink(raw.publicLink);
  if (cleanPublic) {
    const isHttp = /^https?:\/\//i.test(cleanPublic);
    return {
      href: isHttp ? cleanPublic : localizeRelativeLink(cleanPublic, locale),
      isExternal: isHttp || raw.isAppDownloadLink === true,
    };
  }

  return { href: null, isExternal: false };
}

export function regionsOf(node?: BannerLayoutNode | null): BannerRegionNode[] {
  if (!node) return [];
  if (node.kind === 'region') return [node];
  return (node.children || []).flatMap((child) => regionsOf(child));
}

export function bannerSectionKey(sectionId: string, allSections: PageBuilderSection[]): string {
  const customKey = allSections.find(section => section.id === sectionId)?.bannerKey;
  if (customKey) return customKey;
  const index = allSections
    .filter((section) => section.type === 'banner')
    .findIndex((section) => section.id === sectionId);
  return index >= 0 ? String(index + 1) : '';
}

export function normalizeBannerProducts(rawProducts: unknown): BannerProduct[] {
  if (!Array.isArray(rawProducts)) return [];
  return rawProducts
    .filter((item): item is Record<string, unknown> => isRecord(item) && item.itemCode != null && String(item.itemCode).trim() !== '')
    .map((item) => {
      const price = Number(item.price ?? 0);
      const rawDealPrice = item.dealPrice != null ? Number(item.dealPrice) : undefined;
      return {
        itemCode: String(item.itemCode).trim(),
        itemName: String(item.itemName || item.itemNameA || item.itemNameE || ''),
        mainPic: String(item.mainPic || item.image || ''),
        price: Number.isFinite(price) ? price : 0,
        ...(rawDealPrice !== undefined && Number.isFinite(rawDealPrice) && rawDealPrice > 0
          ? { dealPrice: rawDealPrice }
          : {}),
      };
    });
}

export function normalizeMergedBanners(
  rawBanners: RawPageBuilderBanner[],
  section: PageBuilderSection,
  allSections: PageBuilderSection[],
  locale: string
): NormalizedBanner[] {
  const sectionKey = bannerSectionKey(section.id, allSections);
  return normalizeSectionBanners(rawBanners, section, sectionKey, locale);
}

export function normalizeSectionBanners(
  rawBanners: RawPageBuilderBanner[],
  section: PageBuilderSection,
  sectionKey: string,
  locale: string
): NormalizedBanner[] {
  if (!sectionKey) return [];

  const regions =
    section.settings?.presentation === 'multi' && section.settings?.bannerLayout
      ? regionsOf(section.settings.bannerLayout)
      : [];

  return rawBanners
    .filter((row) => row && String(row.sectionKey ?? '') === sectionKey && row.isActive !== false)
    .map((row, index) => {
      const sortOrder = Number(row.sortOrder) || 1;
      const slideOrder = Number(row.slideOrder) || index + 1;
      const image = String(
        row.picLink || row.imageUrl || row.bannerLink || row.image || ''
      ).trim();
      const { href, isExternal } = resolveBannerHref(row, locale);
      const regionId =
        regions.length > 0
          ? regions[sortOrder - 1]?.id || regions[0]?.id || ''
          : '';
      const products = normalizeBannerProducts(row.products);
      const rawCodes = Array.isArray(row.productItemCodes) ? row.productItemCodes : [];
      const seenCodes = new Set<string>();
      const productItemCodes = (rawCodes.length > 0 ? rawCodes : products.map((p) => p.itemCode))
        .map((code) => String(code ?? '').trim())
        .filter((code) => code.length > 0 && !seenCodes.has(code) && Boolean(seenCodes.add(code)));
      const targetType = row.targetType ? String(row.targetType).trim().toLowerCase() : null;
      const targetId = row.targetId != null ? String(row.targetId).trim() || null : null;

      return {
        id: String(row.id ?? `${sectionKey}-${sortOrder}-${slideOrder}-${index}`),
        sectionKey,
        sortOrder,
        slideOrder,
        sliderGroupNo: row.sliderGroupNo == null ? null : Number(row.sliderGroupNo),
        regionId,
        image,
        title: String(row.title || ''),
        description: String(row.description || ''),
        targetType,
        targetId,
        productItemCodes,
        products,
        href,
        isExternal,
        isAppDownloadLink: row.isAppDownloadLink === true,
        buttonLabel: row.buttonLabel ?? null,
        mobile: typeof row.mobileFlage === 'boolean' ? row.mobileFlage : undefined,
      };
    })
    .filter((item) => item.image.length > 0)
    .sort(
      (a, b) =>
        a.sortOrder - b.sortOrder ||
        a.slideOrder - b.slideOrder ||
        (Number(a.id) || 0) - (Number(b.id) || 0) ||
        a.id.localeCompare(b.id)
    );
}

export function bannersForRegion(
  items: NormalizedBanner[],
  regionId: string,
  tree?: BannerLayoutNode | null
): NormalizedBanner[] {
  const regions = regionsOf(tree);
  if (!regions.length) return items;
  const ids = new Set(regions.map((node) => node.id));
  return items.filter(
    (item) => item.regionId === regionId || (!ids.has(item.regionId) && regions[0]?.id === regionId)
  );
}

export function normalizeLegacyHomeBanners(rawList: any[], locale: string): NormalizedBanner[] {
  if (!Array.isArray(rawList)) return [];
  return rawList
    .map((row, index): NormalizedBanner | null => {
      const image = String(row?.bannerLink || row?.picLink || row?.imageUrl || row?.image || '').trim();
      if (!image) return null;

      let href: string | null = null;
      const bannerType = String(row?.bannerType || '').toLowerCase();
      if (row?.productId || bannerType === 'product' || bannerType === 'item') {
        const targetId = row?.productId ?? row?.targetId;
        if (targetId) href = `/${locale}/product/${encodeURIComponent(String(targetId))}`;
      } else if (row?.categoryId || bannerType === 'category') {
        const targetId = row?.categoryId ?? row?.targetId;
        if (targetId) href = `/${locale}/category/${encodeURIComponent(String(targetId))}`;
      } else if (row?.publicLink) {
        const resolved = resolveBannerHref(row, locale);
        href = resolved.href;
      }

      return {
        id: String(row?.id ?? `legacy-${index}`),
        sectionKey: '1',
        sortOrder: 1,
        slideOrder: index + 1,
        sliderGroupNo: null,
        regionId: '',
        image,
        title: String(row?.title || ''),
        description: String(row?.description || ''),
        targetType: bannerType || null,
        targetId: row?.productId ?? row?.categoryId ?? row?.targetId ?? null,
        productItemCodes: [],
        products: [],
        href,
        isExternal: false,
        isAppDownloadLink: false,
        buttonLabel: null,
        mobile: typeof row?.mobileFlage === 'boolean' ? row.mobileFlage : undefined,
      };
    })
    .filter((item): item is NormalizedBanner => item !== null);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export function parsePageBuilderPayload(rawData: unknown): PageBuilderHomeData | null {
  if (!isRecord(rawData) || rawData.success === false) return null;
  const payload = !('content' in rawData) && isRecord(rawData.data) ? rawData.data : rawData;
  if (payload.success === false) return null;

  let content = payload.content;
  if (typeof content === 'string') {
    try {
      content = JSON.parse(content);
    } catch {
      return null;
    }
  }
  if (!isRecord(content) || !Array.isArray(content.sections)) return null;
  const pageKey = payload.pageKey ?? content.page ?? 'home';
  if (pageKey !== 'home' || (content.page != null && content.page !== 'home')) return null;
  const sections = content.sections.filter(
    (section): section is PageBuilderSection =>
      isRecord(section) && typeof section.id === 'string' && typeof section.type === 'string'
  );
  if (sections.length !== content.sections.length) return null;

  const banners = Array.isArray(payload.banners)
    ? (payload.banners as RawPageBuilderBanner[])
    : Array.isArray(payload.pageBuilderBanners)
    ? (payload.pageBuilderBanners as RawPageBuilderBanner[])
    : null;

  return {
    pageKey,
    versionNo: typeof payload.versionNo === 'number' ? payload.versionNo : undefined,
    schemaVersion: typeof payload.schemaVersion === 'number' ? payload.schemaVersion : undefined,
    content: { ...content as PageBuilderContent, sections },
    banners,
  };
}

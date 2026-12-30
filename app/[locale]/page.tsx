import { styleAttributes, styleVariables } from '@/components/shared/builders/styleProfile.mjs';
import '@/components/shared/builders/gs-visual-profile.css';
// app/[locale]/page.tsx
import ComingSoon from '@/components/home/ComingSoon';
import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { serverApi } from '@/lib/server-fetch';
import {
  getPageBuilderHome,
  bannerSectionKey,
  normalizeAppearance,
  normalizeLegacyHomeBanners,
  normalizeSectionBanners,
  type PageBuilderSection,
  type RawPageBuilderBanner,
} from '@/lib/page-builder';
import { PageBuilderBanner } from '@/components/home/banner/PageBuilderBanner';
import { DynamicCategorySection } from '@/components/home/category/DynamicCategorySection';
import { DynamicProductSection } from '@/components/home/DynamicProductSection';
import { DealsBanner } from '@/components/home/deals-banner';
import { BestSellingProducts } from '@/components/home/BestSellingProducts';
import type { Product } from '@/types/product';

interface PageParams {
  params: Promise<{
    locale: string;
  }>;
}

function normalizeApiEndpoint(ref: string): string {
  const clean = ref.replace(/^\/+/, '');
  return clean.startsWith('api/') ? `/${clean}` : `/api/${clean}`;
}

async function fetchSectionData(
  ref: string | undefined,
  fallbackRef: string,
  locale: string,
  tag: string,
  revalidate: number
) {
  const endpoint = normalizeApiEndpoint(ref || fallbackRef);
  return serverApi.get(endpoint, {
    locale,
    revalidate,
    tags: [tag],
    timeout: 15000,
  });
}

function normalizeProduct(p: any, index = 0): Product {
  const originalPrice = Number(p.originalPrice || p.price || 0);
  const price = Number(p.price || p.dealPrice || originalPrice);
  const hasDeal = Boolean(
    p.hasDeal ||
      (typeof p.discount === 'number' && p.discount > 0) ||
      (p.dealPrice && originalPrice && p.dealPrice < originalPrice)
  );
  const dealPrice = Number(p.dealPrice || (p.discount ? originalPrice - p.discount : price));

  return {
    ...p,
    id: String(p.itemCode || p.docNo || p.id || `product-${index}`),
    itemCode: String(p.itemCode || p.docNo || p.id || ''),
    barCode: p.barCode || null,
    itemName: p.itemName || '',
    itemDesc: p.itemDesc || '',
    itemNameA: p.itemNameA || p.itemName || '',
    itemNameE: p.itemNameE || p.itemName || '',
    searchA: p.searchA || '',
    searchE: p.searchE || '',
    brandName: p.brandName || '',
    categoryName: p.categoryName || '',
    categoryCode: Number(p.categoryCode || p.category || 0),
    subCategoryCode: Number(p.subCategoryCode || p.subCategory || 0),
    originalPrice: originalPrice > 0 ? originalPrice : price,
    discount: Number(p.discount || 0),
    price,
    dealPrice: hasDeal ? dealPrice : price,
    hasDeal,
    mainPic: p.mainPic || (p.twoImages && p.twoImages[0]) || '',
    mainPicAltText: p.mainPicAltText || null,
    twoImages:
      Array.isArray(p.twoImages) && p.twoImages.length > 0
        ? p.twoImages
        : p.mainPic
        ? [p.mainPic]
        : [],
    productRate: Number(p.productRate || 0),
    isFavorite: Boolean(p.isFavorite),
    isWishList: Boolean(p.isWishList),
    quantity: Number(p.quantity || 0),
    isHotColor: Boolean(p.isHotColor),
    createdDate: p.createdDate || '',
    colors: Array.isArray(p.colors) ? p.colors : [],
  };
}

function BannerSkeleton() {
  return <div className="h-96 bg-gray-200/60 animate-pulse" />;
}

function CategoriesSkeleton() {
  return (
    <div className="py-12">
      <div className="max-w-7xl mx-auto px-4">
        <div className="h-8 w-56 bg-gray-200/60 rounded mx-auto mb-8 animate-pulse" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="space-y-3">
              <div className="aspect-square rounded-xl bg-gray-200/60 animate-pulse" />
              <div className="h-4 w-24 bg-gray-200/60 rounded mx-auto animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ProductsSkeleton() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="space-y-3">
            <div className="aspect-[3/4] rounded-lg bg-gray-200/60 animate-pulse" />
            <div className="h-4 bg-gray-200/60 rounded animate-pulse" />
            <div className="h-4 w-2/3 bg-gray-200/60 rounded animate-pulse" />
          </div>
        ))}
      </div>
    </div>
  );
}

function DealsSkeleton() {
  return (
    <div className="py-12">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="aspect-[3/4] bg-gray-200/60 rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    </div>
  );
}

function sectionStyle(section: PageBuilderSection, usePaletteEverywhere: boolean) {
  if (usePaletteEverywhere) return undefined;
  return { backgroundColor: section.settings?.background || '#ffffff' };
}

async function DynamicBannerSection({
  section,
  sectionKey,
  mergedBanners,
  locale,
  eager,
  usePaletteEverywhere,
}: {
  section: PageBuilderSection;
  sectionKey: string;
  mergedBanners: RawPageBuilderBanner[] | null;
  locale: string;
  eager: boolean;
  usePaletteEverywhere: boolean;
}) {
  let banners = mergedBanners !== null
    ? normalizeSectionBanners(mergedBanners, section, sectionKey, locale)
    : [];

  if (mergedBanners === null) {
    const res = await fetchSectionData(
      section.dataSource?.ref,
      '/Home/homeBanners',
      locale,
      'home-banner',
      300
    );
    const rawList = res.data?.data || res.data || [];
    const limit = section.settings?.limit || 10;
    banners = normalizeLegacyHomeBanners(rawList, locale).slice(0, limit);
  }

  if (banners.length === 0) return null;

  return (
    <section
      style={sectionStyle(section, usePaletteEverywhere)} data-gs-section={section.type === "banner" ? undefined : ""}
      data-gs-banner-kind={section.settings?.presentation}
      aria-label={section.settings?.title || 'Banner'}
    >
      <PageBuilderBanner section={section} banners={banners} locale={locale} eager={eager} />
    </section>
  );
}

async function DynamicCategoryWrapper({
  section,
  locale,
  usePaletteEverywhere,
}: {
  section: PageBuilderSection;
  locale: string;
  usePaletteEverywhere: boolean;
}) {
  const res = await fetchSectionData(
    section.dataSource?.ref,
    '/ItemTypes',
    locale,
    'categories',
    600
  );

  const rawList = res.data?.data || res.data || [];
  if (!Array.isArray(rawList) || rawList.length === 0) return null;

  return (
    <section
      id="categories"
      style={sectionStyle(section, usePaletteEverywhere)}
      data-gs-section=""
      data-gs-category-layout={section.settings?.layout || 'circles'}
      aria-label={section.settings?.title || 'Categories'}
    >
      <DynamicCategorySection
        categories={rawList}
        layout={section.settings?.layout}
        displayMode={section.settings?.displayMode}
        title={section.settings?.title}
        locale={locale}
      />
    </section>
  );
}

async function DynamicDealsSection({
  section,
  locale,
  usePaletteEverywhere,
}: {
  section: PageBuilderSection;
  locale: string;
  usePaletteEverywhere: boolean;
}) {
  const isArabic = locale === 'ar';
  const layout = section.settings?.layout || 'grid';
  const title = section.settings?.title || (isArabic ? 'عروض اليوم' : 'Deals of the Day');

  if (layout === 'banner') {
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + 30);
    return (
      <section style={sectionStyle(section, usePaletteEverywhere)} data-gs-section={section.type === "banner" ? undefined : ""}>
        <DealsBanner locale={locale} endDate={endDate.toISOString()} />
      </section>
    );
  }

  const res = await fetchSectionData(
    section.dataSource?.ref,
    '/HomeV2/DealsOfDay',
    locale,
    'deals-of-day',
    300
  );

  const rawList = res.data?.data || res.data || [];
  if (!Array.isArray(rawList) || rawList.length === 0) {
    return null;
  }

  const limit = section.settings?.limit || 4;
  const products = rawList.slice(0, limit).map(normalizeProduct);

  return (
    <section style={sectionStyle(section, usePaletteEverywhere)} data-gs-section="" data-gs-product-layout={layout}>
      <DynamicProductSection
        cardTemplateId={section.settings?.cardTemplateId}
        title={title}
        products={products}
        layout={layout}
        locale={locale}
        viewMorePath="/dealOfDay"
      />
    </section>
  );
}

async function DynamicBestSellingSection({
  section,
  locale,
  usePaletteEverywhere,
}: {
  section: PageBuilderSection;
  locale: string;
  usePaletteEverywhere: boolean;
}) {
  const isArabic = locale === 'ar';
  const layout = section.settings?.layout || 'grid';
  const title = section.settings?.title || (isArabic ? 'الأكثر مبيعاً' : 'Best Selling');
  const res = await fetchSectionData(
    section.dataSource?.ref,
    '/HomeV2/bestSellerWithPagination',
    locale,
    'best-selling',
    600
  );

  const limit = section.settings?.limit || 4;
  if (Array.isArray(res.data?.data) && res.data.data[0]?.categoryId && res.data.data[0]?.item) {
    const normalizedCategories = res.data.data.map((cat: any) => ({
      ...cat,
      item: Array.isArray(cat.item) ? cat.item.map(normalizeProduct) : [],
    }));
    return (
      <section style={sectionStyle(section, usePaletteEverywhere)} data-gs-section="" data-gs-product-layout={layout}>
        <BestSellingProducts
          categories={normalizedCategories}
          locale={locale}
          title={title}
          cardTemplateId={section.settings?.cardTemplateId}
          layout={layout}
          limit={limit}
        />
      </section>
    );
  }

  const rawList = res.data?.data?.item || res.data?.item || res.data?.data || res.data || [];
  if (!Array.isArray(rawList) || rawList.length === 0) return null;

  const products = rawList.slice(0, limit).map(normalizeProduct);

  return (
    <section style={sectionStyle(section, usePaletteEverywhere)} data-gs-section="" data-gs-product-layout={layout}>
      <DynamicProductSection
        cardTemplateId={section.settings?.cardTemplateId}
        title={title}
        products={products}
        layout={layout}
        locale={locale}
        viewMorePath="/bestSeller"
      />
    </section>
  );
}

async function DynamicRecentlyArrivedSection({
  section,
  locale,
  usePaletteEverywhere,
}: {
  section: PageBuilderSection;
  locale: string;
  usePaletteEverywhere: boolean;
}) {
  const isArabic = locale === 'ar';
  const layout = section.settings?.layout || 'grid';
  const title = section.settings?.title || (isArabic ? 'وصل حديثاً' : 'New Arrivals');
  const res = await fetchSectionData(
    section.dataSource?.ref,
    '/HomeV2/reacentlyAdded',
    locale,
    'recently-arrived',
    300
  );

  const rawList = res.data?.data || res.data || [];
  if (!Array.isArray(rawList) || rawList.length === 0) return null;

  const limit = section.settings?.limit || 4;
  const products = rawList.slice(0, limit).map(normalizeProduct);

  return (
    <section style={sectionStyle(section, usePaletteEverywhere)} data-gs-section="" data-gs-product-layout={layout}>
      <DynamicProductSection
        cardTemplateId={section.settings?.cardTemplateId}
        title={title}
        products={products}
        layout={layout}
        locale={locale}
        viewMorePath="/newArrival"
      />
    </section>
  );
}

async function DynamicCategoryProductsSection({
  section,
  locale,
  usePaletteEverywhere,
}: {
  section: PageBuilderSection;
  locale: string;
  usePaletteEverywhere: boolean;
}) {
  const categoryId = section.settings?.categoryId;
  if (!categoryId) return null;

  const res = await fetchSectionData(
    section.dataSource?.ref,
    '/HomeProductWithColor/productByCategory',
    locale,
    'category-products',
    300
  );

  const rawCategories = res.data?.data || res.data || [];
  if (!Array.isArray(rawCategories)) return null;

  const match = rawCategories.find(
    (c: any) => c && String(c.categoryId) === String(categoryId)
  );
  if (!match || !Array.isArray(match.item) || match.item.length === 0) return null;

  const limit = section.settings?.limit || 4;
  const products = match.item.slice(0, limit).map(normalizeProduct);
  const title = match.categoryName || section.settings?.title;

  return (
    <section style={sectionStyle(section, usePaletteEverywhere)} data-gs-section="" data-gs-product-layout={section.settings?.layout || 'grid'}>
      <DynamicProductSection
        cardTemplateId={section.settings?.cardTemplateId}
        title={title}
        products={products}
        layout={section.settings?.layout || 'grid'}
        locale={locale}
        viewMorePath={`/category/${categoryId}`}
        showColors={section.settings?.showColors === true}
        showSizes={section.settings?.showSizes === true}
      />
    </section>
  );
}

export default async function HomePage({ params }: PageParams) {
  const { locale } = await params;
  const pageBuilder = await getPageBuilderHome();
  const content = pageBuilder?.content;
  if (!content?.sections.length) {
    const brand = content?.header?.navbar;
    return <ComingSoon locale={locale} storeName={brand?.storeName} />;
  }
  const appearance = normalizeAppearance(content);

  if (appearance.languageMode !== 'both' && locale !== appearance.languageMode) {
    redirect(`/${appearance.languageMode}`);
  }

  const allSections = content.sections;

  const visibleSections = allSections.filter((s) => s.visible !== false);
  const bannersByKey = new Map<string, RawPageBuilderBanner[]>();
  for (const banner of pageBuilder?.banners ?? []) {
    if (!banner || banner.isActive === false) continue;
    const key = String(banner.sectionKey);
    const banners = bannersByKey.get(key);
    if (banners) banners.push(banner);
    else bannersByKey.set(key, [banner]);
  }
  const legacyBannerId = visibleSections.find(
    ({ type, settings }) => type === 'banner' && settings?.presentation !== 'multi'
  )?.id;
  const usePaletteEverywhere = appearance.usePaletteEverywhere;

  return (
    <div data-gs-home="" lang={locale} className="min-h-screen" {...styleAttributes(content?.appearance?.styleProfile)} style={styleVariables(content?.appearance?.styleProfile) as React.CSSProperties}>
      {visibleSections.map((section, index) => {
        switch (section.type) {
          case 'banner': {
            const sectionKey = bannerSectionKey(section.id, allSections);
            const banners = pageBuilder?.banners == null && section.id === legacyBannerId
              ? null
              : bannersByKey.get(sectionKey) ?? [];
            return (
              <Suspense key={section.id} fallback={<BannerSkeleton />}>
                <DynamicBannerSection
                  section={section}
                  sectionKey={sectionKey}
                  mergedBanners={banners}
                  locale={locale}
                  eager={index === 0}
                  usePaletteEverywhere={usePaletteEverywhere}
                />
              </Suspense>
            );
          }

          case 'category':
            return (
              <Suspense key={section.id} fallback={<CategoriesSkeleton />}>
                <DynamicCategoryWrapper
                  section={section}
                  locale={locale}
                  usePaletteEverywhere={usePaletteEverywhere}
                />
              </Suspense>
            );

          case 'deals_of_day':
            return (
              <Suspense key={section.id} fallback={<DealsSkeleton />}>
                <DynamicDealsSection
                  section={section}
                  locale={locale}
                  usePaletteEverywhere={usePaletteEverywhere}
                />
              </Suspense>
            );

          case 'best_selling':
            return (
              <Suspense key={section.id} fallback={<ProductsSkeleton />}>
                <DynamicBestSellingSection
                  section={section}
                  locale={locale}
                  usePaletteEverywhere={usePaletteEverywhere}
                />
              </Suspense>
            );

          case 'recently_arrived':
            return (
              <Suspense key={section.id} fallback={<ProductsSkeleton />}>
                <DynamicRecentlyArrivedSection
                  section={section}
                  locale={locale}
                  usePaletteEverywhere={usePaletteEverywhere}
                />
              </Suspense>
            );

          case 'category_products':
            return (
              <Suspense key={section.id} fallback={<ProductsSkeleton />}>
                <DynamicCategoryProductsSection
                  section={section}
                  locale={locale}
                  usePaletteEverywhere={usePaletteEverywhere}
                />
              </Suspense>
            );

          default:
            return null;
        }
      })}
    </div>
  );
}

export async function generateMetadata({ params }: PageParams) {
  const { locale } = await params;

  return {
    title: locale === 'ar' ? 'الصفحة الرئيسية - متجر إلكتروني' : 'Home Page - E-commerce',
    description:
      locale === 'ar'
        ? 'تسوق أفضل المنتجات بأفضل الأسعار'
        : 'Shop the best products at great prices',
    openGraph: {
      title: locale === 'ar' ? 'الصفحة الرئيسية - متجر إلكتروني' : 'Home Page - E-commerce',
      description:
        locale === 'ar'
          ? 'تسوق أفضل المنتجات بأفضل الأسعار'
          : 'Shop the best products at great prices',
      type: 'website',
      locale: locale === 'ar' ? 'ar_EG' : 'en_US',
    },
  };
}

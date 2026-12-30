'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Plus } from 'lucide-react';
import {
  bannersForRegion,
  type BannerLayoutNode,
  type BannerRegionNode,
  type NormalizedBanner,
  type PageBuilderSection,
  type PageBuilderSectionSettings,
} from '@/lib/page-builder-helpers';
import { SummaryCard, useCardDesign } from '@/components/shared/builders/CardLibrary';
import styles from './PageBuilderBanner.module.css';

interface PageBuilderBannerProps {
  section: PageBuilderSection;
  banners: NormalizedBanner[];
  locale: string;
  eager?: boolean;
}

function BannerLink({
  href,
  isExternal,
  className,
  dataGsAction,
  children,
}: {
  href: string | null;
  isExternal: boolean;
  className?: string;
  dataGsAction?: boolean;
  children: React.ReactNode;
}) {
  if (!href) return <>{children}</>;
  const actionAttr = dataGsAction ? { 'data-gs-action': '' } : {};
  if (isExternal) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={className} {...actionAttr}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className} {...actionAttr}>
      {children}
    </Link>
  );
}

function LookBanner({
  item,
  settings,
  locale,
  eager = false,
}: {
  item: NormalizedBanner;
  settings: PageBuilderSectionSettings;
  locale: string;
  eager?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const { template, mobile } = useCardDesign(settings.cardTemplateId, undefined);
  const side = settings.lookSide || 'right';
  const width = Math.min(70, Math.max(40, settings.lookWidth ?? 60));
  const isArabic = locale === 'ar';
  const heading = item.title || (isArabic ? 'اشتري اللوك' : 'Shop the look');
  const currency = isArabic ? 'ج.م' : 'EGP';

  return (
    <article
      className={`${styles.lookBanner} ${side === 'right' ? styles.lookHeroRight : styles.lookHeroLeft}`}
      style={{ '--look-hero-width': `${width}%` } as React.CSSProperties}
    >
      <div className={styles.lookHero}>
        {item.image && !failed ? (
          <img
            data-template-art={item.id.startsWith("template-") ? "" : undefined}
            src={item.image}
            alt={heading}
            loading={eager ? 'eager' : 'lazy'}
            fetchPriority={eager ? 'high' : 'auto'}
            decoding="async"
            onError={() => setFailed(true)}
          />
        ) : (
          <div className={styles.lookHeroFallback}>
            {isArabic ? 'الصورة غير متاحة' : 'Image unavailable'}
          </div>
        )}
      </div>

      <div className={styles.lookPanel} dir={isArabic ? 'rtl' : 'ltr'}>
        <h2 className={styles.lookTitle} dir="auto">
          {heading}
        </h2>
        {item.description && (
          <p className={styles.lookDescription} dir="auto">
            {item.description}
          </p>
        )}

        {item.products.length > 0 && (
          <div className={styles.lookProductsGrid}>
            {item.products.map((product) => {
              if (template) {
                const cardProduct = {
                  ...product,
                  id: product.itemCode,
                  itemNameA: product.itemName,
                  itemNameE: product.itemName,
                  originalPrice: product.price,
                  twoImages: product.mainPic ? [product.mainPic] : [],
                };
                return (
                  <SummaryCard
                    key={product.itemCode}
                    product={cardProduct}
                    locale={locale}
                    template={template}
                    mobile={mobile}
                  />
                );
              }
              const hasDeal = Boolean(product.dealPrice && product.dealPrice > 0 && product.dealPrice < product.price);
              const displayPrice = hasDeal ? product.dealPrice! : product.price;

              return (
                <Link
                  key={product.itemCode}
                  href={`/${locale}/product/${encodeURIComponent(product.itemCode)}`}
                  className={styles.lookProductCard}
                >
                  <div className={styles.lookProductImage}>
                    {product.mainPic ? (
                      <img
                        src={product.mainPic}
                        alt={product.itemName || product.itemCode}
                        loading="lazy"
                        decoding="async"
                      />
                    ) : (
                      <div className={styles.lookHeroFallback} />
                    )}
                    <span className={styles.lookProductAction} aria-hidden="true">
                      <Plus size={16} />
                    </span>
                  </div>
                  <div className={styles.lookProductInfo}>
                    <span className={styles.lookProductName} dir="auto">
                      {product.itemName || product.itemCode}
                    </span>
                    {displayPrice > 0 && (
                      <div className={styles.lookProductPrices}>
                        <bdi className={styles.lookProductPrice}>
                          {currency} {Number(displayPrice).toLocaleString('en-US')}
                        </bdi>
                        {hasDeal && (
                          <bdi className={styles.lookProductOldPrice}>
                            {currency} {Number(product.price).toLocaleString('en-US')}
                          </bdi>
                        )}
                      </div>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </article>
  );
}

function isDarkHex(hex: string): boolean {
  const clean = hex.trim().replace(/^#/, '');
  if (!/^[0-9a-f]{6}$/i.test(clean)) return false;
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 < 0.45;
}

function BannerVisual({
  item,
  settings,
  locale,
  eager = false,
  isMultiTile = false,
}: {
  item: NormalizedBanner;
  settings: PageBuilderSectionSettings;
  locale: string;
  eager?: boolean;
  isMultiTile?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  if (settings.presentation === 'look' || (item.targetType === 'products' && item.products.length > 0)) {
    return <LookBanner item={item} settings={settings} locale={locale} eager={eager} />;
  }
  const isSplit = settings.presentation === 'split';
  const isArabic = locale === 'ar';
  const defaultCta = isArabic ? 'تسوق الآن' : 'Explore collection';

  const imgEl =
    item.image && !failed ? (
      <img
        className={styles.splitBannerImage}
        src={item.image}
        alt={item.title || 'Banner'}
        loading={eager ? 'eager' : 'lazy'}
        fetchPriority={eager ? 'high' : 'auto'}
        decoding="async"
        onError={() => setFailed(true)}
      />
    ) : (
      <div className="flex items-center justify-center min-h-[200px] h-full w-full bg-gray-100 text-gray-500 text-sm">
        {isArabic ? 'الصورة غير متاحة' : 'Image unavailable'}
      </div>
    );

  if (isSplit) {
    const copyBg = settings.contentBackground || '#f3eee7';
    const copyColor = settings.textColor || '#26352f';
    const darkCopy = isDarkHex(copyBg);
    return (
      <article data-gs-split-banner="" className={styles.splitBanner}>
        <div className={styles.splitMedia}>{imgEl}</div>
        <div
          className={styles.splitBannerContent}
          data-gs-banner-copy=""
          data-dark-copy={darkCopy ? '' : undefined}
          dir="auto"
          style={{
            backgroundColor: copyBg,
            color: copyColor,
          }}
        >
          {item.title && <h2>{item.title}</h2>}
          {item.description && <p>{item.description}</p>}
          {item.href && (
            <BannerLink
              href={item.href}
              isExternal={item.isExternal}
              className={styles.bannerButton}
              dataGsAction
            >
              <span>{item.buttonLabel || defaultCta}</span>
              {isArabic ? <ArrowLeft size={15} aria-hidden="true" /> : <ArrowRight size={15} aria-hidden="true" />}
            </BannerLink>
          )}
        </div>
      </article>
    );
  }

  const hasOverlay = isMultiTile && Boolean(item.title || item.description || item.buttonLabel);
  const tileCta = item.buttonLabel || (isArabic ? 'عرض المجموعة ←' : 'View collection →');

  return (
    <article className={`${styles.plainBanner} ${hasOverlay ? styles.plainWithOverlay : ''}`}>
      <BannerLink href={item.href} isExternal={item.isExternal} className={styles.imageLink}>
        {imgEl}
        {hasOverlay && (
          <div className={styles.tileOverlay} dir="auto">
            {item.title && <h3>{item.title}</h3>}
            {item.description && <p>{item.description}</p>}
            <span className={styles.tileCta}>{tileCta}</span>
          </div>
        )}
      </BannerLink>
    </article>
  );
}

function dotShapeClass(shape?: string): string {
  switch (shape) {
    case 'circles':
      return styles.indicator_circles;
    case 'bars':
      return styles.indicator_bars;
    case 'squares':
      return styles.indicator_squares;
    case 'numbers':
      return styles.indicator_numbers;
    case 'active-pill':
    default:
      return styles.indicator_active_pill;
  }
}

function BannerNavigation({
  settings,
  count,
  activeIndex,
  onSelect,
  locale,
  compact = false,
  children,
}: {
  settings: PageBuilderSectionSettings;
  count: number;
  activeIndex: number;
  onSelect: (index: number) => void;
  locale: string;
  compact?: boolean;
  children: React.ReactNode;
}) {
  const touchStartX = useRef<number | null>(null);
  const mode = settings.pagination || 'both';
  const showArrows = mode === 'arrows' || mode === 'both';
  const showDots = mode === 'dots' || mode === 'both';
  const loop = settings.paginationLoop !== false;
  const shape = settings.dotShape || 'active-pill';
  const position = settings.dotsPosition || 'below';
  const alignment = {
    start: 'flex-start',
    center: 'center',
    end: 'flex-end',
  }[settings.dotsAlignment || 'center'];

  function move(delta: number) {
    if (count <= 1) return;
    const next = activeIndex + delta;
    onSelect(loop ? (next + count) % count : Math.max(0, Math.min(count - 1, next)));
  }

  const sliderVars = {
    '--banner-dot': settings.dotColor || '#cbd5e1',
    '--banner-active': settings.activeDotColor || 'var(--site-primary, #26352f)',
    '--banner-arrow-bg': settings.arrowBackground || 'rgba(0, 0, 0, 0.28)',
    '--banner-arrow-color': settings.arrowColor || '#ffffff',
    '--banner-dot-size': `${settings.dotSize || 10}px`,
  } as React.CSSProperties;

  return (
    <div
      className={styles.bannerSlider}
      style={sliderVars}
      onTouchCancel={() => { touchStartX.current = null; }}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null || count <= 1) return;
        const deltaX = (e.changedTouches[0]?.clientX ?? touchStartX.current) - touchStartX.current;
        touchStartX.current = null;
        if (Math.abs(deltaX) > 40) {
          move(deltaX < 0 ? 1 : -1);
        }
      }}
    >
      <div className={styles.bannerSlideFrame}>
        {children}
        {count > 1 && showArrows && (
          <div
            className={`${styles.bannerArrows} ${compact ? styles.compactArrows : ''}`}
            dir="ltr"
          >
            <button
              type="button"
              className={`${styles.bannerArrow} ${
                settings.arrowShape === 'square' ? styles.squareArrow : ''
              }`}
              aria-label={locale === 'ar' ? 'البانر السابق' : 'Previous banner'}
              disabled={!loop && activeIndex === 0}
              onClick={() => move(-1)}
            >
              <ArrowLeft size={15} />
            </button>
            <button
              type="button"
              className={`${styles.bannerArrow} ${
                settings.arrowShape === 'square' ? styles.squareArrow : ''
              }`}
              aria-label={locale === 'ar' ? 'البانر التالي' : 'Next banner'}
              disabled={!loop && activeIndex === count - 1}
              onClick={() => move(1)}
            >
              <ArrowRight size={15} />
            </button>
            {!compact && (
              <span className={styles.slideCounter} aria-live="polite">
                {String(activeIndex + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
              </span>
            )}
          </div>
        )}
      </div>

      {count > 1 && showDots && !compact && (
        <div
          className={`${styles.bannerIndicators} ${
            position === 'inside' ? styles.insideIndicators : ''
          }`}
          style={{ justifyContent: alignment }}
          dir="ltr"
        >
          {Array.from({ length: count }, (_, index) => (
            <button
              key={index}
              type="button"
              className={`${styles.bannerIndicator} ${dotShapeClass(shape)}`}
              aria-label={locale === 'ar' ? `عرض البانر ${index + 1}` : `Show banner ${index + 1}`}
              aria-current={index === activeIndex ? 'true' : undefined}
              onClick={() => onSelect(index)}
            >
              {shape === 'numbers' ? index + 1 : null}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function SliderController({
  items,
  settings,
  locale,
  eager = false,
  isMultiTile = false,
}: {
  items: NormalizedBanner[];
  settings: PageBuilderSectionSettings;
  locale: string;
  eager?: boolean;
  isMultiTile?: boolean;
}) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const activeIndex = Math.max(0, items.findIndex(({ id }) => id === activeId));
  const activeItem = items[activeIndex];
  if (!activeItem) return null;

  return (
    <BannerNavigation
      settings={settings}
      count={items.length}
      activeIndex={activeIndex}
      onSelect={(index) => setActiveId(items[index].id)}
      locale={locale}
      compact={isMultiTile}
    >
      <BannerVisual
        key={activeItem.image}
        item={activeItem}
        settings={settings}
        locale={locale}
        eager={eager && activeIndex === 0}
        isMultiTile={isMultiTile}
      />
    </BannerNavigation>
  );
}

function BannerLayoutTree({
  node,
  renderRegion,
}: {
  node: BannerLayoutNode;
  renderRegion: (region: BannerRegionNode) => React.ReactNode;
}) {
  if (node.kind === 'region') {
    return <>{renderRegion(node)}</>;
  }
  const tracks = `minmax(0, ${node.ratio}fr) minmax(0, ${100 - node.ratio}fr)`;
  return (
    <div
      className={styles.layoutBranch}
      style={
        node.direction === 'row'
          ? { gridTemplateColumns: tracks }
          : { gridTemplateRows: tracks }
      }
    >
      {node.children.map((child) => (
        <BannerLayoutTree key={child.id} node={child} renderRegion={renderRegion} />
      ))}
    </div>
  );
}

function RegionSlider({
  region,
  sectionSettings,
  items,
  locale,
  eager,
}: {
  region: BannerRegionNode;
  sectionSettings: PageBuilderSectionSettings;
  items: NormalizedBanner[];
  locale: string;
  eager: boolean;
}) {
  const config: PageBuilderSectionSettings = {
    ...sectionSettings,
    ...region.settings,
  };
  const slides = config.display === 'single' ? items.slice(0, 1) : items;

  return (
    <div
      data-gs-banner-region="" className={styles.multiBannerRegion}
      role="group"
      aria-label={region.label}
      style={
        {
          '--region-fit': config.fit || 'cover',
          '--region-position': config.imagePosition || 'center',
        } as React.CSSProperties
      }
    >
      {slides.length > 0 ? (
        <SliderController items={slides} settings={config} locale={locale} eager={eager} isMultiTile />
      ) : (
        <div className={styles.emptyBannerRegion} aria-hidden="true" />
      )}
    </div>
  );
}

export function PageBuilderBanner({ section, banners, locale, eager = false }: PageBuilderBannerProps) {
  const settings = section.settings || {};
  const wrapClass = settings.width === 'center' ? styles.centerWrap : styles.fullWrap;
  const fitStyle = {
    '--region-fit': settings.fit || 'cover',
    '--region-position': settings.imagePosition || 'center',
  } as React.CSSProperties;

  if (!banners.length) return null;

  if (settings.presentation === 'multi' && settings.bannerLayout) {
    const tree = settings.bannerLayout;
    return (
      <div className={wrapClass}>
        <div
          className={styles.multiBannerGrid}
          data-mobile-layout={settings.mobileLayout || 'stack'}
          dir="ltr"
          style={
            {
              '--multi-height': `${settings.multiHeight || 480}px`,
              '--multi-gap': `${settings.multiGap ?? 16}px`,
              '--multi-radius': `${settings.multiRadius ?? 10}px`,
              '--mobile-region-height': `${settings.mobileRegionHeight || 260}px`,
            } as React.CSSProperties
          }
        >
          <BannerLayoutTree
            node={tree}
            renderRegion={(region) => (
              <RegionSlider
                key={region.id}
                region={region}
                sectionSettings={settings}
                items={bannersForRegion(banners, region.id, tree)}
                locale={locale}
                eager={eager && region.id === banners[0].regionId}
              />
            )}
          />
        </div>
      </div>
    );
  }

  if (settings.layout === 'two-column') {
    return (
      <div className={wrapClass} style={fitStyle}>
        <div className={styles.twoColumnBanners}>
          {banners.map((item, index) => (
            <BannerVisual key={item.id} item={item} settings={settings} locale={locale} eager={eager && index === 0} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={wrapClass} style={fitStyle}>
      <SliderController items={banners} settings={settings} locale={locale} eager={eager} />
    </div>
  );
}

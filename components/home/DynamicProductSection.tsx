'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import type { Product } from '@/types/product';
import { ProductCard } from '@/components/ui/product-card';

interface DynamicProductSectionProps {
  cardTemplateId?: string;
  title?: string;
  products: Product[];
  layout?: 'grid' | 'compact' | 'rail' | string;
  locale: string;
  viewMorePath?: string;
  showColors?: boolean;
  showSizes?: boolean;
}

export function DynamicProductSection({
  cardTemplateId,
  title,
  products,
  layout = 'grid',
  locale,
  viewMorePath,
  showColors = true,
  showSizes = false,
}: DynamicProductSectionProps) {
  const railRef = useRef<HTMLDivElement>(null);
  const isArabic = locale === 'ar';

  if (!products.length) return null;

  const scrollRail = (direction: number) => {
    const el = railRef.current;
    if (!el) return;
    const sign = getComputedStyle(el).direction === 'rtl' ? -1 : 1;
    el.scrollBy({
      left: direction * sign * Math.max(260, el.clientWidth * 0.75),
      behavior: 'smooth',
    });
  };

  return (
    <div className="w-full">
      <div className="flex flex-col items-center gap-2 mb-7 md:flex-row md:items-end md:justify-between" data-gs-section-head="">
        {title ? (
          <h2 data-gs-section-heading="" dir="auto" className="text-2xl md:text-3xl font-bold flex-1">
            {title}
          </h2>
        ) : (
          <div className="flex-1" />
        )}

        <div className="flex items-center gap-3 flex-shrink-0">
          {viewMorePath && (
            <Link
              href={`/${locale}${viewMorePath}`}
              className="inline-flex items-center gap-1.5 text-sm font-medium underline underline-offset-4 hover:opacity-75 transition-opacity whitespace-nowrap"
            >
              <span>{isArabic ? 'عرض الكل' : 'View all'}</span>
              <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
            </Link>
          )}

          {layout === 'rail' && products.length > 2 && (
            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                type="button"
                onClick={() => scrollRail(-1)}
                aria-label="Scroll products left"
                className="w-9 h-9 rounded-full border border-current/30 flex items-center justify-center hover:bg-black/5 transition-colors"
              >
                <ChevronLeft className="w-4 h-4 rtl:rotate-180" />
              </button>
              <button
                type="button"
                onClick={() => scrollRail(1)}
                aria-label="Scroll products right"
                className="w-9 h-9 rounded-full border border-current/30 flex items-center justify-center hover:bg-black/5 transition-colors"
              >
                <ChevronRight className="w-4 h-4 rtl:rotate-180" />
              </button>
            </div>
          )}
        </div>
      </div>

      {layout === 'rail' ? (
        <div
          ref={railRef}
          data-gs-rail=""
          className="flex gap-4 md:gap-6 overflow-x-auto snap-x snap-mandatory pb-4 scrollbar-hide"
          style={{ scrollbarWidth: 'none' }}
        >
          {products.map((product, index) => (
            <div
              key={product.id}
              className="flex-shrink-0 w-[68%] sm:w-[44%] md:w-[30%] lg:w-[24%] snap-start"
            >
              <ProductCard cardTemplateId={cardTemplateId}
                product={product}
                locale={locale}
                priority={index < 4}
                showColors={showColors}
                showSizes={showSizes}
              />
            </div>
          ))}
        </div>
      ) : layout === 'compact' ? (
        <div data-gs-compact-grid="" className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
          {products.map((product, index) => (
            <ProductCard cardTemplateId={cardTemplateId}
              key={product.id}
              product={product}
              locale={locale}
              priority={index < 4}
              showColors={showColors}
              showSizes={showSizes}
              compact
            />
          ))}
        </div>
      ) : (
        <div data-gs-product-grid="" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {products.map((product, index) => (
            <ProductCard cardTemplateId={cardTemplateId}
              key={product.id}
              product={product}
              locale={locale}
              priority={index < 4}
              showColors={showColors}
              showSizes={showSizes}
            />
          ))}
        </div>
      )}
    </div>
  );
}

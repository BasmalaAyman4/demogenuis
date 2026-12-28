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
    <div className="container mx-auto px-4 py-10">
      <div className="flex items-center justify-between gap-4 mb-8">
        {title ? (
          <h2 data-gs-section-heading="" dir="auto" className="text-2xl md:text-3xl font-bold flex-1 text-center">
            {title}
          </h2>
        ) : (
          <div className="flex-1" />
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

      {layout === 'rail' ? (
        <div
          ref={railRef}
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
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

      {viewMorePath && (
        <div className="flex justify-center mt-8">
          <Link
            href={`/${locale}${viewMorePath}`}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg border border-current/25 font-medium text-sm hover:opacity-80 transition-opacity"
          >
            <span>{isArabic ? 'عرض المزيد' : 'View More'}</span>
            <ArrowRight className="w-4 h-4 rtl:rotate-180" />
          </Link>
        </div>
      )}
    </div>
  );
}

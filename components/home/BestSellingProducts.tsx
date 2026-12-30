// components/home/BestSellingProducts.tsx
'use client';

import { useState, useMemo, useCallback } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { Product } from '@/types/product';
import { ProductCard } from '@/components/ui/product-card';

interface Category {
  categoryId: number;
  categoryName: string;
  item: Product[];
}

interface BestSellingProductsProps {
  categories: Category[];
  locale: string;
  title?: string;
  cardTemplateId?: string;
  layout?: string;
  limit?: number;
}

export function BestSellingProducts({
  categories,
  locale,
  title,
  cardTemplateId,
  layout = 'grid',
  limit = 8,
}: BestSellingProductsProps) {
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const isArabic = locale === 'ar';

  const allProducts = useMemo(() => categories.flatMap((cat) => cat.item || []), [categories]);

  const displayedProducts = useMemo(() => {
    const source =
      selectedCategory === null
        ? allProducts
        : categories.find((cat) => cat.categoryId === selectedCategory)?.item || [];
    return limit > 0 ? source.slice(0, limit) : source;
  }, [selectedCategory, categories, allProducts, limit]);

  const handleCategoryChange = useCallback((categoryId: number | null) => {
    setSelectedCategory(categoryId);
  }, []);

  if (!displayedProducts.length && !categories.length) return null;

  const heading = title || (isArabic ? 'الأكثر مبيعاً' : 'Best sellers');

  return (
    <div className="w-full">
      <div
        data-gs-section-head=""
        className="flex flex-col items-center gap-2 mb-6 md:flex-row md:items-end md:justify-between"
      >
        <h2 data-gs-section-heading="" dir="auto" className="text-2xl md:text-3xl font-bold flex-1">
          {heading}
        </h2>
        <Link
          href={`/${locale}/bestSeller`}
          className="inline-flex items-center gap-1.5 text-sm font-medium underline underline-offset-4 hover:opacity-75 transition-opacity whitespace-nowrap"
        >
          <span>{isArabic ? 'عرض الكل' : 'View all'}</span>
          <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
        </Link>
      </div>

      {categories.length > 1 && (
        <div className="flex flex-wrap items-center justify-center gap-2 mb-7">
          <button
            type="button"
            onClick={() => handleCategoryChange(null)}
            className="px-4 py-1.5 text-xs md:text-sm font-semibold transition-all cursor-pointer border"
            style={{
              borderRadius: 'var(--gs-radius, 999px)',
              background:
                selectedCategory === null
                  ? 'var(--site-primary, #253d31)'
                  : 'transparent',
              color:
                selectedCategory === null
                  ? 'var(--on-accent, #ffffff)'
                  : 'inherit',
              borderColor:
                selectedCategory === null
                  ? 'var(--site-primary, #253d31)'
                  : 'color-mix(in srgb, currentColor 22%, transparent)',
            }}
          >
            {isArabic ? 'الكل' : 'All'}
          </button>
          {categories.map((category) => {
            const active = selectedCategory === category.categoryId;
            return (
              <button
                key={category.categoryId}
                type="button"
                onClick={() => handleCategoryChange(category.categoryId)}
                className="px-4 py-1.5 text-xs md:text-sm font-semibold transition-all cursor-pointer border"
                style={{
                  borderRadius: 'var(--gs-radius, 999px)',
                  background: active ? 'var(--site-primary, #253d31)' : 'transparent',
                  color: active ? 'var(--on-accent, #ffffff)' : 'inherit',
                  borderColor: active
                    ? 'var(--site-primary, #253d31)'
                    : 'color-mix(in srgb, currentColor 22%, transparent)',
                }}
              >
                {category.categoryName}
              </button>
            );
          })}
        </div>
      )}

      {layout === 'rail' ? (
        <div
          data-gs-rail=""
          className="flex gap-4 md:gap-6 overflow-x-auto snap-x snap-mandatory pb-4 scrollbar-hide"
          style={{ scrollbarWidth: 'none' }}
        >
          {displayedProducts.map((product, index) => (
            <div
              key={`${selectedCategory ?? 'all'}-${product.id || product.itemCode}-${index}`}
              className="flex-shrink-0 w-[68%] sm:w-[44%] md:w-[30%] lg:w-[24%] snap-start"
            >
              <ProductCard
                cardTemplateId={cardTemplateId}
                product={product}
                locale={locale}
                priority={index < 4}
              />
            </div>
          ))}
        </div>
      ) : (
        <div
          data-gs-product-grid=""
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6"
        >
          {displayedProducts.map((product, index) => (
            <ProductCard
              key={`${selectedCategory ?? 'all'}-${product.id || product.itemCode}-${index}`}
              cardTemplateId={cardTemplateId}
              product={product}
              locale={locale}
              priority={index < 4}
            />
          ))}
        </div>
      )}
    </div>
  );
}

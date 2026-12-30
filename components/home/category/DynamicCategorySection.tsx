'use client';

import React, { useRef, useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export interface CategoryItem {
  typeId: number | string;
  typeName: string;
  typePic?: string | null;
  productNo?: number;
}

interface DynamicCategorySectionProps {
  categories: CategoryItem[];
  layout?: string;
  displayMode?: string;
  title?: string;
  locale: string;
}

function CategoryTile({
  category,
  layout,
  locale,
}: {
  category: CategoryItem;
  layout: string;
  locale: string;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const isEditorial = layout === 'editorial';
  const isCircles = layout === 'circles';

  return (
    <Link
      href={`/${locale}/category/${category.typeId}`}
      className="group block min-w-0 text-center"
    >
      <div
        className={`relative overflow-hidden ${
          isCircles
            ? 'rounded-full aspect-square bg-black/5'
            : isEditorial
            ? 'aspect-[0.95] bg-[#867d70]'
            : 'rounded-lg aspect-[1.1] bg-black/5'
        }`}
      >
        {category.typePic && !imgFailed ? (
          <Image
            src={category.typePic}
            alt={category.typeName || 'Category'}
            fill
            unoptimized
            sizes="(max-width: 768px) 50vw, 25vw"
            onError={() => setImgFailed(true)}
            className="object-cover motion-safe:transition-transform motion-safe:duration-250 motion-safe:group-hover:scale-[1.025]"
          />
        ) : !isEditorial ? (
          <div className="w-full h-full flex items-center justify-center text-xs opacity-60 p-4">
            {category.typeName}
          </div>
        ) : null}

        {isEditorial && (
          <>
            <div className="absolute inset-0 bg-black/[0.08]" />
            <div className="absolute inset-0 flex items-center justify-center p-4">
              <strong
                dir="auto"
                className="text-white text-sm md:text-[clamp(14px,2vw,21px)] font-extrabold uppercase drop-shadow"
              >
                {category.typeName}
              </strong>
            </div>
          </>
        )}
      </div>

      {!isEditorial && (
        <div className="pt-3 px-1">
          <strong dir="auto" className="block text-sm md:text-base font-semibold leading-snug">
            {category.typeName}
          </strong>
          {typeof category.productNo === 'number' && category.productNo > 0 && (
            <span className="block text-xs opacity-65 mt-0.5">
              {category.productNo} {locale === 'ar' ? 'منتج' : 'Products'}
            </span>
          )}
        </div>
      )}
    </Link>
  );
}

export function DynamicCategorySection({
  categories,
  layout = 'circles',
  displayMode = 'grid',
  title,
  locale,
}: DynamicCategorySectionProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  const effectiveLayout = ['circles', 'cards', 'editorial'].includes(layout) ? layout : 'circles';
  const isSlider = categories.length > 4 && displayMode === 'slider';
  const isEditorial = effectiveLayout === 'editorial';

  const updateEdges = useCallback(() => {
    const el = viewportRef.current;
    if (!el) return;
    const pos = Math.abs(el.scrollLeft);
    const next = {
      start: pos <= 2,
      end: pos >= el.scrollWidth - el.clientWidth - 2,
    };
    setEdges((previous) => previous.start === next.start && previous.end === next.end ? previous : next);
  }, []);

  useEffect(() => {
    if (!isSlider) return;
    updateEdges();
    const el = viewportRef.current;
    if (!el) return;
    const observer = new ResizeObserver(updateEdges);
    observer.observe(el);
    return () => observer.disconnect();
  }, [isSlider, categories.length, updateEdges]);

  const scroll = (direction: number) => {
    const el = viewportRef.current;
    if (!el) return;
    const sign = getComputedStyle(el).direction === 'rtl' ? -1 : 1;
    el.scrollBy({
      left: direction * sign * el.clientWidth,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  };

  if (!categories.length) return null;

  return (
    <div className="w-full">
      {title && (
        <h2 data-gs-section-heading=""
          dir="auto"
          className={`font-bold ${
            isEditorial ? 'p-[18px] md:p-6 text-xl tracking-[-0.5px]' : 'text-2xl md:text-3xl mb-6'
          }`}
        >
          {title}
        </h2>
      )}

      {isSlider ? (
        <div>
          <div
            ref={viewportRef}
            onScroll={updateEdges}
            tabIndex={0}
            data-gs-category-rail=""
            aria-label={locale === 'ar' ? 'تصفح الأقسام' : 'Browse categories'}
            className={`grid grid-flow-col auto-cols-[calc((100%-var(--category-gap))/2)] md:auto-cols-[calc((100%-3*var(--category-gap))/4)] gap-[var(--category-gap)] overflow-x-auto overscroll-x-contain snap-x snap-mandatory ${
              isEditorial ? '[--category-gap:1px]' : '[--category-gap:16px] pb-2'
            }`}
            style={{ scrollbarWidth: 'none' }}
          >
            {categories.map((cat) => (
              <div key={cat.typeId} className="snap-start">
                <CategoryTile category={cat} layout={effectiveLayout} locale={locale} />
              </div>
            ))}
          </div>

          <div className="flex items-center justify-center gap-4 pt-4">
            <button
              type="button"
              disabled={edges.start}
              onClick={() => scroll(-1)}
              aria-label="Previous categories"
              className="w-9 h-9 rounded-full border border-current flex items-center justify-center disabled:opacity-25 transition-opacity"
            >
              <ChevronLeft className="w-4 h-4 rtl:rotate-180" />
            </button>
            <span className="text-xs opacity-65">
              {categories.length} {locale === 'ar' ? 'أقسام' : 'categories'}
            </span>
            <button
              type="button"
              disabled={edges.end}
              onClick={() => scroll(1)}
              aria-label="Next categories"
              className="w-9 h-9 rounded-full border border-current flex items-center justify-center disabled:opacity-25 transition-opacity"
            >
              <ChevronRight className="w-4 h-4 rtl:rotate-180" />
            </button>
          </div>
        </div>
      ) : (
        <div
          style={{
            '--category-count': categories.length,
            '--category-mobile-columns': Math.min(2, categories.length),
            '--category-columns': Math.min(effectiveLayout === 'circles' ? 6 : 4, categories.length),
          } as React.CSSProperties}
          data-gs-category-grid="" className={`grid grid-cols-[repeat(var(--category-mobile-columns),minmax(0,1fr))] md:grid-cols-[repeat(var(--category-columns),minmax(0,1fr))] ${
            isEditorial ? 'gap-[1px]' : 'gap-4 md:gap-6'
          }`}
        >
          {categories.map((cat) => (
            <CategoryTile key={cat.typeId} category={cat} layout={effectiveLayout} locale={locale} />
          ))}
        </div>
      )}
    </div>
  );
}

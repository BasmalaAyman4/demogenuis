// components/product/product-card.tsx
'use client';

import { useState, useCallback, memo, useRef, useMemo } from 'react';
import Link from 'next/link';
import { ShoppingCart } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import type { Product } from '@/types/product';
import { ProductImage } from '../product/product-image';
import { SizeSelector } from '../product/size-selector';
import { ProductActions } from '../product/product-actions';
import { ColorSelector } from '../product/color-selector';
import { useSession } from '@/hooks/useSession';
import { useCart as useCartHook } from '@/hooks/useCart';
import { useCart } from '@/contexts/CartContext';
import { useFavorites } from '@/contexts/FavoritesContext';
import { useFlyToCart } from '@/hooks/useFlyToCart';

import Card from '@/components/shared/builders/Card';
import { useCardDesign } from '@/components/shared/builders/CardLibrary';
import { useRouter } from 'next/navigation';

interface CardSelection {
    color?: number;
    size?: number;
    price: number;
    quantity: number;
    element: HTMLElement | null;
    buy: boolean;
    after: string;
}

interface ProductCardProps {
    listingLayout?: string;
    cardTemplateId?: string;
    product: Product;
    locale: string;
    priority?: boolean;
    showActions?: boolean;
    showColors?: boolean;
    showSizes?: boolean;
    compact?: boolean;
}

export const ProductCard = memo(function ProductCard({
    listingLayout, cardTemplateId,
    product,
    locale,
    priority = false,
    showActions = true,
    showColors: allowColors = true,
    showSizes: alwaysShowSizes = false,
    compact = false,
}: ProductCardProps) {
    const { template, mobile } = useCardDesign(cardTemplateId, undefined);
    const router = useRouter();
    const imageRef = useRef<HTMLDivElement>(null!);
    const { session } = useSession();

    const colors = Array.isArray(product.colors) ? product.colors : [];
    const [selectedColorId, setSelectedColorId] = useState(colors[0]?.itemColor);
    const [selectedSize, setSelectedSize] = useState<number | undefined>();
    const [showSizes, setShowSizes] = useState(false);

    const isArabic = locale === 'ar';
    const productName = (isArabic ? product.itemNameA : product.itemNameE) || product.itemName || '';

    // Memoize selected color to prevent recalculation
    const selectedColor = useMemo(
        () => colors.find(c => c.itemColor === selectedColorId),
        [colors, selectedColorId]
    );

    // Memoize images array to prevent reference changes
    const images = useMemo(
        () => selectedColor?.images || (product.twoImages && product.twoImages.length > 0 ? product.twoImages : (product.mainPic ? [product.mainPic] : [])),
        [selectedColor?.images, product.twoImages, product.mainPic]
    );

    // Memoize available sizes
    const availableSizes = useMemo(
        () => selectedColor?.sizesCode || [],
        [selectedColor?.sizesCode]
    );

    const originalPrice = Number(product.originalPrice || product.price || 0);
    const hasDiscount = Boolean(
        product.hasDeal || 
        (typeof product.discount === 'number' && product.discount > 0) || 
        (product.dealPrice && originalPrice && product.dealPrice < originalPrice)
    );
    const displayPrice = hasDiscount && product.dealPrice ? Number(product.dealPrice) : (Number(product.price) || originalPrice);
    const discountPercent = originalPrice > displayPrice && originalPrice > 0 
        ? Math.round(((originalPrice - displayPrice) / originalPrice) * 100) 
        : (product.discount || 0);

    // Hooks
    const { addToCart, isLoading: isAddingToCart } = useCartHook(locale);
    const { incrementCount } = useCart();
    const { isFavorite, toggleFavorite, isLoading: isFavoriteLoading } = useFavorites();
    const { flyToCart } = useFlyToCart();

    // Check if product is favorite
    const productIsFavorite = isFavorite(product.itemCode);

    const submitCart = useCallback(async (choice?: CardSelection) => {
        if (!session) {
            toast.error(isArabic ? 'يرجى تسجيل الدخول أولاً' : 'Please login first', {
                duration: 800,
                description: isArabic
                    ? 'قم بتسجيل الدخول للمتابعة'
                    : 'Sign in to continue shopping',
            });
            return;
        }

        if (!choice && !selectedSize && availableSizes.length > 0) {
            setShowSizes(true);
            toast.info(isArabic ? 'الرجاء اختيار المقاس' : 'Please select a size', {
                duration: 500,
            });
            return;
        }

        const success = await addToCart({
            itemCode: product.id || product.itemCode,
            itemColor: choice?.color ?? selectedColorId,
            itemSize: choice ? choice.size : selectedSize,
            price: choice?.price ?? displayPrice,
            quantity: choice?.quantity ?? 1,
        });

        if (success) {
            flyToCart(choice?.element ?? imageRef.current);
            if (choice?.buy) router.push('/' + locale + '/checkout');
            else if (choice?.after === 'cart_page') router.push('/' + locale + '/cart');
            else if (choice?.after === 'toast') toast.success(isArabic ? 'تمت الإضافة للسلة' : 'Added to cart');
            incrementCount();
            setShowSizes(false);
            setSelectedSize(undefined);
        }
        return success;
    }, [
        router, locale, session,
        product.id,
        product.itemCode,
        selectedColorId,
        selectedSize,
        availableSizes.length,
        displayPrice,
        isArabic,
        addToCart,
        flyToCart,
        incrementCount,
    ]);

    const handleToggleFavorite = useCallback(async () => {
        if (!session) {
            toast.error(isArabic ? 'يرجى تسجيل الدخول أولاً' : 'Please login first', {
                duration: 2000,
                description: isArabic
                    ? 'قم بتسجيل الدخول لإضافة المنتجات إلى المفضلة'
                    : 'Sign in to save favorites',
            });
            return;
        }

        await toggleFavorite(product.itemCode);
    }, [session, toggleFavorite, product.itemCode, isArabic]);

    // Optimized color change handler
    const handleColorChange = useCallback((colorId: number) => {
        setSelectedColorId(colorId);
        setSelectedSize(undefined);
        setShowSizes(false);
    }, []);

    const handleAddToCart = () => submitCart();
    if (template) {
        const view = () => router.push('/' + locale + '/product/' + encodeURIComponent(product.itemCode));
        return <Card listingLayout={listingLayout} apiBase={process.env.NEXT_PUBLIC_API_URL + '/api'} template={template} product={product} locale={locale} mobile={mobile} priority={priority}
            actions={{view, favorite: productIsFavorite, toggle: handleToggleFavorite, busy: isAddingToCart,
                add: (choice: CardSelection) => {
                    if (!choice.color || !Number.isFinite(choice.price)) { view(); return false; }
                    return submitCart(choice);
                }}} />;
    }

    return (
        <motion.article
            className={`group relative bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow text-gray-900 ${
                compact ? 'grid grid-cols-[120px_1fr] sm:grid-cols-[140px_1fr] items-center' : ''
            }`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            layout
        >
            <Link href={`/${locale}/product/${product.itemCode}`} className={`block relative ${compact ? 'h-full' : ''}`}>
                <ProductImage
                    images={images}
                    alt={productName}
                    priority={priority}
                    imageRef={imageRef}
                    disableHover={colors.length < 1}
                />
            </Link>

            {showActions && !compact && (
                <ProductActions
                    isFavorite={productIsFavorite}
                    onToggleFavorite={handleToggleFavorite}
                    onQuickView={() => { }}
                    isAuthenticated={!!session}
                    loading={isFavoriteLoading}
                />
            )}

            {hasDiscount && discountPercent > 0 && (
                <motion.div
                    className="absolute top-3 left-3 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded z-10"
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ duration: 0.5, type: 'spring' }}
                >
                    -{discountPercent}%
                </motion.div>
            )}

            <div className="p-4 space-y-3 min-w-0">
                <Link href={`/${locale}/product/${product.itemCode}`}>
                    <h3 className={`text-sm font-medium text-gray-900 line-clamp-2 hover:text-gray-600 transition-colors ${compact ? '' : 'min-h-[2.5rem]'}`}>
                        {productName}
                    </h3>
                </Link>

                <div className="flex items-center gap-2">
                    <span className="text-xs sm:text-sm md:text-base font-bold text-gray-900">
                        EGP {displayPrice.toFixed(2)}
                    </span>
                    {hasDiscount && originalPrice > displayPrice && (
                        <span className="text-xs sm:text-sm md:text-base text-gray-500 line-through">
                            EGP {originalPrice.toFixed(2)}
                        </span>
                    )}
                </div>

                {allowColors && colors.length > 0 && (
                    <ColorSelector
                        colors={colors}
                        selectedColorId={selectedColorId}
                        onColorChange={handleColorChange}
                    />
                )}

                <AnimatePresence>
                    {(showSizes || alwaysShowSizes) && availableSizes.length > 0 && (
                        <motion.div
                            className="space-y-2"
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.3 }}
                        >
                            <label className="text-xs font-medium text-gray-700">
                                {isArabic ? 'اختر المقاس' : 'Select Size'}
                            </label>
                            <SizeSelector
                                sizes={availableSizes}
                                selectedSize={selectedSize}
                                onSizeChange={setSelectedSize}
                            />
                        </motion.div>
                    )}
                </AnimatePresence>

                <motion.button
                    type="button"
                    onClick={handleAddToCart}
                    disabled={isAddingToCart}
                    className="w-full bg-white border border-gray-900 text-gray-900 py-2.5 sm:py-3 rounded-lg 
                        hover:bg-black hover:text-white transition-colors duration-200 
                        flex items-center justify-center gap-2 font-medium 
                        disabled:opacity-50 disabled:cursor-not-allowed
                        text-xs sm:text-sm md:text-base"
                    whileHover={{ scale: isAddingToCart ? 1 : 1.02 }}
                    whileTap={{ scale: isAddingToCart ? 1 : 0.98 }}
                >
                    <ShoppingCart size={18} />
                    {showSizes
                        ? (isArabic ? 'أضف إلى السلة' : 'Add To Cart')
                        : (isArabic ? 'سريعا إلى السلة' : 'Quick To Cart')}
                </motion.button>
            </div>
        </motion.article>
    );
});

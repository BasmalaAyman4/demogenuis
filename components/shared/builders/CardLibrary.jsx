'use client';
import { createContext, useContext, useSyncExternalStore } from 'react';
import Card from './Card';
import { useFavorites } from '@/contexts/FavoritesContext';
import { useCart as useCartHook } from '@/hooks/useCart';
import { useCart } from '@/contexts/CartContext';
import { useFlyToCart } from '@/hooks/useFlyToCart';
import { usePathname, useRouter } from 'next/navigation';
import { resolveCard } from './cardModel';

const Library = createContext(null);
const query = '(max-width: 767px)';
function subscribe(listener) {
  const device = window.matchMedia(query);
  device.addEventListener('change',listener);
  return () => device.removeEventListener('change',listener);
}
export function CardLibrary({library,children,homeCardId}) {
  const mobile = useSyncExternalStore(subscribe,()=>window.matchMedia(query).matches,()=>false);
  const path = usePathname().split('/')[2] || 'home';
  const type = path==='dealOfDay' ? 'offers' : path;
  return <Library.Provider value={{library,mobile,type,homeCardId}}>{children}</Library.Provider>;
}
export function useCardDesign(sectionId,pageId) {
  const {library,mobile,type,homeCardId} = useContext(Library) || {};
  return {template:resolveCard(library,sectionId,pageId || (type==='home' ? homeCardId : undefined),type),mobile};
}

// Search and favorites fetch variant inventory lazily inside Card when shoppers click Add to cart.
export function SummaryCard({product, locale, template, mobile, listingLayout=undefined}) {
  const router = useRouter();
  const {isFavorite, toggleFavorite} = useFavorites();
  const {addToCart, isLoading} = useCartHook(locale);
  const {afterAdd} = useCart();
  const {flyToCart} = useFlyToCart();
  const ar = locale === 'ar';
  const productName = (ar ? product.itemNameA : product.itemNameE) || product.itemName || '';
  const view = () => router.push('/' + locale + '/product/' + encodeURIComponent(product.itemCode));
  const add = async (choice) => {
    if (!choice?.color || !Number.isFinite(choice.price)) {
      view();
      return false;
    }
    const ok = await addToCart({
      itemName: productName,
      productPic: choice.productPic || product.mainPic,
      colorName: choice.colorName,
      sizeName: choice.sizeName,
      itemCode: product.itemCode || product.id,
      itemColor: choice.color,
      itemSize: choice.size,
      price: choice.price,
      quantity: choice.quantity ?? 1,
    });
    if (ok) {
      if (choice.element) flyToCart(choice.element);
      afterAdd(choice.buy ? 'buy' : choice.after);
    }
    return ok;
  };
  return <Card listingLayout={listingLayout} apiBase={process.env.NEXT_PUBLIC_API_URL + '/api'} template={template} mobile={mobile} product={product} locale={locale}
    actions={{view, add, busy:isLoading, favorite:isFavorite(product.itemCode), toggle:()=>toggleFavorite(product.itemCode)}}/>;
}

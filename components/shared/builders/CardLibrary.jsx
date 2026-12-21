'use client';
import { createContext, useContext, useSyncExternalStore } from 'react';
import Card from './Card';
import { useFavorites } from '@/contexts/FavoritesContext';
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

// Search and favorites return summaries without the size/stock combinations
// needed to add safely. Complete purchases on the product page.
export function SummaryCard({product, locale, template, mobile, listingLayout=undefined}) {
  const router = useRouter();
  const {isFavorite, toggleFavorite} = useFavorites();
  const view = () => router.push('/' + locale + '/product/' + encodeURIComponent(product.itemCode));
  return <Card listingLayout={listingLayout} apiBase={process.env.NEXT_PUBLIC_API_URL + '/api'} template={template} mobile={mobile} product={product} locale={locale}
    actions={{view, add:view, favorite:isFavorite(product.itemCode), toggle:()=>toggleFavorite(product.itemCode)}}/>;
}

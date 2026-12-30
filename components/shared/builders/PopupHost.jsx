'use client';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { matchPopupsForContext } from './popupModel.mjs';
import PopupSurface from './PopupSurface';

const LISTING_PREFIXES = ['/category', '/deals', '/dealOfDay', '/bestseller', '/newarrival', '/wishlist', '/brands'];

function detectPageContext(pathname = '') {
  const clean = pathname.replace(/^\/(ar|en)(?=\/|$)/, '') || '/';
  if (clean === '/') return { pageType: 'Home', customSlug: '' };
  if (clean.startsWith('/checkout')) return { pageType: 'Checkout', customSlug: '' };
  if (clean.startsWith('/cart')) return { pageType: 'Cart', customSlug: '' };
  if (clean.startsWith('/search')) return { pageType: 'Search Results', customSlug: '' };
  if (clean.startsWith('/account') || clean.startsWith('/profile') || clean.startsWith('/signin')) {
    return { pageType: 'My Account', customSlug: '' };
  }
  if (clean.startsWith('/pages/')) {
    return { pageType: 'Custom Pages', customSlug: clean.replace('/pages/', '').split('/')[0] || '' };
  }
  if (clean.startsWith('/product/') || clean.startsWith('/items/')) {
    return { pageType: 'Product Details', customSlug: '' };
  }
  if (LISTING_PREFIXES.some((prefix) => clean === prefix || clean.startsWith(prefix + '/'))) {
    return { pageType: 'Product Listing', customSlug: '' };
  }
  const single = clean.match(/^\/([a-z0-9-]+)\/?$/i);
  if (single) {
    return { pageType: 'Custom Pages', customSlug: single[1].toLowerCase() };
  }
  return { pageType: 'Product Listing', customSlug: '' };
}

function wasDismissed(popup) {
  if (typeof window === 'undefined') return false;
  const key = `gs-popup-${popup.id}`;
  try {
    if (popup.frequency === 'Every Visit') return false;
    if (popup.frequency === 'Once Per Session') return !!sessionStorage.getItem(key);
    const saved = Number(localStorage.getItem(key) || 0);
    if (!saved) return false;
    if (popup.frequency === 'Once Per Visitor' || popup.frequency === 'Until Action Completed') return true;
    if (popup.frequency === 'Once Per Day') return Date.now() - saved < 86400000;
    if (popup.frequency === 'Custom Interval') return Date.now() - saved < (popup.intervalHours || 24) * 3600000;
  } catch {
    return false;
  }
  return false;
}

function markSeen(popup) {
  if (typeof window === 'undefined') return;
  const key = `gs-popup-${popup.id}`;
  try {
    if (popup.frequency === 'Once Per Session') sessionStorage.setItem(key, '1');
    else localStorage.setItem(key, String(Date.now()));
  } catch {
    // ignore storage errors
  }
}

export default function PopupHost({ popups = [], locale = 'en', storeName = '' }) {
  const pathname = usePathname();
  const [openId, setOpenId] = useState(null);

  useEffect(() => {
    if (!Array.isArray(popups) || !popups.length) return undefined;
    const isMobile = typeof window !== 'undefined' && window.innerWidth <= 768;
    const device = isMobile ? 'Mobile' : 'Desktop';
    const ctx = detectPageContext(pathname);
    const eligible = matchPopupsForContext(popups, { ...ctx, device, locale }).filter((p) => !wasDismissed(p));
    if (!eligible.length) {
      setOpenId(null);
      return undefined;
    }
    const candidate = eligible[0];
    const delayMs = candidate.triggers?.includes('Page Load')
      ? 300
      : candidate.triggers?.includes('Time Delay')
        ? Math.max(1000, (candidate.delaySeconds || 5) * 1000)
        : 0;
    if (!delayMs) return undefined;
    const timer = setTimeout(() => setOpenId(candidate.id), delayMs);
    return () => clearTimeout(timer);
  }, [pathname, popups, locale]);

  useEffect(() => {
    if (!openId) return undefined;
    const active = popups.find((p) => p.id === openId);
    if (!active?.closeMethods?.escKey) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        markSeen(active);
        setOpenId(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [openId, popups]);

  const activePopup = popups.find((p) => p.id === openId);
  if (!activePopup) return null;

  return (
    <PopupSurface
      popup={activePopup}
      locale={locale}
      device={typeof window !== 'undefined' && window.innerWidth <= 768 ? 'mobile' : 'desktop'}
      storeName={storeName}
      onClose={() => {
        markSeen(activePopup);
        setOpenId(null);
      }}
      onAction={() => {
        markSeen(activePopup);
        setOpenId(null);
      }}
    />
  );
}

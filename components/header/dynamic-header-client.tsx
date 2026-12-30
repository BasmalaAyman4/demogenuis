'use client';
import {Counter} from '@/components/shared/builders/CommerceExtras'
import {subtotal} from '@/components/shared/builders/commerceModel.mjs'
import { searchDestination } from '@/components/shared/builders/searchModel.mjs';
import {StoreSearch,useSearchTemplate} from '@/components/shared/builders/StoreSearch';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import {
  Search,
  Heart,
  ShoppingCart,
  User,
  Menu,
  X,
  Sun,
  Moon,
  LayoutGrid,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useSession } from '@/hooks/useSession';
import { useCart } from '@/contexts/CartContext';
import { useFavorites } from '@/contexts/FavoritesContext';
import { useStoreTheme } from '@/components/theme/StoreThemeProvider';
import { LanguageSwitcher } from './language-switcher';
import {
  localizeRelativeLink,
  safeLink,
  type HeaderAnnouncementConfig,
  type HeaderNavItem,
  type HeaderNavbarConfig,
} from '@/lib/page-builder-helpers';
import type { Locale } from '@/lib/i18n/config';

export type { HeaderNavItem, HeaderNavbarConfig };

export interface HeaderCategory {
  typeId: number | string;
  typeName: string;
}

interface DynamicHeaderClientProps {
  order: string[];
  announcement?: HeaderAnnouncementConfig | null;
  navbar?: HeaderNavbarConfig | null;
  categories?: HeaderCategory[];
  canOverlay?: boolean;
  locale: Locale;
}

export function DynamicHeaderClient({
  order,
  announcement,
  navbar,
  categories = [],
  canOverlay = false,
  locale,
}: DynamicHeaderClientProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { isAuthenticated, loading: sessionLoading } = useSession();
  const { cartCount,cartData, design:cartDesign } = useCart();
  const { favoritesData } = useFavorites();
  const { appearance, mode, palette, onAccent, toggleMode } = useStoreTheme();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const searchTemplate=useSearchTemplate(navbar?.searchTemplateId);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [failedLogo, setFailedLogo] = useState('');
  const searchPopoverRef = useRef<HTMLDivElement>(null);

  const isArabic = locale === 'ar';
  const isHomePage = pathname === `/${locale}` || pathname === `/${locale}/` || pathname === '/';
  const isOverlay = Boolean(
    canOverlay &&
      isHomePage &&
      navbar?.placement === 'overlay' &&
      navbar?.visible !== false &&
      order.includes('navbar')
  );

  useEffect(() => {
    setMobileMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    function handleOutside(event: MouseEvent) {
      if (searchPopoverRef.current && !searchPopoverRef.current.contains(event.target as Node)) {
        setSearchOpen(false);
      }
    }
    if (searchOpen) {
      document.addEventListener('mousedown', handleOutside);
      return () => document.removeEventListener('mousedown', handleOutside);
    }
  }, [searchOpen]);

  const showAnnouncement = announcement?.visible === true && Boolean(announcement?.text?.trim());
  const showNavbar = navbar?.visible !== false;

  const filteredCategories = categories.filter((cat) => {
    if (navbar?.categoryIds === null || navbar?.categoryIds === undefined) return true;
    return navbar.categoryIds.map(String).includes(String(cat.typeId));
  });

  const navItems = (navbar?.items || []).filter((item) => item.visible !== false);
  const leftItems = navItems.filter((item) => item.zone === 'left');
  const centerItems = navItems.filter((item) => item.zone === 'center');
  const rightItems = navItems.filter((item) => item.zone === 'right');

  const announcementBg = appearance.usePaletteEverywhere
    ? palette.primary
    : announcement?.background || '#234d3e';
  const announcementColor = appearance.usePaletteEverywhere
    ? onAccent
    : announcement?.color || '#ffffff';

  const navbarBg = isOverlay
    ? navbar?.overlayBackground === 'tinted'
      ? 'rgba(0, 0, 0, 0.42)'
      : 'transparent'
    : appearance.usePaletteEverywhere
    ? palette.background
    : navbar?.background || '#ffffff';

  const navbarColor = isOverlay
    ? navbar?.overlayColor || '#ffffff'
    : appearance.usePaletteEverywhere
    ? palette.text
    : navbar?.color || '#253d31';

  const handleSearchSubmit = (e: React.FormEvent, itemLink?: string) => {
    e.preventDefault();
    navigateSearch(searchQuery.trim(),itemLink);
  };
  const navigateSearch = (trimmed:string,itemLink?:string,design?:string)=>{
    if (!trimmed) return;
    const baseTarget = localizeRelativeLink(itemLink || '/search', locale) || `/${locale}/search`;
    setSearchOpen(false);
    router.push(searchDestination(baseTarget, trimmed, design));
  };

  const renderSearchControl = (item: HeaderNavItem) => {
    if(searchTemplate)return <StoreSearch key={item.id} t={searchTemplate} navbar={navbar} anchor={item.zone === 'left' ? 'start' : 'end'} locale={locale} onSearch={(term:string)=>navigateSearch(term,item.link,searchTemplate.id)}/>;
    const searchStyle = navbar?.searchStyle || 'icon-label';
    const mobileSearch = navbar?.mobileSearch || 'icon';

    const form = (isDesktopInline: boolean) => (
      <form
        role="search"
        onSubmit={(e) => handleSearchSubmit(e, item.link)}
        className={`flex items-center rounded-lg border px-2.5 py-1.5 transition-colors ${
          isDesktopInline ? 'w-44 lg:w-64' : 'w-full'
        }`}
        style={{
          borderColor: 'currentColor',
          backgroundColor: isOverlay ? 'rgba(255,255,255,0.14)' : palette.background,
          color: isOverlay ? navbarColor : palette.text,
        }}
      >
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={isArabic ? 'ابحث عن المنتجات…' : 'Search products…'}
          aria-label={isArabic ? 'بحث' : 'Search'}
          className="flex-1 min-w-0 bg-transparent text-sm outline-none placeholder:opacity-65"
        />
        <button
          type="submit"
          aria-label={isArabic ? 'بحث' : 'Search'}
          className="p-1 opacity-85 hover:opacity-100"
        >
          <Search className="w-4 h-4" />
        </button>
      </form>
    );

    const isInput = searchStyle === 'input';

    return (
      <div key={item.id} ref={searchPopoverRef} className="relative flex items-center">
        {isInput ? (
          <>
            <div className="hidden md:block">{form(true)}</div>
            <div className="md:hidden">
              {mobileSearch === 'same' ? (
                <div className="w-36">{form(false)}</div>
              ) : (
                <button
                  type="button"
                  onClick={() => setSearchOpen((v) => !v)}
                  className="p-2 rounded-lg hover:bg-black/5 transition-colors"
                  style={{ color: navbarColor }}
                  aria-label={isArabic ? 'بحث' : 'Search'}
                >
                  <Search className="w-5 h-5" strokeWidth={2} />
                </button>
              )}
            </div>
          </>
        ) : (
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            className="flex items-center gap-1.5 px-2.5 py-2 rounded-lg hover:bg-black/5 transition-colors text-sm font-medium"
            style={{ color: navbarColor }}
            aria-label={isArabic ? 'بحث' : 'Search'}
            aria-expanded={searchOpen}
          >
            <Search className="w-5 h-5" strokeWidth={2} />
            {searchStyle === 'icon-label' && (
              <span className="hidden sm:inline">{isArabic ? 'بحث' : 'Search'}</span>
            )}
          </button>
        )}

        {searchOpen && (
          <div
            className="absolute top-full mt-2 end-0 w-72 sm:w-80 p-3 rounded-xl shadow-xl border z-50"
            style={{
              backgroundColor: palette.background,
              color: palette.text,
              borderColor: 'rgba(128,128,128,0.2)',
            }}
          >
            {form(false)}
          </div>
        )}
      </div>
    );
  };

  const renderItem = (item: HeaderNavItem) => {
    switch (item.type) {
      case 'logo': {
        const logoHref = item.link
          ? localizeRelativeLink(item.link, locale) || `/${locale}`
          : `/${locale}`;
        const safeLogoUrl = safeLink(navbar?.logoUrl);
        const showImg = Boolean(safeLogoUrl && failedLogo !== safeLogoUrl);
        return (
          <Link
            key={item.id}
            href={logoHref}
            className="flex items-center gap-2 hover:opacity-85 transition-opacity flex-shrink-0"
          >
            {showImg ? (
              <Image
                src={safeLogoUrl}
                alt={navbar?.storeName || 'Store Logo'}
                width={navbar?.logoWidth || 110}
                height={40}
                unoptimized
                onError={() => setFailedLogo(safeLogoUrl)}
                style={{ width: navbar?.logoWidth || 110, height: 'auto' }}
                className="object-contain max-h-12"
              />
            ) : (
              <span
                className="text-xl md:text-2xl font-bold tracking-tight truncate"
                style={{ color: navbarColor }}
              >
                {navbar?.storeName || 'Store'}
              </span>
            )}
          </Link>
        );
      }

      case 'categories': {
        const fallbackHref = item.link
          ? localizeRelativeLink(item.link, locale) || `/${locale}#categories`
          : `/${locale}#categories`;
        return (
          <div key={item.id} className="flex items-center gap-1">
            {filteredCategories.length > 0 ? (
              <>
                <nav
                  aria-label={isArabic ? 'الأقسام' : 'Categories'}
                  className="hidden lg:flex items-center gap-1 overflow-x-auto max-w-full scrollbar-hide"
                >
                  {filteredCategories.map((cat) => (
                    <Link
                      key={cat.typeId}
                      href={`/${locale}/category/${cat.typeId}`}
                      className="px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap hover:bg-black/5 transition-colors"
                      style={{ color: navbarColor }}
                    >
                      {cat.typeName}
                    </Link>
                  ))}
                </nav>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen((v) => !v)}
                  className="lg:hidden flex items-center gap-1.5 p-2 rounded-lg hover:bg-black/5 transition-colors"
                  style={{ color: navbarColor }}
                  aria-label={isArabic ? 'قائمة الأقسام' : 'Categories menu'}
                  aria-expanded={mobileMenuOpen}
                >
                  {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>
              </>
            ) : (
              <Link
                href={fallbackHref}
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold hover:bg-black/5 transition-colors"
                style={{ color: navbarColor }}
              >
                <LayoutGrid className="w-5 h-5" />
                <span className="hidden sm:inline">{isArabic ? 'الأقسام' : 'Categories'}</span>
              </Link>
            )}
          </div>
        );
      }

      case 'search':
        return renderSearchControl(item);

      case 'cart': {
        const cartPath = localizeRelativeLink(item.link || '/cart', locale) || `/${locale}/cart`;
        const isActive = pathname.startsWith(cartPath);
        return (
          <Link
            key={item.id}
            href={cartPath}
            className={`relative p-2 rounded-lg transition-colors hover:bg-black/5 ${
              isActive ? 'bg-black/10' : ''
            }`}
            style={{ color: navbarColor }}
            aria-label={isArabic ? 'سلة التسوق' : 'Cart'}
            data-cart-icon
          >
            <ShoppingCart className="w-5 h-5" strokeWidth={2} />
            <Counter mode={cartDesign.counter} zero={cartDesign.zero} count={cartCount} total={subtotal(cartData)} locale={locale}/>
          </Link>
        );
      }

      case 'favorites': {
        const rawFav = item.link === '/fav' ? '/wishlist' : item.link || '/wishlist';
        const favPath = localizeRelativeLink(rawFav, locale) || `/${locale}/wishlist`;
        const isActive = pathname.startsWith(favPath);
        const favCount = favoritesData?.length || 0;
        return (
          <Link
            key={item.id}
            href={favPath}
            className={`relative p-2 rounded-lg transition-colors hover:bg-black/5 ${
              isActive ? 'bg-black/10' : ''
            }`}
            style={{ color: navbarColor }}
            aria-label={isArabic ? 'المفضلة' : 'Wishlist'}
          >
            <Heart className="w-5 h-5" strokeWidth={2} />
            {favCount > 0 && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-red-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center"
              >
                {favCount > 99 ? '99+' : favCount}
              </motion.span>
            )}
          </Link>
        );
      }

      case 'login': {
        const target = isAuthenticated ? '/profile' : item.link || '/signin';
        const loginPath = localizeRelativeLink(target, locale) || `/${locale}/signin`;
        const isActive = pathname.startsWith(loginPath);
        return (
          <Link
            key={item.id}
            href={loginPath}
            className={`p-2 rounded-lg transition-colors hover:bg-black/5 ${
              isActive ? 'bg-black/10' : ''
            } ${sessionLoading ? 'pointer-events-none opacity-50' : ''}`}
            style={{ color: navbarColor }}
            aria-label={
              isAuthenticated
                ? isArabic
                  ? 'حسابي'
                  : 'Profile'
                : isArabic
                ? 'تسجيل الدخول'
                : 'Sign In'
            }
          >
            <User className="w-5 h-5" strokeWidth={2} />
          </Link>
        );
      }

      default:
        return null;
    }
  };

  const renderAnnouncementBar = () => {
    if (!showAnnouncement || !announcement) return null;
    const link = announcement.link ? localizeRelativeLink(announcement.link, locale) : '';
    const isHttp = /^https?:\/\//i.test(link);
    return (
      <div
        key="announcement"
        style={{ backgroundColor: announcementBg, color: announcementColor }}
        className="text-center py-2 px-4 text-xs md:text-sm font-medium transition-colors"
      >
        <div className="container mx-auto px-4">
          {link ? (
            isHttp ? (
              <a href={link} target="_blank" rel="noopener noreferrer" className="hover:underline">
                {announcement.text}
              </a>
            ) : (
              <Link href={link} className="hover:underline">
                {announcement.text}
              </Link>
            )
          ) : (
            <span>{announcement.text}</span>
          )}
        </div>
      </div>
    );
  };

  const renderNavbarBar = () => {
    if (!showNavbar || !navbar) return null;
    return (
      <div
        key="navbar"
        data-gs-navbar=""
        className={`transition-colors ${isOverlay ? 'border-b border-white/20' : 'border-b'}`}
        style={{
          backgroundColor: navbarBg,
          borderColor: isOverlay ? 'rgba(255,255,255,0.2)' : 'rgba(128,128,128,0.14)',
        }}
      >
        <div className="container mx-auto px-4">
          <div data-gs-nav-inner="" className="flex items-center justify-between h-16 gap-3 relative">
            <div className="flex items-center gap-2 md:gap-4 justify-start flex-1 min-w-0">
              {leftItems.map(renderItem)}
            </div>

            <div className="flex items-center justify-center gap-2 md:gap-4 min-w-0 max-w-full">
              {centerItems.map(renderItem)}
            </div>

            <div className="flex items-center gap-1.5 md:gap-3 justify-end flex-1 min-w-0">
              {rightItems.map(renderItem)}
              {appearance.mode === 'both' && (
                <button
                  type="button"
                  onClick={toggleMode}
                  className="p-2 rounded-lg hover:bg-black/5 transition-colors"
                  style={{ color: navbarColor }}
                  aria-label={mode === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
                  title={mode === 'light' ? 'Dark mode' : 'Light mode'}
                >
                  {mode === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                </button>
              )}
              {appearance.languageMode === 'both' && <LanguageSwitcher locale={locale} />}
            </div>
          </div>

          {mobileMenuOpen && filteredCategories.length > 0 && (
            <div
              className="lg:hidden py-3 border-t flex flex-wrap gap-2"
              style={{ borderColor: 'rgba(128,128,128,0.15)' }}
            >
              {filteredCategories.map((cat) => (
                <Link
                  key={cat.typeId}
                  href={`/${locale}/category/${cat.typeId}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-1.5 rounded-full text-sm font-medium border hover:opacity-80 transition-opacity"
                  style={{
                    color: navbarColor,
                    borderColor: 'rgba(128,128,128,0.25)',
                  }}
                >
                  {cat.typeName}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderedParts = order
    .map((part) => (part === 'announcement' ? renderAnnouncementBar() : part === 'navbar' ? renderNavbarBar() : null))
    .filter(Boolean);

  if (renderedParts.length === 0) {
    if (appearance.mode !== 'both' && appearance.languageMode !== 'both') {
      return null;
    }
    return (
      <div className="flex items-center justify-end gap-2 px-4 py-2">
        {appearance.mode === 'both' && (
          <button
            type="button"
            onClick={toggleMode}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium"
            aria-label={mode === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
          >
            {mode === 'light' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
            <span>{mode === 'light' ? 'Dark' : 'Light'}</span>
          </button>
        )}
        {appearance.languageMode === 'both' && <LanguageSwitcher locale={locale} />}
      </div>
    );
  }

  return (
    <header
      className={
        isOverlay
          ? 'fixed top-0 left-0 right-0 z-50 transition-colors'
          : 'sticky top-0 z-50 shadow-sm transition-colors'
      }
    >
      {renderedParts}
    </header>
  );
}

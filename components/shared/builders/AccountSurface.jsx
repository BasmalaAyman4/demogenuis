'use client';
import { useEffect, useId, useRef, useState } from 'react';
import {
  User,
  UserRound,
  MapPin,
  Package,
  Heart,
  Bookmark,
  Clock,
  Award,
  Wallet,
  Ticket,
  Share2,
  Star,
  RotateCcw,
  Bell,
  Headphones,
  CreditCard,
  SlidersHorizontal,
  Sparkles,
  LogOut,
  ChevronRight,
  ChevronLeft,
  X,
  ShieldCheck,
} from 'lucide-react';
import { accountTabs } from './accountModel.mjs';
import css from './AccountSurface.module.css';

export const ACCOUNT_ICONS = {
  overview: User,
  profile: UserRound,
  orders: Package,
  addresses: MapPin,
  wishlist: Heart,
  saved: Bookmark,
  recent: Clock,
  loyalty: Award,
  wallet: Wallet,
  coupons: Ticket,
  referral: Share2,
  reviews: Star,
  returns: RotateCcw,
  notifications: Bell,
  support: Headphones,
  payments: CreditCard,
  preferences: SlidersHorizontal,
  custom: Sparkles,
  logout: LogOut,
};

function resolveThemeVars(design, mode) {
  const dark = mode === 'dark';
  const radius = Number.isFinite(Number(design?.radius)) ? Number(design.radius) : 10;
  const shadowMap = {
    None: 'none',
    Soft: '0 2px 10px rgba(16, 24, 20, 0.05)',
    Medium: '0 8px 24px rgba(16, 24, 20, 0.1)',
  };
  const spaceMap = { Compact: '12px', Comfortable: '18px', Spacious: '26px' };
  return {
    '--account-accent': design?.inherit ? 'var(--site-primary, #60378c)' : design?.accent || '#60378c',
    '--account-bg': dark
      ? '#16171d'
      : design?.inherit
        ? 'var(--site-bg, #ffffff)'
        : design?.background || '#ffffff',
    '--account-surface': dark ? '#1f212b' : '#f7f6fa',
    '--account-ink': dark
      ? '#f3f4f8'
      : design?.inherit
        ? 'var(--site-text, #202432)'
        : design?.textColor || '#202432',
    '--account-muted': dark ? '#a1a5b7' : '#6c7285',
    '--account-line': dark ? '#313545' : '#e4dfec',
    '--account-radius': `${radius}px`,
    '--account-shadow': shadowMap[design?.shadow] || shadowMap.Soft,
    '--account-space': spaceMap[design?.spacing] || spaceMap.Comfortable,
  };
}

function resolveDir(design, locale) {
  if (design?.direction === 'RTL') return 'rtl';
  if (design?.direction === 'LTR') return 'ltr';
  return locale === 'ar' ? 'rtl' : 'ltr';
}

export function AccountSurface({
  design,
  locale = 'en',
  device,
  mode = 'light',
  counts = {},
  profile,
  panels = {},
  preview = false,
  selectedTab = undefined,
  onSelectTab = undefined,
  storeName = 'STUDIO',
  userName = 'Ahmed Mohamed',
  onLogout = undefined,
  extraUnavailable = [],
}) {
  const safeDesign = design || {};
  const dir = resolveDir(safeDesign, locale);
  const ar = dir === 'rtl';
  const rawTabs = Array.isArray(safeDesign.tabs) && safeDesign.tabs.length
    ? safeDesign.tabs
    : Object.keys(accountTabs).slice(0, 4);

  const allowed = rawTabs.filter((key) => {
    if (!Object.hasOwn(accountTabs, key)) return false;
    if (safeDesign.dynamicVisibility && extraUnavailable.includes(key)) return false;
    return true;
  });

  const [internalSelected, setInternalSelected] = useState(null);
  const controlled = selectedTab !== undefined;
  const activeCandidate = controlled ? selectedTab : internalSelected;
  const defaultSafe = allowed.find((k) => k === safeDesign.defaultTab && k !== 'logout')
    || allowed.find((k) => k !== 'wishlist' && k !== 'logout')
    || allowed[0];
  const current = allowed.includes(activeCandidate) && activeCandidate !== 'logout'
    ? activeCandidate
    : defaultSafe;

  const size = device || 'desktop';
  const effectiveLayout =
    size === 'mobile'
      ? safeDesign.mobile || 'Compact list'
      : size === 'tablet'
        ? safeDesign.tablet || safeDesign.layout || 'Sidebar'
        : safeDesign.layout || 'Sidebar';

  const label = (key) => accountTabs[key]?.[ar ? 1 : 0] || key;
  const navDisplay = safeDesign.navDisplay || 'Both';
  const activeStyle = safeDesign.activeStyle || 'Background';
  const avatarStyle = safeDesign.avatarStyle || 'Circle';
  const sidebarPos = safeDesign.sidebarPosition || 'Auto';
  const sidebarWidth = Math.max(15, Math.min(35, Number(safeDesign.sidebarWidth) || 24));
  const cardsCols = Math.max(1, Math.min(4, Number(safeDesign.cardsColumns) || 3));
  const Chevron = ar ? ChevronLeft : ChevronRight;

  const handleSelect = (key) => {
    if (key === 'logout') {
      onLogout?.();
      return;
    }
    if (!controlled) setInternalSelected(key);
    onSelectTab?.(key);
    if (safeDesign.scrollBehavior === 'Top' && typeof window !== 'undefined' && !preview) {
      window.scrollTo({ top: 0, behavior: safeDesign.reducedMotion ? 'auto' : 'smooth' });
    }
  };

  const navItems = allowed.map((key) => {
    const Icon = ACCOUNT_ICONS[key] || User;
    const isActive = key === current;
    const isLogout = key === 'logout';
    const content = (
      <>
        {navDisplay !== 'Text' && <Icon size={16} className={css.navIcon} />}
        {navDisplay !== 'Icons' && <span className={css.navLabel}>{label(key)}</span>}
        {safeDesign.showCounts && counts[key] > 0 && !isLogout && (
          <small className={css.navCount}>{counts[key]}</small>
        )}
        {(effectiveLayout === 'Compact list' || effectiveLayout === 'Dashboard cards') && (
          <Chevron size={14} className={css.navChevron} />
        )}
      </>
    );
    if (key === 'wishlist' && !preview) {
      return (
        <a key={key} href={`/${locale}/wishlist`} className={css.navItem} data-active={isActive}>
          {content}
        </a>
      );
    }
    return (
      <button
        key={key}
        type="button"
        className={css.navItem}
        data-active={isActive}
        data-logout={isLogout}
        aria-current={isActive ? 'page' : undefined}
        onClick={() => handleSelect(key)}
      >
        {content}
      </button>
    );
  });

  const profileChip = safeDesign.showProfileHeader !== false && (
    <div className={css.profileChip} data-compact={effectiveLayout === 'Compact list'}>
      {avatarStyle !== 'Hidden' && (
        <span className={css.avatar} data-shape={avatarStyle}>
          <User size={effectiveLayout === 'Compact list' ? 20 : 18} />
        </span>
      )}
      <div className={css.profileMeta}>
        <strong>{userName}</strong>
        <small>{ar ? 'حسابي الشخصي' : 'My account'}</small>
      </div>
    </div>
  );

  const navStyle =
    effectiveLayout === 'Dashboard cards'
      ? { gridTemplateColumns: `repeat(${size === 'mobile' ? 1 : cardsCols}, minmax(0, 1fr))` }
      : undefined;

  const gridStyle =
    effectiveLayout === 'Sidebar' && size !== 'mobile'
      ? {
          gridTemplateColumns:
            sidebarPos === 'Right'
              ? `minmax(0, 1fr) ${sidebarWidth}%`
              : `${sidebarWidth}% minmax(0, 1fr)`,
        }
      : undefined;

  return (
    <section
      className={css.account}
      data-width={safeDesign.pageWidth || 'Boxed'}
      data-focus={safeDesign.focusHighlight !== false}
      data-reduced-motion={!!safeDesign.reducedMotion}
      data-mode={mode}
      dir={dir}
      style={resolveThemeVars(safeDesign, mode)}
    >
      {preview && (
        <header className={css.previewTopbar}>
          <strong className={css.wordmark}>{storeName}</strong>
          <div className={css.topbarLinks}>
            <span>{ar ? 'المتجر' : 'Shop'}</span>
            <span>{ar ? 'المجموعات' : 'Collections'}</span>
            <span>{ar ? 'وصل حديثاً' : 'New In'}</span>
          </div>
          <span className={css.topbarRight}>
            {ar ? 'الحساب' : 'Account'} | {ar ? 'السلة (3)' : 'Bag (3)'}
          </span>
        </header>
      )}

      <div className={css.headRow}>
        <h1>{(ar ? safeDesign.headingAr : safeDesign.heading) || (ar ? 'حسابي' : 'My Account')}</h1>
        {!preview && profile}
      </div>

      <div
        className={css.workspace}
        data-layout={effectiveLayout}
        data-mobile={safeDesign.mobile || 'Compact list'}
        data-device={device}
        data-sidebar-pos={sidebarPos}
        data-active-style={activeStyle}
        data-sticky={!!safeDesign.stickyNav}
        style={gridStyle}
      >
        <nav
          className={css.nav}
          style={navStyle}
          aria-label={ar ? 'أقسام الحساب' : 'Account sections'}
        >
          {(effectiveLayout === 'Sidebar' || effectiveLayout === 'Compact list') && profileChip}
          <div className={css.navList}>{navItems}</div>
        </nav>

        <div
          key={current}
          className={css.content}
          data-transition={safeDesign.transition || 'Fade'}
        >
          {panels[current] || (
            <div className={css.panelPlaceholder}>
              <h2>{label(current)}</h2>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export function AccountLogin({
  design,
  locale = 'en',
  mode = 'light',
  title,
  description,
  children,
  preview = false,
  storeName = 'STUDIO',
}) {
  const dialog = useRef(null);
  const heading = useId();
  const safeDesign = design || {};
  const dir = resolveDir(safeDesign, locale);
  const ar = dir === 'rtl';
  const layout = safeDesign.login || 'Centered';
  const overlay = layout === 'Drawer' || layout === 'Modal';
  const [previewOpen, setPreviewOpen] = useState(true);

  useEffect(() => {
    if (preview || !overlay) return;
    const element = dialog.current;
    if (element && !element.open) element.showModal();
    return () => {
      if (element?.open) element.close();
    };
  }, [overlay, preview, layout]);

  function dismiss() {
    if (preview) {
      setPreviewOpen(false);
      return;
    }
    window.location.assign('/' + locale);
  }

  const bannerStyle = safeDesign.loginBannerStyle || 'Image';
  const showBanner = layout === 'Split' && bannerStyle !== 'Hidden';
  const hasBannerImg = /^https:\/\//i.test(safeDesign.loginBannerUrl || '');
  const formWidthMap = { Small: '380px', Medium: '450px', Large: '540px' };

  const content = (
    <section
      className={css.login}
      data-layout={layout}
      data-banner-side={safeDesign.loginBannerSide || 'Auto'}
      data-align={safeDesign.loginAlign || 'Center'}
      data-field-style={safeDesign.loginFieldStyle || 'Standard'}
      data-btn-style={safeDesign.loginButtonStyle || 'Solid'}
      data-btn-width={safeDesign.loginButtonWidth || 'Full'}
      data-cols={safeDesign.loginColumns || '1'}
      dir={dir}
      style={{
        ...resolveThemeVars(safeDesign, mode),
        '--login-max': layout === 'Split' ? '880px' : formWidthMap[safeDesign.loginFormWidth] || '450px',
      }}
    >
      {overlay && (
        <button
          className={css.dismiss}
          type="button"
          aria-label={ar ? 'إغلاق' : 'Close sign in'}
          onClick={dismiss}
        >
          <X size={18} />
        </button>
      )}
      {showBanner ? (
        <div
          className={css.loginBanner}
          data-style={bannerStyle}
          style={
            hasBannerImg
              ? { backgroundImage: `linear-gradient(180deg, rgba(20,16,32,0.12), rgba(20,16,32,0.45)), url(${safeDesign.loginBannerUrl})` }
              : undefined
          }
        >
          <div className={css.loginBannerCopy}>
            {safeDesign.loginShowLogo !== false && <strong className={css.wordmark}>{storeName}</strong>}
            <p>{ar ? 'اكتشف تجربة تسوق مخصصة لحسابك.' : 'Your orders, wishlist, and rewards in one place.'}</p>
          </div>
        </div>
      ) : null}
      <div className={css.loginBody}>
        <div className={css.loginIntro}>
          {safeDesign.loginShowLogo !== false && !showBanner && (
            <span className={css.loginIcon}>
              <User size={22} />
            </span>
          )}
          <h1 id={heading}>{(ar ? safeDesign.loginTitleAr : safeDesign.loginTitle) || title}</h1>
          <p>{(ar ? safeDesign.loginSubtitleAr : safeDesign.loginSubtitle) || description}</p>
        </div>
        <div className={css.loginForm}>{children}</div>
        <small className={css.secure}>
          <ShieldCheck size={14} />
          {ar ? 'تسجيل دخول آمن ومشفر' : 'Secure sign-in'}
        </small>
      </div>
    </section>
  );

  if (!overlay) return content;
  if (preview) {
    return (
      <div
        className={css.previewOverlay}
        data-layout={layout}
        data-drawer-side={safeDesign.loginDrawerSide || 'Auto'}
        style={resolveThemeVars(safeDesign, mode)}
      >
        {previewOpen ? (
          content
        ) : (
          <button type="button" className={css.previewButton} onClick={() => setPreviewOpen(true)}>
            {ar ? 'فتح نافذة الدخول' : 'Open sign in'}
          </button>
        )}
      </div>
    );
  }
  return (
    <dialog
      ref={dialog}
      aria-labelledby={heading}
      className={css.overlay}
      data-layout={layout}
      data-drawer-side={safeDesign.loginDrawerSide || 'Auto'}
      style={resolveThemeVars(safeDesign, mode)}
      onCancel={(event) => {
        event.preventDefault();
        dismiss();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) dismiss();
      }}
    >
      {content}
    </dialog>
  );
}

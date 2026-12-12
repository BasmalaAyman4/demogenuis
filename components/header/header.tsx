// components/header/header.tsx
import { serverApi } from '@/lib/server-fetch';
import {
  getPageBuilderHome,
  normalizeAppearance,
  type PageBuilderHeaderConfig,
} from '@/lib/page-builder';
import {
  DynamicHeaderClient,
  type HeaderCategory,
  type HeaderNavbarConfig,
} from './dynamic-header-client';
import { MobileBottomNav } from './mobile-bottom-nav';
import type { Locale } from '@/lib/i18n/config';

interface HeaderProps {
  locale: Locale;
  dictionary?: any;
}

const defaultNavbarConfig: HeaderNavbarConfig = {
  visible: true,
  background: '#ffffff',
  color: '#253d31',
  storeName: 'Store',
  logoUrl: '',
  logoWidth: 110,
  categoryIds: null,
  searchStyle: 'icon-label',
  mobileSearch: 'icon',
  placement: 'normal',
  items: [
    { id: 'nav-logo', type: 'logo', visible: true, zone: 'left', link: '' },
    { id: 'nav-categories', type: 'categories', visible: true, zone: 'center', link: '' },
    { id: 'nav-search', type: 'search', visible: true, zone: 'right', link: '/search' },
    { id: 'nav-favorites', type: 'favorites', visible: true, zone: 'right', link: '/wishlist' },
    { id: 'nav-cart', type: 'cart', visible: true, zone: 'right', link: '/cart' },
    { id: 'nav-login', type: 'login', visible: true, zone: 'right', link: '/signin' },
  ],
};

async function getHeaderCategories(locale: string): Promise<HeaderCategory[]> {
  try {
    const res = await serverApi.get('/api/ItemTypes', {
      locale,
      revalidate: 600,
      tags: ['categories'],
      timeout: 10000,
    });
    const list = res.data?.data || res.data || [];
    if (!Array.isArray(list)) return [];
    return list
      .filter((c: any) => c && c.typeId != null)
      .map((c: any) => ({
        typeId: c.typeId,
        typeName: String(c.typeName || ''),
      }));
  } catch {
    return [];
  }
}

export async function Header({ locale }: HeaderProps) {
  const pageBuilder = await getPageBuilderHome();
  const content = pageBuilder?.content || null;
  const headerConfig: PageBuilderHeaderConfig | null = content?.header || null;
  const appearance = normalizeAppearance(content);

  const order = Array.isArray(headerConfig?.order)
    ? headerConfig.order
    : ['announcement', 'navbar'];

  const navbarConfig = headerConfig?.navbar || defaultNavbarConfig;
  const announcementConfig = headerConfig?.announcement || null;

  const firstVisibleSection = (content?.sections || []).find((s) => s.visible !== false);
  const canOverlay =
    navbarConfig?.placement === 'overlay' &&
    firstVisibleSection?.type === 'banner';

  const needsCategories =
    order.includes('navbar') &&
    navbarConfig?.visible !== false &&
    (navbarConfig?.items || []).some((i) => i.type === 'categories' && i.visible !== false);

  const categories = needsCategories ? await getHeaderCategories(locale) : [];

  return (
    <>
      <DynamicHeaderClient
        order={order}
        announcement={announcementConfig}
        navbar={navbarConfig}
        categories={categories}
        canOverlay={canOverlay}
        locale={locale}
      />

      {/* Mobile Bottom Navigation */}
      <MobileBottomNav locale={locale} />
    </>
  );
}

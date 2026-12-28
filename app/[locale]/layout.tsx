import launchLayout from './launch-layout.module.css';
import StoreFooter from '@/components/shared/builders/StoreFooter';
import PopupHost from '@/components/shared/builders/PopupHost';
import {publishedPopups, pageKey as popupsKey} from '@/components/shared/builders/popupModel.mjs';
import {publishedCustomPages, pageKey as customPagesKey} from '@/components/shared/builders/customPageModel.mjs';
import {publishedCommerce} from '@/components/shared/builders/commerceModel.mjs';
import {getBuilderPage} from '@/lib/get-listing';
import {SearchProvider} from '@/components/shared/builders/StoreSearch';
import {publishedSearch} from '@/components/shared/builders/searchModel.mjs';
import { CardLibrary } from '@/components/shared/builders/CardLibrary';
import PublishedDesignSync from '@/components/PublishedDesignSync';
import type { Metadata } from 'next';
import SessionProvider from '@/components/SessionProvider';
import './global.css';
import { Nunito, Noto_Sans_Arabic, Inter, Cormorant, Barlow } from 'next/font/google';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { Header } from '@/components/header/header';
import { StoreThemeProvider } from '@/components/theme/StoreThemeProvider';
import { getPageBuilderCards, getPageBuilderHome, normalizeAppearance } from '@/lib/page-builder';
import { type Locale } from '@/lib/i18n/config';
import { Toaster } from 'sonner';
import { CartProvider } from '@/contexts/CartContext';
import { FavoritesProvider } from '@/contexts/FavoritesContext';

const nunito = Nunito({
  weight: ['200', '400', '700'],
  subsets: ['latin'],
  display: 'swap',
  preload: true,
  variable: '--font-nunito',
  adjustFontFallback: true,
});

const noto = Noto_Sans_Arabic({
  weight: ['200', '400', '700'],
  subsets: ['arabic'],
  display: 'swap',
  preload: true,
  variable: '--font-noto',
  adjustFontFallback: true,
});

const gsSans = Inter({
  weight: ['400', '700'],
  subsets: ['latin'],
  display: 'swap',
  preload: false,
  variable: '--font-gs-sans',
});

const gsSerif = Cormorant({
  weight: ['400', '700'],
  subsets: ['latin'],
  display: 'swap',
  preload: false,
  variable: '--font-gs-serif',
});

const gsDisplay = Barlow({
  weight: ['400', '700'],
  subsets: ['latin'],
  display: 'swap',
  preload: false,
  variable: '--font-gs-display',
});

export const metadata: Metadata = {
  title: 'ENTRY - E-commerce Store',
  description: 'Modern e-commerce store with Next.js 15',
};

interface LayoutProps {
  children: React.ReactNode;
  params: Promise<{ locale: Locale }>;
}

export default async function RootLayout({ children, params }: LayoutProps) {
  const { locale } = await params;
  const [dictionary, pageBuilder, cards, search, cart, customPagesDoc, popupsDoc] = await Promise.all([
    getDictionary(locale),
    getPageBuilderHome(),
    getPageBuilderCards(),getBuilderPage('search'),getBuilderPage('cart'),getBuilderPage(customPagesKey),getBuilderPage(popupsKey),
  ]);
  const customPages = publishedCustomPages(customPagesDoc);
  const popups = publishedPopups(popupsDoc);
  const appearance = normalizeAppearance(pageBuilder?.content);
  const fontClass = `${locale === 'ar' ? noto.variable : nunito.variable} ${gsSans.variable} ${gsSerif.variable} ${gsDisplay.variable}`;

  return (
    <html lang={locale} className={`${fontClass} ${launchLayout.viewport}`} dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      <body cz-shortcut-listen="true" className={fontClass}>
        <SessionProvider>
          <PublishedDesignSync page="home" version={pageBuilder?.versionNo} />
          <PublishedDesignSync page="cart" version={cart?.version}/>
          <CartProvider locale={locale} requireLogin={!pageBuilder || appearance.requireLoginToAddToCart} template={publishedCommerce('cart',cart)}>
            <FavoritesProvider locale={locale}>
              <StoreThemeProvider appearance={appearance}>
                <PublishedDesignSync page="search" version={search?.version}/>
                <SearchProvider library={publishedSearch(search)}>
                <div className={launchLayout.chrome}><Header locale={locale} dictionary={dictionary} /></div>
                <PublishedDesignSync page="productCard" version={cards?.version} />
                <main className={`${launchLayout.main} ${pageBuilder?.content.footer?.visible === true ? "flex-1" : "flex-1 pb-[calc(4rem+env(safe-area-inset-bottom))]"}`}>
                  <CardLibrary homeCardId={pageBuilder?.content.cardTemplateId} library={cards?.library}>{children}</CardLibrary>
                </main>
                <div className={launchLayout.chrome}><StoreFooter footer={pageBuilder?.content.footer} locale={locale} storeName={pageBuilder?.content.header?.navbar?.storeName} customPages={customPages} /></div>
                <PublishedDesignSync page={popupsKey} version={popupsDoc?.version} />
                <PopupHost popups={popups} locale={locale} storeName={pageBuilder?.content.header?.navbar?.storeName || ''} />
                </SearchProvider>
                <Toaster
                  position={locale === 'ar' ? 'top-left' : 'top-right'}
                  dir={locale === 'ar' ? 'rtl' : 'ltr'}
                  richColors
                  expand={false}
                  duration={3000}
                />
              </StoreThemeProvider>
            </FavoritesProvider>
          </CartProvider>
        </SessionProvider>
      </body>
    </html>
  );
}

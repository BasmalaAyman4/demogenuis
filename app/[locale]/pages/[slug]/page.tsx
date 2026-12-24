import { notFound } from 'next/navigation';
import CustomPageSurface from '@/components/shared/builders/CustomPageSurface';
import PublishedDesignSync from '@/components/PublishedDesignSync';
import { findPublishedCustomPage, pageKey } from '@/components/shared/builders/customPageModel.mjs';
import { getBuilderPage } from '@/lib/get-listing';
import { getPageBuilderHome } from '@/lib/page-builder';
import type { Locale } from '@/lib/i18n/config';

interface CustomPageRouteProps {
  params: Promise<{ locale: Locale; slug: string }>;
}

export default async function CustomStorefrontPage({ params }: CustomPageRouteProps) {
  const { locale, slug } = await params;
  const [doc, home] = await Promise.all([getBuilderPage(pageKey), getPageBuilderHome()]);
  const page = findPublishedCustomPage(doc, slug);
  if (!page) notFound();

  const storeName = home?.content?.header?.navbar?.storeName || '';
  return (
    <>
      <PublishedDesignSync page={pageKey} version={doc?.version} />
      <CustomPageSurface
        page={page}
        locale={locale}
        storeName={storeName}
        headerSlot={null}
        footerSlot={null}
      />
    </>
  );
}

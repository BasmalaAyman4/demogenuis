import { notFound } from 'next/navigation';
import StoreCustomPage from './StoreCustomPage';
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
  const [doc, home] = await Promise.all([getBuilderPage(slug), getPageBuilderHome()]);
  const page = findPublishedCustomPage(doc, slug) ?? findPublishedCustomPage(await getBuilderPage(pageKey), slug);
  if (!page) notFound();

  const policies = page.policyMode !== 'none' ? page.publishedPolicies?.[locale] : null;
  const policyList = policies?.list ?? [];
  const storeName = home?.content?.header?.navbar?.storeName || '';
  return (
    <>
      {!doc && <PublishedDesignSync page={pageKey} />}
      <StoreCustomPage
        page={page}
        locale={locale}
        storeName={storeName}
        policyList={policyList}
        policyContent={policies?.selected ?? null}
        headerSlot={null}
        footerSlot={null}
      />
    </>
  );
}

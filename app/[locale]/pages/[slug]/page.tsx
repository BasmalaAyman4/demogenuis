import { notFound } from 'next/navigation';
import StoreCustomPage from './StoreCustomPage';
import PublishedDesignSync from '@/components/PublishedDesignSync';
import { findPublishedCustomPage, pageKey, parsePolicyHtml } from '@/components/shared/builders/customPageModel.mjs';
import {serverApi} from '@/lib/server-fetch';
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
  let policyList = policies?.list ?? [];
  if (!policyList.length && page.policyMode === 'all') {
    const response = await serverApi.get('/api/ContactUs/getPolicyInfo', {locale, cache:'no-store', timeout:4500});
    const body = response.data?.data ?? response.data;
    const preferred = locale === 'ar' ? body?.ourPolicyA : body?.ourPolicyE;
    const text = preferred || body?.ourPolicyA || body?.ourPolicyE;
    if (response.success && typeof text === 'string' && text.trim()) {
      policyList = [{id:'policy-store',name:locale==='ar'?'سياسات المتجر':'Store policies',isArabic:text===body?.ourPolicyA,blocks:parsePolicyHtml(text)}];
    }
  }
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

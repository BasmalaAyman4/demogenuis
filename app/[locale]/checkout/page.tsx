import { getBuilderPage } from '@/lib/get-listing';
import PublishedDesignSync from '@/components/PublishedDesignSync';
import CommercePage from '@/components/shared/builders/CommercePage';
import { publishedCommerce } from '@/components/shared/builders/commerceModel.mjs';
export default async function CheckoutPage() {
  const page = await getBuilderPage('checkout');
  return (
    <>
      <PublishedDesignSync page="checkout" version={page?.version} />
      <CommercePage page="checkout" template={publishedCommerce('checkout', page)} />
    </>
  );
}

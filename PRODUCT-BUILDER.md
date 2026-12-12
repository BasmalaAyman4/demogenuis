# Product Builder v1

Product routes request GET /api/PageBuilder/product alongside GET /api/HomeV2/getItemById. The product page uses the public design for all SKUs. Both template requests bypass the persistent cache. Visible tabs subscribe to /api/builder-events. Configure the two preview origins below for immediate publish notifications and allow unbuffered event streams on your proxy. Each active page type also checks the published version every five seconds per server instance. Missing or incompatible responses use ProductDetailClient's original layout.

The Dashboard publishes through its existing admin PageBuilder flow. On the storefront, the v1 normalizer and gallery settings match dashboard-next/src/components/ProductBuilder. Keep the model files in sync when changing the editor contract. The supported section types are gallery, identity, rating, price, variants, stock, quantity, purchase and description. Non-empty nested blocks and unknown versions trigger fallback. The global store palette takes precedence when usePaletteEverywhere is enabled.

## Preview

In development, run the Dashboard at http://localhost:5174 and Next at http://localhost:3000. Enter a catalog item code in Product Builder and choose Preview in storefront. The Arabic product page opens in a new tab and receives the current design and future edits. Draft actions for cart and favorites are disabled. No admin token or draft is sent in the URL.

For other environments set VITE_STOREFRONT_ORIGIN on the Dashboard and NEXT_PUBLIC_DASHBOARD_ORIGIN on the storefront before building. Use exact origins including scheme and port without a trailing slash. The trusted Dashboard tab must stay open. Published content works independently of preview settings.

## Checks

Run `node --test components/product-builder/design.test.mjs` with Node 22.18 or later. To verify deployment, publish a visible product section from the Dashboard and check that the public endpoint returns pageKey product and schemaVersion 1. After cache revalidation, verify the product route in a separate session without the preview query.

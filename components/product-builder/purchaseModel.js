export const purchaseLayouts = {
  'quantity-cart-favorite': 'Quantity + Add to Cart + Favorite',
  'cart-only': 'Full-width Add to Cart',
  classic: 'Add to Cart + optional Favorite (classic)',
};

export const purchaseControls = {
  layout: Object.keys(purchaseLayouts),
  buttonLabel: 'Add to cart',
  showFavorite: true,
  stickyOnMobile: false,
};

export function purchaseParts(layout) {
  return {
    quantity: layout === 'quantity-cart-favorite',
    favorite: layout === 'quantity-cart-favorite' || layout === 'classic',
  };
}

export function migratePurchaseSettings(settings) {
  if (settings?.layout === 'quantity-buy') return { ...settings, layout: 'quantity-cart-favorite', showFavorite: false };
  if (settings?.layout === 'cart-and-buy') return { ...settings, layout: 'cart-only' };
  return { ...settings, layout: settings?.layout ?? 'classic' };
}

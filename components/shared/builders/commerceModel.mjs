export const presets = {
  cart: [
    'Classic cart',
    'Modern drawer',
    'Minimal cart',
    'Mobile first',
    'Fashion cart',
    'Beauty cart',
    'Conversion cart',
    'High volume cart',
  ],
  checkout: [
    'Classic checkout',
    'Minimal checkout',
    'Step by step',
    'Accordion checkout',
    'Mobile first',
    'Fashion checkout',
    'Beauty checkout',
    'Business checkout',
  ],
};
export const layouts = {
  cart: ['Full page', 'Drawer', 'Mini cart', 'Modal', 'Full screen'],
  checkout: ['Single page', 'Split', 'Multi-step', 'Accordion'],
};
export const summaries = ['Sidebar', 'Bottom', 'Sticky bottom', 'Collapsible'];
export const itemStyles = ['Classic', 'Compact', 'Table', 'Cards'];
export const fields = {
  cart: {
    'Cart window': [
      ['drawer', 'Drawer opens from', ['Auto', 'Left', 'Right']],
      ['drawerWidth', 'Drawer width', 440, [300, 750]],
      ['modalWidth', 'Popup width', 670, [400, 1000]],
      ['motion', 'Opening effect', ['Slide', 'Fade', 'None']],
      ['shade', 'Behind the cart', ['Soft', 'Dark', 'Clear']],
      ['closePosition', 'Close button position', ['End', 'Start']],
      ['closeStyle', 'Close button style', ['Icon', 'Bordered']],
    ],
    'Cart items': [
      ['itemStyle', 'Product display', itemStyles],
      ['imagePosition', 'Image position', ['Auto', 'Start', 'Top']],
      ['imageRatio', 'Image ratio', ['Portrait', 'Square', 'Landscape', 'Original']],
      ['imageFit', 'Image fit', ['Cover', 'Contain']],
      ['quantity', 'Change quantity', ['Plus and minus', 'Number field', 'Dropdown']],
      ['variantStyle', 'Color and size display', ['Inline', 'Separate lines', 'Badges']],
      ['pricePosition', 'Price position', ['Under name', 'Inline', 'End of row']],
      ['removeStyle', 'Remove button', ['Icon', 'Text', 'Icon with text']],
      ['removePosition', 'Remove button position', ['End of row', 'Next to product', 'Below product name']],
      ['removeMode', 'When removing an item', ['Ask first', 'Remove immediately', 'Allow undo']],
      ['brand', 'Show brand when available'],
      ['compare', 'Show original price'],
      ['badge', 'Show discount percentage'],
      ['stock', 'Show availability when known'],
      ['subtotal', 'Show line totals'],
      ['sku', 'Show product code'],
      ['saveForLater', 'Show Save for later action'],
      ['editItem', 'Show Edit item action'],
      ['itemNotes', 'Show item notes'],
    ],
    'Additional sections': [
      ['freeShippingBar', 'Free shipping progress bar'],
      ['freeShippingTarget', 'Free shipping target (EGP)', 2500, [0, 100000]],
      ['freeShippingText', 'Free shipping English message'],
      ['freeShippingTextAr', 'Free shipping Arabic message'],
      ['showRecommended', 'Recommended products'],
      ['recommendedLayout', 'Recommended layout', ['Grid', 'Carousel', 'Compact']],
      ['showFbt', 'Frequently bought together'],
      ['showRecentlyViewed', 'Recently viewed products'],
      ['showOfferBar', 'Offer progress bar'],
      ['offerTargetQty', 'Offer target quantity', 3, [2, 20]],
      ['offerText', 'Offer English title'],
      ['offerTextAr', 'Offer Arabic title'],
      ['giftWrapping', 'Gift wrapping option'],
      ['giftWrapPrice', 'Gift wrapping fee (EGP)', 50, [0, 5000]],
      ['giftMessage', 'Gift message field'],
      ['giftMessageConditional', 'Show gift message only when wrapped'],
      ['orderNotes', 'Order notes field'],
      ['showDeliveryReturns', 'Delivery & returns cards'],
      ['showStoreServices', 'Store services cards'],
      ['showCustomSection', 'Custom section'],
      ['customTitle', 'Custom section title'],
      ['customTitleAr', 'Custom section Arabic title'],
      ['customBody', 'Custom section text'],
      ['customBodyAr', 'Custom section Arabic text'],
      ['customAccordion', 'Include expandable details'],
    ],
    'Empty cart': [
      ['empty', 'English message'],
      ['emptyAr', 'Arabic message'],
      ['emptyDescription', 'English description'],
      ['emptyDescriptionAr', 'Arabic description'],
      ['shop', 'English shopping button'],
      ['shopAr', 'Arabic shopping button'],
      ['emptyImage', 'Image URL'],
      ['emptyShowProducts', 'Show popular products'],
      ['emptyShowCategories', 'Show popular categories'],
      ['emptyShowRecent', 'Show recently viewed / saved'],
      ['emptyShowBanner', 'Show promotional banner'],
    ],
    'After adding an item': [
      ['after', 'What happens next?', ['Stay on page', 'Show message', 'Open cart', 'Open modal', 'Redirect to cart', 'Inline confirmation']],
      ['counter', 'Cart icon display', ['Badge', 'Text counter', 'Cart total']],
      ['zero', 'Show empty cart count'],
      ['count', 'Cart badge counts', ['Products', 'Units']],
      ['iconAnimation', 'Cart icon animation', ['None', 'Bounce', 'Pulse']],
      ['toastPosition', 'Message position', ['Top', 'Bottom']],
      ['toastDuration', 'Message duration (sec)', 3, [1, 15]],
    ],
  },
  checkout: {
    'Header and progress': [
      ['headerStyle', 'Checkout header', ['Minimal', 'Standard', 'Logo only']],
      ['footerStyle', 'Checkout footer', ['Minimal', 'Standard', 'Hidden']],
      ['progress', 'Show progress in multi-step checkout'],
      ['progressStyle', 'Step indicator', ['Numbers', 'Icons', 'Progress bar']],
      ['review', 'Review before placing order'],
      ['validationStyle', 'Validation messages', ['Inline', 'Error summary', 'Toast']],
    ],
    'Review items': [
      ['orderItems', 'Products in the summary', ['Detailed', 'Compact', 'Collapsible']],
      ['qtyDisplay', 'Quantity display', ['Text', 'Badge']],
      ['editCart', 'Show edit cart link'],
    ],
    'Customer information': [
      ['form', 'Form layout', ['Standard', 'Two columns', 'Compact']],
      ['inputStyle', 'Field style', ['Standard', 'Floating', 'Icon']],
      ['requiredMark', 'Required indicator', ['Asterisk', 'Text', 'None']],
      ['savedAddressLayout', 'Saved addresses layout', ['Cards', 'List', 'Dropdown']],
      ['addressFormLayout', 'Add / edit address layout', ['Inline', 'Modal', 'Drawer']],
      ['alternative', 'Ask for a second phone number'],
      ['showCountry', 'Show country field'],
      ['showCityArea', 'Show city / area field'],
      ['showLandmark', 'Show landmark field'],
      ['showPostalCode', 'Show postal code field'],
      ['showAddressLabel', 'Show address label (Home / Work / Other)'],
      ['showLocation', 'Show map location option'],
      ['showBillingAddress', 'Show billing address option'],
      ['instructions', 'Allow delivery notes'],
    ],
    'Delivery and payment': [
      ['deliveryLayout', 'Delivery options', ['Simple list', 'Cards', 'Dropdown']],
      ['showDeliveryIcon', 'Show delivery icon'],
      ['showDeliveryEstimate', 'Show delivery estimate'],
      ['showDeliveryBadge', 'Show delivery badges'],
      ['branchLayout', 'Store pickup branch layout', ['List', 'Cards', 'Map & list']],
      ['showScheduledDelivery', 'Show scheduled delivery preview'],
      ['method', 'Payment options', ['Simple list', 'Cards', 'Expandable']],
      ['showPaymentIcon', 'Show payment icon'],
      ['showPaymentDescription', 'Show payment description'],
      ['showPaymentBadge', 'Show payment badge'],
      ['dynamicButtonText', 'Dynamic button label by method'],
      ['terms', 'Require agreement to store terms'],
      ['termsUrl', 'Terms and conditions URL'],
      ['delivery', 'English delivery information'],
      ['deliveryAr', 'Arabic delivery information'],
    ],
    'Additional sections': [
      ['orderNotes', 'Order notes field'],
      ['giftWrapping', 'Gift wrapping option'],
      ['giftWrapPrice', 'Gift wrapping fee (EGP)', 50, [0, 5000]],
      ['giftMessage', 'Gift message field'],
      ['giftMessageConditional', 'Show gift message only when wrapped'],
      ['marketingConsent', 'Optional marketing consent'],
      ['invoiceRequest', 'Business invoice request fields'],
      ['showDeliveryReturns', 'Delivery & returns accordion'],
      ['showStoreServices', 'Store services & support'],
      ['showTrustBadges', 'Trust badges'],
      ['showCustomSection', 'Custom section'],
      ['customTitle', 'Custom section title'],
      ['customTitleAr', 'Custom section Arabic title'],
      ['customBody', 'Custom section text'],
      ['customBodyAr', 'Custom section Arabic text'],
      ['customAccordion', 'Include expandable details'],
    ],
    'Thank you page': [
      ['thanks', 'Confirmation style', ['Centered', 'Detailed', 'Split', 'Compact']],
      ['showNumber', 'Show order number'],
      ['showDate', 'Show order date when available'],
      ['showCustomerInfo', 'Show customer information'],
      ['showDeliveryInfo', 'Show delivery information'],
      ['showPaidBy', 'Show payment method & status'],
      ['showReceipt', 'Show purchased products'],
      ['showTrackOrder', 'Show Track Order button'],
      ['showInvoiceBtn', 'Show View Invoice button'],
      ['showRecommended', 'Show recommended products'],
      ['guestCreateAccount', 'Invite guests to create an account'],
      ['success', 'English confirmation'],
      ['successAr', 'Arabic confirmation'],
    ],
  },
  shared: {
    'Order summary': [
      ['summarySide', 'Summary side', ['Right', 'Left']],
      ['summaryWidth', 'Summary width (%)', 35, [25, 45]],
      ['pinned', 'Keep sidebar visible while scrolling'],
      ['summary', 'Summary position', summaries],
      ['showCount', 'Show number of items'],
      ['images', 'Show photos'],
      ['variants', 'Show colors and sizes'],
      ['unit', 'Show each item’s price'],
      ['showTaxes', 'Show taxes when applicable'],
      ['showFees', 'Show additional fees when applicable'],
      ['showSavings', 'Show total savings'],
      ['showStoreCredit', 'Show store credit when applied'],
      ['showPaymentBadges', 'Show available payment badges'],
      ['showTrustBadges', 'Show trust & security badges'],
      ['showContinueShopping', 'Show continue shopping link'],
      ['priceAlignment', 'Price alignment', ['End', 'Start']],
      ['coupon', 'Coupon for signed-in shoppers', ['Hidden', 'Inline', 'Expandable', 'Separate section']],
      ['buttonStyle', 'Button content', ['Standard', 'With icon', 'With total']],
      ['button', 'Button shape', ['Soft corners', 'Pill', 'Square']],
      ['action', 'English button text'],
      ['actionAr', 'Arabic button text'],
    ],
    'Extra information': [
      ['support', 'Customer support link'],
      ['returns', 'Delivery and returns link'],
      ['note', 'English message'],
      ['noteAr', 'Arabic message'],
      ['placement', 'Show message', ['Above products', 'Under products', 'Under summary']],
      ['banner', 'Banner image URL'],
    ],
    Appearance: [
      ['loader', 'Loading style', ['Spinner', 'Skeleton', 'Progress bar']],
      ['direction', 'Text direction', ['Auto', 'LTR', 'RTL']],
      ['inherit', 'Use store colors'],
      ['accent', 'Button color'],
      ['background', 'Page background'],
      ['color', 'Text color'],
      ['width', 'Page width', ['Standard', 'Narrow', 'Wide', 'Full width']],
      ['spacing', 'Space between sections', ['Comfortable', 'Compact', 'Spacious']],
      ['round', 'Rounded corners'],
      ['radius', 'Corner radius (px)', 12, [0, 28]],
      ['outline', 'Outline each section'],
    ],
  },
};
export function commerceModel(pageKey) {
  const cart = pageKey === 'cart';
  function createSection(i = 0) {
    if (!Number.isInteger(i) || !presets[pageKey][i]) i = 0;
    const layout = layouts[pageKey][(cart ? [0, 1, 0, 4, 0, 1, 0, 0] : [1, 0, 2, 3, 0, 1, 0, 2])[i]];
    return {
      id: crypto.randomUUID(),
      visible: true,
      name: presets[pageKey][i],
      desktop: layout,
      tablet: layout,
      mobile: cart ? 'Full screen' : 'Single page',
      summary: summaries[(cart ? [0, 1, 1, 2, 0, 1, 0, 0] : [0, 1, 0, 3, 2, 0, 1, 0])[i]],
      mobileSummary: 'Sticky bottom',
      sku: cart && i === 7,
      brand: false,
      stock: false,
      compare: false,
      badge: false,
      saveForLater: false,
      editItem: false,
      itemNotes: false,
      imagePosition: 'Auto',
      imageRatio: 'Portrait',
      imageFit: 'Cover',
      pricePosition: 'Under name',
      closePosition: 'End',
      closeStyle: 'Icon',
      removeMode: 'Ask first',
      counter: 'Badge',
      zero: false,
      iconAnimation: 'None',
      toastPosition: 'Top',
      toastDuration: 3,
      emptyDescription: 'Find something you love.',
      emptyDescriptionAr: 'اكتشف منتجات تناسبك.',
      shop: 'Continue shopping',
      shopAr: 'متابعة التسوق',
      emptyShowProducts: cart && i === 3,
      emptyShowCategories: false,
      emptyShowRecent: false,
      emptyShowBanner: false,
      freeShippingBar: cart && [3, 6].includes(i),
      freeShippingTarget: 2500,
      freeShippingText: 'You are {amount} away from FREE shipping!',
      freeShippingTextAr: 'متبقي {amount} للحصول على شحن مجاني!',
      showRecommended: cart && [3, 4, 6].includes(i),
      recommendedLayout: 'Grid',
      showFbt: false,
      showRecentlyViewed: false,
      showOfferBar: false,
      offerTargetQty: 3,
      offerText: 'Buy 3 & Get 20% OFF',
      offerTextAr: 'اشترِ 3 قطع واحصل على خصم 20%',
      giftWrapping: i === (cart ? 5 : 6),
      giftWrapPrice: 50,
      giftMessage: false,
      giftMessageConditional: true,
      orderNotes: false,
      showDeliveryReturns: cart && i === 0,
      showStoreServices: false,
      showCustomSection: false,
      customTitle: 'Discover the edit',
      customTitleAr: 'اكتشف التشكيلة المختارة',
      customBody: 'A collection curated for you.',
      customBodyAr: 'مجموعة مختارة خصيصاً لك.',
      customAccordion: true,
      drawer: 'Auto',
      drawerWidth: 440,
      modalWidth: 670,
      motion: 'Slide',
      shade: 'Soft',
      headerStyle: 'Standard',
      footerStyle: 'Minimal',
      progressStyle: 'Numbers',
      review: false,
      validationStyle: 'Inline',
      inputStyle: 'Standard',
      requiredMark: 'Asterisk',
      savedAddressLayout: 'Cards',
      addressFormLayout: 'Inline',
      showCountry: false,
      showCityArea: true,
      showLandmark: false,
      showPostalCode: false,
      showAddressLabel: false,
      showLocation: false,
      showBillingAddress: !cart && i === 7,
      deliveryLayout: 'Simple list',
      showDeliveryIcon: false,
      showDeliveryEstimate: true,
      showDeliveryBadge: true,
      branchLayout: 'List',
      showScheduledDelivery: false,
      showPaymentIcon: true,
      showPaymentDescription: true,
      showPaymentBadge: false,
      dynamicButtonText: true,
      marketingConsent: false,
      invoiceRequest: !cart && i === 7,
      orderItems: 'Detailed',
      qtyDisplay: 'Text',
      editCart: true,
      showNumber: true,
      showPaidBy: true,
      showDate: true,
      showCustomerInfo: true,
      showDeliveryInfo: true,
      showTrackOrder: true,
      showInvoiceBtn: false,
      guestCreateAccount: true,
      summarySide: 'Right',
      summaryWidth: 35,
      pinned: i === 0,
      coupon: i === 0 ? 'Inline' : 'Hidden',
      buttonStyle: 'Standard',
      showTaxes: false,
      showFees: false,
      showSavings: false,
      showStoreCredit: false,
      showPaymentBadges: cart && i === 0,
      showTrustBadges: true,
      showContinueShopping: true,
      priceAlignment: 'End',
      support: '',
      returns: '',
      loader: 'Skeleton',
      direction: 'Auto',
      terms: false,
      termsUrl: '',
      showReceipt: true,
      showCount: true,
      itemStyle: itemStyles[[0, 1, 1, 3, 0, 3, 0, 2][i]],
      quantity: 'Plus and minus',
      variantStyle: 'Inline',
      removeStyle: i === 0 || i === 4 || i === 6 ? 'Text' : 'Icon',
      removePosition: 'End of row',
      confirm: true,
      subtotal: true,
      images: true,
      variants: true,
      unit: true,
      button: 'Soft corners',
      action: cart ? 'Proceed to Checkout' : 'Place Order',
      actionAr: cart ? 'متابعة لإتمام الطلب' : 'تأكيد الطلب',
      note: '',
      noteAr: '',
      banner: '',
      placement: 'Under products',
      empty: 'Your cart is empty',
      emptyAr: 'سلتك فارغة',
      emptyImage: '',
      after: cart && [1, 5].includes(i) ? 'Open cart' : 'Show message',
      count: 'Products',
      form: i === 7 ? 'Two columns' : 'Standard',
      alternative: true,
      instructions: true,
      progress: true,
      method: 'Simple list',
      delivery: '',
      deliveryAr: '',
      thanks: !cart ? (['Detailed', 'Centered', 'Detailed', 'Detailed', 'Centered', 'Split', 'Detailed', 'Detailed'][i]) : 'Centered',
      success: 'Thank you for your order',
      successAr: 'شكراً لطلبك',
      inherit: true,
      accent: '#1b4332',
      background: '#ffffff',
      color: '#1a1f1c',
      spacing: i === 1 ? 'Compact' : 'Comfortable',
      width: 'Standard',
      round: true,
      radius: 10,
      outline: true,
    };
  }
  function initialDesign() {
    const t = createSection();
    return { page: pageKey, schemaVersion: 1, sections: [t], defaultId: t.id };
  }
  function validate(d) {
    if (!d.sections.some((t) => t.visible && t.id === d.defaultId)) return 'Select a default design';
    if (new Set(d.sections.map((x) => x.id)).size !== d.sections.length) return 'Duplicate design';
    for (const t of d.sections) {
      if (!t.name.trim() || !t.action.trim() || !t.actionAr.trim())
        return 'Enter a design name and button labels';
      if (![t.desktop, t.tablet, t.mobile].every((x) => layouts[pageKey].includes(x)))
        return 'Select a layout';
      if (t.terms && !t.termsUrl) return 'Enter the store terms link';
      for (const key of ['banner', 'emptyImage', 'termsUrl', 'support', 'returns'])
        if (t[key] && !/^https:\/\/[^\s]+$/i.test(t[key])) return 'Use an HTTPS image link';
    }
    return '';
  }
  function normalizeDesignContent(raw) {
    const data = typeof raw === 'string' ? JSON.parse(raw) : raw;
    if (data?.page !== pageKey || !Array.isArray(data.sections)) throw Error('Invalid design');
    const sections = data.sections.map((row) => {
      if (!row?.id || typeof row.id !== 'string') throw Error('Invalid design');
      const t = createSection();
      for (const key of Object.keys(t)) if (typeof row[key] === typeof t[key]) t[key] = row[key];
      if (row.removeMode === undefined && row.confirm === false) t.removeMode = 'Remove immediately';
      return t;
    });
    const d = { page: pageKey, schemaVersion: 1, sections, defaultId: data.defaultId };
    if (validate(d)) throw Error(validate(d));
    return d;
  }
  return { pageKey, initialDesign, createSection, normalizeDesignContent, validate };
}
export function publishedCommerce(key, page) {
  try {
    const d = commerceModel(key).normalizeDesignContent(page.content);
    return d.sections.find((t) => t.id === d.defaultId);
  } catch {
    return null;
  }
}
export function subtotal(items) {
  return items.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);
}
export function cartQuantity(items, mode) {
  return mode === 'Units' ? items.reduce((n, p) => n + p.quantity, 0) : items.length;
}
export function orderLines(items) {
  return items.map(({ itemCode, itemSize, itemColor, quantity }) => ({
    itemCode: String(itemCode),
    itemSize: itemSize ?? 0,
    itemColor,
    quantity,
  }));
}
export function addGuestItem(items, item) {
  const existing = items.find(
    (x) => x.itemCode === item.itemCode && x.itemColor === item.itemColor && x.itemSize === item.itemSize,
  );
  if (existing)
    return items.map((x) =>
      x === existing ? { ...x, ...item, id: x.id, quantity: x.quantity + item.quantity } : x,
    );
  return [...items, item];
}
export function guestOrder(values, items, branch = null) {
  const {
    firstName,
    lastName,
    userMobile,
    anotherMobile,
    streetName,
    governorateCode,
    buldingNo,
    floorNo,
    flatNo,
    adressAdditionalInfo,
  } = values;
  return {
    firstName: firstName.trim(),
    lastName: lastName.trim(),
    userMobile,
    anotherMobile: anotherMobile || userMobile,
    streetName: branch ? branch.branchName : streetName.trim(),
    address: branch ? branch.branchAddress : streetName.trim() + ', ' + buldingNo,
    governorateCode: branch ? null : Number(governorateCode),
    buldingNo: branch ? 0 : Number(buldingNo),
    floorNo: floorNo ? Number(floorNo) : null,
    flatNo: flatNo ? Number(flatNo) : null,
    adressAdditionalInfo: adressAdditionalInfo || '',
    patmentType: 1,
    methodType: 51,
    willCollectFromBranch: !!branch,
    branch: branch?.branchCode,
    details: orderLines(items),
  };
}

export function afterAdding(setting, mode) {
  if (mode === 'buy') return 'checkout';
  if (mode === 'cart_page' || setting === 'Open cart' || setting === 'Open modal' || setting === 'Redirect to cart')
    return 'cart';
  if (mode === 'toast' || setting === 'Show message' || setting === 'Inline confirmation') return 'message';
  return 'stay';
}

export function voucherAmount(voucher, total) {
  if (!voucher || !(voucher.docValue > 0)) return 0;
  const amount =
    voucher.docType === 1
      ? (total * voucher.docValue) / 100
      : voucher.docType === 2
        ? Number(voucher.docValue)
        : 0;
  return Math.min(total, Math.round(amount * 100) / 100);
}

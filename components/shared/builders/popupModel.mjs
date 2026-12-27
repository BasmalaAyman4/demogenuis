import { uid, safeUrl } from './customPageModel.mjs';

export { uid, safeUrl };
export const pageKey = 'popups';

// Stage 01 · 16 Popup Types (PUT-01 .. PUT-16)
export const popupTypes = [
  'Welcome Popup',
  'Promotional Popup',
  'Announcement Popup',
  'Newsletter Popup',
  'Coupon Popup',
  'Exit Intent Popup',
  'Cart Reminder',
  'Free Shipping Popup',
  'Product Recommendations',
  'New Collection',
  'Back in Stock',
  'Download App',
  'Spin to Win',
  'Store Notice',
  'Language & Currency',
  'Cookie & Privacy Preferences',
];

// 8 Popup Layouts (PUL-01 .. PUL-08)
export const popupLayouts = [
  'Centered Modal',
  'Side Drawer',
  'Corner Slide-in',
  'Top Bar',
  'Bottom Bar',
  'Full Screen',
  'Bottom Sheet',
  'Floating Teaser',
];

// 8 Internal Content Layouts (PCL-01 .. PCL-08)
export const internalLayouts = [
  'Image Top',
  'Image Left',
  'Image Right',
  'Image Middle',
  'Content Only',
  'Background Image',
  'Image Only',
  'Custom Blocks',
];

export const positions = ['Center', 'Left', 'Right', 'Top', 'Bottom', 'Bottom Right', 'Bottom Left'];
export const bgTypes = ['Solid', 'Transparent', 'Gradient', 'Image', 'Video'];
export const overlayModes = ['Dark overlay', 'Blurred background', 'No overlay'];
export const borderStyles = ['None', 'Solid', 'Dashed'];
export const shadowStyles = ['None', 'Soft', 'Medium', 'Elevated'];
export const alignModes = ['Left', 'Center', 'Right'];
export const vAlignModes = ['Top', 'Middle', 'Bottom'];
export const closeStyles = ['Icon', 'Text', 'Both'];
export const buttonStyles = ['Solid', 'Outline', 'Text'];

// Stage 04 · Triggers & Targeting
export const triggerTypes = [
  'Page Load',
  'Time Delay',
  'Scroll Depth',
  'On Click',
  'Exit Intent',
  'Inactivity',
  'Cart Updated',
  'Page View Count',
];
export const triggerMatchModes = ['Any (OR)', 'All (AND)'];
export const visitorTypes = ['All', 'New', 'Returning'];
export const accountStates = ['All', 'Guest', 'Registered'];
export const customerSegments = ['All', 'First Order Eligible', 'Existing', 'Loyalty', 'Custom'];
export const pageTargets = [
  'Home',
  'Product Listing',
  'Product Details',
  'Search Results',
  'Cart',
  'Checkout',
  'My Account',
  'Custom Pages',
];
export const deviceTargets = ['Desktop', 'Tablet', 'Mobile'];
export const localeTargets = ['All', 'EN', 'AR'];
export const cartConditionTypes = [
  'None',
  'Cart Empty',
  'Cart Not Empty',
  'Cart Amount',
  'Cart Quantity',
  'Product Exists',
  'Category Exists',
  'Coupon Applied',
  'Free Shipping Eligible',
  'Free Shipping Remaining',
];
export const scheduleModes = ['Always', 'Scheduled'];
export const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// Stage 05 · Behavior
export const frequencyTypes = [
  'Every Visit',
  'Once Per Session',
  'Once Per Day',
  'Once Per Visitor',
  'Maximum Impressions',
  'Custom Interval',
  'Until Action Completed',
];
export const closeMethods = [
  ['closeButton', 'Close Button', true],
  ['clickOutside', 'Click Outside', false],
  ['escKey', 'ESC Key', false],
  ['swipeDismiss', 'Swipe Dismiss (Mobile)', false],
  ['closeAfterAction', 'Close After Action', false],
  ['autoClose', 'Auto Close (Bars/Notices)', false],
];
export const dismissActions = ['Dismiss', 'Minimize to Teaser', 'Do Not Show Again'];
export const conflictModes = ['Queue', 'Skip'];
export const animations = ['Fade', 'None', 'Slide Up', 'Slide Down', 'Slide Left', 'Slide Right', 'Zoom', 'Scale / Bounce'];
export const easings = ['ease-out', 'ease-in-out', 'linear', 'spring'];
export const displayStates = [
  'Ready',
  'Loading',
  'Empty / Unavailable',
  'Processing',
  'Validation Error',
  'Success',
  'Error',
  'Expired',
  'Minimized',
  'Prize Result',
];
export const postActionModes = ['Keep open', 'Replace content', 'Close', 'Minimize', 'Stop display'];

// Stage 02 · 34 Popup Content Blocks (PUB-01 .. PUB-34) — NO custom HTML/JS per PU-D52
export const blockCatalog = [
  // Text & Branding
  { code: 'PUB-01', type: 'heading', group: 'Text & Branding', label: 'Heading', title: '20% OFF Your First Order', text: 'H2' },
  { code: 'PUB-02', type: 'rich_text', group: 'Text & Branding', label: 'Rich Text', title: 'Description', text: 'Explore curated essentials and seasonal offers.' },
  { code: 'PUB-03', type: 'badge', group: 'Text & Branding', label: 'Badge', title: 'LIMITED OFFER', text: '' },
  { code: 'PUB-04', type: 'icon', group: 'Text & Branding', label: 'Icon', title: 'Sparkles', text: '28' },
  { code: 'PUB-05', type: 'logo', group: 'Text & Branding', label: 'Logo', title: 'STUDIO', text: '' },
  // Media & Layout
  { code: 'PUB-06', type: 'image', group: 'Media & Layout', label: 'Image', title: 'Campaign visual', text: 'cover' },
  { code: 'PUB-07', type: 'video', group: 'Media & Layout', label: 'Video', title: 'Campaign film', text: '0:30' },
  { code: 'PUB-08', type: 'divider', group: 'Media & Layout', label: 'Divider', title: 'Divider', text: 'solid' },
  { code: 'PUB-09', type: 'spacer', group: 'Media & Layout', label: 'Spacer', title: 'Spacer', text: '16' },
  { code: 'PUB-10', type: 'content_group', group: 'Media & Layout', label: 'Content Group', title: 'Offer details', text: 'Eligible orders only. Terms apply.' },
  // Actions & Navigation
  { code: 'PUB-11', type: 'button', group: 'Actions & Navigation', label: 'Button', title: 'Shop Now', text: '/search' },
  { code: 'PUB-12', type: 'text_link', group: 'Actions & Navigation', label: 'Text Link', title: 'No, thanks', text: '#dismiss' },
  { code: 'PUB-13', type: 'button_group', group: 'Actions & Navigation', label: 'Button Group', title: 'Shop Women|Shop Men', text: '/search' },
  { code: 'PUB-14', type: 'close_button', group: 'Actions & Navigation', label: 'Close Button', title: 'Close', text: 'Icon' },
  // Commerce
  { code: 'PUB-15', type: 'coupon_code', group: 'Commerce', label: 'Coupon Code', title: 'WELCOME20', text: 'Copy code & apply at checkout' },
  { code: 'PUB-16', type: 'countdown', group: 'Commerce', label: 'Countdown Timer', title: 'Offer ends in', text: '02:14:36' },
  { code: 'PUB-17', type: 'free_shipping', group: 'Commerce', label: 'Free Shipping Progress', title: 'EGP 249 away from FREE shipping!', text: '750|999' },
  { code: 'PUB-18', type: 'product_card', group: 'Commerce', label: 'Product Card', title: 'Featured item', text: '' },
  { code: 'PUB-19', type: 'product_collection', group: 'Commerce', label: 'Product Collection', title: 'You May Also Like', text: 'grid' },
  { code: 'PUB-20', type: 'cart_summary', group: 'Commerce', label: 'Cart Preview & Summary', title: 'Your Shopping Bag', text: 'You left an item in your bag.' },
  // Forms & Subscription
  { code: 'PUB-21', type: 'form_container', group: 'Forms & Subscription', label: 'Form Container', title: 'Join Our Community', text: 'Subscribe' },
  { code: 'PUB-22', type: 'input_field', group: 'Forms & Subscription', label: 'Input Field', title: 'Email address', text: 'Enter your email' },
  { code: 'PUB-23', type: 'text_area', group: 'Forms & Subscription', label: 'Text Area', title: 'Message', text: 'Write your message...' },
  { code: 'PUB-24', type: 'dropdown', group: 'Forms & Subscription', label: 'Dropdown', title: 'Topic', text: 'Offers\nNew arrivals\nSupport' },
  { code: 'PUB-25', type: 'choice_field', group: 'Forms & Subscription', label: 'Choice Field', title: 'Preferred contact', text: 'Email\nWhatsApp\nPhone' },
  { code: 'PUB-26', type: 'consent', group: 'Forms & Subscription', label: 'Consent Block', title: 'I agree to receive marketing updates.', text: '/pages/privacy-policy' },
  { code: 'PUB-27', type: 'form_feedback', group: 'Forms & Subscription', label: 'Form Feedback', title: 'Thank you for subscribing.', text: 'success' },
  // Special / Integration
  { code: 'PUB-28', type: 'app_buttons', group: 'Special / Integration', label: 'App Download Buttons', title: 'App Store|Google Play', text: '' },
  { code: 'PUB-29', type: 'qr_code', group: 'Special / Integration', label: 'QR Code', title: 'Scan to open the app', text: 'Store-supplied QR image' },
  { code: 'PUB-30', type: 'spin_wheel', group: 'Special / Integration', label: 'Spin Wheel', title: 'Spin the Wheel', text: '10%|Gift|15%|Try again|5%|Points' },
  { code: 'PUB-31', type: 'prize_result', group: 'Special / Integration', label: 'Prize Result', title: 'EXAMPLE10', text: 'Your reward: 10% OFF' },
  { code: 'PUB-32', type: 'locale_selector', group: 'Special / Integration', label: 'Language & Currency Selector', title: 'Save Preferences', text: 'English|EGP' },
  { code: 'PUB-33', type: 'privacy_prefs', group: 'Special / Integration', label: 'Privacy Preferences', title: 'Save Choices|Reject Optional', text: 'Essential|Analytics|Marketing' },
  { code: 'PUB-34', type: 'store_info', group: 'Special / Integration', label: 'Store Information', title: 'Customer Support', text: 'hello@store.example\n+20 100 000 0000\nDaily 10 AM – 10 PM' },
];

export const blockByType = Object.fromEntries(blockCatalog.map((b) => [b.type, b]));
export const blockGroups = [...new Set(blockCatalog.map((b) => b.group))];

// Stage 06 · 20 Ready-Made Templates (PPT-01 .. PPT-20) in 5 categories
export const templateCategories = [
  'All',
  'Welcome & Promotion',
  'Engagement & Retention',
  'Commerce & Products',
  'Store & Preferences',
  'Creative Layouts',
];

export const templateCatalog = [
  // Welcome & Promotion
  { id: 'PPT-01', name: 'Classic Welcome', category: 'Welcome & Promotion', type: 'Welcome Popup', layout: 'Centered Modal', mobileLayout: 'Bottom Sheet', internal: 'Image Left', title: 'Welcome to STUDIO', subtitle: 'Explore selected items for your first order.', cta: 'Shop Now', badge: 'WELCOME', blocks: ['badge', 'heading', 'rich_text', 'button', 'text_link'], desc: 'Welcome image, message & CTA' },
  { id: 'PPT-02', name: 'Promotional Offer', category: 'Welcome & Promotion', type: 'Promotional Popup', layout: 'Centered Modal', mobileLayout: 'Bottom Sheet', internal: 'Image Right', title: '20% OFF', subtitle: 'Explore selected items and seasonal offers.', cta: 'Shop Now', badge: 'SPECIAL OFFER', blocks: ['badge', 'heading', 'rich_text', 'button', 'text_link'], desc: 'Campaign visual, offer & CTA' },
  { id: 'PPT-03', name: 'Coupon Reveal', category: 'Welcome & Promotion', type: 'Coupon Popup', layout: 'Centered Modal', mobileLayout: 'Centered Modal', internal: 'Content Only', title: 'Your Coupon Code', subtitle: 'Copy your code and shop eligible products.', cta: 'Shop Now', coupon: 'WELCOME20', blocks: ['heading', 'rich_text', 'coupon_code', 'button'], desc: 'Copyable promo code from approved source' },
  { id: 'PPT-04', name: 'Announcement Bar', category: 'Welcome & Promotion', type: 'Announcement Popup', layout: 'Top Bar', mobileLayout: 'Top Bar', internal: 'Content Only', title: 'New season is here — explore our latest collection', subtitle: '', cta: 'View Details', blocks: ['rich_text', 'button'], desc: 'Slim announcement banner at top of page' },
  // Engagement & Retention
  { id: 'PPT-05', name: 'Newsletter Signup', category: 'Engagement & Retention', type: 'Newsletter Popup', layout: 'Side Drawer', mobileLayout: 'Bottom Sheet', internal: 'Content Only', title: 'Join Our Community', subtitle: 'Get offers and news in your inbox.', cta: 'Subscribe', blocks: ['heading', 'rich_text', 'input_field', 'consent', 'button', 'text_link'], desc: 'Email signup with consent checkbox' },
  { id: 'PPT-06', name: 'Exit Offer', category: 'Engagement & Retention', type: 'Exit Intent Popup', layout: 'Centered Modal', mobileLayout: 'Centered Modal', internal: 'Content Only', title: 'Wait before you go', subtitle: '20% OFF eligible orders. Terms apply.', cta: 'Shop Now', coupon: 'OFFER20', trigger: 'Exit Intent', blocks: ['heading', 'rich_text', 'coupon_code', 'button', 'text_link'], desc: 'Exit-intent retention offer' },
  { id: 'PPT-07', name: 'Download App', category: 'Engagement & Retention', type: 'Download App', layout: 'Corner Slide-in', mobileLayout: 'Bottom Bar', internal: 'Content Only', title: 'Download our app', subtitle: 'Scan QR or tap below to shop faster.', cta: 'Get the App', blocks: ['heading', 'qr_code', 'app_buttons'], desc: 'App store links & QR code' },
  { id: 'PPT-08', name: 'Spin to Win', category: 'Engagement & Retention', type: 'Spin to Win', layout: 'Centered Modal', mobileLayout: 'Full Screen', internal: 'Custom Blocks', title: 'Spin to Win', subtitle: 'Illustrative rewards preview only.', cta: 'Spin the Wheel', blocks: ['heading', 'spin_wheel'], desc: 'Interactive prize wheel preview' },
  // Commerce & Products
  { id: 'PPT-09', name: 'Cart Reminder', category: 'Commerce & Products', type: 'Cart Reminder', layout: 'Side Drawer', mobileLayout: 'Bottom Sheet', internal: 'Content Only', title: 'Your Shopping Bag', subtitle: 'You left an item in your bag.', cta: 'Continue to Checkout', trigger: 'Cart Updated', cartCond: 'Cart Not Empty', blocks: ['heading', 'cart_summary', 'button', 'text_link'], desc: 'Live bag summary & checkout nudge' },
  { id: 'PPT-10', name: 'Free Shipping Progress', category: 'Commerce & Products', type: 'Free Shipping Popup', layout: 'Bottom Bar', mobileLayout: 'Bottom Bar', internal: 'Content Only', title: 'EGP 249 away from FREE shipping!', subtitle: '', cta: 'Continue Shopping', cartCond: 'Free Shipping Remaining', blocks: ['free_shipping', 'button'], desc: 'Bottom progress bar for free shipping' },
  { id: 'PPT-11', name: 'Product Recommendations', category: 'Commerce & Products', type: 'Product Recommendations', layout: 'Side Drawer', mobileLayout: 'Bottom Sheet', internal: 'Content Only', title: 'You May Also Like', subtitle: 'Curated picks using shared product cards.', cta: 'View Collection', blocks: ['heading', 'product_collection', 'button'], desc: 'Suggested products drawer' },
  { id: 'PPT-12', name: 'New Collection', category: 'Commerce & Products', type: 'New Collection', layout: 'Centered Modal', mobileLayout: 'Bottom Sheet', internal: 'Image Right', title: 'Discover your style', subtitle: 'Explore our newest arrivals.', cta: 'Shop Now', badge: 'NEW COLLECTION', blocks: ['badge', 'heading', 'rich_text', 'button', 'text_link'], desc: 'Launch announcement for new collection' },
  // Store & Preferences
  { id: 'PPT-13', name: 'Back in Stock', category: 'Store & Preferences', type: 'Back in Stock', layout: 'Centered Modal', mobileLayout: 'Bottom Sheet', internal: 'Content Only', title: 'Back in Stock Alert', subtitle: 'Notify me when this item is available.', cta: 'Notify Me', blocks: ['heading', 'product_card', 'input_field', 'button', 'text_link'], desc: 'Restock email alert form' },
  { id: 'PPT-14', name: 'Store Notice', category: 'Store & Preferences', type: 'Store Notice', layout: 'Top Bar', mobileLayout: 'Top Bar', internal: 'Content Only', title: 'Holiday hours: see store information', subtitle: '', cta: 'View Details', blocks: ['rich_text', 'button'], desc: 'Working hours & store notices' },
  { id: 'PPT-15', name: 'Language & Currency', category: 'Store & Preferences', type: 'Language & Currency', layout: 'Centered Modal', mobileLayout: 'Bottom Sheet', internal: 'Content Only', title: 'Shopping Preferences', subtitle: 'Choose your language and currency.', cta: 'Save Preferences', blocks: ['heading', 'locale_selector'], desc: 'Locale & currency chooser' },
  { id: 'PPT-16', name: 'Privacy Preferences', category: 'Store & Preferences', type: 'Cookie & Privacy Preferences', layout: 'Centered Modal', mobileLayout: 'Bottom Sheet', internal: 'Content Only', title: 'Privacy Preferences', subtitle: 'Manage your supported privacy choices.', cta: 'Save Choices', blocks: ['heading', 'rich_text', 'privacy_prefs'], desc: 'Consent & cookie preferences UI' },
  // Creative Layouts
  { id: 'PPT-17', name: 'Image Only Campaign', category: 'Creative Layouts', type: 'Promotional Popup', layout: 'Centered Modal', mobileLayout: 'Centered Modal', internal: 'Image Only', title: 'SPECIAL OFFER', subtitle: 'Shop the collection', cta: 'Shop Now', blocks: ['heading', 'button'], desc: 'Full campaign visual with overlay CTA' },
  { id: 'PPT-18', name: 'Mobile First Popup', category: 'Creative Layouts', type: 'Promotional Popup', layout: 'Corner Slide-in', mobileLayout: 'Bottom Sheet', internal: 'Image Top', title: '20% OFF', subtitle: 'Corner card on desktop, sheet on mobile.', cta: 'Shop Now', badge: 'SPECIAL OFFER', blocks: ['badge', 'heading', 'rich_text', 'button', 'text_link'], desc: 'Corner slide-in + mobile bottom sheet' },
  { id: 'PPT-19', name: 'Floating Offer', category: 'Creative Layouts', type: 'Promotional Popup', layout: 'Floating Teaser', mobileLayout: 'Floating Teaser', internal: 'Content Only', title: 'Get 20% OFF', subtitle: 'Tap to reopen offer.', cta: 'Get 20% OFF', blocks: ['button'], desc: 'Minimized floating teaser trigger' },
  { id: 'PPT-20', name: 'Full Screen Campaign', category: 'Creative Layouts', type: 'New Collection', layout: 'Full Screen', mobileLayout: 'Full Screen', internal: 'Image Right', title: 'Discover your style', subtitle: 'Explore selected items.', cta: 'Shop Now', badge: 'NEW COLLECTION', blocks: ['badge', 'heading', 'rich_text', 'button', 'text_link'], desc: 'Full-viewport campaign takeover' },
];

export const presets = templateCatalog.map((t) => t.name);

export function createPopupBlock(type = 'heading', overrides = {}) {
  const meta = blockByType[type] || blockCatalog[0];
  return {
    id: uid('pb'),
    type: meta.type,
    visible: true,
    title: meta.title,
    text: meta.text,
    url: '',
    imageUrl: '',
    align: 'Center',
    ...overrides,
  };
}

export function createSection(index = 0) {
  const tpl = templateCatalog[index] || templateCatalog[0];
  const isBar = tpl.layout === 'Top Bar' || tpl.layout === 'Bottom Bar';
  const isTeaser = tpl.layout === 'Floating Teaser';
  return {
    id: uid('pop'),
    templateId: tpl.id,
    name: tpl.name,
    visible: true,
    active: false, // PU-D150: inactive by default until explicitly enabled & published
    priority: index + 1,
    popupType: tpl.type,
    layout: tpl.layout,
    mobileLayout: tpl.mobileLayout || tpl.layout,
    internalLayout: tpl.internal,
    // Independent campaign content (PU-D22 / PU-D145)
    title: tpl.title,
    titleAr: '',
    subtitle: tpl.subtitle,
    subtitleAr: '',
    badge: tpl.badge || '',
    badgeAr: '',
    ctaText: tpl.cta || 'Shop Now',
    ctaTextAr: '',
    ctaLink: '/search',
    dismissText: 'No, thanks',
    couponCode: tpl.coupon || '',
    imageUrl: '',
    showImageOverlay: true,
    imageOverlayColor: '#60378c',
    imageOverlayTextColor: '#ffffff',
    teaserText: tpl.cta || 'Get 20% OFF',
    teaserTextAr: '',
    blocks: (tpl.blocks || ['heading', 'rich_text', 'button']).map((bType) => {
      if (bType === 'heading') return createPopupBlock(bType, { title: tpl.title });
      if (bType === 'rich_text') return createPopupBlock(bType, { text: tpl.subtitle || tpl.title });
      if (bType === 'badge') return createPopupBlock(bType, { title: tpl.badge || 'OFFER' });
      if (bType === 'button') return createPopupBlock(bType, { title: tpl.cta || 'Shop Now', text: '/search' });
      if (bType === 'coupon_code') return createPopupBlock(bType, { title: tpl.coupon || 'WELCOME20' });
      return createPopupBlock(bType);
    }),
    // Stage 03 · Design Settings
    position: tpl.layout === 'Top Bar' ? 'Top' : tpl.layout === 'Bottom Bar' ? 'Bottom' : tpl.layout === 'Corner Slide-in' || isTeaser ? 'Bottom Right' : 'Center',
    width: isBar ? 100 : tpl.layout === 'Side Drawer' ? 420 : tpl.layout === 'Corner Slide-in' ? 340 : 620,
    maxHeight: 90,
    offset: isBar ? 0 : 24,
    bgType: 'Solid',
    bgColor: '#ffffff',
    bgGradient: 'linear-gradient(135deg, #f5f0fc 0%, #ffffff 100%)',
    bgImage: '',
    overlayMode: isBar || tpl.layout === 'Corner Slide-in' || isTeaser ? 'No overlay' : 'Dark overlay',
    overlayOpacity: 45,
    overlayBlur: 4,
    borderStyle: 'None',
    borderColor: '#e4dfec',
    radius: isBar ? 0 : 16,
    shadow: isBar ? 'Soft' : 'Elevated',
    padding: isBar ? 12 : 28,
    contentGap: 12,
    hAlign: 'Center',
    vAlign: 'Middle',
    inherit: true,
    accent: '#60378c',
    textColor: '#261e31',
    closeStyle: 'Icon',
    buttonStyle: 'Solid',
    // Stage 04 · Triggers & Targeting (Checkout excluded by default per PU-D102)
    triggers: [tpl.trigger || 'Time Delay'],
    triggerMatch: 'Any (OR)',
    delaySeconds: 5,
    scrollPercent: 40,
    inactivitySeconds: 20,
    pageViewCount: 2,
    onClickSelector: '',
    visitorType: 'All',
    accountState: 'All',
    segment: 'All',
    includePages: ['Home', 'Product Listing', 'Product Details'],
    excludePages: ['Checkout'],
    customPageSlugs: [],
    devices: ['Desktop', 'Tablet', 'Mobile'],
    localeTarget: 'All',
    cartCondition: tpl.cartCond || 'None',
    cartThreshold: 999,
    scheduleMode: 'Always',
    startDate: '',
    endDate: '',
    days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    hoursFrom: '09:00',
    hoursTo: '23:59',
    timezone: 'Africa/Cairo',
    paused: false,
    // Stage 05 · Behavior
    frequency: 'Once Per Session',
    maxImpressions: 3,
    intervalHours: 24,
    closeMethods: {
      closeButton: true,
      clickOutside: !isBar,
      escKey: true,
      swipeDismiss: true,
      closeAfterAction: false,
      autoClose: false,
    },
    autoCloseSeconds: 8,
    dismissAction: 'Dismiss',
    conflictMode: 'Queue',
    allowCoexistence: isBar || isTeaser,
    animation: tpl.layout === 'Top Bar' ? 'Slide Down' : tpl.layout === 'Bottom Bar' || tpl.layout === 'Bottom Sheet' ? 'Slide Up' : 'Fade',
    animDuration: 280,
    animDelay: 0,
    easing: 'ease-out',
    reducedMotion: false,
    postAction: 'Keep open',
    lockScroll: tpl.layout === 'Centered Modal' || tpl.layout === 'Full Screen',
  };
}

export const fields = {
  Design: {
    position: positions,
    width: 620,
    offset: 24,
    bgType: bgTypes,
    bgColor: '#ffffff',
    bgGradient: 'linear-gradient(135deg, #f5f0fc 0%, #ffffff 100%)',
    bgImage: '',
    overlayMode: overlayModes,
    overlayOpacity: 45,
    overlayBlur: 4,
    borderStyle: borderStyles,
    borderColor: '#e4dfec',
    radius: 16,
    shadow: shadowStyles,
    padding: 28,
    contentGap: 12,
    hAlign: alignModes,
    vAlign: vAlignModes,
    closeStyle: closeStyles,
    buttonStyle: buttonStyles,
    inherit: true,
    accent: '#60378c',
    textColor: '#261e31',
  },
  Behavior: {
    frequency: frequencyTypes,
    maxImpressions: 3,
    intervalHours: 24,
    dismissAction: dismissActions,
    conflictMode: conflictModes,
    allowCoexistence: false,
    animation: animations,
    animDuration: 280,
    animDelay: 0,
    easing: easings,
    postAction: postActionModes,
    lockScroll: true,
    reducedMotion: false,
  },
};

export function normalizePopup(raw, fallbackIndex = 0) {
  const base = createSection(fallbackIndex);
  const src = raw && typeof raw === 'object' ? raw : {};
  const blocks = Array.isArray(src.blocks)
    ? src.blocks.filter((b) => b && typeof b === 'object' && blockByType[b.type]).map((b) => ({ ...createPopupBlock(b.type), ...b }))
    : base.blocks;
  const excludePages = Array.isArray(src.excludePages) ? src.excludePages : base.excludePages;
  return {
    ...base,
    ...src,
    id: typeof src.id === 'string' && src.id ? src.id : base.id,
    name: typeof src.name === 'string' && src.name.trim() ? src.name : base.name,
    popupType: popupTypes.includes(src.popupType) ? src.popupType : base.popupType,
    layout: popupLayouts.includes(src.layout) ? src.layout : base.layout,
    mobileLayout: popupLayouts.includes(src.mobileLayout) ? src.mobileLayout : base.mobileLayout,
    internalLayout: internalLayouts.includes(src.internalLayout) ? src.internalLayout : base.internalLayout,
    blocks,
    closeMethods: { ...base.closeMethods, ...(src.closeMethods || {}), closeButton: true }, // Always closeable (PU-D30)
    excludePages,
    visible: src.visible !== false,
  };
}

export function initialDesign() {
  const first = createSection(0);
  return { defaultId: first.id, sections: [first], customTemplates: [] };
}

export function normalizeDesignContent(raw) {
  const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
  if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.sections) || !parsed.sections.length) {
    return initialDesign();
  }
  const sections = parsed.sections.map((item, i) => normalizePopup(item, i % templateCatalog.length));
  const defaultId = sections.some((p) => p.id === parsed.defaultId) ? parsed.defaultId : sections[0].id;
  return { defaultId, sections, customTemplates: Array.isArray(parsed.customTemplates) ? parsed.customTemplates.slice(0, 40) : [] };
}

export function validate(design) {
  if (!design || !Array.isArray(design.sections) || !design.sections.length) {
    return 'Create at least one popup.';
  }
  const visible = design.sections.filter((p) => p.visible);
  if (!visible.length) return 'Keep at least one popup visible.';
  if (!visible.some((p) => p.id === design.defaultId)) return 'Default popup must be visible.';
  const ids = new Set();
  for (const p of design.sections) {
    if (!p.id || ids.has(p.id)) return 'Each popup needs a unique ID.';
    ids.add(p.id);
    if (!p.name?.trim()) return 'Every popup needs a name.';
    if (p.imageUrl && !safeUrl(p.imageUrl)) return `Invalid image URL in "${p.name}".`;
    if (p.bgImage && !safeUrl(p.bgImage)) return `Invalid background image URL in "${p.name}".`;
  }
  return '';
}

export function publishedPopups(raw) {
  if (!raw) return [];
  try {
    const content = raw?.data?.content ?? raw?.content ?? raw;
    const design = normalizeDesignContent(content);
    return design.sections
      .filter((p) => p.visible && p.active && !p.paused)
      .sort((a, b) => (a.priority ?? 99) - (b.priority ?? 99));
  } catch {
    return [];
  }
}

/**
 * Resolves which popup(s) match a storefront page context.
 * Exclusion always wins (PU-D101). Checkout is excluded by default (PU-D102).
 */
export function matchPopupsForContext(popups, { pageType = 'Home', device = 'Desktop', locale = 'en', customSlug = '' } = {}) {
  const list = Array.isArray(popups) ? popups : [];
  const loc = locale === 'ar' ? 'AR' : 'EN';
  return list.filter((p) => {
    if (!p.active || p.paused || !p.visible) return false;
    if (Array.isArray(p.devices) && p.devices.length && !p.devices.includes(device)) return false;
    if (p.localeTarget && p.localeTarget !== 'All' && p.localeTarget !== loc) return false;
    if (Array.isArray(p.excludePages) && p.excludePages.includes(pageType)) return false;
    if (Array.isArray(p.includePages) && p.includePages.length && !p.includePages.includes(pageType)) return false;
    if (pageType === 'Custom Pages' && customSlug && Array.isArray(p.customPageSlugs) && p.customPageSlugs.length && !p.customPageSlugs.includes(customSlug)) {
      return false;
    }
    return true;
  });
}

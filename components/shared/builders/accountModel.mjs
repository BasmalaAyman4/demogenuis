export const pageKey = 'account';

export const presets = [
  'Classic Account',
  'Minimal Account',
  'Mobile First',
  'Fashion Account',
  'Beauty Account',
  'Loyalty Account',
  'Business Account',
  'Complete Account',
];

export const presetMeta = [
  { name: 'Classic Account', category: 'Classic', desc: 'Sidebar navigation + summary dashboard for most stores.' },
  { name: 'Minimal Account', category: 'Minimal', desc: 'Horizontal tabs with clean whitespace and simple summary.' },
  { name: 'Mobile First', category: 'Mobile', desc: 'Compact list navigation with drawer login for mobile shoppers.' },
  { name: 'Fashion Account', category: 'Fashion', desc: 'Sidebar with personalized picks, wishlist, and split login.' },
  { name: 'Beauty Account', category: 'Beauty', desc: 'Dashboard cards with preferences and split login.' },
  { name: 'Loyalty Account', category: 'Loyalty', desc: 'Card hub highlighting membership points, wallet, and rewards.' },
  { name: 'Business Account', category: 'Business', desc: 'Sidebar with order table, invoices, and quick reordering.' },
  { name: 'Complete Account', category: 'Complete', desc: 'Full-service card dashboard with modal login and all sections.' },
];

export const layouts = ['Sidebar', 'Horizontal tabs', 'Dashboard cards', 'Compact list'];
export const loginLayouts = ['Centered', 'Split', 'Modal', 'Drawer'];
export const loginMethods = ['Email & password', 'Mobile & password', 'Mobile OTP'];
export const dashboardLayouts = ['Summary', 'Activity', 'Personalized'];
export const profileLayouts = ['Editable form', 'Profile cards', 'Grouped settings'];
export const addressLayouts = ['Cards', 'List', 'Accordion'];
export const addressFormModes = ['Inline', 'Modal', 'Drawer', 'Separate page'];
export const orderLayouts = ['Cards', 'Table', 'Compact list'];
export const orderDetailsLayouts = ['Split', 'Single column', 'Accordion'];
export const orderTrackingLayouts = ['Horizontal', 'Vertical', 'Status card'];
export const guestPolicies = ['Account optional', 'Account required', 'Guest first'];

export const accountTabs = {
  overview: ['Overview', 'نظرة عامة'],
  profile: ['My profile', 'ملفي الشخصي'],
  orders: ['My orders', 'طلباتي'],
  addresses: ['My addresses', 'عناويني'],
  wishlist: ['Wishlist', 'المفضلة'],
  saved: ['Saved for later', 'محفوظ للاحقاً'],
  recent: ['Recently viewed', 'شوهد مؤخراً'],
  loyalty: ['Rewards', 'نقاط الولاء'],
  wallet: ['My wallet', 'محفظتي'],
  coupons: ['Coupons', 'الكوبونات'],
  referral: ['Referral', 'دعوة الأصدقاء'],
  reviews: ['My reviews', 'تقييماتي'],
  returns: ['Returns', 'الاسترجاع'],
  notifications: ['Notifications', 'الإشعارات'],
  support: ['Customer support', 'الدعم'],
  payments: ['Payment methods', 'طرق الدفع'],
  preferences: ['Preferences', 'التفضيلات'],
  custom: ['Custom section', 'قسم مخصص'],
  logout: ['Logout', 'تسجيل الخروج'],
};

export const registrationBlocks = [
  ['fullName', 'Full name (RB-01)'],
  ['firstLastName', 'First / Last name (RB-02)'],
  ['mobile', 'Mobile number (RB-03)', true],
  ['email', 'Email address (RB-04)'],
  ['password', 'Password (RB-05)'],
  ['confirmPassword', 'Confirm password (RB-06)'],
  ['gender', 'Gender (RB-07)'],
  ['dob', 'Date of birth (RB-08)'],
  ['referralCode', 'Referral code (RB-09)'],
  ['customFields', 'Custom fields (RB-10)'],
  ['terms', 'Terms & conditions (RB-11)', true],
  ['marketing', 'Marketing consent (RB-12)'],
  ['createBtn', 'Create account button (RB-13)', true],
  ['loginLink', 'Login link (RB-14)', true],
];

export const dashboardBlocks = [
  ['welcome', 'Welcome header (DBB-01)'],
  ['profileSummary', 'Profile summary (DBB-02)'],
  ['stats', 'Account statistics (DBB-03)'],
  ['latestOrder', 'Latest order (DBB-04)'],
  ['recentOrders', 'Recent orders (DBB-05)'],
  ['defaultAddress', 'Default address (DBB-06)'],
  ['loyaltySummary', 'Loyalty summary (DBB-07)'],
  ['walletSummary', 'Wallet summary (DBB-08)'],
  ['wishlistPreview', 'Wishlist preview (DBB-09)'],
  ['recommended', 'Recommended products (DBB-10)'],
  ['quickActions', 'Quick actions (DBB-11)'],
  ['promoBanner', 'Promotional banner (DBB-12)'],
];

export const profileFields = [
  ['photo', 'Profile photo (PF-F01)'],
  ['fullName', 'Full name (PF-F02)', true],
  ['mobile', 'Mobile number (PF-F03)', true],
  ['email', 'Email address (PF-F04)'],
  ['gender', 'Gender (PF-F05)'],
  ['dob', 'Date of birth (PF-F06)'],
  ['language', 'Preferred language (PF-F07)'],
  ['customerId', 'Customer ID (read-only · PF-F08)'],
  ['memberSince', 'Member since (read-only · PF-F09)'],
  ['membershipLevel', 'Membership level (read-only · PF-F10)'],
  ['shoppingPrefs', 'Shopping preferences (PF-F11)'],
  ['marketingPrefs', 'Marketing preferences (PF-F12)'],
  ['customFields', 'Custom fields (PF-F13)'],
];

export const addressCardBlocks = [
  ['label', 'Address label (ABB-01)'],
  ['icon', 'Address icon (ABB-02)'],
  ['defaultBadge', 'Default badge (ABB-03)'],
  ['recipient', 'Recipient name (ABB-04)', true],
  ['mobile', 'Mobile number (ABB-05)', true],
  ['altPhone', 'Alternative phone (ABB-06)'],
  ['fullAddress', 'Full address (ABB-07)', true],
  ['details', 'Address details (ABB-08)'],
  ['mapLink', 'View on map (ABB-09)'],
  ['usageBadge', 'Shipping / Billing badge (ABB-10)'],
  ['edit', 'Edit action (ABB-11)', true],
  ['delete', 'Delete action (ABB-12)', true],
  ['setDefault', 'Set as default (ABB-13)'],
  ['moreMenu', 'More actions menu (ABB-14)'],
];

export const sharedAddressFields = [
  ['recipientName', 'Recipient name (AF-01)', true],
  ['mobileNumber', 'Mobile number (AF-02)', true],
  ['alternativePhone', 'Alternative phone (AF-03)'],
  ['country', 'Country (AF-04)'],
  ['governorate', 'State / Governorate (AF-05)', true],
  ['city', 'City (AF-06)', true],
  ['area', 'Area / District (AF-07)'],
  ['street', 'Street (AF-08)', true],
  ['building', 'Building number (AF-09)'],
  ['floor', 'Floor (AF-10)'],
  ['apartment', 'Apartment (AF-11)'],
  ['landmark', 'Landmark (AF-12)'],
  ['postalCode', 'Postal code (AF-13)'],
  ['addressDetails', 'Address details (AF-14)'],
  ['addressLabel', 'Home / Work / Other (AF-15)'],
  ['location', 'Map location (AF-16)'],
];

export const orderListBlocks = [
  ['number', 'Order number (OLB-01)', true],
  ['date', 'Order date (OLB-02)'],
  ['status', 'Order status (OLB-03)', true],
  ['paymentStatus', 'Payment status (OLB-04)'],
  ['deliveryStatus', 'Delivery status (OLB-05)'],
  ['productsPreview', 'Products preview (OLB-06)'],
  ['itemsCount', 'Items count (OLB-07)'],
  ['total', 'Order total (OLB-08)', true],
  ['paymentMethod', 'Payment method (OLB-09)'],
  ['deliveryMethod', 'Delivery method (OLB-10)'],
  ['viewDetails', 'View details (OLB-11)', true],
  ['track', 'Track order (OLB-12)'],
  ['buyAgain', 'Buy again (OLB-13)'],
  ['cancel', 'Cancel order (OLB-14)'],
  ['invoice', 'Invoice (OLB-15)'],
  ['returnExchange', 'Return / Exchange (OLB-16)'],
];

export const orderDetailSections = [
  ['header', 'Order header (ODS-01)', true],
  ['status', 'Order status (ODS-02)', true],
  ['items', 'Order items (ODS-03)', true],
  ['tracking', 'Order tracking (ODS-04)'],
  ['customer', 'Customer info (ODS-05)'],
  ['deliveryAddress', 'Delivery address (ODS-06)'],
  ['billingAddress', 'Billing address (ODS-07)'],
  ['deliveryInfo', 'Delivery info (ODS-08)'],
  ['paymentInfo', 'Payment info (ODS-09)'],
  ['summary', 'Order summary (ODS-10)', true],
  ['coupons', 'Applied offers & coupons (ODS-11)'],
  ['notes', 'Order notes (ODS-12)'],
  ['invoice', 'Invoice (ODS-13)'],
  ['actions', 'Order actions (ODS-14)'],
  ['returns', 'Return & exchange details (ODS-15)'],
  ['support', 'Customer support (ODS-16)'],
];

export const orderActionsList = [
  ['viewDetails', 'View details (OA-01)'],
  ['trackOrder', 'Track order (OA-02)'],
  ['buyAgain', 'Buy again (OA-03)'],
  ['cancelOrder', 'Cancel order (OA-04)'],
  ['returnItems', 'Return items (OA-05)'],
  ['exchangeItems', 'Exchange items (OA-06)'],
  ['downloadInvoice', 'Download invoice (OA-07)'],
  ['payNow', 'Pay now (OA-08)'],
  ['contactSupport', 'Contact support (OA-09)'],
  ['reviewProducts', 'Review products (OA-10)'],
];

export const additionalSectionTypes = [
  ['wishlist', 'Wishlist (AS-01)'],
  ['saved', 'Saved for later (AS-02)'],
  ['recent', 'Recently viewed (AS-03)'],
  ['loyalty', 'Loyalty program (AS-04)'],
  ['wallet', 'Wallet builder (AS-05)'],
  ['coupons', 'Coupons & rewards (AS-06)'],
  ['referral', 'Referral & affiliate (AS-07)'],
  ['reviews', 'My reviews (AS-08)'],
  ['returns', 'Return & exchange requests (AS-09)'],
  ['notifications', 'Notifications center (AS-10)'],
  ['support', 'Customer support (AS-11)'],
  ['payments', 'Saved payment methods (AS-12)'],
  ['preferences', 'Preferences center (AS-13)'],
  ['custom', 'Custom account section (AS-14)'],
];

export const fields = {
  Layout: [
    ['layout', 'Desktop layout', layouts],
    ['tablet', 'Tablet layout', layouts],
    ['mobile', 'Mobile layout', layouts],
    ['pageWidth', 'Page width', ['Boxed', 'Full width']],
    ['sidebarPosition', 'Sidebar position', ['Auto', 'Left', 'Right']],
    ['sidebarWidth', 'Sidebar width (%)', 24, [15, 35]],
    ['navDisplay', 'Navigation display', ['Both', 'Icons', 'Text']],
    ['stickyNav', 'Sticky navigation'],
    ['activeStyle', 'Active item style', ['Background', 'Border', 'Underline']],
    ['cardsColumns', 'Cards grid columns', ['1', '2', '3', '4']],
    ['showProfileHeader', 'Show profile header'],
    ['avatarStyle', 'Avatar style', ['Circle', 'Rounded', 'Square', 'Hidden']],
    ['heading', 'English heading'],
    ['headingAr', 'Arabic heading'],
    ['showCounts', 'Show item counts'],
    ['dynamicVisibility', 'Dynamic visibility (hide unavailable)'],
  ],
  'Login & Registration': [
    ['login', 'Login layout', loginLayouts],
    ['loginDrawerSide', 'Drawer side', ['Auto', 'Left', 'Right']],
    ['loginMethod', 'Sign-in method', loginMethods],
    ['otpStyle', 'OTP verification style', ['Separated boxes', 'Single field']],
    ['loginTitle', 'English login title'],
    ['loginTitleAr', 'Arabic login title'],
    ['loginSubtitle', 'English subtitle'],
    ['loginSubtitleAr', 'Arabic subtitle'],
    ['loginBannerStyle', 'Split banner style', ['Image', 'Background', 'Hidden']],
    ['loginBannerSide', 'Banner position', ['Auto', 'Left', 'Right']],
    ['loginBannerUrl', 'Banner image URL (HTTPS)'],
    ['loginShowLogo', 'Show store logo'],
    ['loginFormWidth', 'Form width', ['Small', 'Medium', 'Large']],
    ['loginColumns', 'Form columns', ['1', '2']],
    ['loginFieldStyle', 'Field style', ['Standard', 'Floating label', 'Icon']],
    ['loginAlign', 'Text alignment', ['Left', 'Center', 'Right']],
    ['loginButtonStyle', 'Button style', ['Solid', 'Outline']],
    ['loginButtonWidth', 'Button width', ['Full', 'Auto']],
    ['guestPolicy', 'Guest checkout policy', guestPolicies],
    ['guestInvitePostOrder', 'Offer account creation after order'],
    ['showRecoveryLinks', 'Show forgot / reset password links'],
  ],
  'Dashboard & Profile': [
    ['dashboardLayout', 'Dashboard layout', dashboardLayouts],
    ['dashboardColumns', 'Dashboard columns', ['1', '2', '3', '4']],
    ['statsStyle', 'Statistics style', ['Cards', 'Compact', 'Icons']],
    ['profileLayout', 'Profile layout', profileLayouts],
    ['profileEditMode', 'Profile editing mode', ['Inline', 'Modal', 'Drawer', 'Page']],
    ['profileAvatarSize', 'Avatar shape', ['Circle', 'Rounded', 'Square']],
    ['welcomeTitle', 'Welcome message (EN)'],
    ['welcomeTitleAr', 'Welcome message (AR)'],
  ],
  'Address Book': [
    ['addressLayout', 'Address book layout', addressLayouts],
    ['addressColumns', 'Cards columns', ['1', '2', '3', '4']],
    ['addAddressPosition', 'Add address position', ['Top', 'Bottom', 'Card']],
    ['addressActionStyle', 'Actions style', ['Buttons', 'Icons', 'Menu']],
    ['addressFormMode', 'Add / edit form display', addressFormModes],
    ['addressFormColumns', 'Form columns', ['2', '1']],
    ['addressShowIcons', 'Show address icons'],
    ['addressDefaultBadge', 'Default badge style', ['Text', 'Icon', 'Both']],
    ['addressShowMap', 'Show map link when supported'],
    ['addressDeleteConfirm', 'Confirm before deleting'],
  ],
  'Orders Builder': [
    ['orderLayout', 'Order list layout', orderLayouts],
    ['orderSearch', 'Enable order number search'],
    ['orderFilters', 'Show status & date filters'],
    ['orderFilterLayout', 'Filter layout', ['Tabs', 'Dropdown', 'Drawer']],
    ['orderFilterPosition', 'Filter position', ['Top', 'Sidebar', 'Drawer']],
    ['orderListControl', 'Pagination style', ['Pagination', 'Load more']],
    ['orderDetailsLayout', 'Order details layout', orderDetailsLayouts],
    ['orderTrackingLayout', 'Order tracking layout', orderTrackingLayouts],
    ['orderImages', 'Show product images'],
    ['orderStatusStyle', 'Status style', ['Badge', 'Text', 'Icon']],
    ['orderActionStyle', 'Actions style', ['Buttons', 'Icons', 'Menu']],
    ['showGuestTracking', 'Include guest order tracking UI'],
  ],
  'Additional Sections': [
    ['additionalPosition', 'Default placement', ['Account navigation', 'Dashboard', 'Separate page']],
    ['wishlistLayout', 'Wishlist layout (AS-01)', ['Grid', 'List', 'Compact']],
    ['recentLayout', 'Recently viewed layout (AS-03)', ['Grid', 'Carousel', 'Compact list']],
    ['loyaltyLayout', 'Loyalty layout (AS-04)', ['Membership card', 'Statistics dashboard', 'Compact summary']],
    ['couponsLayout', 'Coupons layout (AS-06)', ['Ticket', 'Card', 'List']],
    ['reviewsLayout', 'Reviews layout (AS-08)', ['Cards', 'List']],
    ['customTitle', 'Custom section title (EN)'],
    ['customTitleAr', 'Custom section title (AR)'],
    ['customBody', 'Custom section text (EN)'],
    ['customBodyAr', 'Custom section text (AR)'],
    ['customImageUrl', 'Custom section image URL (HTTPS)'],
    ['customButtonText', 'Custom button label'],
    ['customAccordion', 'Include expandable details'],
  ],
  'Account Behavior': [
    ['accountOpening', 'Header icon opens', ['Full page', 'Dropdown', 'Modal', 'Drawer']],
    ['navBehavior', 'Navigation mode', ['Sidebar', 'Tabs', 'Drawer', 'Page']],
    ['transition', 'Section transition', ['Fade', 'Slide', 'None']],
    ['scrollBehavior', 'Scroll on section switch', ['Top', 'Preserve position']],
    ['loadingStyle', 'Loading style', ['Skeleton', 'Spinner', 'Progress bar']],
    ['feedbackStyle', 'Feedback style', ['Toast', 'Inline', 'Banner']],
    ['toastDuration', 'Toast duration (sec)', 4, [1, 15]],
    ['confirmType', 'Confirmation dialog style', ['Modal', 'Drawer', 'Dialog']],
    ['unsavedWarning', 'Warn on unsaved changes'],
    ['reducedMotion', 'Respect reduced motion'],
    ['focusHighlight', 'High-visibility focus rings'],
  ],
  Appearance: [
    ['direction', 'Text direction', ['Auto', 'LTR', 'RTL']],
    ['inherit', 'Use store colors'],
    ['accent', 'Accent color'],
    ['background', 'Background color'],
    ['textColor', 'Text color'],
    ['radius', 'Corner radius (px)', 10, [0, 28]],
    ['shadow', 'Card shadow', ['Soft', 'None', 'Medium']],
    ['spacing', 'Section spacing', ['Comfortable', 'Compact', 'Spacious']],
  ],
};

function defaultFlags(list, offByDefault = []) {
  return Object.fromEntries(list.map(([key]) => [key, !offByDefault.includes(key)]));
}

export function createSection(index = 0) {
  const i = presets[index] ? index : 0;
  const defaultTabs = [
    ['overview', 'profile', 'orders', 'addresses', 'wishlist', 'loyalty', 'logout'],
    ['overview', 'orders', 'profile', 'addresses'],
    ['orders', 'profile', 'addresses', 'wishlist', 'loyalty', 'wallet', 'support', 'logout'],
    ['overview', 'profile', 'orders', 'wishlist', 'recent', 'addresses', 'logout'],
    ['overview', 'profile', 'orders', 'wishlist', 'preferences', 'coupons', 'logout'],
    ['overview', 'loyalty', 'wallet', 'coupons', 'referral', 'orders', 'logout'],
    ['overview', 'orders', 'addresses', 'payments', 'returns', 'support', 'logout'],
    Object.keys(accountTabs),
  ][i];

  return {
    id: crypto.randomUUID(),
    name: presets[i],
    visible: true,
    // 01 Account Layouts
    layout: layouts[[0, 1, 3, 0, 2, 2, 0, 2][i]],
    tablet: layouts[[0, 1, 3, 0, 2, 2, 0, 2][i]],
    mobile: 'Compact list',
    pageWidth: 'Boxed',
    sidebarPosition: 'Auto',
    sidebarWidth: 24,
    navDisplay: 'Both',
    stickyNav: true,
    activeStyle: i === 1 ? 'Underline' : 'Background',
    cardsColumns: i === 7 ? '3' : '3',
    showProfileHeader: true,
    avatarStyle: 'Circle',
    heading: 'My Account',
    headingAr: 'حسابي',
    showCounts: true,
    dynamicVisibility: true,
    defaultTab: 'overview',
    tabs: defaultTabs,

    // 02 Login & Registration
    login: loginLayouts[[0, 0, 2, 1, 1, 0, 0, 3][i]],
    loginDrawerSide: 'Auto',
    loginMethod: 'Mobile & password',
    otpStyle: 'Separated boxes',
    loginTitle: 'Welcome Back',
    loginTitleAr: 'مرحباً بعودتك',
    loginSubtitle: 'Sign in to your account',
    loginSubtitleAr: 'سجّل الدخول إلى حسابك',
    loginBannerStyle: 'Image',
    loginBannerSide: 'Auto',
    loginBannerUrl: '',
    loginShowLogo: true,
    loginFormWidth: 'Medium',
    loginColumns: '1',
    loginFieldStyle: 'Standard',
    loginAlign: 'Center',
    loginButtonStyle: 'Solid',
    loginButtonWidth: 'Full',
    guestPolicy: 'Account optional',
    guestInvitePostOrder: true,
    showRecoveryLinks: true,
    regBlocks: defaultFlags(registrationBlocks, ['firstLastName', 'gender', 'dob', 'referralCode', 'customFields']),

    // 03 Dashboard & Profile
    dashboardLayout: dashboardLayouts[[0, 0, 1, 2, 2, 2, 1, 0][i]],
    dashboardColumns: '3',
    statsStyle: 'Cards',
    profileLayout: profileLayouts[[0, 1, 2, 0, 1, 0, 0, 1][i]],
    profileEditMode: 'Inline',
    profileAvatarSize: 'Circle',
    welcomeTitle: 'Welcome back',
    welcomeTitleAr: 'أهلاً بعودتك',
    dashOrder: dashboardBlocks.map(([k]) => k),
    dashBlocks: defaultFlags(dashboardBlocks, i === 5 || i === 3 || i === 4 ? [] : ['loyaltySummary', 'walletSummary', 'promoBanner']),
    profFields: defaultFlags(profileFields, ['customFields']),

    // 04 Address Book
    addressLayout: addressLayouts[[0, 1, 2, 0, 0, 0, 1, 0][i]],
    addressColumns: '2',
    addAddressPosition: 'Top',
    addressActionStyle: 'Buttons',
    addressFormMode: addressFormModes[[0, 1, 2, 1, 1, 0, 1, 0][i]],
    addressFormColumns: '2',
    addressShowIcons: true,
    addressDefaultBadge: 'Text',
    addressShowMap: false,
    addressDeleteConfirm: true,
    addrBlocks: defaultFlags(addressCardBlocks, ['altPhone', 'mapLink', 'usageBadge', 'moreMenu']),
    addrFields: defaultFlags(sharedAddressFields, ['alternativePhone', 'country', 'landmark', 'postalCode', 'location']),

    // 05 Orders Builder
    orderLayout: orderLayouts[[0, 2, 2, 0, 0, 0, 1, 0][i]],
    orderSearch: true,
    orderFilters: true,
    orderFilterLayout: 'Tabs',
    orderFilterPosition: 'Top',
    orderListControl: 'Pagination',
    orderDetailsLayout: orderDetailsLayouts[[0, 1, 2, 0, 1, 0, 0, 0][i]],
    orderTrackingLayout: orderTrackingLayouts[[0, 2, 1, 0, 2, 0, 1, 0][i]],
    orderImages: true,
    orderStatusStyle: 'Badge',
    orderActionStyle: 'Buttons',
    showGuestTracking: true,
    ordListBlocks: defaultFlags(orderListBlocks, ['paymentMethod', 'deliveryMethod', 'returnExchange']),
    ordDetailSections: defaultFlags(orderDetailSections, ['billingAddress', 'notes', 'returns']),
    ordActions: defaultFlags(orderActionsList, ['exchangeItems', 'payNow']),

    // 06 Additional Sections
    additionalPosition: 'Account navigation',
    wishlistLayout: 'Grid',
    recentLayout: 'Grid',
    loyaltyLayout: 'Membership card',
    couponsLayout: 'Ticket',
    reviewsLayout: 'Cards',
    customTitle: 'Account Services',
    customTitleAr: 'خدمات الحساب',
    customBody: 'Discover personalized benefits and exclusive services from our store.',
    customBodyAr: 'اكتشف المزايا المخصصة والخدمات الحصرية لعملاء متجرنا.',
    customImageUrl: '',
    customButtonText: 'Explore Services',
    customAccordion: true,
    extraSections: defaultFlags(additionalSectionTypes, i === 7 || i === 5 ? [] : ['referral', 'payments', 'custom']),

    // 07 Account Behavior
    accountOpening: 'Full page',
    navBehavior: i === 1 ? 'Tabs' : i === 2 ? 'Page' : 'Sidebar',
    transition: 'Fade',
    scrollBehavior: 'Top',
    loadingStyle: 'Skeleton',
    feedbackStyle: 'Toast',
    toastDuration: 4,
    confirmType: 'Modal',
    unsavedWarning: true,
    reducedMotion: true,
    focusHighlight: true,

    // 08 Appearance
    direction: 'Auto',
    inherit: true,
    accent: '#225443',
    background: '#ffffff',
    textColor: '#202c28',
    radius: 10,
    shadow: 'Soft',
    spacing: i === 2 ? 'Compact' : 'Comfortable',
  };
}

export function initialDesign() {
  const template = createSection(0);
  return { page: pageKey, schemaVersion: 1, defaultId: template.id, sections: [template] };
}

export function validate(design) {
  if (!design?.sections?.some((t) => t.id === design.defaultId && t.visible)) {
    return 'Choose an active default design.';
  }
  if (new Set(design.sections.map((t) => t.id)).size !== design.sections.length) {
    return 'Duplicate design IDs.';
  }
  for (const t of design.sections) {
    if (!t.name?.trim()) return 'Enter a design name.';
    for (const urlKey of ['loginBannerUrl', 'customImageUrl']) {
      if (t[urlKey] && !/^https:\/\/[^\s]+$/i.test(t[urlKey])) {
        return 'Use an HTTPS image URL.';
      }
    }
  }
  return '';
}

function mergeFlags(base, incoming) {
  if (!incoming || typeof incoming !== 'object') return base;
  const next = { ...base };
  for (const k of Object.keys(base)) {
    if (typeof incoming[k] === 'boolean') next[k] = incoming[k];
  }
  return next;
}

const FLAG_KEYS = [
  'regBlocks',
  'dashBlocks',
  'profFields',
  'addrBlocks',
  'addrFields',
  'ordListBlocks',
  'ordDetailSections',
  'ordActions',
  'extraSections',
];

export function normalizeDesignContent(raw) {
  const data = typeof raw === 'string' ? JSON.parse(raw) : raw;
  if (data?.page !== 'account' || data.schemaVersion !== 1 || !Array.isArray(data.sections)) {
    throw Error('Choose an Account Builder design file.');
  }
  const sections = data.sections.map((row) => {
    if (typeof row?.id !== 'string' || !row.id) throw Error('Missing design ID.');
    const t = createSection(0);
    for (const key of Object.keys(t)) {
      if (FLAG_KEYS.includes(key)) {
        t[key] = mergeFlags(t[key], row[key]);
      } else if (key === 'tabs' || key === 'dashOrder') {
        continue;
      } else if (typeof row[key] === typeof t[key]) {
        t[key] = row[key];
      }
    }
    t.layout = layouts.includes(t.layout) ? t.layout : layouts[0];
    t.tablet = layouts.includes(t.tablet) ? t.tablet : t.layout;
    t.mobile = layouts.includes(t.mobile) ? t.mobile : layouts[3];
    t.login = loginLayouts.includes(t.login) ? t.login : loginLayouts[0];
    t.addressLayout = addressLayouts.includes(t.addressLayout) ? t.addressLayout : 'Cards';
    t.orderLayout = orderLayouts.includes(t.orderLayout) ? t.orderLayout : 'Cards';
    const legacyMethodMap = {
      Both: 'Mobile & password',
      Password: 'Mobile & password',
      'Verification code': 'Mobile OTP',
      'Social login': 'Mobile OTP',
    };
    t.loginMethod = loginMethods.includes(t.loginMethod)
      ? t.loginMethod
      : legacyMethodMap[t.loginMethod] || loginMethods[1];
    t.accent = /^#[0-9a-f]{6}$/i.test(t.accent) ? t.accent : '#225443';
    t.background = /^#[0-9a-f]{6}$/i.test(t.background) ? t.background : '#ffffff';
    t.textColor = /^#[0-9a-f]{6}$/i.test(t.textColor) ? t.textColor : '#202c28';
    t.sidebarWidth = Math.max(15, Math.min(35, Number(t.sidebarWidth) || 24));
    t.radius = Math.max(0, Math.min(28, Number(t.radius) ?? 10));
    t.toastDuration = Math.max(1, Math.min(15, Number(t.toastDuration) || 4));
    t.tabs = Array.isArray(row.tabs)
      ? [...new Set(row.tabs.filter((key) => Object.hasOwn(accountTabs, key)))]
      : t.tabs;
    if (!t.tabs.some((key) => key !== 'wishlist' && key !== 'logout')) t.tabs.unshift('overview');
    if (!t.tabs.includes(t.defaultTab)) t.defaultTab = t.tabs.find((k) => k !== 'wishlist' && k !== 'logout') || 'overview';
    const validDash = dashboardBlocks.map(([k]) => k);
    if (Array.isArray(row.dashOrder)) {
      const seen = row.dashOrder.filter((k) => validDash.includes(k));
      t.dashOrder = [...new Set([...seen, ...validDash])];
    }
    return t;
  });
  const result = { page: 'account', schemaVersion: 1, defaultId: data.defaultId, sections };
  const err = validate(result);
  if (err) throw Error(err);
  return result;
}

export function publishedAccount(page) {
  try {
    const d = normalizeDesignContent(page?.content);
    return d.sections.find((t) => t.id === d.defaultId);
  } catch {
    return null;
  }
}

export const collectionFeeds = {
  arrivals: { label:'New arrivals', endpoint:'reacentlyArrive' },
  best: { label:'Best sellers', endpoint:'bestSellerr' },
  deals: { label:'Deals of the day', endpoint:'dealOfDay' },
};
export const pageKey = 'customPages';

export const pageTypes = [
  'About Us',
  'Contact Us',
  'FAQ',
  'Store Locations',
  'Terms & Conditions',
  'Privacy Policy',
  'Return & Exchange',
  'Shipping Policy',
  'Landing Page',
  'Campaign Page',
  'Brand Story',
  'Size Guide',
  'Lookbook',
  'Services Page',
  'Blank Page',
];

export const POLICY_PAGE_TYPES = [
  'Terms & Conditions',
  'Privacy Policy',
  'Return & Exchange',
  'Shipping Policy',
];

export const DEFAULT_POLICY_CODES = {
  'Privacy Policy': '1',
  'Return & Exchange': '2',
  'Terms & Conditions': '3',
};

export const POLICY_MODES = ['none', 'single', 'all'];
export const POLICY_DISPLAY_MODES = ['switch', 'stack', 'accordion'];

export function isArabicText(text) {
  return /[\u0600-\u06FF]/.test(String(text || ''));
}

/**
 * Safely parses rich-text HTML (e.g. Jodit privacyText from /admin/OurPolicy/getPolicies)
 * into plain structured blocks ({ type: 'h' | 'p' | 'li', text }) without raw HTML injection.
 * Merges broken single-token / punctuation-leading lines often produced by Word-to-Jodit paste.
 */
export function parsePolicyHtml(html) {
  if (!html || typeof html !== 'string') return [];
  const decode = (s) =>
    s
      .replace(/&nbsp;/gi, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/&quot;/gi, '"')
      .replace(/&#39;/gi, "'");
  const normalized = html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<(h[1-6])[^>]*>([\s\S]*?)<\/\1>/gi, '\n[[H]]$2\n')
    .replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, '\n[[LI]]$1\n')
    .replace(/<\/(p|div|tr|blockquote)>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '');

  const rawBlocks = normalized
    .split('\n')
    .map((line) => decode(line).replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .map((line) => {
      if (line.startsWith('[[H]]')) return { type: 'h', text: line.slice(5).trim() };
      if (line.startsWith('[[LI]]')) return { type: 'li', text: line.slice(6).trim() };
      return { type: 'p', text: line };
    })
    .filter((b) => b.text);

  // Cleanly rejoin broken inline fragments (e.g. lone "و" or stray punctuation lines)
  const merged = [];
  for (const blk of rawBlocks) {
    const prev = merged[merged.length - 1];
    const onlyPunct = /^[.,،؛:!?)]+$/.test(blk.text);
    const prevIsConnector = prev && prev.type === 'p' && /(?:^|\s)[ووف]$/.test(prev.text);
    const isLoneConnector = blk.type === 'p' && /^[ووف]$/.test(prev ? blk.text : '');
    if (prev && prev.type === 'p' && blk.type === 'p' && (onlyPunct || prevIsConnector || isLoneConnector)) {
      prev.text = (onlyPunct ? prev.text + blk.text : prev.text + ' ' + blk.text).replace(/\s+/g, ' ').trim();
    } else {
      merged.push({ ...blk });
    }
  }
  return merged;
}

/**
 * Groups policy rows from /admin/OurPolicy/getPolicies by privacyCode,
 * picking the preferred locale when available (fallback to first available language).
 */
export function groupPoliciesByCode(policies, locale = 'en') {
  if (!Array.isArray(policies) || !policies.length) return [];
  const preferredLang = locale === 'ar' ? 1 : 2;
  const byCode = new Map();
  for (const row of policies) {
    const code = String(row?.privacyCode ?? '').trim();
    if (!code) continue;
    const list = byCode.get(code) || [];
    list.push(row);
    byCode.set(code, list);
  }
  const result = [];
  for (const [code, rows] of byCode.entries()) {
    const chosen = rows.find((r) => Number(r?.languageCode) === preferredLang) || rows[0];
    const blocks = parsePolicyHtml(chosen?.privacyText);
    const sampleText = blocks.map((b) => b.text).join(' ');
    result.push({
      id: `policy-${code}`,
      code,
      name: chosen?.privacyName || `Policy ${code}`,
      langName: chosen?.langName || '',
      isArabic: Number(chosen?.languageCode) === 1 || isArabicText(sampleText),
      blocks,
    });
  }
  return result.sort((a, b) => Number(a.code) - Number(b.code));
}

/**
 * Matches a policy row from /admin/OurPolicy/getPolicies by privacyCode and locale
 * (falls back to any available language if the preferred language is empty).
 */
export function findPolicyForPage(policies, page, locale = 'en') {
  if (!Array.isArray(policies) || !policies.length || !page) return null;
  const code = String(page.policyCode || DEFAULT_POLICY_CODES[page.pageType] || '').trim();
  if (!code) return null;
  const matches = policies.filter((row) => String(row?.privacyCode ?? '') === code);
  if (!matches.length) return null;
  const preferredLang = locale === 'ar' ? 1 : 2;
  const byLang = matches.find((row) => Number(row?.languageCode) === preferredLang);
  return byLang || matches[0];
}

export const pageLayouts = ['Full Width', 'Boxed', 'Sidebar', 'Split', 'Editorial', 'Standalone'];

export const widthModes = ['Full Width', 'Boxed', 'Custom'];
export const chromeModes = ['Default', 'Custom', 'Hidden'];
export const sidebarPositions = ['Auto', 'Left', 'Right'];
export const bgTypes = ['Color', 'Image', 'Gradient'];
export const directions = ['Inherit', 'LTR', 'RTL'];
export const deviceModes = ['Desktop', 'Tablet', 'Mobile'];
export const visibilityModes = ['Show', 'Hide', 'Dynamic'];
export const audienceModes = ['All', 'Guest', 'Registered'];
export const alignModes = ['Left', 'Center', 'Right'];
export const vAlignModes = ['Top', 'Middle', 'Bottom'];
export const borderStyles = ['None', 'Solid', 'Dashed', 'Dotted'];
export const shadowStyles = ['None', 'Soft', 'Medium', 'Elevated'];
export const animations = ['None', 'Fade In', 'Slide Up', 'Slide In', 'Zoom In', 'Parallax'];
export const animTiming = ['Once', 'Repeat'];
export const animTrigger = ['On Load', 'On Scroll'];
export const navModes = ['Standard', 'Sidebar', 'Section/Anchor', 'Standalone'];
export const activeItemStyles = ['Background', 'Border', 'Underline'];
export const menuStyles = ['Text', 'Icons', 'Both'];
export const mobileNavStyles = ['Dropdown', 'Drawer', 'Horizontal Scroll'];
export const breadcrumbStyles = ['Text', 'Icons', 'Both'];
export const linkActions = [
  'Open Page',
  'Open Product',
  'Open Category',
  'Open Collection',
  'Scroll to Section',
  'External URL',
  'Open Popup',
  'Download File',
  'Contact',
];
export const displayStates = ['Filled', 'Loading', 'Empty', 'Error', 'Not found'];
export const formFeedbackStyles = ['Inline', 'Alert Banner', 'Toast', 'Success Screen'];
export const loadingStyles = ['Skeleton', 'Spinner'];
export const stickyCtaPositions = ['Bottom', 'Left', 'Right'];
export const accordionModes = ['Single Open', 'Multiple Open'];
export const tabsModes = ['Horizontal', 'Vertical'];
export const contentTransitions = ['None', 'Fade', 'Slide'];
export const columnRatios = ['100', '50/50', '33/33/33', '25/25/25/25', '30/70', '40/60', '60/40', '70/30'];

// 30 Page Sections (PS-01 .. PS-30) across 6 groups
export const sectionCatalog = [
  // Banners & Media
  { code: 'PS-01', type: 'hero_banner', group: 'Banners & Media', label: 'Hero Banner', labelAr: 'بانر رئيسي', layouts: ['Full Width', 'Centered', 'Split'], defaultTitle: 'Crafted for everyday living', defaultTitleAr: 'مصمم لحياتك اليومية', defaultBody: 'Discover our story, seasonal edits, and signature essentials.', defaultBodyAr: 'اكتشف قصتنا ومجموعاتنا الموسمية وأساسياتنا المميزة.' },
  { code: 'PS-02', type: 'image_with_text', group: 'Banners & Media', label: 'Image with Text', labelAr: 'صورة مع نص', layouts: ['Image Left', 'Image Right', 'Image Top'], defaultTitle: 'Quality in every detail', defaultTitleAr: 'الجودة في كل تفصيلة', defaultBody: 'Every collection is designed to balance timeless style with everyday comfort.', defaultBodyAr: 'كل مجموعة مصممة لتجمع بين الأناقة الخالدة والراحة اليومية.' },
  { code: 'PS-03', type: 'multi_banner', group: 'Banners & Media', label: 'Multi-Banner', labelAr: 'بانرات متعددة', layouts: ['Grid', 'Split', 'Mosaic'], defaultTitle: 'Featured highlights', defaultTitleAr: 'أبرز العروض', defaultBody: 'Explore curated picks across our newest arrivals.', defaultBodyAr: 'استكشف اختياراتنا من أحدث الوصولات.' },
  { code: 'PS-04', type: 'video', group: 'Banners & Media', label: 'Video Section', labelAr: 'قسم فيديو', layouts: ['Contained', 'Full Width'], defaultTitle: 'Behind the collection', defaultTitleAr: 'كواليس المجموعة', defaultBody: 'Watch how each piece comes to life.', defaultBodyAr: 'شاهد كيف تخرج كل قطعة إلى النور.' },
  { code: 'PS-05', type: 'image_gallery', group: 'Banners & Media', label: 'Image Gallery', labelAr: 'معرض صور', layouts: ['Grid', 'Masonry', 'Slider'], defaultTitle: 'Visual journal', defaultTitleAr: 'معرض الصور', defaultBody: 'A closer look at our latest campaign imagery.', defaultBodyAr: 'نظرة أقرب على صور حملتنا الأخيرة.' },
  { code: 'PS-06', type: 'before_after', group: 'Banners & Media', label: 'Before & After', labelAr: 'قبل وبعد', layouts: ['Horizontal Split'], defaultTitle: 'See the difference', defaultTitleAr: 'شاهد الفرق', defaultBody: 'Drag the divider to compare both views.', defaultBodyAr: 'اسحب الفاصل للمقارنة بين الصورتين.' },
  // Content
  { code: 'PS-07', type: 'rich_text', group: 'Content', label: 'Rich Text', labelAr: 'نص منسق', layouts: ['Standard', 'Narrow', 'Card'], defaultTitle: 'Our story & values', defaultTitleAr: 'قصتنا وقيمنا', defaultBody: 'Write clear, structured copy for your customers. Add headings, key points, and helpful links to guide visitors through your page.', defaultBodyAr: 'اكتب محتوى واضحًا ومنظمًا لعملائك مع عناوين ونقاط أساسية وروابط مفيدة لتوجيه الزوار.' },
  { code: 'PS-08', type: 'features', group: 'Content', label: 'Features & Benefits', labelAr: 'المميزات والفوائد', layouts: ['Cards', 'Icons', 'List'], defaultTitle: 'Why shop with us', defaultTitleAr: 'لماذا تتسوق معنا', defaultBody: 'Trusted service designed around your convenience.', defaultBodyAr: 'خدمة موثوقة مصممة لراحتك.' },
  { code: 'PS-09', type: 'timeline', group: 'Content', label: 'Timeline', labelAr: 'الخط الزمني', layouts: ['Vertical', 'Horizontal'], defaultTitle: 'Our journey', defaultTitleAr: 'رحلتنا', defaultBody: 'Milestones that shaped our brand.', defaultBodyAr: 'محطات شكلت هوية علامتنا.' },
  { code: 'PS-10', type: 'team', group: 'Content', label: 'Team Members', labelAr: 'فريق العمل', layouts: ['Grid', 'Slider'], defaultTitle: 'Meet the team', defaultTitleAr: 'تعرف على فريقنا', defaultBody: 'The people behind every experience.', defaultBodyAr: 'الأشخاص وراء كل تجربة مميزة.' },
  { code: 'PS-11', type: 'statistics', group: 'Content', label: 'Statistics', labelAr: 'الإحصائيات', layouts: ['Cards', 'Columns'], defaultTitle: 'By the numbers', defaultTitleAr: 'في أرقام', defaultBody: 'Illustrative figures for preview only.', defaultBodyAr: 'أرقام توضيحية للمعاينة فقط.' },
  { code: 'PS-12', type: 'brands', group: 'Content', label: 'Brands & Partners', labelAr: 'العلامات والشركاء', layouts: ['Grid', 'Carousel'], defaultTitle: 'Brands & partners', defaultTitleAr: 'شركاؤنا وعلاماتنا', defaultBody: 'Collaborating with trusted makers and suppliers.', defaultBodyAr: 'نتعاون مع أفضل الموردين والعلامات.' },
  // Product & Shopping
  { code: 'PS-13', type: 'product_collection', group: 'Product & Shopping', label: 'Product Collection', labelAr: 'مجموعة منتجات', layouts: ['Grid', 'Carousel'], defaultTitle: 'Curated products', defaultTitleAr: 'منتجات مختارة', defaultBody: 'Uses your shared Product Card & catalog feed.', defaultBodyAr: 'يعرض المنتجات باستخدام كارت المنتج المشترك.' },
  { code: 'PS-14', type: 'categories', group: 'Product & Shopping', label: 'Categories', labelAr: 'التصنيفات', layouts: ['Grid', 'Slider', 'Circles', 'Cards'], defaultTitle: 'Shop by category', defaultTitleAr: 'تسوق حسب القسم', defaultBody: 'Browse departments and seasonal edits.', defaultBodyAr: 'تصفح الأقسام والمجموعات الموسمية.' },
  { code: 'PS-15', type: 'featured_product', group: 'Product & Shopping', label: 'Featured Product', labelAr: 'منتج مميز', layouts: ['Split', 'Centered'], defaultTitle: 'Featured pick', defaultTitleAr: 'اختيارنا المميز', defaultBody: 'Spotlight a hero item with price and actions.', defaultBodyAr: 'سلط الضوء على منتج واحد بالسعر والإجراء.' },
  { code: 'PS-16', type: 'shop_the_look', group: 'Product & Shopping', label: 'Shop the Look', labelAr: 'تسوق الإطلالة', layouts: ['Split', 'Grid'], defaultTitle: 'Shop the look', defaultTitleAr: 'تسوق الإطلالة', defaultBody: 'Pair editorial imagery with linked product cards.', defaultBodyAr: 'ادمج صورة الإطلالة مع المنتجات المرتبطة.' },
  // Marketing
  { code: 'PS-17', type: 'countdown', group: 'Marketing', label: 'Countdown Timer', labelAr: 'عداد تنازلي', layouts: ['Banner', 'Cards'], defaultTitle: 'Limited-time event ends in', defaultTitleAr: 'ينتهي العرض خلال', defaultBody: 'Display days, hours, minutes, and seconds.', defaultBodyAr: 'يعرض الأيام والساعات والدقائق والثواني.' },
  { code: 'PS-18', type: 'cta', group: 'Marketing', label: 'Call to Action', labelAr: 'دعوة لاتخاذ إجراء', layouts: ['Solid', 'Outline', 'Banner'], defaultTitle: 'Ready to explore more?', defaultTitleAr: 'جاهز لاكتشاف المزيد؟', defaultBody: 'Jump straight into the collection or speak with our team.', defaultBodyAr: 'انتقل مباشرة إلى المجموعة أو تواصل مع فريقنا.' },
  { code: 'PS-19', type: 'testimonials', group: 'Marketing', label: 'Testimonials', labelAr: 'آراء العملاء', layouts: ['Cards', 'Carousel'], defaultTitle: 'What customers say', defaultTitleAr: 'ماذا يقول عملاؤنا', defaultBody: 'Preview-only testimonials; live reviews connect to your approved source.', defaultBodyAr: 'تقييمات توضيحية للمعاينة فقط.' },
  { code: 'PS-20', type: 'social_gallery', group: 'Marketing', label: 'Social Gallery', labelAr: 'معرض التواصل', layouts: ['Grid', 'Slider'], defaultTitle: 'Follow our community', defaultTitleAr: 'تابع مجتمعنا', defaultBody: 'Curated looks and social highlights.', defaultBodyAr: 'لقطات مختارة من منصات التواصل.' },
  { code: 'PS-21', type: 'newsletter', group: 'Marketing', label: 'Newsletter', labelAr: 'النشرة البريدية', layouts: ['Inline', 'Stacked'], defaultTitle: 'Stay in the loop', defaultTitleAr: 'ابق على اطلاع', defaultBody: 'Receive seasonal news and launch updates.', defaultBodyAr: 'احصل على آخر الأخبار والإطلاقات.' },
  { code: 'PS-22', type: 'offers', group: 'Marketing', label: 'Promotional Offers', labelAr: 'العروض وأكواد الخصم', layouts: ['Cards', 'Banner'], defaultTitle: 'Active offers', defaultTitleAr: 'العروض المتاحة', defaultBody: 'Displays codes from your approved promo source.', defaultBodyAr: 'يعرض أكواد الخصم من المصدر المعتمد.' },
  // Information & Services
  { code: 'PS-23', type: 'faq', group: 'Information & Services', label: 'FAQ', labelAr: 'الأسئلة الشائعة', layouts: ['Accordion', 'List'], defaultTitle: 'Frequently asked questions', defaultTitleAr: 'الأسئلة الشائعة', defaultBody: 'Quick answers about orders, shipping, and returns.', defaultBodyAr: 'إجابات سريعة حول الطلبات والشحن والاسترجاع.' },
  { code: 'PS-24', type: 'contact_form', group: 'Information & Services', label: 'Contact Form', labelAr: 'نموذج تواصل', layouts: ['Single Column', 'Two Columns'], defaultTitle: 'Send us a message', defaultTitleAr: 'أرسل لنا رسالة', defaultBody: 'Our team typically responds within one business day.', defaultBodyAr: 'يرد فريقنا عادة خلال يوم عمل واحد.' },
  { code: 'PS-25', type: 'store_locations', group: 'Information & Services', label: 'Store Locations', labelAr: 'فروع المتجر', layouts: ['Cards', 'List', 'Map'], defaultTitle: 'Visit our stores', defaultTitleAr: 'زور فروعنا', defaultBody: 'Find branch addresses and opening hours.', defaultBodyAr: 'اعثر على عناوين الفروع ومواعيد العمل.' },
  { code: 'PS-26', type: 'size_table', group: 'Information & Services', label: 'Tables & Size Guides', labelAr: 'الجداول ودليل المقاسات', layouts: ['Standard', 'Striped', 'Bordered'], defaultTitle: 'Size guide', defaultTitleAr: 'دليل المقاسات', defaultBody: 'Measurements shown in centimeters (cm).', defaultBodyAr: 'القياسات موضحة بالسنتيمتر (سم).' },
  { code: 'PS-27', type: 'services', group: 'Information & Services', label: 'Services', labelAr: 'الخدمات', layouts: ['Cards', 'Grid', 'List'], defaultTitle: 'Our services', defaultTitleAr: 'خدماتنا', defaultBody: 'Support tailored to make every purchase effortless.', defaultBodyAr: 'دعم مصمم لجعل كل عملية شراء أسهل.' },
  { code: 'PS-28', type: 'downloads', group: 'Information & Services', label: 'Downloads', labelAr: 'الملفات والتحميلات', layouts: ['List', 'Cards'], defaultTitle: 'Catalogs & resources', defaultTitleAr: 'الكتالوجات والملفات', defaultBody: 'Download lookbooks, guides, and specification sheets.', defaultBodyAr: 'حمل الكتالوجات والأدلة والملفات.' },
  // Custom Sections
  { code: 'PS-29', type: 'custom_columns', group: 'Custom Sections', label: 'Custom Columns', labelAr: 'أعمدة مخصصة', layouts: ['50/50', '30/70', '40/60', '60/40', '70/30', '33/33/33', '25/25/25/25'], defaultTitle: 'Custom columns', defaultTitleAr: 'أعمدة مخصصة', defaultBody: 'Arrange content blocks across flexible columns.', defaultBodyAr: 'رتب العناصر داخل أعمدة مرنة.' },
  { code: 'PS-30', type: 'custom_section', group: 'Custom Sections', label: 'Custom Section', labelAr: 'قسم مخصص', layouts: ['Stack', 'Row', 'Centered'], defaultTitle: 'Custom section', defaultTitleAr: 'قسم مخصص', defaultBody: 'Combine any ready-made content blocks without raw code.', defaultBodyAr: 'ادمج أي عناصر جاهزة بدون كود برمجي.' },
];

export const sectionByType = Object.fromEntries(sectionCatalog.map((item) => [item.type, item]));
export const sectionGroups = [...new Set(sectionCatalog.map((item) => item.group))];

// 30 Content Blocks (CB-01 .. CB-30) across 7 groups (NO HTML/JS code block per CP-D58)
export const blockCatalog = [
  // Text & Icons
  { code: 'CB-01', type: 'heading', group: 'Text & Icons', label: 'Heading', labelAr: 'عنوان', defaultTitle: 'Section heading', defaultText: 'H2' },
  { code: 'CB-02', type: 'rich_text', group: 'Text & Icons', label: 'Rich Text', labelAr: 'نص منسق', defaultTitle: 'Content', defaultText: 'Add clear supporting copy, highlights, or policy text here.' },
  { code: 'CB-03', type: 'list', group: 'Text & Icons', label: 'List', labelAr: 'قائمة', defaultTitle: 'Key highlights', defaultText: 'Fast delivery\nEasy exchanges\nVerified quality' },
  { code: 'CB-04', type: 'badge', group: 'Text & Icons', label: 'Badge', labelAr: 'شارة', defaultTitle: 'NEW', defaultText: 'Accent' },
  { code: 'CB-05', type: 'icon', group: 'Text & Icons', label: 'Icon', labelAr: 'أيقونة', defaultTitle: 'Sparkles', defaultText: '32' },
  // Media
  { code: 'CB-06', type: 'image', group: 'Media', label: 'Image', labelAr: 'صورة', defaultTitle: 'Featured image', defaultText: '' },
  { code: 'CB-07', type: 'video', group: 'Media', label: 'Video', labelAr: 'فيديو', defaultTitle: 'Brand video', defaultText: '' },
  { code: 'CB-08', type: 'image_slider', group: 'Media', label: 'Image Slider', labelAr: 'سلايدر صور', defaultTitle: 'Image slider', defaultText: 'Slide 1\nSlide 2\nSlide 3' },
  // Layout
  { code: 'CB-09', type: 'divider', group: 'Layout', label: 'Divider', labelAr: 'فاصل', defaultTitle: 'Divider', defaultText: 'Solid' },
  { code: 'CB-10', type: 'spacer', group: 'Layout', label: 'Spacer', labelAr: 'مسافة فارغة', defaultTitle: 'Spacer', defaultText: '32' },
  { code: 'CB-11', type: 'content_group', group: 'Layout', label: 'Content Group', labelAr: 'مجموعة محتوى', defaultTitle: 'Grouped content', defaultText: 'Combine related items inside a styled surface.' },
  // Actions & Links
  { code: 'CB-12', type: 'button', group: 'Actions & Links', label: 'Button', labelAr: 'زر', defaultTitle: 'Shop now', defaultText: '/search' },
  { code: 'CB-13', type: 'text_link', group: 'Actions & Links', label: 'Text Link', labelAr: 'رابط نصي', defaultTitle: 'Learn more', defaultText: '/search' },
  { code: 'CB-14', type: 'button_group', group: 'Actions & Links', label: 'Button Group', labelAr: 'مجموعة أزرار', defaultTitle: 'Primary CTA|Secondary CTA', defaultText: '/search' },
  { code: 'CB-15', type: 'social_links', group: 'Actions & Links', label: 'Social Links', labelAr: 'روابط التواصل', defaultTitle: 'Follow us', defaultText: 'Instagram\nFacebook\nWhatsApp' },
  // E-Commerce
  { code: 'CB-16', type: 'product_card', group: 'E-Commerce', label: 'Product Card', labelAr: 'كارت منتج', defaultTitle: 'Shared product card', defaultText: '' },
  { code: 'CB-17', type: 'category_card', group: 'E-Commerce', label: 'Category Card', labelAr: 'كارت تصنيف', defaultTitle: 'New Arrivals', defaultText: '/search' },
  { code: 'CB-18', type: 'offer_code', group: 'E-Commerce', label: 'Offer Code', labelAr: 'كود خصم', defaultTitle: 'SAVE15', defaultText: 'Copy code at checkout' },
  { code: 'CB-19', type: 'countdown', group: 'E-Commerce', label: 'Countdown', labelAr: 'عداد تنازلي', defaultTitle: 'Offer ends in', defaultText: '02:14:38:12' },
  // Information
  { code: 'CB-20', type: 'accordion', group: 'Information', label: 'Accordion', labelAr: 'قائمة منسدلة', defaultTitle: 'What is your return window?', defaultText: 'Items may be exchanged or returned within 14 days in original condition.' },
  { code: 'CB-21', type: 'tabs', group: 'Information', label: 'Tabs', labelAr: 'تبويبات', defaultTitle: 'Overview|Details|Care', defaultText: 'Choose a tab to explore product and service details.' },
  { code: 'CB-22', type: 'table', group: 'Information', label: 'Table', labelAr: 'جدول', defaultTitle: 'Size|Chest|Length', defaultText: 'S|92|68\nM|98|70\nL|104|72' },
  { code: 'CB-23', type: 'contact_info', group: 'Information', label: 'Contact Information', labelAr: 'بيانات التواصل', defaultTitle: 'Customer Support', defaultText: '+20 100 000 0000\nsupport@store.example\nCairo, Egypt' },
  { code: 'CB-24', type: 'download_file', group: 'Information', label: 'Download File', labelAr: 'ملف للتحميل', defaultTitle: 'Lookbook 2026.pdf', defaultText: 'PDF · 4.2 MB' },
  { code: 'CB-25', type: 'map', group: 'Information', label: 'Map', labelAr: 'خريطة', defaultTitle: 'Store map preview', defaultText: 'Cairo Main Branch' },
  // Forms
  { code: 'CB-26', type: 'form_container', group: 'Forms', label: 'Form Container', labelAr: 'حاوية نموذج', defaultTitle: 'Quick inquiry', defaultText: 'Submit' },
  { code: 'CB-27', type: 'input_field', group: 'Forms', label: 'Input Field', labelAr: 'حقل إدخال', defaultTitle: 'Full name', defaultText: 'Enter your name' },
  { code: 'CB-28', type: 'text_area', group: 'Forms', label: 'Text Area', labelAr: 'مربع نص', defaultTitle: 'Message', defaultText: 'How can we help?' },
  { code: 'CB-29', type: 'dropdown', group: 'Forms', label: 'Dropdown', labelAr: 'قائمة اختيار', defaultTitle: 'Topic', defaultText: 'Order inquiry\nReturns\nWholesale' },
  { code: 'CB-30', type: 'choice_field', group: 'Forms', label: 'Choice Field', labelAr: 'خيارات متعددة', defaultTitle: 'Preferred contact', defaultText: 'Email\nWhatsApp\nPhone' },
];

export const blockByType = Object.fromEntries(blockCatalog.map((item) => [item.type, item]));
export const blockGroups = [...new Set(blockCatalog.map((item) => item.group))];

// 20 Ready-Made Templates (CPT-01 .. CPT-20) across 5 categories
export const templateCategories = ['All', 'Company', 'Support', 'Policies', 'Campaign', 'Catalog'];

export const templateCatalog = [
  { id: 'CPT-01', name: 'Classic About Us', nameAr: 'من نحن الكلاسيكية', category: 'Company', pageType: 'About Us', layout: 'Boxed', slug: 'about-us', sections: ['hero_banner', 'rich_text', 'image_with_text'], desc: 'Hero / Rich Text / Image with Text' },
  { id: 'CPT-02', name: 'Brand Story', nameAr: 'قصة العلامة التجارية', category: 'Company', pageType: 'Brand Story', layout: 'Editorial', slug: 'brand-story', sections: ['image_gallery', 'timeline', 'rich_text'], desc: 'Gallery / Timeline / Rich Text' },
  { id: 'CPT-03', name: 'Company Profile', nameAr: 'ملف الشركة', category: 'Company', pageType: 'About Us', layout: 'Boxed', slug: 'company-profile', sections: ['statistics', 'team', 'brands'], desc: 'Statistics / Team / Partners' },
  { id: 'CPT-04', name: 'Services Showcase', nameAr: 'عرض الخدمات', category: 'Company', pageType: 'Services Page', layout: 'Full Width', slug: 'services', sections: ['services', 'features', 'cta'], desc: 'Services / Benefits / CTA' },
  { id: 'CPT-05', name: 'Contact Us', nameAr: 'تواصل معنا', category: 'Support', pageType: 'Contact Us', layout: 'Split', slug: 'contact-us', sections: ['contact_form', 'store_locations'], desc: 'Contact Form / Contact Information' },
  { id: 'CPT-06', name: 'Store Locator', nameAr: 'فروعنا', category: 'Support', pageType: 'Store Locations', layout: 'Full Width', slug: 'store-locations', sections: ['store_locations', 'rich_text'], desc: 'Store Locations / Map' },
  { id: 'CPT-07', name: 'FAQ Center', nameAr: 'الأسئلة الشائعة', category: 'Support', pageType: 'FAQ', layout: 'Boxed', slug: 'faq', sections: ['faq', 'contact_form'], desc: 'FAQ / Contact' },
  { id: 'CPT-08', name: 'Help Center', nameAr: 'مركز المساعدة', category: 'Support', pageType: 'FAQ', layout: 'Sidebar', slug: 'help-center', sections: ['faq', 'downloads', 'contact_form'], desc: 'FAQ / Downloads / Contact' },
  { id: 'CPT-09', name: 'Terms & Conditions', nameAr: 'الشروط والأحكام', category: 'Policies', pageType: 'Terms & Conditions', layout: 'Sidebar', slug: 'terms-and-conditions', sections: ['rich_text'], desc: 'All Store Policies · Sidebar / Top tabs' },
  { id: 'CPT-10', name: 'Privacy Policy', nameAr: 'سياسة الخصوصية', category: 'Policies', pageType: 'Privacy Policy', layout: 'Sidebar', slug: 'privacy-policy', sections: ['rich_text'], desc: 'All Store Policies · Sidebar / Top tabs' },
  { id: 'CPT-11', name: 'Shipping Policy', nameAr: 'سياسة الشحن', category: 'Policies', pageType: 'Shipping Policy', layout: 'Boxed', slug: 'shipping-policy', sections: ['features', 'rich_text', 'faq'], desc: 'Features / Rich Text / FAQ' },
  { id: 'CPT-12', name: 'Return & Exchange', nameAr: 'الاسترجاع والاستبدال', category: 'Policies', pageType: 'Return & Exchange', layout: 'Boxed', slug: 'return-exchange', sections: ['rich_text', 'faq', 'cta'], desc: 'Rich Text / FAQ / CTA' },
  { id: 'CPT-13', name: 'Flash Sale', nameAr: 'عروض لفترة محدودة', category: 'Campaign', pageType: 'Campaign Page', layout: 'Standalone', slug: 'flash-sale', sections: ['hero_banner', 'countdown', 'offers', 'product_collection'], desc: 'Hero / Countdown / Offers / Products' },
  { id: 'CPT-14', name: 'New Collection', nameAr: 'المجموعة الجديدة', category: 'Campaign', pageType: 'Landing Page', layout: 'Full Width', slug: 'new-collection', sections: ['hero_banner', 'categories', 'product_collection'], desc: 'Hero / Categories / Products' },
  { id: 'CPT-15', name: 'Beauty Campaign', nameAr: 'حملة الجمال', category: 'Campaign', pageType: 'Campaign Page', layout: 'Split', slug: 'beauty-campaign', sections: ['video', 'features', 'product_collection'], desc: 'Video / Benefits / Products' },
  { id: 'CPT-16', name: 'Seasonal Campaign', nameAr: 'الحملة الموسمية', category: 'Campaign', pageType: 'Campaign Page', layout: 'Standalone', slug: 'seasonal-campaign', sections: ['hero_banner', 'countdown', 'multi_banner'], desc: 'Hero / Countdown / Multi-Banner' },
  { id: 'CPT-17', name: 'Fashion Lookbook', nameAr: 'لوك بوك الأزياء', category: 'Catalog', pageType: 'Lookbook', layout: 'Editorial', slug: 'lookbook', sections: ['image_gallery', 'shop_the_look'], desc: 'Gallery / Shop the Look' },
  { id: 'CPT-18', name: 'Size Guide', nameAr: 'دليل المقاسات', category: 'Catalog', pageType: 'Size Guide', layout: 'Boxed', slug: 'size-guide', sections: ['size_table', 'image_with_text'], desc: 'Tables / Images' },
  { id: 'CPT-19', name: 'Product Showcase', nameAr: 'عرض المنتجات', category: 'Catalog', pageType: 'Landing Page', layout: 'Full Width', slug: 'product-showcase', sections: ['categories', 'featured_product', 'product_collection'], desc: 'Categories / Featured Products' },
  { id:'CPT-21', name:'New arrivals', nameAr:'وصل حديثًا', category:'Catalog', pageType:'Landing Page', layout:'Full Width', slug:'new-arrivals', feed:'arrivals', sections:['product_collection'], desc:'Latest products' },
  { id:'CPT-22', name:'Best sellers', nameAr:'الأكثر مبيعًا', category:'Catalog', pageType:'Landing Page', layout:'Full Width', slug:'best-sellers', feed:'best', sections:['product_collection'], desc:'Popular products' },
  { id:'CPT-23', name:'Deals of the day', nameAr:'عروض اليوم', category:'Catalog', pageType:'Landing Page', layout:'Full Width', slug:'deals-of-the-day', feed:'deals', sections:['product_collection'], desc:'Current offers' },
  { id: 'CPT-20', name: 'Blank Page', nameAr: 'صفحة فارغة', category: 'Company', pageType: 'Blank Page', layout: 'Boxed', slug: 'custom-page', sections: [], desc: 'Empty canvas ready to build' },
];

export const presets = templateCatalog.map((t) => t.name);

export function uid(prefix = 'cp') {
  return prefix + '-' + Math.random().toString(36).slice(2, 9);
}

export function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function safeUrl(value) {
  const url = typeof value === 'string' ? value.trim() : '';
  if (!url) return '';
  if (/^https?:\/\/[^\s<>"]+$/i.test(url)) return url;
  if (/^\/(?![/\\])[^\s<>\\"]*$/.test(url)) return url;
  if (/^(mailto:[^\s]+|tel:[+0-9-]+)$/i.test(url)) return url;
  return '';
}

export function createContentBlock(type = 'heading', overrides = {}) {
  const meta = blockByType[type] || blockCatalog[0];
  return {
    id: uid('blk'),
    type: meta.type,
    column: 0,
    visible: true,
    visibility: 'Show',
    device: 'All',
    audience: 'All',
    title: meta.defaultTitle,
    titleAr: meta.labelAr,
    text: meta.defaultText,
    textAr: '',
    url: safeUrl(meta.defaultText) || '',
    imageUrl: '',
    action: meta.type === 'button' || meta.type === 'text_link' ? 'Open Page' : 'Open Page',
    newTab: false,
    // Common block settings (CP-D50)
    width: '100%',
    height: 'Auto',
    align: 'Left',
    vAlign: 'Top',
    fontSize: 15,
    fontWeight: '400',
    textColor: '',
    bgType: 'Transparent',
    bgColor: '#ffffff',
    borderWidth: 0,
    borderStyle: 'None',
    borderColor: '#e4dfec',
    radius: 8,
    shadow: 'None',
    padding: 0,
    margin: 0,
    animation: 'None',
    inherit: true,
    ...overrides,
  };
}

export function createPageSection(type = 'hero_banner', overrides = {}) {
  const meta = sectionByType[type] || sectionCatalog[0];
  const initialBlocks =
    type === 'custom_section'
      ? [
          createContentBlock('heading', { title: 'Built with ready-made blocks', titleAr: 'مصمم بعناصر جاهزة', text: 'H2' }),
          createContentBlock('rich_text'),
          createContentBlock('button', { title: 'Explore collection', titleAr: 'استكشف المجموعة', text: '/search' }),
        ]
      : type === 'custom_columns'
        ? [
            createContentBlock('image', { column: 0, title: 'Column 1 visual', titleAr: 'صورة العمود الأول' }),
            createContentBlock('heading', { column: 1, title: 'Column 2 heading', titleAr: 'عنوان العمود الثاني', text: 'H3' }),
            createContentBlock('rich_text', { column: 1 }),
            createContentBlock('button', { column: 1, title: 'Learn more', titleAr: 'اعرف المزيد', text: '/search' }),
          ]
        : [];

  return {
    id: uid('sec'),
    type: meta.type,
    layout: meta.layouts[0],
    visible: true,
    visibility: 'Show',
    device: 'All',
    audience: 'All',
    title: meta.defaultTitle,
    titleAr: meta.defaultTitleAr,
    subtitle: meta.defaultBody,
    subtitleAr: meta.defaultBodyAr,
    showTitle: true,
    ctaText: type === 'hero_banner' || type === 'cta' || type === 'image_with_text' ? 'Explore now' : '',
    ctaTextAr: type === 'hero_banner' || type === 'cta' || type === 'image_with_text' ? 'استكشف الآن' : '',
    ctaLink: '/search',
    ctaAction: 'Open Page',
    imageUrl: '',
    secondaryImageUrl: '',
    videoUrl: '',
    // Common section settings (CP-D30)
    sectionWidth: 'Boxed',
    sectionHeight: 'Auto',
    customHeight: 360,
    titleAlign: 'Left',
    bgType: 'Color',
    bgColor: type === 'hero_banner' || type === 'cta' ? '#f5f1fa' : '#ffffff',
    bgImage: '',
    bgGradient: 'linear-gradient(135deg, #60378c 0%, #2d1b4e 100%)',
    overlayColor: '#1a1126',
    overlayOpacity: type === 'hero_banner' ? 12 : 0,
    borderWidth: 0,
    borderStyle: 'None',
    borderColor: '#e4dfec',
    radius: 12,
    shadow: 'None',
    paddingY: 32,
    paddingX: 24,
    marginY: 0,
    contentGap: 16,
    columnsRatio: type === 'custom_columns' ? '50/50' : '50/50',
    animation: 'None',
    animationTiming: 'Once',
    animationTrigger: 'On Scroll',
    animationDuration: 400,
    disableAnimMobile: true,
    direction: 'Inherit',
    inherit: true,
    blocks: initialBlocks,
    ...overrides,
  };
}

export const fields = {
  Layout: {
    pageType: pageTypes,
    layout: pageLayouts,
    pageWidth: widthModes,
    maxWidth: 1280,
    headerMode: chromeModes,
    footerMode: chromeModes,
    showTitle: true,
    showBreadcrumb: true,
    sidebarPosition: sidebarPositions,
    sidebarWidth: 24,
    bgType: bgTypes,
    bgColor: '#ffffff',
    bgImage: '',
    bgGradient: 'linear-gradient(180deg, #faf8fd 0%, #ffffff 100%)',
    paddingY: 28,
    paddingX: 24,
    sectionGap: 24,
    direction: directions,
  },
  Behavior: {
    navMode: navModes,
    navSticky: true,
    activeStyle: activeItemStyles,
    menuStyle: menuStyles,
    mobileNavStyle: mobileNavStyles,
    smoothScroll: true,
    breadcrumbStyle: breadcrumbStyles,
    backToTop: true,
    scrollProgress: false,
    stickyCta: false,
    stickyCtaText: 'Shop now',
    stickyCtaLink: '/search',
    stickyCtaPos: stickyCtaPositions,
    contentTransition: contentTransitions,
    accordionMode: accordionModes,
    tabsMode: tabsModes,
    videoControls: true,
    videoAutoplay: false,
    formFeedback: formFeedbackStyles,
    loadingStyle: loadingStyles,
    reducedMotion: false,
    focusHighlight: true,
    protectedPage: false,
  },
  Appearance: {
    inherit: true,
    accent: '#60378c',
    background: '#ffffff',
    textColor: '#261e31',
  },
};

export function createSection(index = 0) {
  const tpl = templateCatalog[index] || templateCatalog[0];
  const isSidebar = tpl.layout === 'Sidebar';
  const isStandalone = tpl.layout === 'Standalone';
  return {
    id: uid('page'),
    templateId: tpl.id,
    name: tpl.name,
    slug: tpl.slug,
    title: tpl.name,
    titleAr: tpl.nameAr,
    subtitle: '',
    subtitleAr: '',
    pageType: tpl.pageType,
    policyCode: DEFAULT_POLICY_CODES[tpl.pageType] || '',
    policyMode: ['Terms & Conditions', 'Privacy Policy'].includes(tpl.pageType)
      ? 'all'
      : DEFAULT_POLICY_CODES[tpl.pageType]
        ? 'single'
        : 'none',
    policyDisplayMode: 'switch',
    visible: true,
    layout: tpl.layout,
    pageWidth: tpl.layout === 'Full Width' || isStandalone ? 'Full Width' : 'Boxed',
    maxWidth: tpl.layout === 'Editorial' ? 980 : 1280,
    headerMode: isStandalone ? 'Hidden' : 'Default',
    footerMode: isStandalone ? 'Hidden' : 'Default',
    showTitle: tpl.pageType !== 'Landing Page' && tpl.pageType !== 'Campaign Page' && !isStandalone,
    showBreadcrumb: !isStandalone,
    sidebarPosition: 'Auto',
    sidebarWidth: 24,
    bgType: 'Color',
    bgColor: '#ffffff',
    bgImage: '',
    bgGradient: 'linear-gradient(180deg, #faf8fd 0%, #ffffff 100%)',
    paddingY: 28,
    paddingX: 24,
    sectionGap: 24,
    direction: 'Inherit',
    navMode: isStandalone ? 'Standalone' : isSidebar ? 'Sidebar' : 'Standard',
    navSticky: true,
    activeStyle: 'Background',
    menuStyle: 'Both',
    mobileNavStyle: 'Dropdown',
    smoothScroll: true,
    breadcrumbStyle: 'Text',
    backToTop: true,
    scrollProgress: false,
    stickyCta: false,
    stickyCtaText: 'Shop now',
    stickyCtaLink: '/search',
    stickyCtaPos: 'Bottom',
    contentTransition: 'Fade',
    accordionMode: 'Single Open',
    tabsMode: 'Horizontal',
    videoControls: true,
    videoAutoplay: false,
    formFeedback: 'Inline',
    loadingStyle: 'Skeleton',
    reducedMotion: false,
    focusHighlight: true,
    protectedPage: ['Terms & Conditions', 'Privacy Policy'].includes(tpl.pageType),
    inherit: true,
    accent: '#60378c',
    background: '#ffffff',
    textColor: '#261e31',
    sections: tpl.sections.map(type => createPageSection(type, tpl.feed ? {
      collectionSource:'api', collectionFeed:tpl.feed, title:tpl.name, titleAr:tpl.nameAr, subtitle:'', subtitleAr:'',
    } : {})),
    tablet: {},
    mobile: {},
  };
}

export function normalizePage(raw, fallbackIndex = 0) {
  const base = createSection(fallbackIndex);
  const src = raw && typeof raw === 'object' ? raw : {};
  const sections = Array.isArray(src.sections)
    ? src.sections
        .filter((s) => s && typeof s === 'object' && sectionByType[s.type])
        .map((s) => {
          const sBase = createPageSection(s.type);
          const blocks = Array.isArray(s.blocks)
            ? s.blocks
                .filter((b) => b && typeof b === 'object' && blockByType[b.type])
                .map((b) => ({ ...createContentBlock(b.type), ...b }))
            : sBase.blocks;
          return { ...sBase, ...s, blocks };
        })
    : base.sections;
  const rawSlug = typeof src.slug === 'string' ? slugify(src.slug) : '';
  return {
    ...base,
    ...src,
    id: typeof src.id === 'string' && src.id ? src.id : base.id,
    name: typeof src.name === 'string' && src.name.trim() ? src.name : base.name,
    slug: rawSlug || slugify(src.name || base.slug) || base.slug,
    pageType: pageTypes.includes(src.pageType) ? src.pageType : base.pageType,
    layout: pageLayouts.includes(src.layout) ? src.layout : base.layout,
    sections,
    visible: src.visible !== false,
  };
}

export function initialDesign() {
  const first = createSection(0); // Classic About Us
  return {
    defaultId: first.id,
    sections: [first],
    customTemplates: [],
    reusableSections: [],
  };
}

export function normalizeDesignContent(raw) {
  const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
  if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.sections) || !parsed.sections.length) {
    return initialDesign();
  }
  const sections = parsed.sections.map((page, i) => normalizePage(page, i % templateCatalog.length));
  const defaultId = sections.some((p) => p.id === parsed.defaultId) ? parsed.defaultId : sections[0].id;
  const customTemplates = Array.isArray(parsed.customTemplates) ? parsed.customTemplates.slice(0, 40) : [];
  const reusableSections = Array.isArray(parsed.reusableSections) ? parsed.reusableSections.slice(0, 40) : [];
  return { defaultId, sections, customTemplates, reusableSections };
}

export function validate(design) {
  if (!design || !Array.isArray(design.sections) || !design.sections.length) {
    return 'Create at least one custom page.';
  }
  const active = design.sections.filter((p) => p.visible);
  if (!active.length) return 'Keep at least one custom page visible.';
  if (!active.some((p) => p.id === design.defaultId)) return 'Default page must be visible.';

  const ids = new Set();
  const slugs = new Set();
  for (const page of design.sections) {
    if (!page.id || ids.has(page.id)) return 'Each custom page needs a unique ID.';
    ids.add(page.id);
    if (!page.name?.trim()) return 'Every custom page needs a name.';
    if (!page.slug || !/^[a-z0-9-]+$/.test(page.slug)) {
      return `Invalid slug for "${page.name}". Use lowercase letters, numbers, and hyphens only.`;
    }
    if (slugs.has(page.slug)) {
      return `Duplicate page URL slug "${page.slug}". Every custom page needs a unique URL.`;
    }
    slugs.add(page.slug);
    if (page.bgImage && !safeUrl(page.bgImage)) {
      return `Invalid background image URL in "${page.name}".`;
    }
    for (const sec of page.sections || []) {
      if (sec.imageUrl && !safeUrl(sec.imageUrl)) return `Invalid image URL in section "${sec.title || sec.type}".`;
      if (sec.videoUrl && !safeUrl(sec.videoUrl)) return `Invalid video URL in section "${sec.title || sec.type}".`;
      if (sec.bgImage && !safeUrl(sec.bgImage)) return `Invalid background image URL in section "${sec.title || sec.type}".`;
    }
  }
  return '';
}

/**
 * Extracts published (or draft) custom pages for Footer Picker & Storefront routing.
 * Accepts either a raw /PageBuilder/customPages API payload or a normalized design object.
 */
export function publishedCustomPages(raw) {
  if (!raw) return [];
  try {
    const content = raw?.data?.content ?? raw?.content ?? raw;
    const design = normalizeDesignContent(content);
    return (design.sections || [])
      .filter((p) => p.visible && p.slug && /^[a-z0-9-]+$/.test(p.slug))
      .map((p) => ({
        id: p.id,
        slug: p.slug,
        name: p.name || p.title || p.slug,
        title: p.title || p.name || p.slug,
        titleAr: p.titleAr || p.title || p.name || p.slug,
        pageType: p.pageType || 'Blank Page',
        visible: p.visible !== false,
      }));
  } catch {
    return [];
  }
}

export function findPublishedCustomPage(raw, slug) {
  if (!raw || !slug) return null;
  try {
    const content = raw?.data?.content ?? raw?.content ?? raw;
    const design = normalizeDesignContent(content);
    const clean = slugify(slug);
    return design.sections.find((p) => p.visible && p.slug === clean) || null;
  } catch {
    return null;
  }
}

export function pageRoute(slug) {
  const clean = slugify(slug);
  return clean ? `/${clean}` : '';
}

export function withPublishedPolicies(page, rows) {
  if (page.policyMode === 'none') return { ...page, publishedPolicies: undefined };
  if (!rows?.length) return page;
  const forLocale = locale => {
    const list = groupPoliciesByCode(rows, locale);
    const row = findPolicyForPage(rows, page, locale);
    return { list, selected: list.find(policy => policy.code === String(row?.privacyCode)) || null };
  };
  return { ...page, publishedPolicies: { en: forLocale('en'), ar: forLocale('ar') } };
}

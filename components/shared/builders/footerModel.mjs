export const footerLayouts = ['Classic','Minimal','Luxury','Mega','Split','Social','Store locations','Compact','Services'];
export const footerMobileLayouts = ['Stacked','Accordion','Two columns'];
export const footerGroups = {links:'Links',contact:'Contact',social:'Follow us',locations:'Store locations',services:'Services',legal:'Policies'};
export const BRAND_COPYRIGHT_NAME = 'GeniusSystem';
export function defaultCopyright(locale = 'en') {
  const year = new Date().getFullYear();
  return locale === 'ar'
    ? `© ${year} ${BRAND_COPYRIGHT_NAME}. جميع الحقوق محفوظة.`
    : `© ${year} ${BRAND_COPYRIGHT_NAME}. All rights reserved.`;
}
export const defaultFooter = {visible:false, layout:'Classic', mobile:'Stacked', name:'', logo:'', description:'', copyright:`© ${new Date().getFullYear()} ${BRAND_COPYRIGHT_NAME}. All rights reserved.`, inherit:true, background:'#f5f5f5', color:'#202020', groups:{}};
export function footerLink(value) {
  const url = typeof value === 'string' ? value.trim() : '';
  return /^(https?:\/\/[^\s]+|\/(?![\/\\])[^\s\\]*|mailto:[^\s]+|tel:[+0-9-]+)$/i.test(url) ? url : '';
}
export function footerItems(value) {
  return typeof value === 'string' ? value.split('\n').map(line => {
    const [label, url] = line.split('|');
    return {label:label.trim(), url:footerLink(url)};
  }).filter(item => item.label) : [];
}

export const footerSuggestions = {
  links: [],
  contact: [['phone','Phone','الهاتف','tel'],['whatsapp','WhatsApp','واتساب','whatsapp'],['email','Email','البريد الإلكتروني','email'],['support','Contact us','تواصل معنا']],
  social: [['facebook','Facebook','فيسبوك'],['instagram','Instagram','إنستجرام'],['telegram','Telegram','تيليجرام'],['social-whatsapp','WhatsApp','واتساب','whatsapp']],
  legal: [['privacy','Privacy policy','سياسة الخصوصية'],['returns','Exchange and return policy','الاسترجاع والاستبدال'],['shipping','Shipping policy','سياسة الشحن'],['points','Points policy','سياسة النقاط']],
  services: [['delivery','Delivery','التوصيل'],['tracking','Track your order','تتبع الطلب']],
  locations: [['branches','Find a store','الفروع']],
};

const LEGACY_CATEGORY_DESTS = ['women', 'kids', 'men', 'winter'];
const DEMO_LINK_RE = /\/category\/[a-z-]+|hello@store\.example|\+20 100 000 0000|https:\/\/(instagram\.com|facebook\.com|t\.me|wa\.me\/201000000000)\s*$|\/about\s*$/i;

export function cleanFooterLinks(footer) {
  if (!footer || typeof footer !== 'object') return footer;
  const destinations = {};
  for (const [k, v] of Object.entries(footer.destinations || {})) {
    if (!LEGACY_CATEGORY_DESTS.includes(k) && v) destinations[k] = v;
  }
  const groups = {};
  for (const [group, raw] of Object.entries(footer.groups || {})) {
    if (typeof raw !== 'string') continue;
    const kept = raw
      .split('\n')
      .map(line => line.trim())
      .filter(line => line && !DEMO_LINK_RE.test(line));
    if (kept.length) groups[group] = kept.join('\n');
  }
  return {
    ...footer,
    groups,
    destinations,
    categories: Array.isArray(footer.categories) ? footer.categories : [],
    customPages: footer.customPages && typeof footer.customPages === 'object' ? footer.customPages : {},
    copyright: defaultCopyright('en'),
  };
}


export function configuredFooterItems(design, group, locale, customPages = []) {
  const cleaned = cleanFooterLinks(design);
  const picked = Array.isArray(cleaned.customPages?.[group]) ? cleaned.customPages[group] : [];
  const pageMap = new Map((Array.isArray(customPages) ? customPages : []).map(p => [p.id, p]));
  const customItems = picked.flatMap(entry => {
    const meta = pageMap.get(entry?.id || entry);
    const slug = meta?.slug || entry?.slug || '';
    const url = slug && /^[a-z0-9-]+$/.test(slug) ? '/' + slug : '';
    const label = locale === 'ar'
      ? (meta?.titleAr || entry?.titleAr || meta?.title || entry?.title || meta?.name || entry?.name || '')
      : (meta?.title || entry?.title || meta?.name || entry?.name || '');
    if (!url || !label) return [];
    return [{ id: 'cp-' + (meta?.id || entry?.id || slug), url, label }];
  });
  const categoryItems = group === 'links' && Array.isArray(cleaned.categories)
    ? cleaned.categories
        .filter(cat => cat && cat.id != null && String(cat.id).trim() !== '' && (cat.title || cat.name))
        .map(cat => ({
          id: 'cat-' + String(cat.id),
          url: '/category/' + encodeURIComponent(String(cat.id).trim()),
          label: String(cat.title || cat.name).trim(),
        }))
    : [];
  const combined = [
    ...categoryItems,
    ...customItems,
    ...footerItems(cleaned.groups?.[group]),
    ...(footerSuggestions[group] || []).flatMap(([id,en,ar]) => {
      if (!Object.hasOwn(cleaned.destinations || {},id)) return [];
      return [{id,url:'/'+en.toLowerCase().replaceAll(' ','-'),label:locale==='ar' ? ar : en}];
    }),
  ];
  const seenLabels = new Set();
  const seenUrls = new Set();
  return combined.filter(item => {
    const labelKey = String(item.label || '').trim().toLowerCase();
    const urlKey = String(item.url || '').trim().toLowerCase();
    if (!labelKey || seenLabels.has(labelKey)) return false;
    if (urlKey && seenUrls.has(urlKey)) return false;
    seenLabels.add(labelKey);
    if (urlKey) seenUrls.add(urlKey);
    return true;
  });
}

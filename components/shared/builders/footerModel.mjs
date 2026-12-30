import { publishedCustomPages } from './customPageModel.mjs';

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

const policyTargets = {
  privacy: ['privacy-policy', 'Privacy Policy'],
  returns: ['return-exchange', 'Return & Exchange'],
  shipping: ['shipping-policy', 'Shipping Policy'],
  points: ['points-policy', 'Points Policy'],
};

export function footerPolicyPage(id, pages) {
  const target = policyTargets[id];
  if (!target) return undefined;
  return pages.find(page => page.slug === target[0]) || pages.find(page => page.pageType === target[1]);
}

export async function publishedFooterPages(footer, bundle, getPage) {
  const pages = new Map(publishedCustomPages(bundle).map(page => [page.slug, page]));
  if (!footer?.visible) return [];
  const slugs = new Set(Object.values(footer.customPages || {}).flatMap(group =>
    Array.isArray(group) ? group.map(entry => entry?.slug) : []));
  for (const [id, [slug]] of Object.entries(policyTargets)) {
    if (footer.destinations?.[id]) slugs.add(slug);
  }
  await Promise.all([...slugs].filter(slug => typeof slug === 'string' && /^[a-z0-9-]+$/.test(slug)).map(async slug => {
    const page = publishedCustomPages(await getPage(slug)).find(item => item.slug === slug);
    if (page) pages.set(slug, page);
  }));
  return [...pages.values()];
}

const LEGACY_CATEGORY_DESTS = ['women', 'kids', 'men', 'winter'];
const DEMO_LINK_RE = /\/category\/[a-z-]+|hello@store\.example|\+20 100 000 0000|https:\/\/(instagram\.com|facebook\.com|t\.me|wa\.me\/201000000000)\s*$|\/about\s*$/i;

const CONTACT_FIELDS = ['companyName', 'callTelNo', 'whatsTelNo', 'sendEmail', 'socialFaceBook', 'socialInsta', 'socialTelegram'];

export function normalizeContactInfo(raw) {
  const source = Array.isArray(raw) ? raw[0] : raw;
  if (!source || typeof source !== 'object') return {};
  const result = {};
  for (const key of CONTACT_FIELDS) {
    const val = typeof source[key] === 'string' ? source[key].trim() : '';
    if (val) result[key] = val;
  }
  return result;
}

function normalizeSocialUrl(value, kind) {
  const raw = typeof value === 'string' ? value.trim() : '';
  if (!raw) return '';
  if (/^https?:\/\//i.test(raw)) return footerLink(raw);
  if (kind === 'telegram') {
    const handle = raw.replace(/^@+/, '').replace(/^(https?:\/\/)?(www\.)?(t\.me|telegram\.me)\//i, '').replace(/\/+$/, '');
    return handle && /^[a-z0-9_/+.-]+$/i.test(handle) ? `https://t.me/${handle}` : '';
  }
  if (/^(www\.)?(facebook|fb|instagram|instagr\.am)\.com\//i.test(raw)) {
    return footerLink(`https://${raw}`);
  }
  const handle = raw.replace(/^@+/, '').replace(/\/+$/, '');
  if (!handle || !/^[a-z0-9_.-]+$/i.test(handle)) return '';
  return kind === 'facebook' ? `https://facebook.com/${handle}` : `https://instagram.com/${handle}`;
}

export function buildContactHref(id, contactInfo) {
  const info = normalizeContactInfo(contactInfo);
  switch (id) {
    case 'phone': {
      const cleaned = (info.callTelNo || '').replace(/[^\d+]/g, '');
      return cleaned && /\d{5,}/.test(cleaned) ? `tel:${cleaned}` : '';
    }
    case 'whatsapp':
    case 'social-whatsapp': {
      const raw = info.whatsTelNo || '';
      if (/^https?:\/\//i.test(raw)) return footerLink(raw);
      const digits = raw.replace(/\D/g, '');
      return digits.length >= 5 ? `https://wa.me/${digits}` : '';
    }
    case 'email': {
      const email = info.sendEmail || '';
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? `mailto:${email}` : '';
    }
    case 'support':
      return buildContactHref('whatsapp', info) || buildContactHref('phone', info) || buildContactHref('email', info);
    case 'facebook':
      return normalizeSocialUrl(info.socialFaceBook, 'facebook');
    case 'instagram':
      return normalizeSocialUrl(info.socialInsta, 'instagram');
    case 'telegram':
      return normalizeSocialUrl(info.socialTelegram, 'telegram');
    default:
      return '';
  }
}

export function contactDisplayValue(id, contactInfo) {
  const info = normalizeContactInfo(contactInfo);
  switch (id) {
    case 'phone': return info.callTelNo || '';
    case 'whatsapp':
    case 'social-whatsapp': return info.whatsTelNo || '';
    case 'email': return info.sendEmail || '';
    case 'facebook': return info.socialFaceBook || '';
    case 'instagram': return info.socialInsta || '';
    case 'telegram': return info.socialTelegram || '';
    case 'support': return info.whatsTelNo || info.callTelNo || info.sendEmail || '';
    default: return '';
  }
}

const CONTACT_SUGGESTION_IDS = new Set(['phone', 'whatsapp', 'social-whatsapp', 'email', 'support', 'facebook', 'instagram', 'telegram']);
const STATIC_ROUTE_SUGGESTIONS = {
  tracking: '/profile',
};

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
  const contactInfo = normalizeContactInfo(footer.contactInfo);
  return {
    ...footer,
    groups,
    destinations,
    categories: Array.isArray(footer.categories) ? footer.categories : [],
    customPages: footer.customPages && typeof footer.customPages === 'object' ? footer.customPages : {},
    ...(Object.keys(contactInfo).length ? { contactInfo } : {}),
    copyright: defaultCopyright('en'),
  };
}


export function configuredFooterItems(design, group, locale, customPages, contactInfo = null) {
  const cleaned = cleanFooterLinks(design);
  const resolvedContact = normalizeContactInfo(contactInfo || cleaned.contactInfo);
  const picked = Array.isArray(cleaned.customPages?.[group]) ? cleaned.customPages[group] : [];
  const pageMap = new Map((Array.isArray(customPages) ? customPages : []).map(p => [p.id, p]));
  const customItems = picked.flatMap(entry => {
    const meta = entry?.slug ? customPages?.find(page => page.slug === entry.slug) : pageMap.get(entry?.id || entry);
    if (Array.isArray(customPages) && !meta) return [];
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
      if (policyTargets[id]) {
        const page = footerPolicyPage(id, customPages || []);
        return page ? [{ id: 'cp-' + page.slug, url: '/' + page.slug, label: locale === 'ar' ? ar : en }] : [];
      }
      const url = CONTACT_SUGGESTION_IDS.has(id)
        ? buildContactHref(id, resolvedContact)
        : (STATIC_ROUTE_SUGGESTIONS[id] || '');
      return [{ id, url, label: locale === 'ar' ? ar : en }];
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

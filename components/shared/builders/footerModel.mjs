export const footerLayouts = ['Classic','Minimal','Luxury','Mega','Split','Social','Store locations','Compact','Services'];
export const footerMobileLayouts = ['Stacked','Accordion','Two columns'];
export const footerGroups = {links:'Links',contact:'Contact',social:'Follow us',locations:'Store locations',services:'Services',legal:'Policies'};
export const defaultFooter = {visible:false, layout:'Classic', mobile:'Stacked', name:'', logo:'', description:'', copyright:'', inherit:true, background:'#f5f5f5', color:'#202020', groups:{}};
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
  links: [['women','Women','حريمي'],['kids','Kids','أطفال'],['men','Men','رجالي'],['winter','Winter collection','كولكشن الشتاء']],
  contact: [['phone','Phone','الهاتف','tel'],['whatsapp','WhatsApp','واتساب','whatsapp'],['email','Email','البريد الإلكتروني','email'],['support','Contact us','تواصل معنا']],
  social: [['facebook','Facebook','فيسبوك'],['instagram','Instagram','إنستجرام'],['telegram','Telegram','تيليجرام'],['social-whatsapp','WhatsApp','واتساب','whatsapp']],
  legal: [['privacy','Privacy policy','سياسة الخصوصية'],['returns','Exchange and return policy','الاسترجاع والاستبدال'],['shipping','Shipping policy','سياسة الشحن'],['points','Points policy','سياسة النقاط']],
  services: [['delivery','Delivery','التوصيل'],['tracking','Track your order','تتبع الطلب']],
  locations: [['branches','Find a store','الفروع']],
};


export function configuredFooterItems(design, group, locale, customPages = []) {
  const picked = Array.isArray(design.customPages?.[group]) ? design.customPages[group] : [];
  const pageMap = new Map((Array.isArray(customPages) ? customPages : []).map(p => [p.id, p]));
  const customItems = picked.flatMap(entry => {
    const meta = pageMap.get(entry?.id || entry);
    const slug = meta?.slug || entry?.slug || '';
    const url = slug && /^[a-z0-9-]+$/.test(slug) ? '/pages/' + slug : '';
    const label = locale === 'ar'
      ? (meta?.titleAr || entry?.titleAr || meta?.title || entry?.title || meta?.name || entry?.name || '')
      : (meta?.title || entry?.title || meta?.name || entry?.name || '');
    if (!url || !label) return [];
    return [{ id: 'cp-' + (meta?.id || entry?.id || slug), url, label }];
  });
  return [
    ...footerItems(design.groups?.[group]),
    ...customItems,
    ...(footerSuggestions[group] || []).flatMap(([id,en,ar]) => {
      if (!Object.hasOwn(design.destinations || {},id)) return [];
      return [{id,url:'/'+en.toLowerCase().replaceAll(' ','-'),label:locale==='ar' ? ar : en}];
    }),
  ];
}

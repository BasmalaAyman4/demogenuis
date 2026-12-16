export const pageKey = 'productCard';
export const areas = ['top','media','information','action','bottom'];
export const mediaLayouts = ['single','hover_image','slider','thumbnails','variant','video'];
export const blocks = {
  product_name: 'Product name', brand: 'Brand', category: 'Category', sku: 'SKU',
  description: 'Short description', rating: 'Rating', price: 'Price', discount: 'Discount badge',
  savings: 'Savings', installments: 'Installments', product_image: 'Product image',
  navigation: 'Image navigation', video: 'Video indicator', color_selector: 'Colors',
  size_selector: 'Sizes', variant: 'Other variants', add_to_cart: 'Add to cart',
  buy_now: 'Buy now', wishlist: 'Wishlist', quick_view: 'Quick view', view_product: 'View product',
  compare: 'Compare', quantity: 'Purchase quantity', notify: 'Notify me', labels: 'Product labels',
  stock: 'Availability', delivery: 'Delivery',
  text: 'Custom text', icon: 'Custom icon', divider: 'Divider / spacer',
};
export const defaults = {
  direction:'vertical', equalHeight:true, borderRadius:10, padding:12, gap:8, border:false,
  shadow:'none', align:'start', inherit:true, background:'#ffffff', color:'#24212d', accent:'#593b87',
};
export const behavior = {
  selection:'full_selection', add:'inline_quick_add', after:'toast', quickView:'side_drawer',
  mobileView:'bottom_sheet', unavailable:'disabled', hover:'none', quantity:1,
};
export const presets = [
  ['Classic','single','wishlist product_name price add_to_cart'],
  ['Fashion','hover_image','wishlist product_name price color_selector size_selector add_to_cart'],
  ['Luxury','single','brand product_name price view_product'],
  ['Beauty','variant','brand product_name rating price color_selector add_to_cart'],
  ['Compact','single','product_name price add_to_cart'],
  ['Interactive','slider','wishlist navigation product_name price quick_view add_to_cart'],
  ['Sales & Offers','thumbnails','discount product_name price savings stock add_to_cart'],
  ['Editorial','single','product_name description view_product'],
];
export function allowedAreas(type) {
  if (['product_image','navigation','video'].includes(type)) return ['media'];
  if (['discount','labels','wishlist','quick_view','icon'].includes(type)) return areas;
  return areas.filter(a => a !== 'media');
}
export function createBlock(type) {
  const area = ['add_to_cart','quick_view','buy_now','view_product','quantity','compare','notify'].includes(type)
    ? 'action' : ['product_image','wishlist','discount','navigation','video'].includes(type)
      ? 'media' : ['delivery','divider'].includes(type) ? 'bottom' : 'information';
  const settings = { fontSize:type === 'product_name' ? 16 : 14, padding:0, device:'all',
    position:type === 'wishlist' ? 'top-right' : 'top-left', text:'', maxLines:2, maxVisible:5,
    layout:type === 'stock' ? 'badge' : type === 'discount' ? 'percentage' : type === 'color_selector' ? 'circles' : type === 'size_selector' ? 'buttons' : 'single',
    ratio:'3:4', fit:'cover', unavailable:'disabled', group:'', bold:type === 'price' };
  return { id:crypto.randomUUID(), type, area, visible:true, settings };
}
export function createSection(index = 0) {
  const [name, layout, list] = presets[index];
  const image = createBlock('product_image');
  Object.assign(image.settings,{layout,ratio:index === 7 ? '4:3' : [0,3,4].includes(index) ? '1:1' : '3:4'});
  return {
    id:crypto.randomUUID(), type:'product_card', templateCode:'PC-0'+(index+1), templateName:name+' Card',
    visible:true, settings:{...defaults, direction:index===4?'horizontal':'vertical',
      align:[2,7].includes(index)?'center':'start', border:[0,4,6].includes(index), borderRadius:index===2?0:10},
    behavior:{...behavior,hover:index===5?'lift':'none'},
    blocks:[image,...list.split(' ').map(createBlock)],
  };
}
export function initialDesign() {
  const card = createSection();
  return {page:pageKey,schemaVersion:1,defaultCardId:card.id,assignments:{},sections:[card]};
}
function flatSettings(settings) {
  if (settings === undefined) return true;
  return settings !== null && typeof settings === 'object' && !Array.isArray(settings) &&
    Object.values(settings).every(value=>['string','number','boolean'].includes(typeof value));
}
const validId = id => typeof id === 'string' && !!id && id.length <= 128;
export function validate(d) {
  if (d?.page !== pageKey || d.schemaVersion !== 1 || !Array.isArray(d.sections) ||
      !d.sections.some(t=>t?.id===d.defaultCardId && t.visible)) return 'Choose a default card.';
  if (!d.assignments || typeof d.assignments !== 'object' || Array.isArray(d.assignments)) return 'Invalid page assignments.';
  const ids = new Set();
  for (const t of d.sections) {
    if (!validId(t?.id) || ids.has(t.id) || t.type !== 'product_card' || typeof t.templateName !== 'string' ||
        !t.templateName.trim() || !Array.isArray(t.blocks) || !t.blocks.some(b=>b?.visible && b.type==='product_image'))
      return 'Every template needs a name and a visible product image.';
    if (![t.settings,t.behavior,t.mobile].every(flatSettings) ||
        t.blocks.filter(b=>b?.type==='product_image').length !== 1) return 'Invalid card settings or image count.';
    ids.add(t.id);
    const seen = new Set();
    for (const b of t.blocks) {
      if (!validId(b?.id) || seen.has(b.id) || !Object.hasOwn(blocks,b.type) ||
          !allowedAreas(b.type).includes(b.area) || !b.settings || !flatSettings(b.settings) || typeof b.visible !== 'boolean')
        return 'Unsupported card block or area.';
      seen.add(b.id);
    }
  }
  if (Object.values(d.assignments ?? {}).some(id=>!ids.has(id))) return 'Replace missing card assignments.';
  return '';
}
export function normalizeDesignContent(raw) {
  const input = typeof raw === 'string' ? JSON.parse(raw) : raw;
  // Retire old elements without invalidating the rest of a saved card.
  const d = Array.isArray(input?.sections) ? {...input,sections:input.sections.map(t=>
    Array.isArray(t?.blocks) ? {...t,blocks:t.blocks.filter(b=>!['countdown','progress'].includes(b?.type))} : t
  )} : input;
  const error = validate(d);
  if (error) throw new Error(error);
  return {...d,assignments:d.assignments ?? {},sections:d.sections.map(t=>({...t,
    settings:{...defaults,...t.settings},behavior:{...behavior,...t.behavior},
  }))};
}
export function resolveCard(library, sectionId, pageId, pageType) {
  if (!library) return null;
  for (const id of [sectionId,pageId,library.assignments?.[pageType],library.defaultCardId]) {
    const card = library.sections.find(t=>t.visible && t.id===id);
    if (card) return card;
  }
  return null;
}
export function publishedCards(raw) {
  const page = raw?.data ?? raw;
  if (raw?.success===false || page?.success===false || page?.isPublished===false ||
    typeof page?.pageKey !== 'string' || page.pageKey.toLowerCase() !== pageKey.toLowerCase() ||
    (page.schemaVersion != null && page.schemaVersion!==1)) return null;
  try { return normalizeDesignContent(page.content); } catch { return null; }
}

'use client';

import { createContext, useContext, useSyncExternalStore, type CSSProperties, type RefObject } from 'react';
import { Heart, ShoppingCart, Star } from 'lucide-react';
import type { ProductData, Color, Size } from '@/app/[locale]/(shop)/product/[slug]/types';
import { calculateDiscountPercentage, formatPrice } from '@/app/[locale]/(shop)/product/[slug]/utils';
import type { ProductDesign, Section } from './design';
import ProductGallery from '../shared/builders/ProductGallery';
import { galleryForDevice } from './galleryModel';
import VariantSelector from './VariantPreview';
import Availability from '../shared/builders/AvailabilityPreview';
import { QuantityStepper } from '../shared/builders/QuantityStepper';
import { purchaseParts } from './purchaseModel';
import { useStoreTheme } from '@/components/theme/StoreThemeProvider';
import { contrastText } from '@/lib/page-builder-helpers';
import styles from './ProductPage.module.css';

interface Selection {
  product: ProductData;
  arabic: boolean;
  colors: Color[];
  sizes: Size[];
  color: number;
  size: number;
  stock: number;
  price: number;
  quantity: number;
  selectColor: (id: number) => void;
  selectSize: (id: number) => void;
  setQuantity: (quantity: number) => void;
  stockFor: (id: number) => number;
  add: () => void;
  favorite: boolean;
  toggleFavorite: () => void;
  adding: boolean;
  preview: boolean;
  imageRef: RefObject<HTMLDivElement | null>;
}

const ProductContext = createContext<Selection | null>(null);

function mediaFor(product: ProductData, color: number, filter: boolean) {
  const media = new Map<string, {src: string; type: string; alt?: string}>();
  for (const variant of product.reacentlyAddedDetails) {
    if (filter && variant.itemColor !== color) continue;
    for (const src of variant.productPic ?? []) {
      if (src) media.set(src, {src, type: 'image'});
    }
    for (const image of variant.imageWithAlts ?? []) {
      const src = image.productPic;
      if (src) media.set(src, {src, type: 'image', alt: image.picAltText || product.itemName});
    }
    for (const src of variant.productVedio ?? []) {
      if (src) media.set(src, {src, type: 'video'});
    }
  }
  if (!media.size || !filter) {
    const src = product.mainPic;
    if (src && !media.has(src)) media.set(src, {src, type: 'image', alt: product.mainPicAltText});
  }
  return Array.from(media.values());
}

function ProductBlock({ section }: {section: Section}) {
  const state = useContext(ProductContext)!;
  const {product: p, arabic, stock, price, color, size, quantity, preview} = state;
  const stepper = <QuantityStepper stock={stock} value={stock ? quantity : 0} onChange={state.setQuantity}/>;
  const {type, settings: s} = section;
  switch (type) {
    case 'gallery':
      return <div ref={state.imageRef}>
        <ProductGallery key={s.layout + (s.filterByColor ? color : '')} name={p.itemName}
          items={mediaFor(p, color, s.filterByColor)} settings={s}/>
      </div>;
    case 'identity':
      return <header>
        <div className="flex justify-between gap-3 text-sm opacity-70">
          {s.showCategory && <span>{p.categoryName}</span>}
          {s.showSku && <span dir="auto">{p.itemCode}</span>}
        </div>
        <h1 className="text-3xl font-bold mt-2">{p.itemName}</h1>
      </header>;
    case 'rating':
      return p.productRate > 0 ? <div className="flex items-center gap-2">
        <Star size={18} fill="currentColor" className="text-amber-500"/> {p.productRate}
        {s.showCount && <span>({p.itemPayedCount} {arabic ? 'عملية شراء' : 'purchases'})</span>}
      </div> : null;
    case 'price': {
      const discount = calculateDiscountPercentage(p.originalPrice, price);
      return <div className="flex gap-3 items-baseline flex-wrap" aria-live="polite">
        <strong className="text-3xl">{formatPrice(price)}</strong>
        {discount > 0 && s.showOriginalPrice && <del>{formatPrice(p.originalPrice)}</del>}
        {discount > 0 && s.showDiscount && <span dir="ltr" className="text-red-600">−{discount}%</span>}
      </div>;
    }
    case 'variants':
      return <VariantSelector arabic={arabic} settings={s} color={color} selectedSize={size}
        onColorChange={(value: number) => state.selectColor(Number(value))}
        setSelectedSize={(value: number) => state.selectSize(Number(value))}
        product={{
          colors: state.colors.map(c => ({...c, hex: /^[0-9a-f]{6}$/i.test(c.hex) ? '#' + c.hex : c.hex, image: c.images?.[0],
            unavailable: !p.reacentlyAddedDetails.some(v => v.itemColor === c.id && v.quantity > 0)})),
          sizes: state.sizes.map(option => ({...option, unavailable: state.stockFor(option.id) <= 0})),
          sizeCharts: p.sizeChartPic && p.sizeChartPic !== '0' ? [p.sizeChartPic] : [],
          media: [{type: 'image', src: p.mainPic}],
        }}/>;
    case 'stock':
      return <Availability arabic={arabic} settings={s} stock={stock}/>;
    case 'quantity':
      return <div className="flex items-center gap-3">{arabic ? 'الكمية' : 'Quantity'}{stepper}</div>;
    case 'purchase': {
      const parts = purchaseParts(s.layout);
      const label = !s.buttonLabel.trim() || s.buttonLabel === 'Add to cart'
        ? (arabic ? 'أضف إلى السلة' : 'Add to cart') : s.buttonLabel;
      return <div className={styles.actions} data-sticky={s.stickyOnMobile}>
        {parts.quantity && stepper}
        <button data-gs-action="" className={styles.cart} disabled={stock <= 0 || state.adding || preview} onClick={state.add}>
          <ShoppingCart size={19}/>{stock ? label : arabic ? 'نفد المخزون' : 'Sold out'}
        </button>
        {parts.favorite && s.showFavorite && <button aria-label={arabic ? 'المفضلة' : 'Favorite'}
          aria-pressed={state.favorite} disabled={preview} onClick={state.toggleFavorite}>
          <Heart fill={state.favorite ? 'currentColor' : 'none'}/>
        </button>}
      </div>;
    }
    case 'description': {
      if (!p.itemDesc || p.itemDesc === '0') return null;
      const title = s.title === 'Product details' && arabic ? 'تفاصيل المنتج' : s.title || 'Product details';
      const text = <p className="mt-2 whitespace-pre-line" dir="auto">{p.itemDesc}</p>;
      return s.layout === 'accordion' ? <details><summary>{title}</summary>{text}</details>
        : <section><h2 className="font-bold">{title}</h2>{text}</section>;
    }
  }
}

const query = '(max-width: 767px)';
function subscribe(update: () => void) {
  const device = window.matchMedia(query);
  device.addEventListener('change', update);
  return () => device.removeEventListener('change', update);
}

export default function ProductPageRenderer({design, state}: {design: ProductDesign; state: Selection}) {
  const mobile = useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false);
  const {appearance, palette} = useStoreTheme();
  const page = design.settings;
  const theme = appearance.usePaletteEverywhere ? palette : {
    background: page.background, text: page.textColor, primary: page.accentColor,
  };
  const visible = design.sections.filter(s => s.visible);
  const purchase = visible.find(s => s.type === 'purchase');
  const inline = purchase?.type === 'purchase' && purchaseParts(purchase.settings.layout).quantity;
  const sections = visible.filter(s => !(inline && s.type === 'quantity'));
  const gallery = sections.find(s => s.type === 'gallery');
  const media = gallery?.type === 'gallery' ? {...gallery, settings: galleryForDevice(gallery.settings, mobile)} : null;
  const options = media?.settings;
  const position = options?.position === 'auto' ? page.layout : options?.position;
  const top = position === 'top' || options?.layout === 'full-width';
  const columns = media && !mobile && !top && position !== 'stacked' && sections.length > 1;
  const right = position === 'right' || position === 'gallery-right';
  const info = sections.filter(s => s !== gallery);
  const render = (section: Section) => <ProductBlock key={section.id} section={section}/>;
  const style = {
    '--store-bg': theme.background, '--store-text': theme.text, '--store-accent': theme.primary,
    '--cart-label': contrastText(theme.primary),
    '--space': page.spacing === 'compact' ? '12px' : '24px',
    '--width': page.width === 'wide' ? '1500px' : '1200px',
  } as CSSProperties;
  return <ProductContext.Provider value={state}>
    <div style={style} className={styles.page} dir={state.arabic ? 'rtl' : 'ltr'}>
      {state.preview && <p role="status" className="bg-amber-100 text-black text-center p-2">
        {state.arabic ? 'معاينة فقط · الشراء غير متاح' : 'Preview only · checkout disabled'}
      </p>}
      {columns ? <div className={styles.columns} style={{flexDirection: right ? 'row-reverse' : 'row'}}>
        <div dir={state.arabic ? 'rtl' : 'ltr'} style={{flex: options.sideWidth}} data-fixed={options.sticky === 'gallery'}>{render(media)}</div>
        <div dir={state.arabic ? 'rtl' : 'ltr'} className={styles.stack} style={{flex: 100-options.sideWidth}}
          data-fixed={options.sticky === 'information'}>{info.map(render)}</div>
      </div> : <div className={styles.stack}>
        {top && media ? [media, ...info].map(render) : sections.map(s => render(s === gallery && media ? media : s))}
      </div>}
    </div>
  </ProductContext.Provider>;
}

'use client';
import { useState, useRef, useEffect } from 'react';
import { Heart, ChevronLeft, ChevronRight, Star, X, Image as Picture, Play } from 'lucide-react';
import { VariantSelector, styles as variants } from './VariantSelector';
import { QuantityStepper } from './QuantityStepper';
import { areas, defaults, behavior } from './cardModel';
import AvailabilityPreview from './AvailabilityPreview';
import { availabilityControls, availabilityLayouts } from './availabilityModel';
import useCardInventory, { fetchCardInventory } from './useCardInventory';
import { useStoreSettings } from './StoreSettingsContext';
import css from './Card.module.css';

const money = n => 'EGP ' + Number(n).toLocaleString('en-US',{maximumFractionDigits:2});
const ratios = {'1:1':'1','3:4':'3/4','2:3':'2/3','4:3':'4/3',original:'auto'};
function Photo({src,alt,priority=false}) {
  const [failed,setFailed] = useState('');
  return src && failed!==src ? <img loading={priority?"eager":"lazy"} src={src} alt={alt} onError={()=>setFailed(src)}/> : <Picture size={36}/>;
}
function Choices({options,selected,change,settings,name,image,disabled}) {
  return <fieldset disabled={disabled} className={variants.variants}>
    <VariantSelector name={name} options={options} maxVisible={settings.maxVisible || 5} selected={selected}
      selection={settings.selection} showName={settings.showName} layout={settings.layout} unavailable={settings.unavailable} image={image}
      onChange={id=>change(options.find(o=>String(o.id)===String(id))?.id)}/>
  </fieldset>;
}

export default function Card({template, product:p, apiBase='', listingLayout, mobile=false, locale='en', actions, priority=false}) {
  const { variants: globalVariants } = useStoreSettings();
  const ar = locale==='ar';
  const tx = (en,arabic)=>ar?arabic:en;
  const theme = {...defaults,...template.settings,...(mobile?template.mobile:{})};
  const mode = {...behavior,...template.behavior};
  const visible = template.blocks.filter(b=>b.visible && b.settings.device!==(mobile?'desktop':'mobile'));
  const image = visible.find(b=>b.type==='product_image')?.settings;
  const root=useRef(null);
  const needsStock=visible.some(b=>['stock','quantity'].includes(b.type));
  const colorBlockSettings = visible.find(b=>b.type==='color_selector')?.settings;
  const initialColors=Array.isArray(p.colors)?p.colors.filter(Boolean):[];
  // Homepage feeds can omit variants even when the template displays swatches.
  const needsColors=Boolean(colorBlockSettings) && initialColors.length===0;
  const {details:viewportDetails,loading}=useCardInventory(root,needsStock || needsColors ? apiBase : null,p.itemCode);
  const [lazyDetails,setLazyDetails]=useState(null);
  const [loadingOptions,setLoadingOptions]=useState(false);
  const details=lazyDetails ?? viewportDetails;
  const colors = (details?.colors ?? initialColors).map(c=>({
    ...(details && initialColors.find(o=>(o.itemColor ?? o.id)===c.itemColor)),
    ...c,id:c.itemColor ?? c.id,name:c.colorName || c.name, image:c.images?.[0] || c.image,
    hex: String(c.colorHex || c.hex || '').replace(/^#?([0-9a-f]{6})$/i,'#$1'),
    unavailable:c.quantity===0 || c.unavailable,
  }));
  const [colorId,setColor] = useState();
  const color = colors.find(c=>c.id===colorId) || colors.find(c=>!c.unavailable) || colors[0];
  const sizes = (color?.sizesCode || color?.sizes || p.sizes || []).map(s=>({...s,unavailable:s.unavailable || s.quantity===0}));
  const [sizeId,setSize] = useState();
  const size = sizes.find(s=>s.id===sizeId);
  const [qty,setQty] = useState(null);
  const [frame,setFrame] = useState(0);
  const [hover,setHover] = useState(false);
  const [favorite,setFavorite] = useState(false);
  const [message,setMessage] = useState('');
  const [popup,setPopup] = useState('');
  const [inline,setInline] = useState(false);
  const [pendingBuy,setPendingBuy]=useState(false);
  const dialog=useRef(null);
  const start=useRef(0);
  const mediaRef=useRef(null);
  useEffect(()=>{ if(popup && !dialog.current?.open) dialog.current?.showModal(); },[popup]);
  useEffect(()=>{if(message){const id=setTimeout(()=>setMessage(''),3000);return ()=>clearTimeout(id)}},[message]);
  const title=(ar?p.itemNameA:p.itemNameE)||p.itemName||p.title;
  const raw=color?.images?.length ? color.images : p.twoImages?.length ? p.twoImages : [color?.image || p.mainPic || p.image];
  const images=raw.filter(Boolean);
  const index=frame < images.length ? frame : 0;
  const next=delta=>setFrame((index+delta+images.length)%images.length);
  const current=images[hover && !mobile && (image?.layout==='hover_image'||mode.hover==='second_image') && images.length>1 ? 1 : index];
  const price=Number(size?.price ?? color?.price ?? (p.dealPrice>0?p.dealPrice:p.price) ?? NaN);
  const original=Number(p.originalPrice || p.price);
  const saving=original>price ? original-price : 0;
  const total=details?.quantity ?? p.quantity;
  const rawStock=size?.quantity ?? (colorId!=null ? color?.quantity : undefined) ?? total ?? color?.quantity;
  const stock=rawStock!=null && String(rawStock).trim() && Number.isFinite(Number(rawStock))
    ? Math.max(0,Number(rawStock)) : undefined;
  const quantity=Math.max(1,Math.min(qty ?? mode.quantity,stock??99));
  const checking=loading && !details && (needsColors || stock==null || stock===0);
  const sold=!checking && stock===0;
  const unavailable=checking || sold || (colors.length>0 && colors.every(c=>c.unavailable)) || (sizes.length>0 && sizes.every(s=>s.unavailable));
  const needsSize=sizes.length>0 && (!size || size.unavailable);
  const view=()=>actions ? actions.view() : setMessage('Preview · '+title);
  const addLabel=tx('Add to cart','أضف إلى السلة');
  const soldLabel=tx('Sold out','نفد المخزون');
  const selectColor=id=>{setColor(id);setFrame(0);setSize(undefined);setQty(null)};
  const selectSize=id=>{setSize(id);setQty(null)};
  const stepper=<QuantityStepper value={sold?0:quantity} stock={stock??99} onChange={setQty}/>;
  const showPurchaseColor = !colorBlockSettings && colors.length > 0;
  const sizeBlockSettings = visible.find(b=>b.type==='size_selector')?.settings;
  const options=<>
    {showPurchaseColor && <Choices name={tx('Color','اللون')} settings={{layout:globalVariants.cardColor ? globalVariants.colorLayout : 'circles'}} options={colors} selected={color?.id} change={selectColor}/>}
    <Choices name={tx('Size','المقاس')} settings={{...sizeBlockSettings, layout:globalVariants.cardSize ? globalVariants.sizeLayout : (sizeBlockSettings?.layout || 'buttons')}} options={sizes} selected={sizeId} change={selectSize}/>
  </>;
  async function purchase(buy=false,confirm=false) {
    if(unavailable || loadingOptions || actions?.busy) return;
    if((!confirm && mode.add==='select_options') || (mode.selection!=='full_selection' && (sizes.length||colors.length))) return view();
    if(!confirm) setPendingBuy(buy);
    if(!confirm && mode.add==='quick_add_popup') return setPopup('add');
    if(!confirm && !colors.length && !details && apiBase && p.itemCode) {
      setLoadingOptions(true);
      try {
        const fetched = await fetchCardInventory(apiBase, p.itemCode);
        if (fetched?.colors?.length) {
          setLazyDetails(fetched);
          const firstAvailable = fetched.colors.find(c => c.quantity !== 0) || fetched.colors[0];
          const fetchedSizes = firstAvailable?.sizesCode || [];
          const hasSizes = fetchedSizes.length > 0;
          if (hasSizes || !colorBlockSettings) {
            if (mode.add === 'inline_quick_add' && !buy) setInline(true);
            else setPopup('add');
            return;
          }
          if (firstAvailable && actions) {
            const singleSize = fetchedSizes[0];
            const ok = await actions.add({
              color: firstAvailable.itemColor,
              colorName: firstAvailable.colorName,
              size: singleSize?.id,
              sizeName: singleSize?.name,
              productPic: firstAvailable.images?.[0] || p.mainPic,
              quantity,
              price: Number(singleSize?.price ?? firstAvailable.price ?? price),
              element: mediaRef.current,
              buy,
              after: mode.after,
            });
            if (ok) { setInline(false); setPopup(mode.after === 'confirmation' && !buy ? 'confirmed' : ''); setQty(null); }
            return;
          }
        }
      } catch {
        return view();
      } finally {
        setLoadingOptions(false);
      }
    }
    if(confirm && needsSize) return setMessage(tx('Choose a size','اختاري المقاس'));
    if(!confirm && (needsSize || (showPurchaseColor && !inline))){
      if(mode.add==='inline_quick_add' && !buy) return setInline(true);
      return setPopup('add');
    }
    if(!actions) {
      if (mode.after==='confirmation') setPopup('confirmed');
      else setMessage('Preview · '+(buy?'Checkout':mode.after==='cart_page'?'Cart':addLabel)+' × '+quantity);
      return;
    }
    const ok=await actions.add({color:color?.id,colorName:color?.name,size:sizeId,sizeName:size?.name,productPic:color?.image||p.mainPic,quantity,price,element:mediaRef.current,buy,after:mode.after});
    if(ok){setInline(false);setPopup(mode.after==='confirmation' && !buy?'confirmed':'');setQty(null)}
  }
  const button=(label,click,disabled=false)=><button type="button" data-gs-action="" className={css.primary} onClick={click} disabled={disabled}>{label}</button>;
  const addButton=sold && mode.unavailable==='notify_me' && !actions ? button('Notify me',()=>setMessage('Preview · Notify me')) : button(checking||loadingOptions?tx('Checking stock…','جاري التحقق من المخزون…'):sold?soldLabel:addLabel,()=>purchase(),unavailable||loadingOptions||actions?.busy);
  const nav=images.length>1 && <div className={css.nav}>
    <button type="button" aria-label="Previous" onClick={()=>next(-1)}><ChevronLeft size={16}/></button>
    <button type="button" aria-label="Next" onClick={()=>next(1)}><ChevronRight size={16}/></button>
  </div>;
  const gallery=image && <div ref={mediaRef} className={css.photo} data-media={image.layout} data-ratio={image.ratio} style={{aspectRatio:ratios[image.ratio], '--fit':image.fit}}
    onMouseEnter={()=>setHover(true)} onMouseLeave={()=>setHover(false)}
    onTouchStart={e=>{start.current=e.touches[0].clientX}} onTouchEnd={e=>{
      const delta=start.current-e.changedTouches[0].clientX;
      if(images.length>1 && Math.abs(delta)>40) next(delta>0?1:-1);
    }}>
    {image.layout==='video' && p.video ? <video controls preload="none" src={p.video}/> :
      <button type="button" aria-label={title} onClick={view}><Photo src={current} alt={title} priority={priority}/></button>}
    {image.layout==='slider' && !visible.some(b=>b.type==='navigation') && nav}
    {image.layout==='thumbnails' && <div className={css.thumbs}>{images.slice(0,5).map((src,i)=>
      <button type="button" key={i} aria-pressed={index===i} onClick={()=>setFrame(i)}><Photo src={src} alt={title+' '+(i+1)}/></button>)}</div>}
  </div>;
  const cart = visible.find(b=>b.type==='add_to_cart' && !(sold && mode.unavailable==='hide'));
  const beside = type => cart && visible.find(b=>b.type===type && b.settings.besideCart);
  const counter = beside('quantity');
  const favoriteButton = beside('wishlist');
  function render(block){
    const {type,settings:s}=block;
    switch(type){
      case 'video':return p.video && <Play/>;
      case 'product_name':return <button type="button" className={css.name} style={{WebkitLineClamp:s.maxLines||'unset'}} onClick={view}>{title}</button>;
      case 'sku':return p.itemCode;
      case 'brand':return p.brandName;
      case 'category':return p.categoryName;
      case 'description':return p.itemDesc;
      case 'rating':return p.productRate>0 && <span>★ {p.productRate}</span>;
      case 'price':return Number.isFinite(price) && <span dir="ltr">{money(price)} {saving>0 && <del>{money(original)}</del>}</span>;
      case 'discount':return saving>0 && <span dir="ltr" className={css.badge}
        style={{backgroundColor:s.badgeColor || '#b82c2c',color:s.badgeText || '#ffffff',fontWeight:700,fontSize:'0.85em',borderRadius:4}}>−{s.layout==='amount'?money(saving):Math.round(100*saving/original)+'%'}</span>;
      case 'savings':return saving>0 && tx('Save ','وفر ')+money(saving);
      case 'installments':return p.installmentsText;
      case 'color_selector':return <Choices options={colors} selected={color?.id} settings={globalVariants.cardColor ? {...s, layout:globalVariants.colorLayout} : s} name={tx('Color','اللون')} change={selectColor} disabled={mode.selection==='display_only'}/>;
      case 'size_selector':return <Choices options={sizes} selected={sizeId} settings={globalVariants.cardSize ? {...s, layout:globalVariants.sizeLayout} : s} image={current} name={tx('Size','المقاس')} change={selectSize} disabled={mode.selection==='display_only'}/>;
      case 'variant':return p.variantLabel;
      case 'wishlist':return <button type="button" className={css.heart} aria-label={tx('Wishlist','المفضلة')} aria-pressed={actions?.favorite??favorite}
        onClick={()=>actions?actions.toggle():setFavorite(!favorite)}><Heart size={18} fill={(actions?.favorite??favorite)?'currentColor':'none'}/></button>;
      case 'add_to_cart':
        if(sold && mode.unavailable==='hide') return null;
        return <>{block===cart && inline && options}
          {block===cart && (counter || favoriteButton) ? <div className={css.cartRow}>
            {counter && render(counter)}
            {addButton}
            {favoriteButton && render(favoriteButton)}
          </div> : addButton}</>;
      case 'buy_now':return button(tx('Buy now','اشتر الآن'),()=>purchase(true),unavailable||actions?.busy);
      case 'quick_view':return button(tx('Quick view','نظرة سريعة'),()=>{setPendingBuy(false);setPopup('quick')});
      case 'view_product':return button(tx('View product','عرض المنتج'),view);
      case 'compare':case 'notify':return !actions && button(type==='compare'?'Compare':'Notify me',()=>setMessage('Preview only'));
      case 'quantity':return stepper;
      case 'labels':return (sold || s.text || p.label) && <span className={css.badge}>{sold?soldLabel:s.text||p.label||''}</span>;
      case 'stock': {
        if (checking) return <small>{tx('Checking stock…','جاري التحقق من المخزون…')}</small>;
        if (stock == null) return actions ? null : <small>{'Stock unavailable for this product.'}</small>;
        const settings={...availabilityControls,...s,layout:Object.hasOwn(availabilityLayouts,s.layout)?s.layout:'badge'};
        if (s.lowOnly && stock>settings.lowStockThreshold) return actions ? null : <small>Hidden · {stock} in stock, above the limit of {settings.lowStockThreshold}.</small>;
        return <AvailabilityPreview settings={settings} stock={stock} arabic={ar}/>;
      }
      case 'delivery':return p.deliveryText||s.text;
      case 'icon':return <Star size={s.fontSize}/>;
      case 'text':return s.text;
      case 'divider':return <hr/>;
    }
  }
  const area=name=>visible.filter(b=>b.area===name && b!==counter && b!==favoriteButton).map(b=>{
    const s=b.settings;
    if(b.type==='product_image') return <div key={b.id} data-card-block={b.id}>{gallery}</div>;
    if(b.type==='navigation') return <div key={b.id}>{nav}</div>;
    const content=render(b);
    if(!content && content!==0)return null;
    return <div key={b.id} className={css.block} data-card-block={b.id} data-position={name==='media'?s.position:undefined}
      style={{fontSize:s.fontSize,padding:s.padding,fontWeight:s.bold?700:undefined,color:s.color||undefined}}>{content}</div>;
  });
  return <article ref={root} className={css.card} data-card-template={template.id} data-layout={listingLayout==='list'?'horizontal':theme.direction} data-hover={theme.hover||mode.hover}
    style={{'--store-accent':theme.inherit?'var(--site-primary,var(--accent,#62418a))':theme.accent,
      '--store-text':theme.inherit?'var(--site-text,#222)':theme.color,
      background:theme.inherit?'var(--site-bg,#fff)':theme.background,color:'var(--store-text)',
      borderRadius:theme.borderRadius,border:theme.border?'1px solid #8883':undefined,
      height:theme.equalHeight?'100%':undefined,boxShadow:{small:'0 2px 6px #0001',medium:'0 6px 18px #0002',large:'0 12px 32px #0002'}[theme.shadow],
      '--gap':theme.gap+'px','--pad':theme.padding+'px',textAlign:theme.align}}>
    {areas.map(a=><div className={css.area} key={a} data-area={a}>{area(a)}</div>)}
    {!popup && message && <small role="status">{message}</small>}
    {popup && <dialog ref={dialog} className={css.popup} data-mode={mobile?mode.mobileView:mode.quickView}
      onClose={()=>setPopup('')} aria-label={title}>
      <button type="button" aria-label="Close" onClick={()=>setPopup('')}><X/></button>
      {popup==='confirmed'?tx('Added to cart','تمت الإضافة للسلة'):<>
        <Photo src={current} alt={title}/><strong>{title}</strong>{Number.isFinite(price)&&money(price)}
        {options}{stepper}{button(addLabel,()=>purchase(pendingBuy,true),unavailable||actions?.busy)}
        {message && <small role="status">{message}</small>}
      </>}
    </dialog>}
  </article>;
}

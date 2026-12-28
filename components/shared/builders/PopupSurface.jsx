'use client';
import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Gift,
  Image as ImageIcon,
  Info,
  LoaderCircle,
  X,
} from 'lucide-react';
import { safeUrl } from './customPageModel.mjs';
import { PopupBlockItem } from './PopupBlocks';
import css from './PopupSurface.module.css';

export default function PopupSurface({
  popup,
  locale = 'en',
  mode = 'light',
  device = 'desktop',
  state = 'Ready',
  catalog = [],
  preview = false,
  storeName = 'STUDIO',
  onClose = undefined,
  onAction = undefined,
}) {
  const [prize, setPrize] = useState('');
  const [internalState, setInternalState] = useState('');
  if (!popup) return null;

  const ar = locale === 'ar';
  const activeState = internalState || state || 'Ready';
  const isMobile = device === 'mobile';
  const effectiveLayout = isMobile ? (popup.mobileLayout || popup.layout) : popup.layout;
  const isBar = effectiveLayout === 'Top Bar' || effectiveLayout === 'Bottom Bar';
  const isTeaser = effectiveLayout === 'Floating Teaser' || activeState === 'Minimized';
  const hasImage =
    ['Image Top', 'Image Left', 'Image Right', 'Image Middle', 'Background Image', 'Image Only'].includes(popup.internalLayout) && !isBar && !isTeaser;

  const blockList = popup.blocks || [];
  const headingBlock = blockList.find((b) => b.type === 'heading' && b.visible);
  const richTextBlock = blockList.find((b) => b.type === 'rich_text' && b.visible);
  const badgeBlock = blockList.find((b) => b.type === 'badge' && b.visible);
  const buttonBlock = blockList.find((b) => b.type === 'button' && b.visible);
  const effectiveTitle = (ar && popup.titleAr) ? popup.titleAr : (popup.title || headingBlock?.title || '');
  const effectiveSubtitle = (ar && popup.subtitleAr) ? popup.subtitleAr : (popup.subtitle || richTextBlock?.text || '');
  const effectiveBadge = (ar && popup.badgeAr) ? popup.badgeAr : (popup.badge || badgeBlock?.title || '');
  const effectiveCta = (ar && popup.ctaTextAr) ? popup.ctaTextAr : (popup.ctaText || buttonBlock?.title || 'Shop Now');
  const effectiveTeaser = (ar && popup.teaserTextAr) ? popup.teaserTextAr : (popup.teaserText || effectiveCta);
  const showOverlayBar = popup.showImageOverlay !== false;
  const firstHeadingIdx = blockList.findIndex((b) => b.type === 'heading' && b.visible);
  const isImageMiddle = popup.internalLayout === 'Image Middle' && !isBar && !isTeaser && activeState === 'Ready';
  const topBlocks = isImageMiddle && firstHeadingIdx >= 0 ? blockList.slice(0, firstHeadingIdx + 1) : [];
  const bottomBlocks = isImageMiddle && firstHeadingIdx >= 0 ? blockList.slice(firstHeadingIdx + 1) : blockList;

  const imgSrc = safeUrl(popup.imageUrl);
  const bgStyle = {};
  if (!popup.inherit) {
    bgStyle['--pp-accent'] = popup.accent || '#60378c';
    bgStyle['--pp-text'] = popup.textColor || '#261e31';
  }
  if (popup.bgType === 'Gradient') bgStyle.background = popup.bgGradient;
  else if (popup.bgType === 'Transparent') bgStyle.background = 'rgba(255,255,255,0.82)';
  else if (popup.bgType === 'Image' && safeUrl(popup.bgImage)) {
    bgStyle.backgroundImage = `url(${safeUrl(popup.bgImage)})`;
    bgStyle.backgroundSize = 'cover';
    bgStyle.backgroundPosition = 'center';
  } else if (popup.bgColor && !popup.inherit) {
    bgStyle.background = popup.bgColor;
  }
  if (popup.borderStyle && popup.borderStyle !== 'None') {
    bgStyle.border = `1px ${popup.borderStyle.toLowerCase()} ${popup.borderColor || '#e4dfec'}`;
  }
  if (typeof popup.radius === 'number' && !isBar) bgStyle.borderRadius = `${popup.radius}px`;
  if (popup.shadow === 'None') bgStyle.boxShadow = 'none';
  if (popup.shadow === 'Soft') bgStyle.boxShadow = '0 8px 24px rgba(24, 16, 40, 0.12)';
  if (popup.shadow === 'Medium') bgStyle.boxShadow = '0 14px 36px rgba(24, 16, 40, 0.18)';
  if (popup.shadow === 'Elevated') bgStyle.boxShadow = '0 24px 56px rgba(24, 16, 40, 0.28)';

  const overlayStyle = {};
  if (popup.overlayMode === 'Dark overlay') {
    overlayStyle.background = `rgba(22, 15, 34, ${Math.max(0.1, Math.min(0.8, (popup.overlayOpacity ?? 45) / 100))})`;
  } else if (popup.overlayMode === 'Blurred background') {
    overlayStyle.background = `rgba(22, 15, 34, ${Math.max(0.1, Math.min(0.6, (popup.overlayOpacity ?? 35) / 100))})`;
    overlayStyle.backdropFilter = `blur(${popup.overlayBlur ?? 4}px)`;
  }

  const handleClose = () => {
    setInternalState('');
    if (preview) {
      if (popup.dismissAction === 'Minimize to Teaser') setInternalState('Minimized');
      return;
    }
    onClose?.();
  };

  const handleAction = (kind) => {
    if (preview) {
      if (kind === 'submit' || kind === 'save') setInternalState('Success');
      return;
    }
    onAction?.(kind);
    if (popup.closeMethods?.closeAfterAction) onClose?.();
  };

  const closeBtn = (
    <button
      type="button"
      className={css.closeBtn}
      aria-label={ar ? 'إغلاق' : 'Close popup'}
      onClick={handleClose}
      data-style={popup.closeStyle || 'Icon'}
    >
      {popup.closeStyle !== 'Text' && <X size={15} aria-hidden="true" />}
      {popup.closeStyle !== 'Icon' && <span>{ar ? 'إغلاق' : 'Close'}</span>}
    </button>
  );

  const renderStateBody = () => {
    if (activeState === 'Loading') {
      return (
        <div className={css.stateBox}>
          <LoaderCircle size={28} className={css.spin} aria-hidden="true" />
          <p>{ar ? 'جارٍ تحميل العرض...' : 'Loading offer…'}</p>
        </div>
      );
    }
    if (activeState === 'Processing') {
      return (
        <div className={css.stateBox}>
          <LoaderCircle size={28} className={css.spin} aria-hidden="true" />
          <strong>{ar ? 'جارٍ معالجة طلبك...' : 'Processing your request…'}</strong>
          <small>{ar ? 'يرجى الانتظار لحظة.' : 'Please wait a moment.'}</small>
        </div>
      );
    }
    if (activeState === 'Empty / Unavailable') {
      return (
        <div className={css.stateBox}>
          <Info size={28} aria-hidden="true" />
          <strong>{ar ? 'لا يوجد عرض متاح حاليًا' : 'No offer available'}</strong>
          <small>{ar ? 'تابعنا لاحقًا لعروض جديدة.' : 'Check back later for new offers.'}</small>
          <button type="button" className={css.btnPrimary} onClick={handleClose}>{ar ? 'متابعة التسوق' : 'Continue'}</button>
        </div>
      );
    }
    if (activeState === 'Validation Error') {
      return (
        <div className={css.stateBox} data-tone="error">
          <AlertTriangle size={28} aria-hidden="true" />
          <strong>{ar ? 'يرجى التحقق من البريد الإلكتروني' : 'Please check your email'}</strong>
          <small>{ar ? 'أدخل بريدًا إلكترونيًا صحيحًا.' : 'Enter a valid email address.'}</small>
          <button type="button" className={css.btnPrimary} onClick={() => setInternalState('')}>{ar ? 'حاول مجددًا' : 'Try Again'}</button>
        </div>
      );
    }
    if (activeState === 'Error') {
      return (
        <div className={css.stateBox} data-tone="error">
          <AlertTriangle size={28} aria-hidden="true" />
          <strong>{ar ? 'حدث خطأ ما' : 'Something went wrong'}</strong>
          <small>{ar ? 'يرجى المحاولة لاحقًا.' : 'Please try again later.'}</small>
          <button type="button" className={css.btnPrimary} onClick={() => setInternalState('')}>{ar ? 'إعادة المحاولة' : 'Try Again'}</button>
        </div>
      );
    }
    if (activeState === 'Expired') {
      return (
        <div className={css.stateBox}>
          <Info size={28} aria-hidden="true" />
          <strong>{ar ? 'انتهت صلاحية هذا العرض' : 'This offer has ended'}</strong>
          <small>{ar ? 'اكتشف أحدث التشكيلات.' : 'Explore the latest collection.'}</small>
          <button type="button" className={css.btnPrimary} onClick={handleClose}>{ar ? 'استمرار' : 'Continue'}</button>
        </div>
      );
    }
    if (activeState === 'Success') {
      return (
        <div className={css.stateBox} data-tone="success">
          <CheckCircle2 size={34} aria-hidden="true" />
          <strong>{ar ? 'شكرًا لك!' : 'Thank you!'}</strong>
          <small>{ar ? 'تم استلام طلبك بنجاح.' : 'Your request has been received.'}</small>
          <button type="button" className={css.btnPrimary} onClick={() => { setInternalState(''); onClose?.(); }}>{ar ? 'متابعة' : 'Continue'}</button>
        </div>
      );
    }
    if (activeState === 'Prize Result' || prize) {
      return (
        <div className={css.stateBox} data-tone="success">
          <Gift size={32} aria-hidden="true" />
          <strong>{ar ? 'مبروك!' : 'Congratulations!'}</strong>
          <small>{prize || (ar ? 'مكافأتك: خصم 10%' : 'Your reward: 10% OFF')}</small>
          <button type="button" className={css.btnPrimary} onClick={() => { setPrize(''); setInternalState(''); }}>{ar ? 'استمرار' : 'Continue'}</button>
        </div>
      );
    }
    return null;
  };

  const stateBody = renderStateBody();

  const mediaPane = hasImage && (
    <div className={css.mediaPane} data-internal={popup.internalLayout}>
      {imgSrc ? <img src={imgSrc} alt={popup.title || 'Popup visual'} /> : (
        <div className={css.mediaPh}>
          <ImageIcon size={34} aria-hidden="true" />
          <span>{ar ? 'صورة الحملة' : 'Campaign visual'}</span>
        </div>
      )}
    </div>
  );

  const backdropStyle = {
    ...(isBar || isTeaser ? {} : overlayStyle),
    padding: isBar || effectiveLayout === 'Full Screen' || effectiveLayout === 'Side Drawer' || effectiveLayout === 'Bottom Sheet'
      ? 0
      : `${Math.max(0, Math.min(80, popup.offset ?? 20))}px`,
  };

  const renderBlockList = (list) =>
    list.map((block) => {
      let localized = block;
      if (ar) {
        if (block.type === 'heading' && popup.titleAr) localized = { ...block, title: popup.titleAr };
        else if (block.type === 'rich_text' && popup.subtitleAr) localized = { ...block, text: popup.subtitleAr };
        else if (block.type === 'badge' && popup.badgeAr) localized = { ...block, title: popup.badgeAr };
        else if (block.type === 'button' && popup.ctaTextAr) localized = { ...block, title: popup.ctaTextAr };
      }
      return (
        <PopupBlockItem
          key={block.id}
          block={localized}
          popup={popup}
          ar={ar}
          preview={preview}
          catalog={catalog}
          onClose={handleClose}
          onAction={handleAction}
          onSpinPrize={(msg) => setPrize(msg)}
        />
      );
    });

  const alignItemsStyle = {
    padding: `${popup.padding ?? 24}px`,
    gap: `${popup.contentGap ?? 12}px`,
    textAlign: (popup.hAlign || 'Center').toLowerCase(),
    justifyItems: popup.hAlign === 'Left' ? 'start' : popup.hAlign === 'Right' ? 'end' : 'center',
    alignContent: popup.vAlign === 'Top' ? 'start' : popup.vAlign === 'Bottom' ? 'end' : 'center',
  };

  const blocksBody = (
    <div className={css.contentPane} style={alignItemsStyle}>
      {stateBody || (isImageMiddle ? (
        <>
          {renderBlockList(topBlocks)}
          {mediaPane}
          {renderBlockList(bottomBlocks)}
        </>
      ) : (
        renderBlockList(blockList)
      ))}
    </div>
  );

  const popupCard = isTeaser ? (
    <button
      type="button"
      className={css.teaserBtn}
      style={!popup.inherit ? { background: popup.accent || '#60378c' } : undefined}
      onClick={() => setInternalState('Ready')}
    >
      <Gift size={16} aria-hidden="true" />
      <span>{effectiveTeaser}</span>
    </button>
  ) : (
    <div
      key={preview ? `${popup.id}-${effectiveLayout}-${popup.animation}` : popup.id}
      className={css.dialog}
      role="dialog"
      aria-modal={effectiveLayout === 'Centered Modal' || effectiveLayout === 'Full Screen'}
      aria-label={effectiveTitle || popup.name}
      data-layout={effectiveLayout}
      data-internal={popup.internalLayout}
      data-anim={popup.reducedMotion ? 'None' : popup.animation}
      style={{
        ...bgStyle,
        '--pp-anim-dur': `${popup.animDuration ?? 280}ms`,
        '--pp-anim-delay': `${popup.animDelay ?? 0}ms`,
        maxWidth: isBar || effectiveLayout === 'Full Screen' ? '100%' : `${popup.width || 620}px`,
      }}
    >
      {closeBtn}
      {popup.internalLayout === 'Image Only' && !isBar && !stateBody ? (
        <div
          className={css.imageOnlyWrap}
          style={{ cursor: !showOverlayBar && popup.ctaLink ? 'pointer' : undefined }}
          onClick={!showOverlayBar && !preview && popup.ctaLink ? () => handleAction('cta') : undefined}
        >
          {imgSrc ? <img src={imgSrc} alt={effectiveTitle} /> : <div className={css.mediaPh}><ImageIcon size={38} aria-hidden="true" /></div>}
          {showOverlayBar && (
            <div
              className={css.imageOnlyBar}
              style={{
                background: popup.imageOverlayColor || '#60378c',
                color: popup.imageOverlayTextColor || '#ffffff',
                textAlign: (popup.hAlign || 'Left').toLowerCase(),
                alignItems: 'center',
              }}
            >
              <div style={{ display: 'grid', gap: 3, minWidth: 0, flex: 1 }}>
                {effectiveBadge && (
                  <small style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: '0.08em', opacity: 0.9, textTransform: 'uppercase' }}>
                    {effectiveBadge}
                  </small>
                )}
                {effectiveTitle && <strong style={{ fontSize: 16, lineHeight: 1.25 }}>{effectiveTitle}</strong>}
                {effectiveSubtitle && <span style={{ fontSize: 12.5, opacity: 0.9 }}>{effectiveSubtitle}</span>}
                {popup.couponCode && (
                  <code style={{ display: 'inline-block', width: 'fit-content', marginTop: 2, padding: '2px 8px', borderRadius: 6, border: '1px dashed currentColor', fontSize: 11.5, fontWeight: 700 }}>
                    {popup.couponCode}
                  </code>
                )}
              </div>
              {effectiveCta && (
                <button
                  type="button"
                  className={popup.buttonStyle === 'Outline' ? css.btnOutline : popup.buttonStyle === 'Text' ? css.btnText : css.btnPrimary}
                  style={{
                    borderColor: popup.imageOverlayTextColor || '#ffffff',
                    color: popup.imageOverlayTextColor || '#ffffff',
                    background: popup.buttonStyle === 'Solid' ? 'rgba(255,255,255,0.18)' : 'transparent',
                    flexShrink: 0,
                  }}
                  onClick={() => handleAction('cta')}
                >
                  {effectiveCta}
                </button>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className={css.innerGrid} data-internal={isBar ? 'Content Only' : popup.internalLayout} data-bar={isBar || undefined}>
          {!stateBody && (popup.internalLayout === 'Image Top' || popup.internalLayout === 'Image Left' || popup.internalLayout === 'Background Image') && mediaPane}
          {blocksBody}
          {!stateBody && popup.internalLayout === 'Image Right' && mediaPane}
        </div>
      )}
    </div>
  );

  // In dashboard preview, wrap inside a realistic miniature storefront canvas
  if (preview) {
    const items = (catalog.length ? catalog : [
      { itemCode: '1', itemName: ar ? 'قميص كتان' : 'Linen Casual Shirt', price: 750 },
      { itemCode: '2', itemName: ar ? 'فستان كتان' : 'Ivory Linen Dress', price: 1250 },
      { itemCode: '3', itemName: ar ? 'حقيبة جلد' : 'Leather Tote', price: 1450 },
      { itemCode: '4', itemName: ar ? 'حذاء رياضي' : 'Court Sneaker', price: 950 },
    ]).slice(0, 4);

    return (
      <div className={css.stage} dir={ar ? 'rtl' : 'ltr'} data-mode={mode} data-device={device}>
        <div className={css.mockStore} aria-hidden="true">
          <header className={css.mockHeader}>
            <strong>{storeName}</strong>
            <nav><span>{ar ? 'تسوق' : 'Shop'}</span><span>{ar ? 'المجموعات' : 'Collections'}</span><span>{ar ? 'وصل حديثًا' : 'New In'}</span></nav>
          </header>
          <div className={css.mockHero}>
            <div>
              <h3>{ar ? 'أساسيات كل يوم' : 'Everyday essentials'}</h3>
              <p>{ar ? 'اكتشف التشكيلة الجديدة' : 'Discover the collection'}</p>
              <span>{ar ? 'تسوق الآن' : 'Shop now'}</span>
            </div>
          </div>
          <div className={css.mockProducts}>
            {items.map((p) => (
              <div key={p.itemCode} className={css.mockProdCard}>
                <div className={css.mockProdImg}>
                  {p.mainPic ? <img src={p.mainPic} alt="" /> : <ImageIcon size={20} />}
                </div>
                <strong>{p.itemName}</strong>
                <small>EGP {Number(p.price || 0).toLocaleString()}</small>
              </div>
            ))}
          </div>
        </div>

        <div
          className={css.backdrop}
          data-layout={isTeaser ? 'Floating Teaser' : effectiveLayout}
          data-position={popup.position}
          style={backdropStyle}
        >
          {popupCard}
        </div>
      </div>
    );
  }

  // Live storefront overlay
  return (
    <div
      className={css.liveBackdrop}
      dir={ar ? 'rtl' : 'ltr'}
      data-mode={mode}
      data-layout={isTeaser ? 'Floating Teaser' : effectiveLayout}
      data-position={popup.position}
      style={backdropStyle}
      onClick={(e) => {
        if (e.target === e.currentTarget && popup.closeMethods?.clickOutside) handleClose();
      }}
    >
      {popupCard}
    </div>
  );
}

'use client';
import { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Image as ImageIcon,
  Mail,
  MapPin,
  Phone,
  Play,
  QrCode,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Tag,
  X,
} from 'lucide-react';
import { safeUrl } from './customPageModel.mjs';
import css from './PopupSurface.module.css';

export function PopupBlockItem({
  block,
  popup,
  ar = false,
  preview = false,
  catalog = [],
  onClose,
  onAction,
  onSpinPrize,
}) {
  const [copied, setCopied] = useState(false);
  const [consent, setConsent] = useState(false);
  const [spinning, setSpinning] = useState(false);
  const [spinDeg, setSpinDeg] = useState(0);
  const [prefs, setPrefs] = useState({ analytics: false, marketing: false });

  if (!block || !block.visible) return null;

  const title = block.title || '';
  const text = block.text || '';
  const lines = String(text).split('\n').map((l) => l.trim()).filter(Boolean);
  const btnClass =
    popup?.buttonStyle === 'Outline'
      ? css.btnOutline
      : popup?.buttonStyle === 'Text'
        ? css.btnText
        : css.btnPrimary;
  const href = safeUrl(block.url || (block.type === 'button' ? popup?.ctaLink : ''));

  const handleCopy = (code) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  switch (block.type) {
    case 'heading': {
      const TagEl = ['H1', 'H2', 'H3', 'H4', 'H5', 'H6'].includes(text.toUpperCase()) ? text.toLowerCase() : 'h2';
      const H = TagEl;
      return <H className={css.heading}>{title}</H>;
    }
    case 'rich_text':
      return <p className={css.bodyText}>{text || title}</p>;
    case 'badge':
      return <span className={css.badge}>{title || 'OFFER'}</span>;
    case 'icon':
      return (
        <span className={css.iconCircle}>
          <Sparkles size={Math.max(18, Math.min(48, Number(text) || 24))} aria-hidden="true" />
        </span>
      );
    case 'logo':
      return <strong className={css.logoMark}>{title || 'STUDIO'}</strong>;
    case 'image': {
      const src = safeUrl(block.imageUrl || popup?.imageUrl);
      return (
        <div className={css.inlineMedia}>
          {src ? <img src={src} alt={title} /> : <div className={css.mediaPh}><ImageIcon size={24} aria-hidden="true" /><span>{title}</span></div>}
        </div>
      );
    }
    case 'video':
      return (
        <div className={css.videoPh}>
          <Play size={26} aria-hidden="true" />
          <span>{title || 'Campaign film'}</span>
        </div>
      );
    case 'divider':
      return <hr className={css.divider} style={{ borderTopStyle: text || 'solid' }} />;
    case 'spacer':
      return <div style={{ height: `${Math.max(8, Math.min(80, Number(text) || 16))}px` }} aria-hidden="true" />;
    case 'content_group':
      return (
        <div className={css.contentGroup}>
          <strong>{title}</strong>
          {text && <p>{text}</p>}
        </div>
      );
    case 'button':
      if (!preview && href && !href.startsWith('#')) {
        return <a href={href} className={btnClass} onClick={() => onAction?.('cta')}>{title || 'Shop Now'}</a>;
      }
      return <button type="button" className={btnClass} onClick={() => onAction?.('cta')}>{title || 'Shop Now'}</button>;
    case 'text_link':
      return (
        <button
          type="button"
          className={css.dismissLink}
          onClick={() => (text === '#dismiss' ? onClose?.() : onAction?.('link'))}
        >
          {title || 'No, thanks'}
        </button>
      );
    case 'button_group': {
      const [first, second] = title.split('|');
      return (
        <div className={css.btnGroup}>
          <button type="button" className={css.btnPrimary} onClick={() => onAction?.('cta')}>{first?.trim() || 'Shop Women'}</button>
          {second && <button type="button" className={css.btnOutline} onClick={() => onAction?.('cta')}>{second.trim()}</button>}
        </div>
      );
    }
    case 'close_button':
      return (
        <button type="button" className={css.btnOutline} onClick={onClose}>
          <X size={14} aria-hidden="true" /> {title || 'Close'}
        </button>
      );
    case 'coupon_code': {
      const code = popup?.couponCode || title || 'WELCOME20';
      return (
        <div className={css.couponWrap}>
          <div className={css.couponBox}>
            <span><Tag size={14} aria-hidden="true" /> {code}</span>
            <button type="button" className={css.copyBtn} onClick={() => handleCopy(code)}>
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? (ar ? 'تم النسخ' : 'Copied') : (ar ? 'نسخ' : 'Copy Code')}
            </button>
          </div>
          {text && <small className={css.muted}>{text}</small>}
        </div>
      );
    }
    case 'countdown':
      return (
        <div className={css.countdownWrap}>
          {title && <small className={css.muted}>{title}</small>}
          <div className={css.countdownRow}>
            {[['02', ar ? 'ساعات' : 'Hrs'], ['14', ar ? 'دقائق' : 'Min'], ['36', ar ? 'ثوانٍ' : 'Sec']].map(([v, l]) => (
              <div key={l} className={css.countdownCell}><strong>{v}</strong><small>{l}</small></div>
            ))}
          </div>
        </div>
      );
    case 'free_shipping': {
      const [curRaw, targetRaw] = text.split('|');
      const cur = Number(curRaw) || 750;
      const target = Number(targetRaw) || Number(popup?.cartThreshold) || 999;
      const pct = Math.min(100, Math.round((cur / target) * 100));
      return (
        <div className={css.shipBox}>
          <strong>{title || `EGP ${Math.max(0, target - cur)} away from FREE shipping!`}</strong>
          <div className={css.shipTrack}><span style={{ width: `${pct}%` }} /></div>
          <div className={css.shipMeta}><span>EGP {cur}</span><span>EGP {target}</span></div>
        </div>
      );
    }
    case 'product_card': {
      const item = catalog[0] || { itemName: ar ? 'منتج مميز' : 'Featured Item', price: 750 };
      return (
        <div className={css.productRow}>
          <div className={css.productThumb}>
            {item.mainPic ? <img src={item.mainPic} alt={item.itemName} /> : <ShoppingBag size={20} aria-hidden="true" />}
          </div>
          <div className={css.productInfo}>
            <strong>{item.itemName}</strong>
            <span>EGP {Number(item.price || 750).toLocaleString()}</span>
          </div>
        </div>
      );
    }
    case 'product_collection': {
      const items = (catalog.length ? catalog : [
        { itemCode: '1', itemName: ar ? 'شنطة جلدية' : 'Leather Tote', price: 1450 },
        { itemCode: '2', itemName: ar ? 'حذاء رياضي' : 'Court Sneaker', price: 950 },
      ]).slice(0, 3);
      return (
        <div className={css.prodGrid}>
          {items.map((item) => (
            <div key={item.itemCode} className={css.prodMiniCard}>
              <div className={css.prodMiniThumb}>
                {item.mainPic ? <img src={item.mainPic} alt={item.itemName} /> : <ImageIcon size={20} aria-hidden="true" />}
              </div>
              <strong>{item.itemName}</strong>
              <small>EGP {Number(item.price || 0).toLocaleString()}</small>
            </div>
          ))}
        </div>
      );
    }
    case 'cart_summary': {
      const item = catalog[0] || { itemName: ar ? 'قميص كتان' : 'Linen Casual Shirt', price: 750 };
      return (
        <div className={css.cartBox}>
          <div className={css.productRow}>
            <div className={css.productThumb}>
              {item.mainPic ? <img src={item.mainPic} alt={item.itemName} /> : <ShoppingBag size={20} aria-hidden="true" />}
            </div>
            <div className={css.productInfo}>
              <strong>{item.itemName}</strong>
              <small>{ar ? 'الكمية: 1' : 'Qty: 1'}</small>
            </div>
            <strong>EGP {Number(item.price || 750).toLocaleString()}</strong>
          </div>
          <div className={css.cartSubtotal}>
            <span>{ar ? 'الإجمالي الفرعي' : 'Subtotal'}</span>
            <strong>EGP {Number(item.price || 750).toLocaleString()}</strong>
          </div>
        </div>
      );
    }
    case 'form_container':
      return (
        <form className={css.formStack} onSubmit={(e) => { e.preventDefault(); onAction?.('submit'); }}>
          <strong>{title}</strong>
          <input type="text" placeholder={ar ? 'الاسم الكامل' : 'Full name'} required />
          <input type="email" placeholder={ar ? 'البريد الإلكتروني' : 'Email address'} required />
          <button type="submit" className={btnClass}>{text || 'Submit'}</button>
        </form>
      );
    case 'input_field':
      return (
        <label className={css.field}>
          <span>{title}</span>
          <input type="text" placeholder={text || title} />
        </label>
      );
    case 'text_area':
      return (
        <label className={css.field}>
          <span>{title}</span>
          <textarea rows={2} placeholder={text || title} />
        </label>
      );
    case 'dropdown':
      return (
        <label className={css.field}>
          <span>{title}</span>
          <select>{lines.map((opt) => <option key={opt}>{opt}</option>)}</select>
        </label>
      );
    case 'choice_field':
      return (
        <fieldset className={css.choiceGroup}>
          <legend>{title}</legend>
          {lines.map((opt) => (
            <label key={opt}><input type="radio" name={block.id} /> <span>{opt}</span></label>
          ))}
        </fieldset>
      );
    case 'consent':
      return (
        <label className={css.consentRow}>
          <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
          <span>{title}</span>
        </label>
      );
    case 'form_feedback':
      return (
        <div className={css.feedbackPill} data-tone={text === 'error' ? 'error' : 'success'}>
          <CheckCircle2 size={15} aria-hidden="true" />
          <span>{title}</span>
        </div>
      );
    case 'app_buttons': {
      const [ios, android] = title.split('|');
      return (
        <div className={css.btnGroup}>
          <button type="button" className={css.btnPrimary}><Smartphone size={14} /> {ios?.trim() || 'App Store'}</button>
          <button type="button" className={css.btnOutline}><Smartphone size={14} /> {android?.trim() || 'Google Play'}</button>
        </div>
      );
    }
    case 'qr_code':
      return (
        <div className={css.qrRow}>
          <div className={css.qrBox}><QrCode size={40} aria-hidden="true" /></div>
          <div><strong>{title}</strong>{text && <small className={css.muted}>{text}</small>}</div>
        </div>
      );
    case 'spin_wheel': {
      const segs = (text || '10%|Gift|15%|Try again|5%|Points').split('|').slice(0, 6);
      return (
        <div className={css.wheelWrap}>
          <div className={css.wheelPointer} aria-hidden="true" />
          <div className={css.wheel} style={{ transform: `rotate(${spinDeg}deg)` }}>
            {segs.map((lbl, i) => (
              <span key={i} className={css.wheelSeg} style={{ transform: `rotate(${i * 60 + 30}deg)` }}>{lbl}</span>
            ))}
          </div>
          <button
            type="button"
            className={css.btnPrimary}
            disabled={spinning}
            onClick={() => {
              setSpinning(true);
              const next = spinDeg + 1080 + 120;
              setSpinDeg(next);
              setTimeout(() => { setSpinning(false); onSpinPrize?.('10% OFF · EXAMPLE10'); }, 650);
            }}
          >
            {spinning ? (ar ? 'جاري الدوران...' : 'Spinning...') : (title || 'Spin the Wheel')}
          </button>
          <small className={css.muted}>{ar ? 'جوائز توضيحية للمعاينة فقط' : 'Illustrative rewards preview only'}</small>
        </div>
      );
    }
    case 'prize_result':
      return (
        <div className={css.prizeBox}>
          <strong>{ar ? 'مبروك!' : 'Congratulations!'}</strong>
          <span>{text || 'Your reward: 10% OFF'}</span>
          <div className={css.couponBox}>
            <span>{title || 'EXAMPLE10'}</span>
            <button type="button" className={css.copyBtn} onClick={() => handleCopy(title || 'EXAMPLE10')}>
              {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>
      );
    case 'locale_selector':
      return (
        <div className={css.formStack}>
          <label className={css.field}><span>{ar ? 'اللغة' : 'Language'}</span><select><option>English</option><option>العربية</option></select></label>
          <label className={css.field}><span>{ar ? 'العملة' : 'Currency'}</span><select><option>EGP - Egyptian Pound</option><option>SAR - Saudi Riyal</option></select></label>
          <button type="button" className={css.btnPrimary} onClick={() => onAction?.('save')}>{title || 'Save Preferences'}</button>
        </div>
      );
    case 'privacy_prefs': {
      const [saveLbl, rejectLbl] = title.split('|');
      return (
        <div className={css.privacyWrap}>
          <div className={css.privacyRow}><strong>Essential</strong><small>{ar ? 'إلزامي' : 'Managed by policy'}</small></div>
          <label className={css.privacyRow}><span><strong>Analytics</strong></span><input type="checkbox" checked={prefs.analytics} onChange={(e) => setPrefs((p) => ({ ...p, analytics: e.target.checked }))} /></label>
          <label className={css.privacyRow}><span><strong>Marketing</strong></span><input type="checkbox" checked={prefs.marketing} onChange={(e) => setPrefs((p) => ({ ...p, marketing: e.target.checked }))} /></label>
          <div className={css.btnGroup}>
            <button type="button" className={css.btnPrimary} onClick={() => onAction?.('save')}>{saveLbl?.trim() || 'Save Choices'}</button>
            <button type="button" className={css.btnOutline} onClick={onClose}>{rejectLbl?.trim() || 'Reject Optional'}</button>
          </div>
        </div>
      );
    }
    case 'store_info':
      return (
        <div className={css.storeInfoList}>
          <div><Mail size={14} aria-hidden="true" /><span>{lines[0] || 'hello@store.example'}</span></div>
          <div><Phone size={14} aria-hidden="true" /><span>{lines[1] || '+20 100 000 0000'}</span></div>
          <div><MapPin size={14} aria-hidden="true" /><span>{lines[2] || 'Daily 10 AM – 10 PM'}</span></div>
        </div>
      );
    default:
      return <p className={css.bodyText}>{title}</p>;
  }
}

'use client';
import { useState } from 'react';
import {
  Sparkles,
  CheckCircle2,
  Copy,
  Check,
  ChevronDown,
  Download,
  MapPin,
  Phone,
  Mail,
  Play,
  Image as ImageIcon,
  ExternalLink,
  Instagram,
  Facebook,
  MessageCircle,
  Tag,
} from 'lucide-react';
import { safeUrl } from './customPageModel.mjs';
import css from './CustomPageSurface.module.css';

function blockStyle(b) {
  const s = {};
  if (b.width && b.width !== 'Auto') s.width = b.width;
  if (b.height && b.height !== 'Auto') s.minHeight = b.height;
  if (b.align) s.textAlign = b.align.toLowerCase();
  if (b.vAlign) {
    s.alignSelf = b.vAlign === 'Middle' ? 'center' : b.vAlign === 'Bottom' ? 'end' : 'start';
  }
  if (b.padding) s.padding = `${b.padding}px`;
  if (b.margin) s.marginBlock = `${b.margin}px`;
  if (!b.inherit && b.bgType === 'Color') s.background = b.bgColor;
  if (b.textColor && !b.inherit) s.color = b.textColor;
  if (b.borderWidth > 0 && b.borderStyle !== 'None') {
    s.border = `${b.borderWidth}px ${b.borderStyle.toLowerCase()} ${b.borderColor || '#e4dfec'}`;
  }
  if (b.radius) s.borderRadius = `${b.radius}px`;
  if (b.shadow === 'Soft') s.boxShadow = '0 4px 14px rgba(24, 16, 40, 0.08)';
  if (b.shadow === 'Medium') s.boxShadow = '0 8px 24px rgba(24, 16, 40, 0.14)';
  if (b.shadow === 'Elevated') s.boxShadow = '0 14px 36px rgba(24, 16, 40, 0.2)';
  return s;
}

export function BlockItem({ block, ar = false, preview = true, accordionMode = 'Single Open', tabsMode = 'Horizontal', catalog = [], onDemoSubmit }) {
  const [copied, setCopied] = useState(false);
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [slide, setSlide] = useState(0);

  if (!block || !block.visible || block.visibility === 'Hide') return null;

  const title = ar && block.titleAr ? block.titleAr : block.title;
  const text = ar && block.textAr ? block.textAr : block.text;
  const lines = String(text || '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  const href = safeUrl(block.url || block.text);
  const imgSrc = safeUrl(block.imageUrl);

  const wrap = (node) => (
    <div
      className={css.block}
      style={blockStyle(block)}
      data-anim={block.animation && block.animation !== 'None' ? block.animation : undefined}
      data-block-type={block.type}
    >
      {node}
    </div>
  );

  switch (block.type) {
    case 'heading': {
      const tag = ['H1', 'H2', 'H3', 'H4', 'H5', 'H6'].includes(String(block.text || '').toUpperCase())
        ? String(block.text).toLowerCase()
        : 'h2';
      const Heading = tag;
      return wrap(
        <Heading className={css.blockHeading} style={{ fontSize: block.fontSize ? `${block.fontSize}px` : undefined, fontWeight: block.fontWeight }}>
          {title}
        </Heading>,
      );
    }
    case 'rich_text':
      return wrap(<p className={css.blockText}>{text || title}</p>);
    case 'list':
      return wrap(
        <ul className={css.blockList}>
          {lines.map((line, i) => (
            <li key={i}>
              <CheckCircle2 size={15} aria-hidden="true" />
              <span>{line}</span>
            </li>
          ))}
        </ul>,
      );
    case 'badge':
      return wrap(<span className={css.badge}>{title || 'BADGE'}</span>);
    case 'icon':
      return wrap(
        <span className={css.iconBadge} aria-label={title}>
          <Sparkles size={Math.max(16, Math.min(64, Number(block.text) || 28))} aria-hidden="true" />
        </span>,
      );
    case 'image':
      return wrap(
        <div className={css.mediaBox}>
          {imgSrc ? <img src={imgSrc} alt={title || 'Image'} loading="lazy" /> : <div className={css.mediaPlaceholder}><ImageIcon size={28} aria-hidden="true" /><span>{title || (ar ? 'صورة' : 'Image')}</span></div>}
        </div>,
      );
    case 'video':
      return wrap(
        <div className={css.videoBox}>
          <div className={css.mediaPlaceholder}>
            <Play size={30} aria-hidden="true" />
            <span>{title || (ar ? 'فيديو' : 'Video preview')}</span>
          </div>
        </div>,
      );
    case 'image_slider': {
      const items = lines.length ? lines : [ar ? 'شريحة 1' : 'Slide 1', ar ? 'شريحة 2' : 'Slide 2'];
      return wrap(
        <div className={css.sliderBlock}>
          <div className={css.mediaPlaceholder}>
            <ImageIcon size={26} aria-hidden="true" />
            <span>{items[slide % items.length]}</span>
          </div>
          <div className={css.sliderDots}>
            {items.map((_, i) => (
              <button key={i} type="button" aria-label={`Slide ${i + 1}`} aria-pressed={slide % items.length === i} onClick={() => setSlide(i)} />
            ))}
          </div>
        </div>,
      );
    }
    case 'divider':
      return wrap(<hr className={css.divider} style={{ borderTopStyle: (block.text || 'solid').toLowerCase() }} />);
    case 'spacer':
      return <div className={css.spacer} style={{ height: `${Math.max(8, Math.min(200, Number(block.text) || 32))}px` }} aria-hidden="true" />;
    case 'content_group':
      return wrap(
        <div className={css.contentGroup}>
          <strong>{title}</strong>
          {text && <p>{text}</p>}
        </div>,
      );
    case 'button':
      return wrap(
        href && !preview ? (
          <a className={css.btnPrimary} href={href} target={block.newTab ? '_blank' : undefined} rel={block.newTab ? 'noreferrer' : undefined}>
            {title || (ar ? 'اعرف المزيد' : 'Explore')}
          </a>
        ) : (
          <button type="button" className={css.btnPrimary} onClick={() => onDemoSubmit?.(title)}>
            {title || (ar ? 'اعرف المزيد' : 'Explore')}
          </button>
        ),
      );
    case 'text_link':
      return wrap(
        href && !preview ? (
          <a className={css.textLink} href={href} target={block.newTab ? '_blank' : undefined} rel={block.newTab ? 'noreferrer' : undefined}>
            <span>{title}</span>
            <ExternalLink size={14} aria-hidden="true" />
          </a>
        ) : (
          <span className={css.textLink}>
            <span>{title}</span>
            <ExternalLink size={14} aria-hidden="true" />
          </span>
        ),
      );
    case 'button_group': {
      const [first, second] = String(title || 'Primary|Secondary').split('|');
      return wrap(
        <div className={css.btnGroup}>
          <button type="button" className={css.btnPrimary}>{first?.trim()}</button>
          {second && <button type="button" className={css.btnOutline}>{second.trim()}</button>}
        </div>,
      );
    }
    case 'social_links':
      return wrap(
        <div className={css.socialRow}>
          {[
            ['Instagram', Instagram],
            ['Facebook', Facebook],
            ['WhatsApp', MessageCircle],
          ].map(([label, Icon]) => (
            <span key={label} className={css.socialChip}>
              <Icon size={15} aria-hidden="true" />
              {label}
            </span>
          ))}
        </div>,
      );
    case 'product_card': {
      const p = catalog[0];
      return wrap(
        <div className={css.miniProduct}>
          <div className={css.miniProductImg}>
            {p?.mainPic ? <img src={p.mainPic} alt={p.itemName} /> : <ImageIcon size={22} aria-hidden="true" />}
          </div>
          <div>
            <strong>{p?.itemName || title || (ar ? 'منتج مميز' : 'Featured Item')}</strong>
            <span>{p?.price ? `EGP ${p.price}` : 'EGP 890'}</span>
          </div>
        </div>,
      );
    }
    case 'category_card':
      return wrap(
        <div className={css.categoryChipCard}>
          <ImageIcon size={22} aria-hidden="true" />
          <strong>{title || (ar ? 'قسم جديد' : 'New Arrivals')}</strong>
        </div>,
      );
    case 'offer_code':
      return wrap(
        <div className={css.offerCard}>
          <div>
            <small><Tag size={13} aria-hidden="true" /> {ar ? 'كود الخصم' : 'Promo code'}</small>
            <strong>{title || 'SAVE15'}</strong>
            {text && <span>{text}</span>}
          </div>
          <button
            type="button"
            className={css.btnOutline}
            onClick={() => {
              navigator.clipboard?.writeText(title || 'SAVE15').catch(() => {});
              setCopied(true);
              setTimeout(() => setCopied(false), 1800);
            }}
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? (ar ? 'تم النسخ' : 'Copied') : (ar ? 'نسخ' : 'Copy')}
          </button>
        </div>,
      );
    case 'countdown':
      return wrap(
        <div className={css.countdownWrap}>
          {title && <strong>{title}</strong>}
          <div className={css.countdownGrid}>
            {[['02', ar ? 'أيام' : 'Days'], ['14', ar ? 'ساعات' : 'Hrs'], ['38', ar ? 'دقائق' : 'Min'], ['12', ar ? 'ثوانٍ' : 'Sec']].map(([v, l]) => (
              <div key={l} className={css.countdownUnit}><span>{v}</span><small>{l}</small></div>
            ))}
          </div>
        </div>,
      );
    case 'accordion':
      return wrap(
        <div className={css.faqItem} data-mode={accordionMode}>
          <button type="button" className={css.faqTrigger} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            <span>{title}</span>
            <ChevronDown size={16} aria-hidden="true" />
          </button>
          {open && <div className={css.faqBody}>{text}</div>}
        </div>,
      );
    case 'tabs': {
      const tabNames = String(title || 'Overview|Details|Care').split('|').map((s) => s.trim()).filter(Boolean);
      return wrap(
        <div className={css.tabsWrap} data-orient={tabsMode}>
          <div className={css.tabList} role="tablist">
            {tabNames.map((name, i) => (
              <button key={name} type="button" role="tab" aria-selected={activeTab === i} onClick={() => setActiveTab(i)}>
                {name}
              </button>
            ))}
          </div>
          <div className={css.tabPanel}>{text || tabNames[activeTab]}</div>
        </div>,
      );
    }
    case 'table': {
      const headers = String(title || 'Size|Chest|Length').split('|').map((s) => s.trim());
      const rows = lines.map((line) => line.split('|').map((c) => c.trim()));
      return wrap(
        <div className={css.tableWrap}>
          <table className={css.dataTable}>
            <thead><tr>{headers.map((h) => <th key={h}>{h}</th>)}</tr></thead>
            <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
          </table>
        </div>,
      );
    }
    case 'contact_info':
      return wrap(
        <div className={css.contactList}>
          {title && <strong>{title}</strong>}
          <div><Phone size={15} aria-hidden="true" /><span>{lines[0] || '+20 100 000 0000'}</span></div>
          <div><Mail size={15} aria-hidden="true" /><span>{lines[1] || 'support@store.example'}</span></div>
          <div><MapPin size={15} aria-hidden="true" /><span>{lines[2] || 'Cairo, Egypt'}</span></div>
        </div>,
      );
    case 'download_file':
      return wrap(
        <div className={css.downloadRow}>
          <Download size={18} aria-hidden="true" />
          <div><strong>{title}</strong>{text && <small>{text}</small>}</div>
          <button type="button" className={css.btnOutline}>{ar ? 'تحميل' : 'Download'}</button>
        </div>,
      );
    case 'map':
      return wrap(
        <div className={css.mapBox}>
          <MapPin size={26} aria-hidden="true" />
          <strong>{title || (ar ? 'خريطة الفروع' : 'Store Map')}</strong>
          <span>{text || (ar ? 'تظهر الخريطة عند ربط مزود الخرائط' : 'Map connects to your map provider')}</span>
        </div>,
      );
    case 'form_container':
      return wrap(
        <form
          className={css.formBox}
          onSubmit={(e) => {
            e.preventDefault();
            onDemoSubmit?.(title);
          }}
        >
          <strong>{title}</strong>
          <input type="text" placeholder={ar ? 'الاسم الكامل' : 'Full name'} required />
          <input type="email" placeholder={ar ? 'البريد الإلكتروني' : 'Email address'} required />
          <button type="submit" className={css.btnPrimary}>{text || (ar ? 'إرسال' : 'Submit')}</button>
        </form>,
      );
    case 'input_field':
      return wrap(
        <label className={css.formField}>
          <span>{title}</span>
          <input type="text" placeholder={text || title} />
        </label>,
      );
    case 'text_area':
      return wrap(
        <label className={css.formField}>
          <span>{title}</span>
          <textarea rows={3} placeholder={text || title} />
        </label>,
      );
    case 'dropdown':
      return wrap(
        <label className={css.formField}>
          <span>{title}</span>
          <select>{lines.map((opt) => <option key={opt}>{opt}</option>)}</select>
        </label>,
      );
    case 'choice_field':
      return wrap(
        <fieldset className={css.choiceField}>
          <legend>{title}</legend>
          {lines.map((opt) => (
            <label key={opt}><input type="radio" name={block.id} /> <span>{opt}</span></label>
          ))}
        </fieldset>,
      );
    default:
      return wrap(<p className={css.blockText}>{title}</p>);
  }
}

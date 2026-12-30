'use client';
import CustomPageCollection from './CustomPageCollection';
import { useEffect, useRef, useState } from 'react';
import {
  ArrowUp,
  ArrowRight,
  ChevronDown,
  ChevronRight,
  CheckCircle2,
  Copy,
  Check,
  Download,
  Home,
  Image as ImageIcon,
  Info,
  LoaderCircle,
  Mail,
  MapPin,
  Phone,
  Play,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
  RefreshCcw,
  AlertTriangle,
  FileQuestion,
  Tag,
} from 'lucide-react';
import { safeUrl } from './customPageModel.mjs';
import { BlockItem } from './CustomPageBlocks';
import css from './CustomPageSurface.module.css';

const SAMPLE_FAQS = {
  en: [
    ['How long does delivery take?', 'Standard delivery takes 2–4 business days across major cities.'],
    ['What is your return & exchange policy?', 'Unworn items with tags can be exchanged or returned within 14 days of delivery.'],
    ['How can I track my order?', 'Sign in to your account and open My Orders to check live status updates.'],
  ],
  ar: [
    ['كم تستغرق مدة التوصيل؟', 'يستغرق التوصيل العادي من 2 إلى 4 أيام عمل للمدن الرئيسية.'],
    ['ما هي سياسة الاسترجاع والاستبدال؟', 'يمكن استبدال أو استرجاع المنتجات بحالتها الأصلية خلال 14 يومًا من الاستلام.'],
    ['كيف يمكنني متابعة طلبي؟', 'سجل الدخول إلى حسابك وافتح طلباتي لمتابعة حالة الطلب.'],
  ],
};

function parseColumnFractions(ratio = '50/50') {
  const nums = String(ratio)
    .split('/')
    .map((n) => Number(n))
    .filter((n) => n > 0);
  if (!nums.length) return ['1fr', '1fr'];
  return nums.map((n) => `${n}fr`);
}

function sectionStyle(s, pageInherit, pageBg) {
  const style = {
    paddingBlock: `${s.paddingY ?? 32}px`,
    paddingInline: `${s.paddingX ?? 24}px`,
    marginBlock: `${s.marginY ?? 0}px`,
    gap: `${s.contentGap ?? 16}px`,
  };
  if (s.sectionHeight === 'Custom' && s.customHeight) style.minHeight = `${s.customHeight}px`;
  if (s.sectionHeight === 'Full Screen') style.minHeight = '70vh';
  if (s.bgType === 'Gradient') style.background = s.bgGradient;
  else if (s.bgType === 'Image' && safeUrl(s.bgImage)) {
    style.backgroundImage = `url(${safeUrl(s.bgImage)})`;
    style.backgroundSize = 'cover';
    style.backgroundPosition = 'center';
  } else if (s.bgColor) {
    style.background = s.inherit && pageInherit && pageBg ? undefined : s.bgColor;
  }
  if (s.borderWidth > 0 && s.borderStyle !== 'None') {
    style.border = `${s.borderWidth}px ${s.borderStyle.toLowerCase()} ${s.borderColor || '#e4dfec'}`;
  }
  if (s.radius) style.borderRadius = `${s.radius}px`;
  if (s.shadow === 'Soft') style.boxShadow = '0 4px 16px rgba(20, 14, 38, 0.08)';
  if (s.shadow === 'Medium') style.boxShadow = '0 10px 28px rgba(20, 14, 38, 0.14)';
  if (s.shadow === 'Elevated') style.boxShadow = '0 18px 44px rgba(20, 14, 38, 0.22)';
  return style;
}

function SectionRenderer({
  section,
  ar,
  preview,
  catalog,
  productBase, renderCard, locale,
  page,
  policyContent,
  isFirstRichText,
  selectedSectionId,
  onSelectSection,
  onDemoSubmit,
}) {
  const [openFaqs, setOpenFaqs] = useState([0]);
  const [splitPos, setSplitPos] = useState(50);
  const [copiedCode, setCopiedCode] = useState(false);

  const title = ar && section.titleAr ? section.titleAr : section.title;
  const subtitle = ar && section.subtitleAr ? section.subtitleAr : section.subtitle;
  const ctaText = ar && section.ctaTextAr ? section.ctaTextAr : section.ctaText;
  const imgUrl = safeUrl(section.imageUrl);
  const isSelected = selectedSectionId && selectedSectionId === section.id;

  const toggleFaq = (idx) => {
    setOpenFaqs((prev) => {
      if (prev.includes(idx)) return prev.filter((i) => i !== idx);
      return page.accordionMode === 'Multiple Open' ? [...prev, idx] : [idx];
    });
  };

  const sampleItems = catalog.length
    ? catalog.slice(0, 4)
    : [
        { itemCode: 'p1', itemName: ar ? 'قطعة أساسية 01' : 'Signature Essential 01', price: 890 },
        { itemCode: 'p2', itemName: ar ? 'تصميم موسمي 02' : 'Seasonal Edit 02', price: 1150 },
        { itemCode: 'p3', itemName: ar ? 'مجموعة مميزة 03' : 'Curated Piece 03', price: 1420 },
        { itemCode: 'p4', itemName: ar ? 'اختيار كلاسيكي 04' : 'Classic Staple 04', price: 760 },
      ];

  const showSubtitleInHeader = section.type !== 'rich_text';
  const headerBlock = section.showTitle && section.type !== 'hero_banner' && section.type !== 'cta' && title ? (
    <header className={css.sectionHeader} style={{ textAlign: (section.titleAlign || 'Left').toLowerCase() }}>
      <h2>{policyContent && isFirstRichText && policyContent.name ? policyContent.name : title}</h2>
      {showSubtitleInHeader && subtitle && <p>{subtitle}</p>}
    </header>
  ) : null;

  const renderInner = () => {
    switch (section.type) {
      case 'hero_banner':
        return (
          <div className={css.hero} data-layout={section.layout}>
            <div className={css.heroContent} style={{ textAlign: section.layout === 'Centered' ? 'center' : (section.titleAlign || 'Left').toLowerCase() }}>
              <span className={css.eyebrow}>{page.pageType}</span>
              <h2>{title}</h2>
              {subtitle && <p>{subtitle}</p>}
              {ctaText && (
                preview ? (
                  <button type="button" className={css.btnPrimary}>{ctaText}</button>
                ) : (
                  <a href={safeUrl(section.ctaLink) || '#'} className={css.btnPrimary}>{ctaText}</a>
                )
              )}
            </div>
            {section.layout !== 'Centered' && (
              <div className={css.heroMedia}>
                {imgUrl ? <img src={imgUrl} alt={title} /> : <div className={css.mediaPlaceholder}><ImageIcon size={36} aria-hidden="true" /><span>{ar ? 'صورة البانر الرئيسي' : 'Hero visual'}</span></div>}
              </div>
            )}
          </div>
        );

      case 'image_with_text':
        return (
          <div className={css.splitMedia} data-layout={section.layout}>
            <div className={css.mediaBox}>
              {imgUrl ? <img src={imgUrl} alt={title} /> : <div className={css.mediaPlaceholder}><ImageIcon size={32} aria-hidden="true" /><span>{ar ? 'صورة القسم' : 'Section image'}</span></div>}
            </div>
            <div className={css.splitCopy}>
              {subtitle && <p>{subtitle}</p>}
              {ctaText && <button type="button" className={css.btnOutline}>{ctaText}</button>}
            </div>
          </div>
        );

      case 'multi_banner':
        return (
          <div className={css.multiBanner} data-layout={section.layout}>
            {[
              [ar ? 'وصل حديثًا' : 'New Season', ar ? 'اكتشف التشكيلة الجديدة' : 'Discover the latest drop'],
              [ar ? 'الأكثر مبيعًا' : 'Best Sellers', ar ? 'قطع يفضلها الجميع' : 'Customer favorites'],
              [ar ? 'إصدارات محدودة' : 'Limited Edit', ar ? 'لفترة محدودة' : 'Available while stocks last'],
            ].map(([t, s], i) => (
              <article key={i} className={css.bannerTile}>
                <small>0{i + 1}</small>
                <strong>{t}</strong>
                <span>{s}</span>
              </article>
            ))}
          </div>
        );

      case 'video':
        return (
          <div className={css.videoSection} data-layout={section.layout}>
            <div className={css.videoPoster}>
              <span className={css.playCircle}><Play size={26} aria-hidden="true" /></span>
              <strong>{title}</strong>
              <small>
                {page.videoControls ? (ar ? 'أدوات التحكم ظاهرة' : 'Controls visible') : (ar ? 'بدون أدوات تحكم' : 'Controls hidden')}
                {page.videoAutoplay ? (ar ? ' · تشغيل تلقائي صامت' : ' · Muted autoplay') : ''}
              </small>
            </div>
          </div>
        );

      case 'image_gallery':
        return (
          <div className={css.gallery} data-layout={section.layout}>
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className={css.galleryTile}>
                <ImageIcon size={26} aria-hidden="true" />
                <span>{ar ? `لقطة ${n}` : `Look 0${n}`}</span>
              </div>
            ))}
          </div>
        );

      case 'before_after':
        return (
          <div className={css.beforeAfter}>
            <div className={css.beforeAfterStage}>
              <div className={css.baSide}>{ar ? 'قبل' : 'Before'}</div>
              <div className={css.baOverlay} style={{ width: `${splitPos}%` }}>{ar ? 'بعد' : 'After'}</div>
              <div className={css.baLine} style={{ insetInlineStart: `${splitPos}%` }} />
            </div>
            <label className={css.baControl}>
              <span>{ar ? 'اسحب للمقارنة' : 'Drag to compare'} ({splitPos}%)</span>
              <input type="range" min={10} max={90} value={splitPos} onChange={(e) => setSplitPos(Number(e.target.value))} />
            </label>
          </div>
        );

      case 'rich_text':
        if (policyContent && isFirstRichText) {
          return (
            <div className={css.richText} data-layout={section.layout} dir={policyContent.isArabic ? 'rtl' : undefined}>
              {policyContent.blocks?.length ? (
                policyContent.blocks.map((blk, i) => {
                  if (blk.type === 'h') return <h3 key={i} className={css.policyHeading}>{blk.text}</h3>;
                  if (blk.type === 'li') return <p key={i} className={css.policyBullet}>• {blk.text}</p>;
                  return <p key={i}>{blk.text}</p>;
                })
              ) : (
                <p className={css.policyEmpty}>
                  {ar || policyContent.isArabic
                    ? 'لا يوجد نص محفوظ لهذه السياسة حتى الآن. أضف النص من صفحة Terms & conditions ليظهر هنا تلقائيًا.'
                    : 'No text saved for this policy yet. Add its content in Terms & conditions to display it here automatically.'}
                </p>
              )}
            </div>
          );
        }
        return (
          <div className={css.richText} data-layout={section.layout}>
            {subtitle && <p>{subtitle}</p>}
          </div>
        );

      case 'features':
      case 'services':
        return (
          <div className={css.cardGrid} data-layout={section.layout}>
            {[
              [Truck, ar ? 'توصيل سريع' : 'Fast Delivery', ar ? 'شحن موثوق لجميع المحافظات.' : 'Reliable delivery across all regions.'],
              [RefreshCcw, ar ? 'استبدال سهل' : 'Easy Returns', ar ? 'سياسة واضحة خلال 14 يومًا.' : 'Hassle-free returns within 14 days.'],
              [ShieldCheck, ar ? 'جودة معتمدة' : 'Quality Assured', ar ? 'فحص دقيق لكل منتج قبل الشحن.' : 'Every piece inspected before dispatch.'],
            ].map(([Icon, h, d]) => (
              <article key={h} className={css.infoCard}>
                <span className={css.infoIcon}><Icon size={20} aria-hidden="true" /></span>
                <h3>{h}</h3>
                <p>{d}</p>
              </article>
            ))}
          </div>
        );

      case 'timeline':
        return (
          <ol className={css.timeline} data-layout={section.layout}>
            {[
              ['2021', ar ? 'البداية' : 'Founded', ar ? 'إطلاق أول مجموعة محدودة.' : 'Launched our first capsule collection.'],
              ['2023', ar ? 'التوسع' : 'Expansion', ar ? 'افتتاح الفروع الجديدة.' : 'Opened flagship branches nationwide.'],
              ['2026', ar ? 'اليوم' : 'Today', ar ? 'تجربة تسوق متكاملة أونلاين.' : 'Serving customers online and in-store.'],
            ].map(([yr, h, d]) => (
              <li key={yr}>
                <span className={css.timelineYear}>{yr}</span>
                <div><strong>{h}</strong><p>{d}</p></div>
              </li>
            ))}
          </ol>
        );

      case 'team':
        return (
          <div className={css.cardGrid} data-layout={section.layout}>
            {[
              [ar ? 'سارة أحمد' : 'Sara Ahmed', ar ? 'المديرة الإبداعية' : 'Creative Director'],
              [ar ? 'كريم حسن' : 'Karim Hassan', ar ? 'رئيس العمليات' : 'Head of Operations'],
              [ar ? 'منى عادل' : 'Mona Adel', ar ? 'تجربة العملاء' : 'Customer Experience'],
            ].map(([name, role]) => (
              <article key={name} className={css.teamCard}>
                <div className={css.avatarCircle}>{name[0]}</div>
                <h3>{name}</h3>
                <small>{role}</small>
              </article>
            ))}
          </div>
        );

      case 'statistics':
        return (
          <div className={css.statsGrid} data-layout={section.layout}>
            {[
              ['12K+', ar ? 'عميل سعيد' : 'Happy Customers'],
              ['48H', ar ? 'متوسط الشحن' : 'Avg. Dispatch'],
              ['14', ar ? 'يوم للاسترجاع' : 'Return Days'],
              ['4.9', ar ? 'تقييم التجربة' : 'Store Rating'],
            ].map(([val, lbl]) => (
              <div key={lbl} className={css.statCard}>
                <strong>{val}</strong>
                <span>{lbl}</span>
              </div>
            ))}
          </div>
        );

      case 'brands':
        return (
          <div className={css.brandGrid} data-layout={section.layout}>
            {['ATELIER', 'NORD', 'VERVE', 'FORMA', 'KRAFTS', 'LINEA'].map((b) => (
              <div key={b} className={css.brandTile}>{b}</div>
            ))}
          </div>
        );

      case 'product_collection':
        if(renderCard) return <CustomPageCollection section={section} base={productBase} locale={locale} renderCard={renderCard}/>;
        // Older standalone previews can still render the catalog preview.
        // falls through
      case 'shop_the_look':
        return (
          <div className={section.type === 'shop_the_look' ? css.shopLook : undefined}>
            {section.type === 'shop_the_look' && (
              <div className={css.lookMedia}>
                <div className={css.mediaPlaceholder}><Sparkles size={32} aria-hidden="true" /><span>{ar ? 'إطلالة كاملة' : 'Complete the look'}</span></div>
              </div>
            )}
            <div className={css.productGrid} data-layout={section.layout}>
              {sampleItems.map((p) => (
                <article key={p.itemCode} className={css.productCard}>
                  <div className={css.productImg}>
                    {p.mainPic ? <img src={p.mainPic} alt={p.itemName} /> : <ImageIcon size={28} aria-hidden="true" />}
                  </div>
                  <strong>{p.itemName}</strong>
                  <span>EGP {Number(p.price || 0).toLocaleString()}</span>
                </article>
              ))}
            </div>
          </div>
        );

      case 'categories':
        return (
          <div className={css.catGrid} data-layout={section.layout}>
            {[ar ? 'رجالي' : 'Men', ar ? 'حريمي' : 'Women', ar ? 'أطفال' : 'Kids', ar ? 'إكسسوارات' : 'Accessories'].map((c) => (
              <div key={c} className={css.catTile} data-circle={section.layout === 'Circles' || undefined}>
                <div className={css.catVisual}><ImageIcon size={22} aria-hidden="true" /></div>
                <strong>{c}</strong>
              </div>
            ))}
          </div>
        );

      case 'featured_product': {
        const p = sampleItems[0];
        return (
          <div className={css.featuredProduct} data-layout={section.layout}>
            <div className={css.productImg}>
              {p.mainPic ? <img src={p.mainPic} alt={p.itemName} /> : <ImageIcon size={36} aria-hidden="true" />}
            </div>
            <div className={css.splitCopy}>
              <span className={css.badge}>{ar ? 'اختيار مميز' : 'Featured'}</span>
              <h3>{p.itemName}</h3>
              <strong>EGP {Number(p.price || 0).toLocaleString()}</strong>
              <p>{subtitle}</p>
              <button type="button" className={css.btnPrimary}>{ar ? 'عرض المنتج' : 'View product'}</button>
            </div>
          </div>
        );
      }

      case 'countdown':
        return (
          <div className={css.countdownWrap} data-layout={section.layout}>
            <div className={css.countdownGrid}>
              {[['02', ar ? 'أيام' : 'Days'], ['14', ar ? 'ساعات' : 'Hours'], ['38', ar ? 'دقائق' : 'Minutes'], ['12', ar ? 'ثوانٍ' : 'Seconds']].map(([v, l]) => (
                <div key={l} className={css.countdownUnit}><span>{v}</span><small>{l}</small></div>
              ))}
            </div>
          </div>
        );

      case 'cta':
        return (
          <div className={css.ctaBanner} data-layout={section.layout}>
            <h2>{title}</h2>
            {subtitle && <p>{subtitle}</p>}
            <button type="button" className={section.layout === 'Outline' ? css.btnOutline : css.btnPrimary}>
              {ctaText || (ar ? 'تسوق الآن' : 'Shop now')}
              <ArrowRight size={15} aria-hidden="true" />
            </button>
          </div>
        );

      case 'testimonials':
        return (
          <div className={css.cardGrid} data-layout={section.layout}>
            {[
              [ar ? 'عمر س.' : 'Omar S.', ar ? 'توصيل سريع وجودة ممتازة.' : 'Fast shipping and great fabric quality.'],
              [ar ? 'نور م.' : 'Nour M.', ar ? 'خدمة العملاء متعاونة جدًا.' : 'Super helpful team and smooth exchange.'],
              [ar ? 'هنا ك.' : 'Hana K.', ar ? 'المقاسات مضبوطة والتغليف أنيق.' : 'True to size and thoughtful packaging.'],
            ].map(([n, q]) => (
              <article key={n} className={css.infoCard}>
                <div className={css.stars} aria-label="5 stars">{[1, 2, 3, 4, 5].map((i) => <Star key={i} size={13} fill="currentColor" aria-hidden="true" />)}</div>
                <p>“{q}”</p>
                <strong>{n}</strong>
              </article>
            ))}
          </div>
        );

      case 'social_gallery':
        return (
          <div className={css.gallery} data-layout={section.layout}>
            {['@brand.look1', '@brand.look2', '@brand.look3', '@brand.look4'].map((h) => (
              <div key={h} className={css.galleryTile}>
                <Sparkles size={22} aria-hidden="true" />
                <span>{h}</span>
              </div>
            ))}
          </div>
        );

      case 'newsletter':
        return (
          <form
            className={css.newsletter}
            data-layout={section.layout}
            onSubmit={(e) => {
              e.preventDefault();
              onDemoSubmit?.(ar ? 'تم الاشتراك في النشرة البريدية (معاينة)' : 'Subscribed to newsletter (preview)');
            }}
          >
            <input type="email" placeholder={ar ? 'أدخل بريدك الإلكتروني' : 'Enter your email address'} required />
            <button type="submit" className={css.btnPrimary}>{ar ? 'اشترك' : 'Subscribe'}</button>
          </form>
        );

      case 'offers':
        return (
          <div className={css.offersGrid}>
            {[
              ['WELCOME15', ar ? 'خصم 15% على أول طلب' : '15% off first order'],
              ['FREESHIP', ar ? 'شحن مجاني للطلبات فوق 1000 ج.م' : 'Free shipping over EGP 1,000'],
            ].map(([code, desc]) => (
              <div key={code} className={css.offerCard}>
                <div>
                  <small><Tag size={13} aria-hidden="true" /> {ar ? 'عرض ترويجي' : 'Promo'}</small>
                  <strong>{code}</strong>
                  <span>{desc}</span>
                </div>
                <button
                  type="button"
                  className={css.btnOutline}
                  onClick={() => {
                    navigator.clipboard?.writeText(code).catch(() => {});
                    setCopiedCode(code);
                    setTimeout(() => setCopiedCode(false), 1800);
                  }}
                >
                  {copiedCode === code ? <Check size={14} /> : <Copy size={14} />}
                  {copiedCode === code ? (ar ? 'تم النسخ' : 'Copied') : (ar ? 'نسخ' : 'Copy')}
                </button>
              </div>
            ))}
          </div>
        );

      case 'faq': {
        const list = ar ? SAMPLE_FAQS.ar : SAMPLE_FAQS.en;
        return (
          <div className={css.faqList}>
            {list.map(([q, a], idx) => {
              const isOpen = section.layout === 'List' || openFaqs.includes(idx);
              return (
                <div key={q} className={css.faqItem}>
                  <button type="button" className={css.faqTrigger} aria-expanded={isOpen} onClick={() => toggleFaq(idx)}>
                    <span>{q}</span>
                    {section.layout !== 'List' && <ChevronDown size={16} aria-hidden="true" />}
                  </button>
                  {isOpen && <div className={css.faqBody}>{a}</div>}
                </div>
              );
            })}
          </div>
        );
      }

      case 'contact_form':
        return (
          <form
            className={css.contactForm}
            data-layout={section.layout}
            onSubmit={(e) => {
              e.preventDefault();
              onDemoSubmit?.(ar ? 'تم إرسال رسالتك (معاينة)' : 'Message submitted (preview)');
            }}
          >
            <label className={css.formField}><span>{ar ? 'الاسم' : 'Full name'} *</span><input type="text" required placeholder={ar ? 'الاسم الكامل' : 'Your name'} /></label>
            <label className={css.formField}><span>{ar ? 'البريد الإلكتروني' : 'Email'} *</span><input type="email" required placeholder="name@example.com" /></label>
            <label className={css.formField}><span>{ar ? 'رقم الهاتف' : 'Phone'}</span><input type="tel" placeholder="+20 100 000 0000" /></label>
            <label className={css.formField}><span>{ar ? 'الموضوع' : 'Topic'}</span><select><option>{ar ? 'استفسار عام' : 'General inquiry'}</option><option>{ar ? 'الطلبات والشحن' : 'Orders & shipping'}</option><option>{ar ? 'الاسترجاع' : 'Returns'}</option></select></label>
            <label className={`${css.formField} ${css.fullSpan}`}><span>{ar ? 'رسالتك' : 'Message'} *</span><textarea rows={3} required placeholder={ar ? 'اكتب رسالتك هنا...' : 'How can we help?'} /></label>
            <div className={css.fullSpan}>
              <button type="submit" className={css.btnPrimary}>{ar ? 'إرسال الرسالة' : 'Send message'}</button>
            </div>
          </form>
        );

      case 'store_locations':
        return (
          <div className={css.cardGrid} data-layout={section.layout}>
            {[
              [ar ? 'فرع مدينة نصر' : 'Nasr City Branch', ar ? 'القاهرة · يوميًا 10 ص - 10 م' : 'Cairo · Daily 10 AM – 10 PM'],
              [ar ? 'فرع التجمع الخامس' : 'New Cairo Branch', ar ? 'القاهرة · يوميًا 10 ص - 11 م' : 'Cairo · Daily 10 AM – 11 PM'],
              [ar ? 'فرع سموحة' : 'Smouha Branch', ar ? 'الإسكندرية · يوميًا 10 ص - 10 م' : 'Alexandria · Daily 10 AM – 10 PM'],
            ].map(([branch, hours]) => (
              <article key={branch} className={css.infoCard}>
                <span className={css.infoIcon}><MapPin size={18} aria-hidden="true" /></span>
                <h3>{branch}</h3>
                <p>{hours}</p>
                <small><Phone size={12} aria-hidden="true" /> +20 100 000 0000</small>
              </article>
            ))}
          </div>
        );

      case 'size_table':
        return (
          <div className={css.tableWrap}>
            <table className={css.dataTable} data-layout={section.layout}>
              <thead>
                <tr><th>{ar ? 'المقاس' : 'Size'}</th><th>{ar ? 'الصدر (سم)' : 'Chest (cm)'}</th><th>{ar ? 'الخصر (سم)' : 'Waist (cm)'}</th><th>{ar ? 'الطول (سم)' : 'Length (cm)'}</th></tr>
              </thead>
              <tbody>
                <tr><td>S</td><td>92</td><td>78</td><td>68</td></tr>
                <tr><td>M</td><td>98</td><td>84</td><td>70</td></tr>
                <tr><td>L</td><td>104</td><td>90</td><td>72</td></tr>
                <tr><td>XL</td><td>110</td><td>96</td><td>74</td></tr>
              </tbody>
            </table>
          </div>
        );

      case 'downloads':
        return (
          <div className={css.downloadList} data-layout={section.layout}>
            {[
              [ar ? 'كتالوج الموسم 2026' : 'Seasonal Lookbook 2026', 'PDF · 4.8 MB'],
              [ar ? 'دليل العناية بالمنتجات' : 'Product Care Guide', 'PDF · 1.2 MB'],
            ].map(([name, meta]) => (
              <div key={name} className={css.downloadRow}>
                <Download size={18} aria-hidden="true" />
                <div><strong>{name}</strong><small>{meta}</small></div>
                <button type="button" className={css.btnOutline}>{ar ? 'تحميل' : 'Download'}</button>
              </div>
            ))}
          </div>
        );

      case 'custom_columns': {
        const cols = parseColumnFractions(section.columnsRatio || section.layout);
        const blocks = section.blocks || [];
        return (
          <div className={css.customColumns} style={{ gridTemplateColumns: cols.join(' '), gap: `${section.contentGap ?? 16}px` }}>
            {cols.map((_, colIdx) => {
              const colBlocks = blocks.filter((b) => (b.column || 0) % cols.length === colIdx);
              return (
                <div key={colIdx} className={css.customColumn}>
                  {colBlocks.length ? (
                    colBlocks.map((b) => (
                      <BlockItem
                        key={b.id}
                        block={b}
                        ar={ar}
                        preview={preview}
                        accordionMode={page.accordionMode}
                        tabsMode={page.tabsMode}
                        catalog={sampleItems}
                        onDemoSubmit={onDemoSubmit}
                      />
                    ))
                  ) : (
                    <div className={css.emptyColumn}>{ar ? `العمود ${colIdx + 1} · أضف عناصر من لوحة Blocks` : `Column ${colIdx + 1} · Add blocks from inspector`}</div>
                  )}
                </div>
              );
            })}
          </div>
        );
      }

      case 'custom_section': {
        const blocks = section.blocks || [];
        return (
          <div className={css.customBlockStack} data-layout={section.layout} style={{ gap: `${section.contentGap ?? 14}px` }}>
            {blocks.length ? (
              blocks.map((b) => (
                <BlockItem
                  key={b.id}
                  block={b}
                  ar={ar}
                  preview={preview}
                  accordionMode={page.accordionMode}
                  tabsMode={page.tabsMode}
                  catalog={sampleItems}
                  onDemoSubmit={onDemoSubmit}
                />
              ))
            ) : (
              <div className={css.emptyColumn}>{ar ? 'أضف عناصر جاهزة من تبويب Blocks' : 'Add ready-made blocks from the Blocks tab'}</div>
            )}
          </div>
        );
      }

      default:
        return <p className={css.blockText}>{subtitle || title}</p>;
    }
  };

  return (
    <section
      id={section.id}
      className={css.section}
      style={sectionStyle(section, page.inherit, page.bgColor)}
      data-section-type={section.type}
      data-width={section.sectionWidth}
      data-selected={isSelected || undefined}
      data-anim={section.animation && section.animation !== 'None' ? section.animation : undefined}
      onClick={onSelectSection ? () => onSelectSection(section.id) : undefined}
    >
      {section.bgType === 'Image' && section.overlayOpacity > 0 && (
        <div
          className={css.overlay}
          style={{ background: section.overlayColor, opacity: Math.min(0.85, section.overlayOpacity / 100) }}
          aria-hidden="true"
        />
      )}
      <div className={css.sectionInner}>
        {headerBlock}
        {renderInner()}
      </div>
    </section>
  );
}

function PolicyArticle({ policy, ar }) {
  return (
    <article id={policy.id} className={css.policyArticle} dir={policy.isArabic ? 'rtl' : 'ltr'}>
      <header className={css.sectionHeader} style={{ textAlign: 'start' }}>
        <h2>{policy.name}</h2>
      </header>
      <div className={css.policyBody}>
        {policy.blocks?.length ? (
          policy.blocks.map((blk, i) => {
            if (blk.type === 'h') return <h3 key={i} className={css.policyHeading}>{blk.text}</h3>;
            if (blk.type === 'li') return <p key={i} className={css.policyBullet}>• {blk.text}</p>;
            return <p key={i}>{blk.text}</p>;
          })
        ) : (
          <p className={css.policyEmpty}>
            {ar || policy.isArabic
              ? 'لا يوجد نص محفوظ لهذه السياسة حتى الآن. أضف النص من صفحة Terms & conditions ليظهر هنا تلقائيًا.'
              : 'No text saved for this policy yet. Add its content in Terms & conditions to display it here automatically.'}
          </p>
        )}
      </div>
    </article>
  );
}

export default function CustomPageSurface({
  page,
  locale = 'en',
  mode = 'light',
  device = 'desktop',
  state = 'Filled',
  formFeedbackDemo = '',
  catalog = [],
  productBase = '', renderCard = undefined,
  policyContent = null,
  policyList = [],
  preview = false,
  selectedSectionId = null,
  onSelectSection = undefined,
  headerSlot = null,
  footerSlot = null,
  onBack = undefined,
  onRetry = undefined,
  storeName = 'STUDIO',
}) {
  const [activeAnchor, setActiveAnchor] = useState('');
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const [openPolicyIds, setOpenPolicyIds] = useState([]);

  const rootRef = useRef(null);
  useEffect(() => {
    if (!preview || !selectedSectionId) return;
    const element = rootRef.current?.querySelector('[data-selected="true"]');
    element?.scrollIntoView({ block: 'nearest' });
  }, [preview, selectedSectionId]);

  if (!page) return null;

  const ar = page.direction === 'RTL' || (page.direction !== 'LTR' && locale === 'ar');
  const activeFeedback = formFeedbackDemo || page.formFeedback || 'Inline';
  const showToast = feedbackMsg && activeFeedback === 'Toast';
  const showBanner = feedbackMsg && activeFeedback === 'Alert Banner';
  const showInline = feedbackMsg && activeFeedback === 'Inline';
  const showSuccess = feedbackMsg && activeFeedback === 'Success Screen';

  const visibleSections = (page.sections || []).filter((s) => s.visible && s.visibility !== 'Hide');

  const pageBgStyle =
    page.bgType === 'Gradient'
      ? { background: page.bgGradient }
      : page.bgType === 'Image' && safeUrl(page.bgImage)
        ? { backgroundImage: `url(${safeUrl(page.bgImage)})`, backgroundSize: 'cover' }
        : page.inherit
          ? undefined
          : { background: page.bgColor || page.background };

  const rootVars = !page.inherit
    ? {
        '--cp-accent': page.accent || '#60378c',
        '--cp-bg': page.background || '#ffffff',
        '--cp-text': page.textColor || '#261e31',
      }
    : undefined;

  const isAllPoliciesMode = page.policyMode === 'all' && Array.isArray(policyList) && policyList.length > 0;
  const effectivePolicyDisplay = page.policyDisplayMode || 'switch';

  const isStandalone = page.layout === 'Standalone' || page.navMode === 'Standalone';
  const showHeader = !preview && !isStandalone && page.headerMode !== 'Hidden';
  const showFooter = !isStandalone && page.footerMode !== 'Hidden';
  const navSourceCount = isAllPoliciesMode ? policyList.length : visibleSections.length;
  // Mutual exclusivity: horizontal (Section/Anchor) hides vertical Sidebar and vice versa.
  const showAnchorNav = !isStandalone && page.navMode === 'Section/Anchor' && navSourceCount > 0;
  const showSidebar = !isStandalone && page.navMode === 'Sidebar';
  const firstRichTextId = visibleSections.find((s) => s.type === 'rich_text')?.id || null;

  const renderState = () => {
    if (state === 'Loading') {
      return (
        <div className={css.stateBox} role="status">
          {page.loadingStyle === 'Spinner' ? (
            <LoaderCircle size={32} className={css.spin} aria-hidden="true" />
          ) : (
            <div className={css.skeleton}><div /><div /><div /></div>
          )}
          <p>{ar ? 'جارٍ تحميل الصفحة...' : 'Loading page...'}</p>
        </div>
      );
    }
    if (state === 'Empty') {
      return (
        <div className={css.stateBox}>
          <Info size={32} aria-hidden="true" />
          <h3>{ar ? 'لا يوجد محتوى لعرضه' : 'Nothing here yet'}</h3>
          <p>{ar ? 'أضف قسمًا أو أكثر لعرض محتوى الصفحة.' : 'Add one or more sections to populate this page.'}</p>
        </div>
      );
    }
    if (state === 'Error') {
      return (
        <div className={css.stateBox} data-tone="error">
          <AlertTriangle size={32} aria-hidden="true" />
          <h3>{ar ? 'حدث خطأ أثناء تحميل الصفحة' : 'Unable to load this page'}</h3>
          <p>{ar ? 'يرجى المحاولة مرة أخرى.' : 'Please try again in a moment.'}</p>
          <button type="button" className={css.btnPrimary} onClick={onRetry}>
            {ar ? 'إعادة المحاولة' : 'Retry'}
          </button>
        </div>
      );
    }
    if (state === 'Not found') {
      return (
        <div className={css.stateBox}>
          <FileQuestion size={36} aria-hidden="true" />
          <h3>404 · {ar ? 'الصفحة غير موجودة' : 'Page not found'}</h3>
          <p>{ar ? 'الصفحة التي تبحث عنها غير متاحة حاليًا.' : 'The page you are looking for is unavailable or moved.'}</p>
          <button type="button" className={css.btnPrimary} onClick={onBack}>
            {ar ? 'العودة للمتجر' : 'Back to store'}
          </button>
        </div>
      );
    }
    return null;
  };

  const sectionItems = visibleSections.map((s) => ({
        id: s.id,
        label:
          policyContent && s.id === firstRichTextId && policyContent.name
            ? policyContent.name
            : ar && s.titleAr
              ? s.titleAr
              : s.title || s.type,
      }));
  const navItems = isAllPoliciesMode ? [...policyList.map(p => ({id:p.id,label:p.name})), ...sectionItems] : sectionItems;
  const menuLabel = item => {
    const icons = [ShieldCheck, Truck, Star];
    const Icon = icons[policyList.findIndex(policy => policy.id === item.id)] || FileQuestion;
    const mode = String(page.menuStyle).toLowerCase();
    return <span style={{display:"inline-flex",alignItems:"center",gap:8}}>{mode !== "text" && <Icon size={16} aria-hidden="true"/>}{mode !== "icons" && item.label}</span>;
  };

  const currentNavId = navItems.some((item) => item.id === activeAnchor)
    ? activeAnchor
    : (isAllPoliciesMode && policyList.find(policy => policy.code && policy.code === policyContent?.code)?.id) || navItems[0]?.id || '';

  const jumpTo = (id) => {
    setActiveAnchor(id);
    if (sectionItems.some(item => item.id === id) || !isAllPoliciesMode || effectivePolicyDisplay === 'stack') {
      document.getElementById(id)?.scrollIntoView({ behavior: page.smoothScroll ? 'smooth' : 'auto', block: 'start' });
    } else if (effectivePolicyDisplay === 'accordion') {
      setOpenPolicyIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    }
  };

  const sidebar = showSidebar && (
    <aside className={css.sidebar} style={{ flexBasis: `${Math.max(15, Math.min(35, page.sidebarWidth || 24))}%` }} data-sticky={page.navSticky || undefined}>
      <strong>{isAllPoliciesMode ? (ar ? 'السياسات' : 'Store policies') : (ar ? 'في هذه الصفحة' : 'On this page')}</strong>
      <nav aria-label={ar ? 'روابط الصفحة' : 'Page navigation'}>
        {navItems.map((item) => (
          <button
            key={item.id}
            type="button"
            data-active={currentNavId === item.id || undefined}
            data-active-style={page.activeStyle}
            aria-label={item.label}
            onClick={() => jumpTo(item.id)}
          >
            {menuLabel(item)}
          </button>
        ))}
      </nav>
    </aside>
  );

  return (
    <div
      ref={rootRef}
      className={css.root}
      dir={ar ? 'rtl' : 'ltr'}
      data-mode={mode}
      data-device={device}
      data-layout={page.layout}
      data-reduced-motion={page.reducedMotion || undefined}
      data-focus-ring={page.focusHighlight !== false || undefined}
      style={{ ...rootVars, ...pageBgStyle }}
    >
      {page.scrollProgress && <div className={css.scrollProgress} aria-hidden="true"><span style={{ width: '42%' }} /></div>}

      {showHeader && (
        page.headerMode === 'Custom' ? (
          <div className={css.customHeader}>
            <strong>{storeName}</strong>
            <a href={preview ? '#store' : `/${locale}`} onClick={preview ? (e) => e.preventDefault() : undefined}>
              {ar ? 'العودة للمتجر' : 'Back to store'}
            </a>
          </div>
        ) : (
          headerSlot || (preview && (
            <div className={css.defaultHeader}>
              <strong>{storeName}</strong>
              <nav aria-label="Store">
                <span>{ar ? 'الرئيسية' : 'Home'}</span>
                <span>{ar ? 'الأقسام' : 'Shop'}</span>
                <span>{ar ? 'تواصل معنا' : 'Contact'}</span>
              </nav>
            </div>
          ))
        )
      )}

      {showAnchorNav && (
        <nav className={css.anchorBar} data-sticky={page.navSticky || undefined} aria-label="Section links">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              data-active={currentNavId === item.id || undefined}
              data-active-style={page.activeStyle}
              aria-label={item.label}
            onClick={() => jumpTo(item.id)}
            >
              {menuLabel(item)}
            </button>
          ))}
        </nav>
      )}

      <main
        className={css.main}
        style={{
          maxWidth: page.pageWidth === 'Full Width' ? '100%' : `${Math.max(600, Math.min(1920, page.maxWidth || 1280))}px`,
          paddingBlock: `${page.paddingY ?? 28}px`,
          paddingInline: `${page.paddingX ?? 24}px`,
        }}
      >
        {page.showBreadcrumb && state === 'Filled' && (
          <nav className={css.breadcrumb} aria-label="Breadcrumb">
            <span>{page.breadcrumbStyle !== 'Text' && <Home size={13} aria-hidden="true" />} {page.breadcrumbStyle !== 'Icons' && (ar ? 'الرئيسية' : 'Home')}</span>
            <ChevronRight size={13} aria-hidden="true" />
            <strong>{ar && page.titleAr ? page.titleAr : page.title || page.name}</strong>
          </nav>
        )}

        {page.showTitle && state === 'Filled' && (
          <header className={css.pageHeader}>
            <h1>{ar && page.titleAr ? page.titleAr : page.title || page.name}</h1>
            {(page.subtitle || page.subtitleAr) && <p>{ar && page.subtitleAr ? page.subtitleAr : page.subtitle}</p>}
          </header>
        )}

        {showBanner && (
          <div className={css.alertBanner} role="status">
            <CheckCircle2 size={16} aria-hidden="true" />
            <span>{feedbackMsg}</span>
            <button type="button" onClick={() => setFeedbackMsg('')}>×</button>
          </div>
        )}

        {showToast && (
          <div className={css.toastDemo} role="status">
            <CheckCircle2 size={16} aria-hidden="true" />
            <span>{feedbackMsg}</span>
            <button type="button" onClick={() => setFeedbackMsg('')}>×</button>
          </div>
        )}

        {state !== 'Filled' ? (
          renderState()
        ) : showSuccess ? (
          <div className={css.stateBox} data-tone="success">
            <CheckCircle2 size={40} aria-hidden="true" />
            <h3>{ar ? 'تم الإرسال بنجاح' : 'Submission received'}</h3>
            <p>{feedbackMsg}</p>
            <button type="button" className={css.btnPrimary} onClick={() => setFeedbackMsg('')}>
              {ar ? 'العودة للصفحة' : 'Back to page'}
            </button>
          </div>
        ) : (
          <div className={css.bodyShell} data-sidebar={showSidebar ? (page.sidebarPosition === 'Right' ? 'right' : 'left') : undefined} data-split={page.layout === 'Split' || undefined}>
            {showSidebar && page.sidebarPosition !== 'Right' && sidebar}
            <div className={css.sectionsFlow} style={{ gap: `${page.sectionGap ?? 24}px` }}>
              {isAllPoliciesMode && (
                effectivePolicyDisplay === 'accordion' ? (
                  <div className={css.faqList}>
                    {policyList.map((policy, idx) => {
                      const isOpen = openPolicyIds.length ? openPolicyIds.includes(policy.id) : idx === 0;
                      return (
                        <div key={policy.id} className={css.faqItem}>
                          <button
                            type="button"
                            className={css.faqTrigger}
                            aria-expanded={isOpen}
                            onClick={() =>
                              setOpenPolicyIds((prev) => {
                                const base = prev.length ? prev : [policyList[0].id];
                                if (base.includes(policy.id)) return base.filter((id) => id !== policy.id);
                                return page.accordionMode === 'Multiple Open' ? [...base, policy.id] : [policy.id];
                              })
                            }
                          >
                            <span>{policy.name}</span>
                            <ChevronDown size={16} aria-hidden="true" />
                          </button>
                          {isOpen && (
                            <div className={css.faqBody}>
                              <PolicyArticle policy={policy} ar={ar} />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : effectivePolicyDisplay === 'stack' ? (
                  policyList.map((policy) => (
                    <section key={policy.id} className={css.policyCard}>
                      <PolicyArticle policy={policy} ar={ar} />
                    </section>
                  ))
                ) : (
                  (() => {
                    const activePolicy = policyList.find((p) => p.id === currentNavId) || policyList[0];
                    return (
                      <section className={css.policyCard}>
                        <PolicyArticle policy={activePolicy} ar={ar} />
                      </section>
                    );
                  })()
                )
              )}
              {visibleSections.length ? (
                visibleSections.map((sec) => (
                  <SectionRenderer
                    key={sec.id}
                    section={sec}
                    ar={ar}
                    preview={preview}
                    catalog={catalog}
                    productBase={productBase} renderCard={renderCard} locale={locale}
                    page={page}
                    policyContent={policyContent}
                    isFirstRichText={sec.id === firstRichTextId}
                    selectedSectionId={selectedSectionId}
                    onSelectSection={onSelectSection}
                    onDemoSubmit={(msg) => setFeedbackMsg(msg)}
                  />
                ))
              ) : !isAllPoliciesMode && (
                <div className={css.stateBox}>
                  <Info size={28} aria-hidden="true" />
                  <h3>{ar ? 'صفحة فارغة' : 'Empty page canvas'}</h3>
                  <p>{ar ? 'أضف أقسامًا من تبويب Sections لبناء صفحتك.' : 'Add sections from the Sections tab to build your page.'}</p>
                </div>
              )}
              {showInline && (
                <div className={css.inlineFeedback} role="status">
                  <CheckCircle2 size={15} aria-hidden="true" /> {feedbackMsg}
                </div>
              )}
            </div>
            {showSidebar && page.sidebarPosition === 'Right' && sidebar}
          </div>
        )}
      </main>

      {page.stickyCta && (
        <div className={css.stickyCta} data-pos={page.stickyCtaPos || 'Bottom'}>
          <button type="button" className={css.btnPrimary}>
            {page.stickyCtaText || (ar ? 'تسوق الآن' : 'Shop now')}
          </button>
        </div>
      )}

      {page.backToTop && (
        <button
          type="button"
          className={css.backToTop}
          aria-label={ar ? 'العودة للأعلى' : 'Back to top'}
          onClick={() => document.querySelector(`.${css.root}`)?.scrollIntoView({ behavior: page.smoothScroll ? 'smooth' : 'auto' })}
        >
          <ArrowUp size={16} aria-hidden="true" />
        </button>
      )}

      {showFooter && footerSlot}
    </div>
  );
}

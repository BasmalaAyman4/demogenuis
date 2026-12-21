'use client';
import { useState } from 'react';
import {
  UserRound,
  Truck,
  CreditCard,
  ClipboardCheck,
  Check,
  ShoppingCart,
  Gift,
  ShieldCheck,
  Headphones,
  Award,
  ArrowRight,
  ChevronDown,
  X,
  Plus,
  MessageSquare,
} from 'lucide-react';
import { cartQuantity, subtotal } from './commerceModel.mjs';
import css from './CommerceSurface.module.css';

export function Steps({ sections, step, style }) {
  const icons = [UserRound, Truck, CreditCard, ClipboardCheck];
  if (style === 'Progress bar') {
    return (
      <div className={css.progressWrap}>
        <div className={css.progressHead}>
          <b>{sections[step]?.[1]}</b>
          <small>
            {step + 1} / {sections.length}
          </small>
        </div>
        <div className={css.progressTrack}>
          <div
            className={css.progressFill}
            style={{ width: `${Math.round(((step + 1) / Math.max(1, sections.length)) * 100)}%` }}
          />
        </div>
      </div>
    );
  }
  return (
    <ol className={css.steps} data-style={style}>
      {sections.map(([key, title], i) => {
        const Icon = i < step ? Check : icons[i] || ClipboardCheck;
        return (
          <li
            key={key}
            aria-current={step === i ? 'step' : undefined}
            data-active={step === i}
            data-done={i < step}
          >
            <span>{i < step || style === 'Icons' ? <Icon size={14} /> : i + 1}</span>
            <small>{title}</small>
          </li>
        );
      })}
    </ol>
  );
}

export function Coupon({ mode, tx, voucher, preview }) {
  const [code, set] = useState('');
  const [message, notify] = useState('');
  const [statusKind, setStatusKind] = useState('info');
  const [busy, wait] = useState(false);
  if (mode === 'Hidden' || (!preview && !voucher?.enabled && !voucher?.current)) return null;
  if (voucher?.current) {
    return (
      <div className={css.applied}>
        <span>
          <Check size={14} /> <b>{voucher.current.code}</b> {tx('applied', 'مُفعّل')}
        </span>
        <button
          type="button"
          aria-label={tx('Remove coupon', 'حذف الكوبون')}
          onClick={() => {
            voucher.clear();
            notify('');
          }}
        >
          <X size={13} />
        </button>
      </div>
    );
  }
  async function apply() {
    if (!code.trim() || busy) return;
    if (preview) {
      setStatusKind('success');
      notify(tx('Preview only. Codes are checked in the store.', 'للمعاينة فقط. يتم التحقق من الكوبون داخل المتجر.'));
      return;
    }
    wait(true);
    try {
      const ok = await voucher.apply(code.trim());
      if (!ok) {
        setStatusKind('error');
        notify(tx('Invalid coupon code', 'كود الخصم غير صالح'));
      }
    } finally {
      wait(false);
    }
  }
  const field = (
    <div className={css.coupon} data-separate={mode === 'Separate section'}>
      {mode === 'Separate section' && <strong className={css.subLabel}>{tx('Discount Code', 'كود الخصم')}</strong>}
      <div className={css.couponRow}>
        <input
          aria-label={tx('Coupon code', 'كود الخصم')}
          value={code}
          placeholder={tx('Coupon code', 'أدخل كود الخصم')}
          onChange={(e) => {
            set(e.target.value);
            notify('');
          }}
          maxLength={80}
        />
        <button type="button" disabled={busy || !code.trim()} onClick={apply}>
          {mode === 'Separate section' ? tx('Apply discount', 'تطبيق الخصم') : tx('Apply', 'تطبيق')}
        </button>
      </div>
      {message && (
        <small role="status" className={css.couponMsg} data-kind={statusKind}>
          {statusKind === 'success' ? '✓ ' : statusKind === 'error' ? '✕ ' : ''}
          {message}
        </small>
      )}
    </div>
  );
  if (mode === 'Expandable') {
    return (
      <details className={css.couponDetails}>
        <summary>
          <span>{tx('Have a coupon code?', 'هل لديك كود خصم؟')}</span>
          <ChevronDown size={15} />
        </summary>
        {field}
      </details>
    );
  }
  return field;
}

export function Counter({ mode, zero, count, total, locale, animation = 'None' }) {
  if (!count && !zero) return null;
  if (mode === 'Cart total') {
    return (
      <span className={css.counterValue} data-anim={animation}>
        {total.toLocaleString(locale === 'ar' ? 'ar-EG' : 'en-EG', {
          style: 'currency',
          currency: 'EGP',
          maximumFractionDigits: 0,
        })}
      </span>
    );
  }
  if (mode === 'Text counter') {
    return (
      <span className={css.counterValue} data-anim={animation}>
        {locale === 'ar' ? 'السلة' : 'Cart'} ({count})
      </span>
    );
  }
  return (
    <span className={css.badge} data-anim={animation}>
      {count > 99 ? '99+' : count}
    </span>
  );
}

export function CounterPreview({ t, locale, lines }) {
  return (
    <span className={css.counter} data-anim={t.iconAnimation}>
      <ShoppingCart size={20} />
      <Counter
        mode={t.counter}
        zero={t.zero}
        count={cartQuantity(lines, t.count)}
        total={subtotal(lines)}
        locale={locale}
        animation={t.iconAnimation}
      />
    </span>
  );
}

export function LoaderState({ style = 'Skeleton', label }) {
  if (style === 'Spinner') {
    return (
      <div className={css.loaderBox} role="status">
        <span className={css.spinner} aria-hidden="true" />
        <small>{label}</small>
      </div>
    );
  }
  if (style === 'Progress bar') {
    return (
      <div className={css.loaderBox} role="status">
        <div className={css.progressTrack}>
          <div className={`${css.progressFill} ${css.progressIndeterminate}`} />
        </div>
        <small>{label}</small>
      </div>
    );
  }
  return (
    <div className={css.skeletonList} role="status" aria-label={label}>
      {[0, 1].map((i) => (
        <div key={i} className={css.skeletonRow}>
          <div className={css.skeletonThumb} />
          <div className={css.skeletonLines}>
            <span style={{ width: '58%' }} />
            <span style={{ width: '36%' }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function FreeShippingBar({ t, amount, money, ar, tx }) {
  const target = Math.max(0, Number(t.freeShippingTarget) || 0);
  if (!target) return null;
  const remaining = Math.max(0, target - amount);
  const pct = Math.min(100, Math.round((amount / target) * 100));
  const raw = ar ? t.freeShippingTextAr || t.freeShippingText : t.freeShippingText;
  const message =
    remaining > 0
      ? (raw || tx('You are {amount} away from FREE shipping!', 'متبقي {amount} للشحن المجاني!')).replace(
          '{amount}',
          money(remaining),
        )
      : tx('Congratulations! You unlocked FREE shipping.', 'مبروك! حصلت على شحن مجاني.');
  return (
    <div className={css.progressCard} data-reached={remaining === 0}>
      <p>{message}</p>
      <div className={css.progressTrack}>
        <div className={css.progressFill} style={{ width: `${pct}%` }} />
      </div>
      <div className={css.progressMeta}>
        <span>{money(amount)}</span>
        <span>{money(target)}</span>
      </div>
    </div>
  );
}

export function OfferProgressBar({ t, count, ar, tx }) {
  const target = Math.max(2, Number(t.offerTargetQty) || 3);
  const filled = Math.min(target, count);
  const remaining = Math.max(0, target - filled);
  const title = (ar ? t.offerTextAr : t.offerText) || tx('Buy 3 & Get 20% OFF', 'اشترِ 3 قطع واحصل على خصم 20%');
  return (
    <div className={css.extraCard}>
      <strong className={css.extraTitle}>{title}</strong>
      <div className={css.offerGrid} style={{ gridTemplateColumns: `repeat(${Math.min(target, 5)}, minmax(0, 1fr))` }}>
        {Array.from({ length: Math.min(target, 5) }, (_, i) => {
          const done = i < filled;
          return (
            <div key={i} className={css.offerSlot} data-done={done}>
              {done ? <Check size={14} /> : <Plus size={14} />}
              <small>
                {tx('Item', 'قطعة')} {i + 1}
              </small>
            </div>
          );
        })}
      </div>
      <small className={css.offerHint}>
        {remaining > 0
          ? tx(`Add ${remaining} more eligible item${remaining > 1 ? 's' : ''} to unlock your offer!`, `أضف ${remaining} قطعة أخرى لتفعيل العرض!`)
          : tx('Offer unlocked!', 'تم تفعيل العرض!')}
      </small>
    </div>
  );
}

export function ProductStrip({ title, products = [], layout = 'Grid', money, tx, fbt = false, onAdd }) {
  if (!products.length) return null;
  return (
    <div className={css.extraCard}>
      <div className={css.extraHead}>
        <strong className={css.extraTitle}>{title}</strong>
        {layout === 'Carousel' && <small>{tx('View more →', 'عرض المزيد ←')}</small>}
      </div>
      <div className={css.recGrid} data-layout={layout} data-fbt={fbt}>
        {products.slice(0, fbt ? 3 : 4).map((p, i) => (
          <div key={p.itemCode || p.id || i} className={css.recCard}>
            <div className={css.recThumb}>
              {p.productPic ? <img src={p.productPic} alt="" /> : <ShoppingCart size={20} />}
            </div>
            <b>{p.itemName || p.itemCode}</b>
            <small>{money(p.price)}</small>
            {onAdd && !fbt && (
              <button type="button" className={css.recAdd} onClick={() => onAdd(p)}>
                + {tx('Add', 'أضف')}
              </button>
            )}
          </div>
        ))}
      </div>
      {fbt && (
        <button type="button" className={css.actionSecondary} onClick={() => onAdd?.(products[0])}>
          {tx('Add selected items to cart', 'إضافة الأصناف المختارة للسلة')}
        </button>
      )}
    </div>
  );
}

export function SavedForLaterSection({ items = [], money, tx, onMove, onRemove }) {
  if (!items.length) return null;
  return (
    <div className={css.extraCard}>
      <strong className={css.extraTitle}>
        {tx('Saved for Later', 'محفوظ للشراء لاحقاً')} ({items.length})
      </strong>
      <div className={css.savedList}>
        {items.map((p) => (
          <div key={p.id} className={css.savedRow}>
            {p.productPic && <img src={p.productPic} alt="" />}
            <div className={css.savedBody}>
              <b>{p.itemName || p.itemCode}</b>
              <small>{[p.colorName, p.sizeName].filter(Boolean).join(' / ')}</small>
              <strong>{money(p.price)}</strong>
              <div className={css.savedActions}>
                <button type="button" className={css.actionSmall} onClick={() => onMove?.(p)}>
                  {tx('Move to Cart', 'نقل للسلة')}
                </button>
                <button type="button" className={css.linkBtn} onClick={() => onRemove?.(p.id)}>
                  {tx('Remove', 'حذف')}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function GiftOptionsSection({ t, wrapped, onToggleWrap, giftNote, onNoteChange, money, tx }) {
  const showMsg = t.giftMessage && (!t.giftMessageConditional || wrapped || !t.giftWrapping);
  if (!t.giftWrapping && !t.giftMessage) return null;
  return (
    <div className={css.extraCard}>
      {t.giftWrapping && (
        <label className={css.giftCard} data-selected={wrapped}>
          <span className={css.giftIcon} aria-hidden="true">
            <Gift size={22} />
          </span>
          <span className={css.giftBody}>
            <b>{tx('Add Gift Wrapping', 'إضافة تغليف هدية')}</b>
            <small>{tx('Make your order extra special', 'اجعل طلبك مميزاً كهدية')}</small>
            <strong>
              {Number(t.giftWrapPrice) > 0 ? money(t.giftWrapPrice) : tx('FREE', 'مجاني')}
            </strong>
          </span>
          <input type="checkbox" checked={wrapped} onChange={(e) => onToggleWrap(e.target.checked)} />
        </label>
      )}
      {showMsg && (
        <label className={css.noteField}>
          <span>{tx('Add a Gift Message', 'رسالة الهدية')}</span>
          <textarea
            rows={2}
            value={giftNote}
            onChange={(e) => onNoteChange(e.target.value)}
            placeholder={tx('Write your personal message here...', 'اكتب رسالتك هنا...')}
          />
          <small>{tx('Optional', 'اختياري')}</small>
        </label>
      )}
    </div>
  );
}

export function OrderNotesSection({ value, onChange, tx }) {
  return (
    <label className={`${css.extraCard} ${css.noteField}`}>
      <span>{tx('Order Notes', 'ملاحظات الطلب')}</span>
      <textarea
        rows={2}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={tx('Add any special instructions for your order...', 'أضف أي تعليمات خاصة بطلبك...')}
      />
      <small>{tx('Optional', 'اختياري')}</small>
    </label>
  );
}

export function DeliveryReturnsSection({ returnsUrl, accordion = false, tx }) {
  const rows = [
    {
      title: tx('Delivery Information', 'معلومات التوصيل'),
      desc: tx('Estimated delivery: 2-4 business days', 'مدة التوصيل المتوقعة: 2-4 أيام عمل'),
    },
    {
      title: tx('Returns & Exchange Policy', 'سياسة الاستبدال والاسترجاع'),
      desc: tx('View our store return policy', 'اطّلع على سياسة الاسترجاع الخاصة بالمتجر'),
    },
  ];
  return (
    <div className={css.infoStack}>
      {rows.map((r) =>
        accordion ? (
          <details key={r.title} className={css.infoAccordion}>
            <summary>
              <b>{r.title}</b>
              <ChevronDown size={15} />
            </summary>
            <small>{r.desc}</small>
          </details>
        ) : (
          <a
            key={r.title}
            className={css.infoCard}
            href={/^https:\/\//i.test(returnsUrl) ? returnsUrl : undefined}
            target={/^https:\/\//i.test(returnsUrl) ? '_blank' : undefined}
            rel="noreferrer"
          >
            <span>
              <b>{r.title}</b>
              <small>{r.desc}</small>
            </span>
            <ArrowRight size={15} />
          </a>
        ),
      )}
    </div>
  );
}

export function StoreServicesSection({ checkout = false, supportUrl, tx }) {
  if (checkout) {
    return (
      <div className={css.infoStack}>
        <a
          className={css.infoCard}
          href={/^https:\/\//i.test(supportUrl) ? supportUrl : undefined}
          target={/^https:\/\//i.test(supportUrl) ? '_blank' : undefined}
          rel="noreferrer"
        >
          <span>
            <b>{tx('Need Help?', 'تحتاج مساعدة؟')}</b>
            <small>{tx('Contact customer service', 'تواصل مع خدمة العملاء')}</small>
          </span>
          <ArrowRight size={15} />
        </a>
        <div className={css.infoCard}>
          <span>
            <b>{tx('Chat with us', 'تحدث معنا')}</b>
            <small>{tx('Get help completing your order', 'مساعدة فورية لإتمام طلبك')}</small>
          </span>
          <MessageSquare size={15} />
        </div>
      </div>
    );
  }
  const items = [
    { Icon: ShieldCheck, label: tx('Secure payment', 'دفع آمن') },
    { Icon: Headphones, label: tx('Customer support', 'دعم العملاء') },
    { Icon: Award, label: tx('Quality guarantee', 'ضمان الجودة') },
  ];
  return (
    <div className={css.servicesGrid}>
      {items.map(({ Icon, label }) => (
        <div key={label} className={css.serviceCard}>
          <Icon size={18} />
          <small>{label}</small>
        </div>
      ))}
    </div>
  );
}

export function TrustBadgesRow({ tx }) {
  const items = [
    { Icon: Check, label: tx('Secure Payment', 'دفع آمن') },
    { Icon: ShieldCheck, label: tx('Data Protection', 'حماية البيانات') },
    { Icon: Award, label: tx('Quality Guarantee', 'ضمان الجودة') },
  ];
  return (
    <div className={css.servicesGrid}>
      {items.map(({ Icon, label }) => (
        <div key={label} className={css.serviceCard}>
          <Icon size={16} />
          <small>{label}</small>
        </div>
      ))}
    </div>
  );
}

export function CustomInfoSection({ t, ar, tx }) {
  const title = (ar ? t.customTitleAr : t.customTitle) || tx('Discover the edit', 'اكتشف التشكيلة المختارة');
  const body = (ar ? t.customBodyAr : t.customBody) || tx('A collection curated for you.', 'مجموعة مختارة خصيصاً لك.');
  return (
    <div className={css.extraCard}>
      <div className={css.customSplit}>
        <div className={css.customContent}>
          <strong className={css.extraTitle}>{title}</strong>
          <small>{body}</small>
          {t.customAccordion && (
            <details className={css.customDetails}>
              <summary>{tx('Details & inspiration', 'تفاصيل إضافية')}</summary>
              <small>{tx('Custom content section controlled from the builder.', 'قسم مخصص يمكن تعديله من منشئ الصفحات.')}</small>
            </details>
          )}
        </div>
      </div>
    </div>
  );
}

export function InvoiceRequestSection({ enabled, onToggle, tx }) {
  return (
    <div className={css.extraCard}>
      <label className={css.checkCard}>
        <input type="checkbox" checked={enabled} onChange={(e) => onToggle(e.target.checked)} />
        <span>
          <b>{tx('Request Business Invoice', 'طلب فاتورة للشركة')}</b>
          <small>{tx('Add company name and tax ID', 'أضف اسم الشركة والرقم الضريبي')}</small>
        </span>
      </label>
      {enabled && (
        <div className={css.invoiceGrid}>
          <label>
            {tx('Company Name', 'اسم الشركة')}
            <input type="text" placeholder={tx('Enter company name', 'أدخل اسم الشركة')} />
          </label>
          <label>
            {tx('Tax ID', 'الرقم الضريبي')}
            <input type="text" placeholder={tx('Enter tax id', 'أدخل الرقم الضريبي')} />
          </label>
        </div>
      )}
    </div>
  );
}

export function MarketingConsentSection({ checked, onChange, tx }) {
  return (
    <label className={`${css.extraCard} ${css.checkCard}`}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span>
        <b>{tx('Keep me updated', 'أبلغني بالعروض الجديدة')}</b>
        <small>{tx('Receive offers and exclusive promotions · Optional', 'استلم العروض الحصرية والتخفيضات · اختياري')}</small>
      </span>
    </label>
  );
}

export function PaymentBadgesRow({ visa = false, wallet = false, tx }) {
  const methods = [tx('CASH', 'نقداً')];
  if (visa) methods.unshift(tx('CARD', 'بطاقة'));
  if (wallet) methods.push(tx('WALLET', 'محفظة'));
  return (
    <div className={css.paymentBadges}>
      <small>{tx('Available payment methods', 'طرق الدفع المتاحة')}</small>
      <b>{methods.join(' · ')}</b>
    </div>
  );
}

export function PopularCategories({ tx }) {
  const cats = [
    tx('New In', 'وصل حديثاً'),
    tx('Basics', 'الأساسيات'),
    tx('Accessories', 'الإكسسوارات'),
  ];
  return (
    <div className={css.categoryChips}>
      {cats.map((c) => (
        <span key={c}>{c}</span>
      ))}
    </div>
  );
}

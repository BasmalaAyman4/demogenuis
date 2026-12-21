'use client';
import { useEffect, useState, useRef } from 'react';
import {
  ShoppingBag,
  CheckCircle,
  X,
  Lock,
  ArrowRight,
  ArrowLeft,
  AlertTriangle,
  Clock,
  RefreshCw,
  ShoppingCart,
} from 'lucide-react';
import { PaymentChoices, DeliveryChoices } from './CheckoutChoices';
import {
  Steps,
  Coupon,
  LoaderState,
  FreeShippingBar,
  OfferProgressBar,
  ProductStrip,
  SavedForLaterSection,
  GiftOptionsSection,
  OrderNotesSection,
  DeliveryReturnsSection,
  StoreServicesSection,
  TrustBadgesRow,
  CustomInfoSection,
  InvoiceRequestSection,
  MarketingConsentSection,
  PaymentBadgesRow,
  PopularCategories,
} from './CommerceExtras';
import { QuantityStepper } from './QuantityStepper';
import { subtotal } from './commerceModel.mjs';
import css from './CommerceSurface.module.css';

export default function CommerceSurface({
  t,
  page,
  items = [],
  catalog = [],
  device,
  locale = 'en',
  theme = 'light',
  storeName = 'STUDIO',
  slots = {},
  choices = {},
  coupon = null,
  totals = {},
  busy = false,
  error = '',
  state = '',
  actions = {},
  orderNo,
  receipt = null,
  initialStep = 0,
}) {
  const cart = page === 'cart';
  const ar = t.direction === 'RTL' ? true : t.direction === 'LTR' ? false : locale === 'ar';
  const tx = (en, a) => (ar ? a : en);
  const [screen, resize] = useState('desktop');
  const [step, go] = useState(initialStep);
  const [removeId, askRemove] = useState(null);
  const [undoItem, setUndoItem] = useState(null);
  const [savedItems, setSavedItems] = useState([]);
  const [wrapped, setWrapped] = useState(false);
  const [giftNote, setGiftNote] = useState('');
  const [orderNote, setOrderNote] = useState('');
  const [invoiceOn, setInvoiceOn] = useState(!!t.invoiceRequest);
  const [marketing, setMarketing] = useState(false);
  const [itemNoteDrafts, setItemNoteDrafts] = useState({});
  const form = useRef(null);
  const undoTimer = useRef(null);
  const dialog = useRef(null);

  useEffect(() => {
    if (device) return;
    const check = () => resize(innerWidth < 768 ? 'mobile' : innerWidth < 1024 ? 'tablet' : 'desktop');
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, [device]);

  useEffect(() => () => clearTimeout(undoTimer.current), []);

  const size = device || screen;
  const layout = t[size];
  const mobile = size === 'mobile';
  const overlay = ['Drawer', 'Modal', 'Mini cart'].includes(layout);
  const summary = mobile ? t.mobileSummary : t.summary;
  const money = (n) =>
    Number(n).toLocaleString(ar ? 'ar-EG' : 'en-EG', {
      currency: 'EGP',
      style: 'currency',
      maximumFractionDigits: 0,
    });
  const text = (key) => t[key + (ar ? 'Ar' : '')] || t[key] || '';
  const title = cart ? tx('Your Shopping Bag', 'سلة التسوق') : tx('Checkout', 'إتمام الطلب');

  const baseSections = [
    ['contact', tx('Contact Information', 'بيانات التواصل')],
    ['address', tx('Delivery & Address', 'التوصيل والعنوان')],
    ['payment', tx('Payment Method', 'طريقة الدفع')],
  ];
  const sections = !cart && t.review ? [...baseSections, ['review', tx('Review Order', 'مراجعة الطلب')]] : baseSections;

  const multi = layout === 'Multi-step';
  const accordion = layout === 'Accordion';
  const staged = multi || accordion;
  const table = cart && t.itemStyle === 'Table';
  const end = t.removePosition === 'End of row';
  const selected = items.find((p) => p.id === removeId);
  const isUpdating = state === 'updating' || busy;
  const isBlockedBtn = state === 'unavailable' || state === 'validation';

  const removeMode = t.removeMode || (t.confirm === false ? 'Remove immediately' : 'Ask first');

  function requestRemove(p) {
    if (removeMode === 'Remove immediately') {
      actions.remove?.(p.id);
      return;
    }
    if (removeMode === 'Allow undo') {
      setUndoItem(p);
      actions.remove?.(p.id);
      clearTimeout(undoTimer.current);
      undoTimer.current = setTimeout(() => setUndoItem(null), Math.max(2, Number(t.toastDuration) || 4) * 1000);
      return;
    }
    askRemove(p.id);
    const el = dialog.current;
    if (!el) return;
    const frame = el.closest('[data-commerce-preview]');
    if (frame) {
      const rect = frame.getBoundingClientRect();
      const top = Math.max(0, rect.top);
      const bottom = Math.min(innerHeight, rect.bottom);
      Object.assign(el.style, {
        left: rect.left + 'px',
        top: top + 'px',
        width: rect.width + 'px',
        height: bottom - top + 'px',
      });
    }
    el.showModal();
  }

  function handleSaveForLater(p) {
    setSavedItems((old) => (old.some((x) => x.id === p.id) ? old : [...old, p]));
    actions.remove?.(p.id);
  }

  const ratioValue =
    { Portrait: '4/5', Square: '1/1', Landscape: '4/3', Original: 'auto' }[t.imageRatio] || '4/5';

  const renderCartItemRow = (p) => {
    const button = cart && (
      <button
        className={css.remove}
        type="button"
        aria-label={tx('Remove', 'حذف')}
        title={tx('Remove', 'حذف')}
        disabled={isUpdating}
        onClick={() => requestRemove(p)}
      >
        {t.removeStyle !== 'Text' && <X size={14} />}
        {t.removeStyle !== 'Icon' && <span>{tx('Remove', 'حذف')}</span>}
      </button>
    );
    const variant = [
      p.colorName && [tx('Color', 'اللون'), p.colorName],
      p.sizeName && [tx('Size', 'المقاس'), p.sizeName],
    ].filter(Boolean);
    const origPrice = Number(p.originalPrice || 0);
    const hasDiscount = origPrice > Number(p.price);
    const discountPct = hasDiscount ? Math.round(((origPrice - Number(p.price)) / origPrice) * 100) : 0;

    const unitPriceBlock = (t.unit || (!cart && t.orderItems !== 'Compact')) && (
      <div className={css.priceLine}>
        {t.unit && <strong>{money(p.price)}</strong>}
        {t.compare && (hasDiscount || (!!device && cart)) && (
          <del className={css.comparePrice}>{money(hasDiscount ? origPrice : Math.round(Number(p.price) * 1.25))}</del>
        )}
        {t.badge && (hasDiscount || (!!device && cart)) && (
          <span className={css.discountBadge}>-{hasDiscount ? discountPct : 20}%</span>
        )}
      </div>
    );

    const product = (
      <div className={css.product} data-img-pos={t.imagePosition || 'Auto'}>
        {t.images && p.productPic && (
          <div className={css.thumbWrap} style={{ aspectRatio: ratioValue }}>
            <img
              alt=""
              src={p.productPic}
              style={{ objectFit: t.imageFit === 'Contain' ? 'contain' : 'cover' }}
            />
          </div>
        )}
        <div className={css.name}>
          {cart && t.brand && <span className={css.brandTag}>{p.brandName || storeName}</span>}
          <b>
            {p.itemName || p.itemCode}
            {!cart && t.qtyDisplay !== 'Badge' && <span className={css.inlineQty}> × {p.quantity}</span>}
            {!cart && t.qtyDisplay === 'Badge' && <span className={css.qtyBadge}>{p.quantity}</span>}
          </b>
          {t.sku && <small className={css.sku}>SKU: {p.itemCode}</small>}
          {t.variants && variant.length > 0 && (
            <small className={css.variants} data-style={t.variantStyle}>
              {variant.map(([label, value]) => (
                <span key={label}>
                  {t.variantStyle !== 'Badges' && `${label}: `}
                  {value}
                </span>
              ))}
            </small>
          )}
          {!table && t.pricePosition !== 'End of row' && cart && unitPriceBlock}
          {!cart && t.orderItems === 'Detailed' && (
            <small className={css.mutedMeta}>
              {money(p.price)} × {p.quantity}
            </small>
          )}
          {cart && t.stock && (
            <small className={css.stockLabel} data-low={p.stock != null && p.stock < 5}>
              {p.stock != null && p.stock < 5
                ? tx(`Only ${p.stock} left`, `متبقي ${p.stock} فقط`)
                : tx('In stock', 'متوفر في المخزون')}
            </small>
          )}
          {cart && (t.editItem || t.saveForLater || t.removePosition === 'Below product name') && (
            <div className={css.itemMetaActions}>
              {t.editItem && (
                <button type="button" className={css.metaBtn}>
                  {tx('Edit', 'تعديل')}
                </button>
              )}
              {t.saveForLater && (
                <button type="button" className={css.metaBtn} onClick={() => handleSaveForLater(p)}>
                  {tx('Save for later', 'حفظ للاحقاً')}
                </button>
              )}
              {t.removePosition === 'Below product name' && button}
            </div>
          )}
          {cart && t.itemNotes && (
            <input
              type="text"
              className={css.itemNoteInput}
              placeholder={tx('Item note (e.g. Gift-ready)', 'ملاحظة على المنتج')}
              value={itemNoteDrafts[p.id] || ''}
              onChange={(e) => setItemNoteDrafts((old) => ({ ...old, [p.id]: e.target.value }))}
            />
          )}
        </div>
        {t.removePosition === 'Next to product' && button}
      </div>
    );

    const quantity = cart && (
      <div className={css.quantity}>
        {t.quantity === 'Dropdown' ? (
          <select
            aria-label={tx('Quantity', 'الكمية')}
            disabled={isUpdating}
            value={p.quantity}
            onChange={(e) => actions.update?.(p.id, +e.target.value)}
          >
            {Array.from({ length: Math.max(10, Math.min(999, p.quantity + 5)) }, (_, i) => (
              <option key={i}>{i + 1}</option>
            ))}
          </select>
        ) : t.quantity === 'Number field' ? (
          <input
            key={p.quantity}
            type="number"
            min="1"
            max="999"
            disabled={isUpdating}
            aria-label={tx('Quantity', 'الكمية')}
            defaultValue={p.quantity}
            onBlur={(e) => {
              const n = +e.target.value;
              e.target.value = String(p.quantity);
              if (n !== p.quantity && n > 0 && Number.isSafeInteger(n) && n <= 999)
                actions.update?.(p.id, n);
            }}
          />
        ) : (
          <fieldset disabled={isUpdating}>
            <QuantityStepper value={p.quantity} stock={999} onChange={(n) => actions.update?.(p.id, n)} />
          </fieldset>
        )}
      </div>
    );

    const totalCol = (!cart || t.subtotal) && (
      <div className={css.itemTotalCol}>
        {cart && t.pricePosition === 'End of row' && unitPriceBlock}
        <b className={css.lineTotal}>{money(p.price * p.quantity)}</b>
        {!table && end && cart && t.removeStyle === 'Text' && button}
      </div>
    );

    if (table) {
      return (
        <tr key={p.id}>
          <td>{product}</td>
          {t.unit && <td data-label={tx('Price', 'السعر')}>{money(p.price)}</td>}
          <td>{quantity}</td>
          {t.subtotal && <td data-label={tx('Total', 'الإجمالي')}>{money(p.price * p.quantity)}</td>}
          {end && <td>{button}</td>}
        </tr>
      );
    }

    return (
      <article
        key={p.id}
        className={css.item}
        data-item={cart ? t.itemStyle : t.orderItems === 'Compact' ? 'Compact' : 'Summary'}
        data-img-pos={t.imagePosition || 'Auto'}
      >
        {product}
        {quantity}
        {totalCol}
        {end && cart && t.removeStyle !== 'Text' && button}
      </article>
    );
  };

  const rows = items.map(renderCartItemRow);
  const products = table ? (
    <table className={css.table}>
      <thead>
        <tr>
          <th>
            {tx('Product', 'المنتج')}
            {t.sku && ' / SKU'}
          </th>
          {t.unit && <th>{tx('Price', 'السعر')}</th>}
          <th>{tx('Qty', 'الكمية')}</th>
          {t.subtotal && <th>{tx('Total', 'الإجمالي')}</th>}
          {end && <th aria-label={tx('Remove', 'حذف')} />}
        </tr>
      </thead>
      <tbody>{rows}</tbody>
    </table>
  ) : (
    rows
  );

  const recProducts = catalog.length ? catalog : items;
  const info = (at) =>
    t.placement === at && (text('note') || t.banner) ? (
      <div className={css.promoBanner}>
        <div className={css.promoText}>
          {text('note') && <p>{text('note')}</p>}
          {t.banner && (
            <span className={css.promoCta}>{tx('Explore now', 'اكتشف الآن')}</span>
          )}
        </div>
        {/^https:\/\//i.test(t.banner) && <img src={t.banner} alt="" />}
      </div>
    ) : null;

  const amount = subtotal(items);
  const wrapFee = t.giftWrapping && wrapped ? Math.max(0, Number(t.giftWrapPrice) || 0) : 0;
  const voucherDisc = Number(totals.discount || 0);
  const shippingAmt = totals.finalShipping != null ? Number(totals.finalShipping) : null;
  const taxAmt = t.showTaxes && device ? Math.round(amount * 0.14) : 0;
  const feeAmt = t.showFees && device ? 20 : 0;
  const creditAmt = !cart && t.showStoreCredit && device ? Math.min(300, amount) : 0;
  const computedTotal = Math.max(
    0,
    (totals.total ?? amount + (shippingAmt ?? 0) - voucherDisc) + wrapFee + taxAmt + feeAmt,
  );
  const amountDue = Math.max(0, computedTotal - creditAmt);

  const totalRow = (label, value, strong = false) => (
    <div className={css.sumRow} data-strong={strong} data-price-align={t.priceAlignment || 'End'}>
      <span>{label}</span>
      <b>{value}</b>
    </div>
  );

  const summaryItemsBlock = !cart ? (
    t.orderItems === 'Collapsible' ? (
      <details className={css.collapsibleItems}>
        <summary>
          {tx(`Your Items (${items.reduce((n, p) => n + p.quantity, 0)})`, `المنتجات (${items.reduce((n, p) => n + p.quantity, 0)})`)}
        </summary>
        <div className={css.summaryItems}>{products}</div>
      </details>
    ) : (
      <div className={css.summaryItems}>{products}</div>
    )
  ) : null;

  const details = (
    <>
      {summaryItemsBlock}
      {t.showCount &&
        totalRow(
          tx('Items', 'عدد القطع'),
          `${items.reduce((n, p) => n + p.quantity, 0)}`,
        )}
      {totalRow(tx('Subtotal', 'المجموع الفرعي'), money(amount))}
      {voucherDisc > 0 && totalRow(tx('Discount', 'الخصم'), `− ${money(voucherDisc)}`)}
      {wrapFee > 0 && totalRow(tx('Gift wrapping', 'تغليف الهدية'), money(wrapFee))}
      {totalRow(
        tx('Shipping', 'الشحن'),
        shippingAmt == null
          ? tx('Calculated at checkout', 'يُحسب عند إتمام الطلب')
          : shippingAmt === 0
            ? tx('FREE', 'مجاني')
            : money(shippingAmt),
      )}
      {taxAmt > 0 && totalRow(tx('Taxes (est.)', 'الضرائب التقديرية'), money(taxAmt))}
      {feeAmt > 0 && totalRow(tx('Service fee', 'رسوم إضافية'), money(feeAmt))}
      {t.coupon && t.coupon !== 'Hidden' && (
        <Coupon mode={t.coupon} tx={tx} voucher={coupon} preview={!!device} />
      )}
      {t.showSavings && (voucherDisc > 0 || !!device) && (
        <div className={css.savingsPill}>
          ✓ {tx(`You saved ${money(voucherDisc > 0 ? voucherDisc : 150)}`, `وفّرت ${money(voucherDisc > 0 ? voucherDisc : 150)}`)}
        </div>
      )}
      {!cart && (
        <div className={css.summaryChoicesMeta}>
          {totalRow(
            tx('Delivery', 'التوصيل'),
            choices.pickup ? tx('Store Pickup', 'الاستلام من الفرع') : tx('Standard Delivery', 'التوصيل القياسي'),
          )}
          {totalRow(
            tx('Payment', 'الدفع'),
            choices.method === 2
              ? tx('Credit / Debit Card', 'بطاقة ائتمان / فيزا')
              : choices.method === 3
                ? tx('Digital Wallet', 'المحفظة الإلكترونية')
                : tx('Cash on Delivery', 'الدفع عند الاستلام'),
          )}
        </div>
      )}
      {creditAmt > 0 && totalRow(tx('Store credit applied', 'رصيد المتجر'), `− ${money(creditAmt)}`)}
    </>
  );

  const summaryTitle = tx('Order Summary', 'ملخص الطلب');

  const ctaBaseText = () => {
    if (isUpdating) return tx('Processing Order…', 'جارٍ المعالجة…');
    if (isBlockedBtn) return tx('Review cart issues', 'راجع مشاكل السلة');
    if (!cart && staged && step < sections.length - 1) return tx('Continue', 'متابعة');
    if (!cart && t.dynamicButtonText) {
      if (choices.method === 2) return tx('Proceed to Payment', 'متابعة للدفع');
      if (choices.pickup) return tx('Confirm Pickup Order', 'تأكيد الاستلام من الفرع');
    }
    return text('action');
  };

  const renderCtaButton = () => (
    <button
      type="button"
      disabled={isUpdating || isBlockedBtn || (!device && choices.method === 2 && !slots.member && (!staged || step === 2))}
      className={css.action}
      data-btn-style={t.buttonStyle || 'Standard'}
      data-blocked={isBlockedBtn}
      onClick={proceed}
    >
      {t.buttonStyle === 'With icon' && <Lock size={14} />}
      <span>{ctaBaseText()}</span>
      {t.buttonStyle === 'With total' && (
        <strong className={css.btnTotal}>
          {money(amountDue)} {ar ? <ArrowLeft size={14} /> : <ArrowRight size={14} />}
        </strong>
      )}
    </button>
  );

  const proceed = () => {
    if (!cart && form.current) {
      const invalid = [...form.current.querySelectorAll('input,select,textarea')].find(
        (x) => !x.closest('[hidden]') && !x.checkValidity(),
      );
      if (invalid) {
        invalid.reportValidity();
        return;
      }
      if (staged && step === 1 && !choices.pickup && slots.member && !slots.addressSelected) {
        actions.missingAddress?.();
        return;
      }
    }
    if (!cart && staged && step < sections.length - 1) {
      go(step + 1);
      return;
    }
    actions.submit?.();
  };

  const renderHeader = () => {
    if (!cart && t.headerStyle === 'Logo only') {
      return (
        <header className={css.minimalHeader} data-style="logo">
          <strong className={css.brandWordmark}>{storeName}</strong>
        </header>
      );
    }
    if (!cart && t.headerStyle === 'Standard') {
      return (
        <header className={css.minimalHeader} data-style="standard">
          <strong className={css.brandWordmark}>{storeName}</strong>
          <nav className={css.headerLinks}>
            <span>{tx('Shop', 'المتجر')}</span>
            <span>{tx('Collections', 'التشكيلات')}</span>
            <span>{tx('New In', 'وصل حديثاً')}</span>
          </nav>
          <button type="button" className={css.headerBackBtn} onClick={actions.back}>
            {tx('Bag', 'السلة')} ({items.reduce((n, p) => n + p.quantity, 0)})
          </button>
        </header>
      );
    }
    if (overlay) {
      const closeBtn = (
        <button
          type="button"
          className={css.closeBtn}
          data-style={t.closeStyle || 'Icon'}
          aria-label={tx('Close', 'إغلاق')}
          onClick={actions.back}
        >
          <X size={18} />
        </button>
      );
      return (
        <div className={css.overlayHead} data-close-pos={t.closePosition || 'End'}>
          {t.closePosition === 'Start' && closeBtn}
          <h1>{title}</h1>
          {t.closePosition !== 'Start' && closeBtn}
        </div>
      );
    }
    return (
      <>
        <header className={css.minimalHeader}>
          <button type="button" className={css.headerBackBtn} onClick={actions.back}>
            {ar ? '→' : '←'} {cart ? tx('Continue shopping', 'متابعة التسوق') : tx('Back to cart', 'العودة للسلة')}
          </button>
          <strong className={css.brandWordmark}>{storeName}</strong>
          <span className={css.headerRightMeta}>
            {cart
              ? `${tx('Bag', 'السلة')} (${items.reduce((n, p) => n + p.quantity, 0)})`
              : tx('Checkout', 'إتمام الطلب')}
          </span>
        </header>
       {/*  <div className={css.pageTitleRow}>
          <h1>{title}</h1>
          {t.showContinueShopping && cart && (
            <button type="button" className={css.linkBtn} onClick={actions.back}>
              {tx('Continue shopping →', 'متابعة التسوق ←')}
            </button>
          )}
        </div> */}
      </>
    );
  };

  const renderThankYou = () => {
    const paymentStatusLabel =
      choices.method === 2
        ? tx('Payment pending', 'الدفع قيد التأكيد')
        : tx('Pay on delivery', 'الدفع عند الاستلام');
    const summaryCard = (
      <div className={css.box}>
        <h2>{tx('Order Summary', 'ملخص الطلب')}</h2>
        {t.showReceipt && <div className={css.summaryItems}>{products}</div>}
        {totalRow(tx('Subtotal', 'المجموع الفرعي'), money(amount))}
        {shippingAmt != null && totalRow(tx('Shipping', 'الشحن'), money(shippingAmt))}
        {totalRow(tx('Order Total', 'إجمالي الطلب'), money(computedTotal), true)}
      </div>
    );
    const metaBlocks = (
      <div className={css.thankMetaStack}>
        {t.showDeliveryInfo && (
          <div className={css.infoCard}>
            <span>
              <b>{tx('Estimated Delivery', 'موعد التوصيل المتوقع')}</b>
              <small>{choices.pickup ? tx('Ready for branch pickup', 'جاهز للاستلام من الفرع') : tx('2-4 business days', '2-4 أيام عمل')}</small>
            </span>
          </div>
        )}
        {t.showCustomerInfo && (
          <div className={css.infoCard}>
            <span>
              <b>{tx('Delivery Address', 'عنوان التوصيل')}</b>
              <small>{tx('Cairo, Nasr City', 'القاهرة، مدينة نصر')}</small>
            </span>
          </div>
        )}
        {t.showPaidBy && (
          <div className={css.infoCard}>
            <span>
              <b>{tx('Payment Method', 'طريقة الدفع')}</b>
              <small>
                {choices.method === 2 ? tx('Credit / Debit Card', 'بطاقة ائتمان / فيزا') : tx('Cash on Delivery', 'الدفع عند الاستلام')}
                {' · '}
                <em className={css.paymentStatusTag} data-method={choices.method}>
                  {paymentStatusLabel}
                </em>
              </small>
            </span>
          </div>
        )}
      </div>
    );
    return (
      <div className={css.thankWrap} data-thanks={t.thanks}>
        <header className={css.minimalHeader} data-style="logo">
          <strong className={css.brandWordmark}>{storeName}</strong>
        </header>
        {t.thanks === 'Split' ? (
          <div className={css.thankSplit}>
            <div className={css.thankPrimary}>
              <div className={css.thankCheck}>
                <CheckCircle size={28} />
              </div>
              <h1>{text('success')}</h1>
              {t.showNumber && (
                <p className={css.orderNoText}>
                  {tx('Order', 'طلب')} #{orderNo || 'GS-10258'}
                </p>
              )}
              {t.showDate && (
                <small className={css.mutedMeta}>
                  {tx('Order Date:', 'تاريخ الطلب:')}{' '}
                  {receipt?.date || new Date().toLocaleDateString(ar ? 'ar-EG' : 'en-EG')}
                </small>
              )}
              {metaBlocks}
              <div className={css.thankActions}>
                {t.showTrackOrder && (
                  <button type="button" className={css.action} onClick={actions.home}>
                    {tx('Track Your Order', 'تتبع طلبك')}
                  </button>
                )}
                <button type="button" className={css.actionSecondary} onClick={actions.home}>
                  {tx('Continue Shopping', 'متابعة التسوق')}
                </button>
                {t.showInvoiceBtn && (
                  <button type="button" className={css.actionSecondary}>
                    {tx('View Invoice', 'عرض الفاتورة')}
                  </button>
                )}
                {t.guestCreateAccount && !slots.member && (
                  <button type="button" className={css.linkBtn}>
                    {tx('Create an Account to track faster', 'أنشئ حساباً لمتابعة طلباتك بسهولة')}
                  </button>
                )}
              </div>
            </div>
            {summaryCard}
          </div>
        ) : (
          <div className={css.thankCentered} data-compact={t.thanks === 'Compact'}>
            <div className={css.thankCheck}>
              <CheckCircle size={32} />
            </div>
            <h1>{text('success')}</h1>
            {t.showNumber && (
              <p className={css.orderNoText}>
                {tx('Order', 'طلب')} #{orderNo || 'GS-10258'}
              </p>
            )}
            {t.showDate && (
              <small className={css.mutedMeta}>
                {tx('Order Date:', 'تاريخ الطلب:')}{' '}
                {receipt?.date || new Date().toLocaleDateString(ar ? 'ar-EG' : 'en-EG')}
              </small>
            )}
            {t.thanks !== 'Compact' && metaBlocks}
            {t.thanks === 'Detailed' && summaryCard}
            <div className={css.thankActions}>
              {t.showTrackOrder && (
                <button type="button" className={css.action} onClick={actions.home}>
                  {tx('Track Your Order', 'تتبع طلبك')}
                </button>
              )}
              <button type="button" className={t.showTrackOrder ? css.actionSecondary : css.action} onClick={actions.home}>
                {tx('Continue Shopping', 'متابعة التسوق')}
              </button>
              {t.showInvoiceBtn && (
                <button type="button" className={css.actionSecondary}>
                  {tx('View Invoice', 'عرض الفاتورة')}
                </button>
              )}
              {t.guestCreateAccount && !slots.member && (
                <button type="button" className={css.linkBtn}>
                  {tx('Create an Account', 'إنشاء حساب')}
                </button>
              )}
            </div>
          </div>
        )}
        {t.showRecommended && (
          <ProductStrip
            title={tx('You may also like', 'قد يعجبك أيضاً')}
            products={recProducts}
            layout="Grid"
            money={money}
            tx={tx}
          />
        )}
      </div>
    );
  };

  const renderSpecialState = () => {
    if (state === 'loading') {
      return <LoaderState style={t.loader} label={tx('Loading…', 'جارٍ التحميل…')} />;
    }
    if (state === 'blocked') {
      return (
        <div className={css.stateCard}>
          <ShoppingBag size={36} />
          <h2>{tx('Please sign in first', 'يجب تسجيل الدخول أولاً')}</h2>
          <p>{tx('Sign in to review your items and complete your order.', 'سجّل الدخول لمراجعة سلتك وإتمام طلبك.')}</p>
          <button className={css.action} onClick={actions.login}>
            {tx('Sign in', 'تسجيل الدخول')}
          </button>
        </div>
      );
    }
    if (state === 'error') {
      return (
        <div className={css.stateCard} data-kind="error" role="alert">
          <AlertTriangle size={34} />
          <h2>{cart ? tx('Unable to update your cart', 'تعذّر تحديث السلة') : tx('Unable to Complete Checkout', 'تعذّر إتمام الطلب')}</h2>
          <p>{error || tx('Please review details or try again.', 'يرجى المحاولة مرة أخرى.')}</p>
          <button className={css.actionSecondary} onClick={actions.retry}>
            <RefreshCw size={14} /> {tx('Try Again', 'إعادة المحاولة')}
          </button>
        </div>
      );
    }
    if (state === 'processing') {
      return (
        <div className={css.stateCard} data-kind="info" role="status">
          <span className={css.spinner} aria-hidden="true" />
          <h2>{tx('Processing Order', 'جارٍ تنفيذ الطلب')}</h2>
          <p>{tx('Please wait while we process your order.', 'يرجى الانتظار بينما نؤكد طلبك.')}</p>
          <div className={css.progressTrack}>
            <div className={`${css.progressFill} ${css.progressIndeterminate}`} />
          </div>
        </div>
      );
    }
    if (state === 'payment-processing') {
      return (
        <div className={css.stateCard} data-kind="blue" role="status">
          <span className={css.spinner} aria-hidden="true" />
          <h2>{tx('Processing Your Payment', 'جارٍ تنفيذ الدفع')}</h2>
          <p>{tx('Please wait for the payment result.', 'يرجى انتظار نتيجة بوابة الدفع.')}</p>
          <div className={css.progressTrack}>
            <div className={`${css.progressFill} ${css.progressIndeterminate}`} />
          </div>
        </div>
      );
    }
    if (state === 'payment-pending') {
      return (
        <div className={css.stateCard} data-kind="warn" role="status">
          <Clock size={34} />
          <h2>{tx('Payment Pending', 'الدفع بانتظار التأكيد')}</h2>
          <p>{tx('Your payment is awaiting confirmation. Do not pay again.', 'عملية الدفع قيد المراجعة والتأكيد.')}</p>
          <button className={css.action} onClick={actions.retry}>
            {tx('Check Payment Status', 'تحقق من حالة الدفع')}
          </button>
        </div>
      );
    }
    if (state === 'payment-failed') {
      return (
        <div className={css.stateCard} data-kind="error" role="alert">
          <X size={34} />
          <h2>{tx('Payment Failed', 'تعذّر إتمام الدفع')}</h2>
          <p>{tx('We could not complete your payment.', 'لم نتمكن من إتمام عملية الدفع.')}</p>
          <button className={css.actionSecondary} onClick={actions.retry}>
            {tx('Try Again', 'إعادة المحاولة')}
          </button>
          <small>{tx('Change Payment Method when available', 'يمكنك اختيار طريقة دفع أخرى')}</small>
        </div>
      );
    }
    if (state === 'updated') {
      return (
        <div className={css.stateCard} data-kind="success" role="status">
          <CheckCircle size={32} />
          <h2>{tx('Quantity updated successfully', 'تم تحديث الكمية بنجاح')}</h2>
          <p>{tx('Your cart has been updated.', 'تم تحديث محتويات السلة.')}</p>
        </div>
      );
    }
    return null;
  };

  const renderEmpty = () => (
    <div className={css.emptyWrap}>
      <div className={css.emptyCenter}>
        {/^https:\/\//i.test(t.emptyImage) ? (
          <img className={css.emptyImg} src={t.emptyImage} alt="" />
        ) : (
          <div className={css.emptyIconCircle}>
            <ShoppingBag size={36} />
          </div>
        )}
        <h2>{text('empty') || tx('Your cart is empty', 'سلتك فارغة')}</h2>
        {text('emptyDescription') && <p>{text('emptyDescription')}</p>}
        <button className={css.action} onClick={actions.home}>
          {text('shop') || tx('Continue shopping', 'متابعة التسوق')}
        </button>
      </div>
      {t.emptyShowCategories && <PopularCategories tx={tx} />}
      {t.emptyShowProducts && (
        <ProductStrip
          title={tx('Popular products', 'المنتجات الرائجة')}
          products={recProducts}
          layout="Grid"
          money={money}
          tx={tx}
        />
      )}
      {t.emptyShowRecent && (
        <ProductStrip
          title={tx('Recently viewed', 'شوهدت مؤخراً')}
          products={recProducts}
          layout="Compact"
          money={money}
          tx={tx}
        />
      )}
      {t.emptyShowBanner && info('Under products')}
    </div>
  );

  const renderSummaryAside = () => (
    <aside
      className={css.summaryCard}
      data-summary={summary}
      data-pinned={!!t.pinned && summary === 'Sidebar'}
    >
      {summary === 'Collapsible' ? (
        <details className={css.summaryCollapsible}>
          <summary>
            <span>{summaryTitle}</span>
            <b>{money(amountDue)}</b>
          </summary>
          <div className={css.summaryBody}>{details}</div>
        </details>
      ) : summary === 'Sticky bottom' ? (
        <div className={css.stickyBottomBar}>
          <div className={css.stickyTotal}>
            <small>{shippingAmt == null ? tx('Estimated total', 'الإجمالي التقديري') : tx('Order total', 'إجمالي الطلب')}</small>
            <b>{money(amountDue)}</b>
          </div>
          {renderCtaButton()}
        </div>
      ) : (
        <>
          <h2>{summaryTitle}</h2>
          <div className={css.summaryBody}>{details}</div>
          <div className={css.grandTotal}>
            <span>{shippingAmt == null ? tx('Estimated total', 'الإجمالي التقديري') : tx('Order Total', 'إجمالي الطلب')}</span>
            <b>{money(amountDue)}</b>
          </div>
        </>
      )}
      {error && <p role="alert" className={css.inlineError}>{error}</p>}
      {summary !== 'Sticky bottom' && renderCtaButton()}
     
      {/* {t.showPaymentBadges && cart && (
        <PaymentBadgesRow visa={!!choices.visa} wallet={!!choices.wallet} tx={tx} />
      )} */}
      {info('Under summary')}
    </aside>
  );

  const special = renderSpecialState();

  const panel = (
    <div
      className={css.panel}
      data-layout={layout}
      data-form={t.form}
      data-payment={t.method}
      data-motion={t.motion || 'Slide'}
      data-drawer-pos={t.drawer || 'Auto'}
      style={{
        ...(layout === 'Drawer' ? { maxWidth: `${t.drawerWidth || 440}px` } : {}),
        ...(layout === 'Modal' ? { maxWidth: `${t.modalWidth || 670}px` } : {}),
      }}
    >
      {state === 'success' ? (
        renderThankYou()
      ) : (
        <>
          {renderHeader()}
          {special || (!items.length ? (
            renderEmpty()
          ) : (
            <div
              className={css.grid}
              data-side={!mobile && !overlay && summary === 'Sidebar'}
              data-side-pos={t.summarySide || 'Right'}
              style={
                !mobile && !overlay && summary === 'Sidebar'
                  ? {
                      gridTemplateColumns:
                        t.summarySide === 'Left'
                          ? `${t.summaryWidth || 35}% minmax(0, 1fr)`
                          : `minmax(0, 1fr) ${t.summaryWidth || 35}%`,
                    }
                  : undefined
              }
            >
              <div className={css.main}>
                {cart && t.freeShippingBar && (
                  <FreeShippingBar t={t} amount={amount} money={money} ar={ar} tx={tx} />
                )}
                {cart && t.showOfferBar && (
                  <OfferProgressBar
                    t={t}
                    count={items.reduce((n, p) => n + p.quantity, 0)}
                    ar={ar}
                    tx={tx}
                  />
                )}
                {info('Above products')}

                {state === 'updating' && (
                  <div className={css.stateBanner} data-kind="info" role="status">
                    <span className={css.spinnerSmall} /> {tx('Updating quantity…', 'جارٍ تحديث الكمية…')}
                  </div>
                )}
                {state === 'unavailable' && (
                  <div className={css.stateBanner} data-kind="error" role="alert">
                    <AlertTriangle size={15} /> {tx('This item is no longer available. Please remove it to continue.', 'هذا الصنف لم يعد متاحاً. احذفه للمتابعة.')}
                  </div>
                )}
                {state === 'validation' && (
                  <div className={css.stateBanner} data-kind="warn" role="alert">
                    <AlertTriangle size={15} />{' '}
                    {cart
                      ? tx('Only 1 item available in stock. Please update quantity.', 'المتاح في المخزون قطعة واحدة فقط. يرجى تعديل الكمية.')
                      : t.validationStyle === 'Error summary'
                        ? tx('Please review: Delivery address is incomplete · Please select a payment method.', 'يرجى مراجعة: عنوان التوصيل غير مكتمل · اختر طريقة الدفع.')
                        : tx('Please review the highlighted fields.', 'يرجى مراجعة الحقول المطلوبة.')}
                  </div>
                )}

                {cart ? (
                  <>
                    <div className={css.box} data-table={table} data-plain={t.itemStyle === 'Cards'}>
                      {products}
                    </div>
                    {savedItems.length > 0 && (
                      <SavedForLaterSection
                        items={savedItems}
                        money={money}
                        tx={tx}
                        onMove={(p) => setSavedItems((old) => old.filter((x) => x.id !== p.id))}
                        onRemove={(id) => setSavedItems((old) => old.filter((x) => x.id !== id))}
                      />
                    )}
                    {t.giftWrapping || t.giftMessage ? (
                      <GiftOptionsSection
                        t={t}
                        wrapped={wrapped}
                        onToggleWrap={setWrapped}
                        giftNote={giftNote}
                        onNoteChange={setGiftNote}
                        money={money}
                        tx={tx}
                      />
                    ) : null}
                    {t.orderNotes && (
                      <OrderNotesSection value={orderNote} onChange={setOrderNote} tx={tx} />
                    )}
                    {t.showRecommended && (
                      <ProductStrip
                        title={tx('You may also like', 'قد يعجبك أيضاً')}
                        products={recProducts}
                        layout={t.recommendedLayout}
                        money={money}
                        tx={tx}
                      />
                    )}
                    {t.showFbt && (
                      <ProductStrip
                        title={tx('Frequently Bought Together', 'يُشترى معاً عادةً')}
                        products={recProducts}
                        layout="Grid"
                        money={money}
                        tx={tx}
                        fbt
                      />
                    )}
                    {t.showRecentlyViewed && (
                      <ProductStrip
                        title={tx('Recently Viewed', 'شوهدت مؤخراً')}
                        products={recProducts}
                        layout="Compact"
                        money={money}
                        tx={tx}
                      />
                    )}
                   {/*  {t.showDeliveryReturns && (
                      <DeliveryReturnsSection returnsUrl={t.returns} tx={tx} />
                    )} */}
                    {t.showStoreServices && (
                      <StoreServicesSection supportUrl={t.support} tx={tx} />
                    )}
                    {t.showCustomSection && <CustomInfoSection t={t} ar={ar} tx={tx} />}
                  </>
                ) : (
                  <>
                    {multi && t.progress && (
                      <Steps sections={sections} step={step} style={t.progressStyle || 'Numbers'} />
                    )}
                    <div ref={form} className={css.main}>
                      {sections.map(([key, label], i) => {
                        const isDone = staged && i < step;
                        return (
                          <div key={key} className={css.box} hidden={multi && step !== i} data-done={isDone}>
                            {accordion ? (
                              <button
                                type="button"
                                className={css.accordionHead}
                                disabled={i > step}
                                onClick={() => go(i)}
                              >
                                <span>
                                  {isDone ? '✓ ' : `${i + 1}. `}
                                  {label}
                                </span>
                                <small>{isDone ? tx('Edit', 'تعديل') : ''}</small>
                              </button>
                            ) : key !== 'address' || !slots.member || choices.pickup ? (
                              <div className={css.sectionHead}>
                                <h2>{label}</h2>
                              </div>
                            ) : null}
                            <div hidden={staged && step !== i} data-fields={key}>
                              {key === 'address' && text('delivery') && <p className={css.deliveryNote}>{text('delivery')}</p>}
                              {key === 'address' ? (
                                <DeliveryChoices
                                  locale={locale}
                                  layout={t.deliveryLayout}
                                  shippingFee={shippingAmt}
                                  showIcon={t.showDeliveryIcon}
                                  showEstimate={t.showDeliveryEstimate}
                                  showBadge={t.showDeliveryBadge}
                                  branchLayout={t.branchLayout}
                                  showScheduled={t.showScheduledDelivery}
                                  preview={!!device}
                                  {...choices}
                                >
                                  {slots.address}
                                </DeliveryChoices>
                              ) : key === 'payment' ? (
                                <PaymentChoices
                                  locale={locale}
                                  layout={t.method}
                                  showIcon={t.showPaymentIcon}
                                  showDescription={t.showPaymentDescription}
                                  showBadge={t.showPaymentBadge}
                                  {...choices}
                                  {...slots.payment}
                                  preview={!!device}
                                />
                              ) : key === 'review' ? (
                                <div className={css.reviewStepBox}>
                                  <p>{tx('Review your items, delivery method, and payment before placing the order.', 'راجع منتجاتك وطريقة التوصيل والدفع قبل تأكيد الطلب.')}</p>
                                  <div className={css.summaryItems}>{products}</div>
                                </div>
                              ) : (
                                slots[key]
                              )}
                              {key === 'payment' && t.terms && /^https:\/\//i.test(t.termsUrl) && (
                                <label className={css.termsRow}>
                                  <input type="checkbox" required />
                                  <span>
                                    {tx('I agree to the', 'أوافق على')}{' '}
                                    <a href={t.termsUrl} target="_blank" rel="noreferrer">
                                      {tx('store terms & conditions', 'شروط وأحكام المتجر')}
                                    </a>
                                  </span>
                                </label>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    {staged && step > 0 && (
                      <button type="button" className={css.actionSecondary} onClick={() => go(step - 1)}>
                        {tx('Back', 'السابق')}
                      </button>
                    )}
                    {t.orderNotes && (
                      <OrderNotesSection value={orderNote} onChange={setOrderNote} tx={tx} />
                    )}
                    {(t.giftWrapping || t.giftMessage) && (
                      <GiftOptionsSection
                        t={t}
                        wrapped={wrapped}
                        onToggleWrap={setWrapped}
                        giftNote={giftNote}
                        onNoteChange={setGiftNote}
                        money={money}
                        tx={tx}
                      />
                    )}
                    {t.invoiceRequest && (
                      <InvoiceRequestSection enabled={invoiceOn} onToggle={setInvoiceOn} tx={tx} />
                    )}
                    {t.marketingConsent && (
                      <MarketingConsentSection checked={marketing} onChange={setMarketing} tx={tx} />
                    )}
                  {/*   {t.showDeliveryReturns && (
                      <DeliveryReturnsSection returnsUrl={t.returns} accordion tx={tx} />
                    )} */}
                    {t.showStoreServices && (
                      <StoreServicesSection checkout supportUrl={t.support} tx={tx} />
                    )}
{/*                     {t.showTrustBadges && <TrustBadgesRow tx={tx} />}
 */}                    {t.showCustomSection && <CustomInfoSection t={t} ar={ar} tx={tx} />}
                  </>
                )}
                {info('Under products')}
              </div>
              {renderSummaryAside()}
            </div>
          ))}
          {!cart && t.footerStyle !== 'Hidden' && (
            <footer className={css.footerBar} data-style={t.footerStyle || 'Minimal'}>
             {/*  <small>
                <Lock size={11} /> {tx('Secure checkout', 'دفع آمن ومشفر')} · © {storeName}
              </small> */}
              {t.footerStyle === 'Standard' && (
                <div className={css.footerLinks}>
                  <span>{tx('Privacy', 'الخصوصية')}</span>
                  <span>{tx('Returns', 'الاسترجاع')}</span>
                  <span>{tx('Support', 'الدعم')}</span>
                </div>
              )}
            </footer>
          )}
        </>
      )}
      {undoItem && (
        <div className={css.undoToast} role="status" data-pos={t.toastPosition || 'Top'}>
          <span>{tx('Item removed from cart', 'تم حذف المنتج من السلة')}</span>
          <button type="button" onClick={() => setUndoItem(null)}>
            {tx('Undo', 'تراجع')}
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div
      className={css.root}
      data-overlay={overlay}
      data-shade={t.shade || 'Soft'}
      data-drawer-pos={t.drawer || 'Auto'}
      data-preview={!!device}
      data-theme={theme}
      dir={ar ? 'rtl' : 'ltr'}
      data-outline={t.outline}
      style={{
        '--paper':
          theme === 'dark'
            ? '#161b18'
            : t.inherit
              ? 'var(--site-bg, #ffffff)'
              : t.background,
        '--surface-soft':
          theme === 'dark'
            ? '#1f2622'
            : '#f6f7f5',
        '--ink':
          theme === 'dark'
            ? '#f0f4f1'
            : t.inherit
              ? 'var(--site-text, #1a1f1c)'
              : t.color,
        '--muted': theme === 'dark' ? '#9ea8a1' : '#646e68',
        '--line': theme === 'dark' ? '#313c35' : '#dce1dd',
        '--tone': t.inherit ? 'var(--site-primary, var(--accent, #1b4332))' : t.accent,
        '--tone-soft':
          theme === 'dark'
            ? 'rgba(45, 106, 79, 0.25)'
            : 'color-mix(in srgb, var(--tone) 8%, var(--paper))',
        '--space': ({ Compact: 10, Comfortable: 16, Spacious: 24 }[t.spacing] || 16) + 'px',
        '--curve': t.round ? `${t.radius ?? 10}px` : '0px',
        '--button': t.button === 'Pill' ? '40px' : t.button === 'Square' ? '0px' : '6px',
        '--limit':
          t.width === 'Narrow'
            ? '820px'
            : t.width === 'Wide'
              ? '1440px'
              : t.width === 'Full width'
                ? 'none'
                : '1120px',
      }}
    >
      {panel}
      {cart && (
        <dialog
          className={css.dialog}
          ref={dialog}
          aria-labelledby="remove-cart-title"
          onClose={() => askRemove(null)}
          onClick={(e) => {
            if (e.target === e.currentTarget) dialog.current.close();
          }}
        >
          <form method="dialog">
            <h2 id="remove-cart-title">{tx('Remove Item?', 'حذف المنتج من السلة؟')}</h2>
            <p className={css.dialogSub}>
              {tx('Are you sure you want to remove this item?', 'هل أنت متأكد من حذف هذا المنتج؟')}
            </p>
            <div className={css.product}>
              {selected?.productPic && <img className={css.dialogThumb} src={selected.productPic} alt="" />}
              <div className={css.name}>
                <b>{selected?.itemName || selected?.itemCode}</b>
                <small>{[selected?.colorName, selected?.sizeName].filter(Boolean).join(' · ')}</small>
              </div>
            </div>
            <footer>
              <button type="submit">{tx('Cancel', 'إلغاء')}</button>
              <button
                className={css.danger}
                disabled={busy || !selected}
                type="submit"
                onClick={(event) => {
                  event.preventDefault();
                  dialog.current.close();
                  actions.remove?.(selected.id);
                }}
              >
                {tx('Remove item', 'تأكيد الحذف')}
              </button>
            </footer>
          </form>
        </dialog>
      )}
    </div>
  );
}

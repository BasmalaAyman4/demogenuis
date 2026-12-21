'use client';
import { useEffect, useId, useMemo, useState } from 'react';
import { Banknote, CreditCard, Wallet, Truck, Store, MapPin, ShieldCheck } from 'lucide-react';
import css from './CommerceSurface.module.css';

const EMPTY_CONFIG = Object.freeze({
  loading: false,
  error: false,
  visa: false,
  wallet: false,
  branchCollect: false,
  raw: null,
  branches: [],
});

export function useCheckoutOptions(base, locale) {
  const [config, set] = useState(null);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!base) return;
    const controller = new AbortController();
    async function load(path) {
      const response = await fetch(base + path, {
        cache: 'no-store',
        credentials: 'omit',
        signal: controller.signal,
        headers: { langCode: locale === 'ar' ? '1' : '2', webOrMob: '2' },
      });
      if (!response.ok) throw Error('Unavailable');
      const body = await response.json();
      if (body.success === false) throw Error('Unavailable');
      return body.data ?? body;
    }
    async function refresh() {
      if (document.hidden) return;
      try {
        const data = await load('/AppOption/appOptions');
        const visa = Number(data.payWithVisaFlage) === 1;
        const wallet = Number(data.walletFlage) === 1 || Number(data.newWalletFlage) === 1;
        const branchCollect = Number(data.branchCollectFlag) === 1;
        const branches = branchCollect
          ? await load('/BranchData/getBraches').catch(() => [])
          : [];
        if (!controller.signal.aborted) {
          set({
            loading: false,
            error: false,
            visa,
            wallet,
            branchCollect,
            raw: data,
            branches: Array.isArray(branches) ? branches : [],
          });
        }
      } catch {
        if (!controller.signal.aborted) {
          set({ ...EMPTY_CONFIG, error: true });
        }
      }
    }
    refresh();
    document.addEventListener('visibilitychange', refresh);
    return () => {
      controller.abort();
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [base, locale, tick]);

  return useMemo(
    () => ({
      ...(config || { ...EMPTY_CONFIG, loading: !!base }),
      refresh: () => setTick((n) => n + 1),
    }),
    [config, base],
  );
}

function Choices({
  title,
  layout,
  options,
  value,
  change,
  showIcon = true,
  showDescription = true,
  showBadge = false,
  renderExtra,
}) {
  const name = useId();
  if (layout === 'Dropdown') {
    const current = options.find((x) => x.id === value) || options[0];
    return (
      <div className={css.choiceDropdownWrap}>
        <select
          className={css.choiceSelect}
          aria-label={title}
          value={value}
          onChange={(e) => change(Number(e.target.value))}
        >
          {options.map((x) => (
            <option key={x.id} value={x.id}>
              {x.title}
              {x.priceLabel ? ` — ${x.priceLabel}` : ''}
            </option>
          ))}
        </select>
        {showDescription && current?.description && (
          <small className={css.choiceHint}>{current.description}</small>
        )}
      </div>
    );
  }
  return (
    <div className={css.choices} data-layout={layout} role="radiogroup" aria-label={title}>
      {options.map(({ id, title: optTitle, code, description, priceLabel, badge, Icon, disabled }) => {
        const selected = value === id;
        return (
          <div key={id} className={css.choiceWrap} data-selected={selected} data-disabled={!!disabled}>
            <label className={css.choiceItem} data-selected={selected}>
              <input
                type="radio"
                name={name}
                checked={selected}
                disabled={disabled}
                onChange={() => change(id)}
              />
              {showIcon && Icon && (
                <span className={css.choiceIcon} aria-hidden="true">
                  <Icon size={16} />
                </span>
              )}
              <span className={css.choiceBody}>
                <span className={css.choiceTitleRow}>
                  {code && layout === 'Cards' && <em className={css.choiceCode}>{code}</em>}
                  <b>{optTitle}</b>
                  {showBadge && badge && <span className={css.choiceBadge}>{badge}</span>}
                </span>
                {showDescription && description && <small>{description}</small>}
              </span>
              {priceLabel && <strong className={css.choicePrice}>{priceLabel}</strong>}
            </label>
            {layout === 'Expandable' && selected && renderExtra?.(id)}
          </div>
        );
      })}
    </div>
  );
}

export function PaymentChoices({
  locale,
  layout = 'Simple list',
  visa,
  wallet = false,
  method,
  setMethod,
  cards = [],
  selected = null,
  choose = undefined,
  preview = false,
  showIcon = true,
  showDescription = true,
  showBadge = false,
}) {
  const tx = (en, ar) => (locale === 'ar' ? ar : en);
  const options = [
    {
      id: 1,
      code: 'COD',
      title: tx('Cash on Delivery', 'الدفع عند الاستلام'),
      description: tx('Pay when you receive your order', 'ادفع عند استلام طلبك'),
      badge: tx('Popular', 'الأكثر استخداماً'),
      Icon: Banknote,
    },
  ];
  if (visa) {
    options.push({
      id: 2,
      code: 'CARD',
      title: tx('Credit / Debit Card', 'بطاقة ائتمان / خصم (فيزا)'),
      description: tx('Online payment', 'الدفع الإلكتروني الآمن'),
      badge: tx('Visa', 'فيزا'),
      Icon: CreditCard,
    });
  }
  if (wallet) {
    options.push({
      id: 3,
      code: 'WALLET',
      title: tx('Digital Wallet', 'المحفظة الإلكترونية'),
      description: tx('Pay with an available wallet balance', 'الدفع من رصيد المحفظة المتاح'),
      badge: tx('Instant', 'فوري'),
      Icon: Wallet,
    });
  }
  const tokens = cards.filter((card) => card.cardToken);
  const cardExtra = (
    <div className={css.cardDetails}>
      <div className={css.providerBox}>
        <ShieldCheck size={16} />
        <strong>{tx('PAYMENT PROVIDER', 'بوابة الدفع الآمنة')}</strong>
        <small>{tx('Continue to supported payment interface', 'المتابعة إلى واجهة الدفع المدعومة')}</small>
      </div>
      {preview ? (
        <small className={css.choiceHint}>
          {tx(
            'Saved cards appear here for signed-in shoppers.',
            'تظهر هنا البطاقات المحفوظة للعملاء المسجّلين.',
          )}
        </small>
      ) : tokens.length ? (
        <label className={css.savedCardSelect}>
          {tx('Saved card', 'البطاقة المحفوظة')}
          <select
            required
            value={
              tokens.findIndex((c) => c.cardToken === selected?.cardToken) < 0
                ? ''
                : tokens.findIndex((c) => c.cardToken === selected?.cardToken)
            }
            onChange={(e) =>
              choose(e.target.value === '' ? null : tokens[Number(e.target.value)])
            }
          >
            <option value="">{tx('Choose a card', 'اختر بطاقة')}</option>
            {tokens.map((card, i) => (
              <option key={i} value={i}>
                {card.cardAlias} •••• {String(card.cardNumber || '').slice(-4)}
              </option>
            ))}
          </select>
        </label>
      ) : (
        <p role="status" className={css.choiceHint}>
          {choose
            ? tx(
                'No saved Visa card. Choose cash on delivery to continue.',
                'لا توجد بطاقة فيزا محفوظة. اختر الدفع عند الاستلام للمتابعة.',
              )
            : tx(
                'Visa requires a saved card on a signed-in account. To continue as a guest, select cash on delivery.',
                'الدفع بفيزا يحتاج حساباً مسجلاً ببطاقة محفوظة. للمتابعة كزائر اختر الدفع عند الاستلام.',
              )}
        </p>
      )}
    </div>
  );
  return (
    <div className={css.methods}>
      <Choices
        title={tx('Payment method', 'طريقة الدفع')}
        layout={layout}
        options={options}
        value={method}
        change={setMethod}
        showIcon={showIcon}
        showDescription={showDescription}
        showBadge={showBadge}
        renderExtra={(id) => (id === 2 ? cardExtra : null)}
      />
      {layout !== 'Expandable' && visa && method === 2 && cardExtra}
    </div>
  );
}

const SAMPLE_DATES = [
  { day: 'Mon', dayAr: 'إثنين', date: '21' },
  { day: 'Tue', dayAr: 'ثلاثاء', date: '22' },
  { day: 'Wed', dayAr: 'أربعاء', date: '23' },
  { day: 'Thu', dayAr: 'خميس', date: '24' },
];
const SAMPLE_SLOTS = [
  { id: '1', label: '10 AM - 12 PM', disabled: false },
  { id: '2', label: '12 PM - 2 PM', disabled: false },
  { id: '3', label: '2 PM - 4 PM', disabled: false },
  { id: '4', label: '4 PM - 6 PM', disabled: true },
];

export function DeliveryChoices({
  locale,
  layout = 'Simple list',
  branches = [],
  pickup,
  change,
  branch,
  select,
  shippingFee,
  showIcon = false,
  showEstimate = true,
  showBadge = true,
  branchLayout = 'List',
  showScheduled = false,
  children,
}) {
  const ar = locale === 'ar';
  const tx = (en, a) => (ar ? a : en);
  const [schedDate, setSchedDate] = useState('22');
  const [schedSlot, setSchedSlot] = useState('2');
  const money = (n) =>
    Number(n).toLocaleString(ar ? 'ar-EG' : 'en-EG', {
      currency: 'EGP',
      style: 'currency',
      maximumFractionDigits: 0,
    });
  const baseFee = shippingFee != null ? Number(shippingFee) : null;
  const options = [
    {
      id: 1,
      title: tx('Standard Delivery', 'التوصيل للعنوان'),
      description: showEstimate ? tx('2-4 business days', '2-4 أيام عمل') : '',
      priceLabel: baseFee != null ? (baseFee === 0 ? tx('FREE', 'مجاني') : money(baseFee)) : '',
      badge: baseFee === 0 ? tx('FREE', 'مجاني') : '',
      Icon: Truck,
    },
  ];
  // Strictly API-driven: only show Store Pickup when branchCollectFlag === 1 and /BranchData/getBraches returns branches.
  if (branches.length > 0) {
    options.push({
      id: 2,
      title: tx('Store Pickup', 'الاستلام من الفرع'),
      description: showEstimate
        ? tx('Collect from a branch', 'استلم طلبك من أقرب فرع')
        : '',
      priceLabel: tx('FREE', 'مجاني'),
      badge: tx('FREE', 'مجاني'),
      Icon: Store,
    });
  }

  return (
    <>
      <div className={css.delivery}>
        <Choices
          title={tx('Delivery method', 'طريقة الاستلام')}
          options={options}
          layout={layout}
          value={pickup ? 2 : 1}
          showIcon={showIcon}
          showDescription={showEstimate}
          showBadge={showBadge}
          change={(id) => change(id === 2)}
        />
        {pickup && branches.length > 0 && (
          <div className={css.branchSection} data-layout={branchLayout}>
            <strong className={css.subLabel}>{tx('Select Branch', 'اختر الفرع')}</strong>
            {branchLayout === 'Map & list' && (
              <div className={css.illustrativeMap} aria-hidden="true">
                <div className={css.mapGrid} />
                <MapPin size={22} className={css.mapPinA} />
                <MapPin size={22} className={css.mapPinB} />
                <span>{tx('Illustrative map', 'خريطة توضيحية')}</span>
              </div>
            )}
            <div className={css.branchList} data-layout={branchLayout}>
              {branches.map((x) => {
                const active = String(x.branchCode) === String(branch);
                return (
                  <label key={x.branchCode} className={css.branchCard} data-selected={active}>
                    <input
                      type="radio"
                      name="store-branch-pick"
                      checked={active}
                      onChange={() => select(String(x.branchCode))}
                    />
                    <div className={css.branchBody}>
                      <b>{x.branchName}</b>
                      {x.branchAddress && <small>{x.branchAddress}</small>}
                    </div>
                    <span className={css.branchStatus}>{tx('Available', 'متاح')}</span>
                  </label>
                );
              })}
            </div>
          </div>
        )}
        {showScheduled && !pickup && (
          <div className={css.scheduledBox}>
            <strong className={css.subLabel}>{tx('Select Delivery Date', 'اختر يوم التوصيل')}</strong>
            <div className={css.dateGrid}>
              {SAMPLE_DATES.map((d) => (
                <button
                  type="button"
                  key={d.date}
                  data-selected={schedDate === d.date}
                  onClick={() => setSchedDate(d.date)}
                >
                  <small>{ar ? d.dayAr : d.day}</small>
                  <b>{d.date}</b>
                </button>
              ))}
            </div>
            <strong className={css.subLabel}>{tx('Select Time Slot', 'اختر الفترة الزمنية')}</strong>
            <div className={css.slotGrid}>
              {SAMPLE_SLOTS.map((s) => (
                <button
                  type="button"
                  key={s.id}
                  disabled={s.disabled}
                  data-selected={schedSlot === s.id}
                  onClick={() => setSchedSlot(s.id)}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
      {!pickup && children}
    </>
  );
}

export function useCheckoutChoices(base, locale) {
  const config = useCheckoutOptions(base, locale);
  const [method, setMethod] = useState(1);
  const [collect, change] = useState(false);
  const [branch, select] = useState('');
  const branches = config.branches;
  const pickup = collect && branches.length > 0;
  const chosen = pickup ? branches.find((x) => String(x.branchCode) === String(branch)) : null;

  useEffect(() => {
    if (!config.visa && method === 2) setMethod(1);
    if (!config.wallet && method === 3) setMethod(1);
  }, [config.visa, config.wallet, method]);

  return useMemo(
    () => ({
      loading: config.loading,
      visa: config.visa,
      wallet: config.wallet,
      branchCollect: config.branchCollect,
      unavailable: config.error,
      rawOptions: config.raw,
      refreshOptions: config.refresh,
      method: (method === 2 && !config.visa) || (method === 3 && !config.wallet) ? 1 : method,
      setMethod,
      branches,
      pickup,
      branch,
      select,
      change,
      chosen,
    }),
    [config, method, branches, pickup, branch, chosen],
  );
}

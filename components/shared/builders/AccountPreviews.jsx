import { useState } from 'react';
import {
  User,
  MapPin,
  Package,
  Heart,
  Award,
  Wallet,
  Ticket,
  Copy,
  Check,
  Star,
  Bell,
  Headphones,
  MessageCircle,
  CreditCard,
  SlidersHorizontal,
  Sparkles,
  Plus,
  Edit3,
  Trash2,
  MoreVertical,
  Search,
  AlertCircle,
  Clock,
  RefreshCw,
  ShieldCheck,
  RotateCcw,
  CheckCircle2,
  ChevronDown,
  Lock,
  ExternalLink,
  Mail,
  Phone,
  Calendar,
  Gift,
} from 'lucide-react';
import {
  accountTabs,
  registrationBlocks,
  profileFields,
  orderActionsList,
} from './accountModel.mjs';
import css from './AccountSurface.module.css';

const SAMPLE_ORDERS = [
  { id: 'GS-10258', date: '20 Dec 2026', status: 'Delivered', pay: 'Paid', del: 'Delivered', total: 1860, items: 3 },
  { id: 'GS-10241', date: '18 Dec 2026', status: 'Processing', pay: 'Pending', del: 'Preparing', total: 950, items: 1 },
  { id: 'GS-10210', date: '12 Dec 2026', status: 'Shipped', pay: 'Paid', del: 'On the way', total: 2450, items: 2 },
  { id: 'GS-10182', date: '5 Dec 2026', status: 'Cancelled', pay: 'Refunded', del: 'Cancelled', total: 750, items: 1 },
];

const SAMPLE_ADDRESSES = [
  {
    id: 'home',
    label: 'Home',
    labelAr: 'المنزل',
    default: true,
    name: 'Ahmed Mohamed',
    line: 'Nasr City, Cairo, Egypt',
    details: 'Street 12, Building 4, Floor 2, Apt 6',
    phone: '+20 10•••••••',
    usage: 'Shipping & Billing',
  },
  {
    id: 'work',
    label: 'Work',
    labelAr: 'العمل',
    default: false,
    name: 'Ahmed Mohamed',
    line: 'New Cairo, Cairo, Egypt',
    details: 'Fifth Settlement, Office 304',
    phone: '+20 10•••••••',
    usage: 'Shipping',
  },
];

const money = (n, ar) =>
  Number(n).toLocaleString(ar ? 'ar-EG' : 'en-EG', {
    currency: 'EGP',
    style: 'currency',
    maximumFractionDigits: 0,
  });

function sampleProducts(catalog = [], ar = false) {
  if (catalog.length) {
    return catalog.slice(0, 3).map((p, i) => ({
      id: p.itemCode || i,
      name: p.itemName || 'Product',
      price: p.price || 750,
      image: p.mainPic || p.productPic || '',
    }));
  }
  return [
    { id: '1', name: ar ? 'قميص كتان كاجوال' : 'Linen Casual Shirt', price: 750, image: '' },
    { id: '2', name: ar ? 'حقيبة جلدية أنيقة' : 'Leather Tote Bag', price: 1450, image: '' },
    { id: '3', name: ar ? 'حذاء رياضي كلاسيك' : 'Court Sneaker', price: 950, image: '' },
  ];
}

function StatusChip({ text, kind = 'neutral', style = 'Badge' }) {
  if (style === 'Text') return <span className={css.statusText} data-kind={kind}>{text}</span>;
  if (style === 'Icon') {
    return (
      <span className={css.statusText} data-kind={kind}>
        <CheckCircle2 size={13} /> {text}
      </span>
    );
  }
  return <span className={css.statusBadge} data-kind={kind}>{text}</span>;
}

const statusKind = (s) =>
  s === 'Delivered' || s === 'Paid' ? 'success' : s === 'Processing' || s === 'Pending' ? 'warn' : s === 'Shipped' ? 'info' : 'danger';

export function AccountDashboardView({ t, ar, catalog = [], onNavigate }) {
  const tx = (en, a) => (ar ? a : en);
  const cols = Math.max(1, Math.min(4, Number(t.dashboardColumns) || 3));
  const items = sampleProducts(catalog, ar);
  const order = Array.isArray(t.dashOrder) ? t.dashOrder : [];
  const flags = t.dashBlocks || {};

  const blocks = {
    welcome: (
      <div key="welcome" className={css.welcomeBlock}>
        <h2>{(ar ? t.welcomeTitleAr : t.welcomeTitle) || tx('Welcome back', 'أهلاً بعودتك')}, Ahmed!</h2>
        <p>{tx('Manage your orders, addresses, and account details.', 'إدارة طلباتك وعناوينك وتفاصيل حسابك.')}</p>
      </div>
    ),
    profileSummary: (
      <div key="profileSummary" className={css.cardBox}>
        <div className={css.inlineRow}>
          <span className={css.avatar} data-shape={t.avatarStyle === 'Hidden' ? 'Circle' : t.avatarStyle}>
            <User size={18} />
          </span>
          <div>
            <strong>Ahmed Mohamed</strong>
            <small className={css.mutedBlock}>ahmed@example.com · +20 10•••••••</small>
          </div>
          <button type="button" className={css.btnGhost} onClick={() => onNavigate?.('profile')}>
            {tx('Edit', 'تعديل')}
          </button>
        </div>
      </div>
    ),
    stats: (
      <div
        key="stats"
        className={css.statsGrid}
        data-style={t.statsStyle || 'Cards'}
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
      >
        {[
          { label: tx('Orders', 'الطلبات'), val: '8', Icon: Package },
          { label: tx('Wishlist', 'المفضلة'), val: '12', Icon: Heart },
          { label: tx('Reward points', 'نقاط الولاء'), val: '450', Icon: Award },
        ].map(({ label, val, Icon }) => (
          <div key={label} className={css.statCard}>
            {t.statsStyle === 'Icons' && <Icon size={18} className={css.accentIcon} />}
            <strong>{val}</strong>
            <small>{label}</small>
          </div>
        ))}
      </div>
    ),
    latestOrder: (
      <div key="latestOrder" className={css.cardBox}>
        <div className={css.cardHead}>
          <strong>{tx('Latest Order #GS-10258', 'آخر طلب #GS-10258')}</strong>
          <StatusChip text={tx('Shipped', 'تم الشحن')} kind="info" style={t.orderStatusStyle} />
        </div>
        <small className={css.mutedBlock}>{tx('Your order is on the way', 'طلبك في طريقه إليك')}</small>
        <div className={css.miniTrack}>
          {['Confirmed', 'Processing', 'Shipped', 'Delivered'].map((s, i) => (
            <span key={s} data-done={i < 3}>
              <i />
              <small>{s}</small>
            </span>
          ))}
        </div>
      </div>
    ),
    recentOrders: (
      <div key="recentOrders" className={css.cardBox}>
        <div className={css.cardHead}>
          <strong>{tx('Recent Orders', 'أحدث الطلبات')}</strong>
          <button type="button" className={css.linkBtn} onClick={() => onNavigate?.('orders')}>
            {tx('View all', 'عرض الكل')}
          </button>
        </div>
        <div className={css.stackSm}>
          {SAMPLE_ORDERS.slice(0, 2).map((o) => (
            <div key={o.id} className={css.listRow}>
              <div>
                <strong>#{o.id}</strong>
                <small className={css.mutedBlock}>{o.date}</small>
              </div>
              <div className={css.endCol}>
                <StatusChip text={o.status} kind={statusKind(o.status)} style={t.orderStatusStyle} />
                <b>{money(o.total, ar)}</b>
              </div>
            </div>
          ))}
        </div>
      </div>
    ),
    defaultAddress: (
      <div key="defaultAddress" className={css.cardBox}>
        <div className={css.cardHead}>
          <strong>{tx('Default Address', 'العنوان الافتراضي')}</strong>
          <span className={css.statusBadge} data-kind="success">{tx('Default', 'افتراضي')}</span>
        </div>
        <small className={css.mutedBlock}>
          {tx('Home · Nasr City, Cairo · +20 10•••••••', 'المنزل · مدينة نصر، القاهرة · +20 10•••••••')}
        </small>
      </div>
    ),
    loyaltySummary: (
      <div key="loyaltySummary" className={css.loyaltyHero}>
        <small>{tx('GOLD MEMBERSHIP', 'العضوية الذهبية')}</small>
        <strong>4,500 {tx('Points', 'نقطة')}</strong>
        <div className={css.progressTrack}>
          <div className={css.progressFill} style={{ width: '72%' }} />
        </div>
        <small>{tx('1,500 points to Platinum', 'متبقي 1,500 نقطة للبلاتينية')}</small>
      </div>
    ),
    walletSummary: (
      <div key="walletSummary" className={css.cardBox}>
        <small className={css.mutedBlock}>{tx('Wallet Balance', 'رصيد المحفظة')}</small>
        <strong className={css.kpiLg}>{money(750, ar)}</strong>
      </div>
    ),
    wishlistPreview: (
      <div key="wishlistPreview" className={css.cardBox}>
        <div className={css.cardHead}>
          <strong>{tx('Wishlist Preview', 'المفضلة')}</strong>
          <button type="button" className={css.linkBtn} onClick={() => onNavigate?.('wishlist')}>
            {tx('Open', 'عرض')}
          </button>
        </div>
        <div className={css.productMiniGrid}>
          {items.slice(0, 3).map((p) => (
            <div key={p.id} className={css.productMiniCard}>
              <div className={css.productThumb}>{p.image ? <img src={p.image} alt="" /> : <Heart size={18} />}</div>
              <b>{p.name}</b>
              <small>{money(p.price, ar)}</small>
            </div>
          ))}
        </div>
      </div>
    ),
    recommended: (
      <div key="recommended" className={css.cardBox}>
        <strong>{tx('Recommended For You', 'مقترح لك')}</strong>
        <div className={css.productMiniGrid}>
          {items.map((p) => (
            <div key={p.id} className={css.productMiniCard}>
              <div className={css.productThumb}>{p.image ? <img src={p.image} alt="" /> : <Sparkles size={18} />}</div>
              <b>{p.name}</b>
              <small>{money(p.price, ar)}</small>
            </div>
          ))}
        </div>
      </div>
    ),
    quickActions: (
      <div key="quickActions" className={css.quickGrid}>
        {['orders', 'addresses', 'wishlist', 'support'].map((k) => (
          <button key={k} type="button" className={css.quickBtn} onClick={() => onNavigate?.(k)}>
            {accountTabs[k][ar ? 1 : 0]}
          </button>
        ))}
      </div>
    ),
    promoBanner: (
      <div key="promoBanner" className={css.promoStrip}>
        <div>
          <strong>{tx('Member Exclusive Offer', 'عرض حصري للأعضاء')}</strong>
          <small className={css.mutedBlock}>{tx('Save 20% on your next order with code VIP20', 'خصم 20% على طلبك القادم بكود VIP20')}</small>
        </div>
        <span className={css.statusBadge} data-kind="success">VIP20</span>
      </div>
    ),
  };

  // Layout-aware prioritization
  const preferredOrder =
    t.dashboardLayout === 'Activity'
      ? ['welcome', 'latestOrder', 'defaultAddress', ...order]
      : t.dashboardLayout === 'Personalized'
        ? ['welcome', 'loyaltySummary', 'walletSummary', 'recommended', ...order]
        : order;

  const uniqueKeys = [...new Set(preferredOrder)].filter((k) => blocks[k] && flags[k] !== false);
  return <div className={css.stack}>{uniqueKeys.map((k) => blocks[k])}</div>;
}

export function AccountProfileView({ t, ar }) {
  const tx = (en, a) => (ar ? a : en);
  const f = t.profFields || {};
  const visibleFields = profileFields.filter(([key]) => f[key] !== false && key !== 'photo');

  const sampleValues = {
    fullName: 'Ahmed Mohamed',
    mobile: '+20 101 234 5678',
    email: 'ahmed@example.com',
    gender: tx('Not specified', 'غير محدد'),
    dob: '1994-05-12',
    language: ar ? 'العربية' : 'English',
    customerId: 'GS-C-1025',
    memberSince: '12 Jan 2024',
    membershipLevel: tx('Gold Member', 'عضو ذهبي'),
    shoppingPrefs: tx('Casual, Linen', 'كاجوال، كتان'),
    marketingPrefs: tx('Email & SMS offers', 'عروض البريد والرسائل'),
    customFields: tx('Preferred size: L', 'المقاس المفضل: L'),
  };

  if (t.profileLayout === 'Grouped settings') {
    const groups = [
      tx('Personal Information', 'البيانات الشخصية'),
      tx('Contact Information', 'بيانات التواصل'),
      tx('Account Security', 'أمان الحساب'),
      tx('Notification Preferences', 'تفضيلات الإشعارات'),
      tx('Shopping Preferences', 'تفضيلات التسوق'),
    ];
    return (
      <div className={css.stack}>
        <div className={css.cardHead}>
          <h2>{tx('Account Settings', 'إعدادات الحساب')}</h2>
          <small className={css.mutedBlock}>{tx(`Edit mode: ${t.profileEditMode}`, `وضع التعديل: ${t.profileEditMode}`)}</small>
        </div>
        {groups.map((g) => (
          <div key={g} className={css.listCardRow}>
            <strong>{g}</strong>
            <span className={css.mutedBlock}>›</span>
          </div>
        ))}
      </div>
    );
  }

  if (t.profileLayout === 'Profile cards') {
    return (
      <div className={css.stack}>
        <div className={css.cardBox}>
          <div className={css.inlineRow}>
            {f.photo !== false && (
              <span className={css.avatarLg} data-shape={t.profileAvatarSize || 'Circle'}>
                <User size={24} />
              </span>
            )}
            <div className={css.flex1}>
              <strong>Ahmed Mohamed</strong>
              <small className={css.mutedBlock}>{tx('Gold Member', 'عضو ذهبي')}</small>
            </div>
            <button type="button" className={css.btnOutline}>{tx('Edit Profile', 'تعديل الملف')}</button>
          </div>
        </div>
        {visibleFields.slice(0, 5).map(([key, label]) => {
          const ro = ['customerId', 'memberSince', 'membershipLevel'].includes(key);
          return (
            <div key={key} className={css.listCardRow}>
              <div>
                <small className={css.mutedBlock}>{label.replace(/\s*\(.*\)/, '')}</small>
                <strong>{sampleValues[key]}</strong>
              </div>
              <span className={ro ? css.mutedBlock : css.accentText}>
                {ro ? tx('Read only', 'للعرض فقط') : tx('Edit', 'تعديل')}
              </span>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className={css.cardBox}>
      <h2>{tx('Personal Information', 'البيانات الشخصية')}</h2>
      {f.photo !== false && (
        <div className={css.inlineRow}>
          <span className={css.avatarLg} data-shape={t.profileAvatarSize || 'Circle'}>
            <User size={24} />
          </span>
          <div>
            <strong>Ahmed Mohamed</strong>
            <small className={css.mutedBlock}>{tx('Edit photo', 'تغيير الصورة')}</small>
          </div>
        </div>
      )}
      <div className={css.formGrid}>
        {visibleFields.map(([key, label]) => {
          const ro = ['customerId', 'memberSince', 'membershipLevel'].includes(key);
          return (
            <label key={key} className={css.field}>
              <span>{label.replace(/\s*\(.*\)/, '')}</span>
              <input type="text" readOnly={ro} defaultValue={sampleValues[key]} />
            </label>
          );
        })}
      </div>
      <button type="button" className={css.btnPrimary}>{tx('Save Changes', 'حفظ التغييرات')}</button>
    </div>
  );
}

export function AccountAddressesView({ t, ar, subState }) {
  const tx = (en, a) => (ar ? a : en);
  const b = t.addrBlocks || {};
  const cols = Math.max(1, Math.min(4, Number(t.addressColumns) || 2));
  const [showForm, setShowForm] = useState(false);

  if (subState === 'Empty') {
    return (
      <div className={css.stateCard}>
        <MapPin size={30} className={css.accentIcon} />
        <h3>{tx('No saved addresses yet', 'لا توجد عناوين محفوظة')}</h3>
        <p>{tx('Add an address to speed up checkout.', 'أضف عنواناً لتسهيل إتمام الطلب.')}</p>
        <button type="button" className={css.btnPrimary} onClick={() => setShowForm(true)}>
          + {tx('Add Address', 'إضافة عنوان')}
        </button>
      </div>
    );
  }

  const addBtn = (
    <button type="button" className={css.btnPrimarySm} onClick={() => setShowForm((s) => !s)}>
      <Plus size={14} /> {tx('Add Address', 'إضافة عنوان')}
    </button>
  );

  const renderActions = (addr) => {
    if (t.addressActionStyle === 'Menu') {
      return <button type="button" className={css.btnGhost} aria-label="More"><MoreVertical size={15} /></button>;
    }
    if (t.addressActionStyle === 'Icons') {
      return (
        <div className={css.actionIcons}>
          {b.edit !== false && <button type="button" aria-label="Edit"><Edit3 size={14} /></button>}
          {b.delete !== false && <button type="button" aria-label="Delete"><Trash2 size={14} /></button>}
        </div>
      );
    }
    return (
      <div className={css.actionLinks}>
        {b.edit !== false && <button type="button" className={css.linkBtn}>{tx('Edit', 'تعديل')}</button>}
        {b.delete !== false && <button type="button" className={css.linkBtn}>{tx('Delete', 'حذف')}</button>}
        {!addr.default && b.setDefault !== false && (
          <button type="button" className={css.linkBtn}>{tx('Set default', 'جعله افتراضياً')}</button>
        )}
      </div>
    );
  };

  return (
    <div className={css.stack}>
      <div className={css.cardHead}>
        <h2>{tx('My Addresses', 'عناويني')}</h2>
        {t.addAddressPosition === 'Top' && addBtn}
      </div>

      <div
        className={t.addressLayout === 'Cards' ? css.addrGrid : css.stackSm}
        style={t.addressLayout === 'Cards' ? { gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` } : undefined}
      >
        {SAMPLE_ADDRESSES.map((a) =>
          t.addressLayout === 'Accordion' ? (
            <details key={a.id} open={a.default} className={css.accordionBox}>
              <summary>
                <span className={css.inlineRowSm}>
                  {t.addressShowIcons && b.icon !== false && <MapPin size={14} className={css.accentIcon} />}
                  <strong>{ar ? a.labelAr : a.label}</strong>
                  {a.default && b.defaultBadge !== false && (
                    <span className={css.statusBadge} data-kind="success">
                      {t.addressDefaultBadge === 'Icon' ? '★' : t.addressDefaultBadge === 'Both' ? '★ Default' : tx('Default', 'افتراضي')}
                    </span>
                  )}
                </span>
                <ChevronDown size={14} />
              </summary>
              <div className={css.accordionBody}>
                {b.recipient !== false && <div>{a.name}</div>}
                {b.fullAddress !== false && <small className={css.mutedBlock}>{a.line}</small>}
                {b.details !== false && <small className={css.mutedBlock}>{a.details}</small>}
                {b.mobile !== false && <small className={css.mutedBlock}>{a.phone}</small>}
                {renderActions(a)}
              </div>
            </details>
          ) : (
            <div key={a.id} className={css.cardBox} data-default={a.default}>
              <div className={css.cardHead}>
                <span className={css.inlineRowSm}>
                  {t.addressShowIcons && b.icon !== false && <MapPin size={14} className={css.accentIcon} />}
                  {b.label !== false && <strong>{ar ? a.labelAr : a.label}</strong>}
                  {b.usageBadge && <span className={css.pillSoft}>{a.usage}</span>}
                </span>
                {a.default && b.defaultBadge !== false && (
                  <span className={css.statusBadge} data-kind="success">
                    {t.addressDefaultBadge === 'Icon' ? '★' : t.addressDefaultBadge === 'Both' ? '★ Default' : tx('Default', 'افتراضي')}
                  </span>
                )}
              </div>
              {b.recipient !== false && <div>{a.name}</div>}
              {b.fullAddress !== false && <small className={css.mutedBlock}>{a.line}</small>}
              {b.details !== false && <small className={css.mutedBlock}>{a.details}</small>}
              {b.mobile !== false && <small className={css.mutedBlock}>{a.phone}</small>}
              {b.altPhone && <small className={css.mutedBlock}>Alt: +20 12•••••••</small>}
              {(t.addressShowMap || b.mapLink) && (
                <small className={css.accentText}>
                  <ExternalLink size={11} /> {tx('View on map', 'عرض على الخريطة')}
                </small>
              )}
              {renderActions(a)}
            </div>
          ),
        )}
        {t.addAddressPosition === 'Card' && (
          <button type="button" className={css.addAddrCard} onClick={() => setShowForm((s) => !s)}>
            <Plus size={18} /> {tx('Add New Address', 'إضافة عنوان جديد')}
          </button>
        )}
      </div>

      {t.addAddressPosition === 'Bottom' && <div>{addBtn}</div>}

      {showForm && (
        <div className={css.cardBox}>
          <div className={css.cardHead}>
            <strong>{tx(`Add / Edit Address (${t.addressFormMode})`, `إضافة / تعديل عنوان (${t.addressFormMode})`)}</strong>
            <button type="button" className={css.linkBtn} onClick={() => setShowForm(false)}>
              {tx('Close', 'إغلاق')}
            </button>
          </div>
          <div className={css.formGrid} data-cols={t.addressFormColumns || '2'}>
            <label className={css.field}><span>{tx('Recipient name *', 'اسم المستلم *')}</span><input defaultValue="Ahmed Mohamed" /></label>
            <label className={css.field}><span>{tx('Mobile number *', 'رقم الموبايل *')}</span><input defaultValue="+20 1012345678" /></label>
            <label className={css.field}><span>{tx('Governorate *', 'المحافظة *')}</span><input defaultValue="Cairo" /></label>
            <label className={css.field}><span>{tx('City / Area *', 'المدينة / المنطقة *')}</span><input defaultValue="Nasr City" /></label>
          </div>
          <button type="button" className={css.btnPrimary}>{tx('Save Address', 'حفظ العنوان')}</button>
        </div>
      )}
    </div>
  );
}

export function AccountOrdersView({ t, ar, subView = 'list' }) {
  const tx = (en, a) => (ar ? a : en);
  const [filter, setFilter] = useState('All');
  const [mode, setMode] = useState(subView);
  const activeMode = subView !== 'list' ? subView : mode;
  const lb = t.ordListBlocks || {};

  if (activeMode === 'guest-tracking') {
    return (
      <div className={css.cardBox} style={{ maxWidth: 440, margin: 'auto' }}>
        <h2>{tx('Track Your Order', 'تتبع طلبك')}</h2>
        <p className={css.mutedBlock}>{tx('Find your order without signing in', 'ابحث عن طلبك دون تسجيل الدخول')}</p>
        <label className={css.field}><span>{tx('Order reference', 'رقم الطلب')}</span><input placeholder="GS-10258" /></label>
        <label className={css.field}><span>{tx('Contact verification', 'رقم الهاتف أو البريد')}</span><input placeholder="+20 10•••••••" /></label>
        <button type="button" className={css.btnPrimary}>{tx('Track Order', 'تتبع الطلب')}</button>
        <small className={css.mutedBlock}>{tx('Access requires verification · Need help? Contact support', 'يتطلب التحقق من الهوية')}</small>
      </div>
    );
  }

  if (activeMode === 'tracking') {
    const steps = [
      { label: tx('Confirmed', 'تم التأكيد'), time: '20 Dec · 10:30 AM', done: true },
      { label: tx('Processing', 'قيد التجهيز'), time: '20 Dec · 2:00 PM', done: true },
      { label: tx('Shipped', 'تم الشحن'), time: '21 Dec · 9:15 AM', done: true, current: true },
      { label: tx('Delivered', 'تم التسليم'), time: tx('Awaiting delivery', 'بانتظار التسليم'), done: false },
    ];
    return (
      <div className={css.cardBox}>
        <div className={css.cardHead}>
          <h2>{tx('Track Order #GS-10258', 'تتبع الطلب #GS-10258')}</h2>
          <button type="button" className={css.linkBtn} onClick={() => setMode('list')}>{tx('← Back', '→ رجوع')}</button>
        </div>
        <div className={css.statusPair}>
          <StatusChip text={tx('Order: Shipped', 'الطلب: مشحون')} kind="info" style={t.orderStatusStyle} />
          <StatusChip text={tx('Payment: Paid', 'الدفع: مدفوع')} kind="success" style={t.orderStatusStyle} />
          <StatusChip text={tx('Delivery: On the way', 'التوصيل: في الطريق')} kind="warn" style={t.orderStatusStyle} />
        </div>
        {t.orderTrackingLayout === 'Vertical' ? (
          <div className={css.timelineVertical}>
            {steps.map((s, i) => (
              <div key={s.label} className={css.timelineStep} data-done={s.done}>
                <span>{s.done ? (s.current ? i + 1 : '✓') : i + 1}</span>
                <div>
                  <strong>{s.label}</strong>
                  <small className={css.mutedBlock}>{s.time}</small>
                </div>
              </div>
            ))}
          </div>
        ) : t.orderTrackingLayout === 'Status card' ? (
          <div className={css.stateCard}>
            <span className={css.avatarLg} data-shape="Circle">3</span>
            <h3>{tx('Your order is on the way!', 'طلبك في طريقه إليك!')}</h3>
            <p>{tx('Estimated Delivery: 23 Dec 2026', 'موعد التسليم المتوقع: 23 ديسمبر 2026')}</p>
            <button type="button" className={css.btnPrimary}>{tx('Tracking Details', 'تفاصيل التتبع')}</button>
          </div>
        ) : (
          <div className={css.timelineHorizontal}>
            {steps.map((s, i) => (
              <div key={s.label} className={css.hStep} data-done={s.done}>
                <span>{s.done && !s.current ? '✓' : i + 1}</span>
                <small>{s.label}</small>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (activeMode === 'details') {
    const sections = [
      [tx('Order Items', 'المنتجات'), tx('Linen Casual Shirt × 2 · EGP 1,500', 'قميص كتان × 2 · 1,500 ج.م')],
      [tx('Delivery Address', 'عنوان التوصيل'), tx('Ahmed Mohamed · Nasr City, Cairo', 'أحمد محمد · مدينة نصر، القاهرة')],
      [tx('Payment Information', 'بيانات الدفع'), tx('Cash on Delivery · Paid', 'الدفع عند الاستلام · مدفوع')],
      [tx('Order Summary', 'ملخص الطلب'), tx('Subtotal EGP 1,950 · Discount −150 · Total EGP 1,860', 'المجموع 1,950 · الخصم −150 · الإجمالي 1,860')],
      [tx('Invoice', 'الفاتورة'), tx('Download Invoice PDF', 'تحميل الفاتورة')],
    ];
    return (
      <div className={css.stack}>
        <div className={css.cardHead}>
          <span className={css.inlineRowSm}>
            <button type="button" className={css.linkBtn} onClick={() => setMode('list')}>←</button>
            <h2>{tx('Order #GS-10258', 'طلب #GS-10258')}</h2>
          </span>
          <StatusChip text={tx('Delivered', 'تم التسليم')} kind="success" style={t.orderStatusStyle} />
        </div>
        {t.orderDetailsLayout === 'Accordion' ? (
          sections.map(([title, body], i) => (
            <details key={title} open={i === 0} className={css.accordionBox}>
              <summary><strong>{title}</strong><ChevronDown size={14} /></summary>
              <div className={css.accordionBody}><small>{body}</small></div>
            </details>
          ))
        ) : (
          <div className={t.orderDetailsLayout === 'Split' ? css.detailsSplit : css.stackSm}>
            {sections.map(([title, body]) => (
              <div key={title} className={css.cardBox}>
                <strong>{title}</strong>
                <small className={css.mutedBlock}>{body}</small>
              </div>
            ))}
          </div>
        )}
        <div className={css.actionLinks}>
          {orderActionsList.filter(([k]) => t.ordActions?.[k] !== false).slice(0, 4).map(([k, label]) => (
            <button key={k} type="button" className={css.btnOutlineSm} onClick={() => k === 'trackOrder' && setMode('tracking')}>
              {label.replace(/\s*\(.*\)/, '')}
            </button>
          ))}
        </div>
      </div>
    );
  }

  const tabs = ['All', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
  const list = filter === 'All' ? SAMPLE_ORDERS : SAMPLE_ORDERS.filter((o) => o.status === filter);

  return (
    <div className={css.stack}>
      <div className={css.cardHead}>
        <h2>{tx('My Orders', 'طلباتي')}</h2>
        <div className={css.inlineRowSm}>
          <button type="button" className={css.linkBtn} onClick={() => setMode('details')}>{tx('Details', 'التفاصيل')}</button>
          <button type="button" className={css.linkBtn} onClick={() => setMode('tracking')}>{tx('Tracking', 'التتبع')}</button>
        </div>
      </div>
      {t.orderSearch && (
        <div className={css.searchRow}>
          <Search size={14} />
          <input placeholder={tx('Search by order number…', 'ابحث برقم الطلب…')} />
        </div>
      )}
      {t.orderFilters && (
        t.orderFilterLayout === 'Dropdown' ? (
          <select className={css.selectControl} value={filter} onChange={(e) => setFilter(e.target.value)}>
            {tabs.map((tab) => <option key={tab} value={tab}>{tab}</option>)}
          </select>
        ) : (
          <div className={css.filterTabs}>
            {tabs.map((tab) => (
              <button key={tab} type="button" data-active={filter === tab} onClick={() => setFilter(tab)}>
                {tab}
              </button>
            ))}
          </div>
        )
      )}

      {t.orderLayout === 'Table' ? (
        <div className={css.tableWrap}>
          <table className={css.table}>
            <thead>
              <tr>
                <th>{tx('Order', 'الطلب')}</th>
                {lb.date !== false && <th>{tx('Date', 'التاريخ')}</th>}
                <th>{tx('Status', 'الحالة')}</th>
                {lb.paymentStatus !== false && <th>{tx('Payment', 'الدفع')}</th>}
                <th>{tx('Total', 'الإجمالي')}</th>
                <th>{tx('Details', 'التفاصيل')}</th>
              </tr>
            </thead>
            <tbody>
              {list.map((o) => (
                <tr key={o.id}>
                  <td><b>#{o.id}</b></td>
                  {lb.date !== false && <td>{o.date}</td>}
                  <td><StatusChip text={o.status} kind={statusKind(o.status)} style={t.orderStatusStyle} /></td>
                  {lb.paymentStatus !== false && <td>{o.pay}</td>}
                  <td><b>{money(o.total, ar)}</b></td>
                  <td><button type="button" className={css.linkBtn} onClick={() => setMode('details')}>{tx('View', 'عرض')}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : t.orderLayout === 'Compact list' ? (
        <div className={css.stackSm}>
          {list.map((o) => (
            <button key={o.id} type="button" className={css.listCardRow} onClick={() => setMode('details')}>
              <div>
                <strong>#{o.id}</strong>
                {lb.date !== false && <small className={css.mutedBlock}>{o.date}</small>}
              </div>
              <div className={css.endCol}>
                <StatusChip text={o.status} kind={statusKind(o.status)} style={t.orderStatusStyle} />
                <b>{money(o.total, ar)}</b>
              </div>
            </button>
          ))}
        </div>
      ) : (
        <div className={css.addrGrid}>
          {list.map((o) => (
            <div key={o.id} className={css.cardBox}>
              <div className={css.cardHead}>
                <div>
                  <strong>#{o.id}</strong>
                  {lb.date !== false && <small className={css.mutedBlock}>{o.date}</small>}
                </div>
                <div className={css.endCol}>
                  <StatusChip text={o.status} kind={statusKind(o.status)} style={t.orderStatusStyle} />
                  <b>{money(o.total, ar)}</b>
                </div>
              </div>
              {t.orderImages && lb.productsPreview !== false && (
                <div className={css.inlineRowSm}>
                  <span className={css.miniThumb}><Package size={16} /></span>
                  {lb.itemsCount !== false && <small className={css.mutedBlock}>{o.items} {tx('items', 'قطع')}</small>}
                </div>
              )}
              <div className={css.stackXs}>
                {lb.viewDetails !== false && (
                  <button type="button" className={css.btnPrimarySm} onClick={() => setMode('details')}>
                    {tx('View Details', 'عرض التفاصيل')}
                  </button>
                )}
                {lb.track !== false && o.status !== 'Cancelled' && (
                  <button type="button" className={css.btnOutlineSm} onClick={() => setMode('tracking')}>
                    {tx('Track Order', 'تتبع الطلب')}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function AccountAdditionalView({ section, t, ar, catalog = [] }) {
  const tx = (en, a) => (ar ? a : en);
  const products = sampleProducts(catalog, ar);
  const [copied, setCopied] = useState('');

  const copy = (val) => {
    setCopied(val);
    setTimeout(() => setCopied(''), 1600);
  };

  if (section === 'wishlist' || section === 'recent') {
    const layout = section === 'wishlist' ? t.wishlistLayout : t.recentLayout;
    return (
      <div className={css.stack}>
        <h2>{section === 'wishlist' ? tx('My Wishlist', 'المفضلة') : tx('Recently Viewed', 'شوهد مؤخراً')}</h2>
        <div className={css.productMiniGrid} data-layout={layout}>
          {products.map((p) => (
            <div key={p.id} className={css.cardBox}>
              <div className={css.productThumb}>{p.image ? <img src={p.image} alt="" /> : <Heart size={20} />}</div>
              <strong>{p.name}</strong>
              <small className={css.mutedBlock}>{money(p.price, ar)}</small>
              {section === 'wishlist' && <button type="button" className={css.btnPrimarySm}>{tx('Add to Cart', 'أضف للسلة')}</button>}
            </div>
          ))}
        </div>
      </div>
    );
  }
  if (section === 'saved') {
    return (
      <div className={css.cardBox}>
        <h2>{tx('Saved for Later', 'محفوظ للشراء لاحقاً')}</h2>
        <div className={css.listRow}>
          <div>
            <strong>{products[0].name}</strong>
            <small className={css.mutedBlock}>{money(products[0].price, ar)}</small>
          </div>
          <button type="button" className={css.btnPrimarySm}>{tx('Move to Cart', 'نقل للسلة')}</button>
        </div>
      </div>
    );
  }
  if (section === 'loyalty') {
    return (
      <div className={css.stack}>
        <h2>{tx('Loyalty Program', 'برنامج الولاء')}</h2>
        <div className={css.loyaltyHero}>
          <small>{tx('GOLD MEMBERSHIP', 'العضوية الذهبية')}</small>
          <strong>4,500 {tx('Points', 'نقطة')}</strong>
          <div className={css.progressTrack}><div className={css.progressFill} style={{ width: '72%' }} /></div>
          <small>{tx('1,500 points to Platinum', 'متبقي 1,500 نقطة للبلاتينية')}</small>
        </div>
        {t.loyaltyLayout !== 'Compact summary' && (
          <div className={css.statsGrid} style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
            <div className={css.statCard}><strong>4,500</strong><small>{tx('Available', 'متاح')}</small></div>
            <div className={css.statCard}><strong>6,000</strong><small>{tx('Earned', 'مكتسب')}</small></div>
            <div className={css.statCard}><strong>1,500</strong><small>{tx('Redeemed', 'مستخدم')}</small></div>
          </div>
        )}
      </div>
    );
  }
  if (section === 'wallet') {
    return (
      <div className={css.stack}>
        <h2>{tx('My Wallet', 'محفظتي')}</h2>
        <div className={css.loyaltyHero}>
          <small>{tx('Available balance', 'الرصيد المتاح')}</small>
          <strong>{money(750, ar)}</strong>
        </div>
        <div className={css.cardBox}>
          <strong>{tx('Transaction History', 'سجل المعاملات')}</strong>
          <div className={css.listRow}><span>{tx('Order refund #GS-10258', 'استرداد طلب #GS-10258')}</span><b className={css.posVal}>+{money(500, ar)}</b></div>
          <div className={css.listRow}><span>{tx('Order payment #GS-10241', 'دفع طلب #GS-10241')}</span><b className={css.negVal}>−{money(150, ar)}</b></div>
        </div>
      </div>
    );
  }
  if (section === 'coupons') {
    const coupons = [
      { code: 'VIP20', title: '20% OFF', note: tx('Valid until 31 Dec 2026', 'صالح حتى 31 ديسمبر 2026') },
      { code: 'SHIPFREE', title: tx('FREE SHIPPING', 'شحن مجاني'), note: tx('Eligible orders only', 'للطلبات المؤهلة') },
    ];
    return (
      <div className={css.stack}>
        <h2>{tx('My Rewards & Coupons', 'الكوبونات والمكافآت')}</h2>
        <div className={t.couponsLayout === 'List' ? css.stackSm : css.addrGrid}>
          {coupons.map((c) => (
            <div key={c.code} className={css.cardBox}>
              <strong>{c.title}</strong>
              <div className={css.listRow}>
                <code>{c.code}</code>
                <button type="button" className={css.btnOutlineSm} onClick={() => copy(c.code)}>
                  {copied === c.code ? <><Check size={12} /> {tx('Copied', 'تم')}</> : <><Copy size={12} /> {tx('Copy', 'نسخ')}</>}
                </button>
              </div>
              <small className={css.mutedBlock}>{c.note}</small>
            </div>
          ))}
        </div>
      </div>
    );
  }
  if (section === 'referral') {
    return (
      <div className={css.stack}>
        <h2>{tx('Invite Your Friends', 'دعوة الأصدقاء')}</h2>
        <div className={css.cardBox}>
          <div className={css.listRow}>
            <code>AHMED25</code>
            <button type="button" className={css.btnPrimarySm} onClick={() => copy('AHMED25')}>
              {copied === 'AHMED25' ? tx('Copied', 'تم النسخ') : tx('Copy Code', 'نسخ الكود')}
            </button>
          </div>
        </div>
        <div className={css.statsGrid} style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
          <div className={css.statCard}><strong>12</strong><small>{tx('Successful referrals', 'إحالات ناجحة')}</small></div>
          <div className={css.statCard}><strong>{money(500, ar)}</strong><small>{tx('Earned rewards', 'مكافآت مكتسبة')}</small></div>
        </div>
      </div>
    );
  }
  if (section === 'reviews') {
    return (
      <div className={css.cardBox}>
        <h2>{tx('My Reviews', 'تقييماتي')}</h2>
        <div className={css.listRow}>
          <div>
            <strong>{products[0].name}</strong>
            <div className={css.stars}><Star size={13} fill="currentColor" /><Star size={13} fill="currentColor" /><Star size={13} fill="currentColor" /><Star size={13} fill="currentColor" /><Star size={13} fill="currentColor" /></div>
            <small className={css.mutedBlock}>{tx('Excellent product!', 'منتج ممتاز!')}</small>
          </div>
          <span className={css.statusBadge} data-kind="success">{tx('Published', 'منشور')}</span>
        </div>
      </div>
    );
  }
  if (section === 'returns') {
    return (
      <div className={css.cardBox}>
        <div className={css.cardHead}>
          <strong>{tx('Request #RT-1025', 'طلب استبدال #RT-1025')}</strong>
          <span className={css.statusBadge} data-kind="warn">{tx('Under Review', 'قيد المراجعة')}</span>
        </div>
        <small className={css.mutedBlock}>{tx('Order #GS-10258 · Exchange request', 'طلب #GS-10258 · طلب استبدال')}</small>
      </div>
    );
  }
  if (section === 'notifications') {
    return (
      <div className={css.stackSm}>
        <h2>{tx('Notifications', 'الإشعارات')}</h2>
        {[
          [tx('Your order has been shipped', 'تم شحن طلبك'), tx('Today · 9:00 AM', 'اليوم · 9:00 ص'), true],
          [tx('You earned 500 reward points', 'حصلت على 500 نقطة ولاء'), tx('Yesterday', 'أمس'), true],
          [tx('A new reward is available', 'مكافأة جديدة متاحة'), '20 Dec', false],
        ].map(([title, time, unread]) => (
          <div key={title} className={css.listCardRow}>
            <span className={css.inlineRowSm}>
              <Bell size={15} className={unread ? css.accentIcon : css.mutedBlock} />
              <span><strong>{title}</strong><small className={css.mutedBlock}>{time}</small></span>
            </span>
            <small className={unread ? css.accentText : css.mutedBlock}>{unread ? tx('Unread', 'جديد') : tx('Read', 'مقروء')}</small>
          </div>
        ))}
      </div>
    );
  }
  if (section === 'support') {
    return (
      <div className={css.stackSm}>
        <h2>{tx('How can we help you?', 'كيف يمكننا مساعدتك؟')}</h2>
        {[
          [tx('Live Chat', 'المحادثة المباشرة'), MessageCircle],
          [tx('Contact Us', 'تواصل معنا'), Headphones],
          [tx('My Support Requests', 'طلبات الدعم'), ShieldCheck],
          [tx('FAQ', 'الأسئلة الشائعة'), AlertCircle],
        ].map(([label, Icon]) => (
          <div key={label} className={css.listCardRow}>
            <span className={css.inlineRowSm}><Icon size={15} className={css.accentIcon} /><strong>{label}</strong></span>
            <span>›</span>
          </div>
        ))}
      </div>
    );
  }
  if (section === 'payments') {
    return (
      <div className={css.cardBox}>
        <div className={css.cardHead}>
          <span className={css.inlineRowSm}><CreditCard size={16} className={css.accentIcon} /><strong>VISA •••• 4582</strong></span>
          <span className={css.statusBadge} data-kind="success">{tx('Default', 'افتراضي')}</span>
        </div>
        <small className={css.mutedBlock}>{tx('Expires 08/2028 · Provider-managed token (never stored in design)', 'تنتهي 08/2028')}</small>
      </div>
    );
  }
  if (section === 'preferences') {
    return (
      <div className={css.stackSm}>
        <h2>{tx('My Preferences', 'تفضيلاتي')}</h2>
        {[
          [tx('Preferred Language', 'اللغة المفضلة'), ar ? 'العربية' : 'English'],
          [tx('Notifications', 'الإشعارات'), tx('Enabled', 'مفعل')],
          [tx('Marketing Emails', 'الرسائل التسويقية'), tx('Disabled', 'معطل')],
        ].map(([k, v]) => (
          <div key={k} className={css.listCardRow}>
            <strong>{k}</strong>
            <span className={css.mutedBlock}>{v}</span>
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className={css.cardBox}>
      <h2>{(ar ? t.customTitleAr : t.customTitle) || tx('Account Services', 'خدمات الحساب')}</h2>
      {/^https:\/\//i.test(t.customImageUrl || '') && <img className={css.customImg} src={t.customImageUrl} alt="" />}
      <p className={css.mutedBlock}>{(ar ? t.customBodyAr : t.customBody) || tx('Discover personalized services.', 'اكتشف خدمات مخصصة لك.')}</p>
      <button type="button" className={css.btnPrimarySm}>{t.customButtonText || tx('Explore Services', 'استكشف الخدمات')}</button>
      {t.customAccordion && (
        <details className={css.accordionBox}>
          <summary><strong>{tx('More details', 'تفاصيل إضافية')}</strong><ChevronDown size={14} /></summary>
          <div className={css.accordionBody}><small>{tx('Editable from Additional Sections in Account Builder.', 'قابل للتعديل من الأقسام الإضافية.')}</small></div>
        </details>
      )}
    </div>
  );
}

function AuthField({ label, type = 'text', placeholder = '', icon = 'user', fieldStyle = 'Standard', maxLength = undefined }) {
  const IconMap = { user: User, mail: Mail, phone: Phone, lock: Lock, calendar: Calendar, gift: Gift };
  const Icon = IconMap[icon] || User;
  if (fieldStyle === 'Floating label') {
    return (
      <label className={css.authField} data-style="Floating label">
        <input type={type} placeholder=" " maxLength={maxLength} />
        <span className={css.floatingText}>{label}</span>
      </label>
    );
  }
  if (fieldStyle === 'Icon') {
    return (
      <label className={css.authField} data-style="Icon">
        <span className={css.authFieldLabel}>{label}</span>
        <div className={css.authInputWrap}>
          <Icon size={15} className={css.authFieldIcon} aria-hidden="true" />
          <input type={type} placeholder={placeholder} maxLength={maxLength} />
        </div>
      </label>
    );
  }
  return (
    <label className={css.authField} data-style="Standard">
      <span className={css.authFieldLabel}>{label}</span>
      <input type={type} placeholder={placeholder} maxLength={maxLength} />
    </label>
  );
}

const regFieldMeta = (key) => {
  if (key === 'email') return { type: 'email', icon: 'mail' };
  if (key === 'mobile') return { type: 'tel', icon: 'phone' };
  if (key === 'password' || key === 'confirmPassword') return { type: 'password', icon: 'lock' };
  if (key === 'dob') return { type: 'date', icon: 'calendar' };
  if (key === 'referralCode') return { type: 'text', icon: 'gift' };
  return { type: 'text', icon: 'user' };
};

export function AccountAuthPreview({ t, ar, scenario }) {
  const tx = (en, a) => (ar ? a : en);
  const rb = t.regBlocks || {};
  const fieldStyle = t.loginFieldStyle || 'Standard';

  if (scenario === 'Verification') {
    return (
      <div className={css.authStack}>
        {t.otpStyle === 'Single field' ? (
          <AuthField
            label={tx('Verification code', 'رمز التحقق')}
            placeholder="258149"
            icon="lock"
            fieldStyle={fieldStyle}
            maxLength={6}
          />
        ) : (
          <div className={css.otpBoxes}>
            {['2', '5', '8', '', '', ''].map((v, i) => (
              <input key={i} maxLength={1} defaultValue={v} aria-label={`Digit ${i + 1}`} />
            ))}
          </div>
        )}
        <button type="button" className={css.btnPrimary}>{tx('Verify Code', 'تأكيد الكود')}</button>
        <small className={css.authHint}>{tx('Resend code in 00:28 · Change mobile number', 'إعادة الإرسال خلال 00:28')}</small>
      </div>
    );
  }

  if (scenario === 'Complete profile') {
    const visible = registrationBlocks.filter(([k]) => rb[k] !== false && !['createBtn', 'loginLink'].includes(k));
    const inputBlocks = visible.filter(([k]) => k !== 'terms' && k !== 'marketing');
    const consentBlocks = visible.filter(([k]) => k === 'terms' || k === 'marketing');
    return (
      <div className={css.authStack}>
        <div className={css.authFieldsGrid}>
          {inputBlocks.map(([k, rawLabel]) => {
            const label = rawLabel.replace(/\s*\(.*\)/, '');
            const meta = regFieldMeta(k);
            return (
              <AuthField
                key={k}
                label={label}
                type={meta.type}
                icon={meta.icon}
                placeholder={label}
                fieldStyle={fieldStyle}
              />
            );
          })}
        </div>
        {consentBlocks.map(([k, rawLabel]) => (
          <label key={k} className={css.checkLine}>
            <input type="checkbox" />
            <span>{rawLabel.replace(/\s*\(.*\)/, '')}</span>
          </label>
        ))}
        <button type="button" className={css.btnPrimary}>{tx('Create Account', 'إنشاء حساب')}</button>
        <small className={css.authHint}>{tx('Already have an account? Sign In', 'لديك حساب بالفعل؟ تسجيل الدخول')}</small>
      </div>
    );
  }

  if (scenario === 'Recovery') {
    return (
      <div className={css.authStack}>
        <AuthField
          label={tx('Email or mobile', 'البريد أو رقم الهاتف')}
          placeholder="+20 10•••••••"
          icon="mail"
          fieldStyle={fieldStyle}
        />
        <button type="button" className={css.btnPrimary}>{tx('Send verification', 'إرسال رمز الاستعادة')}</button>
        <small className={css.authHint}>{tx('Forgot Password → Reset Password → Reset Success', 'نسيت كلمة المرور ← تعيين كلمة جديدة ← تم بنجاح')}</small>
      </div>
    );
  }

  if (scenario === 'Guest choice') {
    if (t.guestPolicy === 'Account required') {
      return (
        <div className={css.authStack}>
          <small className={css.mutedBlock}>{tx('An account is required to complete checkout.', 'يجب تسجيل الدخول لإتمام الطلب.')}</small>
          <AuthField
            label={tx('Mobile number', 'رقم الهاتف')}
            type="tel"
            placeholder="+20 10•••••••"
            icon="phone"
            fieldStyle={fieldStyle}
          />
          <button type="button" className={css.btnPrimary}>{tx('Continue', 'متابعة')}</button>
        </div>
      );
    }
    if (t.guestPolicy === 'Guest first') {
      return (
        <div className={css.authStack}>
          <div className={css.authFieldsGrid}>
            <AuthField
              label={tx('Full name *', 'الاسم الكامل *')}
              placeholder={tx('Enter full name', 'أدخل اسمك')}
              icon="user"
              fieldStyle={fieldStyle}
            />
            <AuthField
              label={tx('Mobile number *', 'رقم الهاتف *')}
              type="tel"
              placeholder="+20 10•••••••"
              icon="phone"
              fieldStyle={fieldStyle}
            />
          </div>
          <button type="button" className={css.btnPrimary}>{tx('Continue to delivery', 'المتابعة للتوصيل')}</button>
          <small className={css.authHint}>{tx('Already have an account? Sign in', 'لديك حساب؟ تسجيل الدخول')}</small>
        </div>
      );
    }
    return (
      <div className={css.authStack}>
        <button type="button" className={css.btnPrimary}>{tx('Sign In', 'تسجيل الدخول')}</button>
        <button type="button" className={css.btnOutline}>{tx('Continue as Guest', 'المتابعة كزائر')}</button>
        <small className={css.authHint}>{tx('No account needed for guest checkout.', 'لا يلزم إنشاء حساب للطلب كزائر.')}</small>
      </div>
    );
  }

  const m = t.loginMethod;
  const isOtp = m === 'Mobile OTP';
  const isEmail = m === 'Email & password';
  return (
    <div className={css.authStack}>
      <div className={css.authFieldsGrid}>
        {isEmail ? (
          <AuthField
            label={tx('Email address', 'البريد الإلكتروني')}
            type="email"
            placeholder={tx('Enter email address', 'أدخل البريد الإلكتروني')}
            icon="mail"
            fieldStyle={fieldStyle}
          />
        ) : (
          <AuthField
            label={tx('Mobile number', 'رقم الموبايل')}
            type="tel"
            placeholder={tx('+20 | Enter mobile number', '+20 | أدخل رقم الموبايل')}
            icon="phone"
            fieldStyle={fieldStyle}
          />
        )}
        {!isOtp && (
          <AuthField
            label={tx('Password', 'كلمة المرور')}
            type="password"
            placeholder="••••••••"
            icon="lock"
            fieldStyle={fieldStyle}
          />
        )}
      </div>
      {!isOtp && t.showRecoveryLinks && (
        <small className={css.authRecoveryLink}>{tx('Forgot password?', 'نسيت كلمة المرور؟')}</small>
      )}
      <button type="button" className={css.btnPrimary}>
        {isOtp ? tx('Send Code', 'إرسال الرمز') : tx('Sign In', 'تسجيل الدخول')}
      </button>
      {!isOtp && (
        <small className={css.authHint}>{tx('New customer? Create account', 'عميل جديد؟ إنشاء حساب')}</small>
      )}
    </div>
  );
}

export function AccountStateView({ scenario, t, ar }) {
  const tx = (en, a) => (ar ? a : en);
  if (scenario === 'Loading') {
    if (t.loadingStyle === 'Spinner') {
      return <div className={css.stateCard}><span className={css.spinner} /><p>{tx('Loading account…', 'جارٍ تحميل الحساب…')}</p></div>;
    }
    if (t.loadingStyle === 'Progress bar') {
      return <div className={css.stateCard}><div className={css.progressTrack} style={{ width: '100%' }}><div className={css.progressFill} style={{ width: '55%' }} /></div><p>{tx('Loading account…', 'جارٍ تحميل الحساب…')}</p></div>;
    }
    return <div className={css.stackSm}><div className={css.skeletonBlock} /><div className={css.skeletonBlock} style={{ height: 48 }} /><div className={css.skeletonBlock} style={{ height: 48 }} /></div>;
  }
  const map = {
    Empty: [Package, tx('No orders yet', 'لا توجد طلبات بعد'), tx('Start shopping and discover our products.', 'ابدأ التسوق واكتشف منتجاتنا.'), tx('Start Shopping', 'ابدأ التسوق'), 'neutral'],
    Error: [AlertCircle, tx('Unable to load your account', 'تعذّر تحميل حسابك'), tx('Please try again.', 'يرجى المحاولة مرة أخرى.'), tx('Try Again', 'إعادة المحاولة'), 'danger'],
    Success: [CheckCircle2, tx('Profile updated successfully', 'تم تحديث البيانات بنجاح'), tx('Your changes have been saved.', 'تم حفظ التغييرات.'), '', 'success'],
    'Session expired': [Clock, tx('Your session has expired', 'انتهت صلاحية الجلسة'), tx('Please sign in again to continue.', 'يرجى تسجيل الدخول مجدداً.'), tx('Sign In Again', 'تسجيل الدخول'), 'warn'],
    'Access restricted': [Lock, tx('This section is unavailable', 'هذا القسم غير متاح'), tx('This service is not available for your account.', 'هذه الخدمة غير متاحة لحسابك.'), tx('Back to Account', 'العودة للحساب'), 'neutral'],
    'Verification required': [ShieldCheck, tx('Verification Required', 'مطلوب تأكيد الحساب'), tx('Follow the verification steps to continue.', 'أكمل خطوات التحقق للمتابعة.'), tx('Verify', 'تحقق الآن'), 'warn'],
    'Service unavailable': [RotateCcw, tx('Service unavailable', 'الخدمة غير متاحة حالياً'), tx('Please try again later.', 'يرجى المحاولة لاحقاً.'), tx('Try Again', 'إعادة المحاولة'), 'neutral'],
    Processing: [RefreshCw, tx('Processing your request', 'جارٍ معالجة طلبك'), tx('Please wait for confirmation.', 'يرجى انتظار التأكيد.'), '', 'info'],
  };
  const [Icon, title, desc, cta, kind] = map[scenario] || map.Empty;
  return (
    <div className={css.stateCard} data-kind={kind}>
      <Icon size={32} />
      <h3>{title}</h3>
      <p>{desc}</p>
      {cta && <button type="button" className={css.btnPrimarySm}>{cta}</button>}
    </div>
  );
}

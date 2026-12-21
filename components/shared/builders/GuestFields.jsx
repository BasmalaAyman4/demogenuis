import { Fragment } from 'react';
import { User, Phone, MapPin } from 'lucide-react';
import css from './CommerceSurface.module.css';

export function guestFields(t, locale, values, update, regions = []) {
  const tx = (en, a) => (locale === 'ar' ? a : en);
  const reqMark = (required) => {
    if (!required || t.requiredMark === 'None') return null;
    if (t.requiredMark === 'Text') return <em className={css.reqText}> ({tx('Required', 'مطلوب')})</em>;
    return <em className={css.reqStar}> *</em>;
  };
  function field(name, title, autoComplete, options = {}, Icon = null) {
    const isRequired = options.required !== false;
    const floating = t.inputStyle === 'Floating';
    const withIcon = t.inputStyle === 'Icon' && Icon;
    return (
      <label
        key={name}
        className={css.formField}
        data-input-style={t.inputStyle || 'Standard'}
      >
        <span className={css.fieldLabel}>
          {title}
          {reqMark(isRequired)}
        </span>
        <div className={css.inputWrap}>
          {withIcon && <Icon size={15} className={css.fieldIcon} aria-hidden="true" />}
          <input
            name={name}
            required={isRequired}
            maxLength={100}
            autoComplete={autoComplete}
            placeholder={floating ? title : options.placeholder}
            value={values[name] || ''}
            onChange={(e) => update(name, e.target.value)}
            {...options}
          />
        </div>
      </label>
    );
  }
  const phone = { type: 'tel', pattern: '[+]?[0-9]{8,15}', maxLength: 16 };
  const number = { type: 'number', min: 1, max: 999999 };
  const addressLabel = values.addressLabel || 'Home';
  const sameBilling = values.sameBilling !== false;

  return {
    contact: (
      <Fragment>
        {field('firstName', tx('First name', 'الاسم الأول'), 'given-name', { pattern: '.*\\S.*' }, User)}
        {field('lastName', tx('Last name', 'اسم العائلة'), 'family-name', { pattern: '.*\\S.*' }, User)}
        {field('userMobile', tx('Mobile number', 'رقم الهاتف'), 'tel', phone, Phone)}
        {t.alternative &&
          field(
            'anotherMobile',
            tx('Another phone (optional)', 'رقم إضافي (اختياري)'),
            'off',
            { ...phone, required: false },
            Phone,
          )}
      </Fragment>
    ),
    address: (
      <Fragment>
        {t.showCountry &&
          field('country', tx('Country', 'الدولة'), 'country-name', { required: false, placeholder: tx('Egypt', 'مصر') }, MapPin)}
        <label className={css.formField} data-input-style={t.inputStyle || 'Standard'}>
          <span className={css.fieldLabel}>
            {tx('Governorate', 'المحافظة')}
            {reqMark(true)}
          </span>
          <select
            required
            value={values.governorateCode || ''}
            onChange={(e) => update('governorateCode', e.target.value)}
          >
            <option value="">{tx('Choose a governorate', 'اختار المحافظة')}</option>
            {regions.map((r) => (
              <option key={r.code} value={r.code}>
                {r.name}
              </option>
            ))}
          </select>
        </label>
        {t.showCityArea &&
          field(
            'cityArea',
            tx('City / Area', 'المدينة / المنطقة'),
            'address-level2',
            { required: false, placeholder: tx('Nasr City', 'مدينة نصر') },
            MapPin,
          )}
        {field(
          'streetName',
          tx('Area and street', 'المنطقة والشارع'),
          'address-line1',
          { pattern: '.*\\S.*' },
          MapPin,
        )}
        {field('buldingNo', tx('Building number', 'رقم المبنى'), 'off', number)}
        {field('floorNo', tx('Floor (optional)', 'الدور (اختياري)'), 'off', {
          ...number,
          min: 0,
          required: false,
        })}
        {field('flatNo', tx('Apartment (optional)', 'الشقة (اختياري)'), 'off', {
          ...number,
          required: false,
        })}
        {t.showLandmark &&
          field('landmark', tx('Landmark (optional)', 'علامة مميزة (اختياري)'), 'off', {
            required: false,
          })}
        {t.showPostalCode &&
          field('postalCode', tx('Postal code (optional)', 'الرمز البريدي (اختياري)'), 'postal-code', {
            required: false,
          })}
        {t.instructions &&
          field(
            'adressAdditionalInfo',
            tx('Delivery notes (optional)', 'تعليمات التوصيل (اختياري)'),
            'off',
            { required: false },
          )}
        {t.showAddressLabel && (
          <div className={css.addressMetaRow}>
            <small>{tx('Address label', 'تسمية العنوان')}</small>
            <div className={css.labelChips}>
              {[
                ['Home', tx('Home', 'المنزل')],
                ['Work', tx('Work', 'العمل')],
                ['Other', tx('Other', 'أخرى')],
              ].map(([id, text]) => (
                <button
                  key={id}
                  type="button"
                  data-selected={addressLabel === id}
                  onClick={() => update('addressLabel', id)}
                >
                  {text}
                </button>
              ))}
            </div>
          </div>
        )}
        {t.showLocation && (
          <div className={css.mapPickerRow}>
            <small>{tx('Location (when supported)', 'تحديد الموقع على الخريطة')}</small>
            <button type="button" className={css.mapBtn}>
              <MapPin size={14} /> {tx('Choose on Map', 'اختر على الخريطة')}
            </button>
          </div>
        )}
        {t.showBillingAddress && (
          <div className={css.billingBox}>
            <strong className={css.subLabel}>{tx('Billing Address', 'عنوان الفاتورة')}</strong>
            <label className={css.billingRadio}>
              <input
                type="radio"
                name="billing-mode"
                checked={sameBilling}
                onChange={() => update('sameBilling', true)}
              />
              {tx('Same as delivery', 'نفس عنوان التوصيل')}
            </label>
            <label className={css.billingRadio}>
              <input
                type="radio"
                name="billing-mode"
                checked={!sameBilling}
                onChange={() => update('sameBilling', false)}
              />
              {tx('Different billing address', 'عنوان فاتورة مختلف')}
            </label>
            {!sameBilling && (
              <input
                type="text"
                className={css.billingInput}
                placeholder={tx('Enter billing address', 'أدخل عنوان الفاتورة')}
                value={values.billingAddress || ''}
                onChange={(e) => update('billingAddress', e.target.value)}
              />
            )}
          </div>
        )}
      </Fragment>
    ),
  };
}

export function memberPreviewSlots(t, locale, selectedAddr = 'home', setSelectedAddr = () => {}) {
  const tx = (en, a) => (locale === 'ar' ? a : en);
  const saved = [
    {
      id: 'home',
      label: tx('Home', 'المنزل'),
      default: true,
      name: tx('Ahmed Mohamed', 'أحمد محمد'),
      line: tx('Nasr City, Cairo', 'مدينة نصر، القاهرة'),
      phone: '+20 10•••••••',
    },
    {
      id: 'work',
      label: tx('Work', 'العمل'),
      default: false,
      name: tx('Ahmed Mohamed', 'أحمد محمد'),
      line: tx('New Cairo, Cairo', 'التجمع الخامس، القاهرة'),
      phone: '+20 10•••••••',
    },
  ];
  const layout = t.savedAddressLayout || 'Cards';
  return {
    member: true,
    addressSelected: true,
    contact: (
      <div className={css.compactProfile}>
        <div className={css.profileAvatar}>
          <User size={22} />
        </div>
        <div className={css.profileInfo}>
          <b>{tx('Ahmed Mohamed', 'أحمد محمد')}</b>
          <small>+20 10•••••••</small>
          <span className={css.signedInTag}>✓ {tx('Signed in', 'مسجّل الدخول')}</span>
        </div>
        <button type="button" className={css.profileEditBtn}>
          {tx('Edit', 'تعديل')}
        </button>
      </div>
    ),
    address: (
      <div className={css.savedAddresses}>
        <strong className={css.subLabel}>{tx('Saved Addresses', 'العناوين المحفوظة')}</strong>
        {layout === 'Dropdown' ? (
          <select
            className={css.choiceSelect}
            value={selectedAddr}
            onChange={(e) => setSelectedAddr(e.target.value)}
          >
            {saved.map((a) => (
              <option key={a.id} value={a.id}>
                {a.label} — {a.line}
              </option>
            ))}
          </select>
        ) : (
          <div className={css.savedAddrGrid} data-layout={layout}>
            {saved.map((a) => (
              <label key={a.id} className={css.savedAddrCard} data-selected={selectedAddr === a.id}>
                <input
                  type="radio"
                  name="preview-saved-addr"
                  checked={selectedAddr === a.id}
                  onChange={() => setSelectedAddr(a.id)}
                />
                <div className={css.savedAddrBody}>
                  <div className={css.choiceTitleRow}>
                    <b>{a.label}</b>
                    {a.default && <span className={css.choiceBadge}>{tx('Default', 'افتراضي')}</span>}
                  </div>
                  <small>{a.name}</small>
                  <small>{a.line}</small>
                  {layout === 'Cards' && <small>{a.phone}</small>}
                </div>
              </label>
            ))}
          </div>
        )}
        <button type="button" className={css.addAddrBtn}>
          + {tx('Add New Address', 'إضافة عنوان جديد')}
        </button>
        <small className={css.choiceHint}>
          {tx(
            `New address form opens as: ${t.addressFormLayout || 'Inline'}`,
            `يُفتح نموذج إضافة العنوان كـ: ${t.addressFormLayout === 'Modal' ? 'نافذة منبثقة' : t.addressFormLayout === 'Drawer' ? 'لوحة جانبية' : 'داخل الصفحة'}`,
          )}
        </small>
      </div>
    ),
  };
}

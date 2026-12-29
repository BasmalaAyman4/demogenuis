'use client';

import { AlertCircle, CircleX, Inbox, LoaderCircle } from 'lucide-react';
import { useStoreSettings } from './StoreSettingsContext';
import css from './StorefrontState.module.css';

const icons = { loading: LoaderCircle, error: AlertCircle, failed: CircleX, empty: Inbox };
const labels = {
  loading: ['Loading…', 'جارٍ التحميل…'],
  empty: ['Nothing to show', 'لا توجد نتائج'],
  error: ['Something went wrong', 'حدث خطأ'],
  failed: ['Action failed', 'لم تكتمل العملية'],
  retry: ['Try again', 'حاول مرة أخرى'],
};

/** @param {{type: 'loading' | 'error' | 'failed' | 'empty', locale?: string, title?: string, description?: string, image?: string, children?: import('react').ReactNode, retry?: () => void, compact?: boolean}} props */
export default function StorefrontState({ type, locale, title, description, image, children, retry, compact }) {
  const { states, locale: storeLocale } = useStoreSettings();
  const Icon = icons[type];
  const localeIndex = (locale || storeLocale) === 'ar' ? 1 : 0;
  const presentation = states[type];
  return <section className={css.state} data-presentation={presentation} data-gs-store-state={type}
    data-compact={compact || undefined}
    role={type === 'error' || type === 'failed' ? 'alert' : 'status'} aria-busy={type === 'loading' || undefined}>
    {presentation === 'skeleton' || presentation === 'progress' ? (
      <div className={css.indicator} aria-hidden="true"><i /><i /><i /></div>
    ) : image ? <img className={css.image} src={image} alt="" /> : <Icon className={css.icon} aria-hidden="true" />}
    <h2 data-gs-heading="">{title || labels[type][localeIndex]}</h2>
    {description && <p>{description}</p>}
    {retry && <button type="button" data-gs-action="" onClick={retry}>{labels.retry[localeIndex]}</button>}
    {children}
  </section>;
}

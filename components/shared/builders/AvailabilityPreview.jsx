import { AlertCircle, CheckCircle2, CircleOff, Flame } from 'lucide-react';
import { availabilityFeatures, stockStatus } from './availabilityModel';
import styles from './AvailabilityPreview.module.css';

export default function AvailabilityPreview({ stock, settings, arabic }) {
  const { state, text: english } = stockStatus(stock, settings);
  const text = !arabic ? english : !stock ? 'نفد المخزون' :
    state === 'low-stock' ? (settings.showStockCount ? `متبقي ${stock} فقط` : 'كمية محدودة') :
    settings.showStockCount ? `متوفر ${stock}` : 'متوفر';
  const { layout } = settings;
  const features = availabilityFeatures(layout);
  const callout = features.urgency && state === 'low-stock';
  const capacity = Math.max(1, settings.progressCapacity);
  const Icon = callout ? Flame : state === 'sold-out' ? CircleOff : state === 'low-stock' ? AlertCircle : CheckCircle2;
  return <div className={styles.availability} role="status" data-availability-layout={layout} data-stock-state={state}>
    <div className={styles.status}>
      {layout === 'inline' && <span className={styles.dot} aria-hidden="true" />}
      {(features.urgency || layout === 'card') && <Icon size={17} aria-hidden="true" />}
      <span>{callout && <strong>{arabic && settings.urgencyLabel === 'Hurry up!' ? 'أسرع!' : settings.urgencyLabel} </strong>}{text}</span>
    </div>
    {features.progress && <progress aria-label="Stock remaining relative to the stock target"
      max={capacity} value={Math.min(stock, capacity)} />}
  </div>;
}

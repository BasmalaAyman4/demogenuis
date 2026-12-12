import { Minus, Plus } from 'lucide-react';
import styles from './PurchasePreview.module.css';

export function QuantityStepper({ value, onChange, stock }) {
  return <div className={styles.stepper} role="group" aria-label="Quantity selector">
    <button type="button" aria-label="Decrease quantity" disabled={value <= 1} onClick={() => onChange(value - 1)}><Minus size={14} /></button>
    <output aria-label="Selected quantity">{value}</output>
    <button type="button" aria-label="Increase quantity" disabled={value >= stock} onClick={() => onChange(value + 1)}><Plus size={14} /></button>
  </div>;
}


import { useId, useState } from 'react';
import { Check, Image } from 'lucide-react';
import { availableChoices } from './variantModel';
import styles from './VariantPreview.module.css';
export { styles };
const swatchLayouts = ['circles', 'squares', 'fabric-swatches', 'swatch-with-check'];
const imageLayouts = ['product-images', 'image-sizes'];

function ChoiceVisual({ option, layout, selected, image }) {
  if (swatchLayouts.includes(layout)) {
    return <span className={styles.swatch} style={{ '--swatch': option.hex || '#e8e1ee' }} aria-hidden="true">
      {selected && layout === 'swatch-with-check' && <Check size={15} />}
    </span>;
  }
  if (imageLayouts.includes(layout)) {
    const src = option.image || image;
    return <span className={styles.thumbnail} style={{ backgroundColor: option.hex }} aria-hidden="true">
      {src ? <img src={src} alt="" loading="lazy" /> : <Image size={20} strokeWidth={1.4} />}
    </span>;
  }
  return null;
}

export function VariantSelector({ name, layout, options, selected, onChange, unavailable, image, selection = "border", showName = true, maxVisible }) {
  const id = useId();
  const [expanded, setExpanded] = useState(false);
  const choices = availableChoices(options, unavailable);
  const selectedOption = choices.find(option => option.id === selected);
  if (!choices.length) return null;
  if (layout === 'dropdown') {
    return <label className={styles.field}>{name}
      <select value={selectedOption?.id ?? ''} onChange={event => {
        const option = choices.find(row => String(row.id) === event.target.value);
        if (option) onChange(option.id);
      }}>
        {!selectedOption && <option value="" disabled>Choose {name.toLowerCase()}</option>}
        {choices.map(option => <option key={option.id} value={option.id} disabled={option.unavailable}>{option.name}{option.unavailable ? ' (unavailable)' : ''}</option>)}
      </select>
    </label>;
  }

  const extra = choices.length - (maxVisible || choices.length);
  const visible = extra > 0 && !expanded ? choices.slice(0, maxVisible) : choices;
  const arabic = /[ء-ي]/.test(name);
  const action = expanded ? (arabic ? 'عرض أقل' : 'Show fewer') : (arabic ? 'عرض المزيد' : 'Show more');
  return <fieldset className={styles.group} data-selection={selection} data-variant-layout={layout} data-unavailable={unavailable}>
    <legend>{name}{showName && selectedOption && <span> · {selectedOption.name}</span>}</legend>
    <div className={styles.choices}>
      {visible.map(option => {
        const active = option.id === selected;
        return layout === 'radio-list' ? <label className={styles.radio} key={option.id}>
          <input type="radio" name={id} checked={active} disabled={option.unavailable} onChange={() => onChange(option.id)} />
          <span>{option.name}</span>
        </label> : <button key={option.id} className={styles.choice} type="button" aria-label={option.name}
          title={option.unavailable ? `${option.name} (unavailable)` : option.name}
          aria-pressed={active} disabled={option.unavailable} onClick={() => onChange(option.id)}>
          <ChoiceVisual option={option} layout={layout} selected={active} image={image} />
          {!swatchLayouts.includes(layout) && <span>{option.name}</span>}
          {layout==='size-cards' && <small>{option.unavailable?(name==='المقاس'?'نفد':'Sold out'):(name==='المقاس'?'متاح':'In stock')}</small>}
          {active && selection!=='border' && layout!=='swatch-with-check' && <Check className={styles.mark} size={14} aria-hidden="true"/>}
        </button>;
      })}
      {extra > 0 && <button type="button" className={[styles.choice, styles.more].join(' ')}
        aria-expanded={expanded} title={action} aria-label={action + ' · ' + name}
        onClick={() => setExpanded(!expanded)}>
        <span dir="ltr">{expanded ? '−' : '+' + extra}</span>
      </button>}
    </div>
  </fieldset>;
}


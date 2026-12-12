import { useId, useState } from 'react';
import { Check, Image, Ruler, X } from 'lucide-react';
import { availableChoices } from './variantModel';
import styles from './VariantPreview.module.css';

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

function VariantSelector({ name, layout, options, selected, onChange, unavailable, image }) {
  const id = useId();
  const choices = availableChoices(options, unavailable);
  const selectedOption = choices.find(option => option.id === selected);
  if (!choices.length) return null;
  if (layout === 'dropdown') {
    return <label className={styles.field}>{name}
      <select value={selectedOption?.id ?? ''} onChange={event => onChange(event.target.value)}>
        {!selectedOption && <option value="" disabled>Choose {name.toLowerCase()}</option>}
        {choices.map(option => <option key={option.id} value={option.id} disabled={option.unavailable}>{option.name}{option.unavailable ? ' (unavailable)' : ''}</option>)}
      </select>
    </label>;
  }

  return <fieldset className={styles.group} data-variant-layout={layout} data-unavailable={unavailable}>
    <legend>{name}{selectedOption && <span> · {selectedOption.name}</span>}</legend>
    <div className={styles.choices}>
      {choices.map(option => {
        const active = option.id === selected;
        return layout === 'radio-list' ? <label className={styles.radio} key={option.id}>
          <input type="radio" name={id} checked={active} disabled={option.unavailable} onChange={() => onChange(option.id)} />
          <span>{option.name}</span>
        </label> : <button key={option.id} className={styles.choice} type="button" aria-label={option.name}
          title={option.unavailable ? `${option.name} (unavailable)` : option.name}
          aria-pressed={active} disabled={option.unavailable} onClick={() => onChange(option.id)}>
          <ChoiceVisual option={option} layout={layout} selected={active} image={image} />
          {!swatchLayouts.includes(layout) && <span>{option.name}</span>}
        </button>;
      })}
    </div>
  </fieldset>;
}

function GuideContent({ charts }) {
  if (charts.length) {
    return <div className={styles.charts}>{charts.map((src, index) => <img key={src} src={src} alt={`Product size chart ${index + 1}`} loading="lazy" />)}</div>;
  }
  return null;
}

function SizeGuide({ charts, layout, arabic }) {
  const [open, setOpen] = useState(false);
  if (layout === 'inline') return <div className={styles.guide}><strong>{arabic ? "دليل المقاسات" : "Size guide"}</strong><GuideContent charts={charts} /></div>;
  if (layout === 'accordion') return <details className={styles.guide}><summary>{arabic ? "دليل المقاسات" : "Size guide"}</summary><GuideContent charts={charts} /></details>;
  return <div className={styles.guide}>
    <button type="button" aria-haspopup="dialog" onClick={() => setOpen(true)}><Ruler size={16} /> {arabic ? "دليل المقاسات" : "Size guide"}</button>
    {open && <dialog className={styles.dialog} data-presentation={layout} aria-label="Size guide"
      ref={element => { if (element && !element.open) element.showModal(); }} onClose={() => setOpen(false)}>
      <header><strong>{arabic ? "دليل المقاسات" : "Size guide"}</strong><button type="button" autoFocus aria-label="Close size guide" onClick={event => event.currentTarget.closest('dialog').close()}><X size={18} /></button></header>
      <GuideContent charts={charts} />
    </dialog>}
  </div>;
}

export default function VariantPreview({ product, settings, color, onColorChange, selectedSize, setSelectedSize, arabic }) {
  const image = product.colors.find(option => option.id === color)?.image || product.media.find(item => item.type === 'image')?.src;
  return <div className={styles.variants}>
    {settings.showColors && <VariantSelector name={arabic ? "اللون" : "Color"} layout={settings.colorLayout} options={product.colors}
      selected={color} onChange={onColorChange} unavailable={settings.unavailableOptions} />}
    {settings.showSizes && <VariantSelector name={arabic ? "المقاس" : "Size"} layout={settings.sizeLayout} options={product.sizes}
      selected={selectedSize} onChange={setSelectedSize} unavailable={settings.unavailableOptions} image={image} />}
    {settings.showSizes && settings.showSizeGuide && product.sizeCharts.length > 0 && <SizeGuide arabic={arabic} key={settings.sizeGuideLayout} charts={product.sizeCharts} layout={settings.sizeGuideLayout} />}
  </div>;
}

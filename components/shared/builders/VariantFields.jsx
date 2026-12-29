import { useState } from 'react';
import { Ruler, X } from 'lucide-react';
import { VariantSelector, styles } from './VariantSelector';
import { useStoreSettings } from './StoreSettingsContext';
function GuideContent({ charts }) {
  if (charts.length) {
    return <div className={styles.charts}>{charts.map((src, index) => <img key={src} src={src} alt={`Product size chart ${index + 1}`} loading="lazy" />)}</div>;
  }
return <table className={styles.measurements}>
    <caption>Sample measurements in cm</caption>
    <thead><tr><th scope="col">Size</th><th scope="col">Chest</th><th scope="col">Waist</th></tr></thead>
    <tbody>{[['XS', '82', '64'], ['S', '86', '68'], ['M', '92', '74'], ['L', '98', '80'], ['XL', '104', '86']].map(([size, chest, waist]) =>
      <tr key={size}><th scope="row">{size}</th><td>{chest}</td><td>{waist}</td></tr>
    )}</tbody>
  </table>;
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

export default function VariantPreview({ product, settings, color, onColorChange, selectedSize, setSelectedSize, arabic, sample = false }) {
  const { variants } = useStoreSettings();
  const image = product.colors.find(option => option.id === color)?.image || product.media.find(item => item.type === 'image')?.src;
  return <div className={styles.variants}>
    {settings.showColors && <VariantSelector name={arabic ? "اللون" : "Color"} layout={variants.productColor ? variants.colorLayout : settings.colorLayout} options={product.colors}
      selected={color} onChange={onColorChange} unavailable={settings.unavailableOptions} />}
    {settings.showSizes && <VariantSelector name={arabic ? "المقاس" : "Size"} layout={variants.productSize ? variants.sizeLayout : settings.sizeLayout} options={product.sizes}
      selected={selectedSize} onChange={setSelectedSize} unavailable={settings.unavailableOptions} image={image} />}
    {settings.showSizes && settings.showSizeGuide && (sample || product.sizeCharts.length > 0) && <SizeGuide arabic={arabic} key={settings.sizeGuideLayout} charts={product.sizeCharts} layout={settings.sizeGuideLayout} />}
  </div>;
}

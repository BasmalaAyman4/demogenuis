import { useState } from 'react';
import { ChevronLeft, ChevronRight, Image, Maximize2, Play, X } from 'lucide-react';
import styles from './ProductGallery.module.css';

function MediaContent({ item, label, thumbnail = false }) {
  if (item?.type === 'video') {
    return thumbnail ? <Play size={18} aria-hidden="true" /> : <video src={item.src} aria-label={label} controls playsInline preload="metadata" />;
  }
  return item?.src ? <img src={item.src} alt={thumbnail ? '' : label} loading="lazy" />
    : <span className={styles.placeholder} aria-hidden="true"><Image size={thumbnail ? 15 : 32} strokeWidth={1.25} /></span>;
}

function MediaTile({ item, index, label, onExpand, featured = false }) {
  const name = item?.alt || `${label}, media ${index + 1}`;
  const content = <MediaContent item={item} label={name} />;
  return <div className={styles.tile} data-featured={featured || undefined} data-tone={index % 5}>
    {onExpand && item?.type !== 'video' ? <button className={styles.mediaButton} type="button" onClick={onExpand} aria-label={`Open media ${index + 1}`}>
      {content}<span className={styles.expand}><Maximize2 size={15} /></span>
    </button> : content}
  </div>;
}

function Navigation({ index, count, onChange, dots = false }) {
  if (count < 2) return null;
  const move = step => onChange((index + step + count) % count);
  return <>
    <div className={styles.arrows}>
      <button type="button" aria-label="Previous gallery media" onClick={() => move(-1)}><ChevronLeft size={17} /></button>
      <button type="button" aria-label="Next gallery media" onClick={() => move(1)}><ChevronRight size={17} /></button>
    </div>
    {dots && <div className={styles.dots}>{Array.from({ length: count }, (_, position) =>
      <button key={position} type="button" aria-label={`Go to gallery media ${position + 1}`} aria-current={position === index ? 'true' : undefined} onClick={() => onChange(position)} />
    )}</div>}
  </>;
}

export default function ProductGallery({ name, items, settings }) {
  const [current, setCurrent] = useState(0);
  const [expanded, setExpanded] = useState(null);
  const index = Math.min(current, Math.max(0, items.length - 1));
  const { layout } = settings;
  const collection = ['grid', 'stacked', 'mosaic'].includes(layout);
  const featuredGrid = layout === 'featured-grid';
  const hasThumbnails = ['vertical-thumbnails', 'horizontal-thumbnails'].includes(layout);
  const hasDots = ['slider', 'full-width'].includes(layout);
  const tile = (item, position, featured = false) => <MediaTile key={position} item={item} index={position} label={name} featured={featured}
    onExpand={settings.lightbox ? () => setExpanded(position) : undefined} />;
  return <div className={styles.gallery} data-gallery-layout={layout} data-ratio={settings.aspectRatio} data-zoom={settings.zoom}
    style={{ '--gallery-gap': `${settings.gap}px`, '--gallery-radius': `${settings.radius}px`, '--thumb-size': `${settings.thumbnailSize}px`, '--media-fit': settings.fit }}>
    {collection ? <div className={styles.collection}>
      {(items.length ? items : [null]).map((item, position) => tile(item, position, layout === 'mosaic' && position === 0 && items.length > 2))}
    </div> : <div className={styles.presentation}>
      <div className={styles.main}>
        {tile(items[index], index)}
        <Navigation index={index} count={items.length} onChange={setCurrent} dots={hasDots} />
      </div>
      {(hasThumbnails || featuredGrid) && items.length > 1 && <div className={styles.thumbnails} aria-label="Gallery thumbnails">
        {items.map((item, position) => <button key={position} type="button" aria-label={`Show media ${position + 1}`} aria-current={position === index ? 'true' : undefined} onClick={() => setCurrent(position)} data-tone={position % 5}>
          <MediaContent item={item} label="" thumbnail />
        </button>)}
      </div>}
    </div>}
    {expanded !== null && <dialog className={styles.lightbox} aria-label="Expanded product media" ref={element => { if (element && !element.open) element.showModal(); }} onCancel={() => setExpanded(null)}>
      <button className={styles.close} type="button" autoFocus aria-label="Close gallery lightbox" onClick={() => setExpanded(null)}><X size={20} /></button>
      <MediaContent item={items[expanded]} label={items[expanded]?.alt || `${name}, media ${expanded + 1}`} />
      <Navigation index={expanded} count={items.length} onChange={setExpanded} />
    </dialog>}
  </div>;
}

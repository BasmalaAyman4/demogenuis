export const galleryLayouts = {
  'vertical-thumbnails': 'Vertical thumbnails',
  'horizontal-thumbnails': 'Horizontal thumbnails',
  grid: 'Grid gallery',
  stacked: 'Stacked gallery',
  slider: 'Slider gallery',
  'featured-grid': 'Featured + grid',
  mosaic: 'Mosaic gallery',
  'full-width': 'Full-width gallery',
};

export const galleryControls = {
  layout: Object.keys(galleryLayouts),
  position: ['auto', 'left', 'right', 'top'],
  sideWidth: 55,
  aspectRatio: ['square', 'portrait', 'landscape'],
  fit: ['cover', 'contain'],
  radius: 8,
  gap: 8,
  thumbnailSize: 56,
  zoom: true,
  lightbox: true,
  sticky: ['none', 'gallery', 'information'],
  filterByColor: true,
  mobileLayout: ['inherit', ...Object.keys(galleryLayouts)],
  mobileAspectRatio: ['inherit', 'square', 'portrait', 'landscape'],
  mobileFit: ['inherit', 'cover', 'contain'],
  mobileGap: 8,
  mobileThumbnailSize: 44,
};

export const galleryRanges = {
  sideWidth: [35, 70],
  radius: [0, 32],
  gap: [0, 32],
  thumbnailSize: [32, 100],
  mobileGap: [0, 24],
  mobileThumbnailSize: [28, 72],
};

export function migrateGallerySettings(settings = {}) {
  const legacyLayouts = { thumbnails: 'horizontal-thumbnails', hero: 'slider' };
  return { ...settings, layout: Object.hasOwn(legacyLayouts, settings?.layout) ? legacyLayouts[settings.layout] : settings?.layout };
}

export function galleryForDevice(settings, mobile) {
  if (!mobile) return settings;
  return {
    ...settings,
    layout: settings.mobileLayout === 'inherit' ? settings.layout : settings.mobileLayout,
    aspectRatio: settings.mobileAspectRatio === 'inherit' ? settings.aspectRatio : settings.mobileAspectRatio,
    fit: settings.mobileFit === 'inherit' ? settings.fit : settings.mobileFit,
    gap: settings.mobileGap,
    thumbnailSize: settings.mobileThumbnailSize,
  };
}

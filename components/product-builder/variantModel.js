export const variantControls = {
  showColors: true,
  colorLayout: ['text-buttons', 'circles', 'squares', 'product-images', 'fabric-swatches', 'swatch-with-check', 'dropdown'],
  showSizes: true,
  sizeLayout: ['square-buttons', 'circle-buttons', 'pill-buttons', 'dropdown', 'radio-list', 'size-cards', 'image-sizes', 'segmented'],
  unavailableOptions: ['disabled', 'crossed-out', 'hidden'],
  showSizeGuide: true,
  sizeGuideLayout: ['modal', 'drawer', 'accordion', 'inline'],
};

export function availableChoices(options, unavailable) {
  return unavailable === 'hidden' ? options.filter(option => !option.unavailable) : options;
}

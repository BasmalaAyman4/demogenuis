export const availabilityLayouts = {
  badge: 'Stock badge',
  inline: 'Status dot',
  progress: 'Stock progress bar',
  urgency: 'Hurry up message',
  'urgency-progress': 'Hurry up + progress bar',
  card: 'Stock status card',
};

export const availabilityControls = {
  layout: Object.keys(availabilityLayouts),
  lowStockThreshold: 5,
  showStockCount: true,
  progressCapacity: 20,
  urgencyLabel: 'Hurry up!',
};

export const availabilityRanges = {
  lowStockThreshold: [0, 100],
  progressCapacity: [1, 1000],
};

export const stockScenarios = {
  'low-stock': { label: 'Low stock', stock: 3 },
  'in-stock': { label: 'In stock', stock: 12 },
  'sold-out': { label: 'Sold out', stock: 0 },
};

export function availabilityFeatures(layout) {
  return { progress: layout === 'progress' || layout === 'urgency-progress', urgency: layout === 'urgency' || layout === 'urgency-progress' };
}

export function stockStatus(stock, settings) {
  if (stock <= 0) return { state: 'sold-out', text: 'Sold out' };
  const low = stock <= settings.lowStockThreshold;
  if (low) return { state: 'low-stock', text: settings.showStockCount ? `Only ${stock} left in stock` : 'Low stock' };
  return { state: 'in-stock', text: settings.showStockCount ? `${stock} in stock` : 'In stock' };
}

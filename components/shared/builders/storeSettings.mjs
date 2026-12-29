import { variantControls } from './variantModel.js';

export const statePresentations = ['plain', 'panel', 'soft'];
export const loadingPresentations = ['spinner', 'skeleton', 'progress'];
export const variantTargets = ['cardColor', 'cardSize', 'productColor', 'productSize'];

export function normalizeStoreSettings(raw) {
  const input = raw?.variants;
  const state = raw?.states;
  return {
    variants: {
      colorLayout: variantControls.colorLayout.includes(input?.colorLayout) ? input.colorLayout : 'circles',
      sizeLayout: variantControls.sizeLayout.includes(input?.sizeLayout) ? input.sizeLayout : 'square-buttons',
      ...Object.fromEntries(variantTargets.map(key => [key, input?.[key] === true])),
    },
    states: {
      loading: loadingPresentations.includes(state?.loading) ? state.loading : 'spinner',
      ...Object.fromEntries(['empty', 'error', 'failed'].map(key => [
        key, statePresentations.includes(state?.[key]) ? state[key] : 'plain',
      ])),
    },
  };
}

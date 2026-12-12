import { useEffect, useState } from 'react';
import { parseProductDesign, type ProductDesign } from './design';

export function useProductPreview() {
  const [draft, setDraft] = useState<ProductDesign | null>(null);
  useEffect(() => {
    const origin = process.env.NEXT_PUBLIC_DASHBOARD_ORIGIN ||
      (process.env.NODE_ENV === 'development' ? 'http://localhost:5174' : '');
    const opener = window.opener;
    if (!origin || !opener || !new URLSearchParams(location.search).has('builderPreview')) return;
    function receive(event: MessageEvent) {
      if (event.source !== opener || event.origin !== origin || event.data?.type !== 'product-design') return;
      setDraft(parseProductDesign(event.data.design));
    }
    window.addEventListener('message', receive);
    opener.postMessage({ type: 'product-preview-ready' }, origin);
    return () => window.removeEventListener('message', receive);
  }, []);
  return draft;
}

'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function PublishedDesignSync({page, version}: {
  page: 'home' | 'product';
  version?: number;
}) {
  const router = useRouter();
  useEffect(() => {
    if (new URLSearchParams(location.search).has('builderPreview')) return;
    let stream: EventSource | undefined;
    let lastRefresh = 0;
    let pending: number | undefined;
    function connect() {
      stream?.close();
      if (document.hidden) return;
      stream = new EventSource('/api/builder-events?page=' + page);
      stream.onmessage = event => {
        const next = Number(event.data);
        if (next === version || (pending === next && Date.now() - lastRefresh < 10000)) return;
        pending = next;
        lastRefresh = Date.now();
        router.refresh();
      };
    }
    connect();
    document.addEventListener('visibilitychange', connect);
    return () => {
      document.removeEventListener('visibilitychange', connect);
      stream?.close();
    };
  }, [page, version, router]);
  return null;
}

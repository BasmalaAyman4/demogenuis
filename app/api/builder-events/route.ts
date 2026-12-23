import { cardRevision } from '@/lib/card-revision';
import { serverApi } from '@/lib/server-fetch';

export const dynamic = 'force-dynamic';

type Page = 'home' | 'product' | 'productCard' | 'productListing' | 'search' | 'cart' | 'checkout' | 'account';
type Listener = (version: string | number | null) => void;

// Share upstream checks across open tabs on this server, including when a
// publish notification reaches another instance or a proxy drops the stream.
function channel(page: Page) {
  const listeners = new Set<Listener>();
  let timer: ReturnType<typeof setInterval> | undefined;
  let checking = false;
  let again = false;
  let lastCheck = 0;
  let version: string | number | null = null;

  async function check(published = false) {
    if (!listeners.size) return;
    if (checking) {
      if (published) again = true;
      return;
    }
    if (!published && Date.now() - lastCheck < 1000) return;
    checking = true;
    try {
      const result = await serverApi.get('/api/PageBuilder/' + page, {
        cache: 'no-store', timeout: 4500,
      });
      const payload = result.data?.data ?? result.data;
      version = result.success && payload?.pageKey?.toLowerCase() === page.toLowerCase() && payload.isPublished !== false &&
        Number.isInteger(payload.versionNo) ? ((page === 'productCard' || page === 'productListing' || page === 'search' || page === 'cart' || page === 'checkout' || page === 'account') ? cardRevision(payload) : payload.versionNo) : null;
      for (const send of listeners) send(version);
    } finally {
      lastCheck = Date.now();
      checking = false;
      if (again) {
        again = false;
        void check(true);
      }
    }
  }

  return {
    published: () => check(true),
    subscribe(send: Listener) {
      listeners.add(send);
      if (!timer) timer = setInterval(() => void check(), 5000);
      if (Date.now() - lastCheck < 1000) send(version);
      else void check();
      return () => {
        listeners.delete(send);
        if (!listeners.size) {
          clearInterval(timer);
          timer = undefined;
        }
      };
    },
  };
}

const channels = { account: channel('account'), cart:channel('cart'), checkout:channel('checkout'), search: channel('search'), productListing: channel('productListing'), home: channel('home'), product: channel('product'), productCard: channel('productCard') };
function getChannel(request: Request) {
  const page = new URL(request.url).searchParams.get('page');
  return page === 'home' || page === 'product' || page === 'productCard' || page === 'productListing' || page === 'search' || page === 'cart' || page === 'checkout' || page === 'account' ? channels[page] : null;
}

// A dashboard hint can only trigger a fresh read of the public API.
export async function POST(request: Request) {
  const allowed = process.env.NEXT_PUBLIC_DASHBOARD_ORIGIN ||
    (process.env.NODE_ENV === 'development' ? 'http://localhost:5174' : '');
  if (!allowed || request.headers.get('origin') !== allowed) return new Response(null, {status: 403});
  const target = getChannel(request);
  if (!target) return new Response(null, {status: 400});
  await target.published();
  return new Response(null, {status: 204});
}

export function GET(request: Request) {
  const target = getChannel(request);
  if (!target) return new Response(null, {status: 400});
  const encoder = new TextEncoder();
  let unsubscribe: (() => void) | undefined;
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(encoder.encode('retry: 2000\n\n'));
      unsubscribe = target.subscribe(version => {
        controller.enqueue(encoder.encode(version === null ? ': waiting\n\n' : 'data: ' + version + '\n\n'));
      });
      request.signal.addEventListener('abort', () => unsubscribe?.(), {once: true});
    },
    cancel() { unsubscribe?.(); },
  });
  return new Response(stream, {headers: {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-store, no-transform',
    'X-Accel-Buffering': 'no',
  }});
}

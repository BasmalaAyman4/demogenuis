'use client';

import StorefrontState from '@/components/shared/builders/StorefrontState';

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return <StorefrontState type="error" retry={reset} />;
}

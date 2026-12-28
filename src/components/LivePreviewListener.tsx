'use client';

import { RefreshRouteOnSave } from '@payloadcms/live-preview-react';
import { useRouter } from 'next/navigation';

// Reloads the page inside the CMS preview iframe whenever a draft is saved
export default function LivePreviewListener() {
  const router = useRouter();
  const origin = typeof window === 'undefined' ? '' : window.location.origin;

  return <RefreshRouteOnSave refresh={() => router.refresh()} serverURL={origin} />;
}

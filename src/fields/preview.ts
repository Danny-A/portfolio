import { previewPath } from '../lib/urls';

interface PreviewTarget {
  collectionSlug?: string;
  globalSlug?: string;
}

// Wires both the "Preview" button and the live preview iframe to the draft route
export const previewAdmin = (target: PreviewTarget) => ({
  preview: (doc: Record<string, unknown>) => previewPath({ ...target, slug: doc?.slug as string | undefined }),
  livePreview: {
    url: ({ data }: { data: Record<string, unknown> }) =>
      previewPath({ ...target, slug: data?.slug as string | undefined }),
  },
});

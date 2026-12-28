import { revalidateTag } from 'next/cache';
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, GlobalAfterChangeHook } from 'payload';

export const CMS_TAG = 'cms';

// One tag for all content: publishing is rare and the site is small
const revalidate = (context: Record<string, unknown>) => {
  if (context.disableRevalidate) return;
  revalidateTag(CMS_TAG, { expire: 0 });
};

// Saving a draft over a draft changes nothing visitors can see
const isVisible = (doc?: { _status?: string | null }) => !doc?._status || doc._status === 'published';

export const revalidateChange: CollectionAfterChangeHook = ({ doc, previousDoc, req: { context } }) => {
  if (isVisible(doc) || previousDoc?._status === 'published') revalidate(context);
  return doc;
};

export const revalidateDelete: CollectionAfterDeleteHook = ({ doc, req: { context } }) => {
  revalidate(context);
  return doc;
};

export const revalidateGlobal: GlobalAfterChangeHook = ({ doc, previousDoc, req: { context } }) => {
  if (isVisible(doc) || previousDoc?._status === 'published') revalidate(context);
  return doc;
};

import { draftMode } from 'next/headers';
import { redirect } from 'next/navigation';
import type { NextRequest } from 'next/server';
import { getPayload } from 'payload';

import config from '@payload-config';

// Only paths on this site: "//host" and "\" would leave it
const isLocalPath = (path: string) => path.startsWith('/') && !path.startsWith('//') && !path.includes('\\');

export async function GET(request: NextRequest) {
  const path = request.nextUrl.searchParams.get('path');

  if (!path || !isLocalPath(path)) {
    return new Response('Invalid path', { status: 400 });
  }

  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: request.headers });

  if (!user) {
    return new Response('Log in to the CMS to preview drafts', { status: 403 });
  }

  (await draftMode()).enable();
  redirect(path);
}

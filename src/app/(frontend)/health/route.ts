import { connection } from 'next/server';
import { getPayload } from 'payload';

import config from '@payload-config';

// Used by the container health check: fails when the database is unreachable
export async function GET() {
  await connection();

  try {
    const payload = await getPayload({ config });
    await payload.count({ collection: 'users' });
    return Response.json({ ok: true });
  } catch (error) {
    console.error('Health check failed:', error);
    return Response.json({ ok: false }, { status: 503 });
  }
}

import { auth } from '@/auth';
import { NextResponse } from 'next/server';

export type AuthzResult =
  | { ok: true; userId: string; role: string }
  | { ok: false; response: NextResponse };

/**
 * Require an authenticated user with one of the given roles.
 * Returns `{ ok: false, response }` with a 401/403 JSON body when denied.
 */
export async function requireRole(roles: string[]): Promise<AuthzResult> {
  const session = await auth();
  const userId = session?.user?.id;
  const role = session?.user?.role;

  if (!userId) {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }),
    };
  }

  if (!roles.includes(role || '')) {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Forbidden' }, { status: 403 }),
    };
  }

  return { ok: true, userId, role: role || '' };
}

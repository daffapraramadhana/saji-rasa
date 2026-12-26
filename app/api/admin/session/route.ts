import { adminMode, allowLoginAttempt, hasAdminPassword, sessionCookie, verifyAdminPassword } from '#saji-platform';
import { HttpError, safe, sameOrigin } from '@/lib/server';

function backToAdmin(error?: string, cookie?: string) {
  const headers = new Headers({ Location: error ? `/admin?login=${error}` : '/admin', 'Cache-Control': 'no-store' });
  if (cookie) headers.set('Set-Cookie', cookie);
  return new Response(null, { status: 303, headers });
}

export async function POST(request: Request) {
  return safe(async () => {
    if (adminMode !== 'password') throw new HttpError(404, 'Tidak ditemukan.');
    sameOrigin(request);
    if (!request.headers.get('content-type')?.startsWith('application/x-www-form-urlencoded')) {
      throw new HttpError(415, 'Gunakan formulir masuk admin.');
    }
    const body = await request.text();
    if (body.length > 4096) throw new HttpError(413, 'Data terlalu besar.');
    const form = new URLSearchParams(body);
    if (form.get('action') === 'logout') return backToAdmin(undefined, sessionCookie(true));
    if (!hasAdminPassword()) return backToAdmin('setup');
    if (!allowLoginAttempt(request)) return backToAdmin('wait');
    const password = form.get('password') ?? '';
    if (!(await verifyAdminPassword(password))) return backToAdmin('invalid');
    return backToAdmin(undefined, sessionCookie());
  });
}

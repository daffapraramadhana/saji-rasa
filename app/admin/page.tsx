import { adminMode, adminSignInPath, adminSignOutPath, hasAdminPassword } from '#saji-platform';
import { isAdmin } from '@/lib/server';
import Link from 'next/link';
import Brand from '@/components/brand';
import AdminPanel from '@/components/admin-panel';

export const dynamic = 'force-dynamic';

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ login?: string }> }) {
  const user = await isAdmin();
  const passwordLogin = adminMode === 'password';
  if (user) {
    return <AdminPanel displayName={user.displayName} email={user.email} signOutPath={adminSignOutPath} passwordLogin={passwordLogin} />;
  }

  const { login } = await searchParams;
  const configured = hasAdminPassword();
  return (
    <main className="admin-login">
      <Link href="/" aria-label="Saji Rasa, beranda"><Brand /></Link>
      <div>
        <p className="eyebrow">Dapur digital Saji Rasa</p>
        <h1>Selamat datang<br />kembali.</h1>
        <p>Masuk sebagai admin untuk mengelola menu dan permintaan pesanan.</p>
        {passwordLogin ? (
          configured ? (
            <form action={adminSignInPath} method="post" className="admin-password-form">
              <label>Kata sandi admin<input type="password" name="password" autoComplete="current-password" required maxLength={512} /></label>
              {login === 'invalid' && <p className="form-error" role="alert">Kata sandi belum sesuai.</p>}
              {login === 'wait' && <p className="form-error" role="alert">Terlalu banyak percobaan. Coba lagi dalam beberapa menit.</p>}
              <button className="button primary" type="submit">Masuk</button>
            </form>
          ) : <p className="form-error" role="status">Akses admin menunggu pengaturan kata sandi.</p>
        ) : <a className="button primary" href={adminSignInPath} target="_top">Masuk dengan ChatGPT</a>}
        <Link className="text-link" href="/">Kembali ke website</Link>
      </div>
    </main>
  );
}

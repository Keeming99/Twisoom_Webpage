import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getAdmin } from '@/lib/admin';
import LoginForm from '@/components/admin/LoginForm';

export const metadata: Metadata = { title: 'Admin login', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

export default async function LoginPage({ searchParams }: { searchParams: { error?: string } }) {
  if (await getAdmin()) redirect('/admin');
  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-3xl bg-paper p-8 shadow-sm">
        <img src="/logo.svg" alt="" width={48} height={48} />
        <h1 className="mt-4 text-3xl">Shop admin</h1>
        <p className="mb-6 mt-1 text-sm text-muted">Log in to manage your bouquets.</p>
        <LoginForm unauthorised={searchParams.error === 'unauthorized'} />
      </div>
    </main>
  );
}

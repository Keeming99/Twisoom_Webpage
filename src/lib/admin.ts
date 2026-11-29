import { redirect } from 'next/navigation';
import { createClient } from './supabase/server';

/**
 * Server-side admin check. Verifies the session with Supabase (getUser, not just reading a cookie)
 * AND that the user is listed in the admin_users table. Returns null if not an admin.
 */
export async function getAdmin() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await supabase.from('admin_users').select('user_id').eq('user_id', user.id).maybeSingle();
  return data ? { supabase, user } : null;
}

export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) redirect('/admin/login?error=unauthorized');
  return admin;
}

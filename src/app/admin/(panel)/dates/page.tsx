import { getBlockedDates, getSettingsRow } from '@/lib/data';
import DatesManager from '@/components/admin/DatesManager';

export default async function DatesPage() {
  const [settings, blocked] = await Promise.all([getSettingsRow(), getBlockedDates()]);
  if (!settings) {
    return <p className="rounded-2xl bg-paper p-8">The settings table was not found. Please run <b>supabase/migrate-v2.sql</b> in the Supabase SQL Editor first.</p>;
  }
  return (
    <div className="max-w-3xl">
      <h1 className="mb-6 text-4xl">Dates &amp; settings</h1>
      <DatesManager settings={settings} blocked={blocked} />
    </div>
  );
}

import Link from 'next/link';
import { getBouquets } from '@/lib/data';
import { formatPrice, PLACEHOLDER_IMAGE } from '@/lib/format';

export default async function AdminOverview() {
  const bouquets = await getBouquets();
  const available = bouquets.filter((b) => b.availability === 'available').length;
  const stats = [
    { label: 'Total bouquets', value: bouquets.length },
    { label: 'Available', value: available },
    { label: 'Sold out', value: bouquets.length - available },
  ];
  const recent = bouquets.slice(0, 5);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-4xl">Overview</h1>
        <Link href="/admin/bouquets/new" className="btn btn-primary">Add a bouquet</Link>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl bg-paper p-6">
            <p className="text-sm text-muted">{s.label}</p>
            <p className="mt-1 font-serif text-5xl text-berry">{s.value}</p>
          </div>
        ))}
      </div>
      <section>
        <h2 className="mb-3 text-2xl">Recently added</h2>
        {recent.length ? (
          <ul className="divide-y divide-ink/10 rounded-2xl bg-paper">
            {recent.map((b) => (
              <li key={b.id}>
                <Link href={`/admin/bouquets/${b.id}`} className="flex items-center gap-4 p-4 hover:bg-blush/40">
                  <img src={b.image_url || PLACEHOLDER_IMAGE} alt="" className="h-16 w-14 rounded-lg object-cover" />
                  <div className="flex-1"><p className="font-medium">{b.name}</p><p className="text-sm text-muted">{b.categories.join(' · ')} - {formatPrice(b.price)}</p></div>
                  <span className={`text-sm ${b.availability === 'available' ? 'text-sage-deep' : 'text-red-700'}`}>{b.availability === 'available' ? 'Available' : 'Sold out'}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-2xl bg-paper p-8 text-center text-muted">No bouquets yet. Press "Add a bouquet" to create your first one.</p>
        )}
      </section>
    </div>
  );
}

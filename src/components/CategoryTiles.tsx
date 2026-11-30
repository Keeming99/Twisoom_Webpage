import Link from 'next/link';

// EDIT HERE. name = the category name in the admin (must match exactly),
// zh = Chinese label, image = a photo file you uploaded to the "public" folder.
const TILES = [
  { name: 'Pipe Cleaner Flowers', zh: '扭扭棒花束', image: '/pipe-cleaner.jpg' },
  { name: 'Soap Flowers', zh: '香皂花花束', image: '/soap-flowers.jpg' },
  { name: 'Fresh Flowers', zh: '鲜花花束', image: '/fresh-flowers.jpg' },
];

export default function CategoryTiles() {
  return (
    <section className="container-x py-8" aria-labelledby="types-title">
      <h2 id="types-title" className="sr-only">Shop by type</h2>
      <div className="grid grid-cols-3 gap-3 sm:gap-6">
        {TILES.map((t) => (
          <Link key={t.name} href={`/bouquets?category=${encodeURIComponent(t.name)}`} className="group block text-center">
            <div className="aspect-[3/4] overflow-hidden rounded-2xl bg-blush">
              <img src={t.image} alt={t.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
            </div>
            <p className="mt-3 font-serif text-base leading-tight sm:text-2xl">{t.name}</p>
            <p lang="zh" className="mt-0.5 text-xs text-muted sm:text-sm">{t.zh}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}

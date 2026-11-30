import CategoryTiles from '@/components/CategoryTiles';
import Link from 'next/link';
import { getBouquets } from '@/lib/data';
import { generalChatUrl } from '@/lib/whatsapp';
import ProductGrid from '@/components/ProductGrid';

export const dynamic = 'force-dynamic'; // always show the latest catalogue

export default async function HomePage() {
  const all = (await getBouquets()).filter((b) => b.availability === 'available');
  const featured = all.filter((b) => b.featured);
  const shown = (featured.length ? featured : all).slice(0, 4);

  return (
    <>
      <section className="container-x grid items-center gap-10 py-12 md:grid-cols-2 md:gap-14 md:py-20">
        <div>
          <p className="text-sm font-medium tracking-wide text-berry">Twisoom by Jessica</p>
          <h1 className="mt-3 text-5xl leading-[1.05] sm:text-6xl">Flowers, made with love.</h1>
          <p lang="zh" className="mt-3 font-serif text-2xl text-muted">以花传意，以爱相赠。</p>

          <hr className="my-7 w-full max-w-md border-ink/15" />

          <div className="max-w-lg space-y-4 text-muted">
            <p className="font-serif text-xl italic text-ink">Flowers have a way of saying what words sometimes cannot.</p>
            <p>
              Founded in 2024, Twisoom by Jessica was created with the belief that every bouquet carries a little love,
              a thought, or a heartfelt message for someone special.
            </p>
            <p>
              From handmade pipe cleaner flowers and soap flower bouquets to fresh blooms, we create flowers for all
              kinds of moments, big or small. We also welcome custom orders, so you can bring your own ideas to life
              and make every bouquet a little more personal.
            </p>
          </div>

          <div lang="zh" className="mt-6 max-w-lg space-y-3 text-[15px] leading-relaxed text-muted">
            <p>有些心意，或许不容易用言语表达，而花束，恰好可以替我们传递。</p>
            <p>Twisoom by Jessica 创立于 2024 年，希望透过一束束花，将爱、心意与想说的话，送给身边值得珍惜的人。</p>
            <p>从手工扭扭棒花束、香皂花花束，到新鲜鲜花，我们用花陪伴每一个值得纪念的时刻。我们也接受客制化花束，让你心中的想法与喜好，都能化成一份独特的礼物。</p>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/bouquets" className="btn btn-primary">Browse bouquets <span lang="zh">浏览花束</span></Link>
            <a href={generalChatUrl()} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">Order on WhatsApp</a>
          </div>
        </div>

        <div className="mx-auto w-full max-w-md">
          <div className="overflow-hidden rounded-t-full bg-blush">
            {/* To use your own photo: upload it to the "public" folder, then change /hero.svg below to /your-file-name.jpg */}
            <img src="/shop.jpg" alt="Twisoom by Jessica bouquet" className="aspect-[4/5] w-full object-cover" />
          </div>
        </div>
      </section>
      
      <CategoryTiles />
      
      <section className="container-x py-10" aria-labelledby="featured-title">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <h2 id="featured-title" className="text-4xl">Featured bouquets</h2>
            <p className="mt-2 text-muted">Our favourites this season.</p>
          </div>
          <Link href="/bouquets" className="text-sm underline">See all bouquets</Link>
        </div>
        {shown.length ? (
          <ProductGrid bouquets={shown} />
        ) : (
          <p className="rounded-2xl bg-paper p-10 text-center text-muted">Our bouquets are being prepared. Please check back soon.</p>
        )}
      </section>
    </>
  );
}

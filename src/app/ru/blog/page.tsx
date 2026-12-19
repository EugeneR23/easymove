import type { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import CTABanner from '@/components/home/CTABanner';
import MobileStickyBar from '@/components/ui/MobileStickyBar';
import { BLOG_POSTS_RU } from '@/lib/data/blogRu';
import { canonicalFor } from '@/lib/seo/routes';

export const metadata: Metadata = {
  title: { absolute: 'Статьи о переезде в Южной Флориде | Easy Move Florida' },
  description: 'Как не нарваться на заниженную цену, что должно быть в смете, как считается почасовая оплата и что нужно для переезда в кондо. Статьи Easy Move Florida.',
  alternates: canonicalFor('/ru/blog'),
  openGraph: { type: 'website', locale: 'ru_RU', siteName: 'Easy Move Florida' },
};

export default function BlogIndexRu() {
  return (
    <>
      <Header />
      <main className="pt-20 pb-16 lg:pb-0 bg-cream">
        <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <p className="text-gold text-xs font-semibold tracking-[0.3em] uppercase mb-3">Статьи</p>
          <h1 className="font-display text-3xl md:text-4xl font-bold text-charcoal mb-6">Что важно знать перед переездом</h1>
          <p className="text-gray-700 text-base leading-relaxed mb-8">
            Easy Move Florida рассказывает, как устроены цены на переезд в Южной Флориде, что проверить в смете и о чём
            спросить грузчиков до брони.
          </p>
          <ul className="divide-y divide-gray-200 border-y border-gray-200">
            {BLOG_POSTS_RU.map((p) => (
              <li key={p.slug} className="py-5">
                <p className="text-gold text-[10px] font-bold tracking-widest uppercase mb-1">{p.category}</p>
                <Link href={`/ru/blog/${p.slug}`} className="font-display text-lg font-semibold text-charcoal hover:text-gold">
                  {p.title}
                </Link>
                <p className="text-gray-600 text-sm leading-relaxed mt-1">{p.excerpt}</p>
              </li>
            ))}
          </ul>
        </section>
        <CTABanner locale="ru" />
      </main>
      <Footer locale="ru" />
      <MobileStickyBar />
    </>
  );
}

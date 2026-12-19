import type { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import CTABanner from '@/components/home/CTABanner';
import MobileStickyBar from '@/components/ui/MobileStickyBar';
import { ROUTE_EXAMPLES, routeExampleFigures, cityRu } from '@/lib/data/routeExamples';
import { alternatesFor } from '@/lib/seo/routes';

const money = (n: number) => `$${n.toLocaleString('en-US')}`;

export const metadata: Metadata = {
  title: { absolute: 'Сколько стоит переезд между городами Южной Флориды: примеры 2026 | Easy Move Florida' },
  description: 'Примеры расчёта переезда по маршрутам Южной Флориды: Санни-Айлс-Бич, Голливуд, Авентура, Форт-Лодердейл, Майами-Бич, Брикелл. Цены Easy Move Florida.',
  alternates: alternatesFor('moving-cost', 'ru'),
  openGraph: { type: 'website', locale: 'ru_RU', siteName: 'Easy Move Florida' },
};

export default function RouteExamplesIndexRu() {
  return (
    <>
      <Header />
      <main className="pt-20 pb-16 lg:pb-0 bg-cream">
        <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <h1 className="font-display text-3xl md:text-4xl font-bold text-charcoal mb-6">Сколько стоит переезд: примеры по маршрутам</h1>
          <p className="text-gray-700 text-base leading-relaxed mb-8">
            Сколько стоит переезд между двумя городами Южной Флориды с Easy Move Florida. Расчёт тот же, что в
            калькуляторе на сайте: часы бригады вместе с дорогой по почасовой ставке плюс трак на день. В списке цена
            для квартиры с одной спальней в доме с лифтом, на странице маршрута есть все размеры жилья.
          </p>
          <ul className="divide-y divide-gray-200 border-y border-gray-200">
            {ROUTE_EXAMPLES.map((r) => {
              const one = routeExampleFigures(r).rows.find((x) => x.size === '1br')!;
              return (
                <li key={r.slug} className="py-3 flex justify-between gap-4">
                  <Link href={`/ru/moving-cost/${r.slug}`} className="text-charcoal hover:text-gold underline">
                    {cityRu(r.from).nom} → {cityRu(r.to).nom}
                  </Link>
                  <span className="text-gray-600 text-sm whitespace-nowrap">1 спальня около {money(one.total)}</span>
                </li>
              );
            })}
          </ul>
          <p className="text-gray-700 text-base leading-relaxed mt-8">
            Как мы считаем и что входит в ставку, подробно на странице <Link href="/ru/pricing" className="text-gold underline">цен</Link>.
            Советы перед переездом собраны в <Link href="/ru/blog" className="text-gold underline">статьях</Link>.
          </p>
        </section>
        <CTABanner locale="ru" />
      </main>
      <Footer locale="ru" />
      <MobileStickyBar />
    </>
  );
}

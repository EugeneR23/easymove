import type { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import CTABanner from '@/components/home/CTABanner';
import MobileStickyBar from '@/components/ui/MobileStickyBar';
import { ROUTE_EXAMPLES, routeExampleFigures } from '@/lib/data/routeExamples';
import { alternatesFor } from '@/lib/seo/routes';

const money = (n: number) => `$${n.toLocaleString('en-US')}`;

export const metadata: Metadata = {
  title: { absolute: 'South Florida Moving Cost Examples by Route (2026) | Easy Move Florida' },
  description: 'Worked cost examples for common South Florida moves: Sunny Isles to Hollywood, Aventura to Fort Lauderdale, Miami Beach to Brickell and more, from Easy Move Florida.',
  alternates: alternatesFor('moving-cost', 'en'),
};

export default function RouteExamplesIndex() {
  return (
    <>
      <Header />
      <main className="pt-20 pb-16 lg:pb-0 bg-cream">
        <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <h1 className="font-display text-3xl md:text-4xl font-bold text-charcoal mb-6">Moving cost examples by route</h1>
          <p className="text-gray-700 text-base leading-relaxed mb-8">
            What a move between two South Florida cities costs with Easy Move Florida, worked out with the same
            calculation as our calculator: crew hours, including the drive, at the hourly rate, plus the truck for the day.
            The figure shown is for a one-bedroom home with an elevator; each page has every home size.
          </p>
          <ul className="divide-y divide-gray-200 border-y border-gray-200">
            {ROUTE_EXAMPLES.map((r) => {
              const one = routeExampleFigures(r).rows.find((x) => x.size === '1br')!;
              return (
                <li key={r.slug} className="py-3 flex justify-between gap-4">
                  <Link href={`/moving-cost/${r.slug}`} className="text-charcoal hover:text-gold underline">
                    {r.from} to {r.to}
                  </Link>
                  <span className="text-gray-600 text-sm whitespace-nowrap">one bedroom about {money(one.total)}</span>
                </li>
              );
            })}
          </ul>
        </section>
        <CTABanner />
      </main>
      <Footer />
      <MobileStickyBar />
    </>
  );
}

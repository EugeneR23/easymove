import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import CTABanner from '@/components/home/CTABanner';
import MobileStickyBar from '@/components/ui/MobileStickyBar';
import {
  ROUTE_EXAMPLES, ROUTE_EXAMPLES_UPDATED, HOME_SIZE_LABEL, getRouteExample, routeExampleFigures,
} from '@/lib/data/routeExamples';
import { MIN_HOURS } from '@/lib/pricing';
import { COST_PAGES, EXTERNAL_COST_PAGES } from '@/lib/data/costPages';
import { COI } from '@/lib/data/policies';
import { PHONE, telHref } from '@/lib/data/contact';
import { pairAlternates } from '@/lib/seo/routes';

const SITE = 'https://www.easy-move-florida.com';
const money = (n: number) => `$${n.toLocaleString('en-US')}`;
const hoursText = (h: number) => `${h} ${h === 1 ? 'hour' : 'hours'}`;

export async function generateStaticParams() {
  return ROUTE_EXAMPLES.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const r = getRouteExample(params.slug);
  if (!r) return { title: { absolute: 'Not found | Easy Move Florida' } };
  const f = routeExampleFigures(r);
  const one = f.rows.find((x) => x.size === '1br')!;
  const two = f.rows.find((x) => x.size === '2br')!;
  const title = `Moving from ${r.from} to ${r.to}: Cost Example (2026) | Easy Move Florida`;
  const description = `What a ${r.from} to ${r.to} move costs with Easy Move Florida: about ${f.miles} miles, a one-bedroom around ${money(one.total)}, a two-bedroom around ${money(two.total)}, worked out line by line.`;
  return {
    title: { absolute: title },
    description,
    alternates: pairAlternates(`/moving-cost/${r.slug}`, `/ru/moving-cost/${r.slug}`, 'en'),
    openGraph: { type: 'article', siteName: 'Easy Move Florida', title, description, url: `${SITE}/moving-cost/${r.slug}` },
  };
}

export default function RouteExamplePage({ params }: { params: { slug: string } }) {
  const r = getRouteExample(params.slug);
  if (!r) notFound();
  const f = routeExampleFigures(r);
  const studio = f.rows.find((x) => x.size === 'studio')!;
  const one = f.rows.find((x) => x.size === '1br')!;
  const two = f.rows.find((x) => x.size === '2br')!;
  const three = f.rows.find((x) => x.size === '3br')!;
  const others = ROUTE_EXAMPLES.filter((x) => x.slug !== r.slug && (x.from === r.from || x.to === r.to || x.from === r.to || x.to === r.from));
  const endCosts = [r.fromPage, r.toPage]
    .map((p) => [...EXTERNAL_COST_PAGES, ...COST_PAGES].find((c) => p === `/${c.citySlug}`))
    .filter((c): c is NonNullable<typeof c> => !!c);

  const faq = [
    {
      q: `How much does it cost to move from ${r.from} to ${r.to}?`,
      a: `With Easy Move Florida, a studio is about ${money(studio.total)}, a one-bedroom about ${money(one.total)}, a two-bedroom about ${money(two.total)} and a three-bedroom about ${money(three.total)}. Each figure is crew hours at the hourly rate plus the truck for the day, for a home with an elevator or on the ground floor. The written estimate is based on your actual inventory and access.`,
    },
    {
      q: `Is the drive from ${r.from} to ${r.to} billed?`,
      a: `Yes. The loaded drive between the two addresses is crew time, about ${f.miles} miles or ${f.driveMinutes} minutes, so ${hoursText(f.driveHours)} is included in every figure on this page. The drive from our base to your first address is not charged.`,
    },
    {
      q: 'What is not included in these figures?',
      a: 'Packing, a piano or safe, storage, and walk-up stairs: the figures assume an elevator or a ground-floor home. Whatever applies to your move is on the written estimate before you book.',
    },
    {
      q: 'Do you handle the certificate of insurance for a condo building?',
      a: `Yes. The certificate goes to your building's management within ${COI.leadTimeHours} hours of booking, free of charge, naming the building as additional insured.`,
    },
  ];

  const faqJson = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    dateModified: ROUTE_EXAMPLES_UPDATED,
    mainEntity: faq.map((x) => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a } })),
  });
  const breadcrumbJson = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE },
      { '@type': 'ListItem', position: 2, name: 'Pricing', item: `${SITE}/pricing` },
      { '@type': 'ListItem', position: 3, name: `${r.from} to ${r.to}`, item: `${SITE}/moving-cost/${r.slug}` },
    ],
  });

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: faqJson }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: breadcrumbJson }} />
      <Header />
      <main className="pt-20 pb-16 lg:pb-0 bg-cream">
        <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <p className="text-gold text-xs font-bold tracking-widest uppercase mb-3">Cost example</p>
          <h1 className="font-display text-3xl md:text-4xl font-bold text-charcoal mb-6">
            Moving from {r.from} to {r.to}: what it costs
          </h1>
          <p className="text-gray-700 text-base leading-relaxed mb-5">
            Easy Move Florida moves a one-bedroom home from {r.from} to {r.to} for about {money(one.total)}: two movers
            for {hoursText(one.hours)} at {money(one.hourlyRate)} an hour, plus {money(one.truck)} for the truck. A
            two-bedroom comes to about {money(two.total)} and a three-bedroom, with three movers, to about {money(three.total)}.
            The two cities are about {f.miles} miles apart, roughly {f.driveMinutes} minutes with a loaded truck.
          </p>
          <p className="text-gray-700 text-base leading-relaxed mb-5">
            This is a worked example, not a quote. It uses the same calculation as the calculator on our site and assumes
            an elevator or a ground-floor home, no packing and an ordinary amount of furniture. Your written estimate is
            based on your own inventory and building, and the hourly rate on it is the rate you pay.
          </p>

          <h2 className="font-display text-2xl md:text-3xl font-bold text-charcoal mt-12 mb-5">The figures by home size</h2>
          <div className="overflow-x-auto mb-6">
            <table className="w-full text-sm text-left text-gray-700 border border-gray-200">
              <thead className="bg-gray-50 text-charcoal">
                <tr>
                  <th className="p-3">Home</th>
                  <th className="p-3">Crew</th>
                  <th className="p-3">Hours</th>
                  <th className="p-3">Labor</th>
                  <th className="p-3">Truck</th>
                  <th className="p-3">Total</th>
                </tr>
              </thead>
              <tbody>
                {f.rows.map((row) => (
                  <tr key={row.size} className="border-t border-gray-200">
                    <td className="p-3">{HOME_SIZE_LABEL[row.size]}</td>
                    <td className="p-3">{row.crew} movers</td>
                    <td className="p-3">{row.hours}</td>
                    <td className="p-3">{money(row.labor)}</td>
                    <td className="p-3">{money(row.truck)}</td>
                    <td className="p-3 font-semibold text-charcoal">{money(row.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2 className="font-display text-2xl md:text-3xl font-bold text-charcoal mt-12 mb-5">How the number is built</h2>
          <ul className="list-disc list-outside ml-5 space-y-2 mb-6 text-gray-700 text-base leading-relaxed">
            <li>Crew time: loading, the drive, unloading and setting the beds back up, at the crew&apos;s hourly rate. There is a {MIN_HOURS}-hour minimum, then billing in 15-minute steps.</li>
            <li>The drive from {r.from} to {r.to}, about {f.driveMinutes} minutes, adds {hoursText(f.driveHours)} to each row above.</li>
            <li>The truck is one line for the day at the same figure as the crew&apos;s hourly rate. Fuel, tolls and mileage are inside it.</li>
            <li>Nothing is added for weekends, the season or fuel.</li>
          </ul>
          <p className="text-gray-700 text-base leading-relaxed mb-5">
            Example, two bedrooms: {hoursText(two.hours)} × {money(two.hourlyRate)} = {money(two.labor)}, plus the truck at {money(two.truck)}, comes to {money(two.total)}.
          </p>

          <h2 className="font-display text-2xl md:text-3xl font-bold text-charcoal mt-12 mb-5">Questions about this move</h2>
          {faq.map((x) => (
            <div key={x.q} className="mb-6">
              <h3 className="font-display text-xl font-semibold text-charcoal mb-2">{x.q}</h3>
              <p className="text-gray-700 text-base leading-relaxed">{x.a}</p>
            </div>
          ))}

          <aside className="my-8 bg-gold/5 border border-gold/30 p-6">
            <p className="text-gold text-xs font-bold tracking-widest uppercase mb-2">Get your own figure</p>
            <p className="text-charcoal text-sm leading-relaxed">
              Call or WhatsApp <a href={telHref()} className="underline">{PHONE.display}</a> with both addresses and a few photos,
              or use the <Link href="/quote" className="underline">quote form</Link>. The owner replies with a written estimate.
            </p>
          </aside>

          <p className="text-gray-700 text-base leading-relaxed mb-3">
            More about each end of this move:{' '}
            {r.fromPage && <Link href={r.fromPage} className="text-gold underline">movers in {r.from}</Link>}
            {r.fromPage && r.toPage && ' and '}
            {r.toPage && <Link href={r.toPage} className="text-gold underline">movers in {r.to}</Link>}.
          </p>
          {endCosts.length > 0 && (
            <p className="text-gray-700 text-base leading-relaxed mb-3">
              Totals by home size:{' '}
              {endCosts.map((c, i) => (
                <span key={c.slug}>
                  {i > 0 && ' and '}
                  <Link href={`/${c.slug}`} className="text-gold underline">how much movers cost in {c.cityName}</Link>
                </span>
              ))}
              .
            </p>
          )}
          {others.length > 0 && (
            <p className="text-gray-700 text-base leading-relaxed">
              Similar routes:{' '}
              {others.map((o, i) => (
                <span key={o.slug}>
                  {i > 0 && ', '}
                  <Link href={`/moving-cost/${o.slug}`} className="text-gold underline">{o.from} to {o.to}</Link>
                </span>
              ))}
              .
            </p>
          )}
        </article>
        <CTABanner />
      </main>
      <Footer />
      <MobileStickyBar />
    </>
  );
}

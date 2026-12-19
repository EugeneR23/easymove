import type { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import CTABanner from '@/components/home/CTABanner';
import MobileStickyBar from '@/components/ui/MobileStickyBar';
import Button from '@/components/ui/Button';
import { Phone, CheckCircle, X } from 'lucide-react';
import { HOURLY_RATE, MIN_HOURS, TRUCK_FEE, minInvoice, holidayActive } from '@/lib/pricing';
import { WhileHoliday } from '@/components/home/HolidayGate';
import { bandCrew, bandHours, bandRange, holidayCopy } from '@/lib/pricingCopy';
import { alternatesFor } from '@/lib/seo/routes';
import { lastModified } from '@/lib/seo/lastmod';
import { ogCard } from '@/lib/seo/og';
import { stairsCopy } from '@/lib/data/policies';

const siteUrl = 'https://www.easy-move-florida.com';

// This URL was live and indexed before the 2026-07-30 rewrite. The H1 is kept
// verbatim. GSC 2026-12-05: position 11, 242 impressions, no clicks, so the title
// now carries the all-in minimum from the rate card while keeping its words.
// GSC 2026-11-17..12-14: 341 impressions, 0 clicks, position 11.5, for "miami
// moving rates", "miami moving cost", "price for movers in miami" and "miami
// moving company hourly rate". Title and description lead with those words and
// the hourly rate; every figure is still from pricing.ts.
export const metadata: Metadata = {
  title: { absolute: `Miami Moving Cost 2026: Movers $${HOURLY_RATE[2]}/hr, from $${minInvoice(2)} | Easy Move Florida` },
  description:
    `Miami moving rates: 2 movers $${HOURLY_RATE[2]}/hr, 3 movers $${HOURLY_RATE[3]}/hr, ${MIN_HOURS}-hour minimum + truck at the crew rate. 1-bedroom: ${bandRange('1br')} all-in. Get a moving estimate.`,
  alternates: alternatesFor('moving-cost-miami', 'en'),
  openGraph: {
    type: 'article',
    locale: 'en_US',
    siteName: 'Easy Move Florida',
    title: 'How Much Do Movers Cost in Miami? (2026 Prices)',
    description:
      'Easy Move Florida, 2026 Miami moving costs: $129/hr for 2 movers, $179/hr for 3, 3-hour minimum, truck billed per day at the crew rate. Studio $516–$645, 1BR $516–$774, 2BR $645–$1,253.',
    url: `${siteUrl}/moving-cost-miami`,
    images: [ogCard('Miami moving costs 2026')],
  },
};

const MIN_INVOICE = minInvoice(2);

// Every cell is hours × that crew's hourly rate + that crew's truck fee. The
// upper bound of the 4+ row uses a 3-mover crew, as the lower one does — a
// 4-mover crew finishes sooner rather than costing that much more.
//   Studio  3–4h × $129 + $129   1BR  3–5h × $129 + $129
//   2BR     4h × $129 + $129  →  6h × $179 + $179
//   3BR     6–8h × $179 + $179   4+   8–12h × $179 + $179
// Since 2026-12-18 the rows come from pricingCopy's bands, the same ones /pricing
// and the city pages print (pinned in scripts/pricing.test.ts [12]). The 4+ row
// used to say "3–4 movers" here and "3 movers" on /pricing.
const TOTALS = ([
  ['studio', 'Studio'], ['1br', '1 bedroom'], ['2br', '2 bedrooms'], ['3br', '3 bedrooms'], ['4br', '4+ bedrooms'],
] as const).map(([key, size]) => ({
  size,
  hours: `${bandHours(key)} hours`,
  crew: `${bandCrew(key)} movers`,
  total: bandRange(key),
}));

// The holiday offer, worded and dated by the owner (pricing.ts HOLIDAY_SPECIAL,
// pricingCopy holidayCopy). Shown only inside <WhileHoliday>, which takes it
// down after the booking deadline; the page itself is rebuilt hourly.
const HOLIDAY = holidayCopy('en');

const HIDDEN_FEES = [
  { fee: 'Fuel surcharge', us: false, note: 'Fuel, tolls and mileage are inside the truck fee.' },
  { fee: 'Stairs above the 2nd floor', us: true, note: stairsCopy('en') },
  { fee: 'Elevator fee', us: false, note: 'A freight elevator window costs hours, not a fee.' },
  { fee: 'Long carry fee', us: false, note: 'Same. Tell us the distance up front and the estimate is accurate.' },
  { fee: 'Heavy item line (piano, safe, marble)', us: true, note: 'A piano, safe or marble piece is a separate line on the estimate, agreed before you book.' },
  { fee: 'Weekend surcharge', us: false, note: 'The rate is the same seven days a week.' },
  { fee: 'Peak season surcharge', us: false, note: 'The rate is the same year-round.' },
  { fee: 'Truck fee', us: true, note: `Per day at the crew rate — $${TRUCK_FEE[2]} with two movers, $${TRUCK_FEE[3]} with three — stated as its own line on every estimate.` },
];

interface PriceFaq { q: string; a: string; offer?: string }

// `offer` is the holiday sentence, kept apart so it leaves the page on time.
const miamiFaqs = (holidayOn: boolean): PriceFaq[] => [
  {
    q: 'How much do movers charge per hour in Miami?',
    a: `With Easy Move Florida, two movers cost $${HOURLY_RATE[2]} per hour and three movers $${HOURLY_RATE[3]} per hour, with a ${MIN_HOURS}-hour minimum. The truck is a separate line at $${TRUCK_FEE[2]} per day with two movers and $${TRUCK_FEE[3]} with three — it matches the crew rate, because a bigger crew brings a bigger truck.`,
  },
  {
    q: 'How much does moving a 1-bedroom apartment cost in Miami?',
    a: `A 1-bedroom typically takes 3 to 5 hours with two movers, which works out to ${bandRange('1br')} all-in: hours × $${HOURLY_RATE[2]} plus the $${TRUCK_FEE[2]} truck fee. Three hours with two movers and the truck is $${MIN_INVOICE} at the regular rate. A Brickell or Edgewater high-rise sits at the upper end because the freight elevator window controls the pace; a ground-floor walk-up with parking at the door lands at the lower end.`,
    offer: holidayOn ? `${HOLIDAY.title} ${HOLIDAY.crew} ${HOLIDAY.bookBy}` : '',
  },
  {
    q: 'What is the cheapest a Miami move can cost?',
    a: `Our regular minimum is $${MIN_INVOICE}. That is the ${MIN_HOURS}-hour minimum with two movers ($${MIN_HOURS * HOURLY_RATE[2]}) plus the $${TRUCK_FEE[2]} truck fee.`,
    offer: holidayOn ? `${HOLIDAY.title} ${HOLIDAY.crew} ${HOLIDAY.bookBy} ${HOLIDAY.after} ${HOLIDAY.extras} ${HOLIDAY.crewOnly}` : '',
  },
  {
    q: 'What hidden fees do moving companies add in Miami?',
    a: `The common ones are a fuel surcharge, an elevator or long-carry fee, and weekend or peak-season percentage uplifts. None of those exist here: the two lines on most local invoices are labour and the truck fee, and a piano, safe or marble piece is a separate line on the estimate, agreed before you book. ${stairsCopy('en')} Ask any mover you are comparing to send the estimate in writing with every line named — the ones that add fees on move day are usually the ones who will not.`,
  },
  {
    q: 'Do movers charge more on weekends or in summer in Miami?',
    a: 'No. The hourly rate is identical seven days a week and year-round. Weekend and end-of-month slots do book out first, so the constraint is availability rather than price.',
  },
  {
    q: 'Is hourly or flat rate better for a Miami move?',
    a: `Hourly is better for local moves, where the job is a few hours and the variables are small; you pay for the time actually used, billed in 15-minute increments after the minimum. Flat rates belong to interstate carriers, where the truck is committed for days — we are a local hourly mover and do not quote them. Be careful with a flat rate quoted for a local move sight-unseen: it is usually padded to protect the mover.`,
  },
  {
    q: 'What is included in the hourly rate?',
    a: `Your crew for the whole job, furniture pads, stretch wrap and mattress bags on loan, dollies and straps, and basic disassembly and reassembly of standard items. Billed separately and shown on the estimate before you book: the truck at $${TRUCK_FEE[2]}–$${TRUCK_FEE[4]} per day depending on crew size, packing materials you keep, and specialty items such as a piano, safe or marble piece.`,
  },
  {
    q: 'How do I get an accurate moving quote in Miami?',
    a: 'Send photos of every room, including closets, the garage and the balcony, plus your building rules — freight elevator window, COI requirements, dock access, how far the truck can park from the door. Those four building details are what actually move the hour count. Anyone who quotes you a firm total without asking about them is guessing.',
  },
];

const faqJson = (faqs: PriceFaq[]) => JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  dateModified: lastModified('/moving-cost-miami'),
  mainEntity: faqs.map((f) => ({
    '@type': 'Question',
    name: f.q,
    acceptedAnswer: { '@type': 'Answer', text: [f.a, f.offer].filter(Boolean).join(' ') },
  })),
});

const breadcrumbJson = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
    { '@type': 'ListItem', position: 2, name: 'Miami Moving Costs', item: `${siteUrl}/moving-cost-miami` },
  ],
});

// Service + AggregateOffer. The other eight cost pages get this from the shared
// CostPage component; this one is built on its own template, so the schema pass
// went straight past it — caught by sweeping production rather than by reading
// the diff. It matters most here: this is the likeliest landing page for
// "moving cost miami".
const offerJson = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'Service',
  '@id': `${siteUrl}/moving-cost-miami#service`,
  name: 'Local Moving Service — Miami, FL',
  serviceType: 'Local Moving',
  provider: { '@id': `${siteUrl}/#organization` },
  areaServed: { '@type': 'City', name: 'Miami, FL' },
  offers: {
    '@type': 'AggregateOffer',
    priceCurrency: 'USD',
    lowPrice: HOURLY_RATE[2],
    highPrice: HOURLY_RATE[4],
    offerCount: 3,
    priceSpecification: ([2, 3, 4] as const).map((crew) => ({
      '@type': 'UnitPriceSpecification',
      price: HOURLY_RATE[crew],
      priceCurrency: 'USD',
      unitText: 'HUR',
      name: `Crew of ${crew} movers — hourly labour rate`,
      eligibleQuantity: { '@type': 'QuantitativeValue', minValue: MIN_HOURS, unitText: 'HUR' },
    })),
  },
});

export default function MovingCostMiamiPage() {
  const faqs = miamiFaqs(holidayActive());
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: breadcrumbJson }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: faqJson(faqs) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: offerJson }} />
      <Header />
      <main className="pt-20 pb-16 lg:pb-0">
        {/* Hero — the answer sits in the first paragraph */}
        <section className="relative bg-charcoal py-20 md:py-24 overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-gold" />
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <p className="text-gold text-xs font-semibold tracking-[0.3em] uppercase mb-4">Miami moving costs</p>
            <h1 className="font-display text-3xl md:text-5xl font-bold text-white leading-tight mb-6">
              How Much Do Movers Cost in Miami? (2026 Prices)
            </h1>
            {/* On a 375 px screen the rate paragraph pushes the button row
                below the fold (measured at 1024 px), so phones get the
                estimate button right under the heading as well. */}
            <Link href="/quote" className="sm:hidden block mb-6">
              <Button size="lg" variant="primary" className="w-full">Get a moving estimate</Button>
            </Link>
            <p className="text-gray-200 text-lg leading-relaxed mb-4">
              Movers in Miami cost <strong className="text-white">${HOURLY_RATE[2]} per hour for a crew of two</strong> or{' '}
              <strong className="text-white">${HOURLY_RATE[3]} per hour for a crew of three</strong>, with a {MIN_HOURS}-hour
              minimum, plus <strong className="text-white">a truck fee per day that matches the crew rate</strong> — ${TRUCK_FEE[2]} with two movers, ${TRUCK_FEE[3]} with three. That makes the
              regular minimum ${MIN_INVOICE}. A 1-bedroom apartment typically lands at {bandRange('1br')} all-in and a
              2-bedroom at {bandRange('2br')}.
            </p>
            {holidayActive() && <WhileHoliday>
              <div className="border border-gold/40 px-4 py-3 mb-4">
                <p className="text-white font-semibold">{HOLIDAY.title} {HOLIDAY.crew} {HOLIDAY.bookBy}</p>
                <p className="text-gray-400 text-sm leading-relaxed mt-1">
                  {HOLIDAY.after} {HOLIDAY.extras} {HOLIDAY.crewOnly} {HOLIDAY.bigger}
                </p>
              </div>
            </WhileHoliday>}
            <p className="text-gray-400 leading-relaxed mb-8">
              Those are our published rates, verified July 30, 2026. Below: what drives the hour count in Miami buildings,
              which fees other movers add that we do not, and how to get a number you can rely on.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link href="/quote">
                <Button size="lg" variant="primary">Get a moving estimate</Button>
              </Link>
              <a href="tel:+17863051844">
                <Button size="lg" variant="ghost" className="inline-flex items-center gap-2 text-white border-white/20">
                  <Phone size={15} /> 786-305-1844
                </Button>
              </a>
            </div>
          </div>
        </section>

        {/* Rate table */}
        <section className="section-padding bg-white">
          <div className="container-max max-w-3xl">
            <h2 className="font-display text-2xl md:text-3xl font-bold text-charcoal mb-5 leading-tight">
              Miami hourly moving rates, 2026
            </h2>
            {/* On a phone each row is stacked, name and figure on top and the
                rest below, so nothing scrolls sideways. The explicit roles keep
                it a table for screen readers once its rows are grids. */}
            <div className="border border-gray-200">
              <table role="table" className="w-full text-left text-sm max-sm:block">
                <thead className="max-sm:sr-only">
                  <tr role="row" className="bg-charcoal text-white text-xs uppercase tracking-[0.15em]">
                    <th role="columnheader" scope="col" className="px-5 py-3 font-semibold">What you book</th>
                    <th role="columnheader" scope="col" className="px-5 py-3 font-semibold">Rate</th>
                    <th role="columnheader" scope="col" className="px-5 py-3 font-semibold">Notes</th>
                  </tr>
                </thead>
                <tbody className="max-sm:block">
                  <tr role="row" className="border-b border-gray-100 max-sm:grid max-sm:grid-cols-[1fr_auto] max-sm:gap-x-4 max-sm:gap-y-1 max-sm:px-4 max-sm:py-4">
                    <td role="cell" className="px-5 py-4 max-sm:p-0 text-charcoal font-semibold max-sm:text-base">2 movers</td>
                    <td role="cell" className="px-5 py-4 max-sm:p-0 text-charcoal font-bold whitespace-nowrap max-sm:text-base">${HOURLY_RATE[2]}/hour</td>
                    <td role="cell" className="px-5 py-4 max-sm:p-0 text-gray-600 max-sm:col-span-2">Studios and 1-bedrooms</td>
                  </tr>
                  <tr role="row" className="border-b border-gray-100 max-sm:grid max-sm:grid-cols-[1fr_auto] max-sm:gap-x-4 max-sm:gap-y-1 max-sm:px-4 max-sm:py-4">
                    <td role="cell" className="px-5 py-4 max-sm:p-0 text-charcoal font-semibold max-sm:text-base">3 movers</td>
                    <td role="cell" className="px-5 py-4 max-sm:p-0 text-charcoal font-bold whitespace-nowrap max-sm:text-base">${HOURLY_RATE[3]}/hour</td>
                    <td role="cell" className="px-5 py-4 max-sm:p-0 text-gray-600 max-sm:col-span-2">2 bedrooms and up, or a tight elevator window</td>
                  </tr>
                  <tr role="row" className="border-b border-gray-100 max-sm:grid max-sm:grid-cols-[1fr_auto] max-sm:gap-x-4 max-sm:gap-y-1 max-sm:px-4 max-sm:py-4">
                    <td role="cell" className="px-5 py-4 max-sm:p-0 text-charcoal font-semibold max-sm:text-base">Truck</td>
                    <td role="cell" className="px-5 py-4 max-sm:p-0 text-charcoal font-bold whitespace-nowrap max-sm:text-base">${TRUCK_FEE[2]}/day</td>
                    <td role="cell" className="px-5 py-4 max-sm:p-0 text-gray-600 max-sm:col-span-2">Its own line, at the crew rate: ${TRUCK_FEE[3]} with three movers, ${TRUCK_FEE[4]} with four. Fuel, tolls and mileage included</td>
                  </tr>
                  <tr role="row" className="border-b border-gray-100 max-sm:grid max-sm:grid-cols-[1fr_auto] max-sm:gap-x-4 max-sm:gap-y-1 max-sm:px-4 max-sm:py-4">
                    <td role="cell" className="px-5 py-4 max-sm:p-0 text-charcoal font-semibold max-sm:text-base">Minimum</td>
                    <td role="cell" className="px-5 py-4 max-sm:p-0 text-charcoal font-bold whitespace-nowrap max-sm:text-base">{MIN_HOURS} hours</td>
                    <td role="cell" className="px-5 py-4 max-sm:p-0 text-gray-600 max-sm:col-span-2">Then 15-minute increments — no rounding up</td>
                  </tr>
                  <tr role="row" className="max-sm:grid max-sm:grid-cols-[1fr_auto] max-sm:gap-x-4 max-sm:gap-y-1 max-sm:px-4 max-sm:py-4">
                    <td role="cell" className="px-5 py-4 max-sm:p-0 text-charcoal font-semibold max-sm:text-base">Long distance (within Florida)</td>
                    <td role="cell" className="px-5 py-4 max-sm:p-0 text-charcoal font-bold whitespace-nowrap max-sm:text-base">Custom estimate</td>
                    <td role="cell" className="px-5 py-4 max-sm:p-0 text-gray-600 max-sm:col-span-2">Anywhere in Florida, quoted per job in writing within 24 hours. Out of state we refer a licensed carrier</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Totals by size */}
        <section className="section-padding bg-cream">
          <div className="container-max max-w-3xl">
            <h2 className="font-display text-2xl md:text-3xl font-bold text-charcoal mb-3 leading-tight">
              What a Miami move actually costs, by apartment size
            </h2>
            <p className="text-gray-500 leading-relaxed mb-6">
              Every figure is the same arithmetic: hours × hourly rate, plus the truck at that same
              crew rate.
            </p>
            <div className="bg-white border border-gray-200">
              <table role="table" className="w-full text-left text-sm max-sm:block">
                <thead className="max-sm:sr-only">
                  <tr role="row" className="bg-charcoal text-white text-xs uppercase tracking-[0.15em]">
                    <th role="columnheader" scope="col" className="px-5 py-3 font-semibold">Home size</th>
                    <th role="columnheader" scope="col" className="px-5 py-3 font-semibold">Typical time</th>
                    <th role="columnheader" scope="col" className="px-5 py-3 font-semibold">Crew</th>
                    <th role="columnheader" scope="col" className="px-5 py-3 font-semibold">All-in total</th>
                  </tr>
                </thead>
                <tbody className="max-sm:block">
                  {TOTALS.map((r) => (
                    <tr key={r.size} role="row" className="border-b border-gray-100 last:border-b-0 max-sm:grid max-sm:grid-cols-[1fr_auto] max-sm:gap-x-4 max-sm:gap-y-1 max-sm:px-4 max-sm:py-4">
                      <td role="cell" className="px-5 py-4 max-sm:p-0 text-charcoal font-semibold max-sm:text-base">{r.size}</td>
                      <td role="cell" className="px-5 py-4 max-sm:p-0 text-gray-600 max-sm:row-start-2">{r.hours}</td>
                      <td role="cell" className="px-5 py-4 max-sm:p-0 text-gray-600 max-sm:row-start-2 max-sm:text-right">{r.crew}</td>
                      <td role="cell" className="px-5 py-4 max-sm:p-0 text-charcoal font-bold whitespace-nowrap max-sm:row-start-1 max-sm:col-start-2 max-sm:text-base">{r.total}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-gray-500 text-sm leading-relaxed mt-5">
              What pushes a Miami move to the upper end is almost never the furniture — it is the building. A shared freight
              elevator on a two-hour window, a loading dock you have to book a week out, or a truck that cannot park closer
              than the next block all add hours. Those hours belong in the estimate before move day, not on the invoice after.
            </p>
          </div>
        </section>

        {/* Hidden fees */}
        <section className="section-padding bg-white">
          <div className="container-max max-w-3xl">
            <h2 className="font-display text-2xl md:text-3xl font-bold text-charcoal mb-5 leading-tight">
              The fees other Miami movers add
            </h2>
            <ul className="divide-y divide-gray-100 border-y border-gray-100">
              {HIDDEN_FEES.map((f) => (
                <li key={f.fee} className="py-4 flex gap-4 items-start">
                  {f.us ? (
                    <CheckCircle size={17} className="text-gold shrink-0 mt-0.5" />
                  ) : (
                    <X size={17} className="text-charcoal/30 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <p className="text-charcoal font-semibold text-sm">
                      {f.fee}
                      <span className="ml-2 text-xs font-normal text-gray-400">
                        {f.us ? 'we charge this' : 'we do not charge this'}
                      </span>
                    </p>
                    <p className="text-gray-500 text-sm leading-relaxed mt-0.5">{f.note}</p>
                  </div>
                </li>
              ))}
            </ul>
            <p className="text-gray-500 text-sm leading-relaxed mt-6">
              What we do not promise is an exact final total on an hourly job. Traffic, freight elevators, loading docks and
              building staff are not under our control, and any mover who gives you a guaranteed final number on an hourly
              move is guessing. What we do promise is that the price of an hour never changes and nothing lands on your bill
              that you did not agree to first.
            </p>
          </div>
        </section>

        {/* FAQ */}
        <section className="section-padding bg-cream">
          <div className="container-max max-w-3xl">
            <h2 className="font-display text-2xl md:text-3xl font-bold text-charcoal mb-8 leading-tight">
              Miami moving cost FAQ
            </h2>
            <div className="divide-y divide-gray-200 border-t border-gray-200">
              {faqs.map((f) => (
                <div key={f.q} className="py-6">
                  <h3 className="font-semibold text-charcoal text-base mb-2">{f.q}</h3>
                  <p className="text-gray-600 text-sm leading-relaxed">{f.a}{f.offer && <WhileHoliday> {f.offer}</WhileHoliday>}</p>
                </div>
              ))}
            </div>
            <p className="text-gray-500 text-sm mt-8">
              Related: <Link href="/pricing" className="text-gold hover:underline">full pricing page with a worked example</Link>
              {' · '}
              <Link href="/miami-movers" className="text-gold hover:underline">Miami movers</Link>
              {' · '}
              <Link href="/blog/miami-moving-cost-2026" className="text-gold hover:underline">2026 cost guide</Link>
            </p>
          </div>
        </section>

        <CTABanner />
      </main>
      <Footer />
      <MobileStickyBar />
    </>
  );
}

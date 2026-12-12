import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Phone, FileCheck2 } from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import CTABanner from '@/components/home/CTABanner';
import MobileStickyBar from '@/components/ui/MobileStickyBar';
import ProjectGrid from '@/components/projects/ProjectGrid';
import { getPublishedProjects, toCardData } from '@/lib/data/projects';
import { PHONE, telHref } from '@/lib/data/contact';
import { alternatesFor } from '@/lib/seo/routes';
import { breadcrumbNode, orgRef, ld } from '@/lib/seo/schema';
import { absUrl } from '@/lib/site';
import { ogCard, TWITTER_CARD_URL } from '@/lib/seo/og';

const TITLE = 'Completed Moving Projects in South Florida | Easy Move Florida';
const DESCRIPTION =
  'Real moves by Easy Move Florida, each written up from its own receipt: the route, the crew, the hours, what the building required and what the move cost.';

export function generateMetadata(): Metadata {
  // No published case, no indexable page: an empty portfolio is a thin page.
  const empty = getPublishedProjects().length === 0;
  return {
    title: { absolute: TITLE },
    description: DESCRIPTION,
    alternates: alternatesFor('moving-projects', 'en'),
    ...(empty ? { robots: { index: false, follow: true } } : {}),
    openGraph: { type: 'website', siteName: 'Easy Move Florida', title: TITLE, description: DESCRIPTION, url: absUrl('/moving-projects'), images: [ogCard('Completed moves by Easy Move Florida')] },
    twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION, images: [TWITTER_CARD_URL] },
  };
}

export default function MovingProjectsIndex() {
  const projects = getPublishedProjects();
  const cards = projects.map(toCardData);
  const cities = new Set(projects.flatMap((p) => [p.origin.city, p.destination.city]));

  const listJson = ld({
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${absUrl('/moving-projects')}#webpage`,
    url: absUrl('/moving-projects'),
    name: 'Completed moving projects',
    description: DESCRIPTION,
    inLanguage: 'en',
    about: orgRef(),
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: projects.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: absUrl(`/moving-projects/${p.slug}`), name: p.title })),
    },
  });
  const breadcrumbJson = ld(breadcrumbNode([{ name: 'Home', path: '/' }, { name: 'Moving Projects', path: '/moving-projects' }]));

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: listJson }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: breadcrumbJson }} />
      <Header />
      <main className="pt-20 pb-16 lg:pb-0 bg-white">
        <section className="bg-charcoal text-white">
          <div className="container-max px-4 sm:px-6 lg:px-8 py-14 md:py-20">
            <p className="text-gold text-xs font-bold tracking-[0.3em] uppercase mb-4">Moving projects</p>
            <h1 className="font-display text-4xl md:text-5xl font-bold leading-tight max-w-3xl mb-6">
              Completed moves across South Florida
            </h1>
            <p className="text-white/80 text-base md:text-lg leading-relaxed max-w-2xl">
              Each page is one real job by Easy Move Florida, written up from its own receipt: where it went, how many movers,
              how long it took, what the building asked for, and what the customer paid that day. No customer names, no
              addresses.
            </p>
            {projects.length > 0 && (
              <dl className="flex flex-wrap gap-x-10 gap-y-4 mt-10">
                <div>
                  <dt className="text-[10px] font-bold tracking-widest uppercase text-white/50">Moves published</dt>
                  <dd className="font-display text-3xl font-bold text-gold">{projects.length}</dd>
                </div>
                <div>
                  <dt className="text-[10px] font-bold tracking-widest uppercase text-white/50">Cities</dt>
                  <dd className="font-display text-3xl font-bold text-gold">{cities.size}</dd>
                </div>
              </dl>
            )}
          </div>
        </section>

        <section className="section-padding bg-cream">
          <div className="container-max">
            {cards.length > 0 ? (
              <ProjectGrid items={cards} />
            ) : (
              <p className="text-center text-gray-600 py-10">The first completed moves are being written up.</p>
            )}
          </div>
        </section>

        <section className="section-padding bg-white border-t border-gray-100">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <FileCheck2 className="w-8 h-8 text-gold mx-auto mb-4" aria-hidden />
            <h2 className="font-display text-2xl md:text-3xl font-bold text-charcoal mb-4">Planning a similar move?</h2>
            <p className="text-gray-700 text-base leading-relaxed mb-6">
              The prices on these pages are what each move cost on its day. For yours, the{' '}
              <Link href="/pricing" className="text-gold underline">calculator</Link> shows a total from today&apos;s rates, and the
              owner sends a written estimate once you share your addresses and a few photos.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/quote" className="inline-flex items-center justify-center gap-2 bg-gold text-white px-6 py-3 min-h-[44px] uppercase text-xs font-semibold tracking-wide hover:bg-gold-dark transition-colors">
                Get a free quote <ArrowRight className="w-4 h-4" aria-hidden />
              </Link>
              <a href={telHref()} className="inline-flex items-center justify-center gap-2 border border-charcoal/20 text-charcoal px-6 py-3 min-h-[44px] uppercase text-xs font-semibold tracking-wide hover:border-gold hover:text-gold transition-colors">
                <Phone className="w-4 h-4" aria-hidden /> {PHONE.display}
              </a>
            </div>
            <p className="text-gray-500 text-sm mt-8">
              Worked examples by route, from the calculator rather than from a job: <Link href="/moving-cost" className="text-gold underline">moving cost examples</Link>.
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

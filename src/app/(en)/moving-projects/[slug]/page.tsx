import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
  MapPin, Flag, Home, Users, Clock, Wrench, Building2, DollarSign, CalendarDays, Phone, ArrowRight,
} from 'lucide-react';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import CTABanner from '@/components/home/CTABanner';
import MobileStickyBar from '@/components/ui/MobileStickyBar';
import ProjectCard from '@/components/projects/ProjectCard';
import ProjectGallery from '@/components/projects/ProjectGallery';
import CaseTracker from '@/components/projects/CaseTracker';
import QuoteLink from '@/components/projects/QuoteLink';
import {
  getPageProjects, getPageProject, relatedProjects, projectFaqs, projectLinks, quoteHref,
  summaryText, metaDescription, dateText, money, hoursText, showsCost, toCardData, coverPhoto, ILLUSTRATION_NOTE,
  HOME_SIZE_TEXT, MOVE_TYPE_TEXT, PROPERTY_TEXT, SERVICE_TEXT, type MovingProject,
} from '@/lib/data/projects';
import { BLOG_POSTS } from '@/lib/data/blog';
import { PHONE, telHref, OWNER } from '@/lib/data/contact';
import { canonicalFor } from '@/lib/seo/routes';
import { breadcrumbNode, faqNode, orgRef, founderRef, ld } from '@/lib/seo/schema';
import { absUrl } from '@/lib/site';
import { ogCard, ogImage, TWITTER_CARD_URL } from '@/lib/seo/og';

// Only published cases are pages. A draft or archived slug is a 404, at build
// time and at request time alike.
export const dynamicParams = false;

export function generateStaticParams() {
  return getPageProjects().map((p) => ({ slug: p.slug }));
}

const pathOf = (p: MovingProject) => `/moving-projects/${p.slug}`;

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const p = getPageProject(params.slug);
  if (!p) return { title: { absolute: 'Not found | Easy Move Florida' }, robots: { index: false } };
  const title = `${p.title} | Easy Move Florida`;
  const description = metaDescription(p);
  const cover = coverPhoto(p);
  const image = cover ? ogImage(cover.src, cover.alt) : ogCard(`${p.title}, a completed move by Easy Move Florida`);
  return {
    title: { absolute: title },
    description,
    alternates: canonicalFor(pathOf(p)),
    ...(p.status !== 'published' ? { robots: { index: false, follow: false } } : {}),
    openGraph: {
      type: 'article',
      siteName: 'Easy Move Florida',
      title,
      description,
      url: absUrl(pathOf(p)),
      publishedTime: p.updatedAt,
      modifiedTime: p.updatedAt,
      images: [image],
    },
    twitter: { card: 'summary_large_image', title, description, images: [cover ? absUrl(cover.src) : TWITTER_CARD_URL] },
  };
}

function H2({ children }: { children: React.ReactNode }) {
  return <h2 className="font-display text-2xl md:text-3xl font-bold text-charcoal mt-14 mb-5">{children}</h2>;
}

export default function MovingProjectPage({ params }: { params: { slug: string } }) {
  const p = getPageProject(params.slug);
  if (!p) notFound();

  const path = pathOf(p);
  const faqs = projectFaqs(p);
  const links = projectLinks(p);
  const related = relatedProjects(p);
  const post = p.relatedPost ? BLOG_POSTS.find((b) => b.slug === p.relatedPost!.slug) : undefined;
  const quote = quoteHref(p);
  const cost = showsCost(p) ? p.cost : null;
  const property = [p.homeSize ? HOME_SIZE_TEXT[p.homeSize] : null, p.propertyType ? PROPERTY_TEXT[p.propertyType] : null]
    .filter(Boolean).join(' ');
  const building = [p.access?.coi ? 'COI' : null, p.access?.elevator ? 'Elevator reservation' : null, p.access?.stairs ? 'Stairs' : null]
    .filter(Boolean).join(' & ');
  const review = p.review?.permission ? p.review : null;

  const stats: { icon: typeof MapPin; label: string; value: string }[] = [
    { icon: MapPin, label: 'Origin', value: `${p.origin.city}, FL` },
    { icon: Flag, label: 'Destination', value: `${p.destination.city}, FL` },
    ...(property ? [{ icon: Home, label: 'Property', value: property }] : []),
    { icon: Users, label: 'Crew', value: `${p.crew} movers${p.truck ? ' + truck' : ''}` },
    { icon: Clock, label: 'Duration', value: hoursText(p.hours) },
    { icon: Wrench, label: 'Type', value: MOVE_TYPE_TEXT[p.moveType] },
    ...(building ? [{ icon: Building2, label: 'Building', value: building }] : []),
    ...(cost ? [{ icon: DollarSign, label: 'Total cost', value: money(cost.total) }] : []),
  ];

  const requirements = [
    `${p.crew} movers${p.truck ? ' and one truck, with fuel and tolls' : ''}`,
    ...(p.stops && p.stops > 1 ? [`${p.stops} pickup addresses on the same day`] : []),
    ...(p.access?.elevator ? [p.access.elevator] : []),
    ...(p.access?.stairs ? [p.access.stairs] : []),
    ...(p.access?.coi ? ['A certificate of insurance for the building management'] : []),
    ...p.services.filter((s) => s !== 'coi').map((s) => SERVICE_TEXT[s]),
  ];

  const articleJson = ld({
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${absUrl(path)}#article`,
    headline: p.title,
    description: metaDescription(p),
    url: absUrl(path),
    mainEntityOfPage: absUrl(path),
    datePublished: p.updatedAt,
    dateModified: p.updatedAt,
    inLanguage: 'en',
    author: founderRef(),
    publisher: orgRef(),
    about: orgRef(),
    contentLocation: [p.origin.city, p.destination.city].map((c) => ({ '@type': 'Place', name: `${c}, FL` })),
    ...(p.photos.length
      ? { image: p.photos.map((ph) => ({ '@type': 'ImageObject', contentUrl: absUrl(ph.src), caption: ph.alt, width: ph.width, height: ph.height })) }
      : {}),
  });
  const breadcrumbJson = ld(breadcrumbNode([
    { name: 'Home', path: '/' },
    { name: 'Moving Projects', path: '/moving-projects' },
    { name: p.title, path },
  ]));
  const faqJson = ld(faqNode(faqs, 'en'));

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: articleJson }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: breadcrumbJson }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: faqJson }} />
      <CaseTracker slug={p.slug} from={p.origin.city} to={p.destination.city} type={p.moveType} />
      <Header />
      <main className="pt-20 pb-16 lg:pb-0 bg-white">
        {p.status !== 'published' && (
          <p className="bg-red-600 text-white text-center text-sm font-semibold py-2">
            Draft preview, visible only under npm run dev. Set &quot;status&quot;: &quot;published&quot; to publish.
          </p>
        )}
        {/* Hero: the answer first, so a reader or an assistant gets the facts in one paragraph. */}
        <section className="bg-charcoal text-white">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
            <nav aria-label="Breadcrumb" className="text-xs text-white/60 mb-6">
              <Link href="/" className="hover:text-gold">Home</Link>
              <span className="mx-2">/</span>
              <Link href="/moving-projects" className="hover:text-gold">Moving Projects</Link>
              <span className="mx-2">/</span>
              <span className="text-white/80">{p.origin.city} to {p.destination.city}</span>
            </nav>
            <p className="flex items-center gap-2 text-gold text-xs font-bold tracking-[0.25em] uppercase mb-4">
              <CalendarDays className="w-4 h-4" aria-hidden />
              Completed move · <time dateTime={p.dateCompleted}>{dateText(p.dateCompleted)}</time>
            </p>
            <h1 className="font-display text-3xl md:text-5xl font-bold leading-tight mb-6">{p.title}</h1>
            <p className="text-white/85 text-base md:text-lg leading-relaxed max-w-3xl">{summaryText(p)}</p>
            <div className="flex flex-col sm:flex-row gap-3 mt-8">
              <QuoteLink href={quote} slug={p.slug} className="inline-flex items-center justify-center gap-2 bg-gold text-white px-6 py-3 min-h-[44px] uppercase text-xs font-semibold tracking-wide hover:bg-gold-dark transition-colors">
                Get a free quote <ArrowRight className="w-4 h-4" aria-hidden />
              </QuoteLink>
              <a href={telHref()} className="inline-flex items-center justify-center gap-2 border border-white/30 text-white px-6 py-3 min-h-[44px] uppercase text-xs font-semibold tracking-wide hover:border-gold hover:text-gold transition-colors">
                <Phone className="w-4 h-4" aria-hidden /> Call {PHONE.display}
              </a>
            </div>
          </div>
        </section>

        {/* Project overview, at a glance */}
        <section className="bg-cream border-b border-gray-200">
          <dl className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-6">
            {stats.map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-start gap-3">
                <Icon className="w-5 h-5 text-gold shrink-0 mt-0.5" aria-hidden />
                <div>
                  <dt className="text-[10px] font-bold tracking-widest uppercase text-gray-500">{label}</dt>
                  <dd className="text-charcoal font-semibold text-sm md:text-base">{value}</dd>
                </div>
              </div>
            ))}
          </dl>
        </section>

        <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
          <H2>Project overview</H2>
          {p.logistics && <p className="text-gray-700 text-base leading-relaxed mb-4">{p.logistics}</p>}
          <p className="text-gray-500 text-sm leading-relaxed">
            Written up from our own records ({p.source}). Published by {OWNER.alternateNames[0]}, owner of Easy Move Florida.
            No customer name, street address or unit number is printed here.
          </p>
          {p.illustration && (
            <figure className="mt-8">
              <Image
                src={p.illustration.src}
                alt={p.illustration.alt}
                width={p.illustration.width}
                height={p.illustration.height}
                sizes="(min-width: 768px) 720px, 100vw"
                className="w-full h-auto max-h-[480px] object-cover bg-gray-100"
              />
              <figcaption className="text-gray-500 text-sm mt-2">{ILLUSTRATION_NOTE}</figcaption>
            </figure>
          )}

          <H2>Moving requirements</H2>
          <ul className="list-disc list-outside ml-5 space-y-2 text-gray-700 text-base leading-relaxed">
            {requirements.map((r) => <li key={r}>{r}</li>)}
          </ul>

          {p.challenges && p.challenges.length > 0 && (
            <>
              <H2>Challenges and solutions</H2>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="bg-white border border-gray-200 p-5">
                  <h3 className="font-display text-lg font-semibold text-charcoal mb-3">The challenge</h3>
                  <ul className="space-y-2 text-gray-700 text-sm leading-relaxed list-disc ml-4">
                    {p.challenges.map((c) => <li key={c}>{c}</li>)}
                  </ul>
                </div>
                {p.solutions && p.solutions.length > 0 && (
                  <div className="bg-gold/5 border border-gold/30 p-5">
                    <h3 className="font-display text-lg font-semibold text-charcoal mb-3">What the crew did</h3>
                    <ul className="space-y-2 text-gray-700 text-sm leading-relaxed list-disc ml-4">
                      {p.solutions.map((s) => <li key={s}>{s}</li>)}
                    </ul>
                  </div>
                )}
              </div>
            </>
          )}

          {p.steps && p.steps.length > 0 && (
            <>
              <H2>How we completed the move</H2>
              <ol className="space-y-4">
                {p.steps.map((s, n) => (
                  <li key={s} className="flex gap-4">
                    <span className="shrink-0 w-8 h-8 flex items-center justify-center bg-charcoal text-gold font-display font-bold text-sm">{n + 1}</span>
                    <span className="text-gray-700 text-base leading-relaxed pt-1">{s}</span>
                  </li>
                ))}
              </ol>
              {p.result && <p className="text-charcoal font-semibold text-base leading-relaxed mt-6">{p.result}</p>}
            </>
          )}

          {cost && (
            <>
              <H2>Moving cost breakdown</H2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left text-gray-700 border border-gray-200">
                  <thead className="bg-gray-50 text-charcoal">
                    <tr><th className="p-3">Item</th><th className="p-3 text-right">Amount</th></tr>
                  </thead>
                  <tbody>
                    {cost.lines.map((l) => (
                      <tr key={l.label} className="border-t border-gray-200">
                        <td className="p-3">{l.label}</td>
                        <td className="p-3 text-right whitespace-nowrap">{money(l.amount)}</td>
                      </tr>
                    ))}
                    <tr className="border-t-2 border-charcoal/20 font-semibold text-charcoal">
                      <td className="p-3">Total</td>
                      <td className="p-3 text-right whitespace-nowrap">{money(cost.total)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="text-gray-500 text-sm leading-relaxed mt-4">
                This is what this one move cost on {dateText(p.dateCompleted)}, not a price list. Every move is priced on its own
                inventory, access and distance. Today&apos;s rates are on the <Link href="/pricing" className="text-gold underline">pricing page</Link>,
                with a calculator that shows a total before you call.
              </p>
            </>
          )}

          {p.photos.length > 0 && (
            <>
              <H2>Project photo gallery</H2>
              <ProjectGallery photos={p.photos} slug={p.slug} />
            </>
          )}

          {review && (
            <>
              <H2>Customer feedback</H2>
              <blockquote className="border-l-4 border-gold pl-5 text-gray-700 text-base leading-relaxed italic">
                {review.text}
                <footer className="not-italic text-sm text-gray-500 mt-2">{review.author}</footer>
              </blockquote>
            </>
          )}

          <H2>Frequently asked questions</H2>
          {faqs.map((f) => (
            <div key={f.q} className="mb-6">
              <h3 className="font-display text-xl font-semibold text-charcoal mb-2">{f.q}</h3>
              <p className="text-gray-700 text-base leading-relaxed">{f.a}</p>
            </div>
          ))}

          <aside className="my-10 bg-charcoal text-white p-6 md:p-8">
            <p className="font-display text-2xl font-bold mb-2">Planning a similar move?</p>
            <p className="text-white/80 text-sm leading-relaxed mb-5">
              Get a personalized moving estimate. The quote form starts with this move&apos;s size and crew, and you can change
              anything. Or call or WhatsApp the owner with both addresses and a few photos.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <QuoteLink href={quote} slug={p.slug} className="inline-flex items-center justify-center gap-2 bg-gold text-white px-6 py-3 min-h-[44px] uppercase text-xs font-semibold tracking-wide hover:bg-gold-dark transition-colors">
                Get my estimate <ArrowRight className="w-4 h-4" aria-hidden />
              </QuoteLink>
              <a href={telHref()} className="inline-flex items-center justify-center gap-2 border border-white/30 px-6 py-3 min-h-[44px] uppercase text-xs font-semibold tracking-wide hover:border-gold hover:text-gold transition-colors">
                <Phone className="w-4 h-4" aria-hidden /> {PHONE.display}
              </a>
            </div>
          </aside>

          <H2>Related services and areas</H2>
          <ul className="grid sm:grid-cols-2 gap-2">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="flex items-center gap-2 text-charcoal hover:text-gold transition-colors">
                  <ArrowRight className="w-4 h-4 text-gold shrink-0" aria-hidden />{l.label}
                </Link>
              </li>
            ))}
          </ul>
          {post && (
            <p className="text-gray-700 text-base leading-relaxed mt-6">
              {p.relatedPost!.kind === 'writeup' ? 'The full write-up of this move: ' : 'The written estimate we sent before this move: '}
              <Link href={`/blog/${post.slug}`} className="text-gold underline">{post.title}</Link>.
            </p>
          )}
        </article>

        {related.length > 0 && (
          <section className="section-padding bg-cream border-t border-gray-100">
            <div className="container-max">
              <h2 className="font-display text-2xl md:text-3xl font-bold text-charcoal mb-8 text-center">Related moving projects</h2>
              <ul className={`grid gap-6 ${related.length === 1 ? 'max-w-md mx-auto' : related.length === 2 ? 'sm:grid-cols-2 max-w-3xl mx-auto' : 'sm:grid-cols-2 lg:grid-cols-3'}`}>
                {related.map((r) => <li key={r.slug}><ProjectCard p={toCardData(r)} /></li>)}
              </ul>
            </div>
          </section>
        )}
        <CTABanner />
      </main>
      <Footer />
      <MobileStickyBar />
    </>
  );
}

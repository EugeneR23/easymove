import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import CTABanner from '@/components/home/CTABanner';
import MobileStickyBar from '@/components/ui/MobileStickyBar';
import { Calendar, Clock, ArrowLeft, ArrowRight } from 'lucide-react';
import { getBlogPost, getAllBlogPosts } from '@/lib/data/blog';
import { renderBlock } from '@/components/blog/renderBlock';
import { citiesForPost } from '@/lib/data/caseLinks';
import { getPublishedProjects } from '@/lib/data/projects';
import { COST_PAGES, EXTERNAL_COST_PAGES } from '@/lib/data/costPages';
import { CITIES } from '@/lib/data/cities';
import { ruSlugFor } from '@/lib/data/blogRu';
import { canonicalFor, pairAlternates } from '@/lib/seo/routes';
import { ogImage } from '@/lib/seo/og';

export async function generateStaticParams() {
  return getAllBlogPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const post = getBlogPost(params.slug);
  if (!post) return { title: { absolute: 'Post not found | Easy Move Florida' } };
  const ruSlug = ruSlugFor(post.slug);

  return {
    title: { absolute: post.metaTitle },
    description: post.metaDescription,
    alternates: ruSlug
      ? pairAlternates(`/blog/${post.slug}`, `/ru/blog/${ruSlug}`, 'en')
      : canonicalFor(`/blog/${post.slug}`),
    openGraph: {
      type: 'article',
      siteName: 'Easy Move Florida',
      title: post.metaTitle,
      description: post.metaDescription,
      url: `https://www.easy-move-florida.com/blog/${post.slug}`,
      images: [ogImage(`https://www.easy-move-florida.com${post.heroImage}`, post.title)],
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      authors: [post.author],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.metaTitle,
      description: post.metaDescription,
      images: [`https://www.easy-move-florida.com${post.heroImage}`],
    },
  };
}

export default function BlogPostPage({ params }: { params: { slug: string } }) {
  const post = getBlogPost(params.slug);
  if (!post) notFound();

  const articleJson = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.metaDescription,
    image: `https://www.easy-move-florida.com${post.heroImage}`,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    author: { '@type': 'Person', name: post.author, url: 'https://www.easy-move-florida.com/about' },
    // The organization by reference. A second Organization node here carried
    // the hero photo as a logo; the company has no logo file (owner, 2026-10-01).
    publisher: { '@id': 'https://www.easy-move-florida.com/#organization' },
    mainEntityOfPage: { '@type': 'WebPage', '@id': `https://www.easy-move-florida.com/blog/${post.slug}` },
  });

  const breadcrumbJson = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.easy-move-florida.com' },
      { '@type': 'ListItem', position: 2, name: 'Resources', item: 'https://www.easy-move-florida.com/blog' },
      { '@type': 'ListItem', position: 3, name: post.title, item: `https://www.easy-move-florida.com/blog/${post.slug}` },
    ],
  });

  // A completed-move page about the same job, if there is one (projects.ts).
  const caseOfPost = getPublishedProjects().find((x) => x.relatedPost?.slug === post.slug);
  const serviceCities = citiesForPost(post.slug)
    .map((slug) => CITIES.find((c) => c.slug === slug))
    .filter((c): c is NonNullable<typeof c> => !!c);
  const serviceCosts = serviceCities
    .map((c) => [...EXTERNAL_COST_PAGES, ...COST_PAGES].find((x) => x.citySlug === c.slug))
    .filter((x): x is NonNullable<typeof x> => !!x);
  const related = (post.related ?? [])
    .map((slug) => getBlogPost(slug))
    .filter((p): p is NonNullable<typeof p> => p !== null);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: articleJson }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: breadcrumbJson }} />
      <Header />
      <main className="pt-20 pb-16 lg:pb-0">
        {/* Hero */}
        <section className="relative h-72 md:h-[420px] flex items-end overflow-hidden bg-charcoal">
          <Image
            src={post.heroImage}
            alt={post.title}
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/70 to-charcoal/30" />
          <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-gold" />
          <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 w-full">
            <Link href="/blog" className="inline-flex items-center gap-1.5 text-gold text-xs font-semibold tracking-widest uppercase mb-4 hover:underline">
              <ArrowLeft size={12} /> All Resources
            </Link>
            <span className="inline-block bg-gold/10 border border-gold/30 text-gold text-[10px] font-bold tracking-widest uppercase px-2.5 py-1 mb-4">
              {post.category}
            </span>
            <h1 className="font-display text-3xl md:text-5xl font-bold text-white leading-tight">{post.title}</h1>
            <div className="flex flex-wrap items-center gap-4 mt-5 text-sm text-gray-300">
              <span className="flex items-center gap-1.5"><Calendar size={13} /> {new Date(post.publishedAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' })}</span>
              <span className="flex items-center gap-1.5"><Clock size={13} /> {post.readTime}</span>
              <span>· By {post.author}</span>
            </div>
          </div>
        </section>

        {/* Body */}
        <article className="bg-white">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
            {post.body.map(renderBlock)}
            {serviceCities.length > 0 && (
              <aside className="mt-10 border-t border-gray-200 pt-6">
                <p className="text-gold text-xs font-bold tracking-widest uppercase mb-2">Movers for this area</p>
                <p className="text-gray-700 text-base leading-relaxed">
                  {serviceCities.map((c, i) => (
                    <span key={c.slug}>
                      {i > 0 && ' · '}
                      <Link href={`/${c.slug}`} className="text-gold underline">Movers in {c.name}</Link>
                    </span>
                  ))}
                  {serviceCosts.map((x) => (
                    <span key={x.slug}>
                      {' · '}
                      <Link href={`/${x.slug}`} className="text-gold underline">What movers cost in {x.cityName}</Link>
                    </span>
                  ))}
                  {(post.category === 'High-Rise' || post.slug === 'brickell-condo-move-checklist') && (
                    <>
                      {' · '}
                      <Link href="/coi-miami-condo-movers" className="text-gold underline">Certificate of insurance for condo buildings</Link>
                    </>
                  )}
                </p>
              </aside>
            )}
            {caseOfPost && (
              <aside className="mt-6 bg-gold/5 border border-gold/30 p-5">
                <p className="text-gold text-xs font-bold tracking-widest uppercase mb-2">
                  {caseOfPost.relatedPost?.kind === 'estimate' ? 'How the move actually went' : 'The completed move'}
                </p>
                <Link href={`/moving-projects/${caseOfPost.slug}`} className="font-display text-lg font-semibold text-charcoal hover:text-gold underline underline-offset-4">
                  {caseOfPost.title}
                </Link>
              </aside>
            )}
          </div>
        </article>

        {/* Related */}
        {related.length > 0 && (
          <section className="bg-cream py-12 md:py-16 border-t border-gray-100">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
              <p className="text-gold text-xs font-semibold tracking-[0.3em] uppercase mb-3">Related</p>
              <h2 className="font-display text-2xl md:text-3xl font-bold text-charcoal mb-8">Continue Reading</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {related.map((rel) => (
                  <Link key={rel.slug} href={`/blog/${rel.slug}`} className="group block bg-white border border-gray-100 p-6 hover:border-gold/40 transition-colors">
                    <p className="text-gold text-[10px] font-bold tracking-widest uppercase mb-2">{rel.category}</p>
                    <h3 className="font-display text-lg font-semibold text-charcoal mb-2 group-hover:text-gold transition-colors">{rel.title}</h3>
                    <p className="text-gray-600 text-sm leading-relaxed mb-4 line-clamp-2">{rel.excerpt}</p>
                    <span className="text-gold text-sm font-semibold inline-flex items-center gap-1">
                      Read <ArrowRight size={12} />
                    </span>
                  </Link>
                ))}
              </div>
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

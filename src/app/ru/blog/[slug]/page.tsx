import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import CTABanner from '@/components/home/CTABanner';
import MobileStickyBar from '@/components/ui/MobileStickyBar';
import { Calendar, Clock, ArrowLeft, ArrowRight } from 'lucide-react';
import { BLOG_POSTS_RU, getBlogPostRu } from '@/lib/data/blogRu';
import { COST_PAGES_RU } from '@/lib/data/costPages';
import { renderBlock } from '@/components/blog/renderBlock';
import { pairAlternates } from '@/lib/seo/routes';
import { ogImage } from '@/lib/seo/og';

const SITE = 'https://www.easy-move-florida.com';

export async function generateStaticParams() {
  return BLOG_POSTS_RU.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const post = getBlogPostRu(params.slug);
  if (!post) return { title: { absolute: 'Статья не найдена | Easy Move Florida' } };
  return {
    title: { absolute: post.metaTitle },
    description: post.metaDescription,
    alternates: pairAlternates(`/blog/${post.enSlug}`, `/ru/blog/${post.slug}`, 'ru'),
    openGraph: {
      type: 'article',
      locale: 'ru_RU',
      siteName: 'Easy Move Florida',
      title: post.metaTitle,
      description: post.metaDescription,
      url: `${SITE}/ru/blog/${post.slug}`,
      images: [ogImage(`${SITE}${post.heroImage}`, post.title)],
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      authors: [post.author],
    },
  };
}

export default function BlogPostPageRu({ params }: { params: { slug: string } }) {
  const post = getBlogPostRu(params.slug);
  if (!post) notFound();

  const articleJson = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Article',
    inLanguage: 'ru',
    headline: post.title,
    description: post.metaDescription,
    image: `${SITE}${post.heroImage}`,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    author: { '@type': 'Person', name: post.author, url: `${SITE}/ru/about` },
    publisher: { '@id': `${SITE}/#organization` },
    mainEntityOfPage: { '@type': 'WebPage', '@id': `${SITE}/ru/blog/${post.slug}` },
    translationOfWork: { '@id': `${SITE}/blog/${post.enSlug}` },
  });
  const breadcrumbJson = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Главная', item: `${SITE}/ru` },
      { '@type': 'ListItem', position: 2, name: 'Статьи', item: `${SITE}/ru/blog` },
      { '@type': 'ListItem', position: 3, name: post.title, item: `${SITE}/ru/blog/${post.slug}` },
    ],
  });

  const related = (post.related ?? [])
    .map((slug) => getBlogPostRu(slug))
    .filter((p): p is NonNullable<typeof p> => p !== null);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: articleJson }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: breadcrumbJson }} />
      <Header />
      <main className="pt-20 pb-16 lg:pb-0">
        <section className="relative h-72 md:h-[420px] flex items-end overflow-hidden bg-charcoal">
          <Image src={post.heroImage} alt={post.title} fill priority sizes="100vw" className="object-cover object-center" />
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/70 to-charcoal/30" />
          <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-gold" />
          <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 w-full">
            <Link href="/ru/blog" className="inline-flex items-center gap-1.5 text-gold text-xs font-semibold tracking-widest uppercase mb-4 hover:underline">
              <ArrowLeft size={12} /> Все статьи
            </Link>
            <span className="inline-block bg-gold/10 border border-gold/30 text-gold text-[10px] font-bold tracking-widest uppercase px-2.5 py-1 mb-4">
              {post.category}
            </span>
            <h1 className="font-display text-3xl md:text-5xl font-bold text-white leading-tight">{post.title}</h1>
            <div className="flex flex-wrap items-center gap-4 mt-5 text-sm text-gray-300">
              <span className="flex items-center gap-1.5"><Calendar size={13} /> {new Date(post.publishedAt).toLocaleDateString('ru-RU', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' })}</span>
              <span className="flex items-center gap-1.5"><Clock size={13} /> {post.readTime}</span>
              <span>· {post.author}</span>
            </div>
          </div>
        </section>

        <article className="bg-white">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
            {post.body.map(renderBlock)}
            <aside className="my-8 bg-gold/5 border border-gold/30 p-6">
              <p className="text-gold text-xs font-bold tracking-widest uppercase mb-2">Посчитать ваш переезд</p>
              <p className="text-charcoal text-sm leading-relaxed">
                Примеры по маршрутам на странице <Link href="/ru/moving-cost" className="underline">стоимости переезда</Link>,
                ставки и правила на странице <Link href="/ru/pricing" className="underline">цен</Link>. Для письменной сметы
                оставьте <Link href="/ru/contact" className="underline">заявку</Link> или позвоните 786-305-1844.
              </p>
              <p className="text-charcoal text-sm leading-relaxed mt-3">
                Цены по городам:{' '}
                {COST_PAGES_RU.map((c, i) => (
                  <span key={c.slug}>
                    {i > 0 && ', '}
                    <Link href={`/${c.slug}`} className="underline">{c.cityNameRu ?? c.cityName}</Link>
                  </span>
                ))}
                .
              </p>
            </aside>
          </div>
        </article>

        {related.length > 0 && (
          <section className="bg-cream py-12 md:py-16 border-t border-gray-100">
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
              <h2 className="font-display text-2xl md:text-3xl font-bold text-charcoal mb-8">Читайте также</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {related.map((rel) => (
                  <Link key={rel.slug} href={`/ru/blog/${rel.slug}`} className="group block bg-white border border-gray-100 p-6 hover:border-gold/40 transition-colors">
                    <p className="text-gold text-[10px] font-bold tracking-widest uppercase mb-2">{rel.category}</p>
                    <h3 className="font-display text-lg font-semibold text-charcoal mb-2 group-hover:text-gold transition-colors">{rel.title}</h3>
                    <p className="text-gray-600 text-sm leading-relaxed mb-4 line-clamp-2">{rel.excerpt}</p>
                    <span className="text-gold text-sm font-semibold inline-flex items-center gap-1">
                      Читать <ArrowRight size={12} />
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        <CTABanner locale="ru" />
      </main>
      <Footer locale="ru" />
      <MobileStickyBar />
    </>
  );
}

import Link from 'next/link';
import type { Metadata } from 'next';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import CTABanner from '@/components/home/CTABanner';
import MobileStickyBar from '@/components/ui/MobileStickyBar';
import Button from '@/components/ui/Button';
import { Phone, CheckCircle, ArrowRight } from 'lucide-react';
import { pathFor } from '@/lib/seo/routes';
import { faqNode, breadcrumbNode, serviceNode, ld } from '@/lib/seo/schema';
import { ogCard } from '@/lib/seo/og';
import { absUrl } from '@/lib/site';
import { ROUTE_EXAMPLES, cityRu } from '@/lib/data/routeExamples';
import type { ServiceRuData } from '@/lib/data/servicesRu';

/** Metadata for a Russian service page. The page file adds `alternates` itself, where links.test looks for it. */
export function serviceRuMetadata(s: ServiceRuData): Metadata {
  const path = pathFor(s.key, 'ru')!;
  return {
    title: { absolute: s.title },
    description: s.description,
    openGraph: {
      type: 'website',
      locale: 'ru_RU',
      siteName: 'Easy Move Florida',
      title: s.title,
      description: s.description,
      url: absUrl(path),
      images: [ogCard(s.ogLabel)],
    },
  };
}

export default function ServicePageRu({ service: s }: { service: ServiceRuData }) {
  const path = pathFor(s.key, 'ru')!;
  const faqJson = ld(faqNode(s.faqs, 'ru'));
  const serviceJson = ld(serviceNode({ path, name: s.h1, serviceType: s.serviceType, areaServed: 'Miami' }));
  const crumbJson = ld(breadcrumbNode([
    { name: 'Главная', path: '/ru' },
    { name: 'Услуги', path: '/ru/services' },
    { name: s.kicker, path },
  ]));

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serviceJson }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: faqJson }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: crumbJson }} />
      <Header />
      <main className="pt-20 pb-16 lg:pb-0">
        <section className="relative bg-charcoal py-16 md:py-24 overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-gold" />
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <p className="text-gold text-xs font-semibold tracking-[0.3em] uppercase mb-4">{s.kicker}</p>
            <h1 className="font-display text-3xl md:text-5xl font-bold text-white leading-tight mb-5">{s.h1}</h1>
            <p className="text-gray-300 text-lg leading-relaxed max-w-2xl mx-auto mb-8">{s.lead}</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/ru#calculator">
                <Button size="lg" variant="primary">Бесплатный расчёт</Button>
              </Link>
              <a href="tel:+17863051844">
                <Button size="lg" variant="ghost" className="inline-flex items-center gap-2 text-white border-white/20">
                  <Phone size={15} /> 786-305-1844
                </Button>
              </a>
            </div>
          </div>
        </section>

        <section className="bg-white border-b border-gray-100 py-10 md:py-12">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <p className="text-charcoal text-lg leading-relaxed">{s.answer}</p>
          </div>
        </section>

        <section className="section-padding bg-cream">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            {s.sections.map((sec) => (
              <div key={sec.h2}>
                <h2 className="font-display text-2xl md:text-3xl font-bold text-charcoal mb-5 leading-tight">{sec.h2}</h2>
                {sec.paras?.map((p) => (
                  <p key={p} className="text-gray-600 leading-relaxed mb-4">{p}</p>
                ))}
                {sec.list && (
                  <ul className="space-y-3">
                    {sec.list.map((li) => (
                      <li key={li} className="flex gap-3 text-gray-600 leading-relaxed">
                        <CheckCircle size={18} className="text-gold shrink-0 mt-1" />
                        <span>{li}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>

        <section className="section-padding bg-white">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="font-display text-2xl md:text-3xl font-bold text-charcoal mb-6 leading-tight">{s.priceTitle}</h2>
            <ul className="divide-y divide-gray-200 border-y border-gray-200">
              {s.priceRows.map((r) => (
                <li key={r.label} className="py-4 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 sm:gap-6">
                  <span className="text-charcoal">
                    {r.label}
                    {r.note && <span className="block text-gray-500 text-sm">{r.note}</span>}
                  </span>
                  <span className="text-gold font-semibold sm:whitespace-nowrap">{r.value}</span>
                </li>
              ))}
            </ul>
            <p className="text-gray-500 text-sm leading-relaxed mt-5">{s.priceNote}</p>
          </div>
        </section>

        {s.showRoutes && (
          <section className="section-padding bg-cream">
            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
              <h2 className="font-display text-2xl md:text-3xl font-bold text-charcoal mb-4 leading-tight">
                Примеры расчёта между городами Южной Флориды
              </h2>
              <p className="text-gray-600 leading-relaxed mb-6">
                Эти маршруты считаются по часам: работа бригады вместе с дорогой и трак на день. На странице маршрута есть цифры для каждого размера жилья.
              </p>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3">
                {ROUTE_EXAMPLES.map((r) => (
                  <li key={r.slug}>
                    <Link href={`/ru/moving-cost/${r.slug}`} className="text-charcoal hover:text-gold underline">
                      {cityRu(r.from).nom} → {cityRu(r.to).nom}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        <section className="section-padding bg-white border-t border-gray-100">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="font-display text-2xl md:text-3xl font-bold text-charcoal mb-8 leading-tight">Частые вопросы</h2>
            <div className="space-y-6">
              {s.faqs.map((f) => (
                <div key={f.q} className="border-b border-gray-100 pb-6">
                  <h3 className="font-semibold text-charcoal text-lg mb-2">{f.q}</h3>
                  <p className="text-gray-600 leading-relaxed">{f.a}</p>
                </div>
              ))}
            </div>
            <ul className="mt-10 space-y-3">
              {s.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-gold font-semibold inline-flex items-center gap-2 hover:underline">
                    {l.label} <ArrowRight size={14} />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <CTABanner locale="ru" />
      </main>
      <Footer locale="ru" />
      <MobileStickyBar />
    </>
  );
}

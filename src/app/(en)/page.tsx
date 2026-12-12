import type { Metadata } from 'next';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import HeroSection from '@/components/home/HeroSection';
import PricingTransparency from '@/components/home/PricingTransparency';
import { COST_PAGES, EXTERNAL_COST_PAGES } from '@/lib/data/costPages';

// Cost pages linked from the homepage body, not only the footer (GSC 2026-12-05:
// Miami Beach and Sunny Isles cost pages sat on page two with no in-body links).
const COST_LINKS = [...EXTERNAL_COST_PAGES, ...COST_PAGES].map((c) => ({ href: `/${c.slug}`, city: c.cityName }));
import ServicesPreview from '@/components/home/ServicesPreview';
import WhyChooseUs from '@/components/home/WhyChooseUs';
import BuildingHOASection from '@/components/home/BuildingHOASection';
import ServiceAreasSection from '@/components/home/ServiceAreasSection';
import TestimonialsSection from '@/components/home/TestimonialsSection';
import FAQSection from '@/components/home/FAQSection';
import RecentProjects from '@/components/projects/RecentProjects';
import { getPublishedProjects } from '@/lib/data/projects';
import FounderBlock from '@/components/home/FounderBlock';
import CTABanner from '@/components/home/CTABanner';
import MobileStickyBar from '@/components/ui/MobileStickyBar';
import { alternatesFor } from '@/lib/seo/routes';
import { TWITTER_CARD_URL, ogCard } from '@/lib/seo/og';

export const metadata: Metadata = {
  title: { absolute: 'South Florida Movers — Easy Move Florida | Hollywood, FL' },
  description:
    'Owner-led local movers across South Florida — Hollywood, Aventura, Miami, Fort Lauderdale. From $129/hr, 3-hour minimum. COI in 24h. Russian + English.',
  alternates: alternatesFor('', 'en'),
  openGraph: {
    type: 'website',
    locale: 'en_US',
    alternateLocale: ['ru_RU', 'uk_UA'],
    siteName: 'Easy Move Florida',
    title: 'South Florida Movers — Easy Move Florida | Hollywood, FL',
    description:
      'Owner-led local movers in South Florida. Transparent hourly pricing from $129/hr, 3-hour minimum. WhatsApp-friendly, Russian + English.',
    url: 'https://www.easy-move-florida.com',
    images: [
      ogCard('Easy Move Florida — local moving crew in South Florida'),
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'South Florida Movers — Easy Move Florida',
    description:
      'Hollywood-based movers serving all of South Florida. Honest hourly pricing, COI on request, Russian + English.',
    images: [TWITTER_CARD_URL],
  },
};

export default function HomePage() {
  return (
    <>
      <Header />
      <main className="pb-16 lg:pb-0">
        <HeroSection />
        <PricingTransparency costLinks={COST_LINKS} />
        <ServicesPreview />
        <WhyChooseUs />
        <BuildingHOASection />
        <ServiceAreasSection />
        <TestimonialsSection />
        <RecentProjects projects={getPublishedProjects()} title="Recent moves we completed" className="bg-white" />
        <FAQSection />
        <FounderBlock />
        <CTABanner />
      </main>
      <Footer />
      <MobileStickyBar />
    </>
  );
}

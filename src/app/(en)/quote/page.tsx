import type { Metadata } from 'next';
import { GOOGLE_BUSINESS, THUMBTACK } from '@/lib/data/credentials';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import QuoteWizard from '@/components/quote/QuoteWizard';
import ExitIntent from '@/components/quote/ExitIntent';
import { Shield, Clock, Phone, Star } from 'lucide-react';
import { alternatesFor } from '@/lib/seo/routes';
import { ogCard } from '@/lib/seo/og';
import { GOOGLE_REVIEWS } from '@/lib/data/googleReviews';
import { hoursLine } from '@/lib/data/hours';

export const metadata: Metadata = {
  title: { absolute: 'Get a Free Moving Estimate in South Florida — Easy Move Florida' },
  description:
    'Get a free moving estimate in under 2 minutes. A real coordinator confirms your final price — no automated guesswork. Miami, Fort Lauderdale & Boca Raton.',
  alternates: alternatesFor('quote', 'en'),
  openGraph: {
    title: 'Get a Free Moving Estimate — Easy Move Florida',
    description:
      'Free written moving estimate in under 2 minutes. No obligation. A real coordinator reviews your details and confirms pricing.',
    url: 'https://www.easy-move-florida.com/quote',
    images: [ogCard('Easy Move Florida — movers in South Florida')],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Get a Free Moving Estimate — Easy Move Florida',
    description:
      'Under 2 minutes. A real coordinator confirms your final price. No obligation. Serving Miami, Fort Lauderdale & Boca Raton.',
  },
};

const TRUST_POINTS = [
  { icon: Shield, text: 'No hidden fees' },
  { icon: Star,   text: `${GOOGLE_BUSINESS.rating} from ${GOOGLE_BUSINESS.reviewCount} Google reviews` },
  { icon: Star,   text: `${THUMBTACK.rating} from ${THUMBTACK.reviewCount} verified Thumbtack reviews` },
  { icon: Phone,  text: 'Direct communication — speak with the person handling your move' },
  { icon: Clock,  text: `Fast scheduling · Call or text: 786-305-1844 · ${hoursLine('en', 'short')}` },
];

// A real Google review, word for word. An invented one stood here until 2026-10-11.
const REVIEW = GOOGLE_REVIEWS.find((r) => r.name === 'Owen Parker') ?? GOOGLE_REVIEWS[0];

export default function QuotePage() {
  return (
    <>
      <Header />
      <main className="pt-16 lg:pt-20 min-h-screen bg-cream">
        <div className="bg-navy px-4 pt-5 pb-12 lg:pt-8 text-center text-white">
          <h1 className="font-display text-4xl md:text-5xl font-bold mb-2">
            Get a Fast Moving Estimate
          </h1>
          <p className="text-white/80 max-w-lg mx-auto text-sm">
            Under 2 minutes. A coordinator reviews your details and confirms your final price.
          </p>
        </div>

        {/* Wizard */}
        <div className="max-w-4xl mx-auto px-4 -mt-7 pb-10">
          <QuoteWizard />

          {/* Trust strip below wizard */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-6 text-sm text-gray-600">
            {TRUST_POINTS.map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-2">
                <Icon size={13} className="text-pine shrink-0" />
                <span>{text}</span>
              </div>
            ))}
          </div>
          <figure className="mt-8 max-w-xl mx-auto text-center text-navy">
            <blockquote className="text-base leading-relaxed">&ldquo;{REVIEW.text}&rdquo;</blockquote>
            <figcaption className="mt-2 text-sm text-gray-600">{REVIEW.name} · Google review</figcaption>
          </figure>
        </div>

        <ExitIntent />
      </main>
      <Footer />
    </>
  );
}

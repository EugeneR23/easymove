import type { Metadata } from 'next';
import { minInvoice } from '@/lib/pricing';
import CostPage from '@/components/city/CostPage';
import { getCostPage } from '@/lib/data/costPages';
import { alternatesFor } from '@/lib/seo/routes';
import { TWITTER_CARD_URL, ogCard } from '@/lib/seo/og';

const page = getCostPage('moving-cost-fort-lauderdale')!;
const siteUrl = 'https://www.easy-move-florida.com';

export const metadata: Metadata = {
  title: { absolute: `How Much Do Movers Cost in Fort Lauderdale? From $${minInvoice(2)} (2026) | Easy Move Florida` },
  description: page.metaDescription,
  alternates: alternatesFor('moving-cost-fort-lauderdale', 'en'),
  openGraph: {
    type: 'article',
    locale: 'en_US',
    siteName: 'Easy Move Florida',
    title: `How Much Do Movers Cost in Fort Lauderdale? From $${minInvoice(2)} (2026)`,
    description: page.metaDescription,
    url: `${siteUrl}/moving-cost-fort-lauderdale`,
    images: [ogCard("Fort Lauderdale moving costs 2026")],
  },
  twitter: {
    card: 'summary_large_image',
    title: `How Much Do Movers Cost in Fort Lauderdale? From $${minInvoice(2)} (2026)`,
    description: page.metaDescription,
    images: [TWITTER_CARD_URL],
  },
};

export default function MovingCostFortLauderdalePage() {
  return <CostPage page={page} />;
}

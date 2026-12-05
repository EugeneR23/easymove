import type { Metadata } from 'next';
import CostPage from '@/components/city/CostPage';
import { getCostPage } from '@/lib/data/costPages';
import { alternatesFor } from '@/lib/seo/routes';
import { TWITTER_CARD_URL, ogCard } from '@/lib/seo/og';
import { minInvoice } from '@/lib/pricing';

const page = getCostPage('moving-cost-miami-beach')!;
const siteUrl = 'https://www.easy-move-florida.com';

export const metadata: Metadata = {
  title: { absolute: `How Much Do Movers Cost in Miami Beach? From $${minInvoice(2)} (2026) | Easy Move Florida` },
  description: page.metaDescription,
  alternates: alternatesFor('moving-cost-miami-beach', 'en'),
  openGraph: {
    type: 'article',
    locale: 'en_US',
    siteName: 'Easy Move Florida',
    title: `How Much Do Movers Cost in Miami Beach? From $${minInvoice(2)} (2026)`,
    description: page.metaDescription,
    url: `${siteUrl}/moving-cost-miami-beach`,
    images: [ogCard("Miami Beach moving costs 2026")],
  },
  twitter: {
    card: 'summary_large_image',
    title: `How Much Do Movers Cost in Miami Beach? From $${minInvoice(2)} (2026)`,
    description: page.metaDescription,
    images: [TWITTER_CARD_URL],
  },
};

export default function MovingCostMiamiBeachPage() {
  return <CostPage page={page} />;
}

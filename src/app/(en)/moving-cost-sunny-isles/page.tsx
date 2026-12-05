import type { Metadata } from 'next';
import CostPage from '@/components/city/CostPage';
import { getCostPage } from '@/lib/data/costPages';
import { alternatesFor } from '@/lib/seo/routes';
import { TWITTER_CARD_URL, ogCard } from '@/lib/seo/og';
import { minInvoice } from '@/lib/pricing';

const page = getCostPage('moving-cost-sunny-isles')!;
const siteUrl = 'https://www.easy-move-florida.com';

export const metadata: Metadata = {
  title: { absolute: `How Much Do Movers Cost in Sunny Isles Beach? From $${minInvoice(2)} (2026) | Easy Move Florida` },
  description: page.metaDescription,
  alternates: alternatesFor('moving-cost-sunny-isles', 'en'),
  openGraph: {
    type: 'article',
    locale: 'en_US',
    siteName: 'Easy Move Florida',
    title: `How Much Do Movers Cost in Sunny Isles Beach? From $${minInvoice(2)} (2026)`,
    description: page.metaDescription,
    url: `${siteUrl}/moving-cost-sunny-isles`,
    images: [ogCard("Sunny Isles Beach moving costs 2026")],
  },
  twitter: {
    card: 'summary_large_image',
    title: `How Much Do Movers Cost in Sunny Isles Beach? From $${minInvoice(2)} (2026)`,
    description: page.metaDescription,
    images: [TWITTER_CARD_URL],
  },
};

export default function MovingCostSunnyIslesPage() {
  return <CostPage page={page} />;
}

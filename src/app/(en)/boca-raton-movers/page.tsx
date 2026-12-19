import type { Metadata } from 'next';
import CityMoversPage from '@/components/city/CityMoversPage';
import { getCityData } from '@/lib/data/cities';
import { alternatesFor } from '@/lib/seo/routes';
import { ogImage } from '@/lib/seo/og';

const city = getCityData('boca-raton-movers')!;

export const metadata: Metadata = {
  title: { absolute: city.metaTitle },
  description: city.metaDescription,
  alternates: alternatesFor('boca-raton-movers', 'en'),
  openGraph: {
    type: 'website',
    siteName: 'Easy Move Florida',
    title: city.metaTitle,
    description: city.metaDescription,
    url: 'https://www.easy-move-florida.com/boca-raton-movers',
    images: [
      ogImage('https://www.easy-move-florida.com/images/Real/Boca-Raton-hd.jpg', 'Easy Move Florida — movers in Boca Raton, FL'),
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: city.metaTitle,
    description: city.metaDescription,
    images: ['https://www.easy-move-florida.com/images/Real/Boca-Raton-hd.jpg'],
  },
};

export default function BocaRatonMoversPage() {
  return <CityMoversPage city={city} />;
}

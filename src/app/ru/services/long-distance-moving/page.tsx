import ServicePageRu, { serviceRuMetadata } from '@/components/service/ServicePageRu';
import { getServiceRu } from '@/lib/data/servicesRu';
import { alternatesFor } from '@/lib/seo/routes';

const service = getServiceRu('services/long-distance-moving');

export const metadata = { ...serviceRuMetadata(service), alternates: alternatesFor('services/long-distance-moving', 'ru') };

export default function LongDistanceMovingPageRu() {
  return <ServicePageRu service={service} />;
}

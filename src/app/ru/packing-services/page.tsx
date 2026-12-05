import ServicePageRu, { serviceRuMetadata } from '@/components/service/ServicePageRu';
import { getServiceRu } from '@/lib/data/servicesRu';
import { alternatesFor } from '@/lib/seo/routes';

const service = getServiceRu('packing-services');

export const metadata = { ...serviceRuMetadata(service), alternates: alternatesFor('packing-services', 'ru') };

export default function PackingServicesPageRu() {
  return <ServicePageRu service={service} />;
}

import ServicePageRu, { serviceRuMetadata } from '@/components/service/ServicePageRu';
import { getServiceRu } from '@/lib/data/servicesRu';
import { alternatesFor } from '@/lib/seo/routes';

const service = getServiceRu('services/storage-solutions');

export const metadata = { ...serviceRuMetadata(service), alternates: alternatesFor('services/storage-solutions', 'ru') };

export default function StorageSolutionsPageRu() {
  return <ServicePageRu service={service} />;
}

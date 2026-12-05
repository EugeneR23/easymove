import ServicePageRu, { serviceRuMetadata } from '@/components/service/ServicePageRu';
import { getServiceRu } from '@/lib/data/servicesRu';
import { alternatesFor } from '@/lib/seo/routes';

const service = getServiceRu('coi-miami-condo-movers');

export const metadata = { ...serviceRuMetadata(service), alternates: alternatesFor('coi-miami-condo-movers', 'ru') };

export default function CoiCondoMoversPageRu() {
  return <ServicePageRu service={service} />;
}

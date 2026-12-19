import { aiFaq, jsonResponse } from '@/lib/seo/aiDiscovery';

/** /ai/faq.json — prerendered at build time from the site's own data. */
export const dynamic = 'force-static';
// The first answer names the holiday special while it lasts.
export const revalidate = 3600;

export function GET() {
  return jsonResponse(aiFaq());
}

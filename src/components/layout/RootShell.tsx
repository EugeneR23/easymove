import type { Metadata } from 'next';
import Script from 'next/script';
import localFont from 'next/font/local';
import { Analytics } from '@vercel/analytics/react';
import DeferredTagManager from '@/components/analytics/DeferredTagManager';
import ContactClickTracker from '@/components/analytics/ContactClickTracker';
import CallbackLauncher from '@/components/forms/CallbackLauncher';
import { GOOGLE_BUSINESS, REVIEW_TOTALS, THUMBTACK, licenceIdentifiers } from '@/lib/data/credentials';
import { hoursSchema } from '@/lib/data/hours';
import { SITE_URL, ENTITY_ID } from '@/lib/site';
import { PHONE, EMAIL, OWNER, postalAddressSchema } from '@/lib/data/contact';
import { CITIES } from '@/lib/data/cities';
import { offerDescription } from '@/lib/pricingCopy';
import { holidayActive } from '@/lib/pricing';
import { HolidayProvider } from '@/components/home/HolidayGate';
import { alternatesFor } from '@/lib/seo/routes';
import { TWITTER_CARD_URL, ogCard } from '@/lib/seo/og';

// SEO/CWV: trimmed font weights to reduce preloaded woff2 files (was 13 across latin+cyrillic).
// Headings use 400/600/700, body uses 400/500/700. Italics + extra weights dropped.
// Fonts live in the repo (src/fonts, SIL OFL; licences alongside). Until
// 2026-10-11 next/font/google fetched them from Google on every build, and on
// 2026-10-01 a bad response from Google failed a production deploy (Q16).
// One variable woff2 per family, latin + cyrillic, weights 400-700, built from
// google/fonts with fontTools (Inter pinned at opsz 14). That replaces up to
// 13 preloaded subset files with 2.
const playfair = localFont({
  src: '../../fonts/PlayfairDisplay-latin-cyrillic.woff2',
  weight: '400 700',
  style: 'normal',
  variable: '--font-playfair',
  display: 'swap',
  adjustFontFallback: 'Times New Roman',
});

const inter = localFont({
  src: '../../fonts/Inter-latin-cyrillic.woff2',
  weight: '400 700',
  style: 'normal',
  variable: '--font-inter',
  display: 'swap',
  adjustFontFallback: 'Arial',
});

const siteUrl = SITE_URL;

// The company's own profiles, stated once. The Organization and MovingCompany
// nodes share an @id and both list them; two hand-kept copies would drift.
// The Google Business Profile left this list on 2026-12-03: it was removed on
// 2026-10-14, and pointing the entity at a profile that no longer exists only
// weakens it. Put it back when the profile is restored.
const SAME_AS = [
  THUMBTACK.url,
  // Nextdoor business page: carries our phone, site and address (checked
  // 2026-10-02). Yelp stays out until its listing stops calling us
  // "Easy Move Elite" in Sunny Isles Beach.
  'https://nextdoor.com/pages/easy-move-florida/',
];

export const BASE_METADATA: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'South Florida Movers — Easy Move Florida | Hollywood, FL',
    template: '%s | Easy Move Florida',
  },
  description:
    'Owner-led local movers across South Florida — Hollywood, Aventura, Miami, Fort Lauderdale. From $129/hr, 3-hour minimum. COI in 24h. Russian + English.',
  keywords: [
    'movers Hollywood FL',
    'moving company South Florida',
    'Aventura movers',
    'Sunny Isles movers',
    'Hallandale movers',
    'Fort Lauderdale movers',
    'Miami movers',
    'Boca Raton movers',
    'Russian movers Miami',
    'small handyman South Florida',
    'TV mounting Hollywood FL',
    'apartment movers South Florida',
    'COI movers Miami',
    'hourly movers Florida',
  ],
  authors: [{ name: 'Easy Move Florida' }],
  creator: 'Easy Move Florida',
  publisher: 'Easy Move Florida',
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    alternateLocale: ['ru_RU', 'uk_UA'],
    siteName: 'Easy Move Florida',
    url: siteUrl,
    title: 'South Florida Movers — Easy Move Florida | Hollywood, FL',
    description:
      'Owner-led local movers across South Florida. Transparent hourly pricing from $129/hr, 3-hour minimum. WhatsApp-friendly, Russian + English.',
    images: [
      ogCard('Easy Move Florida — local moving crew in South Florida'),
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'South Florida Movers — Easy Move Florida',
    description:
      'Hollywood-based movers serving all of South Florida. Honest hourly pricing, COI on request, Russian + English.',
    images: [TWITTER_CARD_URL],
  },
  alternates: alternatesFor('', 'en'),
  // Search Console / Webmaster Tools verification (RU + EN + Bing).
  // Fill in via env vars or paste verification codes when ready.
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
    yandex: process.env.NEXT_PUBLIC_YANDEX_VERIFICATION,
    other: {
      ...(process.env.NEXT_PUBLIC_BING_VERIFICATION
        ? { 'msvalidate.01': process.env.NEXT_PUBLIC_BING_VERIFICATION }
        : {}),
    },
  },
};

/** Wikipedia pages for the served cities that had one in the schema already. */
const CITY_WIKI: Record<string, string> = {
  'Miami': 'https://en.wikipedia.org/wiki/Miami',
  'Miami Beach': 'https://en.wikipedia.org/wiki/Miami_Beach,_Florida',
  'North Miami': 'https://en.wikipedia.org/wiki/North_Miami,_Florida',
  'Doral': 'https://en.wikipedia.org/wiki/Doral,_Florida',
  'Hallandale Beach': 'https://en.wikipedia.org/wiki/Hallandale_Beach,_Florida',
  'Dania Beach': 'https://en.wikipedia.org/wiki/Dania_Beach,_Florida',
  'Fort Lauderdale': 'https://en.wikipedia.org/wiki/Fort_Lauderdale,_Florida',
  'Boca Raton': 'https://en.wikipedia.org/wiki/Boca_Raton,_Florida',
};

// Built on each render, not once per process: the price text names the holiday
// special only while it can still be booked.
const localBusinessSchema = (holidayOn: boolean) => ({
  '@context': 'https://schema.org',
  '@type': ['MovingCompany', 'LocalBusiness'],
  // Same @id as organizationSchema on purpose: MovingCompany is a subclass of
  // Organization, so consumers merge both nodes into one entity instead of
  // reading two businesses at one address. This node carries the rating —
  // no other page may emit a second AggregateRating.
  '@id': `${siteUrl}/#organization`,
  name: 'Easy Move Florida',
  url: siteUrl,
  image: `${siteUrl}/images/Hero-hd2.jpg`,
  description:
    'Local moving and small handyman service across South Florida — Hollywood, Aventura, Sunny Isles, Hallandale, Fort Lauderdale, Boca Raton, Miami. Owner-led, transparent hourly pricing, certificate of insurance for condo buildings.',
  telephone: PHONE.e164,
  email: EMAIL,
  address: postalAddressSchema(),
  // Generated from the city pages. The hand-typed list it replaced named two
  // cities with no page (Pompano Beach, Palm Beach) and missed three that have
  // one (Miramar, Pembroke Park, Lauderdale Lakes): the same fact in two places.
  areaServed: CITIES.map((c) => ({
    '@type': 'City',
    name: c.name,
    ...(CITY_WIKI[c.name] ? { sameAs: CITY_WIKI[c.name] } : {}),
  })),
  openingHoursSpecification: hoursSchema(),
  contactPoint: [
    {
      '@type': 'ContactPoint',
      telephone: PHONE.e164,
      contactType: 'customer service',
      areaServed: 'US',
      availableLanguage: ['English', 'Russian'],
    },
  ],
  serviceType: [
    'Local Residential Moving',
    'Apartment Moving',
    'House Moving',
    'Office Moving (Small)',
    'Packing Services',
    'Furniture Disassembly and Reassembly',
    'Heavy Item Handling',
    'Small Handyman Services',
  ],
  priceRange: '$$',
  // foundingDate confirmed by the owner 2026-10-01. No streetAddress since
  // 2026-11-09: see ADDRESS in lib/data/contact.ts.
  foundingDate: '2021',
  founder: { '@id': `${siteUrl}/#founder` },
  sameAs: SAME_AS,
  // The Google rating and count live in credentials.ts (GOOGLE_BUSINESS), checked
  // against the live profile (place_id ChIJJcPs4dykvagR_uQxPaSlY_8). Keep them in
  // step with the profile — a stale rating in schema is worse than none.
  //
  // The figure below is the blend across both platforms, not Google alone. Google
  // wants an aggregate rating to be visible on the page carrying the markup, and
  // the only rating a visitor sees on most pages is the footer's. Until
  // 2026-09-18 those disagreed: schema said 5.0 from 6 (Google), the footer said
  // 4.7 from 33 (Thumbtack), on the same rendered page. Both now read
  // REVIEW_TOTALS, and /reviews breaks the blend back out by source.
  ...(REVIEW_TOTALS.blendedRating
    ? {
        aggregateRating: {
          '@type': 'AggregateRating',
          ratingValue: REVIEW_TOTALS.blendedRating,
          reviewCount: REVIEW_TOTALS.totalCount,
          bestRating: '5',
          worstRating: '1',
        },
      }
    : {}),
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'Moving and Handyman Services',
    itemListElement: [
      {
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          name: 'Local Residential Moving',
          description: offerDescription(holidayOn),
          areaServed: 'South Florida',
        },
      },
      {
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          name: 'Building / HOA / COI coordination',
          description: 'Certificate of Insurance within 24 hours, elevator reservations, freight elevator scheduling. Parking for the truck is arranged by the customer.',
          areaServed: ['Hollywood', 'Aventura', 'Sunny Isles Beach', 'Hallandale', 'Fort Lauderdale', 'Miami'],
        },
      },
      {
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          name: 'Packing Services',
          description: 'Full or partial packing, materials supplied, boxes labeled by room.',
          areaServed: 'South Florida',
        },
      },
      {
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          name: 'Small Handyman Services',
          description: 'TV mounting, picture hanging, IKEA furniture assembly, curtain rods, shelving, small fixes. Bundle with a move and the handyman portion is discounted. Not licensed plumbing or electrical.',
          areaServed: 'South Florida',
        },
      },
    ],
  },
  // English and Russian, as on the contactPoint and the Organization node
  // (owner, 2026-10-01). Ukrainian is the language of the /ua pages, not a
  // promise that a client is served in it.
  knowsLanguage: ['en', 'ru'],
  // Florida mover registration, once the owner supplies it (credentials.ts).
  ...(licenceIdentifiers().length ? { identifier: licenceIdentifiers() } : {}),
  slogan: 'Local moving and small handyman in South Florida',
});

// Separate Organization node — helps brand entity reconciliation in Google
// Knowledge Graph and AI-search citations (where the bot treats Organization
// as the canonical brand surface independent of LocalBusiness location data).
const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  // Google's AI Overview (owner's check, 2026-10-04) merged us with Easy
  // Florida Moving LLC of Hallandale Beach: their 258 reviews and their second
  // phone number printed under our name. Same statement as llms.txt.
  disambiguatingDescription:
    'Easy Move Florida (Hollywood, FL; +1 786-305-1844) is a different company from Easy Florida Moving LLC (easyfloridamoving.com, Hallandale Beach).',
  '@id': `${siteUrl}/#organization`,
  name: 'Easy Move Florida',
  // "EasyMove Elite" removed: it named an entity that does not exist in the
  // Florida Division of Corporations register, and asserting it as an alternate
  // name works against resolving this business to the right entity.
  // No alternateName. "Easy Move FL" stood here while the directory packages
  // in docs/ told the owner never to use that spelling.
  url: siteUrl,
  description:
    'Owner-led moving company serving South Florida — Hollywood, Aventura, Sunny Isles, Hallandale, Fort Lauderdale, Boca Raton, Miami. English + Russian.',
  foundingDate: '2021',
  founder: { '@id': `${siteUrl}/#founder` },
  contactPoint: [
    {
      '@type': 'ContactPoint',
      telephone: PHONE.e164,
      contactType: 'customer service',
      areaServed: 'US',
      availableLanguage: ['English', 'Russian'],
    },
  ],
  sameAs: SAME_AS,
  // The Sacramento branch, declared as a sub-organization and deliberately NOT
  // in sameAs above. sameAs says "these URLs are the same entity", which would
  // invite Google to merge the two businesses and with them their ratings —
  // this one has REVIEW_TOTALS.count reviews, Sacramento has none and is not open yet.
  // subOrganization says what is actually true: same owner, separate company.
  // That site publishes parentOrganization back at this @id, verified 2026-10-01.
  subOrganization: { '@id': 'https://www.easy-move-sacramento.com/#organization' },
};

// Person entity for the founder — one node the whole graph references, so AI
// assistants and Google resolve "Evgenii Romanov" to this business.
const founderSchema = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  '@id': `${siteUrl}/#founder`,
  name: OWNER.name,
  alternateName: [...OWNER.alternateNames],
  jobTitle: OWNER.jobTitle,
  description:
    'Owner of Easy Move Florida. Answers the phone and writes every estimate himself, in English and Russian; reachable directly on WhatsApp at +1 786-305-1844.',
  knowsLanguage: ['en', 'ru'],
  worksFor: { '@id': `${siteUrl}/#organization` },
  url: `${siteUrl}/about`,
  image: `${siteUrl}/images/founder.jpg`,
  telephone: PHONE.e164,
  email: EMAIL,
  // The owner's own profile; it lists this site and the phone. On the founder
  // node only, never on the company (owner, 2026-10-02).
  sameAs: ['https://www.linkedin.com/in/eugene-romanov-orium'],
};

// WebSite schema — provides a stable @id all child entities reference.
// No SearchAction: the site has no search endpoint, so claiming one would be
// a false capability signal.
const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${siteUrl}/#website`,
  url: siteUrl,
  name: 'Easy Move Florida',
  inLanguage: ['en-US', 'ru-RU', 'uk-UA'],
  publisher: { '@id': `${siteUrl}/#organization` },
};

/**
 * The document shell shared by the three root layouts: (en), ru and ua.
 *
 * Each language is its own root layout so that <html lang> is right in the
 * static HTML. With one root layout the Russian and Ukrainian pages shipped
 * <html lang="en"> and marked their language on an inner <div>; geo_audit
 * (2026-10-01) read /ru as English, and so do crawlers that only look at
 * the html element. Reading the path in one root layout would need
 * headers(), which makes every route dynamic.
 */
export default function RootShell({
  lang,
  children,
}: {
  lang: 'en' | 'ru' | 'uk';
  children: React.ReactNode;
}) {
  const holidayOn = holidayActive();
  return (
    <html lang={lang} className={`${playfair.variable} ${inter.variable}`}>
      <head>
        {/* In the head itself rather than metadata.alternates.types: a page's own
            `alternates` replaces the layout's wholesale, so the feed link would
            vanish from every page that sets a canonical, which is all of them. */}
        <link rel="alternate" type="application/rss+xml" title="Easy Move Florida — Moving guides" href="/feed.xml" />
        {/* No hreflang here: these tags used to be hardcoded to the homepage and
            were emitted on every route, so each inner page declared the homepage
            as its own alternate. Per-page alternates now come from each route's
            metadata.alternates.languages. */}
        {/* No hero preload here either: it fetched the raw 2.4 MB Hero.png on
            every page, including pages that never render it. The hero <img> uses
            next/image, which emits its own AVIF imageSrcSet preload with
            fetchPriority="high". */}
        {/* Tawk.to удалён 2026-09-11: скрипт эмбеда блокировался CORS-ом на
            каждой загрузке (проверено в реальном браузере, 8/8 страниц), пузырь
            чата не рендерился ни разу — виджет был мёртв и только сыпал ошибки
            в консоль. Починить в кабинете tawk.to (домен/виджет) и вернуть той
            же строкой: embed.tawk.to/69c159ee7eea2e1c39d68478/1jkdkeimn */}
        {/* Google Tag Manager загружается по первому действию посетителя —
            см. DeferredTagManager. Контейнер весит 443 КБ и был самым тяжёлым
            скриптом на сайте; на статичных страницах он один давал больше
            исполнения, чем весь остальной код. Владелец эту аналитику не
            использует, а заявки идут серверно через /api/leads. */}
        {/* Microsoft Clarity — session recordings & heatmaps */}
        {process.env.NEXT_PUBLIC_CLARITY_ID && (
          <Script
            id="microsoft-clarity"
            strategy="lazyOnload"
            dangerouslySetInnerHTML={{
              __html: `(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${process.env.NEXT_PUBLIC_CLARITY_ID}");`,
            }}
          />
        )}
      </head>
      <body className="font-body antialiased">
        {/* Google Tag Manager (noscript) */}
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-NXM8CTS5"
            height="0"
            width="0"
            style={{ display: 'none', visibility: 'hidden' }}
          />
        </noscript>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema(holidayOn)) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(founderSchema) }}
        />
        <HolidayProvider renderedOn={holidayOn}>{children}</HolidayProvider>
        <Analytics />
        <ContactClickTracker />
        <CallbackLauncher />
        <DeferredTagManager />
      </body>
    </html>
  );
}

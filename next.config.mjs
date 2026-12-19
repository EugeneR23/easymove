/** @type {import('next').NextConfig} */
const nextConfig = {
  compress: true,
  poweredByHeader: false,
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      { protocol: 'https', hostname: 'images.unsplash.com' },
    ],
  },

  // Canonical host: www.easy-move-florida.com. Bare apex 301 → www so Google
  // doesn't see two hosts. Trailing slashes get normalized off.
  async redirects() {
    return [
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'easy-move-florida.com' }],
        destination: 'https://www.easy-move-florida.com/:path*',
        permanent: true,
      },

      // Photos enlarged on 2026-12-18. /images is cached as immutable for a year, so
      // a better file needs a new name; the old addresses are in image search.
      { source: '/images/Real/1.png', destination: '/images/Real/1-hd.jpg', permanent: true },
      { source: '/images/Real/10.png', destination: '/images/Real/10-hd.jpg', permanent: true },
      { source: '/images/Real/2.png', destination: '/images/Real/2-hd.jpg', permanent: true },
      { source: '/images/Real/3.png', destination: '/images/Real/3-hd.jpg', permanent: true },
      { source: '/images/Real/4.png', destination: '/images/Real/4-hd.jpg', permanent: true },
      { source: '/images/Real/5.png', destination: '/images/Real/5-hd.jpg', permanent: true },
      { source: '/images/Real/6.png', destination: '/images/Real/6-hd.jpg', permanent: true },
      { source: '/images/Real/8.jpg', destination: '/images/Real/8-hd.jpg', permanent: true },
      { source: '/images/Real/9.jpg', destination: '/images/Real/9-hd.jpg', permanent: true },
      { source: '/images/Real/Boca-Raton.jpg', destination: '/images/Real/Boca-Raton-hd.jpg', permanent: true },
      { source: '/images/Real/Fort-Lauderdale.jpg', destination: '/images/Real/Fort-Lauderdale-hd.jpg', permanent: true },
      { source: '/images/Real/Miami.jpg', destination: '/images/Real/Miami-hd.jpg', permanent: true },
      { source: '/images/Hero.png', destination: '/images/Hero-hd2.jpg', permanent: true },
      { source: '/images/Hero-hd.jpg', destination: '/images/Hero-hd2.jpg', permanent: true },
      { source: '/images/Local%20distance.png', destination: '/images/local-move.jpg', permanent: true },
      { source: '/images/Long%20distance.png', destination: '/images/long-distance-truck.jpg', permanent: true },
      { source: '/images/Art%20wrap.png', destination: '/images/art-wrapping.jpg', permanent: true },
      { source: '/images/Office.png', destination: '/images/office-move.jpg', permanent: true },
      { source: '/images/Storage.png', destination: '/images/storage-unit.jpg', permanent: true },
      { source: '/images/projects/condo-move-miami-beach-to-davie/miami-beach-condo-moving-1.webp', destination: '/images/projects/condo-move-miami-beach-to-davie/miami-beach-condo-moving-1-hd.webp', permanent: true },
      { source: '/images/projects/studio-move-coral-springs-to-parkland/coral-springs-studio-moving-1.webp', destination: '/images/projects/studio-move-coral-springs-to-parkland/coral-springs-studio-moving-1-hd.webp', permanent: true },

      // Legacy Wix URLs from the previous site. Bing & Google indexed these
      // before migration; 301 → closest current equivalent so we keep any
      // link equity and stop serving 404s in SERPs.
      // International moving was never a service this company performed; the page
      // was indexed and cited before it came down on 2026-09-15.
      { source: '/services/international-moving', destination: '/services', permanent: true },
      // Route pages (Miami → New York, Orlando, Boston …) came down on 2026-08-31
      // with e3ad59a. Search Console still showed eleven of them in results a
      // month later, all answering 404. The long-distance page is where the
      // same question is answered now: Florida moves quoted per job,
      // interstate referred to a licensed carrier.
      { source: '/moving-miami-to-:dest',     destination: '/services/long-distance-moving', permanent: true },
      { source: '/moving-florida-to-:dest',   destination: '/services/long-distance-moving', permanent: true },
      { source: '/moving-hollywood-to-:dest', destination: '/services/long-distance-moving', permanent: true },
      { source: '/ru/moving-miami-to-:dest',  destination: '/ru/services',                   permanent: true },
      { source: '/services-1',     destination: '/services',         permanent: true },
      { source: '/plans-pricing',  destination: '/pricing',          permanent: true },
      { source: '/book-online',    destination: '/quote',            permanent: true },
      { source: '/privacy-terms',  destination: '/privacy',          permanent: true },
      { source: '/faq',            destination: '/#faq',             permanent: true },
      // Wix sometimes prefixed pages with /post or /blog-1. Catch-alls.
      { source: '/blog-1/:slug*',  destination: '/blog/:slug*',      permanent: true },
      { source: '/post/:slug*',    destination: '/blog/:slug*',      permanent: true },
      { source: '/copy-of-:slug*', destination: '/',                 permanent: true },
    ];
  },

  async headers() {
    const securityHeaders = [
      { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      {
        key: 'Permissions-Policy',
        value: 'camera=(), microphone=(), geolocation=(self), interest-cohort=()',
      },
      // CSP in report-only first, deliberately. The audit of 2026-09-11 found no
      // CSP at all, but an enforcing policy here would have to allow the inline
      // GTM bootstrap and everything GTM itself injects at runtime — which is
      // exactly the kind of policy that silently breaks analytics or, worse, the
      // quote form. Report-only surfaces what a real policy would block, using
      // live traffic, before anything is enforced. Turn it into
      // Content-Security-Policy once the violation reports come back clean.
      {
        key: 'Content-Security-Policy-Report-Only',
        value: [
          "default-src 'self'",
          "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://www.google-analytics.com https://www.clarity.ms https://embed.tawk.to",
          "style-src 'self' 'unsafe-inline'",
          "img-src 'self' data: blob: https:",
          "font-src 'self' data:",
          "connect-src 'self' https://www.google-analytics.com https://region1.google-analytics.com https://www.googletagmanager.com https://*.clarity.ms",
          "frame-src 'self' https://www.googletagmanager.com https://www.google.com",
          "frame-ancestors 'self'",
          "base-uri 'self'",
          "form-action 'self'",
          "object-src 'none'",
        ].join('; '),
      },
    ];

    return [
      {
        source: '/images/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
      // Long-cache static assets (Next image optimizer, fonts)
      {
        source: '/_next/static/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
      // robots.txt, sitemap.xml and the llms files — short cache, must revalidate
      {
        source: '/(robots.txt|sitemap.xml|llms.txt|llms-full.txt)',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=3600, must-revalidate' },
        ],
      },
      // Security headers apply to every route. Trust signals + clickjacking + MIME sniffing protection.
      // No CSP by default — Tawk.to / GTM / Vercel Analytics / Clarity inject inline scripts; a strict CSP
      // would block them. Add CSP separately when ready (use Report-Only first).
      {
        source: '/:path*',
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;

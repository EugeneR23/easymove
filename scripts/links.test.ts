/**
 * Orphan and locale-pair guard.
 *
 * Written after twenty-five new pages shipped reachable only from sitemap.xml.
 * A page with no internal link is crawled late, passes no internal authority,
 * and is invisible to a visitor already on the site — the same fault an earlier
 * audit found in the Russian pages and fixed by hand, which is exactly why it
 * needed a check rather than another round of remembering.
 *
 * Run: npx tsx scripts/links.test.ts
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { CITIES } from '../src/lib/data/cities';
import { CITIES_RU } from '../src/lib/data/citiesRu';
import { CITIES_UA } from '../src/lib/data/citiesUa';
import { COST_PAGES, COST_PAGES_RU, COST_PAGES_UA } from '../src/lib/data/costPages';
import { localeOfPath, localesOf, pathFor, ROUTE_KEYS, switchPath } from '../src/lib/seo/routes';
import { CONTENT_FLOOR, NEWER } from '../src/lib/seo/lastmod';
import { BLOG_POSTS } from '../src/lib/data/blog';
import { CASE_LINKS } from '../src/lib/data/caseLinks';

let failed = 0;
function check(name: string, cond: boolean, actual: unknown) {
  if (cond) {
    console.log(`  PASS  ${name}`);
  } else {
    failed++;
    console.log(`  FAIL  ${name} — got: ${JSON.stringify(actual)}`);
  }
}

/**
 * The page file behind a served route. English routes live in the (en) route
 * group, which has its own root layout so <html lang> is right per language;
 * /ru and /ua keep their URL segment as their folder.
 */
function appDir(route: string): string {
  if (route === '/ru' || route.startsWith('/ru/') || route === '/ua' || route.startsWith('/ua/')) {
    return `src/app${route}`;
  }
  return route === '/' ? 'src/app/(en)' : `src/app/(en)${route}`;
}
const pageFile = (route: string) => `${appDir(route)}/page.tsx`;

const SEP = String.fromCharCode(92); // backslash, for Windows paths
const posix = (f: string) => f.split(SEP).join('/');

function walk(dir: string, out: string[] = []): string[] {
  for (const e of readdirSync(dir)) {
    const f = join(dir, e);
    if (statSync(f).isDirectory()) walk(f, out);
    else if (/\.(ts|tsx)$/.test(f)) out.push(f);
  }
  return out;
}
const files = walk('src');

/** The page's own route folder and the sitemap do not count as inbound links. */
function isSelfOrSitemap(file: string, slug: string): boolean {
  const f = posix(file);
  return f.includes(`${appDir(`/${slug}`)}/`) || f.endsWith('src/app/sitemap.ts');
}

function inboundLinks(slug: string): string[] {
  const hits: string[] = [];
  for (const f of files) {
    if (isSelfOrSitemap(f, slug)) continue;
    const body = readFileSync(f, 'utf8');
    if (
      body.includes(`"/${slug}"`) ||
      body.includes(`'/${slug}'`) ||
      body.includes('`/' + slug + '`')
    ) {
      hits.push(posix(f));
    }
  }
  return hits;
}

/**
 * A slug reached through a data-driven map, e.g. COST_PAGES.map(c => `/${c.slug}`).
 * Counts only when a file both imports that array and builds an href from it.
 */
function dataDrivenLinkExists(importName: string): boolean {
  return files.some((f) => {
    if (posix(f).endsWith('src/app/sitemap.ts')) return false;
    const body = readFileSync(f, 'utf8');
    return body.includes(importName) && /href=\{`\/\$\{/.test(body);
  });
}

console.log('\n[1] No page family is orphaned');

const costLinked =
  COST_PAGES.some((c) => inboundLinks(c.slug).length > 0) || dataDrivenLinkExists('COST_PAGES');
check('cost pages have an inbound internal link', costLinked, costLinked);

// A link from inside /ua does not make /ua reachable — the visitor is already
// there. The inbound link has to come from outside the locale section.
const uaInbound = inboundLinks('ua').filter((f) => !f.includes('src/app/ua/'));
check('Ukrainian section is reachable from outside /ua', uaInbound.length > 0, uaInbound);

const rsInbound = inboundLinks('russian-speaking-movers-miami');
check('russian-speaking page has an inbound internal link', rsInbound.length > 0, rsInbound);

// The localised cost and route pages carry the same orphan risk the English
// ones did — they ship unreachable unless something points at them.
const costRuLinked =
  COST_PAGES_RU.some((c) => inboundLinks(c.slug).length > 0) || dataDrivenLinkExists('COST_PAGES_RU');
check('Russian cost pages have an inbound internal link', costRuLinked, costRuLinked);

const costUaLinked =
  COST_PAGES_UA.some((c) => inboundLinks(c.slug).length > 0) || dataDrivenLinkExists('COST_PAGES_UA');
check('Ukrainian cost pages have an inbound internal link', costUaLinked, costUaLinked);

console.log('\n[2] Localised pages agree with the shared data');
const ruCityLinks = COST_PAGES_RU.filter((c) => !c.citySlug.startsWith('ru/')).map((c) => c.slug);
check('RU cost pages link to RU city pages', ruCityLinks.length === 0, ruCityLinks);

const uaCityLinks = COST_PAGES_UA.filter((c) => !c.citySlug.startsWith('ua/')).map((c) => c.slug);
check('UA cost pages link to UA city pages', uaCityLinks.length === 0, uaCityLinks);

console.log('\n[3] The routes table matches the pages that exist');
const ruSlugs = Array.from(new Set(CITIES_RU.map((c) => c.slug.replace(/^ru[/]/, ''))));
const uaSlugs = Array.from(new Set(CITIES_UA.map((c) => c.slug.replace(/^ua[/]/, ''))));
const enSlugs = new Set(CITIES.map((c) => c.slug));

// Three-way reconciliation. On the tree before 2026-09-18 the first of these
// failed on five /ua/moving-cost-* routes the sitemap knew about and no page's
// metadata did, and the last failed on the nine /ru/*-movers pages that carried
// a canonical and no language cluster at all.
const ruMissing = ruSlugs.filter((sl) => !localesOf(sl).includes('ru'));
check('every RU city page is in the routes table', ruMissing.length === 0, ruMissing);

const uaMissing = uaSlugs.filter((sl) => !localesOf(sl).includes('uk'));
check('every UA city page is in the routes table', uaMissing.length === 0, uaMissing);

const ruCostMissing = COST_PAGES_RU
  .map((c) => c.slug.replace(/^ru[/]/, ''))
  .filter((sl) => !localesOf(sl).includes('ru'));
check('every RU cost page is in the routes table', ruCostMissing.length === 0, ruCostMissing);

const uaCostMissing = COST_PAGES_UA
  .map((c) => c.slug.replace(/^ua[/]/, ''))
  .filter((sl) => !localesOf(sl).includes('uk'));
check('every UA cost page is in the routes table', uaCostMissing.length === 0, uaCostMissing);

// The reverse: the table must not promise a page that is not on disk.
const promised = ROUTE_KEYS.flatMap((k) =>
  localesOf(k).map((loc) => ({ k, loc, path: pathFor(k, loc)! })),
);
const onDisk = (route: string) => {
  const rel = pageFile(route);
  try { statSync(rel); return true; } catch { /* may be a dynamic segment */ }
  const parent = route.slice(0, route.lastIndexOf('/'));
  if (!parent) return false;
  for (const dyn of ['[slug]', '[id]']) {
    try { statSync(`${appDir(parent)}/${dyn}/page.tsx`); return true; } catch { /* next */ }
  }
  return false;
};
const phantom = promised.filter((r) => !onDisk(r.path)).map((r) => `${r.path} (${r.loc})`);
check('every path the routes table promises exists on disk', phantom.length === 0, phantom);

// A page that declares a canonical and no cluster, while its twin points at it,
// is the exact defect this table replaced. Catch it in the source.
const brokenCluster: string[] = [];
for (const { k, loc, path: route } of promised) {
  if (localesOf(k).length < 2) continue;
  const rel = pageFile(route);
  let body = '';
  try { body = readFileSync(rel, 'utf8'); } catch { continue; }
  const hasMeta = /export const metadata/.test(body);
  if (!hasMeta) continue;                       // inherits from its layout
  if (!body.includes('alternatesFor(')) brokenCluster.push(`${route} (${loc})`);
}
check('every multi-locale page builds alternates from the table', brokenCluster.length === 0, brokenCluster);

const ruWithoutEn = ruSlugs.filter((sl) => !enSlugs.has(sl));
check('no RU city lacks its English page', ruWithoutEn.length === 0, ruWithoutEn);

const uaWithoutEn = uaSlugs.filter((sl) => !enSlugs.has(sl));
check('no UA city lacks its English page', uaWithoutEn.length === 0, uaWithoutEn);

console.log('\n[4] Cost pages reference real city pages');
const badCitySlug = COST_PAGES.filter((c) => !enSlugs.has(c.citySlug)).map((c) => c.slug);
check('every cost page citySlug resolves', badCitySlug.length === 0, badCitySlug);

console.log('\n[5] Localised pages pass their locale to the shared chrome');
{
  // Footer and CTABanner default to English so the English pages need no prop.
  // That default is also how /ru and /ua shipped an English "Ready to move?"
  // and English column headings under otherwise Russian and Ukrainian copy.
  const shared = ['Footer', 'CTABanner'];
  const missing: string[] = [];
  for (const f of files.map(posix)) {
    const m = /^src[/]app[/](ru|ua)[/]/.exec(f);
    if (!m) continue;
    const want = m[1];
    const body = readFileSync(f, 'utf8');
    for (const c of shared) {
      if (!body.includes(`<${c} `) && !body.includes(`<${c}/`) && !body.includes(`<${c}>`)) continue;
      const hasLocale = new RegExp(`<${c}[^>]*locale=["{']${want}`).test(body);
      if (!hasLocale) missing.push(`${f}: <${c}> without locale="${want}"`);
    }
  }
  check('every /ru and /ua page passes locale to Footer and CTABanner',
    missing.length === 0, missing);
}

console.log('\n[6] Language switch lands on the twin, never on a 404');
{
  // The switch used to compare bare slugs across languages, which cannot see
  // CUSTOM: /ru/russkie-gruzchiki-miami offered EN → /russkie-gruzchiki-miami,
  // a page that does not exist. Every page the table knows must switch to its
  // twin where one exists and to that language's homepage where none does.
  const LOCALES = ['en', 'ru', 'uk'] as const;
  const wrong: string[] = [];
  for (const { k, path: from } of promised) {
    for (const t of LOCALES) {
      const want = pathFor(k, t) ?? pathFor('', t);
      const got = switchPath(from, t);
      if (got !== want) wrong.push(`${from} → ${t}: ${got}, want ${want}`);
    }
  }
  check('switchPath resolves every route to its twin or the home page', wrong.length === 0, wrong);

  // /russian-speaking-movers-miami starts with "/ru". Detecting the locale by
  // prefix gave that English page Russian navigation and no RU link at all.
  const misread = promised
    .filter(({ loc, path: p }) => localeOfPath(p) !== loc)
    .map(({ loc, path: p }) => `${p}: ${localeOfPath(p)}, want ${loc}`);
  check('localeOfPath reads every route as its own locale', misread.length === 0, misread);

  const prefixSniff: string[] = [];
  for (const f of files) {
    const body = readFileSync(f, 'utf8');
    if (/startsWith\(\s*['"`][/](ru|ua)['"`]\s*\)/.test(body)) prefixSniff.push(posix(f));
  }
  check('no component detects the locale with startsWith("/ru") or ("/ua")',
    prefixSniff.length === 0, prefixSniff);
}

console.log('\n[7] Every /images/ path in the source exists with exactly that case');
{
  // Windows and macOS resolve /images/about.png to About.png; Vercel does not.
  // statSync cannot see the difference, so compare against the directory listing.
  const caseMismatch: string[] = [];
  const existsExact = (rel: string): boolean => {
    let dir = 'public';
    for (const part of rel.split('/').filter(Boolean)) {
      let entries: string[];
      try { entries = readdirSync(dir); } catch { return false; }
      if (!entries.includes(part)) return false;
      dir = join(dir, part);
    }
    return true;
  };
  for (const f of files) {
    const body = readFileSync(f, 'utf8');
    for (const m of body.matchAll(/["'`](\/images\/[^"'`$]+\.(?:png|jpe?g|webp|avif|svg))["'`]/g)) {
      if (!existsExact(decodeURIComponent(m[1]))) caseMismatch.push(`${posix(f)}: ${m[1]}`);
    }
  }
  check('no image path differs from the file on disk', caseMismatch.length === 0, caseMismatch);
}

console.log('\n[8] Page dates come from one table, and every page node states one');
{
  // The sitemap carried hand-typed dates that the 2026-09-18 pass never
  // touched, and no page said dateModified in its schema. Both now read
  // src/lib/seo/lastmod.ts; these checks keep a second source from growing back.
  const sitemapSrc = readFileSync('src/app/sitemap.ts', 'utf8');
  const literalDates = sitemapSrc.match(/new Date\(\s*['"`]\d{4}-\d{2}-\d{2}/g) ?? [];
  check('sitemap.ts types no dates of its own', literalDates.length === 0, literalDates);

  const undated: string[] = [];
  for (const f of files) {
    const body = readFileSync(f, 'utf8');
    if (/['"]@type['"]:\s*['"](FAQPage|WebPage)['"]/.test(body) && !body.includes('dateModified')) {
      undated.push(posix(f));
    }
  }
  check('every FAQPage/WebPage node states dateModified', undated.length === 0, undated);

  const sitemapPaths = new Set(promised.map((r) => r.path));
  const badNewer = Object.entries(NEWER)
    .filter(([p, d]) => !sitemapPaths.has(p) || d <= CONTENT_FLOOR)
    .map(([p, d]) => `${p}: ${d}`);
  check('every NEWER entry is a known page dated after the floor', badNewer.length === 0, badNewer);
}

console.log('\n[9] Share images state the size of the file, not a typed guess');
{
  // 83 metadata blocks said 1200x630 for photos that are 1024x1536 or 813x484.
  // ogImage() and ogCard() in src/lib/seo/og.ts read the real size instead.
  const typed: string[] = [];
  for (const f of files) {
    if (posix(f).endsWith('src/lib/seo/og.ts')) continue;
    const body = readFileSync(f, 'utf8');
    if (/url:[^,\n]+,\s*width:\s*\d+,\s*height:\s*\d+,\s*alt:/.test(body)) typed.push(posix(f));
  }
  check('no openGraph image types its own width and height', typed.length === 0, typed);
}

console.log('\n[10] Case links point at real posts and city pages, and label each post as it labels itself');
{
  // 2026-12-05: city pages now list the blog cases for their city, each tagged
  // "completed" or "estimate". A wrong tag would present a written estimate as
  // a move we did, so the tag is checked against the post's own disclaimer.
  const posts = new Map(BLOG_POSTS.map((p) => [p.slug, p]));
  const citySlugs = new Set(CITIES.map((c) => c.slug));
  const missingPost = CASE_LINKS.filter((c) => !posts.has(c.post)).map((c) => c.post);
  check('every case link names an existing blog post', missingPost.length === 0, missingPost);
  const missingCity = CASE_LINKS.flatMap((c) => [...c.cities, ...(c.similar ?? [])]).filter((s) => !citySlugs.has(s));
  check('every case link names an existing city page', missingCity.length === 0, missingCity);
  const disclaims = (slug: string) => {
    const text = JSON.stringify(posts.get(slug)?.body ?? []);
    return /not a (completed|finished) job|It is not a completed job/i.test(text);
  };
  const wrongTag = CASE_LINKS
    .filter((c) => (c.kind === 'completed' && disclaims(c.post)) || (c.kind === 'estimate' && !disclaims(c.post)))
    .map((c) => `${c.post}: ${c.kind}`);
  check('case tags match each post\'s own "not a completed job" line', wrongTag.length === 0, wrongTag);
}

console.log(failed ? `\n${failed} FAILURE(S)` : '\nALL PASS');
process.exit(failed ? 1 : 0);

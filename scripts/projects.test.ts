/**
 * Guard for the completed-move pages (src/content/projects, /moving-projects).
 *
 * A case page is a claim that a job happened, on a date, at a price. Every rule
 * below protects that claim: a source document, a date that is not in the
 * future, cost lines that add up to the total, city pages and photos that
 * exist, and nothing on the page that identifies the customer's home.
 *
 * The validator runs twice. First on a planted case that breaks every rule,
 * and the run fails unless each rule catches it, so a rule that has never
 * fired cannot sit here as decoration. Then on the real files.
 *
 * Run: npx tsx scripts/projects.test.ts
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { getAllProjects, getPublishedProjects, type MovingProject } from '../src/lib/data/projects';
import { BLOG_POSTS } from '../src/lib/data/blog';

let failed = 0;
function check(name: string, cond: boolean, actual?: unknown) {
  if (cond) console.log(`  PASS  ${name}`);
  else { failed++; console.log(`  FAIL  ${name}${actual === undefined ? '' : ` — got: ${JSON.stringify(actual)}`}`); }
}

const DIR = 'src/content/projects';
const STATUSES = ['draft', 'published', 'archived'];
const today = new Date().toISOString().slice(0, 10);
const ymd = /^\d{4}-\d{2}-\d{2}$/;
/** The homepage hero; CLAUDE.md forbids it anywhere else. */
const HERO_PHOTO = '/images/Real/8-hd.jpg';

/** A street number and street word, a unit number, a phone or an email: things that find a home. */
const PRIVATE: [string, RegExp][] = [
  ['street address', /\b\d{2,6}\s+(?:[NSEW]{1,2}\s+)?(?:\d+(?:st|nd|rd|th)\s+|[A-Z][a-z]+\s+){1,3}(?:St|Street|Ave|Avenue|Rd|Road|Blvd|Boulevard|Ct|Court|Dr|Drive|Ln|Lane|Way|Pl|Place|Ter|Terrace|Hwy|Highway|Pkwy|Parkway|Cir|Circle)\b/],
  ['unit number', /\b(?:apt|apartment|unit|suite|ste)\.?\s*#?\s*\d+|#\s?\d{2,5}\b/i],
  ['phone number', /\(?\b\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}\b/],
  ['email address', /[\w.+-]+@[\w-]+\.[\w.]+/],
  ['ZIP code', /\bFL\s+\d{5}\b/],
];

function validate(p: MovingProject, fileSlug: string): string[] {
  const e: string[] = [];
  if (p.slug !== fileSlug) e.push(`slug "${p.slug}" is not the file name "${fileSlug}"`);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.slug ?? '')) e.push('slug is not lowercase-hyphenated');
  if (!STATUSES.includes(p.status)) e.push(`status "${p.status}"`);
  if (!p.title || p.title.length < 10) e.push('title missing or too short');
  if (!ymd.test(p.dateCompleted ?? '')) e.push('dateCompleted is not YYYY-MM-DD');
  else if (p.dateCompleted > today) e.push(`dateCompleted ${p.dateCompleted} is in the future`);
  if (!ymd.test(p.updatedAt ?? '') || p.updatedAt < p.dateCompleted) e.push('updatedAt missing or before the move');
  if (p.status === 'published' && !/\b(?:RCPT|INV)-\d{4}-\d+\b/.test(p.source ?? '')) e.push('published case without a receipt or invoice number in source');
  if (!p.origin?.city || !p.destination?.city) e.push('origin or destination city missing');
  for (const place of [p.origin, p.destination]) {
    if (place?.cityPage && !existsSync(join('src/app/(en)', place.cityPage, 'page.tsx'))) e.push(`city page ${place.cityPage} does not exist`);
  }
  if (!(p.crew >= 1 && p.crew <= 10)) e.push(`crew ${p.crew}`);
  if (!(p.hours > 0 && p.hours <= 24)) e.push(`hours ${p.hours}`);
  if (p.cost) {
    if (typeof p.cost.publishable !== 'boolean') e.push('cost.publishable must be true or false');
    const sum = Math.round(p.cost.lines.reduce((a, l) => a + l.amount, 0) * 100);
    if (sum !== Math.round(p.cost.total * 100)) e.push(`cost lines add up to ${sum / 100}, total says ${p.cost.total}`);
  }
  for (const ph of p.photos ?? []) {
    if (!existsSync(join('public', ph.src))) e.push(`photo ${ph.src} is not in public/`);
    if (!ph.alt || ph.alt.trim().length < 10) e.push(`photo ${ph.src} has no real alt text`);
    if (!(ph.width > 0 && ph.height > 0)) e.push(`photo ${ph.src} has no size`);
  }
  if (p.illustration) {
    const ph = p.illustration;
    // A stand-in photo must be one of the real job photos, never the hero, never generated art.
    if (!ph.src.startsWith('/images/Real/') || ph.src === HERO_PHOTO) e.push(`illustration ${ph.src} is not a real photo from /images/Real/ (hero excluded)`);
    if (!existsSync(join('public', ph.src))) e.push(`illustration ${ph.src} is not in public/`);
    if (!ph.alt || ph.alt.trim().length < 10) e.push(`illustration ${ph.src} has no real alt text`);
    if (!(ph.width > 0 && ph.height > 0)) e.push(`illustration ${ph.src} has no size`);
  }
  if (p.review && p.review.permission !== true) e.push('review without the customer\'s permission');
  if (p.relatedPost && !BLOG_POSTS.some((b) => b.slug === p.relatedPost!.slug)) e.push(`related post ${p.relatedPost.slug} does not exist`);
  const text = JSON.stringify(p);
  for (const [name, re] of PRIVATE) {
    const m = re.exec(text);
    if (m) e.push(`${name}: "${m[0]}"`);
  }
  return e;
}

console.log('\nprojects.test: the validator catches a planted bad case');
const planted = {
  slug: 'Bad Slug', status: 'live', title: 'x', dateCompleted: '2999-01-01', updatedAt: '2000-01-01',
  source: 'memory', origin: { city: 'Miami', cityPage: '/no-such-movers' }, destination: { city: '' },
  moveType: 'local', crew: 0, hours: 0, services: [],
  cost: { publishable: 'yes', total: 100, lines: [{ label: 'a', amount: 90 }] },
  logistics: 'From 5555 Collins Ave, apt 1203, call 786-555-0100 or a@b.com, Miami FL 33140',
  review: { text: 'great', author: 'A', permission: false },
  relatedPost: { slug: 'no-such-post', kind: 'writeup' },
  photos: [{ src: '/images/projects/none.webp', alt: '', width: 0, height: 0 }],
  illustration: { src: '/images/v2/scene-3-loading.jpg', alt: 'x', width: 0, height: 0 },
} as unknown as MovingProject;
const errs = validate({ ...planted, status: 'published' } as MovingProject, 'other-name');
for (const rule of [
  'is not the file name', 'lowercase-hyphenated', 'title missing', 'in the future', 'updatedAt',
  'without a receipt', 'city missing', 'does not exist', 'crew', 'hours', 'publishable', 'add up',
  'is not in public', 'alt text', 'has no size', 'permission', 'related post',
  'illustration /images/v2/scene-3-loading.jpg is not a real photo', 'illustration /images/v2/scene-3-loading.jpg has no real alt',
  'illustration /images/v2/scene-3-loading.jpg has no size',
  'street address', 'unit number', 'phone number', 'email address', 'ZIP code',
]) {
  check(`rule fires: ${rule}`, errs.some((x) => x.includes(rule)), errs);
}
check('rule fires: illustration is the hero photo', validate({ ...planted, illustration: { src: HERO_PHOTO, alt: 'Boxes on a driveway', width: 1, height: 1 } } as MovingProject, 'x').some((x) => x.includes('hero excluded')));
check('rule fires: illustration missing from disk', validate({ ...planted, illustration: { src: '/images/Real/none.png', alt: 'Boxes on a driveway', width: 1, height: 1 } } as MovingProject, 'x').some((x) => x.includes('illustration /images/Real/none.png is not in public')));
check('rule fires: bad status', validate(planted, 'Bad Slug').some((x) => x.startsWith('status')));

console.log('\nprojects.test: every case file');
const files = readdirSync(DIR).filter((f) => f.endsWith('.json')).map((f) => f.replace(/\.json$/, ''));
const index = readFileSync(join(DIR, 'index.ts'), 'utf8');
for (const f of files) check(`${f}.json is imported in index.ts`, index.includes(`'./${f}.json'`));
check('index.ts lists exactly the case files', getAllProjects().length === files.length, { files: files.length, loaded: getAllProjects().length });
for (const p of getAllProjects()) {
  const e = validate(p, p.slug);
  check(`${p.slug} (${p.status})`, e.length === 0, e);
}
const slugs = getAllProjects().map((p) => p.slug);
check('slugs are unique', new Set(slugs).size === slugs.length, slugs);

console.log('\nprojects.test: navigation');
const header = readFileSync('src/components/layout/Header.tsx', 'utf8');
check('the header links to /moving-projects only while a case is published',
  header.includes("'/moving-projects'") === getPublishedProjects().length > 0,
  { linked: header.includes("'/moving-projects'"), published: getPublishedProjects().length });

if (failed) {
  console.log(`\nprojects.test: ${failed} failed`);
  process.exit(1);
}
console.log('\nprojects.test: all passed');

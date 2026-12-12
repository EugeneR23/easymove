/**
 * Completed moves, one file each in src/content/projects/, published at
 * /moving-projects/<slug>.
 *
 * Owner, 2026-12-12: a section of real finished jobs. The rule that shapes
 * everything here: **every figure comes from a document**. Each case names its
 * `source` (a receipt or invoice number), and a field the document does not
 * state is left out rather than guessed. A section with no data is not drawn.
 *
 * The case files are the only place a case is written. The case page, the
 * index, the city and service blocks, the sitemap and llms.txt all read the
 * functions below, so a case added or archived here changes all of them.
 *
 * scripts/projects.test.ts checks the files on every build: a source, a date
 * that is not in the future, cost lines that add up to the total, city pages
 * that exist, photos that exist with an alt text, no street numbers.
 */
import { PROJECT_FILES } from '@/content/projects';
import type { HomeSize } from '@/types';

export type ProjectStatus = 'draft' | 'published' | 'archived';
export type ProjectMoveType = 'local' | 'long-distance' | 'office' | 'storage' | 'packing-only';
export type ProjectPropertyType = 'apartment' | 'condo' | 'house' | 'townhouse' | 'office' | 'storage-unit';
export type ProjectService =
  | 'furniture-protection' | 'disassembly' | 'packing' | 'tv-packing'
  | 'coi' | 'storage' | 'heavy-items' | 'piano';

export interface ProjectPlace {
  city: string;
  /** A city page of this site, '/miami-movers'. Only when one exists. */
  cityPage?: string;
}

export interface ProjectCostLine { label: string; amount: number }

export interface ProjectPhoto {
  /** Under public/: images/projects/<slug>/<name>.webp, with a leading slash. */
  src: string;
  alt: string;
  width: number;
  height: number;
  cover?: boolean;
}

export interface MovingProject {
  slug: string;
  status: ProjectStatus;
  title: string;
  /** YYYY-MM-DD, the day the move was done. */
  dateCompleted: string;
  /** YYYY-MM-DD, the day this page's text last changed. */
  updatedAt: string;
  /** The document every figure on the page comes from. */
  source: string;
  origin: ProjectPlace;
  destination: ProjectPlace;
  propertyType?: ProjectPropertyType;
  moveType: ProjectMoveType;
  homeSize?: HomeSize;
  crew: number;
  hours: number;
  truck?: boolean;
  stops?: number;
  access?: { stairs?: string; elevator?: string; coi?: boolean };
  services: ProjectService[];
  cost?: { publishable: boolean; total: number; lines: ProjectCostLine[] };
  logistics?: string;
  challenges?: string[];
  solutions?: string[];
  steps?: string[];
  result?: string;
  review?: { text: string; author: string; permission: boolean };
  /** A blog post about the same move: the full write-up, or the estimate before it. */
  relatedPost?: { slug: string; kind: 'writeup' | 'estimate' };
  photos: ProjectPhoto[];
  /**
   * A neutral photo from another of our jobs (packed boxes, a loaded truck),
   * shown only with ILLUSTRATION_NOTE beside it. Never in the gallery, the
   * schema or the share preview: those say "this is that move".
   */
  illustration?: ProjectPhoto;
}

const ALL: MovingProject[] = (PROJECT_FILES as MovingProject[]).slice();

const byDateDesc = (a: MovingProject, b: MovingProject) => b.dateCompleted.localeCompare(a.dateCompleted);

/** Every case in the folder, drafts included. Build checks only. */
export function getAllProjects(): MovingProject[] {
  return ALL.slice().sort(byDateDesc);
}

/** Published cases, newest first. The only list a visitor or a crawler ever sees. */
export function getPublishedProjects(): MovingProject[] {
  return ALL.filter((p) => p.status === 'published').sort(byDateDesc);
}

export function getPublishedProject(slug: string): MovingProject | null {
  return getPublishedProjects().find((p) => p.slug === slug) ?? null;
}

/**
 * A case page can show: a published case, or, under `next dev` only, a draft,
 * so the owner can preview it before publishing. A production build never
 * sees a draft, so no draft can reach a visitor or a crawler.
 */
const PREVIEW = process.env.NODE_ENV === 'development';
export function getPageProjects(): MovingProject[] {
  return PREVIEW ? ALL.filter((p) => p.status !== 'archived').sort(byDateDesc) : getPublishedProjects();
}
export function getPageProject(slug: string): MovingProject | null {
  return getPageProjects().find((p) => p.slug === slug) ?? null;
}

/** Published cases that start or end on a city page ('/miami-movers' or 'miami-movers'). */
export function projectsForCity(cityPage: string): MovingProject[] {
  const page = cityPage.startsWith('/') ? cityPage : `/${cityPage}`;
  return getPublishedProjects().filter((p) => p.origin.cityPage === page || p.destination.cityPage === page);
}

/** Which service pages a case belongs to. One table, read both ways. */
export function servicePagesFor(p: MovingProject): { href: string; label: string }[] {
  const out: { href: string; label: string }[] = [];
  if (p.moveType === 'local') out.push({ href: '/services/residential-moving', label: 'Local apartment and house moves' });
  if (p.moveType === 'long-distance') out.push({ href: '/services/long-distance-moving', label: 'Long-distance moves' });
  if (p.moveType === 'office' || p.propertyType === 'office') out.push({ href: '/services/office-commercial', label: 'Office moves' });
  if (p.moveType === 'storage' || p.services.includes('storage')) out.push({ href: '/services/storage-solutions', label: 'Storage' });
  if (p.services.includes('packing') || p.services.includes('tv-packing')) out.push({ href: '/packing-services', label: 'Packing services' });
  if (p.access?.coi || p.services.includes('coi')) out.push({ href: '/coi-miami-condo-movers', label: 'Condo moves with a COI' });
  if (p.services.includes('heavy-items') || p.services.includes('piano')) out.push({ href: '/services/specialty-items', label: 'Heavy and specialty items' });
  return out;
}

/** Published cases that belong on a service page ('/packing-services'). */
export function projectsForService(href: string): MovingProject[] {
  return getPublishedProjects().filter((p) => servicePagesFor(p).some((s) => s.href === href));
}

/** Other published cases, closest first: same city, then same move type, then newest. */
export function relatedProjects(p: MovingProject, n = 3): MovingProject[] {
  const cities = new Set([p.origin.city, p.destination.city]);
  const score = (o: MovingProject) =>
    (cities.has(o.origin.city) || cities.has(o.destination.city) ? 2 : 0) + (o.moveType === p.moveType ? 1 : 0);
  return getPublishedProjects()
    .filter((o) => o.slug !== p.slug)
    .sort((a, b) => score(b) - score(a) || byDateDesc(a, b))
    .slice(0, n);
}

// ── Wording, in one place ──────────────────────────────────────────────────

export const HOME_SIZE_TEXT: Record<HomeSize, string> = {
  studio: 'Studio',
  '1br': '1 bedroom',
  '2br': '2 bedrooms',
  '3br': '3 bedrooms',
  '4br+': '4+ bedrooms',
  office: 'Office',
};

export const MOVE_TYPE_TEXT: Record<ProjectMoveType, string> = {
  local: 'Local move',
  'long-distance': 'Long-distance move',
  office: 'Office move',
  storage: 'Storage move',
  'packing-only': 'Packing',
};

export const PROPERTY_TEXT: Record<ProjectPropertyType, string> = {
  apartment: 'Apartment',
  condo: 'Condo',
  house: 'House',
  townhouse: 'Townhouse',
  office: 'Office',
  'storage-unit': 'Storage unit',
};

export const SERVICE_TEXT: Record<ProjectService, string> = {
  'furniture-protection': 'Furniture wrapped and protected',
  disassembly: 'Bed or furniture taken apart and set back up',
  packing: 'Packing materials',
  'tv-packing': 'TV packing',
  coi: 'Certificate of insurance for the building',
  storage: 'Storage',
  'heavy-items': 'Heavy items',
  piano: 'Piano',
};

/** $565, $1,325.50: cents only when there are cents. The one money format of this section. */
export function money(n: number): string {
  const neg = n < 0;
  const abs = Math.abs(n);
  const s = Number.isInteger(abs)
    ? abs.toLocaleString('en-US')
    : abs.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `${neg ? '−' : ''}$${s}`;
}

export const hoursText = (h: number) => `${h} ${h === 1 ? 'hour' : 'hours'}`;

/** 'December 8, 2026'. Parsed as a calendar date, so no time zone can move it a day. */
export function dateText(ymd: string): string {
  const [y, m, d] = ymd.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
}

/** Can the price of this move be shown? Only with a cost the owner marked publishable. */
export const showsCost = (p: MovingProject): p is MovingProject & { cost: NonNullable<MovingProject['cost']> } =>
  !!p.cost && p.cost.publishable;

/** The opening answer: who, what, where, when, how long, how much. One sentence each. */
export function summaryText(p: MovingProject): string {
  const what = [p.homeSize ? HOME_SIZE_TEXT[p.homeSize].toLowerCase() : null, p.propertyType ? PROPERTY_TEXT[p.propertyType].toLowerCase() : null]
    .filter(Boolean).join(' ');
  const parts = [
    `On ${dateText(p.dateCompleted)}, Easy Move Florida moved ${what ? `a ${what}` : 'a home'} from ${p.origin.city} to ${p.destination.city}, Florida.`,
    `${p.crew} movers${p.truck ? ' and one truck' : ''} did the job in ${hoursText(p.hours)}${p.stops && p.stops > 1 ? `, with ${p.stops} pickups on the way` : ''}.`,
  ];
  if (showsCost(p)) parts.push(`The total for this move was ${money(p.cost.total)}.`);
  return parts.join(' ');
}

/** Meta description, under about 160 characters where the facts allow. */
export function metaDescription(p: MovingProject): string {
  const cost = showsCost(p) ? `, ${money(p.cost.total)} in total` : '';
  return `A real move by Easy Move Florida from ${p.origin.city} to ${p.destination.city}: ${p.crew} movers, ${hoursText(p.hours)}${cost}. What it needed, how it ran, what it cost.`;
}

/** Questions answered from this case's own fields, and only those its fields can answer. */
export function projectFaqs(p: MovingProject): { q: string; a: string }[] {
  const route = `from ${p.origin.city} to ${p.destination.city}`;
  const faqs: { q: string; a: string }[] = [];
  if (showsCost(p)) {
    faqs.push({
      q: `How much did this move ${route} cost?`,
      a: `${money(p.cost.total)} in total, on ${dateText(p.dateCompleted)}: ${p.cost.lines.map((l) => `${l.label} ${money(l.amount)}`).join('; ')}. That is the price of this one move. Current rates are in our calculator and on the pricing page.`,
    });
  }
  faqs.push({
    q: 'How long did the move take?',
    a: `${hoursText(p.hours)} on the clock, from the crew's arrival to the last item placed.`,
  });
  faqs.push({
    q: 'How many movers were needed?',
    a: `${p.crew} movers${p.truck ? ' and one truck' : ''}.`,
  });
  if (p.access?.coi) {
    faqs.push({
      q: 'Was a certificate of insurance required?',
      a: 'Yes. The building required a certificate of insurance, and we sent it to the building management before the move, at no charge.',
    });
  }
  if (p.services.length) {
    faqs.push({
      q: 'What was included in the price?',
      a: `${p.services.map((s) => SERVICE_TEXT[s]).join(', ')}${p.truck ? ', and the truck with fuel and tolls' : ''}.`,
    });
  }
  return faqs;
}

/** Links out of a case page: its city pages, its service pages, the calculator. */
export function projectLinks(p: MovingProject): { href: string; label: string }[] {
  const out: { href: string; label: string }[] = [];
  for (const place of [p.origin, p.destination]) {
    if (place.cityPage && !out.some((l) => l.href === place.cityPage)) out.push({ href: place.cityPage, label: `${place.city} movers` });
  }
  out.push(...servicePagesFor(p));
  out.push({ href: '/moving-cost', label: 'Moving cost examples by route' });
  out.push({ href: '/pricing', label: 'Current rates and the cost calculator' });
  return out;
}

/** /quote, preset to this move's size and crew so the wizard starts where the case did. */
export function quoteHref(p: MovingProject): string {
  const q = new URLSearchParams();
  q.set('type', p.moveType === 'long-distance' ? 'long-distance' : 'local');
  if (p.homeSize) q.set('size', p.homeSize);
  q.set('crew', String(p.crew));
  q.set('from', p.origin.city);
  q.set('to', p.destination.city);
  return `/quote?${q.toString()}`;
}

/** Printed with every illustration, on the card and on the case page. */
export const ILLUSTRATION_NOTE = 'Photo from another Easy Move Florida job, not from this move.';

export const coverPhoto = (p: MovingProject): ProjectPhoto | null =>
  p.photos.find((ph) => ph.cover) ?? p.photos[0] ?? null;

/**
 * What a card shows, computed on the server. The card and the filter grid are
 * client-side, and taking these plain fields keeps the case files out of the
 * browser bundle however many cases there are.
 */
export interface ProjectCardData {
  slug: string;
  title: string;
  date: string;
  dateText: string;
  from: string;
  to: string;
  moveType: string;
  size: string;
  sizeKey: string;
  crew: number;
  hoursText: string;
  cost: string | null;
  cover: ProjectPhoto | null;
  illustration: ProjectPhoto | null;
}

export function toCardData(p: MovingProject): ProjectCardData {
  return {
    slug: p.slug,
    title: p.title,
    date: p.dateCompleted,
    dateText: dateText(p.dateCompleted),
    from: p.origin.city,
    to: p.destination.city,
    moveType: MOVE_TYPE_TEXT[p.moveType],
    size: p.homeSize ? HOME_SIZE_TEXT[p.homeSize] : p.propertyType ? PROPERTY_TEXT[p.propertyType] : '',
    sizeKey: p.homeSize ?? '',
    crew: p.crew,
    hoursText: hoursText(p.hours),
    cost: showsCost(p) ? money(p.cost.total) : null,
    cover: coverPhoto(p),
    illustration: p.illustration ?? null,
  };
}

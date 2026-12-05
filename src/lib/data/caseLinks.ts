/**
 * Which blog posts belong to which city page, in one place.
 *
 * ChatGPT audit relayed by the owner, 2026-12-05: the city pages did not link
 * to the moves written up in the blog, and the posts did not link back to the
 * service they describe. Both directions read from this table, so a post added
 * here shows on its city page and the city page shows on the post.
 *
 * `kind` is printed next to every link. Only one post is a finished job with an
 * invoice; every other case is a written estimate and says so in its own text.
 * A page must never present an estimate as a move we did.
 *
 * `similar` marks a page where the post is shown as comparable work, not as a
 * move in that city (the Sunny Isles tower job on the Aventura page).
 */
export type CaseKind = 'completed' | 'estimate' | 'guide';

export interface CaseLink {
  /** Blog slug, /blog/<slug>. */
  post: string;
  kind: CaseKind;
  /** City page slugs (cities.ts) where the move happened, or the guide applies. */
  cities: string[];
  /** City page slugs where the post is comparable work in a nearby city. */
  similar?: string[];
}

export const CASE_LINKS: CaseLink[] = [
  { post: 'oceanside-plaza-miami-beach-to-davie-move', kind: 'completed', cities: ['miami-beach-movers'] },
  { post: 'melody-tower-to-five-park-miami-beach-move', kind: 'estimate', cities: ['miami-movers', 'miami-beach-movers'] },
  { post: 'brickell-key-888-to-520-building-to-building-move', kind: 'estimate', cities: ['brickell-movers'] },
  { post: 'sunny-isles-beach-52nd-floor-condo-to-storage-move', kind: 'estimate', cities: ['sunny-isles-movers'], similar: ['aventura-movers', 'bal-harbour-movers'] },
  { post: 'coral-springs-to-parkland-studio-move', kind: 'estimate', cities: ['coral-springs-movers'] },
  { post: 'boca-raton-to-boynton-beach-move-with-stairs', kind: 'estimate', cities: ['boca-raton-movers', 'boynton-beach-movers'] },
  { post: 'boca-raton-to-fort-lauderdale-two-bedroom-move', kind: 'estimate', cities: ['boca-raton-movers', 'fort-lauderdale-movers'] },
  { post: 'brickell-condo-move-checklist', kind: 'guide', cities: ['brickell-movers'] },
  { post: 'bentley-bay-miami-beach-coi-requirements', kind: 'guide', cities: ['miami-beach-movers'] },
  { post: 'venetian-isle-to-bentley-bay-one-certificate-two-buildings', kind: 'guide', cities: ['miami-beach-movers'] },
  { post: 'porsche-design-tower-sunny-isles-coi-developer', kind: 'guide', cities: ['sunny-isles-movers'] },
  { post: 'nu-river-landing-fort-lauderdale-coi-requirements', kind: 'guide', cities: ['fort-lauderdale-movers'] },
  { post: 'aventura-and-sunny-isles-certificates-that-name-more-than-the-association', kind: 'guide', cities: ['aventura-movers', 'sunny-isles-movers'] },
  { post: 'small-moves-still-need-a-coi-peloro-and-motion-at-dadeland', kind: 'estimate', cities: ['miami-beach-movers', 'brickell-movers'] },
  { post: 'miami-beach-condo-to-storage-unit-small-move-with-packing', kind: 'estimate', cities: ['miami-beach-movers'] },
  { post: 'in-home-furniture-moving-tv-remounting-no-truck-miami', kind: 'estimate', cities: ['miami-movers'] },
];

export const CASE_KIND_LABEL: Record<CaseKind, { en: string }> = {
  completed: { en: 'Completed move, real invoice' },
  estimate: { en: 'Written estimate, not a completed job' },
  guide: { en: 'Guide' },
};

/** Posts for a city page: moves there first, then comparable work nearby. */
export function casesForCity(citySlug: string): { link: CaseLink; similar: boolean }[] {
  const here = CASE_LINKS.filter((c) => c.cities.includes(citySlug)).map((link) => ({ link, similar: false }));
  const near = CASE_LINKS.filter((c) => c.similar?.includes(citySlug)).map((link) => ({ link, similar: true }));
  return [...here, ...near];
}

/** City pages a post points back to. */
export function citiesForPost(post: string): string[] {
  return CASE_LINKS.find((c) => c.post === post)?.cities ?? [];
}

/**
 * Trust credentials that require Evgenii's input.
 *
 * Everything on the site that would state a licence number, a Google rating or
 * an insurance limit reads from here. While a value is `null`, the site simply
 * does not make that claim — no placeholder text ever renders to a customer.
 * Fill a value in and the badge, the schema property and the llms.txt line all
 * appear automatically. One file, three values, no hunting through components.
 */

/**
 * Florida mover registration number issued by FDACS under Chapter 507.
 * Where to find it: your registration certificate, or search your business name
 * at https://www.fdacs.gov/Consumer-Resources/Business-Search — the number looks
 * like "IM1234".
 *
 * This is the single highest-value trust signal still missing. Competitors who
 * outrank us for "movers sunny isles beach" publish theirs (Biscayne Moving
 * shows IM 4191 and USDOT 5292075); we currently publish nothing, and the
 * audit had to strip ~15 "Licensed & Insured" badges because none of them
 * pointed at a checkable number.
 */
export const FDACS_NUMBER: string | null = null;

/** US DOT number, if you run interstate moves under your own authority. */
export const USDOT_NUMBER: string | null = null;

/**
 * Google Business Profile. Setting these re-enables the Google blocks on
 * /reviews and adds the profile to the entity graph's sameAs.
 * - profileUrl: the public "share" link from your GBP dashboard
 * - reviewUrl:  Dashboard → Ask for reviews → the https://g.page/r/.../review link
 * - rating / reviewCount: only fill these in with the live numbers, and update
 *   them when they move. A stale rating in schema is worse than none.
 */
export const GOOGLE_BUSINESS: {
  profileUrl: string | null;
  placeId: string | null;
  reviewUrl: string | null;
  rating: string | null;
  reviewCount: number | null;
} = {
  // Owner, 2026-12-18: show the Google rating, without a link, while the profile
  // is blocked. Put https://maps.app.goo.gl/o4bkrBqVUpgvKyF97 back when it opens.
  profileUrl: null,
  placeId: 'ChIJJcPs4dykvagR_uQxPaSlY_8',
  // Was the writereview link for this place ID. Owner, 2026-12-08: the Google
  // profile is gone, so that link opened nothing and a customer who wanted to
  // leave a review had nowhere to do it. Review requests and the /reviews
  // button now use THUMBTACK.reviewUrl. Put a working Google link back here
  // only once a profile exists again.
  reviewUrl: null,
  // Re-checked on the live profile 2026-10-02: 5.0 across 9 reviews.
  rating: '5.0',
  reviewCount: 9,
};

/**
 * Insurance. Only fill this in if the numbers should be public. Once set, the
 * site can say "general liability to $X, cargo to $Y with <carrier>" instead of
 * the vaguer "COI to your building within 24 hours" it says today.
 */
export const INSURANCE: {
  carrier: string | null;
  generalLiabilityLimit: string | null;
  cargoLimit: string | null;
} = {
  carrier: null,
  generalLiabilityLimit: null,
  cargoLimit: null,
};

/**
 * Verified review source we can already cite today. Re-checked on the live
 * profile 2026-09-05: 4.7 across 33 reviews (91% five-star, one 1-star),
 * Top Pro 2024, background checked. Every rating string on the site must come
 * from here — the hand-typed "5.0/32" copies went stale the day a one-star
 * review landed.
 */
export const THUMBTACK = {
  // The public profile. The /profile/services/<id>/reviews address used until
  // 2026-10-02 is the pro dashboard: a visitor who is not logged in is sent to
  // thumbtack.com/login. Rating and count re-checked here 2026-10-02.
  url: 'https://www.thumbtack.com/fl/hollywood/moving-companies/easy-move-moving-services-packing/service/474342774303219734',
  rating: '4.7',
  reviewCount: 33,
  topProYear: 2024,
  // Review link for customers who did not book through Thumbtack. Opened
  // 2026-12-08: a star-rating form titled "How would you rate your overall
  // experience with EASY MOVE. MOVING SERVICES & PACKING". The public profile
  // above has no write-a-review button for visitors, so it is not a substitute.
  reviewUrl: 'https://www.thumbtack.com/reviews/services/474342774303219734/write-customer-review',
} as const;

/**
 * Blended totals across the two platforms.
 *
 * /reviews used to print `${THUMBTACK.rating} from ${google + thumbtack} verified
 * reviews` — a Thumbtack-only average bolted onto a combined count, which is a
 * number no platform reports. The blend below is weighted by review count, so the
 * headline figure and the count it cites describe the same set of reviews.
 *
 * Returns null while either source is unset, and the page then cites Thumbtack alone.
 */
export const REVIEW_TOTALS: { totalCount: number; blendedRating: string | null } = (() => {
  const g = GOOGLE_BUSINESS;
  const tCount = THUMBTACK.reviewCount;
  const tRating = Number(THUMBTACK.rating);
  if (g.rating === null || g.reviewCount === null) {
    return { totalCount: tCount, blendedRating: THUMBTACK.rating };
  }
  const totalCount = g.reviewCount + tCount;
  const weighted = (Number(g.rating) * g.reviewCount + tRating * tCount) / totalCount;
  return { totalCount, blendedRating: weighted.toFixed(1) };
})();

/**
 * How each platform gates a review — stated per source, because they differ.
 *
 * The site used to say "Both platforms verify the customer hired us before they
 * accept a review". Thumbtack does tie a review to a booked job. Google does not:
 * it requires a genuine experience but does not confirm a customer relationship.
 * Asserting otherwise put a false claim about a third party in our own mouth.
 */
export const REVIEW_SOURCING_NOTE =
  'Thumbtack only accepts a review from a customer it can confirm booked us. Google does not verify the hire, ' +
  'but like Thumbtack it does not let a business filter or remove what gets published.';

/** True once there is a licence number worth showing. */
export const hasLicenceNumber = (): boolean => Boolean(FDACS_NUMBER || USDOT_NUMBER);

/** "Fla. IM No. IM1234 · USDOT 5292075", or null while neither is set. */
/**
 * schema.org identifiers for the registrations that are set, in the shape
 * competitors use (Surf Moving publishes IM4087 as an `identifier`). Empty
 * while the numbers are null, so nothing is claimed until the owner gives one.
 */
export function licenceIdentifiers(): { '@type': 'PropertyValue'; propertyID: string; value: string }[] {
  const ids: { '@type': 'PropertyValue'; propertyID: string; value: string }[] = [];
  if (FDACS_NUMBER) ids.push({ '@type': 'PropertyValue', propertyID: 'FDACS intrastate mover registration', value: FDACS_NUMBER });
  if (USDOT_NUMBER) ids.push({ '@type': 'PropertyValue', propertyID: 'USDOT', value: USDOT_NUMBER });
  return ids;
}

export function licenceLine(): string | null {
  const parts: string[] = [];
  // s. 507.03, Fla. Stat. (2025): a registered mover's advertisements must show
  // "Fla. Mover Reg. No." or "Fla. IM No." followed by the number. The site is
  // an advertisement, so this exact wording, not "FDACS IM1234".
  if (FDACS_NUMBER) parts.push(`Fla. IM No. ${FDACS_NUMBER}`);
  if (USDOT_NUMBER) parts.push(`USDOT ${USDOT_NUMBER}`);
  return parts.length ? parts.join(' · ') : null;
}

import type { MoveType, HomeSize, CrewSize, QuoteInventory, QuoteAddons, QuotePricing, QuoteMode } from '@/types';
import { stairsFee } from './data/policies';

// ─── Rate Tables ──────────────────────────────────────────────────────────────
// Updated 2026-08-24 per Evgenii's rate card. Two changes from 2026-07-30:
//   - The 4-mover rate is $219, not $229. This closes the open TODO that kept
//     $229 only because the wizard offered a 4-mover crew.
//   - The truck fee is NO LONGER a flat $129. It is charged per day at the same
//     figure as the crew's hourly rate — a bigger crew brings a bigger truck.
//     2 movers → $129, 3 → $179, 4 → $219.
// Unchanged: still a separate line item on every estimate, with fuel, tolls and
// mileage inside it; never scaled by distance and never folded into the hourly
// rate. No weekend or seasonal surcharge. Long carries cost TIME. Stairs, since
// 2026-12-04, are a fee by floor: see STAIRS in lib/data/policies.
export const HOURLY_RATE: Record<CrewSize, number>  = { 2: 129, 3: 179, 4: 219 };
export const MIN_HOURS = 3;
/**
 * Packing-only hourly rate per crew size. Exported so no component retypes it.
 * Owner, 2026-10-22: 2 packers $79 → $99, 3 packers $119 → $139, 4 packers $159 → $169.
 * Owner, 2026-11-26: 3 packers $139 → $149, then back to $139 the same day: a
 * customer had already been sent $834 (6 h × $139) and AI assistants quote the site.
 */
export const PACKING_HOURLY_RATE: Record<CrewSize, number> = { 2: 99,  3: 139, 4: 169 };
/** The only crew sizes that have a rate. Anything else is corrupt input, not a price. */
export const CREW_SIZES = [2, 3, 4] as const satisfies readonly CrewSize[];
/**
 * Coerce whatever arrived from a form, a stale sessionStorage blob or a raw POST
 * into a crew size that HOURLY_RATE and TRUCK_FEE can actually answer for.
 * Without this, crewSize 5 makes `HOURLY_RATE[5] * hours` NaN, and NaN survives
 * all the way out: "$NaN" on screen, `null` after JSON.stringify, into Telegram
 * and Airtable as a lead with no price.
 */
export function normalizeCrewSize(raw: unknown): CrewSize {
  const n = Number(raw);
  return (CREW_SIZES as readonly number[]).includes(n) ? (n as CrewSize) : 2;
}

/** Every move type the site sells. 'international' was removed 2026-09-15. */
export const MOVE_TYPES = ['local', 'long-distance', 'office', 'specialty', 'packing-only'] as const satisfies readonly MoveType[];

/**
 * Same reasoning as normalizeCrewSize, for the one field that can arrive naming
 * a service we no longer sell. A returning visitor's sessionStorage still holds
 * `moveType: 'international'` from before it was dropped; restored unchecked it
 * fell through the pricing switch to the specialty branch and quoted $800 for a
 * service that does not exist.
 */
export function normalizeMoveType(raw: unknown): MoveType {
  return (MOVE_TYPES as readonly string[]).includes(raw as string) ? (raw as MoveType) : 'local';
}
/** Truck, per day, per crew size. Keyed so a caller cannot forget the crew. */
export const TRUCK_FEE: Record<CrewSize, number> = { 2: 129, 3: 179, 4: 219 };
/** Smallest possible invoice for a crew: the 3-hour minimum plus that crew's truck. */
export const minInvoice = (crew: CrewSize): number => MIN_HOURS * HOURLY_RATE[crew] + TRUCK_FEE[crew];
/**
 * Holiday offer. Owner, 2026-12-05: «holidays special: $499 - 3 hours 2 guys 1 truck».
 * Owner, 2026-12-06: «до 15го января». Owner, 2026-12-15: the date is a BOOKING
 * deadline, not a move date; after the first 3 hours the time is $129/hr in
 * 15-minute steps ($32.25); the truck is included; paid parking, if the address
 * needs it, is extra; 2 movers only, a crew of 3 stays at $179/hr on regular terms.
 * Outside the offer the 2-mover floor is still minInvoice(2) = $516.
 */
export const HOLIDAY_SPECIAL: {
  price: number; hours: number; crew: CrewSize; stepHours: number;
  /** Last day a booking qualifies, inclusive, Florida time. */
  bookBy: string;
} = {
  price: 499, hours: 3, crew: 2, stepHours: 0.25,
  bookBy: '2027-01-15',
};

/** One 15-minute step past the holiday 3 hours: 0.25 × $129 = $32.25. */
export const HOLIDAY_STEP_FEE = HOLIDAY_SPECIAL.stepHours * HOURLY_RATE[HOLIDAY_SPECIAL.crew];

/** True while a booking made at `now` still qualifies (to the end of Jan 15, Eastern time). */
export function holidayActive(now: Date = new Date()): boolean {
  // 23:59:59 on the bookBy day in Florida (EST, UTC-5, in January).
  return now.getTime() < Date.parse(`${HOLIDAY_SPECIAL.bookBy}T23:59:59.999-05:00`);
}

const cents = (n: number): number => Math.round(n * 100) / 100;

/**
 * Holiday price for a 2-mover job of `hours`: $499 for the first 3 hours, then
 * $129/hr in 15-minute steps. Parking and stairs are not in it.
 * 3 h → $499, 3 h 15 min → $531.25, 4 h → $628.
 */
export function holidayTotal(hours: number): number {
  const { price, hours: base, stepHours } = HOLIDAY_SPECIAL;
  const extra = Math.max(0, Math.ceil((hours - base) / stepHours - 1e-9) * stepHours);
  return cents(price + extra * HOURLY_RATE[HOLIDAY_SPECIAL.crew]);
}

// ─── South Florida city coordinates ──────────────────────────────────────────
// [miles_north, miles_east] from a reference point near Homestead
// Used to estimate driving distance between pickup and dropoff cities
const CITY_COORDS: Record<string, [number, number]> = {
  'homestead': [0, 0], 'florida city': [2, 0], 'princeton': [12, 0],
  'cutler bay': [10, 2], 'palmetto bay': [13, 3],
  'south miami': [20, 5], 'coral gables': [21, 5], 'coconut grove': [22, 6],
  'miami': [25, 7], 'brickell': [24, 7], 'little havana': [23, 5],
  'wynwood': [26, 7], 'midtown miami': [26, 8], 'design district': [26, 8],
  'south beach': [24, 12], 'miami beach': [26, 12], 'mid beach': [28, 13],
  'north beach': [30, 13], 'surfside': [31, 13], 'bal harbour': [32, 13],
  'bay harbor islands': [32, 12], 'sunny isles beach': [34, 13],
  'aventura': [38, 11], 'north miami beach': [35, 9], 'north miami': [33, 7],
  'hialeah': [28, 1], 'hialeah gardens': [28, -2],
  'doral': [27, -5], 'medley': [30, -4],
  'miami gardens': [33, 3], 'miami lakes': [33, -1], 'opa-locka': [31, 4],
  'kendall': [22, -2], 'westchester': [23, 2], 'sweetwater': [25, -2],
  'tamiami': [23, -4], 'country walk': [18, -2],
  'hallandale beach': [41, 9], 'hollywood': [43, 7],
  'miramar': [43, 1], 'pembroke pines': [44, -1],
  'davie': [46, -1], 'plantation': [47, 2],
  'lauderdale lakes': [48, 3], 'lauderhill': [47, 2],
  'fort lauderdale': [49, 7], 'wilton manors': [50, 7], 'oakland park': [51, 7],
  'sunrise': [49, -1], 'weston': [44, -6], 'southwest ranches': [44, -4],
  'tamarac': [52, 0], 'north lauderdale': [52, 3], 'margate': [53, -1],
  'coconut creek': [55, 0], 'pompano beach': [56, 7],
  'deerfield beach': [62, 5], 'coral springs': [55, -4], 'parkland': [57, -4],
  'lighthouse point': [60, 9],
  'boca raton': [68, 5], 'delray beach': [76, 6], 'boynton beach': [83, 3],
  'greenacres': [87, 0], 'lake worth': [87, 5], 'lake worth beach': [87, 6],
  'west palm beach': [91, 4], 'palm beach': [91, 10],
  'north palm beach': [97, 8], 'palm beach gardens': [100, 3],
  'riviera beach': [96, 7], 'singer island': [96, 10],
  'jupiter': [110, 2],
};

/**
 * Driving distance (miles) between two South Florida cities, plus whether both
 * ends were actually found in CITY_COORDS.
 *
 * `confirmed` matters now that drive time is billed: an unrecognised city (a
 * typo, an address outside the service area, a real Florida city missing from
 * the table) falls back to 15 miles, and 15 unverified miles must never turn
 * into billable hours on a client's estimate.
 */
export function resolveLocalDistance(fromCity: string, toCity: string): { miles: number; confirmed: boolean } {
  const norm = (c: string) => c.toLowerCase().trim().replace(/\s+/g, ' ').replace(/,.*$/, '');
  const a = CITY_COORDS[norm(fromCity)];
  const b = CITY_COORDS[norm(toCity)];
  if (!a || !b) return { miles: 15, confirmed: false };            // unknown — assume 15 mi
  if (norm(fromCity) === norm(toCity)) return { miles: 5, confirmed: true }; // same city
  const dx = a[0] - b[0], dy = a[1] - b[1];
  return { miles: Math.round(Math.sqrt(dx * dx + dy * dy) * 1.15), confirmed: true }; // 1.15 road routing factor
}

/**
 * The cities a quote form may offer: exactly the ones the distance table can
 * measure, so every option has a real mileage behind it. The wizard kept its
 * own list of 13, which left out Hallandale Beach, Miami Beach and a dozen
 * other served cities; a visitor from one of those pages had to pick "Other"
 * and lost the automatic estimate.
 */
export const QUOTE_CITIES: string[] = Object.keys(CITY_COORDS)
  .map((c) => c.replace(/(^|[\s-])([a-z])/g, (_, sep: string, ch: string) => sep + ch.toUpperCase()))
  .sort((a, b) => a.localeCompare(b));

/** Estimate driving distance (miles) between two South Florida cities */
export function estimateLocalDistance(fromCity: string, toCity: string): number {
  return resolveLocalDistance(fromCity, toCity).miles;
}

/** Estimated labour hours by home size */
const HOME_SIZE_HOURS: Record<HomeSize, number> = {
  'studio': 2.5,
  '1br':    3,
  '2br':    4.5,
  '3br':    6,
  '4br+':   8,
  // Owner, 2026-10-11 (Q5): an office is 6 hours with 3 movers, as /pricing says.
  'office': 6,
};

/** Bedrooms by home size (kept for admin/lead display) */
export const HOME_SIZE_BEDROOMS: Record<HomeSize, number> = {
  'studio': 0,
  '1br':    1,
  '2br':    2,
  '3br':    3,
  '4br+':   4,
  'office': 2,
};

/** Packing cost by home size (used for packingService addon on regular moves) */
export const PACKING_COST: Record<HomeSize, number> = {
  'studio': 200,
  '1br':    275,
  '2br':    375,
  '3br':    495,
  '4br+':   650,
  'office': 400,
};

// ─── Where a quote can be priced at all ──────────────────────────────────
/**
 * Until 2026-09-18 this module carried a 170-city, 50-state coordinate table, a
 * set of state centroids, a haversine linehaul model and `LD_MINIMUM = 1500`
 * commented "interstate minimum charge". A visitor could pick "To: Seattle, WA"
 * and receive a firm dollar figure for a move the company refuses to take, and
 * the same code ran server-side in /api/quotes, so the client was not the fix.
 *
 * All of it is deleted rather than retuned. The floor was wrong for the only
 * long-distance job the company actually does: a Miami -> Orlando studio landed
 * on the interstate minimum exactly. Every piece of copy on the site already
 * says these are quoted individually by distance, volume and access
 * (SERVICE_SCOPE in lib/data/scope.ts), so the code now says the same thing.
 *
 * Three answers, and only the first carries a price:
 *   priced   - local hourly work inside the service area
 *   custom   - long-distance inside Florida; a coordinator writes the estimate
 *   referral - crosses a state line; refused and referred to a licensed carrier
 */
export const SERVICE_STATES = ['FL'] as const;

export type { QuoteMode } from '@/types';

export function routeMode(fromState: string, toState: string, moveType: MoveType): QuoteMode {
  const norm = (s: string) => (s ?? '').trim().toUpperCase();
  const from = norm(fromState) || 'FL';
  const to   = norm(toState);
  // 'OUT' is what the quote form offers for anywhere beyond Florida. A blank
  // destination is not yet a refusal - the visitor simply has not answered.
  const outside = (s: string) => s !== '' && s !== 'FL';
  if (outside(from) || outside(to)) return 'referral';
  // Specialty joined long-distance here on 2026-11-09: the owner withdrew the
  // "$800 minimum", so a piano or an art job has no formula either.
  return moveType === 'long-distance' || moveType === 'specialty' ? 'custom' : 'priced';
}

// ─── Main calculator ──────────────────────────────────────────────────────────
// Average South Florida city driving speed (mph) — accounts for traffic + stops.
// Owner, 2026-10-11 (Q6): keep 28.
const TRAVEL_SPEED_MPH = 28;

/**
 * Owner, 2026-10-11 (Q3): a move whose loaded leg is MORE than 50 miles is
 * quoted by hand, like any long-distance move. Homestead → Jupiter (127 mi) was
 * still being priced as an ordinary hourly job. Miami → Boca Raton resolves to
 * exactly 50 and stays hourly.
 */
export const LONG_DISTANCE_THRESHOLD_MILES = 50;

// Drive time between pickup and drop-off is billable on an hourly job: the crew
// is on the clock for it (confirmed by Evgenii, 2026-08-24). It is charged as
// TIME at the crew's own rate, never as a separate fee, and rounded the same way
// the rest of the invoice is — 15-minute increments, the rule already published
// on /pricing, /moving-cost-miami, /about and in llms.txt.
//
// Only the loaded pickup → drop-off leg is billed. The drive from the yard to
// the first address is not in the estimate and is not charged.
const BILLING_INCREMENT_HOURS = 0.25;

/** Billable drive-time hours for a local/office job, rounded up to the increment. */
export function travelHoursFor(travelMinutes: number, confirmed: boolean): number {
  if (!confirmed || travelMinutes <= 0) return 0;
  return Math.ceil(travelMinutes / 60 / BILLING_INCREMENT_HOURS) * BILLING_INCREMENT_HOURS;
}

interface PricingInput {
  moveType: MoveType;
  estimatedDistance: number;
  fromCity?: string;
  toCity?: string;
  /** 'FL' or 'OUT'. Drives routeMode(); a blank destination is not yet a refusal. */
  fromState?: string;
  toState?: string;
  inventory: QuoteInventory;
  addons: QuoteAddons;
  /**
   * When the booking is made. Only a local 2-mover job booked while
   * holidayActive() gets HOLIDAY_SPECIAL. Left out, the regular rate card
   * applies, so the regression figures in scripts/pricing.test.ts do not move
   * with the calendar.
   */
  bookedOn?: Date;
}

export function calculatePricing(input: PricingInput): QuotePricing {
  const { moveType, estimatedDistance, fromCity, toCity, inventory, addons } = input;
  let quoteMode = routeMode(input.fromState ?? 'FL', input.toState ?? '', moveType);
  let customReason: QuotePricing['customReason'];
  const size   = inventory.homeSize ?? '2br';
  const crew   = effectiveCrew(size, normalizeCrewSize(inventory.crewSize), moveType);
  const isLong = moveType === 'long-distance';

  // ── 1. Labour (local) or base rate (long-distance) ────────────────────────
  let laborRate      = 0;
  let truckFee       = 0;
  let estimatedHours = 0;
  // The low end: the hours behind the published "from" price, plus the same
  // drive time as the estimate. Only a two-bedroom move (4 h against 4.5 h) and
  // an office packing job (5 h against 6 h) differ from estimatedHours.
  let startingWork   = 0;
  let travelFee      = 0;
  let travelMiles    = 0;
  let travelMinutes  = 0;
  let travelHours    = 0;
  // False when a city could not be resolved, so the mileage is a guess. The
  // coordinator is told; the guess is never billed.
  let distanceConfirmed = true;

  // Owner, 2026-12-04: stairs are a fee by floor (policies.ts STAIRS), no longer
  // +0.5 h per flight. stairsFlights is floor minus one, as Step2 sets it.
  const walkUpFloor = inventory.hasStairs ? (inventory.stairsFlights ?? 1) + 1 : 1;
  const stairsHours = 0;

  switch (moveType) {
    case 'local':
    case 'office': {
      // Distance first — the drive is billable time, so it has to be known
      // before the hours are totalled.
      if (fromCity && toCity) {
        const resolved   = resolveLocalDistance(fromCity, toCity);
        travelMiles      = resolved.miles;
        distanceConfirmed = resolved.confirmed;
        // Owner, 2026-10-11: a city the table does not know (Q2) and a leg over
        // the threshold (Q3) both go to a hand-written quote, with no figure.
        if (quoteMode === 'priced' && !resolved.confirmed) {
          quoteMode = 'custom';
          customReason = 'unknown-city';
        } else if (quoteMode === 'priced' && resolved.miles > LONG_DISTANCE_THRESHOLD_MILES) {
          quoteMode = 'custom';
          customReason = 'over-distance';
        }
      } else {
        travelMiles      = estimatedDistance;
        distanceConfirmed = false; // no cities given — nothing to verify against
      }
      travelMinutes  = Math.round(travelMiles / TRAVEL_SPEED_MPH * 60);
      travelHours    = travelHoursFor(travelMinutes, distanceConfirmed);
      const baseHours = HOME_SIZE_HOURS[size] ?? (moveType === 'office' ? 4 : 3);
      estimatedHours = Math.max(MIN_HOURS, baseHours + stairsHours + travelHours);
      startingWork   = Math.max(MIN_HOURS, Math.min(STARTING_HOURS[size] ?? baseHours, baseHours) + travelHours);
      laborRate      = Math.round(HOURLY_RATE[crew] * estimatedHours);
      truckFee       = TRUCK_FEE[crew]; // per day, matches the crew's rate
      break;
    }
    case 'long-distance': {
      // Quoted individually by a coordinator, never by this function. The hours
      // are still estimated so the lead carries a shape of the job; the money is
      // deliberately zero, because no formula here is one the company stands behind.
      estimatedHours = (HOME_SIZE_HOURS[size] ?? 4.5) + stairsHours;
      laborRate      = 0;
      truckFee       = 0;
      break;
    }
    case 'packing-only': {
      // PACKING_HOURLY_RATE for the crew, 3-hour minimum, no truck
      estimatedHours = Math.max(MIN_HOURS, HOME_SIZE_HOURS[size] ?? 3);
      startingWork   = Math.min(startingHours(size, true), estimatedHours);
      laborRate      = Math.round(PACKING_HOURLY_RATE[crew] * estimatedHours);
      truckFee       = 0;
      break;
    }
    default: {
      // specialty: quoted individually, so no figure. This was `laborRate = 800`
      // until 2026-11-09, a number no rate card backed.
      laborRate = 0;
      break;
    }
  }

  // ── 2. Access ─────────────────────────────────────────────────────────────
  // Stairs: a fee from the 3rd floor up, per mover per floor (policies.ts).
  // No elevator fee, no long-carry fee. Only where a crew actually carries:
  // a packing job has no stairs fee, and an unpriced job has no money at all.
  const accessFee = moveType === 'local' || moveType === 'office' ? stairsFee(walkUpFloor, crew) : 0;

  // ── 3. Add-ons ────────────────────────────────────────────────────────────
  let addonsFee = 0;
  if (addons.packingService)    addonsFee += PACKING_COST[size] ?? 375;
  // furnitureAssembly: basic included, complex items priced separately — not added to estimate
  if (addons.storageMonths > 0) addonsFee += addons.storageMonths * 200;
  if (addons.autoTransport)     addonsFee += 1200;
  if (addons.artHandling)       addonsFee += inventory.specialItems.length > 0
                                              ? inventory.specialItems.length * 150
                                              : 300;
  // climateControlled = "our materials" for packing-only — quoted separately, not added to estimate

  // A referral carries no figure at all: an out-of-state job is one we do not take,
  // so any number here would be a price for a service that does not exist.
  const priced   = quoteMode === 'priced';
  // ── 4. Holiday special: a local move with 2 movers, booked by the deadline.
  // Same hours, priced as $499 for the first 3 and $129/hr in 15-minute steps
  // after. Stairs and add-ons stay on top, as on any other move.
  let holiday: QuotePricing['holiday'];
  if (priced && moveType === 'local' && crew === HOLIDAY_SPECIAL.crew && input.bookedOn && holidayActive(input.bookedOn)) {
    const extraHours = Math.max(0, estimatedHours - HOLIDAY_SPECIAL.hours);
    holiday = { price: HOLIDAY_SPECIAL.price, hours: HOLIDAY_SPECIAL.hours, extraHours, extraFee: cents(holidayTotal(estimatedHours) - HOLIDAY_SPECIAL.price) };
    // Labour to the cent here, so 3 h 15 min is $531.25 and not $531.
    laborRate = cents(HOURLY_RATE[crew] * estimatedHours);
  }
  const subtotal = priced ? laborRate + truckFee + accessFee + addonsFee + travelFee : 0;
  const discount = holiday ? cents(laborRate + truckFee - holidayTotal(estimatedHours)) : 0;
  const total    = subtotal - discount;
  const hourly   = moveType === 'packing-only' ? PACKING_HOURLY_RATE[crew] : HOURLY_RATE[crew];
  const starting = priced && startingWork > 0 ? {
    hours: startingWork,
    total: cents((holiday ? holidayTotal(startingWork) : Math.round(hourly * startingWork) + truckFee) + accessFee + addonsFee + travelFee),
  } : undefined;

  return {
    laborRate,
    truckFee,
    accessFee,
    addonsFee,
    travelFee,
    travelMiles,
    travelMinutes,
    travelHours,
    distanceConfirmed,
    // legacy fields for admin dashboard
    baseRate:     laborRate,
    distanceFee:  isLong ? Math.round(estimatedDistance * 0.1) : 0,
    inventoryFee: accessFee,
    discount,
    // To the cent: a holiday job is $531.25 at 3 h 15 min. Every regular
    // quote is whole dollars already, because its labour is rounded above.
    total:        cents(total),
    currency:     'USD',
    estimatedHours,
    crewSize:     crew,
    isLongDistance: isLong,
    quoteMode,
    ...(customReason ? { customReason } : {}),
    ...(holiday ? { holiday } : {}),
    ...(starting ? { starting } : {}),
  };
}

const NO_ADDONS: QuoteAddons = {
  packingService: false, unpackingService: false, furnitureAssembly: false,
  storageMonths: 0, autoTransport: false, artHandling: false, climateControlled: false,
};

export interface SizeEstimate {
  crew: CrewSize;
  /** The published "from" price and the hours behind it. */
  starting: { hours: number; total: number };
  /** The typical job, the figure the quote form and the written confirmation use. */
  typical: { hours: number; total: number };
  /** True where the two differ, so both have to be shown. */
  differs: boolean;
  /** The same starting price on the regular rate card. */
  regularStarting: number;
  holiday: boolean;
}

/**
 * What a home size costs before any address is known. Every calculator on the
 * site prints this, and it is calculatePricing() itself with nothing added.
 *
 * Until 2026-12-18 the homepage said $895 for two bedrooms with three movers
 * (4 h, the low end of the 4-6 h band) and the quote form said $985 for the
 * same choice (4.5 h, the typical job), and neither said why.
 */
export function sizeEstimate(
  size: HomeSize, crew: CrewSize, kind: 'local' | 'packing-only' = 'local', holidayOn: boolean = holidayActive(),
): SizeEstimate {
  const run = (bookedOn?: Date) => calculatePricing({
    moveType: kind, estimatedDistance: 0, fromState: 'FL', toState: 'FL', addons: NO_ADDONS, bookedOn,
    inventory: {
      homeSize: size, crewSize: crew, bedrooms: 0, bathrooms: 1, estimatedBoxes: 0, specialItems: [],
      hasElevator: false, hasStairs: false, stairsFlights: 0, isHighRise: false, needsCOI: false, hasGarage: false, hasStorage: false,
    },
  });
  // A moment inside the offer, not the visitor's clock: the caller decides
  // whether the offer is on, so the server and the first browser render agree.
  const p = run(holidayOn ? new Date(`${HOLIDAY_SPECIAL.bookBy}T12:00:00Z`) : undefined);
  const starting = p.starting ?? { hours: p.estimatedHours, total: p.total };
  return {
    crew: p.crewSize as CrewSize,
    starting,
    typical: { hours: p.estimatedHours, total: p.total },
    differs: starting.hours !== p.estimatedHours,
    regularStarting: run().starting?.total ?? p.total,
    holiday: !!p.holiday,
  };
}

// ─── Starting price helpers (for homepage display) ────────────────────────────
/**
 * The hours behind a published "from" price. They are the LOW end of the bands
 * in pricingCopy.ts, not the typical estimate in HOME_SIZE_HOURS: "from" is a
 * floor. Owner, 2026-10-11: a two-bedroom is "from $645" everywhere — /pricing
 * said $645 and the homepage calculator said $710 (4.5 h) until that day.
 * Office (Q5, owner 2026-10-11): 6 hours with at least 3 movers, "from $1,253".
 */
export const STARTING_HOURS: Record<HomeSize, number> = {
  'studio': 3, '1br': 3, '2br': 4, '3br': 6, '4br+': 8, 'office': 6,
};
/** Hours behind a packing-only "from" price. Unchanged since the rate card. */
export const PACKING_STARTING_HOURS: Record<HomeSize, number> = {
  'studio': 3, '1br': 3, '2br': 4.5, '3br': 6, '4br+': 8, 'office': 5,
};

export function startingHours(size: HomeSize, packing = false): number {
  return Math.max(MIN_HOURS, (packing ? PACKING_STARTING_HOURS : STARTING_HOURS)[size]);
}

/** Owner, 2026-10-11 (Q5): an office move is never quoted with fewer than 3 movers. */
export const OFFICE_MIN_CREW: CrewSize = 3;

/**
 * The smallest crew a home size is ever quoted with.
 *
 * Owner, 2026-11-09: "3 bedrooms only from 3 people". Until that day only the
 * office had a floor, so the calculator offered two movers for a three-bedroom
 * and printed "from $903" while /pricing said $1,253 for the same home, and an
 * AI assistant quoted the lower figure. Four bedrooms and larger follow the
 * same floor: the published band for them has always named three movers.
 */
export const MIN_CREW: Record<HomeSize, CrewSize> = {
  'studio': 2, '1br': 2, '2br': 2, '3br': 3, '4br+': 3, 'office': OFFICE_MIN_CREW,
};

/** The crew sizes a calculator may offer for this home size. */
export function crewOptions(size: HomeSize | null | undefined): CrewSize[] {
  const floor = size ? MIN_CREW[size] : 2;
  return CREW_SIZES.filter((c) => c >= floor);
}

/** The crew actually priced: lifted to the floor for its home size. */
export function effectiveCrew(size: HomeSize | null | undefined, crew: CrewSize, moveType?: MoveType): CrewSize {
  const floor = moveType === 'office' ? OFFICE_MIN_CREW : size ? MIN_CREW[size] : 2;
  return crew < floor ? floor : crew;
}

export function localStartingPrice(size: HomeSize, crew: CrewSize = 2): number {
  const c = effectiveCrew(size, crew);
  return Math.round(HOURLY_RATE[c] * startingHours(size) + TRUCK_FEE[c]);
}

/** Packing-only floor: hours at the packers' rate. No truck on a packing job. */
export function packingStartingPrice(size: HomeSize, crew: CrewSize = 2): number {
  // Same crew floor as a move, so the calculator agrees with /packing-services,
  // which has always listed three packers for three bedrooms and larger.
  return Math.round(PACKING_HOURLY_RATE[effectiveCrew(size, crew)] * startingHours(size, true));
}

/**
 * The holiday "from" price for the calculators, or null where the offer does
 * not apply: anything but a local move, a crew other than 2, or after the
 * booking deadline. Same starting hours as localStartingPrice.
 */
export function holidayStartingPrice(size: HomeSize, crew: CrewSize = 2, now: Date = new Date()): number | null {
  if (!holidayActive(now) || effectiveCrew(size, crew) !== HOLIDAY_SPECIAL.crew) return null;
  return holidayTotal(startingHours(size));
}

/**
 * One-off pricing regression test — run with: npx tsx scripts/pricing.test.ts
 *
 * Local hourly pricing, plus the rule added 2026-09-18: nothing crossing a state
 * line, and nothing long-distance at all, may come back carrying a dollar figure.
 */
import { stairsFee } from '../src/lib/data/policies';
import {
  calculatePricing,
  estimateLocalDistance,
  routeMode,
  resolveLocalDistance,
  travelHoursFor,
  normalizeCrewSize,
  minInvoice,
  HOURLY_RATE,
  PACKING_HOURLY_RATE,
  localStartingPrice,
  crewOptions,
  holidayTotal,
  holidayActive,
  holidayStartingPrice,
  sizeEstimate,
  HOLIDAY_SPECIAL,
} from '../src/lib/pricing';
import { bandHours, bandRange, bandCrew, BAND_KEYS, estimateNote, holidayDeadline, holidaySentence, holidayUntil, offerDescription } from '../src/lib/pricingCopy';
import { homeFaqs, homeFaqsRu } from '../src/lib/data/faq';
import { readFileSync } from 'node:fs';
import type { QuoteInventory, QuoteAddons, CrewSize } from '../src/types';

let failed = 0;
function check(name: string, cond: boolean, actual: unknown) {
  if (cond) { console.log(`  PASS  ${name}`); }
  else      { console.error(`  FAIL  ${name} — got: ${JSON.stringify(actual)}`); failed++; }
}

const inventory: QuoteInventory = {
  homeSize: '2br', crewSize: 2, bedrooms: 2, bathrooms: 1,
  estimatedBoxes: 0, specialItems: [], hasElevator: false, hasStairs: false,
  stairsFlights: 1, isHighRise: false, needsCOI: false, hasGarage: false, hasStorage: false,
};
const addons: QuoteAddons = {
  packingService: false, furnitureAssembly: false,
  storageMonths: 0, autoTransport: false, artHandling: false, climateControlled: false,
};

// ── 1. Out-of-state and Florida long-distance carry no automatic price ──────
// Until 2026-09-18 this file asserted the opposite: that Venice FL → Cary NC
// priced at $3,000-$4,500 and never below a $1,500 floor. The company holds no
// interstate authority, so those were prices for a job it refuses. The engine
// no longer computes them and these checks fail if it ever does again.
console.log('\n[1] routeMode');
check('FL → FL local is priced',            routeMode('FL', 'FL', 'local') === 'priced', routeMode('FL', 'FL', 'local'));
check('FL → FL long-distance is custom',    routeMode('FL', 'FL', 'long-distance') === 'custom', routeMode('FL', 'FL', 'long-distance'));
check('FL → OUT is a referral',             routeMode('FL', 'OUT', 'local') === 'referral', routeMode('FL', 'OUT', 'local'));
check('a raw state code is still a referral', routeMode('FL', 'WA', 'long-distance') === 'referral', routeMode('FL', 'WA', 'long-distance'));
check('lower case is not a loophole',        routeMode('fl', 'wa', 'local') === 'referral', routeMode('fl', 'wa', 'local'));
check('an origin outside FL is a referral',  routeMode('NY', 'FL', 'local') === 'referral', routeMode('NY', 'FL', 'local'));
check('a blank destination is not yet a refusal', routeMode('FL', '', 'local') === 'priced', routeMode('FL', '', 'local'));

// Owner, 2026-11-09: specialty work (piano, art, safes) is quoted per job and
// the "$800 minimum" is withdrawn. The engine still returned laborRate 800 in
// 'priced' mode, so the quote summary printed "$800" for a job nobody had priced.
console.log('\n[1b] specialty carries no automatic price');
const specialty = calculatePricing({
  moveType: 'specialty', estimatedDistance: 0,
  fromCity: 'Miami', toCity: 'Aventura', fromState: 'FL', toState: 'FL',
  inventory, addons,
});
check('specialty is a hand quote',     specialty.quoteMode === 'custom', specialty.quoteMode);
check('specialty total is 0',          specialty.total === 0, specialty.total);
check('specialty labour is 0',         specialty.laborRate === 0, specialty.laborRate);
check('routeMode agrees for specialty', routeMode('FL', 'FL', 'specialty') === 'custom', routeMode('FL', 'FL', 'specialty'));

// Owner, 2026-11-09: "3 bedrooms only from 3 people". The calculator let a
// visitor pick two movers for a three-bedroom and showed "from $903", and
// ChatGPT repeated that figure while /pricing said $1,253 for the same home.
console.log('\n[1c] three bedrooms and larger are never priced with two movers');
for (const size of ['3br', '4br+'] as const) {
  const two = calculatePricing({
    moveType: 'local', estimatedDistance: 0, fromState: 'FL', toState: 'FL',
    inventory: { ...inventory, homeSize: size, crewSize: 2 }, addons,
  });
  check(`${size}: a request for 2 movers is priced with 3`, two.crewSize === 3, two.crewSize);
  check(`${size}: calculator "from" with 2 selected equals the 3-mover price`,
    localStartingPrice(size, 2) === localStartingPrice(size, 3), [localStartingPrice(size, 2), localStartingPrice(size, 3)]);
  check(`${size}: 2 movers is not offered`, !crewOptions(size).includes(2), crewOptions(size));
}
check('2br still offers 2 movers', crewOptions('2br').includes(2), crewOptions('2br'));
check('3br "from" is the published band low ($1,253)', localStartingPrice('3br', 2) === 1253, localStartingPrice('3br', 2));

console.log('\n[2] a referral never carries a figure');
const seattle = calculatePricing({
  moveType: 'long-distance', estimatedDistance: 0,
  fromCity: 'Miami', toCity: 'Seattle', fromState: 'FL', toState: 'OUT',
  inventory, addons,
});
check('out-of-state total is 0', seattle.total === 0, seattle.total);
check('out-of-state labour is 0', seattle.laborRate === 0, seattle.laborRate);
check('out-of-state truck/linehaul is 0', seattle.truckFee === 0, seattle.truckFee);
check("mode says why, so a caller cannot read 0 as 'free'", seattle.quoteMode === 'referral', seattle.quoteMode);

console.log('\n[3] Florida long-distance is quoted by hand, not by formula');
const orlando = calculatePricing({
  moveType: 'long-distance', estimatedDistance: 0,
  fromCity: 'Miami', toCity: 'Orlando', fromState: 'FL', toState: 'FL',
  inventory, addons,
});
check('Miami→Orlando total is 0', orlando.total === 0, orlando.total);
check('and is marked custom, not refused', orlando.quoteMode === 'custom', orlando.quoteMode);
check('hours are still estimated so the lead has a shape', orlando.estimatedHours > 0, orlando.estimatedHours);


// ── 4. Local pricing (regression guard) ────────────────────────────────────────
// 2br = 4.5h work + 1h drive (28 mi at 28 mph) = 5.5h x $129 = $710 labour
// + $129 truck = $839. Drive time is billable on an hourly job — confirmed by
// Evgenii 2026-08-24; it is charged as TIME at the crew rate, never as a fee.
console.log('\n[4] Local move regression');
const local = calculatePricing({
  moveType: 'local', estimatedDistance: 0,
  fromCity: 'Miami', toCity: 'Fort Lauderdale', inventory, addons,
});
check('local 2br/2 movers Miami-FtL total ($839)', local.total === 839, local.total);
check('local distance table still works (28 mi)', estimateLocalDistance('Miami', 'Fort Lauderdale') === 28, estimateLocalDistance('Miami', 'Fort Lauderdale'));
check('drive time is inside estimatedHours (4.5 work + 1 drive)', local.estimatedHours === 5.5, local.estimatedHours);
check('drive time is hours, never a fee', local.travelFee === 0 && local.travelHours === 1, `fee ${local.travelFee} / hours ${local.travelHours}`);

// ── 5. Truck fee is $129 flat per day — never scaled by distance ──────────────
console.log('\n[5] Truck fee model');
const nearMove = calculatePricing({ moveType: 'local', estimatedDistance: 0, fromCity: 'Hollywood', toCity: 'Hollywood', inventory, addons });
const farMove  = calculatePricing({ moveType: 'local', estimatedDistance: 0, fromCity: 'Miami', toCity: 'Boca Raton', inventory, addons });
check('truck fee $129 with 2 movers, short trip', nearMove.truckFee === 129, nearMove.truckFee);
check('truck fee $129 with 2 movers, long local trip (no distance scaling)', farMove.truckFee === 129, farMove.truckFee);
// The distance shows up in HOURS, not in the truck line. A far move must cost
// more than a near one — before 2026-08-24 both were $710 and 96 extra driving
// minutes were free.
check('a 96-min longer drive costs more than a same-city move', farMove.total > nearMove.total, `${nearMove.total} vs ${farMove.total}`);
check('Hollywood-Hollywood: 11 min drive -> 0.25h billed', nearMove.travelHours === 0.25 && nearMove.total === 742, `${nearMove.travelHours}h / $${nearMove.total}`);
check('Miami-Boca Raton: 107 min drive -> 2h billed', farMove.travelHours === 2 && farMove.total === 968, `${farMove.travelHours}h / $${farMove.total}`);

// The truck is charged at the crew's hourly rate (2026-08-24 rate card), so it
// is NOT flat. These three are the cases that a flat-$129 model gets wrong —
// without them the suite passes on either model and proves nothing.
const crew3 = calculatePricing({ moveType: 'local', estimatedDistance: 0, fromCity: 'Miami', toCity: 'Miami', inventory: { ...inventory, crewSize: 3 }, addons });
const crew4 = calculatePricing({ moveType: 'local', estimatedDistance: 0, fromCity: 'Miami', toCity: 'Miami', inventory: { ...inventory, crewSize: 4 }, addons });
check('truck fee $179 with 3 movers', crew3.truckFee === 179, crew3.truckFee);
check('truck fee $219 with 4 movers', crew4.truckFee === 219, crew4.truckFee);
check('truck fee scales with crew, never flat', crew3.truckFee !== nearMove.truckFee && crew4.truckFee !== crew3.truckFee, `${nearMove.truckFee}/${crew3.truckFee}/${crew4.truckFee}`);
check('truck fee equals that crew\'s hourly rate', crew3.truckFee === HOURLY_RATE[3] && crew4.truckFee === HOURLY_RATE[4], `${crew3.truckFee} vs ${HOURLY_RATE[3]}`);
check('4-mover rate is $219, not the retired $229', HOURLY_RATE[4] === 219, HOURLY_RATE[4]);

// Smallest invoice per crew: 3h × rate + that crew's truck.
check('minimum invoice $516 / $716 / $876 by crew',
  minInvoice(2) === 516 && minInvoice(3) === 716 && minInvoice(4) === 876,
  `${minInvoice(2)}/${minInvoice(3)}/${minInvoice(4)}`);

// ── 6. Stairs: free to the 2nd floor, then $25 per mover per floor ───────────
// Owner, 2026-12-04. Until then stairs were +0.5 h per flight and no fee.
console.log('\n[6] Stairs = fee by floor, no added hours');
const at = (floor: number, crewSize: 2 | 3 | 4 = 2) => calculatePricing({
  moveType: 'local', estimatedDistance: 0, fromCity: 'Miami', toCity: 'Miami',
  inventory: { ...inventory, crewSize, hasStairs: floor > 1, stairsFlights: floor - 1 }, addons });
const flatMove = at(1);
check('2nd floor: no fee', at(2).accessFee === 0, at(2).accessFee);
check('2nd floor: no added hours', at(2).estimatedHours === flatMove.estimatedHours, at(2).estimatedHours);
check('3rd floor, 2 movers: +$50', at(3).accessFee === 50, at(3).accessFee);
check('4th floor, 3 movers: +$150', at(4, 3).accessFee === 150, at(4, 3).accessFee);
check('stairs fee is in the total', at(3).total === flatMove.total + 50, `${at(3).total} vs ${flatMove.total}`);
check('stairs add no hours on any floor', at(4, 3).estimatedHours === at(1, 3).estimatedHours, at(4, 3).estimatedHours);
check('stairsFee(floor, crew) agrees', stairsFee(1, 4) === 0 && stairsFee(2, 4) === 0 && stairsFee(3, 4) === 100 && stairsFee(5, 2) === 150,
  `${stairsFee(3, 4)}/${stairsFee(5, 2)}`);

// ── 7. Drive time is billed only when the route is actually known ─────────────
// Every check below failed against the code that shipped before 2026-08-24.
console.log('\n[7] Unrecognised city — mileage is a guess, and a guess is not billed');
const typo = calculatePricing({ moveType: 'local', estimatedDistance: 0, fromCity: 'Maimi', toCity: 'Bocca Raton', inventory, addons });
check('typo route is flagged unconfirmed', typo.distanceConfirmed === false, typo.distanceConfirmed);
check('unconfirmed mileage bills zero drive hours', typo.travelHours === 0, typo.travelHours);
check('a known route IS flagged confirmed', local.distanceConfirmed === true, local.distanceConfirmed);
check('resolveLocalDistance separates "15 mi" from "we do not know"',
  resolveLocalDistance('Homestead', 'Key West').confirmed === false
  && resolveLocalDistance('Miami', 'Boca Raton').confirmed === true,
  JSON.stringify(resolveLocalDistance('Homestead', 'Key West')));
check('no cities at all -> nothing billed for driving',
  calculatePricing({ moveType: 'local', estimatedDistance: 0, inventory, addons }).travelHours === 0,
  calculatePricing({ moveType: 'local', estimatedDistance: 0, inventory, addons }).travelHours);
// Billing rounds to 15 minutes — the increment already published on /pricing,
// /moving-cost-miami, /about and in llms.txt.
check('drive time rounds up to 15-minute increments',
  travelHoursFor(1, true) === 0.25 && travelHoursFor(15, true) === 0.25
  && travelHoursFor(16, true) === 0.5 && travelHoursFor(60, true) === 1,
  [travelHoursFor(1, true), travelHoursFor(15, true), travelHoursFor(16, true), travelHoursFor(60, true)].join('/'));
check('unconfirmed distance never rounds into billable time', travelHoursFor(272, false) === 0, travelHoursFor(272, false));

// ── 9. Inputs that cannot be priced must not become NaN ──────────────────────
console.log('\n[9] Corrupt input never reaches the client as a price');
const badCrew = calculatePricing({ moveType: 'local', estimatedDistance: 0, fromCity: 'Miami', toCity: 'Miami', inventory: { ...inventory, crewSize: 5 as unknown as CrewSize }, addons });
check('crew size off the rate table does not produce NaN', Number.isFinite(badCrew.total), badCrew.total);
check('NaN does not survive JSON either', JSON.parse(JSON.stringify(badCrew)).total !== null, JSON.parse(JSON.stringify(badCrew)).total);
check('normalizeCrewSize clamps anything unpriceable to 2',
  normalizeCrewSize(5) === 2 && normalizeCrewSize(0) === 2 && normalizeCrewSize(undefined) === 2
  && normalizeCrewSize('3') === 3 && normalizeCrewSize(4) === 4,
  [normalizeCrewSize(5), normalizeCrewSize(0), normalizeCrewSize(undefined), normalizeCrewSize('3'), normalizeCrewSize(4)].join('/'));

// ── 10. Rate tables have exactly one home ────────────────────────────────────
console.log('\n[10] One source for every rate');
check('packing rates are exported and match the card ($99/$139/$169)',
  PACKING_HOURLY_RATE[2] === 99 && PACKING_HOURLY_RATE[3] === 139 && PACKING_HOURLY_RATE[4] === 169,
  JSON.stringify(PACKING_HOURLY_RATE));
check('no long-distance input produces a price, whatever mileage is passed in',
  [0, 15, 753, 99999].every((d) =>
    calculatePricing({ moveType: 'long-distance', estimatedDistance: d, fromState: 'FL', toState: 'OUT', inventory, addons }).total === 0),
  [0, 15, 753, 99999].map((d) =>
    calculatePricing({ moveType: 'long-distance', estimatedDistance: d, fromState: 'FL', toState: 'OUT', inventory, addons }).total));

// ── 11. The drive-time examples printed on /pricing must be the engine's ─────
// Written after shipping "about an hour and three quarters" for a route the
// engine bills as 2h: 107 minutes rounds UP to the next quarter-hour. A number
// in prose is still a number, and it drifts silently.
console.log('\n[11] /pricing drive-time copy matches the engine');
{
  const src = readFileSync(new URL('../src/app/(en)/pricing/page.tsx', import.meta.url), 'utf8');
  const minutesFor = (f: string, t: string) => Math.round(estimateLocalDistance(f, t) / 28 * 60);
  const spoken: Record<number, string> = {
    0.25: 'a quarter of an hour', 0.5: 'half an hour', 0.75: 'three quarters of an hour',
    1: 'an hour', 1.5: 'an hour and a half', 2: 'two hours', 3: 'three hours',
  };
  const hollywood = travelHoursFor(minutesFor('Hollywood', 'Hollywood'), true);
  const boca      = travelHoursFor(minutesFor('Miami', 'Boca Raton'), true);
  check('the copy exists to check at all', src.includes('The drive between your two addresses is on the clock'), src.length);
  check(`Hollywood example says "${spoken[hollywood]}" (engine: ${hollywood}h)`,
    src.includes(`across Hollywood adds ${spoken[hollywood]}`), spoken[hollywood]);
  check(`Boca Raton example says "${spoken[boca]}" (engine: ${boca}h)`,
    src.includes(`Miami to Boca Raton ${spoken[boca]}`), spoken[boca]);
  check('the retired "one-time travel-time fee" promise is gone', !src.includes('one-time travel-time fee'), src.includes('one-time travel-time fee'));
}

// ── 12. Published bands are derived, and the Russian labels agree with them ──
// The six-row table lived in three files with the money as strings. It is
// computed now, and this section pins the output to what the site published
// before the change: a refactor that quietly moves a price is not a refactor.
console.log('\n[12] Published size bands');
const PUBLISHED: Record<string, [string, string, string]> = {
  studio: ['3–4', '2',   '$516–$645'],
  '1br':  ['3–5', '2',   '$516–$774'],
  '2br':  ['4–6', '2–3', '$645–$1,253'],
  '3br':  ['6–8', '3',   '$1,253–$1,611'],
  '4br':  ['8–12','3',   '$1,611–$2,327+'],
  office: ['6–9', '3',   '$1,253–$1,790'],
};
for (const [key, [h, c, r]] of Object.entries(PUBLISHED)) {
  check(`${key} band still reads ${h}h / ${c} movers / ${r}`,
    bandHours(key) === h && bandCrew(key) === c && bandRange(key) === r,
    [bandHours(key), bandCrew(key), bandRange(key)]);
}
check('every band key is known to the module', BAND_KEYS.length === 6, BAND_KEYS);

// /ru/pricing keeps its hours labels hand-written, because the Russian noun
// declines with the number (3-4 часа, but 3-5 часов) and one template would
// print the wrong case on five of the six rows. So the numbers in those labels
// have to be checked against the derived ones instead.
{
  const ruSrc = readFileSync('src/app/ru/pricing/page.tsx', 'utf8');
  const drift: string[] = [];
  for (const key of BAND_KEYS) {
    const m = new RegExp(`key: '${key}', hours: '([0-9–]+)`).exec(ruSrc);
    if (!m) { drift.push(`${key}: no label found`); continue; }
    if (m[1] !== bandHours(key)) drift.push(`${key}: label ${m[1]} vs derived ${bandHours(key)}`);
  }
  check('Russian hour labels match the derived hours', drift.length === 0, drift);
}

// ── The calculator's "from" is the /pricing table's low end ─────────────────
// Owner, 2026-10-11: a two-bedroom is "from $645" everywhere. The homepage
// calculator said $710 (4.5 h) while /pricing said $645 (4 h). Office is left
// out on purpose: 5 h against the 6–9 h band is still open question Q5.
{
  console.log('\n[from] calculator starting price equals the published band low');
  // [band key, home size, crew at the band's low end]. Office joined 2026-10-11
  // (Q5: 6 hours, 3 movers, from $1,253 everywhere).
  const pairs: [string, string, CrewSize][] = [
    ['studio', 'studio', 2], ['1br', '1br', 2], ['2br', '2br', 2], ['3br', '3br', 3], ['4br', '4br+', 3],
    ['office', 'office', 3],
  ];
  const drift: string[] = [];
  for (const [key, size, crew] of pairs) {
    const low = Number(bandRange(key).split('–')[0].replace(/[^0-9]/g, ''));
    const engine = localStartingPrice(size as never, crew);
    if (engine !== low) drift.push(`${key}: calculator $${engine} vs /pricing $${low}`);
  }
  check('every size: calculator "from" = /pricing low end', drift.length === 0, drift);
  const own = ['src/components/home/HeroSection.tsx', 'src/app/ru/page.tsx', 'src/components/v2/V2Calculator.tsx']
    .filter((f) => /value:\s*'2br'[^}]*hrs:|PACKING_RATE\s*[:=]|PACKING_HOURS\s*[:=]/.test(readFileSync(f, 'utf8')));
  check('no calculator keeps its own hours or packing rate', own.length === 0, own);
}

// ── Owner decisions 2026-10-11: Q2 unknown city, Q3 over 50 miles, Q5 office ──
{
  console.log('\n[routes] unknown city and long legs go to a hand quote; office crew');
  const route = (from: string, to: string, extra: Partial<QuoteInventory> = {}) => calculatePricing({
    moveType: 'local', estimatedDistance: 0, fromCity: from, toCity: to, fromState: 'FL', toState: 'FL',
    inventory: { ...inventory, ...extra }, addons,
  });
  const keyWest = route('Key West', 'Miami');
  check('Q2: a city the table does not know -> custom, no figure',
    keyWest.quoteMode === 'custom' && keyWest.customReason === 'unknown-city' && keyWest.total === 0, keyWest);
  const jupiter = route('Homestead', 'Jupiter');
  check('Q3: Homestead -> Jupiter (127 mi) -> custom, no figure',
    jupiter.quoteMode === 'custom' && jupiter.customReason === 'over-distance' && jupiter.total === 0, jupiter);
  const boca = route('Miami', 'Boca Raton');
  check('Q3 boundary: Miami -> Boca Raton (50 mi) stays hourly', boca.quoteMode === 'priced' && boca.total > 0, boca);
  const office = calculatePricing({
    moveType: 'local', estimatedDistance: 0, fromState: 'FL', toState: 'FL',
    inventory: { ...inventory, homeSize: 'office', crewSize: 2 }, addons,
  });
  check('Q5: an office asked with 2 movers is priced with 3, 6 hours',
    office.crewSize === 3 && office.estimatedHours === 6, { crew: office.crewSize, hours: office.estimatedHours });
}

// Owner, 2026-12-15: holiday special. $499 for the first 3 hours, 2 movers +
// truck, then $129/hr in 15-minute steps; booked by January 15 (the booking
// date, not the move date). Outside it the 2-mover floor stays $516.
console.log('\n[holiday] $499 special, booked by January 15');
{
  check('regular 2-mover minimum is still $516', minInvoice(2) === 516, minInvoice(2));
  check('holiday 3 h = $499', holidayTotal(3) === 499, holidayTotal(3));
  check('holiday 3 h 15 min = $531.25', holidayTotal(3.25) === 531.25, holidayTotal(3.25));
  check('holiday 4 h = $628', holidayTotal(4) === 628, holidayTotal(4));
  check('holiday under 3 h still $499', holidayTotal(2.5) === 499, holidayTotal(2.5));
  check('booked Jan 15, 11 pm Florida time qualifies', holidayActive(new Date('2027-01-15T23:00:00-05:00')), true);
  check('booked Jan 16 does not qualify', !holidayActive(new Date('2027-01-16T00:00:01-05:00')), false);

  const inDec = new Date('2026-12-20T12:00:00-05:00');
  const afterIt = new Date('2027-01-20T12:00:00-05:00');
  const oneBr = (crew: CrewSize, bookedOn?: Date) => calculatePricing({
    moveType: 'local', estimatedDistance: 0, fromCity: 'Hollywood', toCity: 'Hollywood',
    fromState: 'FL', toState: 'FL', inventory: { ...inventory, homeSize: '1br', crewSize: crew }, addons, bookedOn,
  });
  const promo = oneBr(2, inDec);
  check('calculator: 1BR Hollywood-Hollywood is 3.25 h', promo.estimatedHours === 3.25, promo.estimatedHours);
  check('calculator: 3 h 15 min with 2 movers booked in December = $531.25', promo.total === 531.25, promo.total);
  check('calculator: holiday breakdown is $499 + $32.25',
    promo.holiday?.price === 499 && promo.holiday?.extraFee === 32.25, promo.holiday);
  const regular = oneBr(2, afterIt);
  check('calculator: same job booked after Jan 15 is the regular $548', regular.total === 548 && !regular.holiday, regular.total);
  check('calculator: no booking date means regular rates', oneBr(2).total === 548, oneBr(2).total);
  const three = oneBr(3, inDec);
  check('calculator: 3 movers get no holiday price', !three.holiday && three.total === Math.round(179 * 3.25) + 179, three.total);
  const packing = calculatePricing({
    moveType: 'packing-only', estimatedDistance: 0, fromState: 'FL', toState: 'FL',
    inventory: { ...inventory, homeSize: 'studio', crewSize: 2 }, addons, bookedOn: inDec,
  });
  check('packing-only gets no holiday price', !packing.holiday, packing.holiday);
  check('"from" price for a studio with 2 movers in December is $499',
    holidayStartingPrice('studio', 2, inDec) === 499, holidayStartingPrice('studio', 2, inDec));
  check('"from" price with 3 movers is not the holiday price',
    holidayStartingPrice('studio', 3, inDec) === null, holidayStartingPrice('studio', 3, inDec));
}

// 2026-12-18: the homepage said $895 for 2 bedrooms with 3 movers and the quote
// form $985 for the same choice, with no word about why.
console.log('\n[one estimate] starting price and typical estimate, the same everywhere');
{
  const e = (size: string, crew: CrewSize, on = false) => sizeEstimate(size as never, crew, 'local', on);
  const is = (x: ReturnType<typeof e>, s: [number, number], t: [number, number]) =>
    x.starting.hours === s[0] && x.starting.total === s[1] && x.typical.hours === t[0] && x.typical.total === t[1];
  check('2BR, 3 movers: from $895 (4 h), typical $985 (4.5 h)', is(e('2br', 3), [4, 895], [4.5, 985]), e('2br', 3));
  check('2BR, 2 movers: from $645 (4 h), typical $710 (4.5 h)', is(e('2br', 2), [4, 645], [4.5, 710]), e('2br', 2));
  check('1BR, 2 movers: one figure, $516 for 3 h', is(e('1br', 2), [3, 516], [3, 516]) && !e('1br', 2).differs, e('1br', 2));
  check('3BR asked with 2 movers: 3 movers, $1,253 for 6 h', is(e('3br', 2), [6, 1253], [6, 1253]) && e('3br', 2).crew === 3, e('3br', 2));
  check('1BR in the holiday special: $499, regular $516 beside it',
    e('1br', 2, true).starting.total === 499 && e('1br', 2, true).regularStarting === 516 && e('1br', 2, true).holiday, e('1br', 2, true));
  check('2BR in the holiday special: from $628, typical $692.50',
    is(e('2br', 2, true), [4, 628], [4.5, 692.5]), e('2br', 2, true));
  check('3 movers get the regular price while the special is on', !e('2br', 3, true).holiday && e('2br', 3, true).starting.total === 895, e('2br', 3, true));

  const sizes = ['studio', '1br', '2br', '3br', '4br+', 'office'];
  const drift: string[] = [];
  for (const size of sizes) for (const crew of crewOptions(size as never)) {
    const x = e(size, crew);
    if (x.starting.total !== localStartingPrice(size as never, crew)) drift.push(`${size}/${crew}`);
    if (x.starting.total > x.typical.total) drift.push(`${size}/${crew} starts above typical`);
    if (x.differs !== (estimateNote(size as never, 'local', x.starting.hours, x.typical.hours) !== '')) drift.push(`${size}/${crew} note`);
  }
  check('every size: the starting price is the published "from", and a gap is explained', drift.length === 0, drift);

  const walkUp = calculatePricing({
    moveType: 'local', estimatedDistance: 0, fromCity: 'Hollywood', toCity: 'Hollywood', fromState: 'FL', toState: 'FL',
    inventory: { ...inventory, homeSize: '2br', crewSize: 3, hasStairs: true, stairsFlights: 2 }, addons,
  });
  check('drive time and stairs go into both figures',
    walkUp.starting?.hours === 4.25 && walkUp.estimatedHours === 4.75 && walkUp.accessFee === 75
      && walkUp.starting.total === Math.round(179 * 4.25) + 179 + 75, walkUp);

  // Source scan: the calculators may not go back to computing their own "from".
  const own = ['src/components/home/HeroSection.tsx', 'src/components/quote/Step2_HomeSize.tsx']
    .filter((f) => { const s = readFileSync(f, 'utf8'); return !s.includes('sizeEstimate(') || /localStartingPrice|packingStartingPrice/.test(s); });
  check('homepage and the quote form use sizeEstimate()', own.length === 0, own);
  // /ru shows the homepage's own card since 2026-12-18, so it may hold no price code at all.
  const ru = readFileSync('src/app/ru/page.tsx', 'utf8');
  check('/ru renders the shared estimate card and computes nothing itself',
    ru.includes('<HeroSection locale="ru"') && !/lib\/pricing'|sizeEstimate|localStartingPrice|packingStartingPrice|\$\d/.test(ru));
}

console.log('\n[holiday copy] the deadline has its year and the offer leaves on time');
{
  const year = HOLIDAY_SPECIAL.bookBy.slice(0, 4);
  check('deadline in English, Russian and Ukrainian',
    holidayDeadline('en') === 'January 15, 2027' && holidayDeadline('ru') === '15 января 2027' && holidayDeadline('ua') === '15 січня 2027',
    [holidayDeadline('en'), holidayDeadline('ru'), holidayDeadline('ua')]);
  check('the year comes from bookBy', holidayUntil('en').endsWith(year), holidayUntil('en'));
  check('offer on: the sentence and the FAQ name it', holidaySentence('en', true, true).includes(year)
    && homeFaqs(true)[0].a.includes('$499') && homeFaqsRu(true)[0].a.includes('$499'), homeFaqs(true)[0].a);
  const after = [holidaySentence('en', true, false), holidaySentence('ru', true, false), holidaySentence('ua', true, false),
    offerDescription(false), homeFaqs(false)[0].a, homeFaqsRu(false)[0].a];
  check('offer over: nothing names it', after.every((t) => !/\$499|holiday special|праздничн|святков|2027/i.test(t)), after);
  check('offer over: schema text states the regular minimum', offerDescription(false).includes('regular minimum') && offerDescription(false).includes('$516'), offerDescription(false));
}

console.log(failed === 0 ? '\nALL PASS' : `\n${failed} FAILURE(S)`);
process.exit(failed === 0 ? 0 : 1);

/**
 * Every published price, derived — never typed.
 *
 * The same six-row table lived in three places: APARTMENT_TOTALS in
 * /pricing, APARTMENT_TOTALS again in /ru/pricing, and TOTALS in CostPage,
 * which renders on nineteen pages in three languages. All three carried the
 * dollar ranges as strings, and /pricing carried a four-line comment spelling
 * out the arithmetic that produced them — a comment is not a calculation.
 *
 * This module holds no numbers of its own. If a value cannot be computed from
 * src/lib/pricing.ts it does not belong here, and if the rate card moves, every
 * table, badge and schema offer moves with it in one commit.
 *
 * What it deliberately does NOT do is reach into the prose in cities*.ts,
 * costPages.ts or blog.ts, where the same figures appear about 230 more times
 * inside sentences in three languages. Templating those would be 230 edits in
 * grammatical positions no one here can proofread in Ukrainian, and it would
 * not have caught a single defect this pass found — "$129 per hour each" and
 * "$229/hr" both survive token substitution untouched. The claims-guard rule
 * `undeclared-rate` covers them instead: it fails the build on an hourly figure
 * that is not one of ours, which is the propagation mechanism that actually
 * works, because it makes a human re-read the sentence.
 */
import { HOURLY_RATE, TRUCK_FEE, MIN_HOURS, PACKING_HOURLY_RATE, CREW_SIZES, HOLIDAY_SPECIAL, HOLIDAY_STEP_FEE, holidayActive, minInvoice } from './pricing';
import type { CrewSize, HomeSize } from '@/types';
import { stairsCopy } from './data/policies';

export type CopyLocale = 'en' | 'ru' | 'ua';

/** What a job costs: hours at the crew's rate, plus that crew's truck for the day. */
export const jobTotal = (hours: number, crew: CrewSize): number =>
  Math.round(hours * HOURLY_RATE[crew] + TRUCK_FEE[crew]);

/**
 * The published size bands. Hours and crew are the editorial judgement; the
 * money is arithmetic. A band can span two crew sizes — a 2-bedroom is quoted
 * low with two movers and high with three — so each end names its own.
 */
interface Band {
  key: string;
  hoursLow: number;
  hoursHigh: number;
  crewLow: CrewSize;
  crewHigh: CrewSize;
  /** True where the high end is open-ended, e.g. a whole house. */
  openEnded?: boolean;
}

const BANDS: Band[] = [
  { key: 'studio', hoursLow: 3,  hoursHigh: 4,  crewLow: 2, crewHigh: 2 },
  { key: '1br',    hoursLow: 3,  hoursHigh: 5,  crewLow: 2, crewHigh: 2 },
  { key: '2br',    hoursLow: 4,  hoursHigh: 6,  crewLow: 2, crewHigh: 3 },
  { key: '3br',    hoursLow: 6,  hoursHigh: 8,  crewLow: 3, crewHigh: 3 },
  { key: '4br',    hoursLow: 8,  hoursHigh: 12, crewLow: 3, crewHigh: 3, openEnded: true },
  { key: 'office', hoursLow: 6,  hoursHigh: 9,  crewLow: 3, crewHigh: 3 },
];

const money = (n: number): string => `$${n.toLocaleString('en-US')}`;

/** "$645–$1,253", or "$1,611–$2,327+" where the band is open-ended. */
export function bandRange(key: string): string {
  const b = BANDS.find((x) => x.key === key);
  if (!b) throw new Error(`bandRange("${key}"): no such band`);
  const low = jobTotal(b.hoursLow, b.crewLow);
  const high = jobTotal(b.hoursHigh, b.crewHigh);
  return `${money(low)}–${money(high)}${b.openEnded ? '+' : ''}`;
}

/** "3–4" — the hours, without a unit, so each locale adds its own word. */
export function bandHours(key: string): string {
  const b = BANDS.find((x) => x.key === key);
  if (!b) throw new Error(`bandHours("${key}"): no such band`);
  return `${b.hoursLow}–${b.hoursHigh}`;
}

/** "2" or "2–3" — the crew, likewise unitless. */
export function bandCrew(key: string): string {
  const b = BANDS.find((x) => x.key === key);
  if (!b) throw new Error(`bandCrew("${key}"): no such band`);
  return b.crewLow === b.crewHigh ? `${b.crewLow}` : `${b.crewLow}–${b.crewHigh}`;
}

export const BAND_KEYS = BANDS.map((b) => b.key);

/** "$129/hr", for a badge or a table cell. */
export const rate = (crew: CrewSize): string => `$${HOURLY_RATE[crew]}/hr`;
export const packingRate = (crew: CrewSize): string => `$${PACKING_HOURLY_RATE[crew]}/hr`;

/**
 * The offer description in the root layout's JSON-LD, which had all three rates
 * and the minimum typed into one string.
 */
export function offerDescription(holidayOn: boolean = holidayActive()): string {
  const rates = CREW_SIZES.map((c) => `${c} movers $${HOURLY_RATE[c]}/hour`).join(', ');
  return (
    `Local moving in South Florida billed by the hour: ${rates}. ` +
    `A ${MIN_HOURS}-hour minimum, then 15-minute increments. ` +
    `The truck is its own line at the same daily figure as the crew rate ` +
    `($${TRUCK_FEE[2]}, $${TRUCK_FEE[3]}, $${TRUCK_FEE[4]}). ` +
    'Nothing is added for weekends, high season, fuel or elevators. ' +
    stairsCopy('en') + ' ' +
    (holidaySentence('en', true, holidayOn) || `The regular minimum with 2 movers and the truck is $${minInvoice(2)}.`)
  );
}

/**
 * Why the starting price and the typical estimate are two figures. Both are
 * published: the price pages give the band, the quote confirmation the typical
 * hours. Empty where the two are the same.
 */
export function estimateNote(
  size: HomeSize, kind: 'local' | 'packing-only', startHours: number, typicalHours: number,
  locale: 'en' | 'ru' = 'en', driveHours = 0,
): string {
  if (startHours === typicalHours) return '';
  const band = size === 'office' ? null : bandHours(size === '4br+' ? '4br' : size);
  if (locale === 'ru') {
    const usual = kind === 'local' && band ? `Обычно такой переезд занимает ${band} ч. ` : '';
    return `${usual}Стартовая цена считает ${startHours} ч, типичный расчёт ${typicalHours} ч.`;
  }
  const usual = kind === 'local' && band ? `A move this size usually takes ${band} hours${driveHours > 0 ? ` plus ${driveHours} h of driving` : ''}. ` : '';
  return `${usual}The starting price covers ${startHours} hours, the typical estimate ${typicalHours}.`;
}

/**
 * The booking deadline with its year, written from HOLIDAY_SPECIAL.bookBy.
 * "January 15" was typed by hand in seven files until 2026-12-18, without the
 * year; claims-guard rule `holiday-date-literal` fails the build on a new one.
 */
export function holidayDeadline(locale: CopyLocale = 'en'): string {
  const tag = { en: 'en-US', ru: 'ru-RU', ua: 'uk-UA' }[locale];
  return new Intl.DateTimeFormat(tag, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(`${HOLIDAY_SPECIAL.bookBy}T12:00:00Z`))
    .replace(/\s+/g, ' ').replace(/ [гр]\.$/, '');
}

/** "Book by January 15, 2027", without a full stop. */
export function holidayUntil(locale: CopyLocale = 'en'): string {
  const lead = { en: 'Book by', ru: 'Бронируйте до', ua: 'Бронюйте до' }[locale];
  return `${lead} ${holidayDeadline(locale)}`;
}

/**
 * The holiday special in words, three languages, every figure from pricing.ts.
 * Owner, 2026-12-15, EN wording: «Holiday Special: $499 for the first 3 hours.
 * 2 movers + 1 truck. Best for studios and small 1-bedroom moves. Book by
 * January 15.» The date is for booking, not for the move. Used by the homepage
 * coupon, /pricing, the FAQs and the price text that AI assistants read.
 */
export interface HolidayCopy {
  title: string;      // "Holiday Special: $499 for the first 3 hours."
  crew: string;       // "2 movers + 1 truck."
  best: string;       // "Best for studios and small 1-bedroom moves."
  bookBy: string;     // "Book by January 15."
  after: string;      // after 3 h: $129/hr in 15-minute steps ($32.25)
  extras: string;     // truck included, paid parking extra if needed
  bigger: string;     // larger homes / packing: written estimate
  crewOnly: string;   // 2 movers only; 3 movers $179/hr regular terms
  standard: string;   // $516 is the regular 2-mover minimum outside the offer
}

export function holidayCopy(locale: CopyLocale = 'en'): HolidayCopy {
  const { price, hours, crew } = HOLIDAY_SPECIAL;
  const r2 = HOURLY_RATE[crew];
  const r3 = HOURLY_RATE[3];
  const step = HOLIDAY_STEP_FEE.toFixed(2);
  const std = minInvoice(crew);
  if (locale === 'ru') return {
    title: `Праздничная акция: $${price} за первые ${hours} часа.`,
    crew: `${crew} грузчика + 1 трак.`,
    best: 'Лучше всего для студий и небольших однокомнатных квартир.',
    bookBy: `Забронируйте до ${holidayDeadline('ru')}.`,
    after: `После первых ${hours} часов: $${r2}/час с шагом 15 минут ($${step}).`,
    extras: 'Трак уже включён; платная парковка, если нужна, оплачивается отдельно.',
    bigger: 'Для больших домов и переездов с упаковкой пришлём письменный расчёт.',
    crewOnly: `Акция только для бригады из ${crew} грузчиков; 3 грузчика по $${r3}/час на обычных условиях.`,
    standard: `Вне акции минимальный заказ с ${crew} грузчиками и траком стоит $${std}.`,
  };
  if (locale === 'ua') return {
    title: `Святкова акція: $${price} за перші ${hours} години.`,
    crew: `${crew} вантажники + 1 трак.`,
    best: 'Найкраще для студій і невеликих квартир з однією спальнею.',
    bookBy: `Забронюйте до ${holidayDeadline('ua')}.`,
    after: `Після перших ${hours} годин: $${r2}/год кроками по 15 хвилин ($${step}).`,
    extras: 'Трак уже включено; платне паркування, якщо потрібне, оплачується окремо.',
    bigger: 'Для великих будинків і переїздів з пакуванням надішлемо письмовий розрахунок.',
    crewOnly: `Акція лише для бригади з ${crew} вантажників; 3 вантажники — $${r3}/год на звичайних умовах.`,
    standard: `Поза акцією мінімальне замовлення з ${crew} вантажниками й траком коштує $${std}.`,
  };
  return {
    title: `Holiday Special: $${price} for the first ${hours} hours.`,
    crew: `${crew} movers + 1 truck.`,
    best: 'Best for studios and small 1-bedroom moves.',
    bookBy: `${holidayUntil('en')}.`,
    after: `After the first ${hours} hours: $${r2}/hr in 15-minute steps ($${step}).`,
    extras: 'The truck is included; paid parking, if needed, is extra.',
    bigger: 'Larger homes or moves with packing: ask for a written estimate.',
    crewOnly: `The special is for ${crew} movers only; 3 movers stay at $${r3}/hr on regular terms.`,
    standard: `Outside the special, the minimum with ${crew} movers and the truck is $${std}.`,
  };
}

/**
 * The whole offer as one paragraph, for FAQ answers, llms.txt and schema text.
 * Empty once the booking deadline has passed, so no caller can keep quoting it.
 */
export function holidaySentence(locale: CopyLocale = 'en', withStandard = true, holidayOn: boolean = holidayActive()): string {
  if (!holidayOn) return '';
  const c = holidayCopy(locale);
  return [c.title, c.crew, c.best, c.bookBy, c.after, c.extras, c.bigger, c.crewOnly, withStandard ? c.standard : '']
    .filter(Boolean).join(' ');
}

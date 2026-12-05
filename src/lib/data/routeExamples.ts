/**
 * Worked cost examples for common city-to-city moves, one page each under
 * /moving-cost/<from>-to-<to>.
 *
 * Owner, 2026-12-03: "делай примеры". These are calculations, not stories: every
 * figure on the page comes from calculatePricing() in src/lib/pricing.ts, the
 * same function the calculator and the quote wizard use, so a rate change moves
 * these pages with it and nothing here can drift from the rate card. The pages
 * say plainly that they are examples and that the written estimate decides.
 *
 * Add a pair only if both cities are in the distance table and the leg is under
 * LONG_DISTANCE_THRESHOLD_MILES; routeExampleRows() throws otherwise, so a pair
 * the calculator cannot price fails the build instead of printing a guess.
 */
import { calculatePricing, HOURLY_RATE } from '@/lib/pricing';
import type { CrewSize, HomeSize } from '@/types';

/** When the route pages' content last changed: sitemap and dateModified both read it. Bump on a rate or copy change. */
export const ROUTE_EXAMPLES_UPDATED = '2026-12-04';

export interface RouteExample {
  slug: string;
  from: string;
  to: string;
  /** City pages to link, when the site has one for that end. */
  fromPage?: string;
  toPage?: string;
}

export const ROUTE_EXAMPLES: RouteExample[] = [
  { slug: 'sunny-isles-beach-to-hollywood', from: 'Sunny Isles Beach', to: 'Hollywood', fromPage: '/sunny-isles-movers', toPage: '/hollywood-movers' },
  { slug: 'aventura-to-fort-lauderdale', from: 'Aventura', to: 'Fort Lauderdale', fromPage: '/aventura-movers', toPage: '/fort-lauderdale-movers' },
  { slug: 'miami-beach-to-brickell', from: 'Miami Beach', to: 'Brickell', fromPage: '/miami-beach-movers', toPage: '/brickell-movers' },
  { slug: 'brickell-to-aventura', from: 'Brickell', to: 'Aventura', fromPage: '/brickell-movers', toPage: '/aventura-movers' },
  { slug: 'hallandale-beach-to-miami-beach', from: 'Hallandale Beach', to: 'Miami Beach', fromPage: '/hallandale-beach-movers', toPage: '/miami-beach-movers' },
  { slug: 'hollywood-to-boca-raton', from: 'Hollywood', to: 'Boca Raton', fromPage: '/hollywood-movers', toPage: '/boca-raton-movers' },
  { slug: 'fort-lauderdale-to-boca-raton', from: 'Fort Lauderdale', to: 'Boca Raton', fromPage: '/fort-lauderdale-movers', toPage: '/boca-raton-movers' },
  { slug: 'aventura-to-sunny-isles-beach', from: 'Aventura', to: 'Sunny Isles Beach', fromPage: '/aventura-movers', toPage: '/sunny-isles-movers' },
  { slug: 'miami-to-fort-lauderdale', from: 'Miami', to: 'Fort Lauderdale', fromPage: '/miami-movers', toPage: '/fort-lauderdale-movers' },
  { slug: 'coral-gables-to-brickell', from: 'Coral Gables', to: 'Brickell', fromPage: '/coral-gables-movers', toPage: '/brickell-movers' },
  { slug: 'pembroke-pines-to-hollywood', from: 'Pembroke Pines', to: 'Hollywood', fromPage: '/pembroke-pines-movers', toPage: '/hollywood-movers' },
  { slug: 'north-miami-beach-to-hollywood', from: 'North Miami Beach', to: 'Hollywood', fromPage: '/north-miami-beach-movers', toPage: '/hollywood-movers' },
  { slug: 'boca-raton-to-delray-beach', from: 'Boca Raton', to: 'Delray Beach', fromPage: '/boca-raton-movers', toPage: '/delray-beach-movers' },
  { slug: 'weston-to-fort-lauderdale', from: 'Weston', to: 'Fort Lauderdale', fromPage: '/weston-movers', toPage: '/fort-lauderdale-movers' },
  { slug: 'miami-beach-to-aventura', from: 'Miami Beach', to: 'Aventura', fromPage: '/miami-beach-movers', toPage: '/aventura-movers' },
];

export const HOME_SIZE_LABEL: Record<'studio' | '1br' | '2br' | '3br', string> = {
  studio: 'Studio',
  '1br': 'One bedroom',
  '2br': 'Two bedrooms',
  '3br': 'Three bedrooms',
};

export const HOME_SIZE_LABEL_RU: Record<keyof typeof HOME_SIZE_LABEL, string> = {
  studio: 'Студия',
  '1br': 'Одна спальня',
  '2br': 'Две спальни',
  '3br': 'Три спальни',
};

/**
 * Russian city names for the /ru/moving-cost pages, with the two cases a title
 * needs: «из Авентуры» (genitive) and «в Авентуру» (accusative), plus «в
 * Авентуре» for the body. Nominatives match cityNames.ts. Names ending in -Бич,
 * -Пайнс, -Гейблс and Майами do not decline in Russian.
 */
export interface CityRu { nom: string; gen: string; acc: string; loc: string }
const CITY_RU: Record<string, CityRu> = {
  'Sunny Isles Beach': { nom: 'Санни-Айлс-Бич', gen: 'Санни-Айлс-Бич', acc: 'Санни-Айлс-Бич', loc: 'Санни-Айлс-Бич' },
  'Hollywood':         { nom: 'Голливуд', gen: 'Голливуда', acc: 'Голливуд', loc: 'Голливуде' },
  'Aventura':          { nom: 'Авентура', gen: 'Авентуры', acc: 'Авентуру', loc: 'Авентуре' },
  'Fort Lauderdale':   { nom: 'Форт-Лодердейл', gen: 'Форт-Лодердейла', acc: 'Форт-Лодердейл', loc: 'Форт-Лодердейле' },
  'Miami Beach':       { nom: 'Майами-Бич', gen: 'Майами-Бич', acc: 'Майами-Бич', loc: 'Майами-Бич' },
  'Brickell':          { nom: 'Брикелл', gen: 'Брикелла', acc: 'Брикелл', loc: 'Брикелле' },
  'Hallandale Beach':  { nom: 'Халландейл-Бич', gen: 'Халландейл-Бич', acc: 'Халландейл-Бич', loc: 'Халландейл-Бич' },
  'Boca Raton':        { nom: 'Бока-Ратон', gen: 'Бока-Ратона', acc: 'Бока-Ратон', loc: 'Бока-Ратоне' },
  'Miami':             { nom: 'Майами', gen: 'Майами', acc: 'Майами', loc: 'Майами' },
  'Coral Gables':      { nom: 'Корал-Гейблс', gen: 'Корал-Гейблс', acc: 'Корал-Гейблс', loc: 'Корал-Гейблс' },
  'Pembroke Pines':    { nom: 'Пемброк-Пайнс', gen: 'Пемброк-Пайнс', acc: 'Пемброк-Пайнс', loc: 'Пемброк-Пайнс' },
  'North Miami Beach': { nom: 'Норт-Майами-Бич', gen: 'Норт-Майами-Бич', acc: 'Норт-Майами-Бич', loc: 'Норт-Майами-Бич' },
  'Delray Beach':      { nom: 'Делрей-Бич', gen: 'Делрей-Бич', acc: 'Делрей-Бич', loc: 'Делрей-Бич' },
  'Weston':            { nom: 'Уэстон', gen: 'Уэстона', acc: 'Уэстон', loc: 'Уэстоне' },
  // Not route cities: declined here for the Russian city pages added 2026-12-05.
  'Coconut Grove':     { nom: 'Коконат-Гроув', gen: 'Коконат-Гроув', acc: 'Коконат-Гроув', loc: 'Коконат-Гроув' },
  'Doral':             { nom: 'Дорал', gen: 'Дорала', acc: 'Дорал', loc: 'Дорале' },
  'North Miami':       { nom: 'Норт-Майами', gen: 'Норт-Майами', acc: 'Норт-Майами', loc: 'Норт-Майами' },
  'Dania Beach':       { nom: 'Дания-Бич', gen: 'Дания-Бич', acc: 'Дания-Бич', loc: 'Дания-Бич' },
  'Miramar':           { nom: 'Мирамар', gen: 'Мирамара', acc: 'Мирамар', loc: 'Мирамаре' },
  'Pembroke Park':     { nom: 'Пемброк-Парк', gen: 'Пемброк-Парка', acc: 'Пемброк-Парк', loc: 'Пемброк-Парке' },
  'Lauderdale Lakes':  { nom: 'Лодердейл-Лейкс', gen: 'Лодердейл-Лейкс', acc: 'Лодердейл-Лейкс', loc: 'Лодердейл-Лейкс' },
  'Bal Harbour':       { nom: 'Бал-Харбор', gen: 'Бал-Харбора', acc: 'Бал-Харбор', loc: 'Бал-Харборе' },
  'Coral Springs':     { nom: 'Корал-Спрингс', gen: 'Корал-Спрингс', acc: 'Корал-Спрингс', loc: 'Корал-Спрингс' },
  'Sunrise':           { nom: 'Санрайз', gen: 'Санрайза', acc: 'Санрайз', loc: 'Санрайзе' },
  'Boynton Beach':     { nom: 'Бойнтон-Бич', gen: 'Бойнтон-Бич', acc: 'Бойнтон-Бич', loc: 'Бойнтон-Бич' },
};

/** Russian forms of a route city; throws on a city added to ROUTE_EXAMPLES without them. */
export function cityRu(city: string): CityRu {
  const c = CITY_RU[city];
  if (!c) throw new Error(`routeExamples: no Russian name for "${city}", add it to CITY_RU`);
  return c;
}

/** The Russian city page for an English one, where the site has it. */
export const ruCityPage = (enPage?: string): string | undefined =>
  enPage && RU_CITY_PAGES.has(enPage) ? `/ru${enPage}` : undefined;
const RU_CITY_PAGES = new Set([
  '/miami-movers', '/sunny-isles-movers', '/hallandale-beach-movers', '/hollywood-movers', '/aventura-movers',
  '/fort-lauderdale-movers', '/miami-beach-movers', '/north-miami-beach-movers', '/pembroke-pines-movers',
  '/weston-movers', '/boca-raton-movers', '/delray-beach-movers',
  '/brickell-movers', '/coral-gables-movers',
]);

export interface RouteExampleRow {
  size: keyof typeof HOME_SIZE_LABEL;
  crew: CrewSize;
  hours: number;
  hourlyRate: number;
  labor: number;
  truck: number;
  total: number;
}

export interface RouteExampleFigures {
  miles: number;
  driveMinutes: number;
  driveHours: number;
  rows: RouteExampleRow[];
}

const NO_ADDONS = {
  packingService: false, unpackingService: false, furnitureAssembly: false,
  storageMonths: 0, autoTransport: false, artHandling: false, climateControlled: false,
};

/** Figures for one route, straight from calculatePricing(). Elevator or ground floor, no packing, no stairs. */
export function routeExampleFigures(r: RouteExample): RouteExampleFigures {
  const sizes = Object.keys(HOME_SIZE_LABEL) as RouteExampleRow['size'][];
  let miles = 0, driveMinutes = 0, driveHours = 0;
  const rows = sizes.map((size) => {
    const p = calculatePricing({
      moveType: 'local',
      estimatedDistance: 0,
      fromCity: r.from,
      toCity: r.to,
      fromState: 'FL',
      toState: 'FL',
      inventory: {
        homeSize: size as HomeSize, crewSize: 2, bedrooms: 0, bathrooms: 1, estimatedBoxes: 0,
        specialItems: [], hasElevator: true, hasStairs: false, stairsFlights: 0,
        isHighRise: false, needsCOI: false,
      } as unknown as Parameters<typeof calculatePricing>[0]['inventory'],
      addons: NO_ADDONS,
    });
    if (p.quoteMode !== 'priced' || !p.distanceConfirmed) {
      throw new Error(`routeExamples: ${r.slug} is not priced by the calculator (${p.quoteMode})`);
    }
    miles = p.travelMiles ?? 0; driveMinutes = p.travelMinutes ?? 0; driveHours = p.travelHours ?? 0;
    return {
      size,
      crew: p.crewSize as CrewSize,
      hours: p.estimatedHours,
      hourlyRate: HOURLY_RATE[p.crewSize as CrewSize],
      labor: p.laborRate,
      truck: p.truckFee,
      total: p.total,
    };
  });
  return { miles, driveMinutes, driveHours, rows };
}

export const getRouteExample = (slug: string): RouteExample | undefined =>
  ROUTE_EXAMPLES.find((r) => r.slug === slug);

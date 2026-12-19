import Link from 'next/link';
import { cityPageNode, serviceNode, faqNode, breadcrumbNode, ld } from '@/lib/seo/schema';
import { THUMBTACK_QUOTES } from '@/lib/data/thumbtackQuotes';
import { THUMBTACK, GOOGLE_BUSINESS } from '@/lib/data/credentials';
import { GOOGLE_REVIEWS } from '@/lib/data/googleReviews';
import Image from 'next/image';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import CTABanner from '@/components/home/CTABanner';
import MobileStickyBar from '@/components/ui/MobileStickyBar';
import Button from '@/components/ui/Button';
import AnimateIn from '@/components/ui/AnimateIn';
import { Phone, Shield, Award, CheckCircle, MapPin, ArrowRight, Clock } from 'lucide-react';
import { sameDayCopy } from '@/lib/data/policies';
import { CITIES, type CityData } from '@/lib/data/cities';
import { RU_NAMES, UA_NAMES } from '@/lib/data/cityNames';
import { CITIES_RU } from '@/lib/data/citiesRu';
import { CITIES_UA } from '@/lib/data/citiesUa';
import { COST_PAGES, COST_PAGES_RU, COST_PAGES_UA , EXTERNAL_COST_PAGES } from '@/lib/data/costPages';
import { HOURLY_RATE, MIN_HOURS, OFFICE_MIN_CREW, STARTING_HOURS, localStartingPrice } from '@/lib/pricing';
import { bandCrew, bandHours, bandRange } from '@/lib/pricingCopy';
import { buildingNotesFor } from '@/lib/data/buildingNotes';
import { BLOG_POSTS } from '@/lib/data/blog';
import { casesForCity, CASE_KIND_LABEL } from '@/lib/data/caseLinks';
import { projectsForCity } from '@/lib/data/projects';
import RecentProjects from '@/components/projects/RecentProjects';
import { ROUTE_EXAMPLES, cityRu } from '@/lib/data/routeExamples';

// Russian headings name the city in Russian: "Авентура" and "в Авентуре".
const ruNom = (c: CityData) => RU_NAMES[c.slug.replace(/^ru\//, '')] ?? c.name;
const ruLocOf = (c: CityData) => { try { return cityRu(c.name).loc; } catch { return ruNom(c); } };


/**
 * Three of the Google reviews for a city page, chosen by the page's slug so
 * neighbouring pages do not all print the same three. Deterministic: the same
 * page always shows the same reviews.
 */
function googleReviewsFor(slug: string, n = 3) {
  let h = 0;
  for (const ch of slug) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const start = h % GOOGLE_REVIEWS.length;
  return Array.from({ length: Math.min(n, GOOGLE_REVIEWS.length) }, (_, i) => GOOGLE_REVIEWS[(start + i) % GOOGLE_REVIEWS.length]);
}

const SERVICES = {
  en: [
    { href: '/services/residential-moving',  label: 'High-Rise & Residential', desc: 'Condos, apartments, and homes of every size.' },
    { href: '/quote', label: 'Single-Item & Furniture Delivery', desc: 'Pickup, wrap and placement by the same insured crews.' },
    { href: '/services/office-commercial',   label: 'Office & Commercial',     desc: 'Minimal downtime, maximum precision.' },
    { href: '/services/specialty-items',     label: 'Fine Art & Specialty',    desc: 'Custom crating, padding and rigging for high-value items.' },
    { href: '/services/storage-solutions',   label: 'Storage',                 desc: 'Short-term and monthly storage, booked for you.' },
    { href: '/packing-services',             label: 'Packing',                desc: 'Full or partial packing, materials supplied.' },
  ],
  ru: [
    { href: '/services/residential-moving',  label: 'Квартиры и высотки',      desc: 'Кондо, апартаменты и дома любого размера.' },
    { href: '/quote', label: 'Доставка мебели и вещей',          desc: 'Заберём, упакуем и поднимем — те же застрахованные бригады.' },
    { href: '/services/office-commercial',   label: 'Офисы и бизнес',          desc: 'Минимальный простой, максимальная точность.' },
    { href: '/services/specialty-items',     label: 'Искусство и антиквариат', desc: 'Готовим к отправке: упаковка, ящик под вещь, фото; везут партнёры.' },
    { href: '/services/storage-solutions',   label: 'Хранение',                desc: 'Краткосрочное и помесячное хранение вещей.' },
    { href: '/packing-services',             label: 'Упаковка',                desc: 'Полная или частичная упаковка, материалы наши.' },
  ],
  ua: [
    { href: '/services/residential-moving',  label: 'Квартири та висотки',     desc: 'Кондо, апартаменти й будинки будь-якого розміру.' },
    { href: '/quote', label: 'Доставка меблів і речей',          desc: 'Заберемо, запакуємо й піднімемо — ті самі застраховані бригади.' },
    { href: '/services/office-commercial',   label: 'Офіси та бізнес',         desc: 'Мінімальний простій, максимальна точність.' },
    { href: '/services/specialty-items',     label: 'Мистецтво й антикваріат', desc: 'Готуємо до відправлення: пакування, ящик під річ, фото; везуть партнери.' },
    { href: '/services/storage-solutions',   label: 'Зберігання',              desc: 'Короткострокове та помісячне зберігання речей.' },
    { href: '/packing-services',             label: 'Пакування',               desc: 'Повне або часткове пакування, матеріали наші.' },
  ],
} as const;

// [TODO: Evgenii] add the FDACS IM# here once you send it — a published Florida
// mover registration number is the strongest trust signal on a city page.
const TRUST = {
  en: [
    { icon: Shield, label: '$129/hr · 2 movers · 3-hr minimum' },
    { icon: Award,  label: 'Owner-led — the WhatsApp number reaches Evgenii' },
    { icon: CheckCircle, label: 'COI issued within 24 hours, no charge' },
    { icon: MapPin, label: 'Based in Hollywood · Russian & English' },
    { icon: Clock,  label: sameDayCopy('en', 'short') },
  ],
  ru: [
    { icon: Shield, label: 'От $129/час · 2 грузчика · минимум 3 часа' },
    { icon: Award,  label: 'Владелец на связи — WhatsApp 786-305-1844' },
    { icon: CheckCircle, label: 'COI для здания за 24 часа, бесплатно' },
    { icon: MapPin, label: 'База в Голливуде · русский и английский' },
    { icon: Clock,  label: sameDayCopy('ru', 'short') },
  ],
  ua: [
    { icon: Shield, label: 'Від $129/год · 2 вантажники · мінімум 3 години' },
    { icon: Award,  label: 'Власник на звʼязку — WhatsApp 786-305-1844' },
    { icon: CheckCircle, label: 'COI для будинку за 24 години, безкоштовно' },
    { icon: MapPin, label: 'База в Голлівуді · відповідаємо російською або англійською' },
    { icon: Clock,  label: sameDayCopy('ua', 'short') },
  ],
} as const;

// Nearby city pages, so each city page has lateral links instead of being a
// dead end. Ordered by geography; the current city is filtered out at render.


// Which cities have a Russian page — read from the Russian data itself rather
// than kept as a second hand-maintained list that drifts out of step with it.
const RU_CITY_SLUGS = new Set(CITIES_RU.map((c) => c.slug.replace(/^ru\//, '')));
const UA_CITY_SLUGS = new Set(CITIES_UA.map((c) => c.slug.replace(/^ua\//, '')));

/**
 * The cities we serve, ordered roughly south to north.
 *
 * South Florida is a coastal strip, so a single ordinal is enough to say which
 * cities sit next to which. This is deliberately NOT the pricing module's
 * CITY_COORDS table: that one silently returns 15 miles for any city it does
 * not know, which put Boynton Beach's "nearby" links in Coral Gables, forty
 * miles away. Ordering has no business depending on a lookup that fails quietly.
 */
const SOUTH_TO_NORTH = [
  'coconut-grove-movers',
  'coral-gables-movers',
  'brickell-movers',
  'miami-movers',
  'miami-beach-movers',
  'doral-movers',
  'north-miami-movers',
  'north-miami-beach-movers',
  'bal-harbour-movers',
  'sunny-isles-movers',
  'aventura-movers',
  'hallandale-beach-movers',
  'pembroke-park-movers',
  'hollywood-movers',
  'dania-beach-movers',
  'miramar-movers',
  'pembroke-pines-movers',
  'weston-movers',
  'fort-lauderdale-movers',
  'lauderdale-lakes-movers',
  'sunrise-movers',
  'coral-springs-movers',
  'boca-raton-movers',
  'delray-beach-movers',
  'boynton-beach-movers',
];

/**
 * The nearest other cities we serve, closest first.
 *
 * With nineteen city pages, listing every one of them on every page is a link
 * dump that helps nobody. A reader on the Boynton Beach page is shown Delray
 * and Boca, not Coconut Grove.
 */
function nearbyCities(current: CityData, limit = 8) {
  // Both locale prefixes. Only "ru/" was stripped, so a Ukrainian page never
  // found itself in the order: it listed its own city under "nearby" and the
  // rest came out in file order instead of by distance.
  const currentSlug = current.slug.replace(/^(?:ru|ua)\//, '');
  const here = SOUTH_TO_NORTH.indexOf(currentSlug);
  const rank = (slug: string) => {
    const i = SOUTH_TO_NORTH.indexOf(slug);
    // A city missing from the order sorts last rather than pretending to be adjacent.
    if (i < 0 || here < 0) return Number.MAX_SAFE_INTEGER;
    return Math.abs(i - here);
  };
  return CITIES.filter((c) => c.slug !== currentSlug)
    .map((c) => ({ city: c, d: rank(c.slug) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, limit)
    .map(({ city }) => ({
      slug: city.slug,
      en: city.name,
      ru: RU_NAMES[city.slug] ?? city.name,
      ua: UA_NAMES[city.slug] ?? city.name,
    }));
}

/**
 * What each city-page photo actually shows, per language.
 *
 * The alt used to be "Professional movers in {city}", built from the page's
 * city. Three aerial coastline photos serve 41 city pages, so the alt named a
 * city the photo does not show and described movers that are not in it. Alt
 * text describes the image; the page's city lives in its headings. A city photo
 * with no entry here fails the build rather than shipping a made-up alt.
 */
const PHOTO_ALT: Record<string, { en: string; ru: string; ua: string }> = {
  '/images/Real/Miami-hd.jpg': {
    en: 'Aerial view of beachfront high-rises along the Atlantic coast in South Florida',
    ru: 'Вид сверху на высотки вдоль атлантического побережья Южной Флориды',
    ua: 'Вид згори на висотки вздовж атлантичного узбережжя Південної Флориди',
  },
  '/images/Real/Fort-Lauderdale-hd.jpg': {
    en: 'Aerial view of the beach, oceanfront towers and the Intracoastal Waterway in South Florida',
    ru: 'Вид сверху на пляж, башни у океана и Внутрибережный канал в Южной Флориде',
    ua: 'Вид згори на пляж, вежі біля океану та Внутрішньоприбережний канал у Південній Флориді',
  },
  '/images/Real/Boca-Raton-hd.jpg': {
    en: 'Aerial view of a palm-lined boulevard, waterfront towers and the ocean in South Florida',
    ru: 'Вид сверху на бульвар с пальмами, башни у воды и океан в Южной Флориде',
    ua: 'Вид згори на бульвар із пальмами, вежі біля води та океан у Південній Флориді',
  },
  '/images/Real/2-hd.jpg': {
    en: 'Moving truck packed floor to ceiling with labelled boxes and shrink-wrapped furniture',
    ru: 'Кузов грузовика, загруженный до потолка подписанными коробками и мебелью в стрейч-плёнке',
    ua: 'Кузов вантажівки, завантажений до стелі підписаними коробками та меблями в стрейч-плівці',
  },
  '/images/Real/4-hd.jpg': {
    en: 'Room with stacked moving boxes and furniture wrapped in plastic and moving pads',
    ru: 'Комната со сложенными коробками и мебелью в плёнке и защитных одеялах',
    ua: 'Кімната зі складеними коробками та меблями в плівці й захисних ковдрах',
  },
  '/images/Real/5-hd.jpg': {
    en: 'Stack of packed boxes on a moving dolly in a building hallway',
    ru: 'Стопка упакованных коробок на тележке в коридоре здания',
    ua: 'Стос запакованих коробок на візку в коридорі будинку',
  },
  '/images/Real/6-hd.jpg': {
    en: 'Cardboard moving boxes stacked against a wall beside a stool with a potted plant',
    ru: 'Картонные коробки у стены рядом с табуретом и цветком в горшке',
    ua: 'Картонні коробки біля стіни поруч із табуретом і вазоном',
  },
  '/images/Real/9-hd.jpg': {
    en: 'Shrink-wrapped furniture and luggage in a high-rise elevator lobby with city views',
    ru: 'Мебель в стрейч-плёнке и чемоданы в лифтовом холле высотки с видом на город',
    ua: 'Меблі в стрейч-плівці та валізи в ліфтовому холі висотки з видом на місто',
  },
  '/images/Real/10-hd.jpg': {
    en: 'Two movers in gloves wrapping an armchair in stretch film',
    ru: 'Двое грузчиков в перчатках оборачивают кресло стрейч-плёнкой',
    ua: 'Двоє вантажників у рукавичках обгортають крісло стрейч-плівкою',
  },
};

function photoAlt(src: string, lang: 'en' | 'ru' | 'ua'): string {
  const alt = PHOTO_ALT[src]?.[lang];
  if (!alt) throw new Error(`CityMoversPage: no alt text for ${src}. Describe the photo in PHOTO_ALT.`);
  return alt;
}

/**
 * Answers to the query variants every English city page is shown for and sits on
 * page two with (GSC, 90 days to 2026-12-05): "moving company <city>", "local
 * movers", "long distance movers <city>", "commercial movers <city>". A city that
 * already answers one of them in its own words keeps its own answer.
 */
function commonFaqs(c: CityData): { q: string; a: string }[] {
  const has = (re: RegExp) => c.faqs.some((f) => re.test(f.q));
  const out: { q: string; a: string }[] = [];
  if (!has(/moving compan/i)) {
    out.push({
      q: `Is Easy Move Florida a local moving company for ${c.name}?`,
      a: `Yes. Easy Move Florida is a Hollywood-based moving company working across Miami-Dade, Broward and Palm Beach counties, ${c.name} included. Local residential moves are billed by the hour: $${HOURLY_RATE[2]} an hour for two movers, $${HOURLY_RATE[3]} for three and $${HOURLY_RATE[4]} for four, with a ${MIN_HOURS}-hour minimum and the truck as its own line. The owner answers the phone himself.`,
    });
  }
  if (!has(/long.distance|out of state|interstate/i)) {
    out.push({
      q: `Do you do long-distance moves from ${c.name}?`,
      a: `Inside Florida, yes. A move from ${c.name} to Orlando, Tampa, Naples or Jacksonville is quoted per job as one written figure, from the volume, the distance and the access at both ends. Interstate moves we do not take: we do not hold the federal authority that carrying household goods across a state line requires, so we refer a licensed carrier, and we can still pack your home before their truck arrives.`,
    });
  }
  if (!has(/office|commercial/i)) {
    out.push({
      q: `Do you handle office and commercial moves in ${c.name}?`,
      a: `Yes. Office moves run evenings and weekends at the same rate, and are never quoted with fewer than ${OFFICE_MIN_CREW} movers: from $${localStartingPrice('office', OFFICE_MIN_CREW).toLocaleString('en-US')} for ${OFFICE_MIN_CREW} movers and ${STARTING_HOURS.office} hours. Send the floor plan or a short video and the building's access rules for a written figure.`,
    });
  }
  return out;
}

const UI = {
  en: {
    heroAlt: (c: CityData) => photoAlt(c.heroImage, 'en'),
    countyLine: (c: CityData) => `${c.county} County · ${c.state}`,
    ctaEstimate: 'Get a FREE Estimate',
    localExpertise: 'Local Moves',
    weKnow: (c: CityData) => `Your ${c.name} moving company`,
    coordinatorPara: (c: CityData) => `Easy Move Florida is a local moving company serving ${c.name}: residential and condo moves, office and commercial moves, packing, and long-distance moves inside Florida. On every ${c.name} move${c.neighborhoods.length >= 2 ? `, from ${c.neighborhoods[0]} to ${c.neighborhoods[c.neighborhoods.length - 1]},` : ''} the owner, Evgenii Romanov, answers the phone himself. Your building's rules, the elevator window and everything that needs protecting are confirmed before move day, and the crew arrives briefed on them, before a single box is loaded.`,
    tags: ['Founder-Led', 'COI Available', 'No Subcontractors', 'Direct: 786-305-1844'],
    whatWeOffer: 'What We Offer',
    everyMove: (c: CityData) => `Moving services in ${c.name}`,
    learnMore: 'Learn More',
    serviceArea: 'Service Area',
    neighborhoods: (c: CityData) => `Neighborhoods We Serve in ${c.name}`,
    dontSee: 'Don’t see your neighborhood?',
    callUs: 'Call us',
    weCover: ' — we likely cover your area.',
    freeEstimate: 'Free Estimate',
    readyToMove: (c: CityData) => `Ready to Move in ${c.name}?`,
    quoteNeeds: 'For a written estimate, send the date, both addresses, the elevator or loading-dock window each building allows, any large or fragile pieces, and whether a building needs a certificate of insurance.',
    commonQuestions: 'Common Questions',
    faqTitle: (c: CityData) => `${c.name} Moving FAQs`,
    reviewsKicker: 'Verified Reviews',
    reviewsTitle: 'What clients say about our crews',
    reviewsNote: (r: number) => `Quoted word-for-word from our Thumbtack profile — ${r} verified reviews, every one from a client Thumbtack confirmed hired us.`,
    reviewsCta: 'Read all reviews on Thumbtack',
    googleTitle: 'On Google',
    googleCta: 'Read them on Google',
    coiLine: 'Property manager? We issue the COI within 24 hours, free — matched to your building\u2019s requirements sheet.',
    coiCta: 'How the COI process works',
    breadcrumbHome: 'Home',
    breadcrumbAreas: 'Service Areas',
    breadcrumbCity: (c: CityData) => `${c.name} Movers`,
  },
  ru: {
    heroAlt: (c: CityData) => photoAlt(c.heroImage, 'ru'),
    countyLine: (c: CityData) => `Округ ${c.county} · ${c.state}`,
    ctaEstimate: 'Бесплатный расчёт',
    localExpertise: 'Ваш район',
    weKnow: (c: CityData) => `Грузчики и муверы в ${ruLocOf(c)}`,
    coordinatorPara: (c: CityData) => `Easy Move Florida это русскоязычная мувинговая компания: грузчики, трак и упаковка для квартирного или офисного переезда в ${ruLocOf(c)} (${c.name}) и грузоперевозки по Флориде. По каждому переезду${c.neighborhoods.length >= 2 ? `, от ${c.neighborhoods[0]} до ${c.neighborhoods[c.neighborhoods.length - 1]},` : ''} на звонки отвечает сам владелец, Евгений Романов: по-русски, напрямую, без колл-центра. Правила здания, окно лифта, требования управляющей компании и то, что нужно беречь особенно, мы узнаём до дня переезда, а не на месте.`,
    tags: ['Русскоязычный владелец', 'COI за 24 часа', 'Без субподрядчиков', 'Прямой телефон: 786-305-1844'],
    whatWeOffer: 'Что мы делаем',
    everyMove: (c: CityData) => `Любой переезд в ${ruLocOf(c)} — наша работа`,
    learnMore: 'Подробнее',
    serviceArea: 'Зона обслуживания',
    neighborhoods: (c: CityData) => `Районы, где работают наши грузчики: ${ruNom(c)}`,
    dontSee: 'Не нашли свой район?',
    callUs: 'Позвоните',
    weCover: ' — скорее всего, мы туда выезжаем.',
    freeEstimate: 'Бесплатная смета',
    readyToMove: (c: CityData) => `Нужны грузчики в ${ruLocOf(c)}?`,
    quoteNeeds: 'Для письменной сметы пришлите дату, оба адреса, окно лифта или погрузочной зоны в каждом здании, крупные и хрупкие вещи и нужен ли зданию сертификат страхования (COI).',
    commonQuestions: 'Частые вопросы',
    faqTitle: (c: CityData) => `Вопросы о переезде и грузчиках: ${ruNom(c)}`,
    reviewsKicker: 'Проверенные отзывы',
    reviewsTitle: 'Что клиенты говорят о наших бригадах',
    reviewsNote: (r: number) => `Дословные цитаты с нашего профиля Thumbtack — ${r} проверенных отзыва, каждый от клиента, чей заказ Thumbtack подтвердил. Оригиналы на английском.`,
    reviewsCta: 'Все отзывы на Thumbtack',
    googleTitle: 'В Google',
    googleCta: 'Все отзывы в Google',
    coiLine: 'Вы управляющий зданием? COI выпускаем за 24 часа, бесплатно — точно по листу требований вашего здания.',
    coiCta: 'Как устроен процесс COI',
    breadcrumbHome: 'Главная',
    breadcrumbAreas: 'Города',
    breadcrumbCity: (c: CityData) => `Грузчики ${ruNom(c)}`,
  },
  // Українська. Мовна точність (власник, 2026-11-09): україномовної бригади
  // не обіцяємо; відповідаємо російською або англійською.
  ua: {
    heroAlt: (c: CityData) => photoAlt(c.heroImage, 'ua'),
    countyLine: (c: CityData) => `Округ ${c.county} · ${c.state}`,
    ctaEstimate: 'Безкоштовний розрахунок',
    localExpertise: 'Ваш район',
    weKnow: (c: CityData) => `Переїзд у ${c.name}`,
    coordinatorPara: (c: CityData) => `Щодо кожного переїзду в ${c.name}${c.neighborhoods.length >= 2 ? `, від ${c.neighborhoods[0]} до ${c.neighborhoods[c.neighborhoods.length - 1]},` : ''} на дзвінки відповідає сам власник, Євгеній Романов. Кошторис і листування ведемо російською або англійською. Правила будинку, вікно ліфта й вимоги менеджменту ми дізнаємося до дня переїзду, а не на місці.`,
    tags: ['Власник на звʼязку', 'COI за 24 години', 'Без субпідрядників', 'Телефон: 786-305-1844'],
    whatWeOffer: 'Що ми робимо',
    everyMove: (c: CityData) => `Будь-який переїзд у ${c.name} — наша робота`,
    learnMore: 'Докладніше',
    serviceArea: 'Зона обслуговування',
    neighborhoods: (c: CityData) => `Райони, які ми обслуговуємо — ${c.name}`,
    dontSee: 'Не знайшли свій район?',
    callUs: 'Зателефонуйте',
    weCover: ' — найімовірніше, ми туди виїжджаємо.',
    freeEstimate: 'Безкоштовний кошторис',
    readyToMove: (c: CityData) => `Переїжджаєте в ${c.name}?`,
    quoteNeeds: 'Для письмового кошторису надішліть дату, обидві адреси, вікно ліфта чи вантажної зони в кожній будівлі, великі та крихкі речі і чи потрібен будівлі сертифікат страхування (COI).',
    commonQuestions: 'Часті питання',
    faqTitle: (c: CityData) => `Питання про переїзд — ${c.name}`,
    reviewsKicker: 'Перевірені відгуки',
    reviewsTitle: 'Що клієнти кажуть про наші бригади',
    reviewsNote: (r: number) => `Дослівні цитати з нашого профілю Thumbtack — ${r} перевірені відгуки, кожен від клієнта, чиє замовлення Thumbtack підтвердив. Оригінали англійською.`,
    reviewsCta: 'Усі відгуки на Thumbtack',
    googleTitle: 'У Google',
    googleCta: 'Усі відгуки в Google',
    coiLine: 'Ви менеджер будинку? COI випускаємо за 24 години, безкоштовно — точно за листом вимог вашого будинку.',
    coiCta: 'Як влаштований процес COI',
    breadcrumbHome: 'Головна',
    breadcrumbAreas: 'Міста',
    breadcrumbCity: (c: CityData) => `Вантажники ${c.name}`,
  },
} as const;

type Locale = keyof typeof UI;

interface Props {
  city: CityData;
  locale?: Locale;
}

const PRICE_ROWS: [string, string, string][] = [
  ['studio', 'Studio', 'Студия'], ['1br', '1 bedroom', '1 спальня'], ['2br', '2 bedrooms', '2 спальни'],
  ['3br', '3 bedrooms', '3 спальни'], ['4br', '4+ bedrooms', '4+ спальни'],
];

export default function CityMoversPage({ city, locale = 'en' }: Props) {
  const t = UI[locale];
  const services = SERVICES[locale];
  // Russian and Ukrainian readers stay in their language: the main button opens
  // the request form at the bottom of the page (CTABanner, id "zayavka"), not
  // the English-only wizard it led to until 2026-10-11.
  const quoteHref = locale === 'en' ? '/quote' : '#zayavka';
  const trust = TRUST[locale];
  const isRu = locale === 'ru';
  const isUa = locale === 'ua';
  // The cost page for this city in the same language as this page. A Russian
  // city page must link to the Russian cost page rather than send the reader
  // into English mid-journey; where no localised cost page exists yet, the
  // lookup simply finds nothing and the link is not rendered.
  const costSource = isRu ? COST_PAGES_RU : isUa ? COST_PAGES_UA : COST_PAGES;
  const costPage = costSource.find((c) => c.citySlug === city.slug)
    ?? (isRu || isUa ? undefined : EXTERNAL_COST_PAGES.find((c) => c.citySlug === city.slug));
  // RU and UA slugs already carry their locale segment ('ru/miami-movers');
  // English ones do not. Before this, the URL emitted here was the English one
  // on every locale, so /ru/miami-movers told a crawler its entity lived at
  // /miami-movers.
  const prefix = isRu ? '/ru' : isUa ? '/ua' : '';
  // Blog cases are English; the Russian pages get the Russian route pages.
  const baseSlug = city.slug.replace(/^(ru|ua)\//, '');
  const cases = locale === 'en' ? casesForCity(baseSlug) : [];
  const routes = isUa ? [] : ROUTE_EXAMPLES.filter((r) => r.fromPage === `/${baseSlug}` || r.toPage === `/${baseSlug}`);
  const path = `/${city.slug}`;
  const notes = buildingNotesFor(baseSlug);
  // "в Авентуре": the prepositional form from the route data, else the plain name.
  const ruLoc = isRu ? (() => { try { return cityRu(city.name).loc; } catch { return RU_NAMES[baseSlug] ?? city.name; } })() : city.name;

  // This page no longer re-declares the organization. It references it. The two
  // competing definitions of <site>/#organization are why src/lib/seo/schema.ts
  // exists; see its header.
  const pageJson = ld(cityPageNode({
    path,
    name: city.metaTitle,
    description: city.metaDescription,
    locale,
  }));

  const offerSchemaJson = ld(serviceNode({
    path,
    name: `Local Moving Service — ${city.name}, ${city.state}`,
    serviceType: 'Local Moving',
    areaServed: `${city.name}, ${city.state}`,
    rates: ([2, 3, 4] as const).map((crew) => ({ crew, price: HOURLY_RATE[crew] })),
    minHours: MIN_HOURS,
  }));

  const faqs = locale === 'en' ? [...city.faqs, ...commonFaqs(city)] : city.faqs;
  const faqSchemaJson = ld(faqNode(faqs, locale));

  const breadcrumbJson = ld(breadcrumbNode([
    { name: t.breadcrumbHome,  path: prefix || '/' },
    // The services hub only exists in EN and RU; UA falls back to the English one
    // rather than linking a page that does not exist.
    { name: t.breadcrumbAreas, path: isRu ? '/ru/services' : '/services' },
    { name: t.breadcrumbCity(city), path },
  ]));

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: pageJson }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: faqSchemaJson }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: offerSchemaJson }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: breadcrumbJson }}
      />
      <Header />
      <main className="pt-20 pb-16 lg:pb-0">

        {/* ── Hero ──────────────────────────────────────────────────────── */}
        <section className="relative min-h-[420px] md:min-h-[520px] flex items-center overflow-hidden bg-charcoal">
          <Image
            src={city.heroImage}
            alt={t.heroAlt(city)}
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-charcoal/55 via-charcoal/70 to-charcoal/95" />
          <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-gold" />
          <div className="absolute inset-0 grain-overlay" />
          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
            <p className="text-gold text-xs font-semibold tracking-[0.3em] uppercase mb-4">
              {t.countyLine(city)}
            </p>
            <h1 className="font-display text-4xl md:text-6xl font-bold text-white leading-tight mb-4 max-w-3xl">
              {city.heroHeadline}
            </h1>
            <p className="text-gray-300 text-lg mb-8 max-w-xl">{city.heroSub}</p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link href={quoteHref}>
                <Button variant="primary" size="lg" className="gap-2">
                  {t.ctaEstimate} <ArrowRight size={15} />
                </Button>
              </Link>
              <a
                href="tel:+17863051844"
                className="inline-flex items-center justify-center gap-2 border border-white/50 text-white font-bold px-8 py-4 text-sm uppercase tracking-wider hover:bg-white/10 hover:border-white/70 transition-colors duration-200"
              >
                <Phone size={15} /> 786-305-1844
              </a>
            </div>
          </div>
        </section>

        {/* ── Trust strip ───────────────────────────────────────────────── */}
        <section className="relative bg-charcoal py-6">
          <div className="absolute top-0 left-0 right-0 h-px gold-separator" />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center justify-center gap-6 md:gap-12">
              {trust.map(({ icon: Icon, label }) => (
                <div key={label} className="flex items-center gap-2 text-gray-400">
                  <Icon size={14} className="text-gold shrink-0" />
                  <span className="text-xs tracking-wide">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Intro + local facts ───────────────────────────────────────── */}
        <section className="section-padding bg-white">
          <div className="container-max grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-start">
            <div>
              <p className="text-charcoal text-xs font-semibold tracking-[0.3em] uppercase mb-4">
                {t.localExpertise}
              </p>
              <h2 className="font-display text-3xl md:text-4xl font-bold text-charcoal mb-5 leading-tight">
                {t.weKnow(city)}
              </h2>
              <p className="text-gray-600 leading-relaxed mb-6">{city.intro}</p>
              <p className="text-gray-600 leading-relaxed">
                {t.coordinatorPara(city)}
              </p>
              <div className="mt-7 flex flex-wrap gap-2">
                {t.tags.map((tag) => (
                  <span key={tag} className="text-[11px] border border-gold/60 text-charcoal/75 px-3 py-1 tracking-wide">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
            <div className="space-y-4">
              {city.localFacts.map((fact) => (
                <div key={fact.title} className="p-6 bg-cream border-l-2 border-gold">
                  <h3 className="font-semibold text-charcoal mb-2">{fact.title}</h3>
                  <p className="text-gray-500 text-sm leading-relaxed">{fact.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Services — 2-col asymmetric zig-zag (replaces generic 3-col card grid) ─── */}
        <section className="section-padding bg-cream">
          <div className="container-max max-w-5xl">
            <div className="mb-12 md:mb-16">
              <p className="text-charcoal text-xs font-semibold tracking-[0.3em] uppercase mb-3">{t.whatWeOffer}</p>
              <h2 className="font-display text-3xl md:text-5xl font-bold text-charcoal max-w-2xl leading-tight">
                {t.everyMove(city)}
              </h2>
            </div>
            {/*
              Asymmetric 2-col zig-zag: even items align left, odd align right with a top
              offset for visual rhythm. Avoids the "3 equal cards" AI-tell while still
              showcasing all 6 services. On mobile collapses to single column with no offset.
            */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 lg:gap-x-16 gap-y-8 md:gap-y-12">
              {services.map((s, i) => {
                const offsetTop = i % 2 === 1 ? 'md:mt-16 lg:mt-24' : '';
                return (
                  <Link
                    key={s.label}
                    href={locale !== 'en' && s.href.startsWith('/quote') ? '#zayavka' : s.href}
                    className={`group block border-l-2 border-gold/30 hover:border-gold pl-6 md:pl-8 py-2 transition-all duration-300 ${offsetTop}`}
                  >
                    <p className="text-gold text-[10px] font-bold tracking-[0.25em] uppercase mb-2 opacity-60 group-hover:opacity-100 transition-opacity">
                      0{i + 1}
                    </p>
                    <h3 className="font-display text-2xl md:text-3xl font-bold text-charcoal mb-3 leading-tight group-hover:text-gold transition-colors duration-300">
                      {s.label}
                    </h3>
                    <p className="text-gray-500 text-base leading-relaxed mb-4 max-w-md">
                      {s.desc}
                    </p>
                    <span className="inline-flex items-center gap-1.5 text-charcoal text-xs font-semibold tracking-widest uppercase border-b border-charcoal/30 group-hover:border-gold group-hover:text-gold transition-colors duration-200 pb-0.5">
                      {t.learnMore}
                      <ArrowRight size={12} className="group-hover:translate-x-1 transition-transform" />
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* ── Neighborhoods ─────────────────────────────────────────────── */}
        {/* Only when the page names some. A city with no sourced neighbourhood
            names gets no section rather than a list made up to fill it. */}
        {city.neighborhoods.length > 0 && (
        <section className="section-padding bg-white">
          <div className="container-max max-w-4xl mx-auto text-center">
            <p className="text-charcoal text-xs font-semibold tracking-[0.3em] uppercase mb-3">{t.serviceArea}</p>
            <h2 className="font-display text-2xl md:text-3xl font-bold text-charcoal mb-6">
              {t.neighborhoods(city)}
            </h2>
            <div className="flex flex-wrap justify-center gap-2">
              {city.neighborhoods.map((n) => (
                <span key={n} className="text-sm border border-gray-200 text-gray-500 px-4 py-2 hover:border-gold/30 hover:text-charcoal transition-colors duration-150">
                  {n}
                </span>
              ))}
            </div>
            <p className="text-gray-400 text-sm mt-6">
              {t.dontSee}{' '}
              <a href="tel:+17863051844" className="text-gold hover:underline">{t.callUs}</a>
              {t.weCover}
            </p>
          </div>
        </section>
        )}

        {/* ── From our own paperwork: buildings and what they asked for ── */}
        {/* buildingNotes.ts, read off the owner's certificates and estimates.
            English and Russian; Ukrainian pages do not carry it yet. */}
        {(locale === 'en' || isRu) && notes.length > 0 && (
        <section className="section-padding bg-cream border-t border-gray-100">
          <div className="container-max max-w-3xl mx-auto">
            <p className="text-charcoal text-xs font-semibold tracking-[0.3em] uppercase mb-3 text-center">{isRu ? 'Из наших документов' : 'From our paperwork'}</p>
            <h2 className="font-display text-2xl md:text-3xl font-bold text-charcoal mb-3 text-center">
              {isRu ? `Здания в ${ruLoc}, для которых мы оформляли COI в 2026 году` : `${city.name} buildings we issued certificates of insurance for in 2026`}
            </h2>
            <p className="text-gray-600 text-sm leading-relaxed mb-6 text-center">
              {isRu
                ? 'Каждое здание хочет сертификат по-своему. Вот что просили эти, по нашим сертификатам и сметам.'
                : 'Every building wants the certificate its own way. This is what these ones asked for, taken from our own certificates and estimates.'}
            </p>
            <ul className="space-y-4">
              {notes.map((n) => (
                <li key={n.building} className="bg-white border border-gray-200 p-5">
                  <h3 className="font-semibold text-charcoal mb-1">{n.building}</h3>
                  <p className="text-gray-600 text-sm leading-relaxed">{isRu ? n.ru : n.en}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
        )}

        {/* ── What a move here costs, by home size ─────────────────────── */}
        {/* English and Russian. Every figure is pricingCopy arithmetic, the
            same one /pricing and the cost pages use; the link goes to the
            city's own cost page in the page's language. */}
        {(locale === 'en' || isRu) && (
        <section className="section-padding bg-white border-t border-gray-100">
          <div className="container-max max-w-3xl mx-auto">
            <p className="text-charcoal text-xs font-semibold tracking-[0.3em] uppercase mb-3 text-center">{isRu ? 'Цены' : 'Prices'}</p>
            <h2 className="font-display text-2xl md:text-3xl font-bold text-charcoal mb-3 text-center">
              {isRu ? `Сколько стоит переезд в ${ruLoc}: по размеру квартиры` : `What a move in ${city.name} costs, by home size`}
            </h2>
            <p className="text-gray-600 text-sm leading-relaxed mb-6 text-center">
              {isRu
                ? `Часы по ставке бригады плюс трак за день по той же ставке. Минимум ${MIN_HOURS} часа, дальше шагами по 15 минут.`
                : `Hours at the crew's hourly rate, plus the truck for the day at that same rate. ${MIN_HOURS}-hour minimum, then 15-minute steps.`}
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border border-gray-200">
                <thead className="bg-cream text-charcoal">
                  <tr>
                    <th className="text-left p-3">{isRu ? 'Жильё' : 'Home size'}</th>
                    <th className="text-left p-3">{isRu ? 'Бригада' : 'Crew'}</th>
                    <th className="text-left p-3">{isRu ? 'Обычно' : 'Typical time'}</th>
                    <th className="text-left p-3">{isRu ? 'Итого' : 'All-in total'}</th>
                  </tr>
                </thead>
                <tbody>
                  {PRICE_ROWS.map(([key, label, labelRu]) => (
                    <tr key={key} className="border-t border-gray-200">
                      <td className="p-3 text-charcoal">{isRu ? labelRu : label}</td>
                      <td className="p-3 text-gray-600">{bandCrew(key)} {isRu ? 'грузчика' : 'movers'}</td>
                      <td className="p-3 text-gray-600">{bandHours(key)} {isRu ? 'ч' : 'hours'}</td>
                      <td className="p-3 font-semibold text-charcoal">{bandRange(key)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {costPage && (
              <p className="text-gray-600 text-sm leading-relaxed mt-5 text-center">
                {isRu ? 'Почему один переезд занимает больше часов, чем другой: ' : `What makes one ${city.name} move take longer than another: `}
                <Link href={`/${costPage.slug}`} className="text-gold hover:underline">{isRu ? `цены на переезд в ${ruLoc}` : `how much movers cost in ${city.name}`}</Link>.
              </p>
            )}
          </div>
        </section>
        )}

        {/* ── Worked examples: blog cases and route cost pages ──────────── */}
        {/* Completed moves that start or end in this city (projects.ts).
            English only, like the cases below; renders nothing when none. */}
        {locale === 'en' && (
          <RecentProjects projects={projectsForCity(baseSlug)} title={`Recent moves completed in ${city.name}`} className="bg-white" />
        )}

        {/* Cases come from caseLinks.ts and carry their own label (completed
            or estimate); route pages from routeExamples.ts, where either end
            is this city. Russian pages get the Russian route pages; the cases
            are English only, so they stay off the localised pages. */}
        {(cases.length > 0 || routes.length > 0) && (
        <section className="section-padding bg-cream border-t border-gray-100">
          <div className="container-max max-w-4xl mx-auto">
            <p className="text-charcoal text-xs font-semibold tracking-[0.3em] uppercase mb-3 text-center">
              {isRu ? 'Примеры' : 'Examples'}
            </p>
            <h2 className="font-display text-2xl md:text-3xl font-bold text-charcoal mb-8 text-center">
              {isRu ? `Расчёты переездов: ${RU_NAMES[city.slug.replace(/^ru\//, '')] ?? city.name}` : `Moves we have planned in and around ${city.name}`}
            </h2>
            {cases.length > 0 && (
              <ul className="space-y-4 mb-8">
                {cases.map(({ link, similar }) => {
                  const post = BLOG_POSTS.find((p) => p.slug === link.post)!;
                  return (
                    <li key={link.post} className="bg-white border border-gray-200 p-5">
                      <p className="text-gold text-[10px] font-bold tracking-widest uppercase mb-1">
                        {CASE_KIND_LABEL[link.kind].en}{similar ? ` · similar work nearby, not in ${city.name}` : ''}
                      </p>
                      <Link href={`/blog/${post.slug}`} className="font-display text-lg font-semibold text-charcoal hover:text-gold transition-colors">
                        {post.title}
                      </Link>
                      <p className="text-gray-500 text-sm leading-relaxed mt-1">{post.excerpt}</p>
                    </li>
                  );
                })}
              </ul>
            )}
            {routes.length > 0 && (
              <p className="text-gray-600 text-sm leading-relaxed text-center">
                {isRu ? 'Стоимость по маршрутам, по нашему калькулятору: ' : 'Cost worked out by route, from our calculator: '}
                {routes.map((r, i) => (
                  <span key={r.slug}>
                    {i > 0 && ', '}
                    <Link href={isRu ? `/ru/moving-cost/${r.slug}` : `/moving-cost/${r.slug}`} className="text-gold hover:underline">
                      {isRu ? `${cityRu(r.from).nom} → ${cityRu(r.to).nom}` : `${r.from} to ${r.to}`}
                    </Link>
                  </span>
                ))}
                .
              </p>
            )}
          </div>
        </section>
        )}

        {/* ── Mid-page CTA ──────────────────────────────────────────────── */}
        <section className="bg-charcoal py-14">
          <div className="container-max text-center">
            <p className="text-gold text-xs font-semibold tracking-[0.3em] uppercase mb-4">{t.freeEstimate}</p>
            <h2 className="font-display text-2xl md:text-3xl font-bold text-white mb-4">
              {t.readyToMove(city)}
            </h2>
            {/* What the owner needs to write an estimate without a call back.
                Asking for it next to the button saves a round of questions. */}
            <p className="text-gray-300 text-sm max-w-2xl mx-auto mb-7">{t.quoteNeeds}</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href={quoteHref}>
                <Button variant="primary" size="lg" className="gap-2">
                  {t.ctaEstimate} <ArrowRight size={15} />
                </Button>
              </Link>
              <a
                href="tel:+17863051844"
                className="inline-flex items-center justify-center gap-2 border border-white/50 text-white font-bold px-8 py-4 text-sm uppercase tracking-wider hover:bg-white/10 hover:border-white/70 transition-colors duration-200"
              >
                <Phone size={15} /> 786-305-1844
              </a>
            </div>
          </div>
        </section>

        {/* ── Verified Thumbtack quotes — verbatim, company-wide ────────── */}
        <section className="section-padding bg-white">
          <div className="container-max max-w-4xl mx-auto">
            <div className="text-center mb-10">
              <p className="text-charcoal text-xs font-semibold tracking-[0.3em] uppercase mb-3">{t.reviewsKicker}</p>
              <h2 className="font-display text-2xl md:text-3xl font-bold text-charcoal mb-3">{t.reviewsTitle}</h2>
              <p className="text-gray-500 text-sm max-w-2xl mx-auto">{t.reviewsNote(THUMBTACK.reviewCount)}</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {THUMBTACK_QUOTES.slice(0, 3).map((q) => (
                <figure key={q.author} className="border border-gray-200 bg-cream p-6 flex flex-col">
                  <blockquote className="text-gray-600 text-sm leading-relaxed flex-1">“{q.text}”</blockquote>
                  <figcaption className="mt-4 pt-4 border-t border-gray-200">
                    <span className="block font-semibold text-charcoal text-sm">{q.author}</span>
                    <span className="block text-gray-400 text-xs">{q.service} · {q.date}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
            <p className="text-center mt-8">
              <a href={THUMBTACK.url} target="_blank" rel="noopener noreferrer" className="text-gold text-sm font-semibold hover:underline">
                {t.reviewsCta} ↗
              </a>
            </p>
            {/* Google reviews, verbatim, from the same module as /reviews. */}
            <h3 className="font-display text-xl font-bold text-charcoal text-center mt-12 mb-6">
              {t.googleTitle}{GOOGLE_BUSINESS.rating ? ` · ${GOOGLE_BUSINESS.rating} ★` : ''}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {googleReviewsFor(city.slug).map((r) => (
                <figure key={r.name} className="border border-gray-200 bg-cream p-6 flex flex-col">
                  <blockquote className="text-gray-600 text-sm leading-relaxed flex-1">“{r.text}”</blockquote>
                  <figcaption className="mt-4 pt-4 border-t border-gray-200">
                    <span className="block font-semibold text-charcoal text-sm">{r.name}</span>
                    <span className="block text-gray-400 text-xs">Google · {'★'.repeat(r.rating)}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
            {GOOGLE_BUSINESS.profileUrl && (
              <p className="text-center mt-8">
                <a href={GOOGLE_BUSINESS.profileUrl} target="_blank" rel="noopener noreferrer" className="text-gold text-sm font-semibold hover:underline">
                  {t.googleCta} ↗
                </a>
              </p>
            )}
          </div>
        </section>

        {/* ── COI fast path for building managers ───────────────────────── */}
        <section className="bg-cream border-t border-gray-200 py-6">
          <div className="container-max max-w-3xl mx-auto text-center text-sm text-gray-600">
            {t.coiLine}{' '}
            <Link href="/coi-miami-condo-movers" className="text-gold font-semibold hover:underline whitespace-nowrap">
              {t.coiCta} →
            </Link>
          </div>
        </section>

        {/* ── FAQ ───────────────────────────────────────────────────────── */}
        <section className="section-padding bg-cream">
          <div className="container-max max-w-3xl mx-auto">
            <div className="text-center mb-10">
              <p className="text-charcoal text-xs font-semibold tracking-[0.3em] uppercase mb-3">{t.commonQuestions}</p>
              <h2 className="font-display text-2xl md:text-3xl font-bold text-charcoal">
                {t.faqTitle(city)}
              </h2>
            </div>
            <div className="space-y-0 divide-y divide-gray-200 border-t border-b border-gray-200">
              {faqs.map((faq) => (
                <div key={faq.q} className="py-6">
                  <p className="font-semibold text-charcoal mb-2">{faq.q}</p>
                  <p className="text-gray-500 text-sm leading-relaxed">{faq.a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Nearby cities ─────────────────────────────────────────────── */}
        <section className="section-padding bg-white border-t border-gray-100">
          <div className="container-max max-w-4xl mx-auto text-center">
            {costPage && (
              <p className="text-gray-500 text-sm mb-8">
                <Link href={`/${costPage.slug}`} className="text-gold hover:underline">
                  {/* The cost page carries the city name in its own language;
                      city.name is the Latin form and would read wrong here. */}
                  {isRu
                    ? `Сколько стоит переезд в ${costPage.cityNameRu ?? city.name} — цены 2026`
                    : isUa
                      ? `Скільки коштує переїзд у ${costPage.cityNameUa ?? city.name} — ціни 2026`
                      : `How much do movers cost in ${city.name}? 2026 prices`}
                </Link>
              </p>
            )}
            <p className="text-charcoal text-xs font-semibold tracking-[0.3em] uppercase mb-4">
              {isRu ? 'Другие города' : isUa ? 'Інші міста' : 'We also move in'}
            </p>
            <ul className="flex flex-wrap justify-center gap-2">
              {nearbyCities(city).map((n) => {
                const href = isRu && RU_CITY_SLUGS.has(n.slug) ? `/ru/${n.slug}`
                  : isUa && UA_CITY_SLUGS.has(n.slug) ? `/ua/${n.slug}`
                  : `/${n.slug}`;
                return (
                  <li key={n.slug}>
                    <Link
                      href={href}
                      className="inline-block text-sm border border-gray-200 text-gray-600 px-4 py-2 hover:border-gold/40 hover:text-charcoal transition-colors duration-150"
                    >
                      {isRu ? n.ru : isUa ? n.ua : n.en}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        <CTABanner locale={locale} />
      </main>
      <Footer locale={locale} />
      <MobileStickyBar />
    </>
  );
}

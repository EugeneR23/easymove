'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, CheckCircle, MessageCircle, PhoneIncoming, Star } from 'lucide-react';
import { GOOGLE_BUSINESS, THUMBTACK } from '@/lib/data/credentials';
import { parkingPolicy, stairsCopy } from '@/lib/data/policies';
import { crewOptions, effectiveCrew, sizeEstimate, HOLIDAY_SPECIAL, HOURLY_RATE, MIN_HOURS, PACKING_HOURLY_RATE, TRUCK_FEE } from '@/lib/pricing';
import { estimateNote, holidayUntil } from '@/lib/pricingCopy';
import { whatsappUrl } from '@/lib/data/contact';
import { cn, formatCurrency } from '@/lib/utils';
import { useHoliday } from '@/components/home/HolidayGate';
import { OPEN_CALLBACK_EVENT } from '@/components/forms/CallbackLauncher';
import type { HomeSize, CrewSize, MoveType } from '@/types';

const TYPES: MoveType[] = ['local', 'long-distance', 'packing-only', 'specialty'];
// Hours and prices come from lib/pricing; this list only orders the sizes.
const SIZES: HomeSize[] = ['studio', '1br', '2br', '3br', '4br+', 'office'];

const COPY = {
  en: {
    types: { local: 'Local', 'long-distance': 'Long distance', 'packing-only': 'Packing', specialty: 'Specialty' } as Record<MoveType, string>,
    sizes: { studio: 'Studio', '1br': '1 Bedroom', '2br': '2 Bedrooms', '3br': '3 Bedrooms', '4br+': '4+ Bedrooms', office: 'Office' } as Record<HomeSize, string>,
    alt: 'Easy Move Florida crew during a local residential move in South Florida',
    cities: 'Hollywood · Aventura · Sunny Isles · Fort Lauderdale · Miami',
    h1: 'South Florida movers',
    sub: 'See your starting price with the truck included. No phone number needed.',
    google: `${GOOGLE_BUSINESS.rating} · ${GOOGLE_BUSINESS.reviewCount} reviews on Google`,
    thumbtack: `${THUMBTACK.rating} · ${THUMBTACK.reviewCount} reviews on Thumbtack`,
    points: [
      `From $${HOURLY_RATE[2]}/hour with a ${MIN_HOURS}-hour minimum. The rate stays the same if the job runs longer`,
      'Building, HOA and COI paperwork handled',
      'Owner-led by Evgenii, in English and Russian',
    ],
    card: 'Estimate your local move',
    type: 'Type of move', size: 'Home size',
    crewLabel: { local: 'Movers', 'packing-only': 'Packers' },
    crew: { local: 'movers', 'packing-only': 'packers' },
    hours: (h: number) => `${h} hours`,
    truck: ' · 1 truck',
    special: 'Holiday special price', starting: 'Starting price', typical: 'Typical estimate',
    regularly: (sum: string) => `Regularly ${sum}.`,
    change: 'What could change my price?',
    time: (c: CrewSize) => `Time: $${HOURLY_RATE[c]}/hour for ${c} movers, in 15-minute steps after the ${MIN_HOURS}-hour minimum. The drive between your addresses counts as work time.`,
    specialRule: `Holiday special: the first ${HOLIDAY_SPECIAL.hours} hours with ${HOLIDAY_SPECIAL.crew} movers and the truck are $${HOLIDAY_SPECIAL.price}. Three or four movers are at the regular rates.`,
    truckRule: (c: CrewSize) => `Truck: $${TRUCK_FEE[c]} for the day. Fuel, tolls and mileage are inside it.`,
    packing: (c: CrewSize) => `Time: $${PACKING_HOURLY_RATE[c]}/hour for ${c} packers, ${MIN_HOURS}-hour minimum. Boxes and supplies are billed separately, or use your own.`,
    written: 'Quoted in writing',
    specialty: 'Pianos, art and antiques are priced one by one. Tell us what you have and a coordinator will send your estimate.',
    distance: 'Moves within Florida are priced by distance and volume. We do not move across a state line.',
    cta: 'Get my written estimate',
    under: 'No obligation. A coordinator confirms your price.',
    whatsapp: "Hi, I'd like a moving quote",
    callback: 'Call me back',
    langs: [{ href: '/ru', hl: 'ru', label: 'Русский' }, { href: '/ua', hl: 'uk', label: 'Українська' }],
  },
  ru: {
    types: { local: 'Местный', 'long-distance': 'По Флориде', 'packing-only': 'Упаковка', specialty: 'Особый груз' } as Record<MoveType, string>,
    sizes: { studio: 'Студия', '1br': '1 спальня', '2br': '2 спальни', '3br': '3 спальни', '4br+': '4+ спальни', office: 'Офис' } as Record<HomeSize, string>,
    alt: 'Бригада Easy Move Florida на квартирном переезде в Южной Флориде',
    cities: 'Голливуд · Авентура · Санни-Айлс · Форт-Лодердейл · Майами',
    h1: 'Переезды в Южной Флориде',
    sub: 'Узнайте стартовую цену сразу, трак уже внутри. Телефон не нужен.',
    google: `${GOOGLE_BUSINESS.rating} · ${GOOGLE_BUSINESS.reviewCount} отзывов в Google`,
    thumbtack: `${THUMBTACK.rating} · ${THUMBTACK.reviewCount} отзыва на Thumbtack`,
    points: [
      `От $${HOURLY_RATE[2]}/час, минимум ${MIN_HOURS} часа. Если работа затянется, ставка не вырастет`,
      'Документы для здания, HOA и COI берём на себя',
      'Владелец Евгений лично на связи, говорим по-русски',
    ],
    card: 'Рассчитайте переезд',
    type: 'Тип переезда', size: 'Размер жилья',
    crewLabel: { local: 'Грузчики', 'packing-only': 'Упаковщики' },
    crew: { local: 'грузчика', 'packing-only': 'упаковщика' },
    hours: (h: number) => `${String(h).replace('.', ',')} ч`,
    truck: ' · 1 трак',
    special: 'Праздничная цена', starting: 'Стартовая цена', typical: 'Типичный расчёт',
    regularly: (sum: string) => `Обычная цена ${sum}.`,
    change: 'Что может изменить цену?',
    time: (c: CrewSize) => `Время: $${HOURLY_RATE[c]}/час за ${c} грузчиков, шагами по 15 минут после минимума в ${MIN_HOURS} часа. Дорога между адресами считается рабочим временем.`,
    specialRule: `Праздничная акция: первые ${HOLIDAY_SPECIAL.hours} часа с ${HOLIDAY_SPECIAL.crew} грузчиками и траком стоят $${HOLIDAY_SPECIAL.price}. Три или четыре грузчика работают по обычной ставке.`,
    truckRule: (c: CrewSize) => `Трак: $${TRUCK_FEE[c]} за день. Топливо, платные дороги и пробег уже внутри.`,
    packing: (c: CrewSize) => `Время: $${PACKING_HOURLY_RATE[c]}/час за ${c} упаковщиков, минимум ${MIN_HOURS} часа. Коробки и материалы считаются отдельно, можно использовать свои.`,
    written: 'Расчёт письменно',
    specialty: 'Пианино, картины и антиквариат считаем по каждому предмету. Расскажите, что нужно перевезти, и мы пришлём расчёт.',
    distance: 'Переезды по Флориде считаем по расстоянию и объёму. За границу штата не возим.',
    cta: 'Получить расчёт',
    under: 'Без обязательств. Цену подтвердим письменно.',
    whatsapp: 'Здравствуйте, хочу рассчитать переезд',
    callback: 'Перезвоните мне',
    langs: [{ href: '/', hl: 'en', label: 'English' }, { href: '/ua', hl: 'uk', label: 'Українська' }],
  },
} as const;

interface Props {
  locale?: 'en' | 'ru';
  /** Tells the form lower on the same page what was chosen here. */
  onChoice?: (choice: { homeSize: HomeSize | null; moveType: MoveType }) => void;
}

const choice = (on: boolean) => cn(
  'min-h-[44px] rounded-lg border text-sm font-semibold leading-tight transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-pine focus-visible:ring-offset-2',
  on ? 'border-pine bg-mint text-navy' : 'border-gray-300 bg-white text-gray-700 hover:border-pine',
);

export default function HeroSection({ locale = 'en', onChoice }: Props = {}) {
  const t = COPY[locale];
  const [moveType, setMoveType] = useState<MoveType>('local');
  const [homeSize, setHomeSize] = useState<HomeSize>('1br');
  const [crew, setCrew] = useState<CrewSize>(2);
  // The preselected size is an example. It reaches the form only after the
  // visitor touches the card, so a request never carries a size nobody chose.
  const [touched, setTouched] = useState(false);
  const holidayOn = useHoliday();

  const kind = moveType === 'local' || moveType === 'packing-only' ? moveType : null;
  const est = kind ? sizeEstimate(homeSize, crew, kind, holidayOn) : null;
  const note = kind && est ? estimateNote(homeSize, kind, est.starting.hours, est.typical.hours, locale) : '';
  const people = t.crew[kind ?? 'local'];
  const sized = kind !== null;

  useEffect(() => {
    if (touched) onChoice?.({ homeSize: sized ? homeSize : null, moveType });
  }, [touched, onChoice, sized, homeSize, moveType]);

  // Russian readers stay in Russian: the button opens the form below with the
  // size already chosen, instead of the English-only /quote wizard.
  const quoteHref = locale === 'ru' ? '#zayavka' : kind ? `/quote?type=${moveType}&size=${encodeURIComponent(homeSize)}&crew=${crew}` : `/quote?type=${moveType}`;

  return (
    <section className="relative overflow-hidden bg-navy">
      <Image
        src="/images/Hero-hd2.jpg"
        alt={t.alt}
        fill
        priority
        sizes="100vw"
        className="object-cover object-[center_40%]"
      />
      {/* Solid behind the words, clear over the crew. */}
      <div className="absolute inset-0 bg-navy/80 lg:bg-transparent lg:bg-gradient-to-r lg:from-navy/95 lg:via-navy/65 lg:to-navy/45" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-8 lg:pt-28 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-14 items-center">

          {/* ── Left: what, where, why ──────────────────────────────── */}
          <div className="lg:col-span-6 text-white">
            <p className="hidden sm:block text-sun text-sm font-semibold tracking-wide mb-3">
              {t.cities}
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.05] mb-2 lg:mb-5">
              {t.h1}
            </h1>
            <p className="text-base lg:text-lg leading-snug lg:leading-relaxed text-white/90 max-w-lg mb-2 lg:mb-5">
              {t.sub}
            </p>
            <p className="flex items-center gap-2 text-sm font-semibold text-white mb-1">
              <Star size={16} className="fill-sun text-sun" aria-hidden />
              {t.google}
            </p>
            <a
              href={THUMBTACK.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm font-semibold text-white underline-offset-4 hover:underline lg:mb-7"
            >
              <Star size={16} className="fill-sun text-sun" aria-hidden />
              {t.thumbtack}
            </a>
            <ul className="hidden lg:block space-y-3 text-base text-white/90">
              {t.points.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle size={18} className="text-sun shrink-0 mt-1" aria-hidden />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* ── Right: the estimate ─────────────────────────────────── */}
          <div className="lg:col-span-6 lg:max-w-[480px] lg:w-full lg:justify-self-end">
            <div onChange={() => setTouched(true)} onClick={(e) => { if ((e.target as HTMLElement).closest('button, a')) setTouched(true); }} className="bg-white text-navy rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.3)] p-4 sm:p-6">
              <h2 className="font-display text-2xl font-bold mb-3">{t.card}</h2>

              <div role="group" aria-label={t.type} className="grid grid-cols-4 gap-1.5 mb-3">
                {TYPES.map((v) => (
                  <button
                    key={v}
                    type="button"
                    aria-pressed={moveType === v}
                    onClick={() => setMoveType(v)}
                    className={cn(choice(moveType === v), 'px-0.5 text-xs sm:text-sm')}
                  >
                    {t.types[v]}
                  </button>
                ))}
              </div>

              {kind && est ? (
                <>
                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <div>
                      <label htmlFor="hero-size" className="block text-sm font-semibold mb-1">{t.size}</label>
                      <select
                        id="hero-size"
                        value={homeSize}
                        onChange={(e) => {
                          const size = e.target.value as HomeSize;
                          setHomeSize(size);
                          setCrew((c) => effectiveCrew(size, c));
                        }}
                        className="block w-full min-h-[44px] rounded-lg border border-gray-400 bg-white px-2.5 text-navy focus:outline-none focus:ring-2 focus:ring-pine"
                      >
                        {SIZES.map((v) => <option key={v} value={v}>{t.sizes[v]}</option>)}
                      </select>
                    </div>
                    <div role="group" aria-labelledby="hero-crew">
                      <p id="hero-crew" className="text-sm font-semibold mb-1">{t.crewLabel[kind]}</p>
                      <div className="grid grid-flow-col auto-cols-fr gap-1.5">
                        {crewOptions(homeSize).map((c) => (
                          <button
                            key={c}
                            type="button"
                            aria-pressed={crew === c}
                            aria-label={`${c} ${people}`}
                            onClick={() => setCrew(c)}
                            className={cn(choice(crew === c), 'text-base')}
                          >
                            {c}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-gray-200 pt-3" aria-live="polite">
                    <div className="flex items-end justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold">{est.holiday ? t.special : t.starting}</p>
                        <p className="text-sm text-gray-600">
                          {t.hours(est.starting.hours)} · {crew} {people}{kind === 'local' && t.truck}
                        </p>
                      </div>
                      <p data-price="starting" className="font-display text-4xl font-bold leading-none">{formatCurrency(est.starting.total)}</p>
                    </div>
                    {est.holiday && (
                      <p className="text-sm text-gray-600 mt-1.5">
                        {holidayUntil(locale)}. {t.regularly(formatCurrency(est.regularStarting))}
                      </p>
                    )}
                    {note && (
                      <div className="mt-1.5 text-sm text-gray-600">
                        <p className="flex justify-between gap-3 font-semibold text-navy">
                          <span>{t.typical} · {t.hours(est.typical.hours)}</span>
                          <span data-price="typical">{formatCurrency(est.typical.total)}</span>
                        </p>
                        <p>{note}</p>
                      </div>
                    )}
                  </div>

                  <details className="mt-1 text-sm">
                    <summary className="cursor-pointer min-h-[44px] flex items-center font-semibold text-pine underline underline-offset-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-pine">
                      {t.change}
                    </summary>
                    <ul className="list-disc pl-5 pb-2 space-y-1.5 text-gray-700 leading-relaxed">
                      {kind === 'local' ? (
                        <>
                          <li>{t.time(crew)}</li>
                          <li>{est.holiday ? t.specialRule : t.truckRule(crew)}</li>
                          <li>{stairsCopy(locale)}</li>
                          <li>{parkingPolicy(locale)}</li>
                        </>
                      ) : (
                        <li>{t.packing(crew)}</li>
                      )}
                    </ul>
                  </details>
                </>
              ) : (
                <div className="bg-cream rounded-lg p-4 mb-3" aria-live="polite">
                  <p className="font-display text-xl font-bold mb-1">{t.written}</p>
                  <p className="text-sm text-gray-700 leading-relaxed">
                    {moveType === 'specialty' ? t.specialty : t.distance}
                  </p>
                </div>
              )}

              <Link
                href={quoteHref}
                className="mt-1 flex items-center justify-center gap-2 w-full min-h-[52px] rounded-lg bg-sun hover:bg-sun-dark text-navy text-base font-bold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-pine focus-visible:ring-offset-2"
              >
                {t.cta} <ArrowRight size={18} aria-hidden />
              </Link>
              <p className="text-sm text-gray-600 text-center mt-2">{t.under}</p>
            </div>

            {/* Other ways to reach us, quieter than the button above. */}
            <div className="mt-3 flex flex-wrap items-center justify-center gap-x-5 text-sm font-semibold text-white">
              <a href={whatsappUrl(t.whatsapp)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 min-h-[44px] hover:underline">
                <MessageCircle size={16} aria-hidden /> WhatsApp
              </a>
              <button type="button" onClick={() => window.dispatchEvent(new Event(OPEN_CALLBACK_EVENT))} className="inline-flex items-center gap-1.5 min-h-[44px] hover:underline">
                <PhoneIncoming size={16} aria-hidden /> {t.callback}
              </button>
              <span className="inline-flex gap-4 lg:hidden">
                {t.langs.map((l) => (
                  <Link key={l.href} href={l.href} hrefLang={l.hl} className="inline-flex items-center min-h-[44px] hover:underline">{l.label}</Link>
                ))}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

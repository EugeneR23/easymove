'use client';

import { useState } from 'react';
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

const TYPES: { value: MoveType; label: string }[] = [
  { value: 'local', label: 'Local' },
  { value: 'long-distance', label: 'Long distance' },
  { value: 'packing-only', label: 'Packing' },
  { value: 'specialty', label: 'Specialty' },
];

// Hours and prices come from lib/pricing — this list only names the sizes.
const SIZES: { value: HomeSize; label: string }[] = [
  { value: 'studio', label: 'Studio' },
  { value: '1br', label: '1 Bedroom' },
  { value: '2br', label: '2 Bedrooms' },
  { value: '3br', label: '3 Bedrooms' },
  { value: '4br+', label: '4+ Bedrooms' },
  { value: 'office', label: 'Office' },
];

const choice = (on: boolean) => cn(
  'min-h-[44px] rounded-lg border text-sm font-semibold leading-tight transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-pine focus-visible:ring-offset-2',
  on ? 'border-pine bg-mint text-navy' : 'border-gray-300 bg-white text-gray-700 hover:border-pine',
);

export default function HeroSection() {
  const [moveType, setMoveType] = useState<MoveType>('local');
  const [homeSize, setHomeSize] = useState<HomeSize>('1br');
  const [crew, setCrew] = useState<CrewSize>(2);
  const holidayOn = useHoliday();

  const kind = moveType === 'local' || moveType === 'packing-only' ? moveType : null;
  const est = kind ? sizeEstimate(homeSize, crew, kind, holidayOn) : null;
  const note = kind && est ? estimateNote(homeSize, kind, est.starting.hours, est.typical.hours) : '';
  const people = kind === 'packing-only' ? 'packers' : 'movers';
  const quoteHref = kind ? `/quote?type=${moveType}&size=${encodeURIComponent(homeSize)}&crew=${crew}` : `/quote?type=${moveType}`;

  return (
    <section className="relative overflow-hidden bg-navy">
      <Image
        src="/images/Hero-hd2.jpg"
        alt="Easy Move Florida crew during a local residential move in South Florida"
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
              Hollywood · Aventura · Sunny Isles · Fort Lauderdale · Miami
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.05] mb-2 lg:mb-5">
              South Florida movers
            </h1>
            <p className="text-base lg:text-lg leading-snug lg:leading-relaxed text-white/90 max-w-lg mb-2 lg:mb-5">
              See your starting price with the truck included. No phone number needed.
            </p>
            <p className="flex items-center gap-2 text-sm font-semibold text-white mb-1">
              <Star size={16} className="fill-sun text-sun" aria-hidden />
              {GOOGLE_BUSINESS.rating} · {GOOGLE_BUSINESS.reviewCount} reviews on Google
            </p>
            <a
              href={THUMBTACK.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm font-semibold text-white underline-offset-4 hover:underline lg:mb-7"
            >
              <Star size={16} className="fill-sun text-sun" aria-hidden />
              {THUMBTACK.rating} · {THUMBTACK.reviewCount} reviews on Thumbtack
            </a>
            <ul className="hidden lg:block space-y-3 text-base text-white/90">
              {[
                `From $${HOURLY_RATE[2]}/hour with a ${MIN_HOURS}-hour minimum. The rate stays the same if the job runs longer`,
                'Building, HOA and COI paperwork handled',
                'Owner-led by Evgenii, in English and Russian',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle size={18} className="text-sun shrink-0 mt-1" aria-hidden />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* ── Right: the estimate ─────────────────────────────────── */}
          <div className="lg:col-span-6 lg:max-w-[480px] lg:w-full lg:justify-self-end">
            <div className="bg-white text-navy rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.3)] p-4 sm:p-6">
              <h2 className="font-display text-2xl font-bold mb-3">Estimate your local move</h2>

              <div role="group" aria-label="Type of move" className="grid grid-cols-4 gap-1.5 mb-3">
                {TYPES.map((t) => (
                  <button
                    key={t.value}
                    type="button"
                    aria-pressed={moveType === t.value}
                    onClick={() => setMoveType(t.value)}
                    className={cn(choice(moveType === t.value), 'px-0.5 text-xs sm:text-sm')}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {kind && est ? (
                <>
                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <div>
                      <label htmlFor="hero-size" className="block text-sm font-semibold mb-1">Home size</label>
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
                        {SIZES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                      </select>
                    </div>
                    <div role="group" aria-labelledby="hero-crew">
                      <p id="hero-crew" className="text-sm font-semibold mb-1">{kind === 'packing-only' ? 'Packers' : 'Movers'}</p>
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
                        <p className="text-sm font-semibold">{est.holiday ? 'Holiday special price' : 'Starting price'}</p>
                        <p className="text-sm text-gray-600">
                          {est.starting.hours} hours · {crew} {people}{kind === 'local' && ' · 1 truck'}
                        </p>
                      </div>
                      <p data-price="starting" className="font-display text-4xl font-bold leading-none">{formatCurrency(est.starting.total)}</p>
                    </div>
                    {est.holiday && (
                      <p className="text-sm text-gray-600 mt-1.5">
                        {holidayUntil()}. Regularly {formatCurrency(est.regularStarting)}.
                      </p>
                    )}
                    {note && (
                      <div className="mt-1.5 text-sm text-gray-600">
                        <p className="flex justify-between gap-3 font-semibold text-navy">
                          <span>Typical estimate · {est.typical.hours} hours</span>
                          <span data-price="typical">{formatCurrency(est.typical.total)}</span>
                        </p>
                        <p>{note}</p>
                      </div>
                    )}
                  </div>

                  <details className="mt-1 text-sm">
                    <summary className="cursor-pointer min-h-[44px] flex items-center font-semibold text-pine underline underline-offset-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-pine">
                      What could change my price?
                    </summary>
                    <ul className="list-disc pl-5 pb-2 space-y-1.5 text-gray-700 leading-relaxed">
                      {kind === 'local' ? (
                        <>
                          <li>
                            Time: ${HOURLY_RATE[crew]}/hour for {crew} movers, in 15-minute steps after the {MIN_HOURS}-hour minimum. The drive between your addresses counts as work time.
                          </li>
                          <li>
                            {est.holiday
                              ? `Holiday special: the first ${HOLIDAY_SPECIAL.hours} hours with ${HOLIDAY_SPECIAL.crew} movers and the truck are $${HOLIDAY_SPECIAL.price}. Three or four movers are at the regular rates.`
                              : `Truck: $${TRUCK_FEE[crew]} for the day. Fuel, tolls and mileage are inside it.`}
                          </li>
                          <li>{stairsCopy('en')}</li>
                          <li>{parkingPolicy('en')}</li>
                        </>
                      ) : (
                        <li>Time: ${PACKING_HOURLY_RATE[crew]}/hour for {crew} packers, {MIN_HOURS}-hour minimum. Boxes and supplies are billed separately, or use your own.</li>
                      )}
                    </ul>
                  </details>
                </>
              ) : (
                <div className="bg-cream rounded-lg p-4 mb-3" aria-live="polite">
                  <p className="font-display text-xl font-bold mb-1">Quoted in writing</p>
                  <p className="text-sm text-gray-700 leading-relaxed">
                    {moveType === 'specialty'
                      ? 'Pianos, art and antiques are priced one by one. Tell us what you have and a coordinator will send your estimate.'
                      : 'Moves within Florida are priced by distance and volume. We do not move across a state line.'}
                  </p>
                </div>
              )}

              <Link
                href={quoteHref}
                className="mt-1 flex items-center justify-center gap-2 w-full min-h-[52px] rounded-lg bg-sun hover:bg-sun-dark text-navy text-base font-bold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-pine focus-visible:ring-offset-2"
              >
                Get my written estimate <ArrowRight size={18} aria-hidden />
              </Link>
              <p className="text-sm text-gray-600 text-center mt-2">No obligation. A coordinator confirms your price.</p>
            </div>

            {/* Other ways to reach us, quieter than the button above. */}
            <div className="mt-3 flex flex-wrap items-center justify-center gap-x-5 text-sm font-semibold text-white">
              <a href={whatsappUrl("Hi, I'd like a moving quote")} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 min-h-[44px] hover:underline">
                <MessageCircle size={16} aria-hidden /> WhatsApp
              </a>
              <button type="button" onClick={() => window.dispatchEvent(new Event(OPEN_CALLBACK_EVENT))} className="inline-flex items-center gap-1.5 min-h-[44px] hover:underline">
                <PhoneIncoming size={16} aria-hidden /> Call me back
              </button>
              <span className="inline-flex gap-4 lg:hidden">
                <Link href="/ru" hrefLang="ru" className="inline-flex items-center min-h-[44px] hover:underline">Русский</Link>
                <Link href="/ua" hrefLang="uk" className="inline-flex items-center min-h-[44px] hover:underline">Українська</Link>
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

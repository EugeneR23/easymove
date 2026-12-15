'use client';

import { useState } from 'react';
import { THUMBTACK } from '@/lib/data/credentials';
import Link from 'next/link';
import Image from 'next/image';
import Button from '@/components/ui/Button';
import HolidaySpecial from '@/components/home/HolidaySpecial';
import { Phone, ArrowRight, CheckCircle, MessageCircle, Star } from 'lucide-react';
import { localStartingPrice, holidayStartingPrice, packingStartingPrice, startingHours, crewOptions, effectiveCrew, TRUCK_FEE, HOURLY_RATE, PACKING_HOURLY_RATE } from '@/lib/pricing';
import { formatCurrency } from '@/lib/utils';
import { whatsappUrl } from '@/lib/data/contact';
import type { HomeSize, CrewSize, MoveType } from '@/types';

// Hours and prices come from lib/pricing — this list only names the sizes.
// It used to carry its own hours and its own packing rate, and the 2-bedroom
// "from" here drifted to $710 while /pricing said $645.
const SIZES: { value: HomeSize; label: string }[] = [
  { value: 'studio', label: 'Studio' },
  { value: '1br', label: '1 BR' },
  { value: '2br', label: '2 BR' },
  { value: '3br', label: '3 BR' },
  { value: '4br+', label: '4+ BR' },
  { value: 'office', label: 'Office' },
];
const packingPrice = packingStartingPrice;

const PARTICLES = [
  { top: '18%', left: '8%',  size: 3, cls: 'animate-float-a' },
  { top: '62%', left: '5%',  size: 2, cls: 'animate-float-b' },
  { top: '35%', left: '48%', size: 2, cls: 'animate-float-c' },
  { top: '75%', left: '72%', size: 3, cls: 'animate-float-a' },
  { top: '22%', left: '90%', size: 2, cls: 'animate-float-b' },
  { top: '55%', left: '85%', size: 3, cls: 'animate-float-c' },
];

export default function HeroSection() {
  const [moveType, setMoveType] = useState<MoveType>('local');
  const [homeSize, setHomeSize] = useState<HomeSize | null>(null);
  const [crew, setCrew] = useState<CrewSize>(2);

  const showSizeGrid = moveType === 'local' || moveType === 'packing-only';
  const sizeHours = homeSize ? startingHours(homeSize, moveType === 'packing-only') : null;
  // Holiday special (owner, 2026-12-15): a local move with 2 movers, booked by
  // January 15, is $499 for the first 3 hours, then $129/hr in 15-minute steps.
  const fromLocal = (size: HomeSize, c: CrewSize) => holidayStartingPrice(size, c) ?? localStartingPrice(size, c);
  const holidayPrice = homeSize && moveType === 'local' ? holidayStartingPrice(homeSize, crew) : null;
  const price =
    homeSize && moveType === 'local'
      ? fromLocal(homeSize, crew)
      : homeSize && moveType === 'packing-only'
        ? packingPrice(homeSize, crew)
        : null;

  const quoteHref = `/quote${moveType ? `?type=${moveType}` : ''}${homeSize ? `&size=${homeSize}` : ''}${crew ? `&crew=${crew}` : ''}`;

  // min-h-[100dvh] (not min-h-screen) prevents iOS Safari layout jump
  // when the URL bar shows/hides. Critical for mobile hero sections.
  return (
    <section className="relative min-h-[100dvh] flex items-center overflow-hidden bg-charcoal">
      {/* Background */}
      <div className="absolute inset-0 animate-kenburns">
        <Image
          src="/images/Hero.png"
          alt="Easy Move Florida crew during a local residential move in South Florida"
          fill
          priority
          sizes="100vw"
          className="object-cover object-[center_40%]"
        />
      </div>
      <div className="absolute inset-0 bg-charcoal/50" />
      <div className="absolute inset-0 bg-gradient-to-t from-charcoal/90 via-charcoal/10 to-charcoal/35" />
      <div
        className="absolute inset-0"
        style={{ background: 'radial-gradient(ellipse 80% 70% at 50% 45%, transparent 40%, rgba(28,28,30,0.35) 100%)' }}
      />
      <div className="absolute inset-0 grain-overlay z-[2]" />
      <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-gold z-[3]" />
      <div className="absolute bottom-0 left-0 right-0 h-px gold-separator z-[3]" />

      {/* Ambient glow orb */}
      <div
        className="absolute -left-32 top-1/3 w-[560px] h-[560px] rounded-full pointer-events-none z-[2] hero-orb"
        style={{ background: 'radial-gradient(circle, rgba(201,168,76,0.07) 0%, transparent 70%)' }}
      />

      {/* Floating particles */}
      {PARTICLES.map((p, i) => (
        <span
          key={i}
          aria-hidden
          className={`absolute rounded-full bg-gold/30 pointer-events-none z-[2] ${p.cls}`}
          style={{ top: p.top, left: p.left, width: p.size, height: p.size }}
        />
      ))}

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pt-28 pb-12 lg:pt-32 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">

          {/* ── Left: Headline ─────────────────────────────────────── */}
          <div className="lg:col-span-6">
            <HolidaySpecial className="mb-6" />
            {/* Eyebrow badge */}
            <div
              className="hero-slide-l inline-flex items-center gap-2 border border-gold/40 bg-black/20 backdrop-blur-[2px] px-4 py-1.5 mb-3"
              style={{ animationDelay: '0.05s' }}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-gold inline-block shrink-0" />
              <span className="text-gold text-xs font-semibold tracking-[0.08em] sm:tracking-[0.2em] uppercase">
                Hollywood · Aventura · Sunny Isles · Fort Lauderdale · Miami
              </span>
            </div>

            {/* Real Thumbtack rating ribbon */}
            <a
              href={THUMBTACK.url}
              target="_blank"
              rel="noopener noreferrer"
              className="hero-slide-l inline-flex items-center gap-2 mb-6 hover:opacity-80 transition-opacity"
              style={{ animationDelay: '0.12s' }}
            >
              <span className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map(i => <Star key={i} size={12} className="fill-gold text-gold" />)}
              </span>
              <span className="text-white/80 text-xs font-semibold">
                {THUMBTACK.rating} · {THUMBTACK.reviewCount} reviews on Thumbtack
              </span>
            </a>

            {/* Word-by-word headline reveal — CSS, not motion/react. This H1 is
                the LCP element; animating it through hydration measured 8.7s LCP
                on mobile. The stagger is the same, it just starts at first paint.
                See .hero-word in globals.css. */}
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.4rem] font-bold text-white leading-[1.08] mb-5 drop-shadow-[0_2px_24px_rgba(0,0,0,0.5)]">
              {'South Florida movers'.split(' ').flatMap((word, i, arr) => [
                <span key={i} className="hero-word" style={{ animationDelay: `${0.04 + i * 0.045}s` }}>
                  {word}
                </span>,
                i < arr.length - 1 ? ' ' : null,
              ])}
              <br />
              <span className="gold-text">
                {'you can trust.'.split(' ').flatMap((word, i, arr) => [
                  <span key={i} className="hero-word" style={{ animationDelay: `${0.175 + i * 0.045}s` }}>
                    {word}
                  </span>,
                  i < arr.length - 1 ? ' ' : null,
                ])}
              </span>
            </h1>

            {/* Subhead */}
            <p
              className="hero-rise text-gray-300 text-base lg:text-lg max-w-lg mb-8 leading-relaxed"
              style={{ animationDelay: '0.22s' }}
            >
              From $129/hour with 3-hour minimum. Russian + English. WhatsApp.
              Owner-led crew, transparent pricing, careful handling.
            </p>

            {/* Key selling points */}
            <div className="space-y-2.5 mb-8 hidden lg:block">
              {[
                'Hourly rate locked — same rate if the job runs longer',
                'Building / HOA / COI paperwork handled',
                'Owner-led by Evgenii, direct WhatsApp',
              ].map((item, i) => (
                <div
                  key={item}
                  className="hero-slide-l flex items-center gap-2.5"
                  style={{ animationDelay: `${0.3 + i * 0.08}s` }}
                >
                  <CheckCircle size={14} className="text-gold shrink-0" />
                  <span className="text-white/70 text-sm">{item}</span>
                </div>
              ))}
            </div>

            {/* Phone + availability — desktop */}
            <div
              className="hero-rise hidden lg:flex items-center gap-5"
              style={{ animationDelay: '0.5s' }}
            >
              <a
                href="tel:+17863051844"
                className="inline-flex items-center gap-2 text-white font-bold text-sm hover:text-gold transition-colors"
              >
                <Phone size={15} className="text-gold" />
                786-305-1844
              </a>
              <span className="text-white/20">|</span>
              <a
                href={whatsappUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-white/70 text-sm font-semibold hover:text-gold transition-colors"
              >
                <MessageCircle size={13} className="text-gold" />
                WhatsApp
              </a>
            </div>
          </div>

          {/* ── Right: Calculator Card ────────────────────────────── */}
          <div className="hero-card lg:col-span-6" style={{ animationDelay: '0.1s' }}>
            <div className="bg-white shadow-[0_25px_60px_rgba(0,0,0,0.4)] w-full overflow-hidden">

              {/* Card header — dark with rates */}
              <div className="bg-charcoal px-5 sm:px-6 py-4">
                <p className="text-white font-display text-base font-bold mb-2">Calculate My Move</p>
                <div className="flex items-center gap-3 text-gray-400 text-[11px]">
                  <span><span className="text-gold font-semibold">$129</span>/hr · 2 movers</span>
                  <span className="text-white/20">|</span>
                  <span><span className="text-gold font-semibold">$179</span>/hr · 3 movers</span>
                  <span className="text-white/20">|</span>
                  <span>3-hr min</span>
                </div>
              </div>

              {/* Card body */}
              <div className="px-5 sm:px-6 py-5">

                {/* Move type */}
                <p className="text-charcoal text-[11px] font-semibold uppercase tracking-wider mb-2">Type of move</p>
                <div className="grid grid-cols-4 gap-1.5 mb-5">
                  {([
                    { v: 'local' as MoveType, l: 'Local' },
                    { v: 'long-distance' as MoveType, l: 'Long Dist.' },
                    { v: 'packing-only' as MoveType, l: 'Packing' },
                    { v: 'specialty' as MoveType, l: 'Specialty' },
                  ]).map(t => (
                    <button
                      key={t.v}
                      onClick={() => { setMoveType(t.v); setHomeSize(null); }}
                      className={`py-2 px-1 text-[11px] font-semibold border transition-all duration-150 text-center ${
                        moveType === t.v
                          ? 'border-gold bg-gold text-charcoal'
                          : 'border-gray-200 text-gray-500 hover:border-gold/40 hover:bg-gold/5'
                      }`}
                    >
                      {t.l}
                    </button>
                  ))}
                </div>

                {/* Home size grid */}
                {showSizeGrid && (
                  <>
                    <p className="text-charcoal text-[11px] font-semibold uppercase tracking-wider mb-2">Home size</p>
                    <div className="grid grid-cols-3 gap-1.5 mb-5">
                      {SIZES.map(s => {
                        const sizePrice = moveType === 'local'
                          ? fromLocal(s.value, crew)
                          : packingPrice(s.value, crew);
                        return (
                          <button
                            key={s.value}
                            onClick={() => { setHomeSize(s.value); setCrew((c) => effectiveCrew(s.value, c)); }}
                            className={`py-2.5 px-2 text-center border transition-all duration-150 ${
                              homeSize === s.value
                                ? 'border-gold bg-gold text-charcoal'
                                : 'border-gray-200 text-gray-500 hover:border-gold/40 hover:bg-gold/5'
                            }`}
                          >
                            <span className={`block text-xs font-bold ${homeSize === s.value ? 'text-charcoal' : 'text-charcoal'}`}>
                              {s.label}
                            </span>
                            <span className={`block text-[10px] mt-0.5 ${homeSize === s.value ? 'text-charcoal/80' : 'text-gray-500'}`}>
                              from {formatCurrency(sizePrice)}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}

                {/* Crew toggle */}
                {homeSize && showSizeGrid && (
                  <div className="grid grid-cols-3 gap-1.5 mb-5">
                    {crewOptions(homeSize).map(c => {
                      const isActive = crew === c;
                      const crewPrice = moveType === 'local'
                        ? fromLocal(homeSize, c)
                        : packingPrice(homeSize, c);
                      return (
                        <button
                          key={c}
                          onClick={() => setCrew(c)}
                          className={`py-3 text-center border transition-all duration-150 ${
                            isActive
                              ? 'border-gold bg-gold/10'
                              : 'border-gray-200 hover:border-gold/40'
                          }`}
                        >
                          <span className="block text-xs font-bold text-charcoal">
                            {c} {moveType === 'packing-only' ? 'Packers' : 'Movers'}
                          </span>
                          <span className="block text-[10px] text-gray-500 mt-0.5">
                            ${moveType === 'packing-only' ? PACKING_HOURLY_RATE[c] : HOURLY_RATE[c]}/hr · {formatCurrency(crewPrice)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Price reveal */}
                {price !== null && (
                  <div className="bg-charcoal p-5 text-center mb-5 relative overflow-hidden">
                    <div className="absolute inset-0 grain-overlay opacity-50" />
                    <div className="relative">
                      <p className="text-gold text-[10px] uppercase tracking-[0.2em] font-semibold mb-1">
                        {holidayPrice !== null ? 'Holiday special price' : 'Your starting price'}
                      </p>
                      <p className="font-display text-4xl font-bold text-white mb-1">{formatCurrency(price)}</p>
                      <p className="text-gray-400 text-xs">
                        {sizeHours} hrs · {crew} {moveType === 'packing-only' ? 'packers' : 'movers'}
                        {moveType === 'local' ? (holidayPrice !== null ? ' · truck included' : ` · incl. $${TRUCK_FEE[crew]} truck`) : ''}
                      </p>
                      {holidayPrice !== null && homeSize && (
                        <p className="text-gray-400 text-xs mt-1">
                          Book by January 15 · then ${HOURLY_RATE[2]}/hr in 15-min steps · regular price {formatCurrency(localStartingPrice(homeSize, crew))}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* Specialty / Long-distance message */}
                {(moveType === 'specialty' || moveType === 'long-distance') && (
                  <div className="bg-cream p-5 text-center mb-5">
                    <p className="font-display text-lg font-bold text-charcoal mb-1">Custom Quote</p>
                    <p className="text-gray-400 text-xs leading-relaxed">
                      {moveType === 'specialty'
                        ? 'Every specialty move is unique — a coordinator will provide your estimate.'
                        : 'Long-distance pricing depends on distance and volume. Get a free quote below.'}
                    </p>
                  </div>
                )}

                {/* CTA */}
                <Link href={quoteHref} className="block">
                  <Button variant="primary" size="lg" className="w-full gap-2 shadow-[0_0_24px_rgba(201,168,76,0.3)]">
                    Calculate My Move <ArrowRight size={15} />
                  </Button>
                </Link>

                {/* WhatsApp secondary */}
                <a
                  href={whatsappUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 flex items-center justify-center gap-2 w-full border border-charcoal/15 text-charcoal text-sm font-semibold py-3 hover:border-gold hover:text-gold transition-colors"
                >
                  <MessageCircle size={15} /> WhatsApp Us
                </a>

                {/* Microcopy */}
                <div className="flex items-center justify-center gap-3 mt-3 text-gray-500 text-[10px]">
                  <span>No obligation</span>
                  <span className="w-0.5 h-0.5 rounded-full bg-gray-300" />
                  <span>Owner-led</span>
                  <span className="w-0.5 h-0.5 rounded-full bg-gray-300" />
                  <span>COI on request</span>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Trust badges — mobile only */}
        <div
          className="hero-rise flex flex-wrap items-center justify-center gap-4 mt-8 lg:hidden"
          style={{ animationDelay: '0.35s' }}
        >
          <div className="flex items-center gap-2 text-white/60">
            <CheckCircle size={13} className="text-gold shrink-0" />
            <span className="text-[11px] tracking-wider uppercase">Owner-Led</span>
          </div>
          <div className="flex items-center gap-2 text-white/60">
            <CheckCircle size={13} className="text-gold shrink-0" />
            <span className="text-[11px] tracking-wider uppercase">COI on Request</span>
          </div>
          <div className="flex items-center gap-2 text-white/60">
            <CheckCircle size={13} className="text-gold shrink-0" />
            <span className="text-[11px] tracking-wider uppercase">RU + EN</span>
          </div>
        </div>
      </div>
    </section>
  );
}

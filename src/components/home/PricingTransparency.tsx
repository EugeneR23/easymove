'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { HOURLY_RATE, MIN_HOURS, TRUCK_FEE } from '@/lib/pricing';
import { hoursSentence } from '@/lib/data/hours';
import { whatsappUrl } from '@/lib/data/contact';

const COPY = {
  en: {
    tiers: [
      {
        label: 'Crew of 2',
        price: HOURLY_RATE[2],
        note: `${MIN_HOURS}-hour minimum + $${TRUCK_FEE[2]}/day truck`,
        photo: { src: '/images/Real/1-hd.jpg', alt: 'Packed moving boxes stacked beside the stairs of a South Florida apartment', pos: 'object-[center_75%]' },
        body: 'Furniture pads, stretch wrap and basic disassembly are in the rate. Best for studios and 1BR apartments.',
        highlight: false,
      },
      {
        label: 'Crew of 3',
        price: HOURLY_RATE[3],
        note: `${MIN_HOURS}-hour minimum + $${TRUCK_FEE[3]}/day truck`,
        photo: { src: '/images/Real/4-hd.jpg', alt: 'Armchairs wrapped in stretch film and labelled boxes ready to load', pos: 'object-center' },
        body: 'Same inclusions, faster crew. Best for 2BR+, walk-ups, and larger inventory.',
        highlight: true,
      },
    ],
    eyebrow: 'Pricing',
    h2: [`$${HOURLY_RATE[2]}/hr for two movers.`, `$${HOURLY_RATE[3]}/hr for three.`],
    intro: `Three-hour minimum, plus the truck as its own line on the estimate — charged per day at the crew rate, $${TRUCK_FEE[2]} with two movers and $${TRUCK_FEE[3]} with three, with fuel, tolls and mileage inside it. The rate is locked before we start and does not change on move day.`,
    common: 'Most common', from: 'from', per: '/hr',
    cta: 'Calculate My Move', href: '/quote',
    wa: 'WhatsApp Us', waText: 'Hi, I\'d like a moving quote — sending photos now.',
    photos: `Send photos via WhatsApp for a tighter estimate — we reply during business hours, ${hoursSentence('en')}.`,
    cities: 'What a move costs, city by city, with totals by home size:',
  },
  ru: {
    tiers: [
      {
        label: 'Бригада из 2 человек',
        price: HOURLY_RATE[2],
        note: `Минимум ${MIN_HOURS} часа + трак $${TRUCK_FEE[2]} в день`,
        photo: { src: '/images/Real/1-hd.jpg', alt: 'Упакованные коробки у лестницы в квартире в Южной Флориде', pos: 'object-[center_75%]' },
        body: 'Мебельные одеяла, стрейч-плёнка и простая разборка мебели входят в ставку. Подходит для студии и квартиры с одной спальней.',
        highlight: false,
      },
      {
        label: 'Бригада из 3 человек',
        price: HOURLY_RATE[3],
        note: `Минимум ${MIN_HOURS} часа + трак $${TRUCK_FEE[3]} в день`,
        photo: { src: '/images/Real/2-hd.jpg', alt: 'Трак, загруженный до потолка коробками и мебелью в защитных одеялах', pos: 'object-center' },
        body: 'Входит то же самое, но работа идёт быстрее. Подходит для двух спален и больше, для дома без лифта и большого объёма вещей.',
        highlight: true,
      },
    ],
    eyebrow: 'Цены',
    h2: [`$${HOURLY_RATE[2]}/час за двоих грузчиков.`, `$${HOURLY_RATE[3]}/час за троих.`],
    intro: `Минимум ${MIN_HOURS} часа. Трак идёт в смете отдельной строкой: $${TRUCK_FEE[2]} в день с двумя грузчиками и $${TRUCK_FEE[3]} с тремя, топливо, платные дороги и пробег уже внутри. Ставку фиксируем до начала работы, в день переезда она не меняется.`,
    common: 'Берут чаще всего', from: 'от', per: '/час',
    cta: 'Рассчитать переезд', href: '#zayavka',
    wa: 'Написать в WhatsApp', waText: 'Здравствуйте, хочу рассчитать переезд. Сейчас пришлю фото.',
    photos: `Пришлите фото вещей в WhatsApp, и расчёт будет точнее. Отвечаем в рабочее время: ${hoursSentence('ru')}.`,
    cities: 'Сколько стоит переезд в вашем городе, с итогами по размеру квартиры:',
  },
};

export interface CostLink { href: string; city: string }

export default function PricingTransparency({ costLinks = [], locale = 'en' }: { costLinks?: CostLink[]; locale?: 'en' | 'ru' }) {
  const c = COPY[locale];
  return (
    <section id="pricing" className="section-padding bg-cream">
      <div className="container-max">
        <div className="text-center mb-10 md:mb-12 max-w-2xl mx-auto">
          <div className="w-8 h-px bg-gold mx-auto mb-6" />
          <p className="text-charcoal text-xs font-semibold tracking-[0.3em] uppercase mb-3">{c.eyebrow}</p>
          <h2 className="font-display text-3xl md:text-5xl font-bold text-charcoal leading-tight mb-4">
            {c.h2[0]} <span className="gold-text">{c.h2[1]}</span>
          </h2>
          <p className="text-gray-500 leading-relaxed">
            {c.intro}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-6 max-w-5xl mx-auto">
          {c.tiers.map((t) => (
            <div
              key={t.label}
              className={`relative border bg-white shadow-[0_18px_40px_-24px_rgba(16,44,55,0.45)] ${
                t.highlight ? 'border-gold' : 'border-gray-200'
              } flex flex-col`}
            >
              {t.highlight && (
                <div className="absolute z-10 -top-3 left-7 bg-gold px-3 py-1 text-xs font-bold text-navy">
                  {c.common}
                </div>
              )}
              <div className="relative h-48 md:h-60">
                <Image src={t.photo.src} alt={t.photo.alt} fill sizes="(max-width: 768px) 100vw, 500px" className={`object-cover ${t.photo.pos}`} />
              </div>
              <div className="p-7">
              <p className="text-charcoal text-xs font-semibold tracking-[0.2em] uppercase mb-4">
                {t.label}
              </p>
              <div className="mb-2">
                {t.price !== null ? (
                  <>
                    <span className="text-gray-500 text-sm align-top mr-1">{c.from}</span>
                    <span className="font-display text-5xl font-bold text-charcoal">${t.price}</span>
                    <span className="text-gray-600 text-sm ml-1">{c.per}</span>
                  </>
                ) : (
                  <span className="font-display text-3xl font-bold text-charcoal">Custom estimate</span>
                )}
              </div>
              <p className="text-pine text-sm font-semibold mb-4">{t.note}</p>
              <p className="text-gray-500 text-sm leading-relaxed">{t.body}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col sm:flex-row gap-3 justify-center items-center">
          <Link
            href={c.href}
            className="inline-flex items-center gap-2 bg-gold text-navy font-bold px-6 py-3 hover:bg-gold/90 transition-colors"
          >
            {c.cta} <ArrowRight size={15} />
          </Link>
          <a
            href={whatsappUrl(c.waText)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 border border-charcoal/20 text-charcoal font-semibold px-6 py-3 hover:border-gold hover:text-gold transition-colors"
          >
            {c.wa}
          </a>
        </div>
        <p className="text-center text-gray-600 text-sm mt-4 max-w-lg mx-auto">
          {c.photos}
        </p>
        {costLinks.length > 0 && (
          <p className="text-center text-gray-600 text-sm mt-6 max-w-3xl mx-auto leading-relaxed">
            {c.cities}{' '}
            {costLinks.map((l, i) => (
              <span key={l.href}>
                {i > 0 && ', '}
                <Link href={l.href} className="text-pine underline underline-offset-2 hover:text-gold-dark">{l.city}</Link>
              </span>
            ))}
            .
          </p>
        )}
      </div>
    </section>
  );
}

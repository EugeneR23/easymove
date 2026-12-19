'use client';

import { MessageCircle, Phone, Mail } from 'lucide-react';
import { HOLIDAY_SPECIAL } from '@/lib/pricing';
import { holidayCopy, holidayUntil } from '@/lib/pricingCopy';
import { useHoliday } from '@/components/home/HolidayGate';
import { telHref, emailHref, whatsappUrl } from '@/lib/data/contact';

/**
 * The holiday offer as a coupon at the top of the hero's text column on the
 * three homepages: on screen before any scrolling (owner, 2026-12-05).
 *
 * Under the coupon, three ways to ask for the quote (owner, 2026-12-06):
 * WhatsApp with the message written, a call, and an email whose body already
 * lists what the coordinator needs to price the move. ContactClickTracker
 * counts all three by their href, so nothing here reports on its own.
 *
 * Motion, all CSS (globals.css, .ticket-*): the coupon drops in once on load,
 * and a light sweeps across the gold stub every few seconds to pull the eye to
 * the price. Both stop under prefers-reduced-motion. The notches are a mask,
 * so they cut through to the photo.
 *
 * Every figure comes from HOLIDAY_SPECIAL in pricing.ts, and the offer's words
 * from holidayCopy() in pricingCopy.ts (owner, 2026-12-15): the deadline is for
 * booking, the time past 3 hours, truck and parking, larger jobs and the crew
 * rule sit right under the price. It renders nothing once the booking deadline
 * has passed (HolidayGate), so nobody has to remember to remove it.
 */
type Locale = 'en' | 'ru' | 'ua';

const { price } = HOLIDAY_SPECIAL;

const COPY: Record<Locale, {
  title: string; ask: string;
  whatsapp: string; call: string; email: string;
  waMessage: string; mailSubject: string; mailBody: string;
}> = {
  en: {
    title: 'Holiday Special',
    ask: 'Ask for your quote',
    whatsapp: 'WhatsApp',
    call: 'Call',
    email: 'Email',
    waMessage: `Hi, I'd like the $${price} holiday special`,
    mailSubject: `Holiday special $${price}: quote request`,
    mailBody: `Hi, I'd like the $${price} holiday special.\n\nMove date:\nFrom (city):\nTo (city):\nHome size:\nMy phone:\n`,
  },
  ru: {
    title: 'Праздничная акция',
    ask: 'Запросить расчёт',
    whatsapp: 'WhatsApp',
    call: 'Позвонить',
    email: 'Email',
    waMessage: `Здравствуйте, хочу праздничное предложение за $${price}`,
    mailSubject: `Праздничная акция $${price}: запрос расчёта`,
    mailBody: `Здравствуйте, хочу праздничное предложение за $${price}.\n\nДата переезда:\nОткуда (город):\nКуда (город):\nРазмер жилья:\nМой телефон:\n`,
  },
  ua: {
    title: 'Святкова акція',
    ask: 'Запитати розрахунок',
    whatsapp: 'WhatsApp',
    call: 'Подзвонити',
    email: 'Email',
    waMessage: `Вітаю, хочу святкову пропозицію за $${price}`,
    mailSubject: `Святкова акція $${price}: запит розрахунку`,
    mailBody: `Вітаю, хочу святкову пропозицію за $${price}.\n\nДата переїзду:\nЗвідки (місто):\nКуди (місто):\nРозмір житла:\nМій телефон:\n`,
  },
};

const btn =
  'inline-flex items-center justify-center gap-1.5 min-h-[48px] px-2 text-sm sm:text-base font-semibold transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold';

export default function HolidaySpecial({ locale = 'en', className = '' }: { locale?: Locale; className?: string } = {}) {
  const t = COPY[locale] ?? COPY.en;
  const h = holidayCopy(locale);
  if (!useHoliday()) return null;
  return (
    <div data-promo="holiday-special" className={`ticket-in w-full max-w-[30rem] ${className}`}>
      <div className="ticket flex drop-shadow-[0_10px_28px_rgba(0,0,0,0.45)]">
        <div className="ticket-sheen relative overflow-hidden flex shrink-0 w-[var(--stub)] items-center justify-center bg-gradient-gold border-r-2 border-dashed border-charcoal/25">
          <p className="relative font-display font-bold text-charcoal leading-none text-4xl sm:text-5xl">${price}</p>
        </div>
        <div className="flex-1 min-w-0 bg-charcoal/85 backdrop-blur-sm ring-1 ring-inset ring-gold/35 px-3.5 py-3.5 sm:px-5 sm:py-4">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
            <p className="font-display text-white text-lg sm:text-xl font-semibold leading-tight">{t.title}</p>
            <p className="text-gold text-sm">{holidayUntil(locale)}</p>
          </div>
          <p className="text-gray-200 text-base leading-snug mt-1">{h.title.replace(/^[^:]*:\s*/, '')} {h.crew}</p>
          <p className="text-gray-400 text-sm leading-snug mt-1">{h.best}</p>
        </div>
      </div>

      <p className="mt-2 bg-charcoal/70 backdrop-blur-sm px-3.5 py-2.5 sm:px-5 text-gray-300 text-sm leading-snug">
        {h.after} {h.extras} {h.crewOnly} {h.bigger}
      </p>

      <p className="text-gray-300 text-sm mt-2">{t.ask}</p>
      <div className="grid grid-cols-3 gap-2 mt-1.5">
        <a
          href={whatsappUrl(t.waMessage)}
          target="_blank"
          rel="noopener noreferrer"
          className={`${btn} bg-gradient-gold text-charcoal hover:brightness-105`}
        >
          <MessageCircle size={17} aria-hidden className="shrink-0" />
          {t.whatsapp}
        </a>
        <a href={telHref()} className={`${btn} border border-white/25 bg-charcoal/70 backdrop-blur-sm text-white hover:border-gold hover:bg-charcoal/90`}>
          <Phone size={17} aria-hidden className="shrink-0 text-gold" />
          {t.call}
        </a>
        <a href={emailHref(t.mailSubject, t.mailBody)} className={`${btn} border border-white/25 bg-charcoal/70 backdrop-blur-sm text-white hover:border-gold hover:bg-charcoal/90`}>
          <Mail size={17} aria-hidden className="shrink-0 text-gold" />
          {t.email}
        </a>
      </div>
    </div>
  );
}

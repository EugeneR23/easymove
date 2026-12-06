import { MessageCircle } from 'lucide-react';
import { HOLIDAY_SPECIAL } from '@/lib/pricing';
import { whatsappUrl } from '@/lib/data/contact';

/**
 * The holiday offer as a coupon at the top of the hero's text column on the
 * three homepages: on screen before any scrolling (owner, 2026-12-05), and
 * aligned with the headline instead of spanning the page above it. The whole
 * coupon is one link to WhatsApp; the phone is already in the header.
 *
 * The notches are a CSS mask (.ticket in globals.css), so they cut through to
 * the hero photo instead of being circles painted in a guessed colour.
 * Every figure comes from HOLIDAY_SPECIAL in pricing.ts. Remove the three
 * <HolidaySpecial /> lines when the offer ends.
 */
type Locale = 'en' | 'ru' | 'ua';

const { price, hours, crew, until } = HOLIDAY_SPECIAL;

const COPY: Record<Locale, { title: string; what: string; until: string; book: string; waMessage: string }> = {
  en: {
    title: 'Holiday special',
    what: `${hours} hours, ${crew} movers and a truck`,
    until: until.en,
    book: 'Book on WhatsApp',
    waMessage: `Hi, I'd like the $${price} holiday special`,
  },
  ru: {
    title: 'Праздничная акция',
    what: `${hours} часа, ${crew} грузчика и трак`,
    until: until.ru,
    book: 'Забронировать в WhatsApp',
    waMessage: `Здравствуйте, хочу праздничное предложение за $${price}`,
  },
  ua: {
    title: 'Святкова акція',
    what: `${hours} години, ${crew} вантажники і трак`,
    until: until.ua,
    book: 'Забронювати у WhatsApp',
    waMessage: `Вітаю, хочу святкову пропозицію за $${price}`,
  },
};

export default function HolidaySpecial({ locale = 'en', className = '' }: { locale?: Locale; className?: string } = {}) {
  const t = COPY[locale] ?? COPY.en;
  return (
    <a
      href={whatsappUrl(t.waMessage)}
      target="_blank"
      rel="noopener noreferrer"
      data-promo="holiday-special"
      aria-label={`${t.title}: $${price}, ${t.what}. ${t.until}. ${t.book}`}
      className={`ticket group flex w-full max-w-[30rem] drop-shadow-[0_10px_28px_rgba(0,0,0,0.45)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold ${className}`}
    >
      <span className="flex shrink-0 w-[var(--stub)] items-center justify-center bg-gradient-gold border-r-2 border-dashed border-charcoal/25">
        <span className="font-display font-bold text-charcoal leading-none text-4xl sm:text-5xl">${price}</span>
      </span>

      <span className="flex-1 min-w-0 bg-charcoal/85 backdrop-blur-sm ring-1 ring-inset ring-gold/35 px-3.5 py-3.5 sm:px-5 sm:py-4 transition-colors duration-200 group-hover:bg-charcoal/95">
        <span className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
          <span className="font-display text-white text-lg sm:text-xl font-semibold leading-tight">{t.title}</span>
          <span className="text-gold text-sm">{t.until}</span>
        </span>
        <span className="block text-gray-200 text-base leading-snug mt-1">{t.what}</span>
        <span className="mt-2.5 inline-flex items-center gap-1.5 text-gold text-sm font-semibold underline-offset-4 group-hover:underline">
          <MessageCircle size={15} aria-hidden />
          {t.book}
        </span>
      </span>
    </a>
  );
}

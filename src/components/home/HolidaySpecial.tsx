import { Snowflake, MessageCircle, Phone } from 'lucide-react';
import { HOLIDAY_SPECIAL } from '@/lib/pricing';
import { PHONE, telHref, whatsappUrl } from '@/lib/data/contact';

/**
 * The holiday offer, as a strip at the top of the hero on the three homepages,
 * so it is on screen before any scrolling (owner, 2026-12-05). Every figure
 * comes from HOLIDAY_SPECIAL in pricing.ts. Remove the three <HolidaySpecial />
 * lines when the offer ends; nothing else depends on it.
 */
type Locale = 'en' | 'ru' | 'ua';

const { price, hours, crew, until } = HOLIDAY_SPECIAL;

const COPY: Record<Locale, { label: string; eyebrow: string; items: string[]; book: string; waMessage: string }> = {
  en: {
    label: 'Holiday Special',
    eyebrow: `Holiday Special · ${until.en}`,
    items: [`${hours} hours`, `${crew} movers`, '1 truck'],
    book: `Book for $${price}`,
    waMessage: `Hi, I'd like the $${price} holiday special`,
  },
  ru: {
    label: 'Праздничная акция',
    eyebrow: `Праздничная акция · ${until.ru}`,
    items: [`${hours} часа`, `${crew} грузчика`, '1 трак'],
    book: `Забронировать за $${price}`,
    waMessage: `Здравствуйте, хочу праздничное предложение за $${price}`,
  },
  ua: {
    label: 'Святкова акція',
    eyebrow: `Святкова акція · ${until.ua}`,
    items: [`${hours} години`, `${crew} вантажники`, '1 трак'],
    book: `Забронювати за $${price}`,
    waMessage: `Вітаю, хочу святкову пропозицію за $${price}`,
  },
};

export default function HolidaySpecial({ locale = 'en' }: { locale?: Locale } = {}) {
  const t = COPY[locale] ?? COPY.en;
  return (
    <aside
      aria-label={t.label}
      data-promo="holiday-special"
      className="relative overflow-hidden mb-8 lg:mb-10 border border-gold/60 bg-charcoal/85 backdrop-blur-sm shadow-[0_0_48px_rgba(201,168,76,0.18)]"
    >
      <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-gold" />
      <Snowflake aria-hidden className="absolute -top-5 -right-5 w-24 h-24 text-gold/10" strokeWidth={1} />

      <div className="relative flex flex-col gap-4 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between lg:gap-8 lg:px-8">
        <div>
          <p className="inline-flex items-center gap-2 text-gold text-xs font-semibold uppercase tracking-[0.14em] sm:tracking-[0.2em]">
            <Snowflake size={14} aria-hidden className="shrink-0" />
            {t.eyebrow}
          </p>
          <div className="flex items-center gap-4 sm:gap-6 mt-2">
            <p className="font-display font-bold leading-none text-5xl sm:text-6xl bg-gradient-gold bg-clip-text text-transparent">
              ${price}
            </p>
            <ul className="flex flex-wrap items-center gap-x-3 gap-y-1 text-white font-semibold text-base sm:text-xl">
              {t.items.map((item, i) => (
                <li key={item} className="flex items-center gap-3">
                  {i > 0 && <span aria-hidden className="w-1 h-1 rounded-full bg-gold" />}
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 shrink-0">
          <a
            href={whatsappUrl(t.waMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 bg-gradient-gold text-charcoal font-semibold text-base px-6 py-3 min-h-[48px] transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98]"
          >
            <MessageCircle size={18} aria-hidden />
            {t.book}
          </a>
          <a
            href={telHref()}
            className="hidden sm:inline-flex items-center justify-center gap-2 border border-white/25 text-white font-semibold text-base px-6 py-3 min-h-[48px] transition-colors duration-200 hover:bg-white/[0.06] hover:border-white/40"
          >
            <Phone size={18} aria-hidden className="text-gold" />
            {PHONE.display}
          </a>
        </div>
      </div>
    </aside>
  );
}

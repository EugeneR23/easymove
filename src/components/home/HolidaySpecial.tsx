import { Clock, Users, Truck, Snowflake, MessageCircle, Phone } from 'lucide-react';
import { HOLIDAY_SPECIAL, HOURLY_RATE } from '@/lib/pricing';
import { PHONE, telHref, whatsappUrl } from '@/lib/data/contact';

/**
 * The holiday offer, directly under the hero on the three homepages. Every
 * figure comes from HOLIDAY_SPECIAL in pricing.ts, so the banner cannot drift
 * from the price the owner set. Remove the three <HolidaySpecial /> lines when
 * the offer ends; nothing else depends on it.
 */
type Locale = 'en' | 'ru' | 'ua';

const { price, hours, crew, until } = HOLIDAY_SPECIAL;

const COPY: Record<Locale, {
  eyebrow: string; title: string; hours: string; crew: string; truck: string;
  note: string; book: string; waMessage: string;
}> = {
  en: {
    eyebrow: `Holiday offer · ${until.en}`,
    title: 'Holiday Special',
    hours: `${hours} hours`,
    crew: `${crew} movers`,
    truck: '1 truck',
    note: `One flat price for the first ${hours} hours, truck included. Extra time at the regular $${HOURLY_RATE[crew]}/hr.`,
    book: `Book for $${price}`,
    waMessage: `Hi, I'd like the $${price} holiday special`,
  },
  ru: {
    eyebrow: `Праздничное предложение · ${until.ru}`,
    title: 'Holiday Special',
    hours: `${hours} часа`,
    crew: `${crew} грузчика`,
    truck: '1 трак',
    note: `Одна цена за первые ${hours} часа, трак включён. Дополнительное время по обычной ставке $${HOURLY_RATE[crew]}/час.`,
    book: `Забронировать за $${price}`,
    waMessage: `Здравствуйте, хочу праздничное предложение за $${price}`,
  },
  ua: {
    eyebrow: `Святкова пропозиція · ${until.ua}`,
    title: 'Holiday Special',
    hours: `${hours} години`,
    crew: `${crew} вантажники`,
    truck: '1 трак',
    note: `Одна ціна за перші ${hours} години, трак включено. Додатковий час за звичайною ставкою $${HOURLY_RATE[crew]}/год.`,
    book: `Забронювати за $${price}`,
    waMessage: `Вітаю, хочу святкову пропозицію за $${price}`,
  },
};

export default function HolidaySpecial({ locale = 'en' }: { locale?: Locale } = {}) {
  const t = COPY[locale] ?? COPY.en;
  const items = [
    { icon: Clock, label: t.hours },
    { icon: Users, label: t.crew },
    { icon: Truck, label: t.truck },
  ];
  return (
    <section aria-label={t.title} className="relative bg-charcoal overflow-hidden px-4 py-10 md:py-14">
      <div className="absolute inset-0 grain-overlay" />
      <div className="relative max-w-5xl mx-auto border border-gold/50 bg-gradient-to-br from-gold/[0.14] via-transparent to-gold/[0.08] shadow-[0_0_60px_rgba(201,168,76,0.12)]">
        <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-gold" />
        <Snowflake aria-hidden className="absolute -top-6 -right-6 w-32 h-32 md:w-44 md:h-44 text-gold/10" strokeWidth={1} />
        <Snowflake aria-hidden className="absolute -bottom-8 -left-8 w-28 h-28 text-gold/[0.07]" strokeWidth={1} />

        <div className="relative grid gap-8 md:grid-cols-[auto_1fr] md:items-center md:gap-12 p-6 sm:p-10 md:p-12">
          <div className="text-center md:text-left">
            <p className="inline-flex items-center gap-2 text-gold text-xs font-semibold uppercase tracking-[0.2em]">
              <Snowflake size={14} aria-hidden />
              {t.eyebrow}
            </p>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-white mt-3">{t.title}</h2>
            <p className="font-display font-bold leading-none mt-3 text-7xl sm:text-8xl md:text-9xl bg-gradient-gold bg-clip-text text-transparent">
              ${price}
            </p>
          </div>

          <div>
            <ul className="grid grid-cols-3 gap-2 sm:gap-4">
              {items.map(({ icon: Icon, label }) => (
                <li key={label} className="flex flex-col items-center gap-2 border border-white/15 bg-white/[0.04] px-2 py-4 sm:py-5 text-center">
                  <Icon aria-hidden className="w-6 h-6 sm:w-7 sm:h-7 text-gold" />
                  <span className="text-white font-semibold text-base sm:text-lg leading-tight">{label}</span>
                </li>
              ))}
            </ul>
            <p className="text-gray-300 text-sm sm:text-base leading-relaxed mt-5 text-center md:text-left">{t.note}</p>
            <div className="flex flex-col sm:flex-row gap-3 mt-6">
              <a
                href={whatsappUrl(t.waMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 bg-gradient-gold text-charcoal font-semibold text-base px-6 py-4 min-h-[52px] transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98]"
              >
                <MessageCircle size={18} aria-hidden />
                {t.book}
              </a>
              <a
                href={telHref()}
                className="inline-flex items-center justify-center gap-2 border border-white/25 text-white font-semibold text-base px-6 py-4 min-h-[52px] transition-colors duration-200 hover:bg-white/[0.06] hover:border-white/40"
              >
                <Phone size={18} aria-hidden className="text-gold" />
                {PHONE.display}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

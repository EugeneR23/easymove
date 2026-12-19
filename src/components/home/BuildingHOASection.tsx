import Image from 'next/image';
import { FileText, ArrowUpDown, Car, ClipboardCheck } from 'lucide-react';

const ITEMS_EN = [
  {
    icon: FileText,
    title: 'COI within 24 hours',
    body: 'Send your building name and management contact — we issue a Certificate of Insurance naming the building as additional insured. No charge.',
  },
  {
    icon: ArrowUpDown,
    title: 'Elevator + freight reservations',
    body: 'We coordinate elevator hold times and freight elevator hours directly with the front desk so the crew is not waiting in the lobby.',
  },
  {
    icon: Car,
    title: 'Loading zone + parking',
    body: 'Many high-rises set their own loading zone and parking rules. Parking for the truck is yours to arrange. Tell us where it may stand, and for how long, before move day.',
  },
  {
    icon: ClipboardCheck,
    title: 'Building rules covered',
    body: 'Floor protection, padded elevators, move-in time windows: towers commonly require all three. We ask your building for its rules and bring what it asks for.',
  },
];

const ITEMS_RU: typeof ITEMS_EN = [
  {
    icon: FileText,
    title: 'COI за 24 часа',
    body: 'Пришлите название здания и контакт управляющей компании. Мы оформим сертификат страхования (COI), где здание указано дополнительным застрахованным. Бесплатно.',
  },
  {
    icon: ArrowUpDown,
    title: 'Бронь грузового лифта',
    body: 'Согласуем с ресепшен время лифта и часы работы грузового лифта, чтобы бригада не ждала в лобби.',
  },
  {
    icon: Car,
    title: 'Зона разгрузки и парковка',
    body: 'У многих высоток свои правила разгрузки и парковки. Место для трака организуете вы. До дня переезда скажите нам, где он может стоять и сколько времени.',
  },
  {
    icon: ClipboardCheck,
    title: 'Правила здания',
    body: 'Защита полов, накладки в лифте, отведённые часы на переезд: в высотках обычно требуют всё сразу. Мы узнаём правила вашего здания и привозим то, что нужно.',
  },
];

const COPY = {
  en: {
    items: ITEMS_EN,
    alt: 'Oceanfront condo towers along the Miami coastline',
    eyebrow: 'Buildings & HOAs',
    h2: 'Building paperwork, handled.',
    body: 'Most condo buildings in South Florida require a COI before move day. Send the building name when you send photos — we handle the paperwork so the front desk does not stop your crew at the door.',
  },
  ru: {
    items: ITEMS_RU,
    alt: 'Высотные кондоминиумы на берегу океана в Майами',
    eyebrow: 'Здания и HOA',
    h2: 'Документы для здания берём на себя.',
    body: 'Большинство кондоминиумов Южной Флориды требуют COI до дня переезда. Пришлите название здания вместе с фото вещей, и мы подготовим документы, чтобы бригаду не остановили на входе.',
  },
};

export default function BuildingHOASection({ locale = 'en' }: { locale?: 'en' | 'ru' } = {}) {
  const t = COPY[locale];
  return (
    <section className="relative overflow-hidden section-padding bg-navy">
      <Image
        src="/images/Real/Miami-hd.jpg"
        alt={t.alt}
        fill
        sizes="100vw"
        className="object-cover"
      />
      <div className="absolute inset-0 bg-navy/75 lg:bg-transparent lg:bg-gradient-to-r lg:from-navy/95 lg:via-navy/75 lg:to-navy/30" />
      <div className="container-max relative lg:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 lg:gap-14">
          <div className="lg:col-span-1">
            <div className="w-8 h-px bg-gold mb-6" />
            <p className="text-gold text-xs font-semibold tracking-[0.3em] uppercase mb-3">{t.eyebrow}</p>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-white leading-tight mb-4">
              {t.h2}
            </h2>
            <p className="text-white/85 text-sm leading-relaxed">
              {t.body}
            </p>
          </div>

          <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {t.items.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="bg-white p-7">
                  <div className="w-10 h-10 bg-gold/[0.07] flex items-center justify-center mb-4">
                    <Icon className="text-gold" size={18} />
                  </div>
                  <h3 className="font-display text-base font-semibold text-charcoal mb-2">{item.title}</h3>
                  <p className="text-gray-500 text-sm leading-relaxed">{item.body}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

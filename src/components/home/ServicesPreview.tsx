import Image from 'next/image';
import Link from 'next/link';
import AnimateIn from '@/components/ui/AnimateIn';
import { Truck, Package, Wrench, Hammer, X, ArrowRight } from 'lucide-react';

const COLUMNS = [
  {
    icon: Truck,
    title: 'Moving',
    photo: { src: '/images/Real/2.png', alt: 'Moving truck loaded to the ceiling with boxes, bins and padded furniture' },
    items: [
      'Apartment moves (studio – 4BR)',
      'House moves',
      'Office relocations (under 20 people)',
      'Storage unit loading / unloading',
      'Heavy items (piano, marble, safes): a separate line on the estimate, agreed before you book',
      'Long-distance within Florida, quoted per job',
    ],
  },
  {
    icon: Package,
    title: 'Packing',
    photo: { src: '/images/Real/10.png', alt: 'Two movers in gloves wrapping furniture in stretch film' },
    items: [
      'Full-pack service',
      'Partial pack (kitchen, fragiles, art)',
      'Boxes + materials supplied',
      'Unpack service at destination',
    ],
  },
  {
    icon: Wrench,
    title: 'Furniture handling',
    photo: { src: '/images/Real/9.jpg', alt: 'Furniture wrapped in film waiting by the window of a high-rise apartment' },
    items: [
      'Disassembly (beds, IKEA, sectionals)',
      'Reassembly at destination',
      'Heavy item handling (a separate line on the estimate, agreed before you book)',
    ],
  },
  {
    icon: Hammer,
    title: 'Small handyman',
    items: [
      'TV mounting',
      'Picture / mirror hanging',
      'Furniture assembly (IKEA, West Elm, Wayfair)',
      'Curtain rod installation',
      'Shelving installation',
      'Small fixes (loose hinges, drawer slides, cabinet pulls)',
    ],
  },
];

const PHOTO_COLUMNS = COLUMNS.filter((c) => c.photo);
const HANDYMAN = COLUMNS[3];

const NOT_DOING = [
  'Plumbing requiring license',
  'Electrical requiring license',
  'Major renovations',
  'Roofing',
  'HVAC',
];

export default function ServicesPreview() {
  return (
    <section className="section-padding bg-navy">
      <div className="container-max">
        <AnimateIn className="text-center max-w-2xl mx-auto mb-10 md:mb-14">
          <div className="w-8 h-px bg-gold mx-auto mb-6" />
          <p className="text-gold text-xs font-semibold tracking-[0.3em] uppercase mb-3">Services</p>
          <h2 className="font-display text-3xl md:text-5xl font-bold text-white leading-tight mb-4">
            What we move. <span className="gold-text">What we don&rsquo;t.</span>
          </h2>
          <p className="text-white/75 leading-relaxed">
            Local moving plus a focused list of small handyman jobs. Handyman work done on move day is billed in the same hourly window, not as a separate trip.
          </p>
        </AnimateIn>

        {/* What we do */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {PHOTO_COLUMNS.map((col, i) => {
            const Icon = col.icon;
            return (
              <AnimateIn key={col.title} delay={i * 0.08} className="bg-white">
                <div className="relative h-52 lg:h-64">
                  {col.photo && (
                    <Image src={col.photo.src} alt={col.photo.alt} fill sizes="(max-width: 768px) 100vw, 420px" className="object-cover" />
                  )}
                </div>
                <div className="p-7">
                <h3 className="font-display text-xl font-semibold text-charcoal mb-4 flex items-center gap-3">
                  <Icon className="text-gold shrink-0" size={20} /> {col.title}
                </h3>
                <ul className="space-y-2">
                  {col.items.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-gray-500 text-sm leading-snug">
                      <span className="w-1 h-1 rounded-full bg-gold mt-[7px] shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                </div>
              </AnimateIn>
            );
          })}
        </div>

        <div className="mt-5 grid grid-cols-1 lg:grid-cols-2 gap-5">
        <AnimateIn className="bg-white p-7 md:p-9">
          <h3 className="font-display text-xl font-semibold text-charcoal mb-4 flex items-center gap-3">
            <HANDYMAN.icon className="text-gold shrink-0" size={20} /> {HANDYMAN.title}
          </h3>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-6">
            {HANDYMAN.items.map((item) => (
              <li key={item} className="flex items-start gap-2 text-gray-500 text-sm leading-snug">
                <span className="w-1 h-1 rounded-full bg-gold mt-[7px] shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </AnimateIn>

        {/* What we don't */}
        <AnimateIn delay={0.08} className="border border-gold/40 text-white p-7 md:p-9">
          <p className="text-gold text-[11px] font-bold tracking-[0.2em] uppercase mb-3">Not our scope</p>
          <h3 className="font-display text-xl md:text-2xl font-bold mb-4">
            We do not do licensed trades.
          </h3>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-6 mb-5">
            {NOT_DOING.map((item) => (
              <li key={item} className="flex items-center gap-2 text-white/70 text-sm">
                <X size={14} className="text-gold shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <p className="text-white/70 text-sm leading-relaxed">
            Need licensed trades? Not our scope — happy to refer you to licensed pros we trust.
          </p>
        </AnimateIn>
        </div>

        <AnimateIn delay={0.16} direction="none" className="text-center mt-10">
          <Link
            href="/services"
            className="inline-flex items-center gap-2 text-white text-sm font-semibold uppercase tracking-wider border-b border-white/40 pb-0.5 hover:text-gold hover:border-gold transition-colors duration-200"
          >
            Full services list <ArrowRight size={14} />
          </Link>
        </AnimateIn>
      </div>
    </section>
  );
}

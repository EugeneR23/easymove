import Image from 'next/image';
import Link from 'next/link';
import { replyPromise } from '@/lib/data/policies';
import AnimateIn from '@/components/ui/AnimateIn';
import { Clock, Package, DollarSign, ShieldCheck, Building2, Languages, MessageCircle, UserCircle2, ArrowRight } from 'lucide-react';

const reasons = [
  {
    icon: Clock,
    title: 'Punctual',
    description: 'You get a one-hour arrival window, and the crew calls 30 to 40 minutes before arriving, not "sometime in the morning."',
  },
  {
    icon: Package,
    title: 'Careful with belongings',
    description: 'Furniture pads, stretch wrap, mattress bags, basic disassembly — included in the hourly rate, not upsold on move day.',
  },
  {
    icon: DollarSign,
    title: 'Transparent pricing',
    description: 'Hourly rate locked before we start. From $129/hr for 2 movers, $179/hr for 3, with a 3-hour minimum. No fuel surcharges, no weekend surcharges.',
  },
  {
    icon: ShieldCheck,
    title: 'No surprise charges',
    description: 'Same hourly rate if the job runs longer than estimated. We tell you upfront if there is risk of going over.',
    href: '#pricing',
    cta: 'See pricing',
  },
  {
    icon: Building2,
    title: 'Building / HOA paperwork',
    description: 'COI within 24 hours, elevator reservations, freight elevator hours: we ask your building what it requires and arrange it before move day. Parking for the truck is yours to arrange.',
  },
  {
    icon: Languages,
    title: 'Russian + English',
    description: 'The owner and the crew leader both work in either language. Big advantage in Sunny Isles, Aventura, and Hollywood.',
  },
  {
    icon: MessageCircle,
    title: 'WhatsApp',
    description: `Send photos and addresses on WhatsApp. ${replyPromise('en')}`,
  },
  {
    icon: UserCircle2,
    title: 'Owner-led',
    description: 'Evgenii Romanov runs Easy Move Florida personally. WhatsApp goes to the owner when you ask for the owner — real accountability.',
  },
];

export default function WhyChooseUs() {
  return (
    <section className="section-padding bg-white">
      <div className="container-max">
        {/* Header */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-14 items-center mb-10 lg:mb-14">
          <div>
          <AnimateIn direction="left">
            <div className="h-px bg-gold mb-6 rule-grow" />
            <p className="text-charcoal text-xs font-semibold tracking-[0.3em] uppercase mb-3">Why Easy Move Florida</p>
            <h2 className="font-display text-3xl md:text-5xl font-bold text-charcoal leading-tight">
              {'Why customers'.split(' ').flatMap((word, i, arr) => [
                <span key={i} className="hero-word" style={{ animationDelay: `${0.2 + i * 0.08}s` }}>
                  {word}
                </span>,
                i < arr.length - 1 ? ' ' : null,
              ])}
              <br />
              {'pick us.'.split(' ').flatMap((word, i, arr) => [
                <span key={i} className="hero-word" style={{ animationDelay: `${0.36 + i * 0.08}s` }}>
                  {word}
                </span>,
                i < arr.length - 1 ? ' ' : null,
              ])}
            </h2>
          </AnimateIn>
          <AnimateIn delay={0.15} className="mt-6 flex flex-col gap-6">
            <p className="text-gray-500 text-base md:text-lg leading-relaxed">
              Eight things that make a real difference on move day. No marketing fluff,
              no fake awards — just the operational habits we keep so you do not get
              the typical mover experience.
            </p>
            <Link
              href="/quote"
              className="group/link self-start inline-flex items-center gap-1.5 text-charcoal text-sm font-semibold uppercase tracking-wider border-b border-charcoal/30 pb-0.5 hover:text-gold hover:border-gold transition-colors duration-200"
            >
              Calculate My Move
              <ArrowRight size={14} className="translate-x-0 group-hover/link:translate-x-[3px] transition-transform duration-200 ease-out" />
            </Link>
          </AnimateIn>
          </div>
          <div className="relative aspect-[4/3] lg:aspect-[3/2] overflow-hidden">
            <Image
              src="/images/Real/8-hd.jpg"
              alt="Household boxes and wrapped furniture lined up beside the truck on a South Florida townhouse street"
              fill
              sizes="(max-width: 1024px) 100vw, 620px"
              className="object-cover"
            />
          </div>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-gray-100">
          {reasons.map((r, i) => {
            const Icon = r.icon;
            return (
              <AnimateIn
                key={r.title}
                delay={i * 0.08}
                className="relative bg-white p-8 group hover:bg-cream transition-all duration-300 overflow-hidden"
              >
                {/* Gold left accent */}
                <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-gold scale-y-0 group-hover:scale-y-100 origin-bottom transition-transform duration-400" />
                <div className="w-10 h-10 bg-gold/[0.07] flex items-center justify-center mb-5 group-hover:bg-gold/[0.13] group-hover:rotate-3 group-hover:scale-110 transition-all duration-300">
                  <Icon className="text-gold" size={20} />
                </div>
                <h3 className="font-display text-lg font-semibold text-charcoal mb-3">{r.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{r.description}</p>
                {r.href && (
                  <Link
                    href={r.href}
                    className="inline-flex items-center gap-1 text-gold text-[11px] font-semibold uppercase tracking-wider mt-4 group/card-link hover:opacity-80 transition-opacity duration-200"
                  >
                    <span className="border-b border-gold/40 pb-px">{r.cta ?? 'Learn more'}</span>
                    <ArrowRight size={11} className="translate-x-0 group-hover/card-link:translate-x-[2px] transition-transform duration-200" />
                  </Link>
                )}
              </AnimateIn>
            );
          })}
        </div>
      </div>
    </section>
  );
}

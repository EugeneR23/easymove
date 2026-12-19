import Link from 'next/link';
import { replyPromise, RESPONSE } from '@/lib/data/policies';
import { CheckCircle, Phone, ArrowRight, Shield } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { hoursLine } from '@/lib/data/hours';
import { PACKING_COST, HOURLY_RATE } from '@/lib/pricing';
import { estimateNote, holidayDeadline } from '@/lib/pricingCopy';
import Button from '@/components/ui/Button';
import type { WizardData } from './QuoteWizard';
// The shape used to be retyped here and again in QuoteWizard, so a field added
// to the engine reached neither. One source: QuotePricing.
import type { QuotePricing } from '@/types';

interface Props {
  quote: { id: string; pricing: QuotePricing };
  data: WizardData;
  embedded?: boolean;
}

export default function QuoteSummary({ quote, data, embedded = false }: Props) {
  const { pricing } = quote;
  const ref     = quote.id.slice(-8).toUpperCase();
  const isLocal = !pricing.isLongDistance && data.moveType !== 'specialty';

  const isPacking = data.moveType === 'packing-only';
  const size      = data.inventory.homeSize ?? '2br';
  const hasPrice  = pricing.quoteMode === 'priced';
  const people    = isPacking ? 'packers' : 'movers';
  const starting  = pricing.starting;
  const note      = starting
    ? estimateNote(size, isPacking ? 'packing-only' : 'local', starting.hours, pricing.estimatedHours, 'en', pricing.travelHours ?? 0)
    : '';

  // ── Labor label ────────────────────────────────────────────────────────────
  // Stairs are a separate line since 2026-12-04 (policies.ts STAIRS), not hours.
  // Drive time between the two addresses is billable on an hourly job, so it is
  // inside estimatedHours too. Naming both keeps the label honest about what the
  // hours are made of.
  const travelHours = pricing.travelHours ?? 0;
  const inclusions = [
    travelHours > 0 ? `${travelHours}h drive` : null,
  ].filter(Boolean);
  const stairsNote = inclusions.length > 0 ? ` (incl. ${inclusions.join(' + ')} time)` : '';
  const laborLabel = isPacking
    ? `Packing — ${pricing.crewSize} packers × ${pricing.estimatedHours}h`
    : isLocal
      ? `Labour — ${pricing.crewSize} movers × ${pricing.estimatedHours}h${stairsNote}`
      : pricing.isLongDistance && pricing.estimatedHours > 0
        ? `Loading & unloading — ${pricing.crewSize} movers × ${pricing.estimatedHours}h${stairsNote}`
        : 'Base rate';

  // ── Addon line items (one per service) ────────────────────────────────────
  const addonLines: { label: string; value: number }[] = [];
  if (data.addons.packingService)    addonLines.push({ label: 'Packing service',           value: PACKING_COST[size] ?? 375 });
  if (data.addons.unpackingService)  addonLines.push({ label: 'Unpacking service',          value: PACKING_COST[size] ?? 375 });
  if (data.addons.storageMonths > 0) addonLines.push({ label: `Storage — ${data.addons.storageMonths} month${data.addons.storageMonths > 1 ? 's' : ''}`, value: data.addons.storageMonths * 200 });
  if (data.addons.autoTransport)     addonLines.push({ label: 'Auto transport',             value: 1200 });
  if (data.addons.artHandling)       addonLines.push({ label: 'Art & antique handling',     value: data.inventory.specialItems.length > 0 ? data.inventory.specialItems.length * 150 : 300 });

  const travelLabel = pricing.travelMiles > 0
    ? `Travel — ~${pricing.travelMiles} mi · ~${pricing.travelMinutes} min est.`
    : 'Travel time';

  // The route line is informational — the drive is already paid for inside the
  // labour hours above, so it carries no amount of its own.
  const routeNote = isLocal && pricing.travelMiles > 0 && pricing.distanceConfirmed !== false
    ? `Route — ~${pricing.travelMiles} mi · ~${pricing.travelMinutes} min, billed as ${travelHours}h inside the hours above`
    : null;

  // Holiday special (owner, 2026-12-15): the first 3 hours with 2 movers and
  // the truck are one line at $499, then the time past them at $129/hr in
  // 15-minute steps. Shown that way rather than as a "discount" off the card.
  const holiday = pricing.holiday;
  const holidayLines = holiday ? [
    { label: `Holiday special — first ${holiday.hours} hrs, 2 movers + truck`, value: holiday.price },
    holiday.extraHours > 0
      ? { label: `Time after ${holiday.hours} hrs — ${holiday.extraHours}h × $${HOURLY_RATE[2]}/hr, 15-min steps`, value: holiday.extraFee }
      : null,
  ] : [];

  const lineItems = [
    ...holidayLines,
    !holiday && pricing.laborRate > 0 ? { label: laborLabel, value: pricing.laborRate } : null,
    !holiday && pricing.truckFee  > 0 ? {
      label: pricing.isLongDistance
        ? `Long-distance transport${pricing.travelMiles > 0 ? ` — ~${pricing.travelMiles} mi` : ''}`
        : 'Truck — per day at the crew rate (fuel, tolls & mileage included)',
      value: pricing.truckFee,
    } : null,
    pricing.travelFee > 0 ? { label: travelLabel, value: pricing.travelFee } : null,
    pricing.accessFee > 0 ? {
      label: `Stairs, ${(data.inventory.stairsFlights ?? 1) + 1}${['th', 'st', 'nd', 'rd'][(data.inventory.stairsFlights ?? 1) + 1] ?? 'th'} floor walk-up`,
      value: pricing.accessFee,
    } : null,
    ...addonLines,
    !holiday && pricing.discount  > 0 ? { label: 'Discount', value: -pricing.discount } : null,
  ].filter(Boolean) as { label: string; value: number }[];

  return (
    <div className={embedded ? 'w-full max-w-full bg-white overflow-x-hidden' : 'w-full max-w-full bg-white border border-gray-100 shadow-card overflow-x-hidden'}>

      {/* ── Confirmation banner ──────────────────────────────────────────────── */}
      <div className="bg-navy px-5 sm:px-8 py-8 text-center relative overflow-hidden">
        <div className="w-12 h-12 border border-gold/40 flex items-center justify-center mx-auto mb-4">
          <CheckCircle size={22} className="text-gold" />
        </div>
        <p className="text-gold text-xs font-semibold tracking-[0.15em] uppercase mb-2">Request Received</p>
        <h2 tabIndex={-1} className="font-display text-2xl sm:text-3xl font-bold text-white mb-2 focus:outline-none">
          We&rsquo;ll contact you shortly
        </h2>
        <p className="text-white/80 text-sm max-w-xs mx-auto leading-relaxed">
          {replyPromise('en')} Your price comes in writing within {RESPONSE.writtenEstimateWithinHours} hours.
        </p>
        <p className="text-white/70 text-xs mt-4">Reference #{ref}</p>
      </div>

      {/* ── Body ─────────────────────────────────────────────────────────────── */}
      <div className="p-5 sm:p-8 overflow-x-hidden w-full">

        {/* Price block — single-column on mobile */}
        {/* Only a 'priced' quote has a number. A hand-quoted or referred job has
            total 0 by design, and this block printed it as "Preliminary Starting
            Price $0" until 2026-11-09. */}
        <div className="bg-navy rounded-lg p-5 mb-6 overflow-hidden">
          {!hasPrice ? (
            <>
              <p className="text-gray-400 text-xs uppercase tracking-wider mb-1">
                {pricing.quoteMode === 'referral' ? 'Outside Florida' : 'Written estimate'}
              </p>
              <p className="font-display text-2xl font-bold text-gold mb-2">
                {pricing.quoteMode === 'referral' ? 'We will refer a licensed carrier' : 'Quoted by your coordinator'}
              </p>
              <p className="text-gray-400 text-xs leading-relaxed">
                {pricing.quoteMode === 'referral'
                  ? 'We do not move household goods across a state line. We will point you to a licensed carrier, and we can still pack your home and handle the Florida-side leg.'
                  : `This job is quoted individually, on what is being moved, the distance and the access at both ends, so there is no automatic figure. Your written estimate arrives within ${RESPONSE.writtenEstimateWithinHours} hours.`}
              </p>
            </>
          ) : (
            <>
              {/* The same two figures the form showed, under the same names. This
                  block called the typical total "Preliminary Starting Price". */}
              <p className="text-white/80 text-sm mb-1">{note ? 'Typical estimate' : 'Starting price'}</p>
              <p data-price={note ? 'typical' : 'starting'} className="font-display text-4xl font-bold text-white mb-1">
                {formatCurrency(pricing.total)}
              </p>
              {isLocal && pricing.estimatedHours > 0 && (
                <p className="text-white/80 text-sm">
                  {pricing.crewSize} {people} · {pricing.estimatedHours} hours · 3-hour minimum
                </p>
              )}
              {note && starting && (
                <p className="text-white/80 text-sm mt-2 leading-snug">
                  Starting price <span data-price="starting" className="font-semibold text-white">{formatCurrency(starting.total)}</span> for {starting.hours} hours. {note}
                </p>
              )}
              {holiday && (
                <p className="text-sun text-sm mt-3 leading-snug">
                  Holiday special for bookings made by {holidayDeadline()}. Paid parking, if your address needs it, is extra.
                </p>
              )}
              <p className="text-white/80 text-sm mt-3 leading-snug">
                Preliminary only. The final price is confirmed in writing before your move.
              </p>
            </>
          )}

          {hasPrice && lineItems.length > 1 && (
            <div className="mt-4 pt-4 border-t border-white/10 space-y-2">
              {lineItems.map((item) => (
                <div key={item.label} className="flex justify-between text-sm gap-2">
                  <span className="text-white/80 flex-1 min-w-0 pr-1 break-words">{item.label}</span>
                  <span className={`shrink-0 whitespace-nowrap ${item.value < 0 ? 'text-green-400 font-medium' : 'text-white font-medium'}`}>
                    {item.value < 0 ? `−${formatCurrency(-item.value)}` : formatCurrency(item.value)}
                  </span>
                </div>
              ))}
              {routeNote && (
                <p className="text-sm text-white/80 pt-1 leading-relaxed break-words">{routeNote}</p>
              )}
            </div>
          )}
        </div>

        {/* Move details — 2-col always */}
        <div className="bg-cream p-4 mb-6 overflow-hidden">
          <p className="text-xs uppercase tracking-wider text-gray-400 mb-3">Your Move</p>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="min-w-0">
              <span className="text-gray-400 text-xs block mb-0.5">Type</span>
              <span className="text-charcoal font-medium capitalize block truncate">{data.moveType.replace('-', ' ')}</span>
            </div>
            <div className="min-w-0">
              <span className="text-gray-400 text-xs block mb-0.5">Home Size</span>
              <span className="text-charcoal font-medium capitalize block truncate">{data.inventory.homeSize ?? '—'}</span>
            </div>
            {data.fromCity && (
              <div className="min-w-0">
                <span className="text-gray-400 text-xs block mb-0.5">From</span>
                <span className="text-charcoal font-medium block truncate">{data.fromCity}</span>
              </div>
            )}
            {data.toCity && (
              <div className="min-w-0">
                <span className="text-gray-400 text-xs block mb-0.5">To</span>
                <span className="text-charcoal font-medium block truncate">{data.toCity}</span>
              </div>
            )}
          </div>
        </div>

        {/* Call CTA — full-width button on mobile */}
        <div className="border border-gold/20 bg-gold/5 p-4 mb-5">
          <p className="font-semibold text-charcoal text-sm">Prefer to talk now?</p>
          <p className="text-gray-500 text-xs mt-0.5 mb-3">{hoursLine('en', 'short')}</p>
          <a
            href="tel:+17863051844"
            className="flex items-center justify-center gap-2 bg-charcoal text-white px-4 py-2.5 text-sm font-semibold w-full hover:bg-charcoal/80 transition-colors"
          >
            <Phone size={14} />
            786-305-1844
          </a>
        </div>

        {/* Trust line — flex-wrap safe */}
        <div className="flex items-start gap-2 mb-5">
          <Shield size={12} className="text-gold shrink-0 mt-0.5" />
          <p className="text-xs text-gray-400 min-w-0 leading-relaxed">
            Owner-led · COI to your building in 24h · Rate locked before we start
          </p>
        </div>

        {/* Navigation */}
        <div className="flex flex-col sm:flex-row gap-3 w-full">
          <Link href="/" className="w-full sm:w-auto sm:flex-1">
            <Button variant="ghost" className="w-full">Back to Home</Button>
          </Link>
          <Link href="/contact" className="w-full sm:w-auto sm:flex-1">
            <Button variant="primary" className="w-full inline-flex items-center justify-center gap-2">
              Talk to a Coordinator <ArrowRight size={15} />
            </Button>
          </Link>
        </div>

      </div>
    </div>
  );
}

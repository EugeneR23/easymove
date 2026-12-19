'use client';
import { useState, useRef, useEffect } from 'react';
import { formatCurrency } from '@/lib/utils';
import type { HomeSize, MoveType, QuoteInventory, QuoteAddons, QuotePricing } from '@/types';
import { calculatePricing, effectiveCrew, normalizeMoveType, normalizeCrewSize, HOLIDAY_SPECIAL, MIN_HOURS } from '@/lib/pricing';
import { estimateNote, holidayUntil } from '@/lib/pricingCopy';
import { useHoliday } from '@/components/home/HolidayGate';
import { HONEYPOT_FIELD } from '@/lib/leadGuard';
import { reportLead } from '@/lib/leadEvent';
import { readAttribution } from '@/lib/attribution';
import { trackCase, lastCase } from '@/lib/caseEvents';
import Step1MoveType from './Step1_MoveType';
import Step2HomeSize from './Step2_HomeSize';
import Step5Schedule from './Step5_Schedule';
import Step6Contact from './Step6_Contact';
import StepPackingMaterials from './Step_PackingMaterials';
import QuoteSummary from './QuoteSummary';

export interface WizardData {
  moveType: MoveType;
  fromAddress: string; fromCity: string; fromState: string; fromZip: string;
  toAddress: string; toCity: string; toState: string; toZip: string;
  /** homeSize is absent until the visitor picks one: nothing is priced on a guess. */
  inventory: Omit<QuoteInventory, 'homeSize'> & { homeSize?: HomeSize };
  /** The building answers as given, so they survive "Back". inventory holds what is priced. */
  access?: { propertyType?: 'house' | 'apartment'; elevator?: boolean; floor?: number };
  addons: QuoteAddons;
  preferredDate: string;
  flexibleDates: boolean;
  firstName: string; lastName: string; email: string; phone: string;
  notes: string;
  /** Honeypot. People never see it; /api/quotes drops anything that fills it. */
  [HONEYPOT_FIELD]: string;
}

const DEFAULT_DATA: WizardData = {
  moveType: 'local',
  fromAddress: '', fromCity: '', fromState: 'FL', fromZip: '',
  // toState starts blank on purpose. It used to start at 'FL', and the
  // long-distance destination select never cleared it, so a client who typed
  // "New York" and left the pre-selected state was priced against the Florida
  // centroid — 199 mi instead of 1,289. The local city selects still set 'FL'
  // themselves; long distance now requires a deliberate choice.
  toAddress:   '', toCity:   '', toState:   '', toZip:   '',
  inventory: {
    crewSize: 2,
    bedrooms: 0,
    bathrooms: 1,
    estimatedBoxes: 0,
    specialItems: [],
    hasElevator: false,
    hasStairs: false,
    stairsFlights: 0,
    isHighRise: false,
    needsCOI: false,
    hasGarage: false,
    hasStorage: false,
  },
  addons: {
    packingService: false,
    unpackingService: false,
    furnitureAssembly: false,
    storageMonths: 0,
    autoTransport: false,
    artHandling: false,
    climateControlled: false,
  },
  preferredDate: '', flexibleDates: false,
  firstName: '', lastName: '', email: '', phone: '',
  notes: '',
  [HONEYPOT_FIELD]: '',
};

// Three steps. A fourth, "Details", was listed here and counted in "Step 1 of
// 4", but the contact step submits and never advances, so nobody ever reached
// it. The progress bar promised a step that did not exist (fixed 2026-10-11).
const DEFAULT_STEPS = ['Move type', 'Home size', 'Contact'];
const PACKING_STEPS = ['Service', 'Home size', 'Materials', 'Date', 'Contact'];

// The names quote_step_viewed has always sent; reports are built on them.
const STEP_NAMES = {
  default: ['Move Type', 'Home Size', 'Contact'],
  packing: ['Service', 'Home Size', 'Materials', 'Date', 'Contact'],
};

// ─── Live estimate from current data ──────────────────────────────────────────
function getLiveEstimate(data: WizardData, holidayOn: boolean): QuotePricing | null {
  const { homeSize } = data.inventory;
  if (data.moveType === 'specialty' || !homeSize) return null;

  // No drive time until both cities are entered on the size step, which keeps
  // this figure equal to the homepage calculator's for the same choices.
  return calculatePricing({
    moveType: data.moveType,
    estimatedDistance: 0,
    fromCity: data.fromCity || undefined,
    toCity:   data.toCity   || undefined,
    fromState: data.fromState || 'FL',
    // Blank stays blank: a visitor who has not answered yet has not asked us to
    // leave Florida. calculatePricing resolves the mode and zeroes the money for
    // anything it will not price, so nothing downstream has to remember to.
    toState: data.toState || (data.moveType === 'local' ? 'FL' : ''),
    inventory: { ...data.inventory, homeSize },
    addons: data.addons,
    bookedOn: holidayOn ? new Date() : undefined,
  });
}

/**
 * The homepage calculator links to /quote?type=&size=&crew=. Nothing read those
 * parameters until 2026-10-11, so a visitor who had already picked "2 BR, 3
 * movers" started the wizard from zero. Returns null when there is nothing to use.
 * The choices go on top of `base`, so a name or a phone already typed stays.
 */
function readCalculatorParams(base: WizardData): WizardData | null {
  if (typeof window === 'undefined') return null;
  const q = new URLSearchParams(window.location.search);
  const type = q.get('type');
  const size = q.get('size');
  const crew = q.get('crew');
  const SIZES: HomeSize[] = ['studio', '1br', '2br', '3br', '4br+', 'office'];
  const moveType = type && ['local', 'long-distance', 'packing-only', 'specialty'].includes(type) ? normalizeMoveType(type) : null;
  const homeSize = size && (SIZES as string[]).includes(size) ? (size as HomeSize) : null;
  if (!moveType && !homeSize) return null;
  // A completed-move page (/moving-projects) also passes its two cities; they
  // land in the city fields as editable text, nothing more.
  const city = (v: string | null) => (v ?? '').replace(/[^A-Za-z0-9 .,'-]/g, '').trim().slice(0, 60);
  const fromCity = city(q.get('from'));
  const toCity = city(q.get('to'));
  const size_ = homeSize ?? base.inventory.homeSize;
  const crew_ = crew ? normalizeCrewSize(crew) : base.inventory.crewSize;
  return {
    ...base,
    ...(fromCity ? { fromCity, fromState: 'FL' } : {}),
    ...(toCity ? { toCity, toState: 'FL' } : {}),
    moveType: moveType ?? 'local',
    inventory: { ...base.inventory, homeSize: size_, crewSize: size_ ? effectiveCrew(size_, crew_) : crew_ },
  };
}

/**
 * Marks this history entry as "URL choices already used", so a reload keeps what
 * the visitor changed since. The address itself stays: rewriting it would send
 * GA4 a second page view.
 */
const APPLIED = 'quoteParamsApplied';

// ─── Summary: the step and the price, once on the page ────────────────────────
function Summary({ current, data, steps }: { current: number; data: WizardData; steps: string[] }) {
  const holidayOn = useHoliday();
  const pricing   = getLiveEstimate(data, holidayOn);
  const mode      = data.moveType === 'specialty' ? 'custom' : pricing?.quoteMode ?? null;
  const size      = data.inventory.homeSize;
  const starting  = pricing?.quoteMode === 'priced' ? pricing.starting : undefined;
  const packing   = data.moveType === 'packing-only';
  const note      = pricing && starting && size
    ? estimateNote(size, packing ? 'packing-only' : 'local', starting.hours, pricing.estimatedHours, 'en', pricing.travelHours ?? 0)
    : '';

  return (
    <aside aria-label="Your estimate" className="bg-navy text-white px-5 py-4 lg:p-8 lg:w-80 lg:shrink-0">
      <p className="text-sm text-white/80">
        Step {current} of {steps.length} · <span className="font-semibold text-white">{steps[current - 1]}</span>
      </p>
      <div className="flex gap-1.5 mt-2 mb-4" aria-hidden>
        {steps.map((s, i) => <span key={s} className={`h-1 flex-1 rounded-full ${i < current ? 'bg-sun' : 'bg-white/25'}`} />)}
      </div>

      <div aria-live="polite">
        {pricing && starting ? (
          <>
            <div className="flex lg:block items-end justify-between gap-3">
              <div>
                <p className="text-sm font-semibold">{pricing.holiday ? 'Holiday special price' : 'Starting price'}</p>
                <p className="text-sm text-white/80">
                  {starting.hours} hours · {pricing.crewSize} {packing ? 'packers' : 'movers'}{!packing && ' · 1 truck'}
                </p>
              </div>
              <p data-price="starting" className="font-display text-3xl lg:text-4xl font-bold leading-none lg:mt-3">{formatCurrency(starting.total)}</p>
            </div>
            {note && (
              <div className="mt-3 pt-3 border-t border-white/20 text-sm">
                <p className="flex justify-between gap-3 font-semibold">
                  <span>Typical estimate · {pricing.estimatedHours} hours</span>
                  <span data-price="typical">{formatCurrency(pricing.total)}</span>
                </p>
                <p className="text-white/80 mt-1">{note}</p>
              </div>
            )}
            {(pricing.travelHours ?? 0) > 0 && !note && (
              <p className="text-sm text-white/80 mt-2">Includes {pricing.travelHours} h of driving between your addresses.</p>
            )}
            {pricing.accessFee > 0 && (
              <p className="text-sm text-white/80 mt-2">Includes {formatCurrency(pricing.accessFee)} for stairs.</p>
            )}
            {pricing.holiday && (
              <p className="text-sm text-white/80 mt-2">{holidayUntil()}. First {HOLIDAY_SPECIAL.hours} hours ${HOLIDAY_SPECIAL.price}, then the regular hourly rate.</p>
            )}
            <p className="hidden lg:block text-sm text-white/80 mt-2">{MIN_HOURS}-hour minimum. A coordinator confirms your price.</p>
          </>
        ) : mode === 'referral' ? (
          <p className="text-sm leading-relaxed">
            <span className="block font-semibold mb-1">Outside Florida</span>
            We do not move household goods across a state line. Send your details anyway and we will point you to a
            licensed carrier. We can still pack your home and handle the Florida-side leg.
          </p>
        ) : mode === 'custom' ? (
          <p className="text-sm leading-relaxed">
            <span className="block font-semibold mb-1">Quoted in writing</span>
            This job is priced individually, so there is no automatic figure here.
          </p>
        ) : (
          <p className="text-sm">Pick your home size to see your price.</p>
        )}
      </div>

      <a href="tel:+17863051844" className="hidden lg:inline-flex items-center min-h-[44px] mt-4 text-sm font-semibold text-sun hover:underline">
        Call or text 786-305-1844
      </a>
    </aside>
  );
}

// ─── Wizard ───────────────────────────────────────────────────────────────────
export default function QuoteWizard() {
  const holidayOn = useHoliday();
  const [step, setStep] = useState(1);
  const [data, setData] = useState<WizardData>(DEFAULT_DATA);
  const [submittedQuote, setSubmittedQuote] = useState<{
    id: string;
    pricing: QuotePricing;
  } | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);

  // False until the saved form or the URL has been read: before that, step 1 is
  // only a placeholder and must be neither saved nor counted as viewed.
  const [ready, setReady] = useState(false);
  // The visitor has done something here; ExitIntent reads it from the markup.
  const [started, setStarted] = useState(false);
  const moved = useRef(false);

  // ── Restore on mount: saved progress, then the calculator's choices on top ─
  useEffect(() => {
    let base = DEFAULT_DATA;
    let at = 1;
    try {
      const saved = sessionStorage.getItem('quoteWizardData');
      if (saved) {
        const { data: savedData, step: savedStep } = JSON.parse(saved);
        if (savedData && savedStep) {
          // A blob saved before a move type was retired still names it. Restored
          // unchecked, 'international' fell through the pricing switch and quoted
          // $800 for a service the site no longer sells. A blob saved when the
          // wizard had four steps can name step 4, which no longer exists.
          const moveType = normalizeMoveType(savedData.moveType);
          base = { ...DEFAULT_DATA, ...savedData, moveType };
          at = Math.min(savedStep, moveType === 'packing-only' ? 5 : 3);
          if (!base.inventory.homeSize) at = Math.min(at, 2);
          setStarted(true);
        }
      }
    } catch { /* ignore parse errors */ }
    if (!window.history.state?.[APPLIED]) {
      // Fresh choices from the homepage calculator beat the older saved ones:
      // the visitor just told us their size, so start them on the size step.
      const chosen = readCalculatorParams(base);
      if (chosen) {
        base = chosen;
        at = 2;
        window.history.replaceState({ ...window.history.state, [APPLIED]: true }, '');
      }
    }
    setData(base);
    setStep(at);
    setReady(true);
  }, []);

  // ── Persist to sessionStorage on every change ─────────────────────────────
  useEffect(() => {
    if (!ready) return;
    if (submittedQuote) {
      sessionStorage.removeItem('quoteWizardData');
      return;
    }
    try {
      sessionStorage.setItem('quoteWizardData', JSON.stringify({ data, step }));
    } catch { /* ignore quota errors */ }
  }, [ready, data, step, submittedQuote]);

  // ── A new step: bring it into view and read its heading out ───────────────
  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    const box = containerRef.current;
    if (!box) return;
    window.scrollTo({ top: box.getBoundingClientRect().top + window.scrollY - 90, behavior: 'smooth' });
    box.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true });
  }, [step, submittedQuote]);

  const isPacking  = data.moveType === 'packing-only';
  const totalSteps = isPacking ? 5 : 3;
  const activeSteps = isPacking ? PACKING_STEPS : DEFAULT_STEPS;

  // ── Track funnel step views ────────────────────────────────────────────────
  useEffect(() => {
    if (!ready) return;
    try {
      /* eslint-disable */
      const w = window as unknown as Record<string, unknown>;
      w['dataLayer'] = (w['dataLayer'] as unknown[]) || [];
      (w['dataLayer'] as unknown[]).push({
        event: 'quote_step_viewed',
        step_number: step,
        step_name: STEP_NAMES[isPacking ? 'packing' : 'default'][step - 1] ?? '',
        move_type: data.moveType,
      });
      /* eslint-enable */
    } catch {}
  }, [ready, step, data.moveType]); // eslint-disable-line react-hooks/exhaustive-deps

  const update = (patch: Partial<WizardData>) => { setStarted(true); setData((d) => ({ ...d, ...patch })); };
  const go     = (to: number) => { setStarted(true); moved.current = true; setStep(Math.min(Math.max(to, 1), totalSteps)); };
  const next   = () => go(step + 1);
  const back   = () => go(step - 1);

  /** `contact` is what the form read from its own fields: autofill may not have reached `data` yet. */
  async function handleSubmit(contact: Pick<WizardData, 'firstName' | 'phone' | 'email'>) {
    // 55s timeout — Vercel Hobby functions cut off at 60s.
    // Mobile LTE can add 10–20s on top of server processing.
    const TIMEOUT_MS = 55_000;
    const controller = new AbortController();
    const timeoutId  = setTimeout(() => {
      console.warn('[QuoteWizard] Aborting fetch after', TIMEOUT_MS / 1000, 's — network too slow');
      controller.abort();
    }, TIMEOUT_MS);

    try {
      // `access` only redraws the building questions; what they cost is in inventory.
      const { access: _access, ...payload } = data;
      const res = await fetch('/api/quotes', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ ...payload, ...contact, locale: 'en', attribution: readAttribution() }),
        signal:  controller.signal,
      });
      const reply = await res.json().catch(() => ({}));
      if (!res.ok) {
        console.error('[QuoteWizard] /api/quotes answered', res.status);
        throw new Error(reply?.error ?? `Server error ${res.status}.`);
      }
      if (typeof reply?.id !== 'string') throw new Error('The server sent an incomplete answer.');
      moved.current = true;
      // A submission dropped by the honeypot comes back without a price.
      const pricing = reply.pricing ?? getLiveEstimate(data, holidayOn);
      if (!pricing) throw new Error('The server sent an incomplete answer.');
      setSubmittedQuote({ id: reply.id, pricing });
      try {
        reportLead({
          response: reply, form: 'quote', locale: 'en', honeypot: data[HONEYPOT_FIELD],
          vercelEvent: 'quote_submitted',
          vercelProps: { move_type: data.moveType, home_size: data.inventory.homeSize ?? '' },
        });
        const viewedCase = lastCase();
        if (viewedCase) trackCase('case_study_form_submit', { slug: viewedCase, form: 'quote' });
      } catch {}
    } finally {
      clearTimeout(timeoutId);
    }
  }

  const stepProps = { data, update, onNext: next, onBack: back };

  return (
    <div
      ref={containerRef}
      data-quote-started={started || !!submittedQuote}
      className="overflow-hidden rounded-2xl bg-white shadow-[0_10px_40px_rgba(16,44,55,0.12)]"
    >
      {submittedQuote ? (
        <QuoteSummary quote={submittedQuote} data={data} embedded />
      ) : (
        <div className="flex flex-col lg:flex-row-reverse">
          <Summary current={step} data={data} steps={activeSteps} />
          <div className="flex-1 min-w-0 p-5 md:p-8 relative">
            {step === 1 && <Step1MoveType {...stepProps} />}
            {step === 2 && <Step2HomeSize {...stepProps} />}
            {/* Packing-only flow: Materials → Schedule → Contact */}
            {step === 3 && isPacking  && <StepPackingMaterials {...stepProps} />}
            {step === 4 && isPacking  && <Step5Schedule {...stepProps} />}
            {/* Standard 3-step flow: Move type → Home size → Contact */}
            {step === totalSteps && <Step6Contact {...stepProps} onSubmit={handleSubmit} />}
          </div>
        </div>
      )}
    </div>
  );
}

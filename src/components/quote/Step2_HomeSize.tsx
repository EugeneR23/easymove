'use client';
import { useId, useState } from 'react';
import { cn } from '@/lib/utils';
import { formatCurrency } from '@/lib/utils';
import type { HomeSize, CrewSize } from '@/types';
import { sizeEstimate, HOLIDAY_SPECIAL, crewOptions, effectiveCrew, TRUCK_FEE, HOURLY_RATE, PACKING_HOURLY_RATE, QUOTE_CITIES } from '@/lib/pricing';
import { holidayUntil } from '@/lib/pricingCopy';
import { useHoliday } from '@/components/home/HolidayGate';
import { STAIRS, stairsCopy } from '@/lib/data/policies';
import Button from '@/components/ui/Button';
import type { WizardData } from './QuoteWizard';
import { choiceClass, fieldClass } from './choice';

const HOME_SIZES: { value: HomeSize; label: string; sub: string }[] = [
  { value: 'studio',  label: 'Studio',              sub: '1 room, minimal items'   },
  { value: '1br',     label: '1 Bedroom',           sub: '1 bed + living areas'    },
  { value: '2br',     label: '2 Bedrooms',          sub: '2 beds + common areas'   },
  { value: '3br',     label: '3 Bedrooms',          sub: '3 beds + full home'      },
  { value: '4br+',    label: '4+ Bedrooms',         sub: 'Large home or estate'    },
  { value: 'office',  label: 'Office / Commercial', sub: 'Business space'          },
];

// Every city the distance table knows, plus "Other" for a hand quote.
const FL_CITIES = [...QUOTE_CITIES, 'Other'];

// Florida, or not Florida. The company moves within Florida and refers anything
// crossing a state line, so a 50-entry list of states we decline is not a list
// worth keeping — it only invites the next caller to price against it.
const US_STATES = [
  { value: '',    label: 'Select State' },
  { value: 'FL',  label: 'Florida' },
  { value: 'OUT', label: 'Outside Florida' },
];

function Tile({ label, sub, selected, onClick }: { label: string; sub?: string; selected: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={choiceClass(selected, 'flex-1 basis-32 min-w-0 px-4 py-3')}
    >
      <span className="block text-sm font-semibold leading-tight text-navy">{label}</span>
      {sub && <span className="block text-sm mt-1 text-gray-600">{sub}</span>}
    </button>
  );
}

interface Props { data: WizardData; update: (p: Partial<WizardData>) => void; onNext: () => void; onBack: () => void }

export default function Step2HomeSize({ data, update, onNext, onBack }: Props) {
  const inv = data.inventory;
  const isLocal   = data.moveType === 'local';
  const isPacking = data.moveType === 'packing-only';
  const showCrew  = isLocal || isPacking;
  const holidayOn = useHoliday();
  const id = useId();
  const [missingSize, setMissingSize] = useState(false);
  const from = (size: HomeSize, crew: CrewSize) =>
    sizeEstimate(size, crew, isPacking ? 'packing-only' : 'local', holidayOn).starting.total;

  // Kept in the form data, not in this step: "Back" used to bring the visitor to
  // blank building questions while the stairs fee they had chosen stayed on.
  const { propertyType = null, elevator = null, floor = null } = data.access ?? {};

  // Min date for scheduling
  const minDate = new Date();
  minDate.setDate(minDate.getDate() + 3);
  const minDateStr = minDate.toISOString().split('T')[0];

  const updateInv = (patch: Partial<typeof inv>) => update({ inventory: { ...inv, ...patch } });

  // Picking a size lifts the crew to that size's floor, so the highlighted
  // crew tile and the submitted crew are the ones actually priced.
  const setHomeSize = (size: HomeSize) => updateInv({ homeSize: size, crewSize: effectiveCrew(size, inv.crewSize ?? 2) });
  const setCrewSize = (crew: CrewSize) => updateInv({ crewSize: crew });

  /** stairsFlights is the floor minus one; pricing.ts charges from the 3rd floor. */
  function setAccess(access: NonNullable<WizardData['access']>) {
    const walkUp = access.elevator ? 0 : Math.max(0, (access.floor ?? 1) - 1);
    update({
      access,
      inventory: {
        ...inv,
        isHighRise: access.propertyType === 'apartment',
        hasElevator: !!access.elevator,
        hasStairs: walkUp > 0,
        stairsFlights: walkUp,
      },
    });
  }

  function handleNext() {
    if (inv.homeSize) { onNext(); return; }
    setMissingSize(true);
    document.getElementById(`${id}-studio`)?.focus();
  }

  return (
    <div>
      <h2 tabIndex={-1} id={`${id}-size`} className="font-display text-2xl font-semibold text-navy mb-2 focus:outline-none">What size is your home?</h2>
      <p className="text-gray-600 text-sm mb-5">
        {isPacking
          ? 'Select your home size to get a packing estimate.'
          : isLocal
            ? 'Select your home size — your live estimate updates automatically as you go.'
            : 'This helps us prepare your written estimate.'}
      </p>

      {/* ── Home size grid ──────────────────────────────────────────────── */}
      {missingSize && !inv.homeSize && (
        <p id={`${id}-error`} role="alert" className="text-sm font-semibold text-red-700 mb-3">Pick your home size to continue.</p>
      )}
      <div
        role="group"
        aria-labelledby={`${id}-size`}
        aria-describedby={missingSize && !inv.homeSize ? `${id}-error` : undefined}
        className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-8"
      >
        {HOME_SIZES.map((opt) => {
          const selected = inv.homeSize === opt.value;
          const startPrice = showCrew ? from(opt.value, inv.crewSize ?? 2) : null;
          return (
            <button
              key={opt.value}
              type="button"
              id={`${id}-${opt.value}`}
              aria-pressed={selected}
              onClick={() => setHomeSize(opt.value)}
              className={choiceClass(selected, 'p-3 sm:p-4')}
            >
              <span className="block font-semibold text-navy">{opt.label}</span>
              <span className="block text-gray-600 text-sm">{opt.sub}</span>
              {startPrice !== null && (
                <span className="block text-sm font-semibold text-pine mt-1">from {formatCurrency(startPrice)}</span>
              )}
            </button>
          );
        })}
      </div>

      {/* ── Crew size ───────────────────────────────────────────────────── */}
      {showCrew && (
        <div className="mb-8">
          <p id={`${id}-crew`} className="font-semibold text-navy mb-1">Crew size</p>
          <p className="text-sm text-gray-600 mb-4">
            {isPacking
              ? '2 packers handle most homes. 3–4 packers are faster for larger spaces or tight timelines.'
              : '2 movers handle studios and one- and two-bedroom homes. Three bedrooms and larger are moved by at least 3 movers. 4 movers for 4+ bedroom houses or tight elevator windows.'}
          </p>
          <div role="group" aria-labelledby={`${id}-crew`} className="grid grid-cols-1 min-[400px]:grid-cols-3 gap-3">
            {crewOptions(inv.homeSize).map((crew) => {
              const selected    = (inv.crewSize ?? 2) === crew;
              // Both rates come from the rate card, never retyped here. This card
              // used to print $229/hr for four movers next to a "from" price that
              // was already computed at $219 — the retired rate, on the same tile.
              const hourly = isPacking ? PACKING_HOURLY_RATE[crew] : HOURLY_RATE[crew];
              return (
                <button
                  key={crew}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setCrewSize(crew)}
                  className={choiceClass(selected, 'p-3 sm:p-4')}
                >
                  <span className="block font-semibold text-navy">{crew} {isPacking ? 'Packers' : 'Movers'}</span>
                  <span className="block text-gray-600 text-sm">${hourly}/hr{!isPacking && ` + $${TRUCK_FEE[crew]} truck`}</span>
                  {inv.homeSize && (
                    <span className="block text-sm font-semibold text-pine mt-1">from {formatCurrency(from(inv.homeSize, crew))}</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {showCrew && (
        <p className="text-sm text-gray-700 mb-6 bg-cream rounded-lg p-3">
          3-hour minimum, then 15-minute steps. Prices are preliminary; your coordinator confirms the final one before your appointment.
          {isLocal && holidayOn && ` Holiday special with ${HOLIDAY_SPECIAL.crew} movers. ${holidayUntil()}: $${HOLIDAY_SPECIAL.price} for the first ${HOLIDAY_SPECIAL.hours} hours, truck included, then $${HOURLY_RATE[HOLIDAY_SPECIAL.crew]}/hr in 15-minute steps.`}
        </p>
      )}

      {/* ── Optional details divider ────────────────────────────────────── */}
      {!isPacking && (
        <div className="border-t border-gray-100 pt-6 mt-2">
          <p className="font-semibold text-navy">More details <span className="font-normal text-gray-600">(optional, for a closer estimate)</span></p>

          {/* ── From / To ─────────────────────────────────────────────── */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-5 mb-6">
            <div>
              <label htmlFor={`${id}-from`} className="block text-sm font-semibold text-navy mb-2">Moving from</label>
              {isLocal ? (
                <select
                  id={`${id}-from`}
                  value={data.fromCity}
                  onChange={(e) => update({ fromCity: e.target.value, fromState: 'FL' })}
                  className={fieldClass}
                >
                  <option value="">Select city</option>
                  {FL_CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              ) : (
                <div className="space-y-3">
                  <input
                    id={`${id}-from`}
                    placeholder="City"
                    value={data.fromCity}
                    onChange={(e) => update({ fromCity: e.target.value })}
                    className={fieldClass}
                  />
                  <select
                    aria-label="Moving from, state"
                    value={data.fromState}
                    onChange={(e) => update({ fromState: e.target.value })}
                    className={fieldClass}
                  >
                    {US_STATES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                  </select>
                </div>
              )}
            </div>
            <div>
              <label htmlFor={`${id}-to`} className="block text-sm font-semibold text-navy mb-2">Moving to</label>
              {isLocal ? (
                <select
                  id={`${id}-to`}
                  value={data.toCity}
                  onChange={(e) => update({ toCity: e.target.value, toState: 'FL' })}
                  className={fieldClass}
                >
                  <option value="">Select city</option>
                  {FL_CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              ) : (
                <div className="space-y-3">
                  <input
                    id={`${id}-to`}
                    placeholder="City"
                    value={data.toCity}
                    onChange={(e) => update({ toCity: e.target.value })}
                    className={fieldClass}
                  />
                  <select
                    aria-label="Moving to, state"
                    value={data.toState}
                    onChange={(e) => update({ toState: e.target.value })}
                    className={fieldClass}
                  >
                    {US_STATES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                  </select>
                </div>
              )}
            </div>
          </div>

          {/* ── Building access ───────────────────────────────────────── */}
          {/* Owner, 2026-12-04: stairs are free to the 2nd floor, then a fee per
              mover per floor (policies.ts STAIRS). The tiles name it. */}
          <div role="group" aria-labelledby={`${id}-property`} className="mb-5">
            <p id={`${id}-property`} className="text-sm font-semibold text-navy mb-3">What type of property?</p>
            <div className="flex flex-wrap gap-3">
              <Tile label="House"             selected={propertyType === 'house'}     onClick={() => setAccess({ propertyType: 'house' })} />
              <Tile label="Apartment / Condo" selected={propertyType === 'apartment'} onClick={() => setAccess({ propertyType: 'apartment' })} />
            </div>
          </div>

          {propertyType === 'house' && (
            <div role="group" aria-labelledby={`${id}-floors`} className="mb-5">
              <p id={`${id}-floors`} className="text-sm font-semibold text-navy mb-1">How many floors?</p>
              <p className="text-sm text-gray-600 mb-3">{stairsCopy('en')}</p>
              <div className="flex gap-3">
                <Tile label="1" sub="No stairs" selected={floor === 1} onClick={() => setAccess({ propertyType, floor: 1 })} />
                <Tile label="2" sub="No charge" selected={floor === 2} onClick={() => setAccess({ propertyType, floor: 2 })} />
                <Tile label="3+" sub={`+$${STAIRS.perMoverPerFloor} per mover`} selected={floor === 3} onClick={() => setAccess({ propertyType, floor: 3 })} />
              </div>
            </div>
          )}

          {propertyType === 'apartment' && (
            <div role="group" aria-labelledby={`${id}-elevator`} className="mb-5">
              <p id={`${id}-elevator`} className="text-sm font-semibold text-navy mb-3">Is there an elevator?</p>
              <div className="flex gap-3">
                <Tile label="Yes" sub="No extra charge"       selected={elevator === true}  onClick={() => setAccess({ propertyType, elevator: true })} />
                <Tile label="No"  sub="Free to the 2nd floor" selected={elevator === false} onClick={() => setAccess({ propertyType, elevator: false })} />
              </div>
            </div>
          )}

          {propertyType === 'apartment' && elevator === false && (
            <div role="group" aria-labelledby={`${id}-up`} className="mb-5">
              <p id={`${id}-up`} className="text-sm font-semibold text-navy mb-1">Which floor?</p>
              <p className="text-sm text-gray-600 mb-3">{stairsCopy('en')}</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <Tile label="1st"  sub="Ground floor" selected={floor === 1} onClick={() => setAccess({ propertyType, elevator, floor: 1 })} />
                <Tile label="2nd"  sub="No charge"    selected={floor === 2} onClick={() => setAccess({ propertyType, elevator, floor: 2 })} />
                <Tile label="3rd"  sub={`+$${STAIRS.perMoverPerFloor} per mover`} selected={floor === 3} onClick={() => setAccess({ propertyType, elevator, floor: 3 })} />
                <Tile label="4th+" sub={`+$${STAIRS.perMoverPerFloor * 2}+ per mover`} selected={floor === 4} onClick={() => setAccess({ propertyType, elevator, floor: 4 })} />
              </div>
            </div>
          )}

          {/* ── Preferred date ────────────────────────────────────────── */}
          <div className="mb-6">
            <label htmlFor={`${id}-date`} className="block text-sm font-semibold text-navy mb-2">Preferred move date</label>
            <input
              id={`${id}-date`}
              type="date"
              min={minDateStr}
              value={data.preferredDate || ''}
              onChange={(e) => update({ preferredDate: e.target.value })}
              className={cn(fieldClass, 'cursor-pointer')}
              style={{ colorScheme: 'light' }}
            />
            <label className="mt-3 flex items-center gap-3 min-h-[44px] text-navy cursor-pointer w-fit">
              <input
                type="checkbox"
                checked={data.flexibleDates}
                onChange={(e) => update({ flexibleDates: e.target.checked })}
                className="w-5 h-5 accent-pine"
              />
              My dates are flexible
            </label>
          </div>
        </div>
      )}

      <div className="flex justify-between items-center gap-3">
        <Button variant="ghost" onClick={onBack} className="rounded-lg">Back</Button>
        <Button variant="cta" size="lg" onClick={handleNext}>Continue</Button>
      </div>
    </div>
  );
}

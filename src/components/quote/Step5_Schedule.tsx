'use client';
import { useEffect } from 'react';
import Button from '@/components/ui/Button';
import { cn } from '@/lib/utils';
import type { WizardData } from './QuoteWizard';
import { fieldClass } from './choice';

interface Props { data: WizardData; update: (p: Partial<WizardData>) => void; onNext: () => void; onBack: () => void }

export default function Step5Schedule({ data, update, onNext, onBack }: Props) {
  const minDate = new Date();
  minDate.setDate(minDate.getDate() + 3);
  const minDateStr = minDate.toISOString().split('T')[0];

  // Pre-fill with the earliest available date so the field is never empty
  useEffect(() => {
    if (!data.preferredDate) {
      update({ preferredDate: minDateStr });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div>
      <h2 tabIndex={-1} className="font-display text-2xl font-semibold text-navy mb-2 focus:outline-none">When do you need to move?</h2>
      <p className="text-gray-600 text-sm mb-6">Select your preferred date. We book at least 3 days out to ensure crew availability.</p>

      <div className="mb-6">
        <label htmlFor="packing-date" className="block text-sm font-semibold text-navy mb-2">Preferred date</label>
        <input
          id="packing-date"
          type="date"
          min={minDateStr}
          value={data.preferredDate || minDateStr}
          onChange={(e) => update({ preferredDate: e.target.value })}
          className={cn(fieldClass, 'cursor-pointer')}
          style={{ colorScheme: 'light' }}
        />
      </div>

      <label className="mb-6 flex items-center gap-3 min-h-[44px] text-navy cursor-pointer w-fit">
        <input
          type="checkbox"
          checked={data.flexibleDates}
          onChange={(e) => update({ flexibleDates: e.target.checked })}
          className="w-5 h-5 accent-pine"
        />
        My dates are flexible
      </label>

      {/* Soft urgency */}
      <div className="mb-8 flex items-start gap-3 bg-gold/5 border border-gold/15 px-4 py-3">
        <div className="w-1.5 h-1.5 rounded-full bg-gold mt-1.5 shrink-0" />
        <p className="text-charcoal text-xs leading-relaxed">
          We&rsquo;re typically booking <span className="font-semibold">2–3 days out</span>.
          Submitting early helps secure your preferred date and morning window.
        </p>
      </div>

      <div className="flex justify-between items-center gap-3">
        <Button variant="ghost" onClick={onBack} className="rounded-lg">Back</Button>
        <Button variant="cta" size="lg" onClick={onNext}>Continue</Button>
      </div>
    </div>
  );
}

import { cn } from '@/lib/utils';
import Button from '@/components/ui/Button';
import type { WizardData } from './QuoteWizard';
import { choiceClass } from './choice';

interface Props { data: WizardData; update: (p: Partial<WizardData>) => void; onNext: () => void; onBack: () => void }

export default function StepPackingMaterials({ data, update, onNext, onBack }: Props) {
  const ourMaterials = data.addons.climateControlled;

  const select = (ours: boolean) => {
    update({ addons: { ...data.addons, climateControlled: ours } });
  };

  return (
    <div>
      <h2 tabIndex={-1} className="font-display text-2xl font-semibold text-navy mb-2 focus:outline-none">
        Who provides the packing materials?
      </h2>
      <p className="text-gray-600 text-sm mb-6">
        Boxes, tape, bubble wrap, and protective supplies.
      </p>

      <div className="space-y-3 mb-6">
        {[
          {
            value: false,
            label: 'I provide my own materials',
            sub: 'You supply boxes, tape, and bubble wrap',
          },
          {
            value: true,
            label: 'You provide materials',
            sub: 'We bring boxes, tape, bubble wrap, and packing paper',
          },
        ].map((opt) => {
          const selected = ourMaterials === opt.value;
          return (
            <button
              key={String(opt.value)}
              type="button"
              onClick={() => select(opt.value)}
              aria-pressed={selected}
              className={choiceClass(selected, 'w-full flex items-center gap-5 p-4')}
            >
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-charcoal mb-0.5">{opt.label}</p>
                <p className="text-gray-600 text-sm">{opt.sub}</p>
              </div>
              <div className={cn(
                'w-5 h-5 border rounded-full flex items-center justify-center shrink-0 transition-all',
                selected ? 'border-pine bg-pine' : 'border-gray-400',
              )}>
                {selected && <span className="w-2 h-2 rounded-full bg-white block" />}
              </div>
            </button>
          );
        })}
      </div>

      {ourMaterials && (
        <div className="bg-cream rounded-lg px-4 py-3 mb-6 text-sm text-gray-600 leading-relaxed">
          Materials cost is quoted separately based on what&rsquo;s needed — we&rsquo;ll confirm the exact amount before your appointment.
        </div>
      )}

      <div className="flex justify-between items-center gap-3">
        <Button variant="ghost" onClick={onBack} className="rounded-lg">Back</Button>
        <Button variant="cta" size="lg" onClick={onNext}>Continue</Button>
      </div>
    </div>
  );
}

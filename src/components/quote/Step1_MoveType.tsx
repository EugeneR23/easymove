import { cn } from '@/lib/utils';
import { replyPromise } from '@/lib/data/policies';
import type { MoveType } from '@/types';
import { Truck, Star, Package, MapPin } from 'lucide-react';
import Button from '@/components/ui/Button';
import type { WizardData } from './QuoteWizard';
import { choiceClass } from './choice';

const MOVE_TYPES: { value: MoveType; label: string; sub: string; icon: React.ElementType }[] = [
  { value: 'local',         label: 'Local Move',           sub: 'Same city or within South Florida',      icon: Truck   },
  // The homepage calculator has offered "Long Dist." all along and linked here
  // with ?type=long-distance. This step had no such option, so the choice was
  // dropped and the visitor was shown a local hourly price for an Orlando move.
  { value: 'long-distance', label: 'Long Distance in Florida', sub: 'Orlando, Tampa, Naples, Jacksonville. Quoted per job', icon: MapPin },
  { value: 'packing-only',  label: 'Packing Only',         sub: 'We pack your home — you handle the move', icon: Package },
  { value: 'specialty',     label: 'Specialty / Fine Art', sub: 'Piano, art, wine, custom items',         icon: Star    },
];

const NOTES: Partial<Record<MoveType, { title: string; body: string }>> = {
  'packing-only': {
    title: 'Professional packing service.',
    body: 'We come to you and carefully pack everything. You arrange transport or use your own vehicle.',
  },
  'long-distance': {
    title: 'Long-distance moves within Florida are quoted per job.',
    body: 'There is no automatic price for these. Continue with your details and we will send a written estimate. We do not move across a state line; for that we refer a licensed carrier.',
  },
  specialty: {
    title: 'Specialty moves are quoted individually.',
    body: `Continue to provide your details and we will follow up with a custom quote. ${replyPromise('en')}`,
  },
};

interface Props { data: WizardData; update: (p: Partial<WizardData>) => void; onNext: () => void; onBack: () => void }

export default function Step1MoveType({ data, update, onNext }: Props) {
  const note = NOTES[data.moveType];
  return (
    <div>
      <h2 tabIndex={-1} className="font-display text-2xl font-semibold text-navy mb-5 focus:outline-none">What type of move is this?</h2>

      <div role="group" aria-label="Type of move" className="space-y-3 mb-6">
        {MOVE_TYPES.map((mt) => {
          const Icon = mt.icon;
          const selected = data.moveType === mt.value;
          return (
            <button
              key={mt.value}
              type="button"
              aria-pressed={selected}
              onClick={() => update({ moveType: mt.value })}
              className={choiceClass(selected, 'w-full flex items-center gap-4 p-4')}
            >
              <span className={cn('w-11 h-11 rounded-lg flex items-center justify-center shrink-0', selected ? 'bg-pine text-white' : 'bg-gray-100 text-gray-600')}>
                <Icon size={18} aria-hidden />
              </span>
              <span className="flex-1 min-w-0">
                <span className="block font-semibold text-navy">{mt.label}</span>
                <span className="block text-gray-600 text-sm mt-0.5">{mt.sub}</span>
              </span>
            </button>
          );
        })}
      </div>

      {note && (
        <div className="bg-cream rounded-lg p-4 mb-6">
          <p className="text-sm text-navy font-medium mb-1">{note.title}</p>
          <p className="text-sm text-gray-600">{note.body}</p>
        </div>
      )}

      <div className="flex justify-end">
        <Button variant="cta" onClick={onNext} size="lg" className="w-full sm:w-auto">Continue</Button>
      </div>
    </div>
  );
}

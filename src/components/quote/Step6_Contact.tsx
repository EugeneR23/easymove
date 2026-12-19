'use client';
import { useRef, useState } from 'react';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import type { WizardData } from './QuoteWizard';
import { AlertCircle } from 'lucide-react';
import { replyPromise, RESPONSE } from '@/lib/data/policies';
import HoneypotField from '@/components/ui/HoneypotField';
import { HONEYPOT_FIELD } from '@/lib/leadGuard';

interface Props {
  data: WizardData;
  update: (p: Partial<WizardData>) => void;
  onNext: () => void;
  onBack: () => void;
  onSubmit: (contact: Pick<WizardData, 'firstName' | 'phone' | 'email'>) => Promise<void>;
}

// One answer to "when do I hear back": the first reply and the written estimate apart.
const NEXT = [
  replyPromise('en'),
  `Your price comes in writing within ${RESPONSE.writtenEstimateWithinHours} hours, checked by a coordinator.`,
  'You decide after that. There is no obligation to book.',
];

type Field = 'firstName' | 'phone' | 'email';
const FIELDS: Field[] = ['firstName', 'phone', 'email'];

export default function Step6Contact({ data, update, onBack, onSubmit }: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');
  const [fields, setFields]   = useState<Partial<Record<Field, string>>>({});
  // State updates a render late: two fast taps both saw loading === false.
  const sending = useRef(false);

  const change = (field: Field, value: string) => {
    update({ [field]: value });
    if (fields[field]) setFields((f) => ({ ...f, [field]: undefined }));
  };

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending.current) return;
    const form = e.currentTarget;

    // Read the DOM, not only state: autofill can fill a field without firing
    // React's onChange.
    const read = (name: Field) => (form.querySelector<HTMLInputElement>(`[name="${name}"]`)?.value ?? data[name]).trim();
    const firstName = read('firstName');
    const phone     = read('phone');
    const email     = read('email');

    const bad: Partial<Record<Field, string>> = {};
    if (!firstName) bad.firstName = 'Enter your name.';
    // Seven digits, the same floor /api/quotes uses (leadGuard hasContact).
    if (phone.replace(/\D/g, '').length < 7) bad.phone = 'Enter a phone number we can call, for example 786-000-0000.';
    if (email && !/^\S+@\S+\.\S+$/.test(email)) bad.email = 'Check this address, for example name@example.com, or leave it blank.';
    setFields(bad);
    const first = FIELDS.find((f) => bad[f]);
    if (first) {
      form.querySelector<HTMLInputElement>(`[name="${first}"]`)?.focus();
      return;
    }
    if (firstName !== data.firstName || phone !== data.phone || email !== data.email) update({ firstName, phone, email });

    sending.current = true;
    setLoading(true);
    setError('');
    try {
      await onSubmit({ firstName, phone, email });
      // On success QuoteWizard replaces this step with QuoteSummary.
    } catch (err: unknown) {
      setError(
        err instanceof Error && err.name === 'AbortError' ? 'The request timed out. Check your connection and try again.'
          : err instanceof TypeError || !(err instanceof Error) ? 'We could not reach the server. Check your connection and try again.'
            : err.message,
      );
      setLoading(false);
      sending.current = false;
    }
  }

  return (
    // noValidate: the browser's own bubbles are replaced by the messages below.
    <form onSubmit={handleSubmit} noValidate>
      <h2 tabIndex={-1} className="font-display text-2xl font-semibold text-navy mb-5 focus:outline-none">
        Where should we send your estimate?
      </h2>

      <div className="space-y-4 mb-6">
        <Input
          name="firstName"
          label="Your name"
          autoComplete="given-name"
          required
          className="rounded-lg"
          error={fields.firstName}
          value={data.firstName}
          onChange={(e) => change('firstName', e.target.value)}
        />
        <Input
          name="phone"
          label="Phone number"
          type="tel"
          autoComplete="tel"
          inputMode="tel"
          required
          placeholder="786-000-0000"
          className="rounded-lg"
          error={fields.phone}
          value={data.phone}
          onChange={(e) => change('phone', e.target.value)}
        />
        <Input
          name="email"
          label="Email (optional)"
          type="email"
          autoComplete="email"
          inputMode="email"
          className="rounded-lg"
          hint="No email? Leave it blank and we will reply to the number above."
          error={fields.email}
          value={data.email}
          onChange={(e) => change('email', e.target.value)}
        />
      </div>

      <HoneypotField value={data[HONEYPOT_FIELD]} onChange={(v) => update({ [HONEYPOT_FIELD]: v })} />

      {error && (
        <div role="alert" className="mb-4 flex items-start gap-3 bg-red-50 border border-red-300 rounded-lg p-4">
          <AlertCircle size={18} className="text-red-700 shrink-0 mt-0.5" aria-hidden />
          <div className="min-w-0 text-sm text-red-800">
            <p className="font-semibold mb-1">We could not confirm your request</p>
            <p className="leading-relaxed">{error} Everything you entered is still here.</p>
            <a href="tel:+17863051844" className="inline-flex items-center min-h-[44px] font-semibold underline">
              Call 786-305-1844
            </a>
          </div>
        </div>
      )}

      <Button type="submit" variant="cta" size="lg" loading={loading} className="w-full">
        {loading ? 'Sending…' : 'Get my written estimate'}
      </Button>

      <div className="mt-6 bg-cream rounded-lg p-4">
        <p className="text-sm font-semibold text-navy mb-2">What happens next</p>
        <ol className="list-decimal pl-5 space-y-1 text-sm text-gray-700 leading-relaxed">
          {NEXT.map((line) => <li key={line}>{line}</li>)}
        </ol>
      </div>

      <Button type="button" variant="ghost" onClick={onBack} disabled={loading} className="mt-5 rounded-lg">Back</Button>
    </form>
  );
}

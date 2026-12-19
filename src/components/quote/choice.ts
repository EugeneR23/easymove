import { cn } from '@/lib/utils';

/** One look for every pick in the quote form: selected is mint with a pine border. */
export const choiceClass = (selected: boolean, className?: string) => cn(
  'border rounded-lg text-left transition-colors min-h-[44px]',
  'focus:outline-none focus-visible:ring-2 focus-visible:ring-pine focus-visible:ring-offset-2',
  selected ? 'border-pine bg-mint' : 'border-gray-300 hover:border-pine',
  className,
);

export const fieldClass =
  'block w-full min-h-[48px] px-4 py-3 rounded-lg border border-gray-400 bg-white text-navy focus:outline-none focus:ring-2 focus:ring-pine/40 focus:border-pine';

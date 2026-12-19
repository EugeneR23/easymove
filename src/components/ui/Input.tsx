import { cn } from '@/lib/utils';
import { InputHTMLAttributes, forwardRef, useId } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, className, id, ...props }, ref) => {
    // Most callers pass no id, which left the label pointing at nothing.
    const autoId = useId();
    const fieldId = id ?? autoId;
    const describedBy = [hint && `${fieldId}-hint`, error && `${fieldId}-error`].filter(Boolean).join(' ') || undefined;
    return (
      <div className="w-full">
        {label && (
          <label htmlFor={fieldId} className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-gray-600 mb-2">
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={fieldId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            'block w-full px-4 py-3.5 border border-gray-400 bg-white text-charcoal placeholder-gray-500',
            'focus:outline-none focus:ring-2 focus:ring-pine/40 focus:border-pine',
            'transition-colors duration-150',
            error && 'border-red-600 focus:border-red-600',
            className,
          )}
          {...props}
        />
        {hint && <p id={`${fieldId}-hint`} className="mt-1.5 text-sm text-gray-600">{hint}</p>}
        {error && <p id={`${fieldId}-error`} className="mt-1.5 text-sm text-red-700">{error}</p>}
      </div>
    );
  }
);
Input.displayName = 'Input';
export default Input;

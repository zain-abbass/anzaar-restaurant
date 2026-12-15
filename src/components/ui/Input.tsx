import { useId, type InputHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { cn } from '@/src/lib/utils';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  readonly label: string;
  readonly error?: string | null;
  readonly helperText?: string;
}

export function Input({
  label,
  error,
  helperText,
  id,
  className,
  required,
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;
  const helperId = `${inputId}-helper`;

  return (
    <div className="flex flex-col gap-2">
      <label
        htmlFor={inputId}
        className="font-sans text-xs font-medium tracking-[0.04em] text-[#FFFFFF]"
      >
        {label}
        {required && (
          <span className="ml-1 text-[#D4AF37]" aria-hidden="true">
            *
          </span>
        )}
      </label>

      <input
        id={inputId}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : helperText ? helperId : undefined}
        className={cn(
          'min-h-[46px] w-full min-w-0 max-w-full rounded-[4px] border bg-[#080808] px-4 py-2.5 font-sans text-[0.9375rem] text-[#FFFFFF] placeholder:text-[#A39D93]/80 transition-editorial [color-scheme:dark]',
          error
            ? 'border-[#E07670]/80 focus-visible:border-[#E07670]'
            : 'border-[#34312A] hover:border-[#A39D93]/75 focus-visible:border-[#D4AF37]',
          className
        )}
        {...props}
      />

      {error ? (
        <p id={errorId} role="alert" className="font-sans text-xs text-[#E07670]">
          {error}
        </p>
      ) : helperText ? (
        <p id={helperId} className="font-sans text-xs text-[#A39D93]">
          {helperText}
        </p>
      ) : null}
    </div>
  );
}

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  readonly label: string;
  readonly error?: string | null;
  readonly helperText?: string;
}

export function Textarea({
  label,
  error,
  helperText,
  id,
  className,
  required,
  rows = 4,
  ...props
}: TextareaProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;
  const helperId = `${inputId}-helper`;

  return (
    <div className="flex flex-col gap-2">
      <label
        htmlFor={inputId}
        className="font-sans text-xs font-medium tracking-[0.04em] text-[#FFFFFF]"
      >
        {label}
        {required && (
          <span className="ml-1 text-[#D4AF37]" aria-hidden="true">
            *
          </span>
        )}
      </label>

      <textarea
        id={inputId}
        rows={rows}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : helperText ? helperId : undefined}
        className={cn(
          'w-full min-w-0 max-w-full rounded-[4px] border bg-[#080808] px-4 py-3 font-sans text-[0.9375rem] text-[#FFFFFF] placeholder:text-[#A39D93]/80 transition-editorial resize-y',
          error
            ? 'border-[#E07670]/80 focus-visible:border-[#E07670]'
            : 'border-[#34312A] hover:border-[#A39D93]/75 focus-visible:border-[#D4AF37]',
          className
        )}
        {...props}
      />

      {error ? (
        <p id={errorId} role="alert" className="font-sans text-xs text-[#E07670]">
          {error}
        </p>
      ) : helperText ? (
        <p id={helperId} className="font-sans text-xs text-[#A39D93]">
          {helperText}
        </p>
      ) : null}
    </div>
  );
}

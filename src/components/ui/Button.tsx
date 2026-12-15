import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/src/lib/utils';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  readonly variant?: ButtonVariant;
  readonly size?: ButtonSize;
  readonly isLoading?: boolean;
  readonly leftIcon?: ReactNode;
  readonly rightIcon?: ReactNode;
  readonly children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#D4AF37] text-[#080808] border border-transparent shadow-[0_10px_28px_-8px_rgba(212,175,55,0.45)] hover:bg-[#F1CC69] hover:-translate-y-0.5 active:translate-y-0 active:bg-[#A77C28]',
  secondary:
    'bg-transparent text-[#FFFFFF] border border-[#D4AF37]/65 hover:bg-[#D4AF37] hover:text-[#080808] hover:border-[#D4AF37] hover:-translate-y-0.5 active:translate-y-0 active:bg-[#A77C28]',
  ghost:
    'bg-transparent text-[#D0CCC4] border border-transparent hover:text-[#FFFFFF] hover:bg-[#202020] active:bg-[#181818]',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-[38px] px-4 py-2 text-[0.8125rem]',
  md: 'min-h-[44px] px-6 py-2.5 text-[0.875rem]',
  lg: 'min-h-[50px] px-8 py-3 text-[0.9375rem]',
};

export function Button({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  leftIcon,
  rightIcon,
  disabled,
  type = 'button',
  className,
  children,
  ...props
}: ButtonProps) {
  const isDisabled = Boolean(disabled || isLoading);

  const hasCustomDisplay =
    typeof className === 'string' &&
    /(?:^|\s)(?:hidden|block|inline-block|flex|inline-flex|grid|inline-grid)(?:\s|$)/.test(
      className
    );

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={cn(
        !hasCustomDisplay && 'inline-flex',
        'items-center justify-center gap-2 rounded-[4px] font-sans font-semibold tracking-[0.025em] whitespace-nowrap shrink-0 transition-editorial cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className
      )}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
      ) : (
        leftIcon && <span className="inline-flex shrink-0">{leftIcon}</span>
      )}
      <span>{children}</span>
      {!isLoading && rightIcon && (
        <span className="inline-flex shrink-0">{rightIcon}</span>
      )}
    </button>
  );
}

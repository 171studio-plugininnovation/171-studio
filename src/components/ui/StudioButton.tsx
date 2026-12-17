import React, { forwardRef } from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../lib/utils';

export const buttonVariants = cva(
  'relative inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-sm font-mono text-xs font-semibold tracking-wider uppercase transition-all duration-200 select-none outline-none focus-visible:ring-2 focus-visible:ring-[#FF4D00]/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0A] disabled:pointer-events-none disabled:opacity-40 active:scale-[0.98] cursor-pointer',
  {
    variants: {
      variant: {
        primary: [
          'bg-[#FF4D00] text-[#0A0A0A] font-bold',
          'border border-[#FF4D00]/60 shadow-[0_2px_12px_rgba(255,77,0,0.25),inset_0_1px_0_rgba(255,255,255,0.2)]',
          'hover:bg-[#FF6A2B] hover:shadow-[0_0_24px_rgba(255,77,0,0.4)]',
        ],
        rack: [
          'bg-[#141414] text-[#EDEDEB] border border-white/[0.12]',
          'shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06),0_2px_6px_rgba(0,0,0,0.5)]',
          'hover:bg-[#1C1C1C] hover:border-[#FF4D00]/50 hover:text-[#FF4D00] hover:shadow-[0_0_16px_rgba(255,77,0,0.18)]',
        ],
        recording: [
          'bg-red-950/80 text-red-200 border border-red-500/60 shadow-[0_0_15px_rgba(239,68,68,0.25)]',
          'hover:bg-red-900 hover:border-red-400 hover:shadow-[0_0_20px_rgba(239,68,68,0.4)] hover:text-white',
        ],
        outlineGold: [
          'bg-transparent text-[#FF4D00] border border-[#FF4D00]/45',
          'hover:bg-[#FF4D00]/10 hover:border-[#FF4D00] hover:shadow-[0_0_18px_rgba(255,77,0,0.22)]',
        ],
        ghost: [
          'bg-transparent text-[#888885] border border-transparent hover:text-[#FF4D00] hover:bg-[#141414]',
        ],
      },
      size: {
        sm: 'h-9 px-3.5 text-[11px] rounded-sm',
        md: 'h-11 px-5 text-xs rounded-sm',
        lg: 'h-12 px-7 text-sm rounded-sm',
        icon: 'h-11 w-11 p-0 rounded-sm',
      },
    },
    defaultVariants: {
      variant: 'rack',
      size: 'md',
    },
  }
);

export interface StudioButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  isLoading?: boolean;
  ledIndicator?: 'active' | 'rec' | 'standby';
}

export const StudioButton = forwardRef<HTMLButtonElement, StudioButtonProps>(
  ({ className, variant, size, asChild = false, isLoading, ledIndicator, children, disabled, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';

    return (
      <Comp
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(buttonVariants({ variant, size }), className)}
        {...props}
      >
        {ledIndicator && (
          <span
            className={cn(
              'h-2 w-2 rounded-full inline-block shrink-0 transition-all duration-300',
              ledIndicator === 'active' && 'bg-emerald-400 shadow-[0_0_8px_#34d399] animate-pulse',
              ledIndicator === 'rec' && 'bg-red-500 shadow-[0_0_8px_#ef4444] animate-ping',
              ledIndicator === 'standby' && 'bg-[#FF4D00] shadow-[0_0_6px_#FF4D00]'
            )}
          />
        )}
        {isLoading ? (
          <span className="flex items-center gap-2">
            <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
            <span>ELABORAZIONE...</span>
          </span>
        ) : (
          children
        )}
      </Comp>
    );
  }
);

StudioButton.displayName = 'StudioButton';
